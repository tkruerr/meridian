// Exilregierung (nur Spieler): Verliert das eigene Land seinen letzten Boden, ist noch nicht Schluss. Vier Jahre lang
// wirbt die Regierung im Ausland um Rückhalt in der Heimat, rüstet den Widerstand aus und ruft im richtigen Moment
// zum Aufstand: am besten, wenn der Besatzer anderswo kämpft und seine Truppen weit weg stehen.

import { ARMY_SIZE } from './balance';
import { relation } from './diplomacy';
import { stability } from './mods';
import { garrison, revolt } from './revolt';
import { openFlee } from './flee';
import { enemiesOf, lacks } from './state';
import { NONE as NO_ONE, type ExileAct, type GameState } from './types';

const NONE = NO_ONE; // lokal: in den Schleifen über alle Zellen ist ein importierter Wert im Testlauf spürbar langsamer

export const EXILE_DAYS = 1460, EXILE_WAIT = 90, EXILE_RISE = 60, EXILE_MAX = 2, EXILE_FADE = 730, EXILE_ARMS = 4;
/** Kosten in Tagen des früheren Einkommens, Gewinn an Rückhalt. */
export const EXILE_ACTS: Record<ExileAct, { cost: number; support: number }> = {
  appeal: { cost: 0, support: 6 }, cells: { cost: 14, support: 13 }, arms: { cost: 16, support: 0 }, sabotage: { cost: 8, support: 3 },
};
const FUNDS = 9; // monatliche Spenden aus dem Ausland in Tagen des früheren Einkommens
const SABOTAGE_STAB = 6;

