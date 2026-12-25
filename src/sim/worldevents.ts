// Weltereignisse: Ab dem zweiten Jahr trifft mit etwas Glück einmal im Jahr eine Krise oder ein Aufschwung
// die ganze Welt oder einen Kontinent. Sie dauern ein Jahr und bringen Abwechslung ins Spätspiel.

import { WORLD_BOOM, WORLD_CRISIS, WORLD_EVENT_CHANCE, WORLD_EVENT_DAYS, WORLD_PLAGUE_LOSS } from './balance';
import { rand } from './rng';
import { CONTINENTS, type GameState, type WorldEventKind } from './types';

const KINDS: WorldEventKind[] = ['crisis', 'plague', 'boom'];
const KINDS_WORLD: WorldEventKind[] = [...KINDS, 'oilshock', 'drought', 'breakthrough', 'pirates']; // mit Städten und Rohstoffen

/** Einkommensfaktor eines Landes unter dem laufenden Weltereignis. */
export function worldIncomeFactor(s: GameState, c: number): number {
  const w = s.worldEvent;
  if (!w) return 1;
  if (w.kind === 'crisis') return 1 - WORLD_CRISIS;
  if (w.kind === 'boom' && s.countries[c].continent === w.continent) return 1 + WORLD_BOOM;
  return 1;
}

export function plagueActive(s: GameState): boolean {
  return s.worldEvent?.kind === 'plague';
}

export function worldEventStep(s: GameState): void {
  const w = s.worldEvent;
  if (w) {
    if (s.day >= w.until) {
      delete s.worldEvent;
      s.events.push({ type: 'worldEvent', kind: w.kind, continent: w.continent, on: false });
    }
    return;
  }
  if (s.day < 365 || s.day % 365 !== 200 || rand(s) >= (s.cities ? WORLD_EVENT_CHANCE * 1.8 : WORLD_EVENT_CHANCE)) return;
  const list = s.cities ? KINDS_WORLD : KINDS;
  const kind = list[Math.floor(rand(s) * list.length)];
  const ev: NonNullable<GameState['worldEvent']> = { kind, until: s.day + WORLD_EVENT_DAYS, from: s.day };
  if (kind === 'boom') ev.continent = CONTINENTS[Math.floor(rand(s) * CONTINENTS.length)];
  if (kind === 'plague') for (const c of s.countries) c.manpower *= 1 - WORLD_PLAGUE_LOSS;
  s.worldEvent = ev;
  s.events.push({ type: 'worldEvent', kind, continent: ev.continent, on: true });
}
