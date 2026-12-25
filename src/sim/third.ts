// Der dritte Weg (nur Spieler): Manche Entscheidungen haben eine dritte, bessere Antwort, die nur offensteht, wenn das Land
// vorher etwas dafür getan hat: ein Ruf, eine Technologie, ein Ausbau, Verbündete, erfahrene Generäle oder Ruhe im Land.

import { allied } from './diplomacy';
import type { Effect } from './dilemma-more';
import { hasTech } from './tech';
import type { BuildingId, FameId, GameState } from './types';
import { generalLevel } from './units';

export type ThirdNeed = 'gen' | 'ally' | 'stab' | { fame: FameId } | { tech: string } | { b: BuildingId };
export interface Third { need: ThirdNeed; fx: Effect; next?: string }
export const THIRD_FAME = 3, THIRD_STAB = 70, THIRD_GEN = 2, THIRD_LEVELS = 2;

export const THIRDS: Readonly<Record<string, Third>> = {
  strike: { need: { fame: 'kind' }, fx: { stab: 9, gold: -6 } },
  lottery: { need: { fame: 'kind' }, fx: { gold: 7, stab: 5 } },
  nightRiots: { need: { fame: 'kind' }, fx: { gold: -4, stab: 15 } },
  youthStrike: { need: { fame: 'kind' }, fx: { gold: -3, stab: 9 } },
  peaceMarch: { need: { fame: 'kind' }, fx: { stab: 5, weary: -0.12 } },
  scandal: { need: { fame: 'iron' }, fx: { stab: 5, gold: 6 } },
  governor: { need: { fame: 'iron' }, fx: { gold: 14, stab: 4 } },
  taxHaven: { need: { fame: 'iron' }, fx: { gold: 26, stab: 3 } },
  marshalCoup: { need: { fame: 'iron' }, fx: { stab: 5, men: 0.08 } },
  deserters: { need: { fame: 'iron' }, fx: { men: 0.1, morale: 1 } },
  press: { need: { fame: 'sly' }, fx: { stab: 7, threat: -2 } },
  spyCaught: { need: { fame: 'sly' }, fx: { rel: 8, research: 0.25 } },
  hotline: { need: { fame: 'sly' }, fx: { rel: 20, research: 0.15 } },
  smugglers: { need: { fame: 'sly' }, fx: { gold: 12, stab: 4 } },
  exilePlan: { need: { fame: 'sly' }, fx: { gold: -15 }, next: 'exileCrown' },
  kingpinTrial: { need: { fame: 'sly' }, fx: { gold: 25, stab: 6 } },
  brain: { need: { fame: 'builder' }, fx: { gold: -5, research: 0.35, stab: 2 } },
  portSale: { need: { fame: 'builder' }, fx: { gold: 25, rel: 8, dev: 0.01 } },
  bridgeCracks: { need: { fame: 'builder' }, fx: { gold: -8, stab: 6, dev: 0.02 } },
  farm: { need: { fame: 'builder' }, fx: { gold: -12, dev: 0.02, stab: 2 } },
  border: { need: { fame: 'friend' }, fx: { rel: 18, gold: 6 } },
  emptyVault: { need: { fame: 'friend' }, fx: { gold: 25, stab: -1 } },
  wreckClaim: { need: { fame: 'friend' }, fx: { gold: 32, rel: 12 } },
  townTunnel: { need: { fame: 'friend' }, fx: { rel: 22, gold: 8, stab: 4 } },
  cupFinal: { need: { fame: 'friend' }, fx: { stab: 8, rel: 20 } },
  orator: { need: { fame: 'friend' }, fx: { stab: 6 }, next: 'oratorMinister' },
  oilfind: { need: { tech: 'energy' }, fx: { gold: 28, stab: 2 } },
  dam: { need: { tech: 'energy' }, fx: { gold: -18, dev: 0.02, rel: 5 } },
  smog: { need: { tech: 'energy' }, fx: { gold: -5, stab: 9 } },
  hacker: { need: { tech: 'digital' }, fx: { gold: -4, research: 0.2, stab: 3 } },
  quake: { need: 'gen', fx: { gold: -10, stab: 9 } },
  mineCollapse: { need: 'gen', fx: { gold: -10, stab: 13 } },
  volunteers: { need: 'gen', fx: { men: 0.14, research: 0.1 } },
  olympics: { need: 'ally', fx: { gold: -14, stab: 9, threat: -9 } },
  hostSummit: { need: 'ally', fx: { gold: -8, threat: -10, stab: 4 } },
  fullVault: { need: 'ally', fx: { gold: -30, dev: 0.03, stab: 3 } },
  startup: { need: { b: 'university' }, fx: { gold: -7, research: 0.5 } },
  lab: { need: { b: 'university' }, fx: { gold: -20 }, next: 'labBreak' },
  pill: { need: { b: 'university' }, fx: { gold: 4, stab: 2 }, next: 'pillGood' },
  robots: { need: { b: 'university' }, fx: { gold: -10, dev: 0.025, stab: 2 } },
  fishing: { need: { b: 'port' }, fx: { rel: 8, gold: 12 } },
  museum: { need: 'stab', fx: { gold: 7, stab: 6 } },
};
export const thirdOf = (kind: string): Third | undefined => (Object.hasOwn(THIRDS, kind) ? THIRDS[kind] : undefined);
/** Hat das Land, was der dritte Weg verlangt? */
export function thirdOpen(s: GameState, kind: string): boolean {
  const p = s.player, x = thirdOf(kind), n = x?.need;
  if (!n || !s.cities || p < 0) return false;
  if (n === 'gen') return s.armies.some((a) => a.owner === p && a.gen && generalLevel(a.gen.xp) >= THIRD_GEN);
  if (n === 'ally') return s.countries.some((c) => c.alive && c.id !== p && allied(s, p, c.id));
  if (n === 'stab') return (s.countries[p].stab ?? 60) >= THIRD_STAB;
  if ('fame' in n) return (s.fame?.p[n.fame] ?? 0) >= THIRD_FAME;
  if ('tech' in n) return hasTech(s, p, n.tech);
  return s.cities.reduce((v, c) => v + (s.owner[c.cell] === p ? c.b[n.b] ?? 0 : 0), 0) >= THIRD_LEVELS;
}