/** Wer hält das meiste Kernland? */
export function occupier(s: GameState, c: number): { id: number; cells: number } {
  const n = new Map<number, number>(), { landCells, owner, core } = s;
  for (let k = 0; k < landCells.length; k++) { const i = landCells[k]; if (core[i] !== c) continue; const o = owner[i]; if (o !== NONE && o !== c && s.countries[o]?.alive) n.set(o, (n.get(o) ?? 0) + 1); }
  let id = -1, cells = 0;
  for (const [o, v] of n) if (v > cells) { id = o; cells = v; }
  return { id, cells };
}
/** Gastland: das lebende Land mit den besten Beziehungen, das nicht selbst besetzt. */
export function exileHost(s: GameState): number {
  const p = s.player, foe = occupier(s, p).id;
  let best = -1, v = -Infinity;
  for (const c of s.countries) if (c.alive && c.id !== foe && c.id !== p && relation(s, p, c.id) > v) { v = relation(s, p, c.id); best = c.id; }
  return best;
}
/** Beginnt das Exil, wenn es noch eins gibt; gibt false zurück, wenn das Spiel wirklich vorbei ist. */
export function startExile(s: GameState): boolean {
  const p = s.player;
  if (p < 0 || !s.cities || s.settings.victory.type === 'survival' || s.settings.victory.type === 'campaign' || (s.settings.victory.type === 'challenge' && s.settings.victory.id !== 'exile') || (s.exiles ?? 0) >= EXILE_MAX || occupier(s, p).id < 0) return false;
  // Einkommen der besten letzten zwei Jahre aus dem Verlauf (Tag, Felder, Einkommen × 100, Heer)
  let base = 0.2;
  const h = s.history ?? [];
  for (let i = Math.max(0, h.length - 24 * 4); i < h.length; i += 4) base = Math.max(base, h[i + 2] / 100);
  s.exile = { from: s.day, base, support: 20, arms: 0, next: s.day };
  s.exiles = (s.exiles ?? 0) + 1;
  s.guests = { seen: [], due: [], ...s.guests, next: s.day + 25 }; // bald klopft jemand aus der Heimat (audience.ts)
  s.countries[p].treasury = Math.max(base * 10, s.countries[p].treasury);
  openFlee(s);
  s.events.push({ type: 'exile', what: 'start', by: exileHost(s) });
  return true;
}
/** Monatliche Veränderung des Rückhalts mit Gründen. */
export function supportTrend(s: GameState): { value: number; parts: { key: string; v: number }[] } {
  const foe = occupier(s, s.player).id, parts = [{ key: 'home', v: 1.5 }];
  if (foe >= 0) {
    const occ = s.countries[foe].occ;
    if (enemiesOf(s, foe).length) parts.push({ key: 'war', v: 1.5 });
    if (stability(s, foe) < 50) parts.push({ key: 'unrest', v: 1 });
    if (occ === 'harsh') parts.push({ key: 'harsh', v: 2 });
    if (occ === 'autonomy') parts.push({ key: 'autonomy', v: -1.5 });
  }
  if (s.exile && s.day - s.exile.from > EXILE_FADE) parts.push({ key: 'fade', v: -4 });
  return { value: parts.reduce((a, x) => a + x.v, 0), parts };
}
export const exileCost = (s: GameState, a: ExileAct): number => (s.exile?.base ?? 0) * EXILE_ACTS[a].cost;
export const risingArmies = (s: GameState): number => Math.max(2, 1 + Math.floor((s.exile?.support ?? 0) / 40)) + (s.exile?.arms ?? 0);
export function exileBlock(s: GameState, a: ExileAct | 'rise'): '' | 'no' | 'wait' | 'gold' | 'full' | 'support' {
  const e = s.exile;
  if (!e) return 'no';
  if (a === 'rise') return occupier(s, s.player).id < 0 ? 'no' : e.support < EXILE_RISE ? 'support' : '';
  if (e.next > s.day) return 'wait';
  if (a === 'arms' && e.arms >= EXILE_ARMS) return 'full';
  return lacks(s, s.player, exileCost(s, a)) ? 'gold' : '';
}
export function exileAct(s: GameState, c: number, a: ExileAct | 'rise' | 'quit'): boolean {
  const e = s.exile;
  if (c !== s.player || !e) return false;
  if (a === 'quit') { endExile(s, 'end'); return true; }
  if ((a !== 'rise' && !(a in EXILE_ACTS)) || exileBlock(s, a) !== '') return false;
  const foe = occupier(s, c).id;
  if (a === 'rise') {
    const extra = risingArmies(s) - 2; // zwei stellt jeder Aufstand
    for (const x of s.armies) if (x.owner === foe && s.core[x.cell] === c) x.morale = Math.min(x.morale, 0.5); // überrascht
    revolt(s, c, foe);
    const cap = s.countries[c].capital;
    for (let i = 0; i < extra; i++) s.armies.push({ id: s.nextArmyId++, owner: c, cell: cap, next: -1, progress: 0, path: [], strength: ARMY_SIZE, morale: 1, battle: false, retreating: false });
    s.countries[c].stab = 70;
    s.countries[c].manpower = Math.max(s.countries[c].manpower, s.stats[c].manpowerCap * 0.004 * e.support); // Freiwillige
    endExile(s, 'back', foe);
    return true;
  }
  s.countries[c].treasury -= exileCost(s, a);
  e.next = s.day + EXILE_WAIT;
  e.support = Math.min(100, e.support + EXILE_ACTS[a].support);
  if (a === 'arms') e.arms++;
  const did = (e.did ??= {}); s.events.push({ type: 'exact', act: a, n: (did[a] = (did[a] ?? 0) + 1) });
  if (a === 'sabotage' && foe >= 0) s.countries[foe].stab = Math.max(0, stability(s, foe) - SABOTAGE_STAB);
  return true;
}
function endExile(s: GameState, what: 'back' | 'end', by = -1): void {
  delete s.exile;
  s.events.push({ type: 'exile', what, by });
}
export function exileStep(s: GameState): void {
  const e = s.exile;
  if (!e) return;
  if (s.countries[s.player]?.alive) return endExile(s, 'back'); // von anderen befreit
  if (s.day >= e.from + EXILE_DAYS || (s.day % 30 === 0 && occupier(s, s.player).id < 0)) return endExile(s, 'end');
  if ((s.day - e.from) % 30 || s.day === e.from) return;
  e.support = Math.max(0, Math.min(100, e.support + supportTrend(s).value));
  s.countries[s.player].treasury += e.base * FUNDS;
}
export const occupierTroops = (s: GameState): number => { const o = occupier(s, s.player).id; return o < 0 ? 0 : garrison(s, s.player, o); };
