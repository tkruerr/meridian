// Konstruktionsbüro (nur Spieler): Der Spieler verteilt fünf Punkte auf einen eigenen Entwurf für Gewehr, Geschütz, Panzer
// oder Schiff. Nach drei Monaten zeigt der Probelauf eine Kinderkrankheit oder einen Glücksgriff; dann entscheidet er,
// ob er so in Serie geht oder nachbessert. Wer alles auf eine Karte setzt, bekommt öfter Ärger.

import { bump } from './counters';
import { updateStats } from './state';
import { hasTech } from './tech';
import type { ForgeKind, GameState, UnitKind } from './types';

/** Reihenfolge der Felder: Feuerkraft, Panzerung, Tempo, Sparsamkeit. */
export const FORGE_FIELDS = ['hit', 'armor', 'speed', 'cheap'] as const;
export const FORGE_KINDS: readonly ForgeKind[] = ['inf', 'art', 'tank', 'fleet'];
export const FORGE_POINTS = 5, FORGE_MAX = 3, FORGE_NAMES = 6;
export const FORGE_PAY = 18, FIX_PAY = 6, FORGE_DAYS = 90, FIX_DAYS = 30, FORGE_ASK = 60;
/** Wirkung je Punkt. */
export const FORGE_FX = [0.03, 0.03, 0.05, 0.05] as const;
/** Kinderkrankheit: Wer in einem Feld übertreibt, verliert in einem anderen. */
const FLAW: readonly { at: number; v: number }[] = [{ at: 1, v: -1.5 }, { at: 2, v: -2 }, { at: 3, v: -1.5 }, { at: 0, v: -1.5 }];
const TECH: Record<ForgeKind, string> = { inf: '', art: 'artillery', tank: 'mech', fleet: 'navy' };

