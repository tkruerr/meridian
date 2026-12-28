// Truppengattungen, Erfahrung und Generäle. Werte sind Faktoren gegenüber der Infanterie.

import { localNames } from './persons';
import { forgeFx } from './forge';
import { restFight } from './rest';
import { ARMY_SIZE, MERC_UPKEEP_FACTOR, UPKEEP_PER_1000_PER_DAY } from './balance';
import { supplyRatio } from './cities';
import { ART_VS_DIG, digCover, frontAttack, frontSpeed, frontTaken } from './front';
import { loreAttack, loreBonus, loreCover } from './legend';
import { mods } from './mods';
import { bulwarkCover } from './role';
import { rand } from './rng';
import type { Army, Continent, GameState, GeneralTrait, UnitKind } from './types';

export interface Unit { cost: number; upkeep: number; atk: number; def: number; speed: number; hostile: number; siege: number; size: number; tech: string; port?: boolean }
export const UNITS: Record<UnitKind, Unit> = {
  inf: { cost: 1, upkeep: 1, atk: 1, def: 1, speed: 1, hostile: 1, siege: 1, size: ARMY_SIZE, tech: '' },
  mtn: { cost: 1.5, upkeep: 1.2, atk: 1.05, def: 1.12, speed: 1.05, hostile: 1.1, siege: 1, size: ARMY_SIZE, tech: 'mountain' },
  art: { cost: 2, upkeep: 1.5, atk: 1.35, def: 0.8, speed: 0.85, hostile: 0.85, siege: 2, size: ARMY_SIZE, tech: 'artillery' },
  tank: { cost: 2.6, upkeep: 2, atk: 1.45, def: 1.15, speed: 1.6, hostile: 1.7, siege: 0.8, size: ARMY_SIZE, tech: 'mech' },
  fleet: { cost: 3, upkeep: 1.4, atk: 1.2, def: 1.1, speed: 1.5, hostile: 1, siege: 0, size: ARMY_SIZE, tech: 'navy', port: true },
};
export const UNIT_KINDS = Object.keys(UNITS) as UnitKind[];
export const unit = (a: Army): Unit => UNITS[a.kind ?? 'inf'];
export const isFleet = (a: Army): boolean => a.kind === 'fleet';

// Gelände: 0 Ebene, 1 Gebirge, 2 Wüste, 3 Dschungel, 4 Tundra
export const RELIEF_SPEED = [1, 0.65, 0.85, 0.7, 0.8];
export const RELIEF_DEF = [0, 0.25, 0, 0.12, 0.05]; // weniger Schaden für den, der dort steht
export const RELIEF_TANK = [1, 0.6, 1.05, 0.65, 0.9]; // Panzer greifen in schwerem Gelände schlechter an

export const XP_PER_DAY = 0.006; // Kampftag
export const XP_DMG = 0.25; // volle Erfahrung: +25 % Schaden
export const COMBINED_ARMS = 0.1; // zwei Landgattungen nebeneinander

// ---------- Generäle ----------
export const TRAITS: readonly GeneralTrait[] = ['attack', 'defence', 'march', 'siege', 'morale'];
const TRAIT_BASE: Record<GeneralTrait, number> = { attack: 0.12, defence: 0.12, march: 0.2, siege: 0.5, morale: 0.25 };
export const GENERAL_MAX_LEVEL = 5;
export const GENERAL_COST_DAYS = 20;
export const generalLevel = (xp: number): number => Math.min(GENERAL_MAX_LEVEL, 1 + Math.floor(Math.sqrt(xp / 25)));
export const EXTRA_TALENT = 0.7; // zusätzliche Begabungen aus der Laufbahn wirken etwas schwächer
/** Was eine Begabung auf dieser Stufe bringt, als Anteil (0,12 = 12 %). */
export const talentPower = (t: GeneralTrait, level = 1, extra = false): number => TRAIT_BASE[t] * (extra ? EXTRA_TALENT : 1 + 0.25 * (level - 1));
/** Wirkung eines Generals für die Eigenschaft t (0 ohne passenden General). */
export function genBonus(a: Army, t: GeneralTrait): number {
  if (!a.gen) return 0;
  if (a.gen.trait === t) return talentPower(t, generalLevel(a.gen.xp));
  return a.gen.extra?.includes(t) ? talentPower(t, 1, true) : 0;
}

