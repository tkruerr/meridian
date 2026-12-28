// Wer bekommt die Beute? (nur Spieler): Bittet er einen Verbündeten um Kriegshilfe, wird vorher abgemacht, wem das eroberte Land gehört. Ist der
// Krieg des Freundes vorbei, wird geteilt. Der Spieler darf auf seinen Teil auch verzichten. Ohne Zufallsstrom.

import { addRelation, addThreat, linked } from './diplomacy';
import { DIRS8, cellDistance, neighbor } from './grid';
import { cedeLand } from './hearts';
import { plea, PLEA_COST, PLEA_ODDS, PLEA_RANGE, PLEA_REL, pleaBlock, type PleaBlock, type PleaTerms } from './plea';
import { atWar, updateStats } from './state';
import type { GameState, SpoilsAct, SpoilsDeal } from './types';

export const SPOILS_DEALS: readonly SpoilsDeal[] = ['half', 'mine', 'keep'];
export const SPL_OPEN = 20, SPL_LEAST = 3;
/** Was der Freund für die Abmachung verlangt. Wer alles behalten darf, kommt lieber, auch von weiter her und gegen stärkere Gegner. */
export const SPL_TERMS: Record<SpoilsDeal, PleaTerms> = {
  half: { rel: PLEA_REL, odds: PLEA_ODDS, range: PLEA_RANGE, cost: PLEA_COST },
  mine: { rel: PLEA_REL + 25, odds: PLEA_ODDS + 0.2, range: PLEA_RANGE, cost: PLEA_COST * 2 },
  keep: { rel: PLEA_REL - 20, odds: PLEA_ODDS * 0.65, range: PLEA_RANGE * 1.5, cost: 0 },
};
export const SPL_WAIVE_REL = 30, SPL_WAIVE_THREAT = -8, SPL_ALL_REL = -15;
/** Wer viel auf einmal bekommt, macht den anderen Angst. */
export const spoilsThreat = (n: number): number => Math.min(20, Math.round(n * 0.2));

const alive = (s: GameState): boolean => !!s.cities && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const spoilsBlock = (s: GameState, deal: SpoilsDeal, ally: number, foe: number): PleaBlock => pleaBlock(s, s.player, ally, foe, SPL_TERMS[deal]);
/** Irgendeine Abmachung ist möglich. */
export const spoilsAny = (s: GameState, ally: number, foe: number): boolean => alive(s) && SPOILS_DEALS.some((d) => spoilsBlock(s, d, ally, foe) === '');
export const spoilsAsk = (s: GameState): boolean => alive(s) && !!s.spoils?.ask && spoilsAny(s, s.spoils.ask.ally, s.spoils.ask.foe);
export const spoilsCut = (s: GameState): boolean => alive(s) && !!s.spoils?.cut;
/** Felder des Gegners in der Hand von c. Die Hauptstadt bleibt außen vor. */
const won = (s: GameState, c: number, foe: number): number[] => [...s.landCells].filter((i) => s.core[i] === foe && s.owner[i] === c && i !== s.countries[c].capital);

