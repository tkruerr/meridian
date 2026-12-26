// Geheimcode knacken (nur Spieler): Im Krieg fängt der Funk eine verschlüsselte Nachricht ab. Drei verschiedene Zeichen aus sechs
// öffnen sie, vier Versuche hat der Spieler. Wer es schafft, liest eine Weile mit und kämpft besser. Ohne Zufallsstrom.

import { power } from './ai-diplomacy';
import type { Fx } from './mods';
import { asking, idle, jitter, quiet } from './pace';
import { atWar, enemiesOf } from './state';
import type { GameState } from './types';

export const CIPHER_LEN = 3, CIPHER_SIGNS = 6, CIPHER_TRIES = 4, CIPHER_DAYS = 20, CIPHER_GAP = 260, CIPHER_SPREAD = 90, CIPHER_FIGHT = 60, CIPHER_AGE = 25;
export const CIPHER_FX: Fx = { dmg: 0.08, def: 0.08 };
const alive = (s: GameState): boolean => s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const cipherOpen = (s: GameState): boolean => !!s.cipher && alive(s) && atWar(s, s.player, s.cipher.foe);
/** Je Zeichen: 2 richtig, 1 kommt vor, aber an anderer Stelle, 0 kommt nicht vor. */
export const cipherMarks = (code: readonly number[], g: readonly number[]): number[] => g.map((v, i) => (code[i] === v ? 2 : code.includes(v) ? 1 : 0));
export function openCipher(s: GameState, foe: number): void {
  asking(s);
  const left = Array.from({ length: CIPHER_SIGNS }, (_, i) => i), code = Array.from({ length: CIPHER_LEN }, (_, i) => left.splice(jitter(s, 311 + i * 17 + foe, left.length - 1), 1)[0]);
  s.cipher = { foe, until: s.day + CIPHER_DAYS, code, tries: [] };
  s.cipherNext = s.day + CIPHER_GAP + jitter(s, 83, CIPHER_SPREAD);
  s.events.push({ type: 'cipher', how: 'start', foe });
}
export function cipherTry(s: GameState, g: readonly number[]): boolean {
  if (!cipherOpen(s) || !Array.isArray(g) || g.length !== CIPHER_LEN || new Set(g).size !== CIPHER_LEN || !g.every((v) => Number.isInteger(v) && v >= 0 && v < CIPHER_SIGNS)) return false;
  const x = s.cipher!, won = g.every((v, i) => v === x.code[i]);
  x.tries.push([...g]);
  if (!won && x.tries.length < CIPHER_TRIES) return true;
  delete s.cipher;
  if (won) s.cipherFx = { foe: x.foe, until: s.day + CIPHER_FIGHT };
  s.events.push({ type: 'cipher', how: won ? 'cracked' : 'lost', foe: x.foe });
  return true;
}
export function cipherSkip(s: GameState): boolean {
  if (!cipherOpen(s)) return false;
  delete s.cipher;
  return true;
}
export const cipherFx = (s: GameState): Fx | null => (s.cipherFx && s.day < s.cipherFx.until && atWar(s, s.player, s.cipherFx.foe) ? CIPHER_FX : null);
export function cipherStep(s: GameState): void {
  const p = s.player;
  if (s.cipherFx && !cipherFx(s)) delete s.cipherFx;
  if (s.cipher) { if (!cipherOpen(s) || s.day > s.cipher.until) delete s.cipher; return; }
  if (!s.cities || !alive(s) || s.day % 5 !== 3 || s.day < (s.cipherNext ?? 0) || s.cipherFx || s.need || !quiet(s) || (s.day % 10 !== 3 && !idle(s))) return;
  const foe = enemiesOf(s, p).filter((e) => s.countries[e].alive && s.wars.some((w) => ((w.a === p && w.b === e) || (w.b === p && w.a === e)) && s.day - w.start >= CIPHER_AGE)).sort((a, b) => power(s, b) - power(s, a) || a - b)[0];
  if (foe !== undefined) openCipher(s, foe);
}