/** Zwölf Nachnamen, die zum Land passen. */
export const namesOf = (k: { tag: string; continent: Continent }): readonly string[] => localNames(k.tag) ?? NAMES[k.continent];
/** Vier davon sprechen für die Kräfte im Land (faction.ts), in deren Reihenfolge. Gäste heißen anders, damit niemand zweimal mit anderer Rolle auftritt. */
export function voicesOf(k: { tag: string; continent: Continent }): string[] {
  const l = namesOf(k); let h = 7;
  for (const x of k.tag) h = (h * 31 + x.charCodeAt(0)) >>> 0;
  return [0, 3, 6, 9].map((i) => l[(h + i) % l.length]);
}
const NAMES: Record<Continent, string[]> = {
  EU: ['Falk', 'Moreau', 'Lindqvist', 'Rossi', 'Novak', 'Varga', 'Petrescu', 'Janssen', 'Almeida', 'Hartmann', 'Kowal', 'Sorensen'],
  AS: ['Tanaka', 'Rahman', 'Li', 'Kapoor', 'Nguyen', 'Haddad', 'Yilmaz', 'Park', 'Suleiman', 'Bayar', 'Santos', 'Karimi'],
  AF: ['Okafor', 'Mbeki', 'Diallo', 'Tesfaye', 'Mensah', 'Banda', 'Traore', 'Kamau', 'Benali', 'Ndlovu', 'Sesay', 'Abebe'],
  NA: ['Carter', 'Ramirez', 'Bennett', 'Tremblay', 'Morales', 'Hayes', 'Whitaker', 'Castillo', 'Brooks', 'Delgado', 'Sullivan', 'Vega'],
  SA: ['Silva', 'Quispe', 'Fernandez', 'Rojas', 'Duarte', 'Acosta', 'Barros', 'Medina', 'Pereira', 'Salazar', 'Ibarra', 'Campos'],
  OC: ['Walker', 'Tui', 'Marsh', 'Kelaua', 'Harris', 'Rangi', 'Cole', 'Vakata', 'Reid', 'Sione', 'Flynn', 'Mataafa'],
};
export function generalSlots(s: GameState, c: number): number { return Math.min(6, 1 + Math.floor(s.stats[c].armies / 3)); }
export function generalCount(s: GameState, c: number): number { let n = 0; for (const a of s.armies) if (a.owner === c && a.gen) n++; return n; }
export const generalCost = (s: GameState, c: number): number => Math.max(0.5, s.stats[c].income * GENERAL_COST_DAYS);
export function canAppoint(s: GameState, c: number, id: number): boolean {
  const a = s.armies.find((x) => x.id === id);
  return !!a && a.owner === c && !a.gen && generalCount(s, c) < generalSlots(s, c) && s.countries[c].treasury >= generalCost(s, c);
}
export function appoint(s: GameState, c: number, id: number, trait?: GeneralTrait): boolean {
  if (!canAppoint(s, c, id)) return false;
  s.countries[c].treasury -= generalCost(s, c);
  const names = namesOf(s.countries[c]);
  s.armies.find((x) => x.id === id)!.gen = { name: names[Math.floor(rand(s) * names.length)], trait: trait && TRAITS.includes(trait) ? trait : TRAITS[Math.floor(rand(s) * TRAITS.length)], xp: 0 };
  return true;
}

