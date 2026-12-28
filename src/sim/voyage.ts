// In 80 Tagen um die Welt (nur Spieler, im Frieden): Tante Trude reist mit ihrer Gans um die Welt. An jedem Halt wählt der Spieler das nächste
// Ziel oder die Heimreise. Jeder Halt füllt den Koffer, jeder neue Kontinent bringt einen Stempel, aber jede Strecke kostet Reisetage, und
// Züge und Kamele kommen gern zu spät. Wer nicht rechtzeitig daheim ist, verliert den halben Koffer und die Wette. Ohne Zufallsstrom.

import { addRelation } from './diplomacy';
import { debut, quiet } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf } from './state';
import type { Continent, GameState, VoyageAct, VoyageMode, VoyageStop } from './types';

export const VOY_FIRST = 250, VOY_EVERY = 1150, VOY_PATIENCE = 60, VOY_OPEN = 25, VOY_LIMIT = 80, VOY_PACK = 5, VOY_GRAND = 14, VOY_FAST = 0.85;
export const VOY_MODES: readonly VoyageMode[] = ['plane', 'train', 'camel'], VOY_PLANE = 2, VOY_REL = 10;
/** Tempo, größte Verspätung und Andenken je Verkehrsmittel. */
export const VOY_RIDE: Record<VoyageMode, { pace: number; late: number; bags: number }> = { plane: { pace: 0.7, late: 0, bags: 1 }, train: { pace: 1, late: 0.3, bags: 1 }, camel: { pace: 1.25, late: 0.5, bags: 2 } };
/** Was ein Andenken wert ist: Stabilität, Tage Einkommen, Anteil der laufenden Forschung. */
export const VOY_BAG = { fest: 1, market: 4, brain: 0.05 } as const, VOY_SHOW = 2, VOY_SELL = 12;
/** Wettgewinn nach Stempeln: Stabilität und Tage Einkommen. Der eigene Kontinent zählt mit. */
export const VOY_PRIZE: readonly [stab: number, days: number][] = [[0, 0], [0, 0], [1, 0], [2, 6], [3, 12], [5, 25], [8, 55]];

