// Kabinett (nur Spieler): drei Ämter, für jedes stellen sich drei Leute vor, jeder mit einer Stärke und einer Schwäche.
// Wer lange im Amt ist, wird besser, geht nach fünf Jahren in den Ruhestand und gerät unterwegs einmal in eine Affäre.

import { addRelation } from './diplomacy';
import type { Fx } from './mods';
import { first, quiet, weighty } from './pace';
import { addStab } from './realm';
import { namesOf, voicesOf } from './units';
import type { AffairAct, GameState, MinisterId, PostId } from './types';

export const POSTS: readonly PostId[] = ['eco', 'war', 'dip'];
export const MINISTERS: Record<MinisterId, { post: PostId; up: Fx; down: Fx; look: string }> = {
  banker: { post: 'eco', up: { income: 0.06 }, down: { stab: -3 }, look: 'trade' },
  planner: { post: 'eco', up: { build: -0.18 }, down: { trade: -0.15 }, look: 'science' },
  merchant: { post: 'eco', up: { trade: 0.4 }, down: { upkeep: 0.04 }, look: 'trade' },
  scholar: { post: 'eco', up: { research: 0.14 }, down: { income: -0.02 }, look: 'science' },
  farmer: { post: 'eco', up: { food: 0.3, stab: 3 }, down: { research: -0.06 }, look: 'people' },
  hawk: { post: 'war', up: { dmg: 0.08 }, down: { upkeep: 0.06 }, look: 'attack' },
  mason: { post: 'war', up: { def: 0.1 }, down: { speed: -0.06 }, look: 'defence' },
  drill: { post: 'war', up: { manpower: 0.15, regen: 0.15 }, down: { stab: -3 }, look: 'march' },
  admiral: { post: 'war', up: { fleet: 0.25, air: 0.2 }, down: { upkeep: 0.03 }, look: 'siege' },
  miser: { post: 'war', up: { upkeep: -0.12 }, down: { dmg: -0.04 }, look: 'trade' },
  mediator: { post: 'dip', up: { threat: -0.15 }, down: { income: -0.015 }, look: 'trade' },
  shadow: { post: 'dip', up: { spy: 0.12, spyDef: 0.15 }, down: { stab: -2 }, look: 'science' },
  tribune: { post: 'dip', up: { stab: 5, weary: -0.15 }, down: { trade: -0.15 }, look: 'people' },
  trader: { post: 'dip', up: { slots: 1, trade: 0.15 }, down: { spyDef: -0.1 }, look: 'trade' },
  victor: { post: 'dip', up: { integrate: 0.3, admin: -0.1 }, down: { threat: 0.1 }, look: 'attack' },
};
export const MINISTER_IDS = Object.keys(MINISTERS) as MinisterId[];
export const CAB_FIRST = 45, CAB_GAP = 150, CAB_AGAIN = 60, CAB_LATER = 90;
export const CAB_VETERAN = 730, CAB_VET_UP = 0.5, CAB_TERM = 365 * 5;
export const FIRE_STAB = -4, AFFAIR_DAYS = 45, AFFAIR_REST = 450, BACK_STAB = -5, DROP_STAB = 3, HUSH_DAYS = 20, HUSH_LEAK = 0.4, LEAK_STAB = -10;
export const MEDIATE = 1; // Vermittler: Beziehung zu jedem Nachbarn im Monat

