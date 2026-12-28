// Geistesblitze: Wer im Spiel tut, was zu einer Technologie passt, bekommt einen festen Teil ihrer Forschung geschenkt.
// So hängt die Forschung an dem, was ein Land wirklich macht: Eroberer lernen Kriegstechnik, Bauherren Wirtschaft.
// Gilt für alle Länder gleich; geprüft wird alle zehn Tage. Jede Bedingung ist ohne die Technologie selbst erfüllbar.

import { bump } from './counters';
import { alliesOf } from './diplomacy';
import { enemiesOf } from './state';
import { pactsOf } from './trade';
import { TECHS } from './techtree';
import type { BuildingId, GameState } from './types';

export const INSIGHT_SHARE = 0.35;
export const PRINT_SHARE = 0.4; // so viel der Forschung nimmt ein gekaufter Bauplan ab (blueprint.ts)
/** Anteil der Forschung, den ein Land bei `id` geschenkt bekommt: Geistesblitz und Bauplan. */
export const headStart = (s: GameState, c: number, id: string): number => (s.countries[c].insights?.includes(id) ? INSIGHT_SHARE : 0) + (s.countries[c].prints?.includes(id) ? PRINT_SHARE : 0);
export const INSIGHT_INTERVAL = 10;

interface Census { lv: Record<string, number>; mountain: number; abroad: number; xp: number; gens: number }
type Fn = (s: GameState, c: number, z: Census) => number;
interface Def { now: Fn; goal: number; city?: boolean } // city: höchstens so viel, wie die Städte des Landes hergeben

const lv = (b: BuildingId): Fn => (_s, _c, z) => z.lv[b] ?? 0;
const all: Fn = (_s, _c, z) => Object.values(z.lv).reduce((a, b) => a + b, 0);
const st = (f: (x: GameState['stats'][number]) => number | undefined): Fn => (s, c) => f(s.stats[c]) ?? 0;
const pacts: Fn = (s, c) => pactsOf(s, c).length;
const stab: Fn = (s, c) => Math.floor(s.countries[c].stab ?? 60);

export const INSIGHTS: Record<string, Def> = {
  drill: { now: (_s, _c, z) => Math.floor(z.xp * 100), goal: 5 },
  mountain: { now: (_s, _c, z) => z.mountain, goal: 2 },
  artillery: { now: lv('fort'), goal: 2, city: true },
  mech: { now: lv('factory'), goal: 4, city: true },
  logistics: { now: (_s, _c, z) => z.abroad, goal: 3 },
  combined: { now: st((x) => Object.values(x.kinds ?? {}).filter((n) => n > 0).length), goal: 3 },
  drones: { now: (_s, _c, z) => Math.floor(z.xp * 100), goal: 30 },
  exo: { now: (_s, _c, z) => z.gens, goal: 3 },
  agrar: { now: (s, c) => s.countries[c].invested ?? 0, goal: 1 },
  industry: { now: lv('factory'), goal: 2, city: true },
  rail: { now: all, goal: 6, city: true },
  trade: { now: pacts, goal: 2 },
  finance: { now: (s, c) => Math.max(0, Math.floor(s.countries[c].treasury / Math.max(0.01, s.stats[c].income))), goal: 120 },
  energy: { now: st((x) => Math.floor(x.sup?.[1] ?? 0)), goal: 3 },
  automation: { now: lv('factory'), goal: 8, city: true },
  fusion: { now: (s, c) => s.countries[c].wonders?.length ?? 0, goal: 1 },
  education: { now: lv('university'), goal: 1, city: true },
  health: { now: lv('barracks'), goal: 2, city: true },
  admin: { now: st((x) => x.occupied + (x.integrating ?? 0)), goal: 25 },
  intel: { now: (s, c) => (s.countries[c].spy || s.countries[c].spyNext !== undefined ? 1 : 0), goal: 1 },
  welfare: { now: (s, c) => ((s.countries[c].tax ?? 0) < 0 ? 1 : 0), goal: 1 },
  digital: { now: lv('university'), goal: 4, city: true },
  media: { now: (s, c) => alliesOf(s, c).length, goal: 2 },
  ai: { now: lv('university'), goal: 6, city: true },
  navy: { now: lv('port'), goal: 1, city: true },
  flight: { now: lv('barracks'), goal: 3, city: true },
  missiles: { now: st((x) => x.kinds?.art), goal: 2 },
  submarine: { now: st((x) => x.kinds?.fleet), goal: 3 },
  satellite: { now: (s, c) => s.countries[c].resBudget ?? 0, goal: 2 },
  nuclear: { now: st((x) => Math.floor(x.sup?.[3] ?? 0)), goal: 2 },
  station: { now: (s, c) => s.countries[c].projects?.length ?? 0, goal: 2 },
  moonbase: { now: stab, goal: 80 },
};

function census(s: GameState, only = -1): Census[] {
  const z: Census[] = s.countries.map(() => ({ lv: {}, mountain: 0, abroad: 0, xp: 0, gens: 0 }));
  for (const x of s.cities ?? []) {
    const o = z[s.owner[x.cell]];
    if (o) for (const [b, n] of Object.entries(x.b)) o.lv[b] = (o.lv[b] ?? 0) + (n ?? 0);
  }
  const foes = new Map<number, number[]>();
  for (const a of s.armies) {
    if (only >= 0 && a.owner !== only) continue;
    const o = z[a.owner];
    if (a.gen) o.gens++;
    o.xp = Math.max(o.xp, a.xp ?? 0);
    if (a.kind === 'fleet') continue;
    if (s.relief?.[a.cell] === 1) o.mountain++;
    let f = foes.get(a.owner);
    if (!f) foes.set(a.owner, (f = enemiesOf(s, a.owner)));
    if (f.length && s.terrain[a.cell] && f.includes(s.core[a.cell])) o.abroad++;
  }
  return z;
}

function progress(s: GameState, c: number, id: string, z: Census): { have: number; goal: number } {
  const d = INSIGHTS[id], goal = d.city ? Math.max(1, Math.min(d.goal, 2 * (s.stats[c].cityCount ?? 0))) : d.goal;
  return { have: Math.min(goal, Math.max(0, d.now(s, c, z))), goal };
}
/** Stand aller noch offenen Geistesblitze eines Landes (für die Anzeige). */
export function insightProgress(s: GameState, c: number): Record<string, { have: number; goal: number }> {
  const z = census(s, c)[c];
  return Object.fromEntries(TECHS.map((t) => [t.id, progress(s, c, t.id, z)]));
}
export const hasInsight = (s: GameState, c: number, id: string): boolean => !!s.countries[c].insights?.includes(id);

export function insightStep(s: GameState): void {
  if (s.day % INSIGHT_INTERVAL !== 1) return;
  const z = census(s);
  for (const k of s.countries) {
    if (!k.alive) continue;
    const first = !k.insights; // was ein Land zu Beginn schon mitbringt, gilt still
    const list = (k.insights ??= []);
    for (const t of TECHS) {
      if (list.includes(t.id) || k.techs?.includes(t.id)) continue;
      const { have, goal } = progress(s, k.id, t.id, z[k.id]);
      if (have < goal) continue;
      list.push(t.id);
      if (k.research?.id === t.id) k.research.left = Math.max(0, k.research.left - k.research.total * INSIGHT_SHARE);
      if (k.id === s.player && !first) { bump(s, 'insights'); s.events.push({ type: 'insight', tech: t.id }); }
    }
  }
}
