// Geschichten in Fortsetzungen: Entscheidungen, deren Wahl Monate später eine weitere auslöst.
// Rein als Daten; Anzeige, Kosten und Wirkungen laufen über die Entscheidungen (dilemma.ts).
// Der Ausgang mit mehreren Möglichkeiten hängt nicht am Zufallsstrom der Simulation.

import type { MoreDilemma } from './dilemma-more';
import { thirdOf } from './third';
import { NONE, type GameState } from './types';

/** na/nb: mögliche Fortsetzungen nach Wahl 0 bzw. 1; start: kann eine Geschichte eröffnen. */
export interface Story extends MoreDilemma { start?: boolean; na?: string[]; nb?: string[] }
export const STORY_DELAY = 70, STORY_SPREAD = 80; // Tage bis zur Fortsetzung
export const STORY_SHARE = 0.4; // so oft beginnt statt einer einzelnen Entscheidung eine Geschichte

export const STORIES: readonly Story[] = [
  // Der Volksredner
  { kind: 'orator', start: true, a: { stab: 4 }, b: { stab: -4 }, na: ['oratorCrowd'], nb: ['oratorMartyr'] },
  { kind: 'oratorCrowd', a: { gold: -10, stab: 10 }, b: { stab: -10, men: 0.05 }, na: ['oratorMinister'] },
  { kind: 'oratorMinister', a: { stab: -6, gold: 15 }, b: { stab: 8, research: -0.3, threat: 5 } },
  { kind: 'oratorMartyr', a: { gold: -15, stab: 10 }, b: { stab: -8 } },
  // Das Bergwerk
  { kind: 'mine', start: true, a: { gold: -30 }, b: { gold: 20 }, na: ['mineRich', 'mineCollapse'], nb: ['mineFirm'] },
  { kind: 'mineRich', a: { gold: 60 }, b: { gold: 10, dev: 0.04 } },
  { kind: 'mineCollapse', a: { gold: -25, stab: 12 }, b: { stab: -12 } },
  { kind: 'mineFirm', a: { gold: 40, threat: 8, stab: 4 }, b: { stab: 5, gold: -5 } },
  // Der Politiker im Exil
  { kind: 'exile', start: true, other: true, a: { gold: -8, rel: -15 }, b: { rel: 20, stab: -3 }, na: ['exilePlan'], nb: ['exileThanks'] },
  { kind: 'exilePlan', other: true, a: { gold: -30 }, b: { rel: 8 }, na: ['exileCrown', 'exileFail'] },
  { kind: 'exileCrown', other: true, a: { rel: 60 }, b: { gold: 50, rel: 10 } },
  { kind: 'exileFail', other: true, a: { threat: 8, rel: -20 }, b: { gold: -20, stab: -4 } },
  { kind: 'exileThanks', other: true, a: { gold: 25 }, b: { men: 0.2, rel: 10 } },
  // Das geheime Labor
  { kind: 'lab', start: true, a: { gold: -25 }, b: { research: 0.1 }, na: ['labBreak', 'labLeak'] },
  { kind: 'labBreak', a: { research: 1, threat: 5 }, b: { threat: -10, stab: 6, gold: 10 } },
  { kind: 'labLeak', a: { stab: -5, threat: -5, gold: -10 }, b: { gold: -3 }, nb: ['labTruth'] },
  { kind: 'labTruth', a: { stab: -6 }, b: { stab: -14, gold: 5 } },
  // Der ehrgeizige General
  { kind: 'marshal', start: true, a: { men: 0.15, morale: 1 }, b: { stab: 3, men: -0.05 }, na: ['marshalCoup'], nb: ['marshalMemoir'] },
  { kind: 'marshalCoup', a: { gold: -20, stab: 6 }, b: { men: 0.2, stab: -8, threat: 6 } },
  { kind: 'marshalMemoir', a: { stab: -3, gold: 12 }, b: { stab: -6, threat: -4 } },
  // Die Brücke
  { kind: 'bridge', start: true, other: true, a: { gold: -25, rel: 10 }, b: { rel: -5, gold: 5 }, na: ['bridgeOpen', 'bridgeCracks'] },
  { kind: 'bridgeOpen', other: true, a: { dev: 0.03, rel: 20 }, b: { gold: 45, rel: -5 } },
  { kind: 'bridgeCracks', other: true, a: { gold: -20, stab: 6, dev: 0.02 }, b: { stab: -10, rel: -10, gold: 10 } },
  // Das Goldschiff
  { kind: 'wreck', start: true, other: true, a: { gold: -12 }, b: { gold: 12 }, na: ['wreckGold', 'wreckClaim'] },
  { kind: 'wreckGold', a: { gold: 50 }, b: { gold: 20, stab: 9 } },
  { kind: 'wreckClaim', other: true, a: { gold: 45, rel: -30 }, b: { gold: 18, rel: 18 } },
  // Das Jugendparlament
  { kind: 'youth', start: true, a: { gold: -5, stab: 4 }, b: { stab: -3 }, na: ['youthVote'], nb: ['youthStrike'] },
  { kind: 'youthVote', a: { gold: -22, stab: 10, research: 0.2 }, b: { stab: -8 } },
  { kind: 'youthStrike', a: { gold: -12, stab: 9 }, b: { stab: -8, men: 0.08 } },
  // Die geteilte Stadt
  { kind: 'town', start: true, other: true, a: { gold: -12, rel: -15, stab: 4 }, b: { rel: 12, gold: 8 }, na: ['townTunnel'], nb: ['townUnion'] },
  { kind: 'townTunnel', other: true, a: { stab: -4, rel: -10 }, b: { rel: 25, stab: 4 } },
  { kind: 'townUnion', other: true, a: { gold: -10, dev: 0.02, rel: 15 }, b: { gold: 25, rel: -15 } },
  // Das Signal aus dem All
  { kind: 'signal', start: true, a: { gold: -15 }, b: { stab: -2, gold: 6 }, na: ['signalReal', 'signalOven'], nb: ['signalLeak'] },
  { kind: 'signalReal', a: { research: 0.8, threat: -6 }, b: { research: 1.1, threat: 7 } },
  { kind: 'signalOven', a: { stab: 5, gold: -4 }, b: { stab: -6 } },
  { kind: 'signalLeak', a: { stab: -5, research: 0.4 }, b: { stab: -9, gold: 10 } },
  // Der König der Schmuggler
  { kind: 'kingpin', start: true, a: { gold: -8, stab: 4 }, b: { gold: 22, stab: -4 }, na: ['kingpinTrial'], nb: ['kingpinBook'] },
  { kind: 'kingpinTrial', a: { gold: 30, stab: -5 }, b: { gold: -10, stab: 10 } },
  { kind: 'kingpinBook', a: { gold: -25, stab: 3 }, b: { stab: -10, threat: -5 } },
  // Die Wunderpille
  { kind: 'pill', start: true, a: { gold: 20, stab: 3 }, b: { gold: -8 }, na: ['pillGood', 'pillSick'], nb: ['pillProof'] },
  { kind: 'pillGood', a: { gold: 35 }, b: { men: 0.12, stab: 6 } },
  { kind: 'pillSick', a: { gold: -28, stab: 8 }, b: { stab: -14 } },
  { kind: 'pillProof', a: { gold: 25, research: 0.2 }, b: { stab: 9, threat: -6 } },
  // Das große Turnier
  { kind: 'cup', start: true, other: true, a: { gold: -15, rel: 12 }, b: { rel: -10, stab: 4 }, na: ['cupFinal'], nb: ['cupEmpty'] },
  { kind: 'cupFinal', other: true, a: { stab: 10, rel: -12 }, b: { stab: -3, rel: 25 } },
  { kind: 'cupEmpty', other: true, a: { gold: -8, rel: 14 }, b: { stab: -5, men: 0.06 } },
];
export const storyDef = (kind: string): Story | undefined => STORIES.find((d) => d.kind === kind);
/** Hat diese Wahl noch ein Nachspiel? */
export const hasSequel = (kind: string, opt: number): boolean => !!(opt === 2 ? thirdOf(kind)?.next : opt === 0 ? storyDef(kind)?.na : storyDef(kind)?.nb);