// Eigene Streuung statt des Zufalls der Simulation, damit das Kabinett den Weltverlauf nicht verschiebt
function hash(a: number, b: number): number {
  let h = Math.imul(a + 0x9e37, 0x85ebca6b) ^ Math.imul(b + 0x7f4a, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  return (h ^ (h >>> 13)) >>> 0;
}
const live = (s: GameState): boolean => !!s.cities && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const veteran = (s: GameState, post: PostId): boolean => { const m = s.cabinet?.in[post]; return !!m && s.day - m.since >= CAB_VETERAN; };
/** Amt, für das gerade jemand gesucht wird. */
export function openPost(s: GameState): PostId | undefined {
  const c = s.cabinet;
  return live(s) && !c?.affair && s.day >= (c?.next ?? CAB_FIRST) ? POSTS.find((x) => !c?.in[x]) : undefined;
}
/** Drei Bewerber für ein Amt, fest bis zur Wahl. */
export function candidates(s: GameState, post: PostId): { id: MinisterId; name: string }[] {
  const c = s.cabinet, seed = (c?.n ?? 0) * 101 + s.player * 7 + POSTS.indexOf(post);
  const pool = MINISTER_IDS.filter((x) => MINISTERS[x].post === post && x !== c?.last), out: { id: MinisterId; name: string }[] = [];
  const names = namesOf(s.countries[s.player]);
  const taken = new Set([...POSTS.map((x) => c?.in[x]?.name), s.agent?.name, ...voicesOf(s.countries[s.player])]); // niemand soll zweimal mit anderer Rolle auftreten
  for (let i = 0; i < 3; i++) {
    const id = pool.splice(hash(seed, i) % pool.length, 1)[0];
    let k = hash(seed, i + 40) % names.length;
    for (let j = 0; j < names.length && taken.has(names[k]); j++) k = (k + 1) % names.length;
    taken.add(names[k]);
    out.push({ id, name: names[k] });
  }
  return out;
}
export function hire(s: GameState, id: MinisterId | ''): boolean {
  const post = openPost(s);
  if (!post) return false;
  const c = (s.cabinet ??= { in: {}, n: 0, next: 0 });
  if (id === '') { c.next = s.day + CAB_LATER; return true; }
  const pick = candidates(s, post).find((x) => x.id === id);
  if (!pick) return false;
  c.in[post] = { ...pick, since: s.day, trouble: s.day + 300 + (hash(s.player + c.n, s.day) % 900) };
  c.n++;
  c.next = s.day + CAB_GAP;
  s.events.push({ type: 'cabinet', how: 'in', post, name: pick.name });
  return true;
}
function leave(s: GameState, post: PostId): void {
  const c = s.cabinet!;
  c.last = c.in[post]!.id;
  delete c.in[post];
  if (c.affair?.post === post) delete c.affair;
  c.next = Math.max(c.next, s.day + CAB_AGAIN);
}
export function fire(s: GameState, post: PostId): boolean {
  const m = live(s) ? s.cabinet?.in[post] : undefined;
  if (!m || s.cabinet!.affair?.post === post) return false;
  leave(s, post);
  addStab(s, s.player, FIRE_STAB);
  s.events.push({ type: 'cabinet', how: 'fired', post, name: m.name });
  return true;
}
export const affairOpen = (s: GameState): boolean => live(s) && !!s.cabinet?.affair;
export const hushCost = (s: GameState): number => Math.max(0.05, s.stats[s.player].income) * HUSH_DAYS;
export function settleAffair(s: GameState, act: AffairAct): boolean {
  if (!affairOpen(s)) return false;
  const c = s.cabinet!, { post } = c.affair!, m = c.in[post]!, k = s.countries[s.player];
  let how: 'back' | 'drop' | 'hush' | 'leak' = act;
  if (act === 'back') addStab(s, s.player, BACK_STAB);
  else if (act === 'drop') { addStab(s, s.player, DROP_STAB); leave(s, post); }
  else if (act === 'hush') {
    if (k.treasury < hushCost(s)) return false;
    k.treasury -= hushCost(s);
    if ((hash(s.day, c.n + m.since) % 1000) / 1000 < HUSH_LEAK) { how = 'leak'; addStab(s, s.player, LEAK_STAB); leave(s, post); }
  } else return false;
  delete c.affair;
  s.events.push({ type: 'cabinet', how, post, name: m.name });
  return true;
}
export function cabinetStep(s: GameState): void {
  if (!live(s)) return;
  const c = (s.cabinet ??= { in: {}, n: 0, next: first(s, CAB_FIRST, 811, 0, 45) });
  // Bewerber warten, bis andere Fragen beantwortet sind
  if (s.day === c.next && openPost(s)) { if (quiet(s)) s.asked = s.day; else c.next++; }
  // Wer eine Affäre aussitzt, stellt sich vor den Minister
  if (c.affair && s.day > c.affair.until) settleAffair(s, 'back');
  for (const post of POSTS) {
    const m = c.in[post];
    if (!m) continue;
    const t = s.day - m.since;
    if (t >= CAB_TERM && c.affair?.post !== post) { leave(s, post); s.events.push({ type: 'cabinet', how: 'retired', post, name: m.name }); continue; }
    if (t === CAB_VETERAN) s.events.push({ type: 'cabinet', how: 'veteran', post, name: m.name });
    if (!c.affair && m.trouble && s.day >= m.trouble && s.day >= (c.calm ?? 0) && weighty(s)) {
      c.calm = s.day + AFFAIR_REST;
      delete m.trouble;
      c.affair = { post, kind: hash(m.since, s.day) % 3, until: s.day + AFFAIR_DAYS };
      s.events.push({ type: 'cabinet', how: 'affair', post, name: m.name });
    }
    if (m.id === 'mediator' && s.day % 30 === 0) for (const n of s.stats[s.player].neighbors) if (s.countries[n]?.alive) addRelation(s, n, s.player, MEDIATE);
  }
}
/** Wirkung einer Person; Erfahrene bringen die Hälfte mehr, ihre Schwäche bleibt. */
export function ministerFx(id: MinisterId, vet: boolean): Fx {
  const m = MINISTERS[id], out: Fx = { ...m.down };
  for (const [k, v] of Object.entries(m.up)) out[k as keyof Fx] = (out[k as keyof Fx] ?? 0) + (k === 'slots' ? v! : v! * (vet ? 1 + CAB_VET_UP : 1));
  return out;
}
export const cabinetFx = (s: GameState): Fx[] => POSTS.flatMap((x) => { const m = s.cabinet?.in[x]; return m ? [ministerFx(m.id, veteran(s, x))] : []; });
