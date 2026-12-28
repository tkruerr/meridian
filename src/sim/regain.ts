// Verlorenes Land (nur Spieler): Endet ein Krieg mit einer Niederlage und hält der Sieger noch Heimatland, fragt Otto ein paar Wochen später,
// wie es weitergeht (und unter dem Schwur, wenn der Sieger gerade andere Sorgen hat): schwören, es zurückzuholen, erst wieder auf die Beine kommen oder einen Schlussstrich ziehen. Ohne Zufallsstrom.

import { canDeclareWar, declareWar } from './actions';
import { power } from './ai-diplomacy';
import { bump } from './counters';
import { addRelation, addThreat, heldCoreCells } from './diplomacy';
import type { Fx } from './mods';
import { cellDistance } from './grid';
import { cedeLand } from './hearts';
import { weighty } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf, lacks, updateStats } from './state';
import type { GameState, RegainAct } from './types';

export const REGAIN_ACTS: readonly RegainAct[] = ['vow', 'grow', 'peace'];
/** Die Gelegenheit: Der Sieger führt anderswo Krieg oder ist schwächer geworden. Nach langer Ruhe lässt er wenigstens mit sich handeln. */
export const RIPE_ACTS: readonly RegainAct[] = ['strike', 'buy', 'later'];
export const RIPE_FIRST = 120, RIPE_REST = 240, RIPE_OPEN = 25, RIPE_CALM = 500, RIPE_ODDS = 0.9, RIPE_CELLS = 10, RIPE_PRICE = 4;
export const REGAIN_WAIT = 20, REGAIN_LATE = 120, REGAIN_OPEN = 30, REGAIN_CELLS = 5, REGAIN_SHARE = 0.5, REGAIN_MOST = 20;
export const REGAIN_YEARS = 5, REGAIN_VOW_REL = -15, REGAIN_WON_STAB = 12, REGAIN_WON_WEARY = 0.3, REGAIN_LOST_STAB = -8;
export const REGAIN_GROW_DAYS = 365, REGAIN_PEACE_STAB = 6, REGAIN_PEACE_WEARY = 0.3, REGAIN_PEACE_REL = 30, REGAIN_PEACE_THREAT = -10;
export const REGAIN_VOW_FX: Fx = { regen: 0.4, upkeep: -0.12, dmg: 0.1 }, REGAIN_GROW_FX: Fx = { income: 0.08 };

const fit = (s: GameState): boolean => !!s.cities && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
/** Heimatfelder, die der Sieger gerade hält. */
const gone = (s: GameState): number[] => { const out: number[] = []; for (const i of s.landCells) if (s.core[i] === s.player && s.owner[i] === s.regain!.foe) out.push(i); return out; };
export const regainLost = (s: GameState): number => (s.regain ? heldCoreCells(s, s.player, s.regain.foe) : 0);
/** Was der Schwur verlangt: die Hälfte, bei sehr viel verlorenem Land ein ordentliches Stück. */
export const regainGoal = (s: GameState): number => Math.max(1, Math.min(REGAIN_MOST, Math.ceil(regainLost(s) * REGAIN_SHARE)));
export const regainOpen = (s: GameState): boolean => fit(s) && s.regain?.ask !== undefined && s.regain.ask >= s.day && s.day >= s.regain.from;
export const regainVow = (s: GameState): boolean => fit(s) && s.regain?.goal !== undefined;
/** Zurückgeholte Felder und wie viele der Schwur verlangt. */
export const regainHave = (s: GameState): { have: number; goal: number } => ({ have: Math.max(0, Math.min(s.regain!.goal!, s.regain!.land!.reduce((n, i) => n + Number(s.owner[i] === s.player), 0))), goal: s.regain!.goal! });
export const ripeOpen = (s: GameState): boolean => regainVow(s) && s.regain!.chance !== undefined && s.regain!.chance >= s.day;
/** Diese Felder gibt der Sieger gegen Gold zurück: von der eigenen Grenze aus Feld für Feld. */
export function ripeLand(s: GameState): number[] {
  const p = s.player, x = s.regain!, { have, goal } = regainHave(s), n = Math.min(RIPE_CELLS, Math.max(1, Math.max(goal - have, 0)));
  const cap = s.countries[p].capital, taboo = s.countries[x.foe].capital, left = new Set<number>();
  for (const i of x.land!) if (s.owner[i] === x.foe && i !== taboo) left.add(i);
  const out: number[] = [], mine = new Set<number>();
  while (out.length < n && left.size) {
    let best = -1, bd = Infinity;
    for (const i of left) {
      const by = [i - 1, i + 1, i - s.W, i + s.W].some((q) => mine.has(q) || s.owner[q] === p), d = cellDistance(i, cap, s.W) + (by ? 0 : 1e4);
      if (d < bd || (d === bd && i < best)) { bd = d; best = i; }
    }
    left.delete(best); mine.add(best); out.push(best);
  }
  return out;
}
export const ripeCost = (s: GameState): number => ripeLand(s).length * RIPE_PRICE * Math.max(0.05, s.stats[s.player].income);
export const ripeOdds = (s: GameState): number => power(s, s.player) / Math.max(1, power(s, s.regain!.foe));
export const ripeBlock = (s: GameState, act: RegainAct): '' | 'none' | 'gold' | 'war' =>
  !ripeOpen(s) || !RIPE_ACTS.includes(act) ? 'none' : act === 'strike' ? (canDeclareWar(s, s.player, s.regain!.foe) ? '' : 'war') : act === 'buy' ? (!ripeLand(s).length ? 'none' : lacks(s, s.player, ripeCost(s)) ? 'gold' : '') : '';