/** Eine noch nicht erzählte Geschichte oder undefined; r in 0…1. Sind alle erzählt, geht es von vorn los. */
export function openStory(s: GameState, r: number, neighbour: boolean, fits: (d: Story) => boolean = () => true): Story | undefined {
  if (s.story) return undefined;
  let list = STORIES.filter((d) => d.start && (!d.other || neighbour) && fits(d));
  const fresh = list.filter((d) => !s.told?.includes(d.kind));
  if (fresh.length) list = fresh; else s.told = [];
  return list[Math.floor(r * list.length)];
}
/** Nach einer Wahl die Fortsetzung vormerken. */
export function planSequel(s: GameState, kind: string, opt: number, other: number, r: number): void {
  const d = storyDef(kind);
  if (!d) return;
  if (d.start) (s.told ??= []).push(kind);
  const third = thirdOf(kind)?.next, next = opt === 2 ? third && [third] : opt === 0 ? d.na : d.nb;
  if (next) s.story = { kind: next[Math.floor(r * next.length)], other, day: s.day + STORY_DELAY + Math.floor(((r * 7) % 1) * STORY_SPREAD) };
}
/** Fällige Fortsetzung holen. Ist das beteiligte Land untergegangen oder im Krieg mit dem Spieler, endet die Geschichte. */
export function dueSequel(s: GameState): { kind: string; other: number } | null {
  const n = s.story;
  if (!n || s.day < n.day) return null;
  delete s.story;
  const gone = n.other !== -1 && (n.other === NONE || !s.countries[n.other]?.alive || s.wars.some((w) => (w.a === n.other && w.b === s.player) || (w.b === n.other && w.a === s.player)));
  return gone ? null : { kind: n.kind, other: n.other };
}
