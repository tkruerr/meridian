// Entscheidungen zur Lage: Sie kommen nur, wenn das Land des Spielers wirklich so dasteht (leere Kasse, besetztes Land,
// langer Krieg, mächtiger Nachbar). Rein als Daten wie in dilemma-more.ts, die sie einbindet.

import { allied, relation } from './diplomacy';
import type { MoreDilemma } from './dilemma-more';
import { foreignShare } from './occupation';
import type { BuildingId, GameState } from './types';

const days = (s: GameState, p: number) => s.countries[p].treasury / Math.max(0.05, s.stats[p].income);
const stab = (s: GameState, p: number) => s.countries[p].stab ?? 60;
const weary = (s: GameState, p: number) => s.countries[p].weary ?? 0;
const fights = (s: GameState, p: number) => s.wars.some((w) => w.a === p || w.b === p);
const levels = (s: GameState, p: number, b: BuildingId) => (s.cities ?? []).reduce((n, x) => n + (s.owner[x.cell] === p ? x.b[b] ?? 0 : 0), 0);
const richer = (s: GameState, p: number) => s.countries.filter((c) => c.alive && s.stats[c.id].income > s.stats[p].income).length;

/** Der Feind steht im Land: Diese Fragen kommen nur dann (pick in dilemma.ts). */
export const NOT_LAGE: readonly MoreDilemma[] = [
  { kind: 'frontHarvest', a: { gold: 14, men: -0.08 }, b: { stab: 5, gold: -6 } },
  { kind: 'trenchTown', a: { morale: 1, gold: -8 }, b: { stab: 5, weary: -0.05 } },
  { kind: 'museumCrates', a: { stab: 6, gold: -6 }, b: { gold: 30, stab: -7 } },
  { kind: 'grandpas', a: { men: 0.15, weary: 0.05 }, b: { morale: 1, stab: 3, gold: -5 } },
  { kind: 'radioSong', a: { weary: -0.15, men: -0.06 }, b: { men: 0.1, stab: -4 } },
];
export const LAGE: readonly MoreDilemma[] = [
  { kind: 'emptyVault', when: (s, p) => days(s, p) < 5, a: { gold: 25, stab: -8 }, b: { gold: 12, threat: 3 } },
  { kind: 'fullVault', when: (s, p) => days(s, p) > 120, a: { gold: -45, dev: 0.03, stab: 4 }, b: { stab: -5 } },
  { kind: 'nightRiots', when: (s, p) => stab(s, p) < 42, a: { gold: -20, stab: 14 }, b: { stab: 6, men: -0.15, threat: 3 } },
  { kind: 'goldenYears', when: (s, p) => stab(s, p) > 80, a: { dev: 0.02, stab: -7 }, b: { men: 0.2 } },
  { kind: 'schoolbook', when: (s, p) => foreignShare(s, p) > 0.08, a: { men: 0.15, stab: -6 }, b: { gold: -10, stab: 6 } },
  { kind: 'governor', when: (s, p) => foreignShare(s, p) > 0.2, a: { gold: -10, stab: 5 }, b: { gold: 22, stab: -7 } },
  { kind: 'hotline', other: true, who: (s, p, n) => relation(s, p, n) < -20, a: { rel: 25, stab: -4 }, b: { rel: -8, stab: 5 } },
  { kind: 'railLink', other: true, who: (s, p, n) => relation(s, p, n) > 30, a: { gold: -22, dev: 0.02, rel: 10 }, b: { gold: 5, rel: -8 } },
  { kind: 'poorNeighbour', other: true, who: (s, p, n) => s.stats[n].income < s.stats[p].income * 0.35, a: { gold: -10, rel: 30, threat: -4 }, b: { rel: -8, men: 0.1 } },
  { kind: 'portSale', other: true, who: (s, p, n) => s.stats[n].income > s.stats[p].income * 2.5, a: { gold: 45, stab: -8, rel: 10 }, b: { rel: -10, stab: 5 } },
  { kind: 'smugglers', when: (s, p) => levels(s, p, 'port') > 0, a: { gold: -8, stab: 5 }, b: { gold: 15, stab: -4, threat: 3 } },
  { kind: 'laureate', when: (s, p) => levels(s, p, 'university') > 2, a: { gold: -10, research: 0.4 }, b: { stab: 6, threat: -3 } },
  { kind: 'smog', when: (s, p) => levels(s, p, 'factory') > 3, a: { gold: -20, stab: 9 }, b: { gold: 15, stab: -8 } },
  { kind: 'manoeuvre', when: (s, p) => !fights(s, p) && s.countries.some((c) => c.alive && c.id !== p && allied(s, p, c.id)), a: { gold: -12, morale: 1, men: 0.1, threat: 4 }, b: { threat: -4, stab: 2 } },
  { kind: 'falseAlarm', when: (s, p) => !!s.countries[p].nukes, a: { threat: -10, stab: -4 }, b: { threat: 5, stab: 2 } },
  { kind: 'fieldPost', when: (s, p) => fights(s, p) && weary(s, p) > 0.25, a: { gold: -12, weary: -0.15 }, b: { men: 0.15, weary: 0.05 } },
  { kind: 'oldBarracks', when: (s, p) => !fights(s, p) && s.day > 1000 && weary(s, p) < 0.05, a: { gold: 28, men: -0.2 }, b: { gold: -10, men: 0.2 } },
  { kind: 'hostSummit', when: (s, p) => richer(s, p) < 10, a: { gold: -25, threat: -10, stab: 5 }, b: { threat: 4, gold: 5 } },
  { kind: 'taxHaven', when: (s, p) => richer(s, p) > 100, a: { gold: 35, threat: 5 }, b: { stab: 6 } },
];