function takeChance(s: GameState, act: RegainAct): boolean {
  if (ripeBlock(s, act)) return false;
  const p = s.player, x = s.regain!, { foe } = x;
  let n = regainLost(s);
  if (act === 'strike') {
    if (!declareWar(s, p, foe)) return false;
    s.standing = 'attack';
    for (const a of s.armies) if (a.owner === p) a.morale = 1;
  } else if (act === 'buy') {
    const land = ripeLand(s), gold = ripeCost(s); n = land.length;
    s.countries[p].treasury -= gold; s.countries[foe].treasury += gold;
    cedeLand(s, p, land); s.warVersion++;
  }
  delete x.chance; delete x.busy; x.next = s.day + RIPE_REST;
  s.events.push({ type: 'regain', how: act, foe, n });
  updateStats(s);
  return true;
}
function ripeStep(s: GameState): void {
  const x = s.regain!, p = s.player, war = atWar(s, p, x.foe);
  if (x.chance !== undefined && (s.day > x.chance || war || !s.countries[x.foe].alive)) { delete x.chance; delete x.busy; x.next = s.day + RIPE_REST; }
  if (x.chance !== undefined || s.day < x.next! || war || enemiesOf(s, p).length || !s.countries[x.foe].alive || s.countries[p].overlord >= 0 || !regainLost(s) || !weighty(s)) return;
  const busy = enemiesOf(s, x.foe).length > 0 && canDeclareWar(s, p, x.foe);
  if (!busy && ripeOdds(s) < RIPE_ODDS && s.day < x.until! - 365 * REGAIN_YEARS + RIPE_CALM) return;
  // Ohne Gold und mit Waffenruhe gäbe es nichts zu entscheiden: Dann wartet Otto noch
  x.chance = s.day + RIPE_OPEN;
  if (ripeBlock(s, 'strike') && ripeBlock(s, 'buy')) { delete x.chance; return; }
  if (busy) x.busy = true;
  s.events.push({ type: 'regain', how: 'chance', foe: x.foe, n: regainLost(s) });
}
/** Nach einer Niederlage merkt sich das Land, wer die Heimat hält. */
export function noteDefeat(s: GameState, foe: number): void {
  if (!fit(s) || regainVow(s) || heldCoreCells(s, s.player, foe) < REGAIN_CELLS) return;
  s.regain = { foe, from: s.day + REGAIN_WAIT };
}
export function regainAct(s: GameState, act: RegainAct): boolean {
  if (RIPE_ACTS.includes(act)) return takeChance(s, act);
  if (!regainOpen(s) || !REGAIN_ACTS.includes(act) || (act === 'grow' && s.regain!.grown)) return false;
  const p = s.player, x = s.regain!, { foe } = x, lost = regainLost(s);
  delete x.ask;
  if (act === 'vow') {
    x.goal = regainGoal(s); x.land = gone(s); x.until = s.day + 365 * REGAIN_YEARS; x.next = s.day + RIPE_FIRST;
    addRelation(s, p, foe, REGAIN_VOW_REL);
  } else if (act === 'grow') { x.grown = s.day + REGAIN_GROW_DAYS; x.from = x.grown; }
  else {
    const k = s.countries[p];
    addStab(s, p, REGAIN_PEACE_STAB); k.weary = Math.max(0, (k.weary ?? 0) - REGAIN_PEACE_WEARY);
    addRelation(s, p, foe, REGAIN_PEACE_REL); addThreat(s, p, REGAIN_PEACE_THREAT);
    delete s.regain;
  }
  s.events.push({ type: 'regain', how: act, foe, n: lost });
  updateStats(s);
  return true;
}
export const regainFx = (s: GameState): Fx | undefined => (s.regain?.goal !== undefined ? REGAIN_VOW_FX : (s.regain?.grown ?? 0) > s.day ? REGAIN_GROW_FX : undefined);
export function regainStep(s: GameState): void {
  const x = s.regain;
  if (!x || s.day % 3 !== 2) return;
  const p = s.player;
  if (!fit(s)) { delete s.regain; return; }
  if (x.goal !== undefined) {
    const { have, goal } = regainHave(s), won = have >= goal;
    if (!won && s.day < x.until!) { ripeStep(s); return; }
    addStab(s, p, won ? REGAIN_WON_STAB : REGAIN_LOST_STAB);
    if (won) {
      const k = s.countries[p]; k.weary = Math.max(0, (k.weary ?? 0) - REGAIN_WON_WEARY); bump(s, 'regained');
      for (const a of s.armies) if (a.owner === p) a.morale = 1;
    }
    delete s.regain;
    s.events.push({ type: 'regain', how: won ? 'won' : 'lost', foe: x.foe, n: have });
    return;
  }
  if (s.day < x.from) return;
  // Ohne Antwort, ohne Gegner oder wenn das Land längst wieder da ist, hat sich die Frage erledigt
  if ((x.ask !== undefined && s.day > x.ask) || !s.countries[x.foe].alive || s.countries[p].overlord >= 0 || s.day > x.from + REGAIN_LATE || regainLost(s) < REGAIN_CELLS) { delete s.regain; return; }
  if (x.ask !== undefined || atWar(s, p, x.foe) || s.aftermath || !weighty(s)) return;
  x.ask = s.day + REGAIN_OPEN;
  s.events.push({ type: 'regain', how: 'start', foe: x.foe, n: regainLost(s) });
}
