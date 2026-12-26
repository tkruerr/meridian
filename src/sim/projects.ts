// Großprojekte: teure, langwierige Bauvorhaben mit dauerhafter Wirkung. Sie geben reichen Ländern
// ein langfristiges Ziel für ihr Gold (eine Goldsenke im Spätspiel) und wirken je Land nur einmal.

import { PROJECT_ACADEMY_TECH, PROJECT_COST_DAYS, PROJECT_DAYS, PROJECT_PRICE_STEP, PROJECT_TRADE_GAIN } from './balance';
import { isCore, updateStats } from './state';
import type { GameState, ProjectId } from './types';

export const PROJECTS: readonly ProjectId[] = ['trade', 'fortress', 'academy', 'reform', 'levy'];

export function hasProject(s: GameState, c: number, p: ProjectId): boolean {
  return !!s.countries[c]?.projects?.includes(p);
}

/** Jedes weitere Projekt kostet mehr; Grundlage ist das Tageseinkommen. */
export function projectCost(s: GameState, c: number): number {
  const n = s.countries[c].projects?.length ?? 0;
  return Math.max(0.01, s.stats[c].income) * PROJECT_COST_DAYS * (1 + PROJECT_PRICE_STEP * n);
}

export function canBuild(s: GameState, c: number, p: ProjectId): boolean {
  const k = s.countries[c];
  return !!k && k.alive && PROJECTS.includes(p) && !k.building && !hasProject(s, c, p) && k.treasury >= projectCost(s, c);
}

export function startProject(s: GameState, c: number, p: ProjectId): boolean {
  if (!canBuild(s, c, p)) return false;
  const k = s.countries[c];
  k.treasury -= projectCost(s, c);
  k.building = { id: p, done: s.day + PROJECT_DAYS };
  s.events.push({ type: 'project', country: c, project: p, done: false });
  return true;
}

/** Fertige Bauvorhaben abschließen und ihre einmalige Wirkung anwenden. */
export function projectStep(s: GameState): void {
  let done = false;
  for (const k of s.countries) {
    const b = k.building;
    if (!b || b.done > s.day) continue;
    delete k.building;
    if (!k.alive) continue;
    (k.projects ??= []).push(b.id);
    if (b.id === 'trade') {
      const { landCells, core, owner, cellIncome } = s, id = k.id, gain = 1 + PROJECT_TRADE_GAIN;
      for (let i = 0; i < landCells.length; i++) {
        const cell = landCells[i];
        if (core[cell] === id || (owner[cell] === id && isCore(s, cell, id))) cellIncome[cell] *= gain;
      }
    } else if (b.id === 'academy') k.tech *= 1 + PROJECT_ACADEMY_TECH;
    s.events.push({ type: 'project', country: k.id, project: b.id, done: true });
    done = true;
  }
  if (done) updateStats(s);
}
