// Rat zum Staatskurs: Wer noch auf „Ausgleich“ steht, verschenkt etwas. Eine einmal gewählte Richtung redet niemand dem Spieler aus.

import { citiesOf } from './cities';
import { lawShift } from './lawshift';
import { COURSES } from './mods';
import { canCourse, courseCost } from './realm';
import { enemiesOf } from './state';
import type { CourseId, GameState } from './types';

export const COURSE_BACK = 730; // Handelsnation lohnt sich, wenn sie sich in so vielen Tagen bezahlt macht
export const COURSE_KEEP = 2; // so oft muss der Preis in der Kasse liegen
export const COURSE_LOW = 50; // darunter braucht das Land zuerst Ruhe
/** Gold am Tag durch den Wechsel vom heutigen Kurs. */
export const courseGold = (s: GameState, p: number, id: CourseId): number => lawShift(s, p, COURSES[s.countries[p].course ?? 'balance'], COURSES[id]).gold;
/** Setzt der Spieler sichtbar auf Wissen? Mehr Stufen Universität als Fabrik und Hafen, oder der Minister soll Universitäten bauen. */
const scholarly = (s: GameState, p: number): boolean => {
  const sum = (b: 'university' | 'factory' | 'port'): number => (s.cities ? citiesOf(s, p).reduce((n, i) => n + (s.cities![i].b[b] ?? 0), 0) : 0);
  return s.deputy?.lean === 'mind' || sum('university') > sum('factory') + sum('port');
};
export interface CourseTip { id: CourseId; cost: number; gold: number }
export function courseCounsel(s: GameState): CourseTip | null {
  const p = s.player, k = s.countries[p];
  if (!k?.alive || (k.course ?? 'balance') !== 'balance') return null;
  const cost = courseCost(s, p), trade = courseGold(s, p, 'trade');
  if (k.treasury < cost * COURSE_KEEP) return null;
  const id: CourseId = (k.stab ?? 60) < COURSE_LOW ? 'welfare' : enemiesOf(s, p).length ? 'military' : !scholarly(s, p) && trade > 0 && cost / trade <= COURSE_BACK ? 'trade' : 'science';
  return canCourse(s, p, id) ? { id, cost, gold: courseGold(s, p, id) } : null;
}
