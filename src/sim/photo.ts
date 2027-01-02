// Friedensfoto (nur Spieler): Nach einem Friedensschluss stellen sich beide Seiten auf der Grenzbrücke auf. Drei Bilder sind auf dem Film, und immer
// blinzelt, gähnt oder schaut jemand weg. Wer im richtigen Augenblick abdrückt, hat alle vier Gesichter. Das beste Bild zählt. Ohne Zufallsstrom.

import { addRelation } from './diplomacy';
import { asking } from './pace';
import { addStab } from './realm';
import type { GameState, PhotoJob } from './types';

export const PHOTO_SHOTS = 3, PHOTO_FACES = 4, PHOTO_SITES = 3, PHOTO_LOOP = 64, PHOTO_WIN = [12, 11, 10] as const, PHOTO_DAYS = 14, PHOTO_GAP = 180, PHOTO_STAB = [0, 1, 2, 3] as const, PHOTO_REL = [3, 6, 10, 15] as const;
/** Wie viele in den sechs Abschnitten zwischen zwei guten Augenblicken gerade nicht lächeln. */
const OFF = [1, 2, 3, 3, 2, 1];
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x5d3, 0x9e3779b1) ^ Math.imul(b + 0x71f, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0x27d4eb2f); return (h ^ (h >>> 16)) >>> 0; };
export const photoStart = (seed: number, n: number): number => 24 + (mix(seed, n) % 28);
/** Gesichter zum Zeitpunkt at (Zehntelsekunden): 0 lächelt, 1 bis 3 gerade nicht. Reihenfolge: du, das andere Land, Kind, Tier. */
export function photoFaces(seed: number, n: number, at: number): number[] {
  const win = PHOTO_WIN[Math.min(n, PHOTO_SHOTS - 1)], q = (((at - photoStart(seed, n)) % PHOTO_LOOP) + PHOTO_LOOP) % PHOTO_LOOP, out = [0, 0, 0, 0];
  if (q < win) return out;
  const part = Math.min(5, Math.floor(((q - win) * 6) / (PHOTO_LOOP - win))), h = mix(seed * 7 + n, part + 11), first = (h + part) % PHOTO_FACES, step = h & 16 ? 1 : 3;
  for (let i = 0; i < OFF[part]; i++) { const who = (first + i * step) % PHOTO_FACES; out[who] = 1 + ((h >>> (5 + i * 3)) % 3); }
  return out;
}
export const photoStars = (faces: readonly number[]): number => Math.max(0, faces.filter((f) => !f).length - 1);
export const photoBest = (x: Pick<PhotoJob, 'seed' | 'at'>): number => x.at.reduce((b, a, i) => (b < 0 || photoStars(photoFaces(x.seed, i, a)) > photoStars(photoFaces(x.seed, b, x.at[b])) ? i : b), -1);
export const photoOpen = (s: GameState): boolean => !!s.photo && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile && !!s.countries[s.photo.foe]?.alive;
export function openPhoto(s: GameState, foe: number, seed = s.day * 47 + (s.relSeed ?? 0)): void {
  asking(s); s.photoSite = ((s.photoSite ?? Math.abs(Math.floor(seed))) + 1) % PHOTO_SITES; // Brücke, Hafen und Alm wechseln sich ab
  s.photo = { foe, until: s.day + PHOTO_DAYS, seed, at: [], site: s.photoSite }; s.photoNext = s.day + PHOTO_GAP;
  s.events.push({ type: 'photo', how: 'start', foe });
}
/** Nach einem ausgehandelten Frieden zwischen a und b. */
export function photoCall(s: GameState, a: number, b: number): void {
  const foe = a === s.player ? b : b === s.player ? a : -1;
  if (foe < 0 || s.exile || s.photo || s.day < (s.photoNext ?? 0) || !s.countries[foe].alive || !s.countries[s.player].alive) return;
  openPhoto(s, foe);
}
/** at: Zeitpunkt des Auslösens in Zehntelsekunden; -1: ohne Foto nach Hause */
export function photoSnap(s: GameState, at: number): boolean {
  if (!photoOpen(s) || !Number.isInteger(at) || at < -1 || at > 1e6) return false;
  const x = s.photo!;
  if (at === -1 && !x.at.length) { delete s.photo; return true; }
  if (at >= 0) x.at.push(at);
  const n = photoStars(photoFaces(x.seed, photoBest(x), x.at[photoBest(x)]));
  if (at >= 0 && n < 3 && x.at.length < PHOTO_SHOTS) return true;
  delete s.photo; addStab(s, s.player, PHOTO_STAB[n]); addRelation(s, s.player, x.foe, PHOTO_REL[n]); s.events.push({ type: 'photo', how: 'done', foe: x.foe, n });
  return true;
}
export function photoStep(s: GameState): void { if (s.photo && (!photoOpen(s) || s.day > s.photo.until)) delete s.photo; }
