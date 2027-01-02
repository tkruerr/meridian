// Weltspiele (nur Spieler): Alle zwei Jahre messen sich die Länder in albernen Sportarten. Erst geht es darum, wer sie ausrichten darf,
// dann ums Training, und schließlich um drei Wettkämpfe, die man selbst spielt (worldrace.ts) oder bei denen man auf Nummer sicher geht oder alles auf Gold setzt. Der Stand der
// anderen ist bekannt, also lohnt sich mal das eine, mal das andere. Ohne Zufallsstrom.

import { addRelation, relation } from './diplomacy';
import { debut, dire, quiet } from './pace';
import { addStab } from './realm';
import { enemiesOf } from './state';
import type { GameState, WorldgamesAct, WorldSport } from './types';
import { ranking } from './victory';

export const WG_SPORTS: readonly WorldSport[] = ['tub', 'pull', 'cheese', 'stairs', 'boot', 'cycle', 'sack', 'stilt', 'chair', 'waiter'];
export const WG_FIRST = 240, WG_EVERY = 730, WG_OPEN = 25, WG_PATIENCE = 40, WG_TRAIN = 120, WG_START = 60, WG_EVENTS = 3;
export const WG_BID_DAYS = 15, WG_LAVISH_DAYS = 40, WG_COACH_DAYS = 12, WG_SOUP_DAYS = 3, WG_BACK_REL = 12, WG_HOST_DAYS = 60, WG_HOST_REL = 6;
export const WG_BONUS = { bid: 12, lavish: 20 } as const, WG_FORM = { steady: 0, coach: 0.1, soup: 0.18 } as const, WG_HOST_FORM = 0.1, WG_SCANDAL = 0.25, WG_SCANDAL_STAB = -5;
/** Lohn nach Platz: Stabilität und Tage Einkommen. */
export const WG_PRIZE: readonly [stab: number, days: number][] = [[8, 40], [5, 20], [3, 10], [1, 0], [0, 0]];
const VOTERS = 40, RIVALS = 4;