const inc = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
export const forgeCost = (s: GameState, fix = false): number => inc(s) * (fix ? FIX_PAY : FORGE_PAY);
function odd(a: number, b: number): number {
  let h = Math.imul(a ^ 0x6a09e6, 0x9e3779b1) ^ Math.imul(b + 0x3c6ef, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
/** Gefahr einer Kinderkrankheit und Aussicht auf einen Glücksgriff für eine Verteilung. */
export function forgeOdds(pts: readonly number[]): { flaw: number; gift: number } {
  const top = Math.max(...pts);
  return top >= 3 ? { flaw: 0.6, gift: 0.1 } : pts.filter((v) => v === top).length > 1 ? { flaw: 0.35, gift: 0.25 } : { flaw: 0.25, gift: 0.35 };
}
export const forgeValid = (pts: readonly number[]): boolean => pts.length === 4 && pts.every((v) => Number.isInteger(v) && v >= 0 && v <= FORGE_MAX) && pts.reduce((a, b) => a + b, 0) === FORGE_POINTS;
export function forgeBlock(s: GameState, kind: ForgeKind): '' | 'busy' | 'tech' | 'gold' {
  const p = s.player;
  if (s.forge) return 'busy';
  if (TECH[kind] && !hasTech(s, p, TECH[kind])) return 'tech';
  return s.countries[p].treasury < forgeCost(s) ? 'gold' : '';
}
export const forgeOpen = (s: GameState): boolean => !!s.forge?.test && s.player >= 0 && s.countries[s.player].alive && !s.exile;

// ---------- Extrarunden auf dem Testgelände: Jede gelungene macht das stärkste Feld besser, mit jeder steigt die Gefahr einer Panne, und die kostet alles ----------
export const LAP_MAX = 5, LAP_GAIN = 0.25, LAP_LOSS = -0.5, LAP_RISK = [0.08, 0.18, 0.32, 0.48, 0.65];
export const lapField = (pts: readonly number[]): number => pts.indexOf(Math.max(...pts));
export const lapOpen = (s: GameState): boolean => forgeOpen(s) && !s.forge!.broke && (s.forge!.laps ?? 0) < LAP_MAX;
/** Punkte des Entwurfs nach Probelauf und Extrarunden. */
export function forgePts(f: NonNullable<GameState['forge']>): number[] {
  const top = lapField(f.pts), lap = f.broke ? LAP_LOSS : LAP_GAIN * (f.laps ?? 0);
  return f.pts.map((v, i) => v + (f.test && 'at' in f.test && f.test.at === i ? f.test.v : 0) + (i === top ? lap : 0));
}
export function forgeLap(s: GameState): boolean {
  if (!lapOpen(s)) return false;
  const f = s.forge!, n = f.laps ?? 0;
  if (odd(f.until * 7 + n, f.name * 13 + f.pts[0] * 5 + f.pts[1] * 3 + f.kind.length) < LAP_RISK[n]) { f.broke = true; delete f.laps; } else f.laps = n + 1;
  return true;
}
export function startForge(s: GameState, kind: ForgeKind, pts: number[], name: number): boolean {
  const p = s.player;
  if (!s.cities || p < 0 || !s.countries[p].alive || s.exile || !FORGE_KINDS.includes(kind) || !Array.isArray(pts) || !forgeValid(pts) || !Number.isInteger(name) || name < 0 || name >= FORGE_NAMES || forgeBlock(s, kind)) return false;
  s.countries[p].treasury -= forgeCost(s);
  s.forge = { kind, pts: [...pts], name, until: s.day + FORGE_DAYS };
  s.events.push({ type: 'forge', how: 'start', kind, name });
  return true;
}
function serial(s: GameState): void {
  const f = s.forge!;
  (s.designs ??= {})[f.kind] = { name: f.name, pts: forgePts(f), since: s.day };
  s.events.push({ type: 'forge', how: 'serial', kind: f.kind, name: f.name });
  delete s.forge;
  bump(s, 'designs');
  updateStats(s);
}
export function meetForge(s: GameState, act: 'take' | 'fix' | 'drop' | 'lap'): boolean {
  if (act === 'lap') return forgeLap(s);
  if (!forgeOpen(s)) return false;
  const f = s.forge!, t = f.test!;
  if (act === 'take') { serial(s); return true; }
  if (act === 'drop') { delete s.forge; return true; }
  if (act !== 'fix' || !('v' in t) || t.v > 0 || s.countries[s.player].treasury < forgeCost(s, true)) return false;
  s.countries[s.player].treasury -= forgeCost(s, true);
  delete f.test;
  f.fixed = true;
  f.until = s.day + FIX_DAYS;
  return true;
}
export function forgeStep(s: GameState): void {
  const f = s.forge, p = s.player;
  if (!f || p < 0) return;
  if (!s.countries[p].alive || s.exile) { delete s.forge; return; }
  if (s.day < f.until) return;
  if (f.test) { serial(s); return; } // keine Antwort: Der Entwurf geht so in Serie, wie er ist
  if (f.fixed) { serial(s); return; }
  const o = forgeOdds(f.pts), r = odd(s.day, s.rng), top = f.pts.indexOf(Math.max(...f.pts));
  f.test = r < o.flaw ? { ...FLAW[top] } : r < o.flaw + o.gift ? { at: Math.floor(odd(s.day + 1, s.rng) * 4), v: 1 } : {};
  f.until = s.day + FORGE_ASK;
  s.events.push({ type: 'forge', how: 'test', kind: f.kind, name: f.name });
}
/** Faktor eines Feldes für die Truppen eines Landes, 1 ohne eigenen Entwurf. */
export function forgeFx(s: GameState, c: number, kind: UnitKind | undefined, field: 0 | 1 | 2 | 3): number {
  if (c !== s.player || !s.designs) return 1;
  const d = s.designs[(kind ?? 'inf') as ForgeKind];
  return d ? 1 + FORGE_FX[field] * d.pts[field] * (field === 3 ? -1 : 1) : 1;
}
