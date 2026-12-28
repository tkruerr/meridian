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

/** Durchbrüche, wenn der Baum ausgeforscht ist (lab.ts): je Bereich fünf, jeder mit Preis. */
export type LabField = 'war' | 'wealth' | 'people';
export const LABS: readonly { id: string; field: LabField; fx: Fx; again?: true }[] = [
  { id: 'x_swarm', field: 'war', fx: { dmg: 0.12, threat: 0.1 } },
  { id: 'x_shield', field: 'war', fx: { def: 0.14, income: -0.02 } },
  { id: 'x_ghost', field: 'war', fx: { hostile: 0.2, spy: 0.1, stab: -2 } },
  { id: 'x_robots', field: 'war', fx: { upkeep: -0.15, stab: -4 } },
  { id: 'x_rail', field: 'war', fx: { siege: 0.3, upkeep: 0.03 } },
  { id: 'x_market', field: 'wealth', fx: { income: 0.1, stab: -5 } },
  { id: 'x_deep', field: 'wealth', fx: { trade: 0.4, slots: 1, threat: 0.05 } },
  { id: 'x_wire', field: 'wealth', fx: { income: 0.05, oil: -0.3 } },
  { id: 'x_print', field: 'wealth', fx: { build: -0.25, speed: 0.05, manpower: -0.05 } },
  { id: 'x_gravity', field: 'wealth', fx: { speed: 0.2, income: 0.03, upkeep: 0.03 } },
  { id: 'x_genes', field: 'people', fx: { manpower: 0.2, regen: 0.3, stab: -2 } },
  { id: 'x_mind', field: 'people', fx: { research: 0.35, stab: -3 } },
  { id: 'x_rain', field: 'people', fx: { food: 1, regen: 0.15, stab: 3 } },
  { id: 'x_tongue', field: 'people', fx: { integrate: 0.5, admin: -0.2, weary: -0.1 } },
  { id: 'x_calm', field: 'people', fx: { stab: 9, weary: -0.2, dmg: -0.03 } },
  // Ist ein Bereich ausgeschöpft, geht es dort in kleinen Schritten weiter, so oft man will
  { id: 'x_tune', field: 'war', fx: { dmg: 0.02, def: 0.02 }, again: true },
  { id: 'x_patent', field: 'wealth', fx: { income: 0.02, trade: 0.03 }, again: true },
  { id: 'x_school', field: 'people', fx: { stab: 1, research: 0.03 }, again: true },
];
export const LAB_BY_ID: Record<string, (typeof LABS)[number]> = Object.fromEntries(LABS.map((x) => [x.id, x]));