const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile;
const income = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
/** Fester Wert von 0 bis 1 je Partie, Spiele und Schlüssel. */
function odd(s: GameState, key: number): number {
  let h = Math.imul((s.relSeed ?? 0) + key * 137 + 7, 0x9e3779b1) ^ Math.imul((s.worldgames?.n ?? 0) * 71 + s.player + key, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export const worldgamesOpen = (s: GameState): boolean => !!s.worldgames?.card && here(s);
export const worldgamesActs = (s: GameState): readonly WorldgamesAct[] => ({ bid: ['bid', 'lavish', 'back', 'skip'], train: ['steady', 'coach', 'soup'], event: ['play', 'safe', 'bold'], end: ['done'] } as const)[s.worldgames?.card ?? 'end'];
export const worldgamesCost = (s: GameState, act: WorldgamesAct): number => income(s) * (act === 'bid' ? WG_BID_DAYS : act === 'lavish' ? WG_LAVISH_DAYS : act === 'coach' ? WG_COACH_DAYS : act === 'soup' ? WG_SOUP_DAYS : 0);
export const worldgamesBlock = (s: GameState, act: WorldgamesAct): '' | 'gold' => (worldgamesCost(s, act) > Math.max(0, s.countries[s.player].treasury) ? 'gold' : '');
/** Stimmen je Bewerber: Jedes der großen Länder stimmt für den, den es am liebsten mag. */
export function worldgamesVotes(s: GameState, bonus: number): { c: number; n: number }[] {
  const g = s.worldgames!, runs = [...(bonus ? [s.player] : []), ...g.cand!], out = runs.map((c) => ({ c, n: 0 }));
  for (const { id } of ranking(s).slice(0, VOTERS)) {
    if (runs.includes(id)) continue;
    const like = (c: number, i: number) => relation(s, id, c) + (c === s.player ? bonus : 14) + 24 * odd(s, 300 + id * 3 + i);
    let best = 0;
    runs.forEach((c, i) => { if (like(c, i) > like(runs[best], best)) best = i; });
    out[best].n++;
  }
  return out.sort((a, b) => b.n - a.n || a.c - b.c);
}
/** Chance auf eine gute Leistung in der Sportart, die gerade dran ist. */
export function worldgamesForm(s: GameState): number {
  const g = s.worldgames!, sport = g.list![g.i];
  return Math.max(0.15, Math.min(0.85, 0.28 + 0.36 * odd(s, 500 + WG_SPORTS.indexOf(sport)) + g.form + (g.host === s.player ? WG_HOST_FORM : 0)));
}
/** Punkte und ihre Chancen: Sicher bringt oft Silber oder Bronze, volles Risiko Gold oder nichts. */
export function worldgamesOdds(s: GameState, act: 'safe' | 'bold'): { gold: number; silver: number; bronze: number } {
  const f = worldgamesForm(s);
  if (act === 'bold') return { gold: f, silver: 0, bronze: 0 };
  const silver = Math.min(0.9, f + 0.1);
  return { gold: 0, silver, bronze: (1 - silver) * 0.6 };
}
/** Tabelle mit allen Teilnehmern, der Spieler gewinnt bei Gleichstand. */
export const worldgamesTable = (s: GameState): { c: number; p: number }[] => { const g = s.worldgames!; return [{ c: s.player, p: g.mine }, ...g.foes!].sort((a, b) => b.p - a.p || Number(b.c === s.player) - Number(a.c === s.player) || a.c - b.c); };
export const worldgamesPlace = (s: GameState): number => worldgamesTable(s).findIndex((x) => x.c === s.player) + 1;

function open(s: GameState, card: NonNullable<GameState['worldgames']>['card']): void {
  const g = s.worldgames!;
  g.card = card; g.until = s.day + WG_OPEN;
  if (card !== 'event' || !g.i) s.events.push({ type: 'worldgames', how: card === 'event' ? 'start' : card! });
}
/** Gegner im aktuellen Wettkampf, der stärkste zuerst; so bekommen sie auch die übrigen Medaillen */
export const worldgamesOrder = (s: GameState): number[] => { const g = s.worldgames!; return g.foes!.map((x, i) => ({ c: x.c, v: odd(s, 800 + g.i * 10 + i) - i * 0.2 })).sort((a, b) => b.v - a.v).map((x) => x.c); };
export function meetWorldgames(s: GameState, act: WorldgamesAct, won?: number): boolean {
  if (act === 'play' && !(Number.isInteger(won) && won! >= 0 && won! <= 3)) return false;
  if (!worldgamesOpen(s) || !worldgamesActs(s).includes(act) || worldgamesBlock(s, act)) return false;
  const g = s.worldgames!, p = s.player, k = s.countries[p], card = g.card!;
  k.treasury -= worldgamesCost(s, act);
  delete g.card; delete g.until;
  if (card === 'bid') {
    if (act === 'back') addRelation(s, p, g.cand![0], WG_BACK_REL);
    const votes = worldgamesVotes(s, act === 'bid' || act === 'lavish' ? WG_BONUS[act] : 0);
    g.host = act === 'back' && votes[1] && votes[1].c === g.cand![0] && votes[0].n - votes[1].n <= 4 ? votes[1].c : votes[0].c; // eine laute Stimme kippt eine knappe Wahl
    g.next = s.day + WG_TRAIN;
    delete g.cand;
    s.events.push({ type: 'worldgames', how: 'host', c: g.host, n: votes.find((x) => x.c === g.host)!.n });
  } else if (card === 'train') {
    g.form = WG_FORM[act as 'steady'];
    if (act === 'soup') g.soup = true;
    g.next = s.day + WG_START;
    s.events.push({ type: 'worldgames', how: act as 'steady' });
  } else if (card === 'event') {
    const o = worldgamesOdds(s, act === 'bold' ? 'bold' : 'safe'), r = odd(s, 700 + g.i), got = act === 'play' ? won! : r < o.gold ? 3 : r < o.gold + o.silver ? 2 : r < o.gold + o.silver + o.bronze ? 1 : 0;
    g.last = got; g.mine += got;
    // Pro Wettkampf gibt es jede Medaille nur einmal: Die übrigen gehen an andere, die stärksten zuerst
    const left = [3, 2, 1].filter((x) => x !== got), order = worldgamesOrder(s);
    left.forEach((m, i) => { const f = g.foes!.find((x) => x.c === order[i]); if (f) f.p += m; });
    s.events.push({ type: 'worldgames', how: 'medal', n: got, sport: g.list![g.i] });
    g.i++;
    if (g.i < WG_EVENTS) { open(s, 'event'); return true; }
    if (g.soup && odd(s, 900) < WG_SCANDAL) { g.mine = 0; g.scandal = true; addStab(s, p, WG_SCANDAL_STAB); s.events.push({ type: 'worldgames', how: 'scandal' }); }
    open(s, 'end');
  } else {
    const place = worldgamesPlace(s), [stab, days] = g.scandal ? [0, 0] : WG_PRIZE[place - 1], host = g.host === p, gold = income(s) * (days + (host ? WG_HOST_DAYS : 0));
    addStab(s, p, stab); k.treasury += gold;
    if (host) for (const n of s.stats[p].neighbors) if (s.countries[n]?.alive) addRelation(s, p, n, WG_HOST_REL);
    s.events.push({ type: 'worldgames', how: 'done', n: place, gold });
    s.worldgames = { n: g.n + 1, phase: 'idle', next: s.day + WG_EVERY - WG_TRAIN - WG_START, form: 0, i: 0, mine: 0 };
  }
  return true;
}
export function worldgamesStep(s: GameState): void {
  if (!here(s)) { delete s.worldgames; return; }
  if (!s.worldgames) { if (s.day < 5) return; s.worldgames = { n: 0, phase: 'idle', next: debut(s, 'worldgames', Math.max(s.day + 30, WG_FIRST)), form: 0, i: 0, mine: 0 }; }
  const g = s.worldgames;
  if (g.card) { // Keine Antwort: zuschauen, normal trainieren und auf Nummer sicher gehen
    if (s.day >= g.until!) meetWorldgames(s, ({ bid: 'skip', train: 'steady', event: 'safe', end: 'done' } as const)[g.card]);
    return;
  }
  if (s.day < g.next || dire(s) || (s.day < g.next + WG_PATIENCE && !quiet(s))) return;
  if (enemiesOf(s, s.player).length) { // Im Krieg fährt niemand zu Wettkämpfen
    if (g.phase === 'idle') g.next = s.day + 60;
    else { s.events.push({ type: 'worldgames', how: 'off' }); s.worldgames = { n: g.n + 1, phase: 'idle', next: s.day + WG_EVERY / 2, form: 0, i: 0, mine: 0 }; }
    return;
  }
  if (g.phase === 'idle') {
    const pool = ranking(s).slice(0, 30).map((x) => x.id).filter((c) => c !== s.player && !enemiesOf(s, c).length).map((c) => ({ c, v: relation(s, s.player, c) / 200 + odd(s, 100 + c) })).sort((a, b) => b.v - a.v);
    if (pool.length < 2) { g.next = s.day + 90; return; }
    g.cand = [pool[0].c, pool[1].c]; g.phase = 'train';
    open(s, 'bid');
  } else if (g.phase === 'train') { g.phase = 'run'; open(s, 'train'); }
  else {
    g.list = WG_SPORTS.map((id, i) => ({ id, v: odd(s, 400 + i) })).sort((a, b) => a.v - b.v).slice(0, WG_EVENTS).map((x) => x.id);
    const top = ranking(s).slice(0, 25).map((x) => x.id).filter((c) => c !== s.player && c !== g.host).map((c) => ({ c, v: odd(s, 600 + c) })).sort((a, b) => a.v - b.v).map((x) => x.c);
    g.foes = [...(g.host !== undefined && g.host !== s.player && s.countries[g.host].alive ? [g.host] : []), ...top].slice(0, RIVALS).map((c) => ({ c, p: 0 }));
    open(s, 'event');
  }
}
