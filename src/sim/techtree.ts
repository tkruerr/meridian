// Technologiebaum: vier Zweige mit je acht Technologien. Wirkungen stehen als Zuschläge in fx (siehe mods.ts);
// `unlock` schaltet Truppengattungen und Fähigkeiten frei.

import type { Fx } from './mods';

export type Branch = 'military' | 'economy' | 'society' | 'space';
export interface Tech { id: string; branch: Branch; tier: number; need: string[]; fx: Fx }

const T = (id: string, branch: Branch, tier: number, need: string[], fx: Fx = {}): Tech => ({ id, branch, tier, need, fx });

export const TECHS: readonly Tech[] = [
  // Militär
  T('drill', 'military', 1, [], { dmg: 0.05 }),
  T('mountain', 'military', 1, [], { def: 0.03 }), // Gebirgsjäger
  T('artillery', 'military', 2, ['drill'], { siege: 0.15 }), // Artillerie
  T('mech', 'military', 3, ['drill', 'industry'], { hostile: 0.05 }), // Panzer
  T('logistics', 'military', 3, ['artillery'], { speed: 0.15, upkeep: -0.08 }),
  T('combined', 'military', 4, ['mech', 'logistics'], { dmg: 0.08, def: 0.05 }),
  T('drones', 'military', 5, ['combined', 'digital'], { dmg: 0.1, spy: 0.05 }),
  T('exo', 'military', 6, ['drones', 'automation'], { dmg: 0.12, def: 0.12 }),
  // Wirtschaft
  T('agrar', 'economy', 1, [], { food: 0.5, regen: 0.1 }),
  T('industry', 'economy', 1, [], { income: 0.05 }),
  T('rail', 'economy', 2, ['industry'], { income: 0.03, speed: 0.1 }),
  T('trade', 'economy', 2, ['agrar'], { slots: 1, trade: 0.25 }),
  T('finance', 'economy', 3, ['trade', 'rail'], { build: -0.2, income: 0.03 }),
  T('energy', 'economy', 4, ['finance'], { oil: -0.5, income: 0.05 }),
  T('automation', 'economy', 5, ['energy', 'digital'], { income: 0.08, upkeep: -0.05 }),
  T('fusion', 'economy', 6, ['automation'], { income: 0.12, oil: -0.3 }),
  // Gesellschaft
  T('education', 'society', 1, [], { research: 0.12 }),
  T('health', 'society', 1, [], { regen: 0.2, manpower: 0.08 }),
  T('admin', 'society', 2, ['education'], { admin: -0.2, integrate: 0.2 }),
  T('intel', 'society', 2, ['education'], { spy: 0.12, spyDef: 0.12 }),
  T('welfare', 'society', 3, ['health', 'admin'], { stab: 8, weary: -0.15 }),
  T('digital', 'society', 4, ['intel', 'finance'], { research: 0.18 }),
  T('media', 'society', 5, ['digital', 'welfare'], { stab: 6, threat: -0.15 }),
  T('ai', 'society', 6, ['media', 'automation'], { research: 0.25, income: 0.05, spyDef: 0.1 }),
  // Meer, Luft und Raumfahrt
  T('navy', 'space', 1, [], { fleet: 0.05 }), // Flotten
  T('flight', 'space', 2, ['navy', 'industry'], { air: 0.1 }), // Luftgeschwader
  T('missiles', 'space', 3, ['flight', 'artillery'], {}), // Raketen
  T('submarine', 'space', 3, ['flight'], { fleet: 0.25 }),
  T('satellite', 'space', 4, ['missiles', 'digital'], { research: 0.08, spy: 0.1, dmg: 0.03 }),
  T('nuclear', 'space', 5, ['satellite', 'energy'], { income: 0.03 }), // Atomwaffen
  T('station', 'space', 6, ['satellite', 'automation'], { research: 0.15 }),
  T('moonbase', 'space', 7, ['station', 'fusion'], { research: 0.2, stab: 10, income: 0.05 }), // Siegziel Raumfahrt
];

export const TECH_BY_ID: Record<string, Tech> = Object.fromEntries(TECHS.map((t) => [t.id, t]));
/** Forschungspunkte je Stufe; ein Land schafft je nach Reichtum etwa 1 bis 3 am Tag. */
export const TIER_COST = [0, 220, 380, 580, 850, 1200, 1650, 2500];
