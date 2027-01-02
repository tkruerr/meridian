// Die alte Inschrift (nur Spieler): Beim Bau einer U-Bahn taucht ein Tempel auf. Drei Tafeln zeigen Zeichen und Bild, daraus lässt sich
// ablesen, was jedes Zeichen heißt. Dreimal richtig gelesen öffnet das Tor. Ohne Zufallsstrom.

import { adventure, began, jitter } from './pace';
import { addStab } from './realm';
import type { GameState } from './types';

export const GLYPH_ROUNDS = 3, GLYPH_PICKS = 4, GLYPH_SIGNS = 10, GLYPH_FIRST = 110, GLYPH_GAP = 520, GLYPH_SPREAD = 160, GLYPH_DAYS = 12, GLYPH_STAB = [1, 1, 2, 3] as const, GLYPH_MOOD = 3;
/** Ein Bild: Anzahl 1 bis 3, Farbe 0 bis 2, Ding 0 bis 3 (Fisch, Vogel, Boot, Haus) */
export type GlyphWord = readonly [n: number, col: number, thing: number];
/** order: welche Eigenschaft an welcher Stelle steht (0 Anzahl, 1 Farbe, 2 Ding); in der ersten Runde sind es nur zwei Stellen */
export interface GlyphRound { order: number[]; signs: number[][]; known: GlyphWord[]; ask: GlyphWord; picks: GlyphWord[]; ok: number }
const mix = (a: number, b: number): number => { let h = Math.imul(a + 0x6b1, 0x9e3779b1) ^ Math.imul(b + 0x3d5, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return (h ^ (h >>> 13)) >>> 0; };
const shuffle = <T>(l: readonly T[], seed: number): T[] => l.map((v, i) => ({ v, k: mix(seed, i) })).sort((a, b) => a.k - b.k).map((x) => x.v);
/** Je Eigenschaft kommen zwei Werte vor. Die Tafeln sind so gewählt, dass jedes Zeichen der Frage schon einmal zu sehen war und eindeutig ist. */
export function glyphRound(seed: number, round: number): GlyphRound {
  const q = seed * 7 + round * 131, two = round === 0, order = shuffle(two ? [0, 2] : [0, 1, 2], q + 1), pool = shuffle(Array.from({ length: GLYPH_SIGNS }, (_, i) => i), q + 2);
  const signs = [pool.slice(0, 3), pool.slice(3, 6), pool.slice(6, 10)], [n1, n2] = shuffle([1, 2, 3], q + 3), [c1, c2] = shuffle([0, 1, 2], q + 4), [t1, t2] = shuffle([0, 1, 2, 3], q + 5);
  const known = shuffle<GlyphWord>(two ? [[n1, c1, t1], [n2, c1, t1], [n1, c1, t2]] : [[n1, c1, t1], [n2, c2, t1], [n2, c1, t2]], q + 6), ask: GlyphWord = two ? [n2, c1, t2] : [n1, c2, t2];
  const n3 = 6 - n1 - n2, wrong: GlyphWord[] = two ? [[n1, c1, t2], [n2, c1, t1], [n3, c1, t2]] : [[n2, c2, t2], [n1, c1, t2], [n1, c2, t1]], picks = shuffle([ask, ...wrong], q + 7);
  return { order, signs, known, ask, picks, ok: picks.indexOf(ask) };
}
/** Die Zeichen eines Bildes in der Reihenfolge der Inschrift */
export const glyphText = (r: GlyphRound, w: GlyphWord): number[] => r.order.map((a) => (a === 0 ? r.signs[0][w[0] - 1] : r.signs[a][w[a]]));
export const glyphOpen = (s: GameState): boolean => !!s.glyph && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export function openGlyph(s: GameState, seed = s.day * 97 + (s.relSeed ?? 0)): void {
  began(s, 'glyph'); const kit = (s.glyphKit = s.glyphKit === 0 ? 1 : 0); // Tempel und Raumschiff wechseln sich ab
  s.glyph = { ...(kit ? { kit } : {}), until: s.day + GLYPH_DAYS, seed, picks: [] }; s.glyphNext = s.day + GLYPH_GAP + jitter(s, 281, GLYPH_SPREAD); s.events.push({ type: 'glyph', how: 'start', kit });
}
/** pick: gewählte Antwort; -1: den Fachleuten überlassen */
export function glyphGo(s: GameState, pick: number): boolean {
  if (!glyphOpen(s)) return false;
  const x = s.glyph!; if (pick === -1) { delete s.glyph; return true; }
  if (!Number.isInteger(pick) || pick < 0 || pick >= GLYPH_PICKS) return false;
  x.picks.push(pick); if (x.picks.length < GLYPH_ROUNDS) return true;
  const n = x.picks.filter((v, i) => v === glyphRound(x.seed, i).ok).length; delete s.glyph; addStab(s, s.player, GLYPH_STAB[n]); if (n === 3 && s.factions?.mood) s.factions.mood.people = Math.min(100, s.factions.mood.people + GLYPH_MOOD);
  s.events.push({ type: 'glyph', how: 'done', n: Math.max(1, n), kit: x.kit });
  return true;
}
export function glyphStep(s: GameState): void {
  const p = s.player;
  if (s.glyph) { if (!glyphOpen(s) || s.day > s.glyph.until) delete s.glyph; return; }
  if (!s.cities || p < 0 || !s.countries[p]?.alive || s.exile || s.day < (s.glyphNext ?? GLYPH_FIRST) || s.day % 5 !== 1 || !adventure(s, 'glyph') || s.dilemma || s.summit || s.showdown || s.speech || s.mole || s.kick || s.feast || s.outage || s.blaze || s.band || s.fake || s.rat || s.lion || s.shred || s.coon || s.boat || s.cogs || s.dog || s.sock || s.lamp || s.quest || s.sweep || s.coin || s.veil || s.coup?.night) return;
  openGlyph(s);
}