// ---------- Kampf- und Marschwerte ----------
/** Allgemeiner Kampfbonus eines Landes ohne einzelne Armee (für Kräftevergleiche der KI). */
export function attackFactorBase(s: GameState, c: number): number {
  const m = mods(s, c);
  return Math.max(0.3, 1 + (m.dmg + m.def) / 2);
}
export function attackFactor(s: GameState, a: Army): number {
  const m = mods(s, a.owner);
  let f = unit(a).atk * Math.max(0.3, 1 + m.dmg + genBonus(a, 'attack') + loreAttack(s, a) + (a.xp ?? 0) * XP_DMG + (isFleet(a) ? m.fleet : 0));
  if (a.kind === 'tank') { f *= 0.6 + 0.4 * supplyRatio(s, a.owner, 1); if (s.relief) f *= RELIEF_TANK[s.relief[a.cell]]; }
  else if (a.kind === 'fleet') f *= 0.6 + 0.4 * supplyRatio(s, a.owner, 1);
  if (a.job) f *= a.job === 'raid' ? 0.8 : 1.2; // verstreut auf Kaperfahrt, geschlossen im Geleit
  return f * frontAttack(a) * restFight(a) * forgeFx(s, a.owner, a.kind, 0);
}
/** Schadensfaktor für den Getroffenen (kleiner ist besser). */
export function damageTaken(s: GameState, a: Army): number {
  const m = mods(s, a.owner);
  let f = 1 / (unit(a).def * Math.max(0.3, 1 + m.def + genBonus(a, 'defence') + loreCover(s, a)));
  if (a.kind !== 'fleet') f *= bulwarkCover(s, a);
  if (s.relief && a.kind !== 'fleet') f *= 1 - RELIEF_DEF[s.relief[a.cell]] * (a.kind === 'mtn' && s.relief[a.cell] === 1 ? 1.6 : 1);
  return (f * frontTaken(a)) / (restFight(a) * forgeFx(s, a.owner, a.kind, 1));
}
/** Verhältnis Angreifer → Ziel: Schiffe gegen Land, Transporter gegen Kriegsschiffe. */
export function matchup(s: GameState, a: Army, b: Army): number {
  const af = a.kind === 'fleet', bf = b.kind === 'fleet';
  if (af && bf) return 1;
  if (af) return s.terrain[b.cell] === 0 ? 2.5 : 0.35;
  if (bf) return s.terrain[a.cell] === 0 ? 0.4 : 0.3;
  if (a.kind === 'art' && b.dig) { const d = digCover(b); return (1 - d * (1 - ART_VS_DIG)) / (1 - d); } // Artillerie bricht Stellungen auf
  return 1;
}
export function speedFactor(s: GameState, a: Army, hostile: boolean): number {
  const u = unit(a), m = mods(s, a.owner);
  let f = hostile ? u.hostile * (1 + m.hostile) : u.speed;
  f *= (1 + m.speed + genBonus(a, 'march') + loreBonus(a, 'chase')) * forgeFx(s, a.owner, a.kind, 2);
  if (a.kind === 'tank' || a.kind === 'fleet') f *= 0.7 + 0.3 * supplyRatio(s, a.owner, 1);
  if (s.relief && a.kind !== 'fleet' && a.next >= 0) { const r = s.relief[a.next]; if (r && !(a.kind === 'mtn' && r === 1) && a.lore?.id !== 'scout') f *= RELIEF_SPEED[r]; }
  return Math.max(0.2, f * (a.kind === 'fleet' ? 1 : frontSpeed(a, hostile)));
}

/** Unterhalt am Tag für eine neue Truppe dieser Gattung, gerechnet wie in der Tagesabrechnung. */
export function unitPay(s: GameState, c: number, kind: UnitKind, men: number, merc = false): number {
  return (men / 1000) * UPKEEP_PER_1000_PER_DAY * s.countries[c].costFactor * (merc ? MERC_UPKEEP_FACTOR : 1) * UNITS[kind].upkeep * forgeFx(s, c, kind, 3) * Math.max(0.3, 1 + mods(s, c).upkeep);
}