const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile;
const income = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
function odd(s: GameState, key: number): number {
  const v = s.voyage;
  let h = Math.imul((s.relSeed ?? 0) + key * 149 + 3, 0x9e3779b1) ^ Math.imul((v?.n ?? 0) * 79 + (v?.path?.length ?? 0) * 17 + s.player + key, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const homeCity = (s: GameState): number => s.cities!.findIndex((c) => c.cell === s.countries[s.player].capital);
export const voyageOpen = (s: GameState): boolean => !!s.voyage?.card && here(s);
export const voyageActs = (s: GameState): readonly VoyageAct[] => ({ offer: ['pack', 'grand', 'no'], stop: ['go', 'home'], end: ['show', 'sell'] } as const)[s.voyage?.card ?? 'end'];
/** Reisetage zwischen zwei Städten auf dem kürzesten Weg über die Kugel: von und bis. */
export function voyageDays(s: GameState, a: number, b: number, mode: VoyageMode): [number, number] {
  const at = (i: number) => { const c = s.cities![i].cell; return [(0.5 - ((c / s.W | 0) + 0.5) / s.H) * Math.PI, ((c % s.W) / s.W) * 2 * Math.PI]; };
  const [p, l] = at(a), [q, m] = at(b), arc = Math.acos(Math.max(-1, Math.min(1, Math.sin(p) * Math.sin(q) + Math.cos(p) * Math.cos(q) * Math.cos(l - m)))) / Math.PI;
  const base = (3 + 27 * arc) * VOY_RIDE[mode].pace * (s.voyage?.grand ? VOY_FAST : 1);
  return [Math.max(2, Math.round(base)), Math.max(2, Math.round(base * (1 + VOY_RIDE[mode].late)))];
}
export const voyageHome = (s: GameState): [number, number] => voyageDays(s, s.voyage!.at!, s.voyage!.home!, 'train');
export const voyageCost = (s: GameState, act: VoyageAct, v = 0): number => income(s) * (act === 'pack' ? VOY_PACK : act === 'grand' ? VOY_GRAND : act === 'go' && s.voyage?.opts?.[v]?.mode === 'plane' ? VOY_PLANE : 0);
export function voyageBlock(s: GameState, act: VoyageAct, v = 0): '' | 'gold' | 'no' {
  if (!voyageActs(s).includes(act) || (act === 'go' && !s.voyage?.opts?.[v])) return 'no';
  return voyageCost(s, act, v) > Math.max(0, s.countries[s.player].treasury) ? 'gold' : '';
}
/** Drei Ziele: zwei neue Kontinente, soweit es sie gibt, und ein nahes Land. Jedes mit einem anderen Verkehrsmittel. */
function stops(s: GameState): VoyageStop[] {
  const v = s.voyage!, been = new Set(v.path!.map((i) => s.owner[s.cities![i].cell])), pool: { city: number; land: Continent; d: number }[] = [];
  s.cities!.forEach((c, city) => {
    const o = s.owner[c.cell], k = s.countries[o];
    if (!k?.alive || k.capital !== c.cell || o === s.player || been.has(o) || v.path!.includes(city) || atWar(s, s.player, o)) return;
    pool.push({ city, land: k.continent, d: voyageDays(s, v.at!, city, 'train')[0] });
  });
  pool.sort((a, b) => a.d - b.d || a.city - b.city);
  const out: typeof pool = [], pick = (l: typeof pool, key: number) => { const m = l.filter((x) => !out.includes(x)).slice(0, 3); if (m.length) out.push(m[Math.floor(odd(s, key) * m.length)]); };
  const fresh = [...new Set(pool.filter((x) => !v.lands!.includes(x.land)).map((x) => x.land))]; // nach Nähe sortiert
  for (const [i, land] of fresh.slice(0, 2).entries()) pick(pool.filter((x) => x.land === land), 20 + i);
  while (out.length < 3 && out.length < pool.length) pick(pool, 25 + out.length);
  const turn = Math.floor(odd(s, 30) * 3), kinds = ['fest', 'market', 'brain'] as const, first = Math.floor(odd(s, 31) * 3);
  return out.map((x, i) => ({ city: x.city, mode: VOY_MODES[(i + turn) % 3], kind: kinds[(i + first) % 3] }));
}
/** Was im Koffer steckt; wer zu spät kommt, hat unterwegs die Hälfte verloren. */
export function voyageBags(s: GameState): { stab: number; days: number; brain: number } {
  const v = s.voyage!, k = v.late ? 0.5 : 1, b = v.bags!, prize = v.late ? [0, 0] : VOY_PRIZE[v.lands!.length];
  return { stab: Math.floor(b.fest * VOY_BAG.fest * k) + prize[0], days: b.market * VOY_BAG.market * k + prize[1], brain: b.brain * VOY_BAG.brain * k };
}
/** Rat für Minister: weiter, solange es danach noch sicher nach Hause reicht. */
export function voyageAdvice(s: GameState): [VoyageAct, number] {
  const v = s.voyage!;
  if (v.card === 'offer') return [voyageBlock(s, 'pack') ? 'no' : 'pack', 0];
  if (v.card === 'end') return ['show', 0];
  let best = -1, worth = 0;
  v.opts?.forEach((x, i) => {
    if (voyageBlock(s, 'go', i) || voyageDays(s, v.at!, x.city, x.mode)[1] + voyageDays(s, x.city, v.home!, 'train')[1] > v.left!) return;
    const w = (v.lands!.includes(s.countries[s.owner[s.cities![x.city].cell]].continent) ? 1 : 4) + VOY_RIDE[x.mode].bags;
    if (w > worth) { worth = w; best = i; }
  });
  return best < 0 ? ['home', 0] : ['go', best];
}
function depart(s: GameState, to: number, mode: VoyageMode, kind?: VoyageStop['kind']): void {
  const v = s.voyage!, [lo, hi] = voyageDays(s, v.at!, to, mode), days = lo + Math.round(odd(s, 40) * (hi - lo));
  v.to = to; v.mode = mode; v.from = s.day; v.next = s.day + days; v.left! -= days;
  if (kind) v.kind = kind; else delete v.kind;
  delete v.card; delete v.until; delete v.opts;
}
export function meetVoyage(s: GameState, act: VoyageAct, at = 0): boolean {
  if (!voyageOpen(s) || voyageBlock(s, act, at)) return false;
  const v = s.voyage!, p = s.player, k = s.countries[p];
  k.treasury -= voyageCost(s, act, at);
  if (act === 'no') { s.voyage = { n: v.n + 1, next: s.day + VOY_EVERY / 2 }; return true; }
  if (act === 'pack' || act === 'grand') {
    const home = homeCity(s);
    s.voyage = { n: v.n, next: 0, card: 'stop', until: s.day + VOY_OPEN, home, at: home, path: [home], lands: [k.continent], left: VOY_LIMIT, bags: { fest: 0, market: 0, brain: 0 }, ...(act === 'grand' ? { grand: true } : {}) };
    s.voyage.opts = stops(s);
    s.events.push({ type: 'voyage', how: 'start' });
  } else if (act === 'go') { const x = v.opts![at]; depart(s, x.city, x.mode, x.kind); }
  else if (act === 'home') { if (v.at === v.home) s.voyage = { n: v.n + 1, next: s.day + VOY_EVERY / 2 }; else depart(s, v.home!, 'train'); }
  else {
    const b = voyageBags(s), gold = income(s) * (b.days + (act === 'sell' ? VOY_SELL : 0));
    addStab(s, p, b.stab + (act === 'show' ? VOY_SHOW : 0)); k.treasury += gold;
    if (k.research && b.brain) k.research.left = Math.max(1, k.research.left - k.research.total * b.brain);
    s.events.push({ type: 'voyage', how: 'done', n: v.lands!.length, gold });
    s.voyage = { n: v.n + 1, next: s.day + VOY_EVERY };
  }
  return true;
}
export function voyageStep(s: GameState): void {
  if (!here(s)) { delete s.voyage; return; }
  if (!s.voyage) { if (s.day < 5) return; s.voyage = { n: 0, next: debut(s, 'voyage', Math.max(s.day + 20, VOY_FIRST)) }; }
  const v = s.voyage;
  if (v.card) { // Keine Antwort: das Angebot verfällt, unterwegs geht es heim
    if (s.day >= v.until!) meetVoyage(s, v.card === 'offer' ? 'no' : v.card === 'stop' ? 'home' : 'show');
    return;
  }
  if (s.day < v.next) return;
  if (v.to === undefined) {
    if (enemiesOf(s, s.player).length || (s.day < v.next + VOY_PATIENCE && !quiet(s)) || homeCity(s) < 0) return;
    v.card = 'offer'; v.until = s.day + VOY_OPEN;
    s.events.push({ type: 'voyage', how: 'offer' });
    return;
  }
  v.at = v.to; delete v.to; v.path!.push(v.at);
  if (v.at === v.home) {
    if (v.left! < 0) v.late = true;
    v.card = 'end'; v.until = s.day + VOY_OPEN;
    s.events.push({ type: 'voyage', how: v.late ? 'late' : 'home', n: v.lands!.length });
    return;
  }
  const o = s.owner[s.cities![v.at].cell], k = s.countries[o];
  v.bags![v.kind!] += VOY_RIDE[v.mode!].bags;
  if (k?.alive && o !== s.player) { if (!v.lands!.includes(k.continent)) v.lands!.push(k.continent); if (!atWar(s, s.player, o)) addRelation(s, s.player, o, VOY_REL); }
  v.opts = stops(s); v.card = 'stop'; v.until = s.day + VOY_OPEN;
  s.events.push({ type: 'voyage', how: 'stop', city: v.at });
}
