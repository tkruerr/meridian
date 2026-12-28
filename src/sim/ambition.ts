// Reichsziele: Der Spieler wählt aus drei großen Vorhaben eines, mit Frist über Jahre. Geschafft gibt es
// einen dauerhaften Vorteil, der das Land prägt; verfehlt kostet es Stabilität. So hat jede Partie eine eigene Richtung.
// Auswahl ohne Zufallsstrom der Simulation, damit KI und Kriege unverändert bleiben.

import { bump, counter } from './counters';
import { alliesOf, relation, vassalsOf } from './diplomacy';
import { addStab } from './realm';
import { enemiesOf } from './state';
import { pactsOf } from './trade';
import type { BuildingId, GameState } from './types';

export const AMBITION_FIRST = 60, AMBITION_GAP = 180, AMBITION_RETRY = 365, AMBITION_CHOICES = 3;

interface Def {
  id: string;
  years: number;
  goal: (s: GameState, p: number, arg: number) => number;
  now: (s: GameState, p: number, arg: number) => number;
  delta?: boolean; // gezählt ab dem Tag der Wahl
  arg?: (s: GameState, p: number) => number; // z. B. der Erzrivale; -1: Ziel nicht möglich
  when?: (s: GameState, p: number) => boolean;
}
const levels = (s: GameState, p: number, b: BuildingId): number => (s.cities ?? []).reduce((n, c) => n + (s.owner[c.cell] === p ? c.b[b] ?? 0 : 0), 0);
const cityCount = (s: GameState, p: number) => s.stats[p].cityCount ?? 0;
/** Höchstmögliche Stufen begrenzen das Ziel, damit es auch kleine Länder erreichen. */
const levelGoal = (want: number, b: BuildingId) => (s: GameState, p: number) => Math.min(levels(s, p, b) + want, Math.max(levels(s, p, b) + 1, 3 * cityCount(s, p)));
const roomFor = (b: BuildingId) => (s: GameState, p: number) => levels(s, p, b) < 3 * cityCount(s, p);

const free = (s: GameState, p: number): boolean => s.countries[p].overlord < 0; // ein Vasall darf keine Kriege erklären
export const AMBITIONS: readonly Def[] = [
  { id: 'realm', years: 8, goal: (s, p) => Math.max(40, Math.round(s.stats[p].cells * 0.4)), now: (s, p) => s.stats[p].cells, delta: true, when: free },
  { id: 'rival', years: 6, goal: () => 1, arg: rivalOf, now: (s, p, r) => (!s.countries[r]?.alive || s.countries[r].overlord === p || s.owner[s.countries[r].capital] === p ? 1 : 0), when: free },
  { id: 'sword', years: 5, goal: () => 15, now: (s) => counter(s, 'battles'), delta: true, when: free },
  { id: 'dictate', years: 6, goal: () => 3, now: (s) => counter(s, 'treaties') + counter(s, 'ultimata'), delta: true, when: free },
  { id: 'lords', years: 8, goal: (s, p) => vassalsOf(s, p).length + 2, now: (s, p) => vassalsOf(s, p).length, when: free },
  { id: 'league', years: 5, goal: () => 3, now: (s, p) => alliesOf(s, p).filter((a) => relation(s, p, a) >= 40).length, when: (s, p) => s.countries[p].overlord < 0 && alliesOf(s, p).length < 3 },
  { id: 'traders', years: 5, goal: () => 3, now: (s, p) => pactsOf(s, p).length, when: (s, p) => pactsOf(s, p).length < 3 },
  { id: 'savants', years: 6, goal: () => 9, now: (s, p) => s.countries[p].techs?.length ?? 0, delta: true, when: (s, p) => (s.countries[p].techs?.length ?? 0) <= 20 },
  { id: 'works', years: 6, goal: levelGoal(6, 'factory'), now: (s, p) => levels(s, p, 'factory'), when: roomFor('factory') },
  { id: 'bastion', years: 5, goal: levelGoal(5, 'fort'), now: (s, p) => levels(s, p, 'fort'), when: roomFor('fort') },
  { id: 'haven', years: 5, goal: () => 1095, now: (s) => counter(s, 'peaceDays'), delta: true, when: (s, p) => enemiesOf(s, p).length === 0 },
  { id: 'waves', years: 6, goal: () => 4, now: (s, p) => s.stats[p].kinds?.fleet ?? 0, when: (s, p) => levels(s, p, 'port') > 0 && (s.stats[p].kinds?.fleet ?? 0) < 4 },
  { id: 'marvel', years: 8, goal: (s, p) => (s.countries[p].wonders?.length ?? 0) + 1, now: (s, p) => s.countries[p].wonders?.length ?? 0, when: (s) => s.day > 1500 },
];
const BY_ID: Record<string, Def> = Object.fromEntries(AMBITIONS.map((a) => [a.id, a]));
export const ambitionDef = (id: string): Def | undefined => BY_ID[id];

