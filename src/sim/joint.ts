// Gemeinsames Ziel (nur Spieler): Kämpft ein Verbündeter oder Vasall gegen denselben Gegner, gibt der Spieler eine Stadt aus,
// auf die alle zumarschieren. Fällt sie rechtzeitig, schweißt das zusammen. Verfehlt er sie, sind die Freunde enttäuscht.

import { citiesOf } from './cities';
import { addRelation, linked, relation } from './diplomacy';
import { atWar } from './state';
import type { GameState } from './types';

export const JOINT_DAYS = 150, JOINT_REL = 15, JOINT_WIN = 12, JOINT_FAIL = -5, JOINT_CITIES = 3, JOINT_REST = 30;
export const JOINT_WEIGHT = 2.5, JOINT_NEED = 0.75; // so viel wichtiger als jedes andere Angriffsziel ist es den Helfern; auf die Armeen des Spielers verlassen sie sich zum Teil

/** Wer zieht mit gegen diesen Gegner? */
export const jointMates = (s: GameState, foe: number): number[] => (s.player < 0 || !atWar(s, s.player, foe) ? [] :
  s.countries.filter((c) => c.alive && c.id !== s.player && linked(s, s.player, c.id) && atWar(s, c.id, foe) && relation(s, s.player, c.id) >= JOINT_REL && s.stats[c.id].armies > 0).map((c) => c.id));
/** Hauptstadt und größte Städte des Gegners. */
export function jointCities(s: GameState, foe: number): number[] {
  if (!s.cities) return [];
  const cap = s.countries[foe].capital, list = citiesOf(s, foe), pop = (i: number) => s.cities![i].pop + (s.cities![i].cell === cap ? 1e9 : 0);
  return list.sort((a, b) => pop(b) - pop(a) || a - b).slice(0, JOINT_CITIES);
}
export function jointBlock(s: GameState, i: number): '' | 'none' | 'busy' | 'wait' {
  const x = s.cities?.[i], foe = x ? s.owner[x.cell] : -1;
  if (!x || !s.countries[foe]?.alive || !jointMates(s, foe).length) return 'none';
  return s.joint ? 'busy' : s.day < (s.jointNext ?? 0) ? 'wait' : '';
}
export function setJoint(s: GameState, i: number): boolean {
  if (jointBlock(s, i) !== '') return false;
  const foe = s.owner[s.cities![i].cell], by = jointMates(s, foe);
  s.joint = { city: i, foe, by, until: s.day + JOINT_DAYS };
  s.events.push({ type: 'joint', how: 'start', city: i, foe, by });
  return true;
}
/** Zelle, auf die dieses Land auf Bitte des Spielers marschiert, sonst -1. */
export const jointAim = (s: GameState, id: number): number => (s.joint?.by.includes(id) && s.cities ? s.cities[s.joint.city].cell : -1);
export function jointStep(s: GameState): void {
  const x = s.joint, p = s.player;
  if (!x || !s.cities) return;
  const o = s.owner[s.cities[x.city].cell], by = x.by.filter((c) => s.countries[c].alive && linked(s, p, c));
  const won = o === p || by.includes(o), over = p < 0 || !s.countries[p].alive || !by.length || !atWar(s, p, x.foe);
  if (!won && !over && s.day < x.until) return;
  delete s.joint;
  s.jointNext = s.day + JOINT_REST;
  if (over && !won) return; // Friede oder kein Helfer mehr: niemand ist enttäuscht
  for (const c of by) addRelation(s, p, c, won ? JOINT_WIN : JOINT_FAIL);
  s.events.push({ type: 'joint', how: won ? 'won' : 'late', city: x.city, foe: x.foe, by });
}