/** Der Teil des Spielers: was ihm am nächsten liegt, damit keine Inseln mitten im Land des Freundes entstehen. */
function share(s: GameState, cells: number[], n: number): number[] {
  const left = new Set(cells), out: number[] = [], p = s.player, { W, H } = s, cap = s.countries[p].capital;
  let front = cells.filter((i) => DIRS8.some(([x, y]) => { const j = neighbor(i, x, y, W, H); return j >= 0 && s.terrain[j] !== 0 && s.owner[j] === p; }));
  while (out.length < n && left.size) {
    if (!front.length) front = [[...left].sort((a, b) => cellDistance(a, cap, W) - cellDistance(b, cap, W) || a - b)[0]];
    const next: number[] = [];
    for (const i of front) {
      if (!left.delete(i) || out.length >= n) continue;
      out.push(i);
      for (const [x, y] of DIRS8) { const j = neighbor(i, x, y, W, H); if (j >= 0 && left.has(j)) next.push(j); }
    }
    front = next;
  }
  return out;
}
export function spoilsAct(s: GameState, act: SpoilsAct, ally = -1, foe = -1): boolean {
  if (!alive(s)) return false;
  const p = s.player, x = s.spoils;
  if (act === 'ask') { if (!spoilsAny(s, ally, foe)) return false; (s.spoils ??= { deals: [] }).ask = { ally, foe }; return true; }
  if (act === 'off') { if (!x?.ask) return false; delete x.ask; return true; }
  if (act === 'take' || act === 'waive') {
    if (!spoilsCut(s)) return false;
    const c = x!.cut!, land = c.cells.filter((i) => s.owner[i] === c.ally);
    delete x!.cut;
    if (act === 'take') { cedeLand(s, p, land); s.warVersion++; addThreat(s, p, spoilsThreat(land.length)); if (land.length >= c.all) addRelation(s, p, c.ally, SPL_ALL_REL); } else { addRelation(s, p, c.ally, SPL_WAIVE_REL); addThreat(s, p, SPL_WAIVE_THREAT); }
    s.events.push({ type: 'spoils', how: act, ally: c.ally, foe: c.foe, n: land.length }); updateStats(s);
    return true;
  }
  if (!spoilsAsk(s)) return false;
  const q = x!.ask!;
  if (spoilsBlock(s, act, q.ally, q.foe) !== '' || !plea(s, p, q.ally, q.foe, SPL_TERMS[act])) return false;
  delete x!.ask;
  noteDeal(s, q.ally, q.foe, act);
  return true;
}
/** Merkt sich eine Abmachung. Was der Freund vorher schon vom Gegner hatte, zählt nicht. */
export function noteDeal(s: GameState, ally: number, foe: number, deal: SpoilsDeal): void {
  if (!alive(s) || deal === 'keep') return;
  const x = (s.spoils ??= { deals: [] });
  x.deals = x.deals.filter((d) => d.ally !== ally || d.foe !== foe);
  x.deals.push({ ally, foe, deal, had: won(s, ally, foe), mine: won(s, s.player, foe).length });
}
export function spoilsStep(s: GameState): void {
  const x = s.spoils, p = s.player;
  if (!x) return;
  if (!alive(s)) { delete s.spoils; return; }
  if (x.ask && !spoilsAny(s, x.ask.ally, x.ask.foe)) delete x.ask;
  if (x.cut) {
    if (!s.countries[x.cut.ally].alive || atWar(s, p, x.cut.ally)) delete x.cut;
    else if (s.day >= x.cut.until) spoilsAct(s, 'take');
    return;
  }
  for (const d of [...x.deals]) {
    if (s.countries[d.ally].alive && !linked(s, p, d.ally)) { x.deals = x.deals.filter((y) => y !== d); continue; } // Freundschaft vorbei, Abmachung vorbei
    if (s.countries[d.ally].alive && s.countries[d.foe].alive && atWar(s, d.ally, d.foe)) continue;
    x.deals = x.deals.filter((y) => y !== d);
    if (!s.countries[d.ally].alive) continue;
    const had = new Set(d.had), got = won(s, d.ally, d.foe).filter((i) => !had.has(i)), mine = Math.max(0, won(s, p, d.foe).length - d.mine);
    const n = d.deal === 'mine' ? got.length : Math.floor((got.length + mine) / 2) - mine;
    if (n < SPL_LEAST) continue;
    x.cut = { ally: d.ally, foe: d.foe, cells: share(s, got, n), all: got.length, until: s.day + SPL_OPEN };
    s.events.push({ type: 'spoils', how: 'cut', ally: d.ally, foe: d.foe, n });
    return;
  }
  if (!x.deals.length && !x.ask) delete s.spoils;
}