/** Erzrivale: der stärkste verfeindete, nicht übermächtige Nachbar. */
export function rivalOf(s: GameState, p: number): number {
  let best = -1, bestV = 0;
  for (const n of s.stats[p].neighbors) {
    if (!s.countries[n].alive || s.countries[n].overlord === p || s.countries[p].overlord === n || alliesOf(s, p).includes(n)) continue;
    const r = relation(s, p, n);
    const ratio = s.stats[n].armyStrength / Math.max(1, s.stats[p].armyStrength);
    if (r > 5 || ratio > 2.5) continue;
    const v = 1 + ratio - r / 50;
    if (v > bestV) { bestV = v; best = n; }
  }
  return best;
}

function mix(a: number, b: number): number {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function offer(s: GameState): string[] {
  const p = s.player, had = new Set(s.countries[p].perks ?? []);
  const pool = AMBITIONS.filter((d) => !had.has(d.id) && d.id !== s.lastAmbition && (!d.when || d.when(s, p)) && (!d.arg || d.arg(s, p) >= 0)).map((d) => d.id);
  const out: string[] = [];
  while (pool.length && out.length < AMBITION_CHOICES) out.push(...pool.splice(Math.floor(mix(s.day * 7 + out.length, p + 19 + (s.relSeed ?? 0)) * pool.length), 1));
  return out;
}

export function chooseAmbition(s: GameState, id: string): boolean {
  const p = s.player, d = BY_ID[id];
  if (!d || s.ambition || !s.ambitionOffer?.includes(id)) return false;
  const arg = d.arg ? d.arg(s, p) : -1;
  if (d.arg && arg < 0) { s.ambitionOffer = offer(s); return false; } // der Rivale ist inzwischen keiner mehr
  const from = d.delta ? d.now(s, p, arg) : 0;
  s.ambition = { id, from, goal: d.goal(s, p, arg), until: s.day + 365 * d.years, ...(arg >= 0 ? { arg } : {}) };
  delete s.ambitionOffer;
  s.events.push({ type: 'ambition', id, phase: 'start' });
  return true;
}

export function ambitionProgress(s: GameState): { have: number; goal: number } {
  const a = s.ambition!;
  return { have: Math.max(0, Math.min(a.goal, BY_ID[a.id].now(s, s.player, a.arg ?? -1) - a.from)), goal: a.goal };
}

export function ambitionStep(s: GameState): void {
  const p = s.player, k = s.countries[p];
  if (p < 0 || !k?.alive) return;
  if (enemiesOf(s, p).length === 0) bump(s, 'peaceDays');
  const a = s.ambition;
  if (a) {
    const { have, goal } = ambitionProgress(s);
    const won = have >= goal;
    if (!won && s.day < a.until) return;
    if (won) { (k.perks ??= []).push(a.id); addStab(s, p, 10); bump(s, 'ambitions'); } else addStab(s, p, -10);
    s.lastAmbition = a.id;
    s.nextAmbition = s.day + (won ? AMBITION_GAP : AMBITION_RETRY);
    delete s.ambition;
    s.events.push({ type: 'ambition', id: a.id, phase: won ? 'won' : 'lost' });
    return;
  }
  if (s.ambitionOffer?.length) {
    // Alle halbe Jahre frische Vorschläge, falls keiner passt
    if (s.day % 180 === 0) s.ambitionOffer = offer(s);
    return;
  }
  if (s.day < (s.nextAmbition ?? AMBITION_FIRST)) return;
  const list = offer(s);
  if (!list.length) { s.nextAmbition = s.day + AMBITION_GAP; return; }
  s.ambitionOffer = list;
  s.events.push({ type: 'ambition', id: '', phase: 'offer' });
}
