// Palastliga: gegen acht Figuren aus dem Spiel antreten, eine nach der anderen. Je drei Abenteuer, die Punktetafel steht dazwischen
// (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795).

import type { CastId } from './cast';
import { box, ease, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
/** Spielrunden je Begegnung */
export const DUEL_LEN = 3;
/** p: Aussicht auf jeden der drei Sterne; best: Regal im Abenteuerbuch, in dem die Figur besonders gut ist */
export interface Rival { id: CastId; p: number; best: string }
export const RIVALS: readonly Rival[] = [
  { id: 'waldi', p: 0.24, best: 'help' }, { id: 'trude', p: 0.36, best: 'fest' }, { id: 'emil', p: 0.44, best: 'brain' }, { id: 'otto', p: 0.52, best: 'war' },
  { id: 'rita', p: 0.58, best: 'quick' }, { id: 'knall', p: 0.64, best: 'brain' }, { id: 'mimi', p: 0.7, best: 'quick' }, { id: 'mara', p: 0.77, best: 'war' },
];
/** Der geheime neunte Gegner: Blip mit sechs Armen. Er kommt, sobald genug Goldpokale im Regal stehen */
export const SECRET: Rival = { id: 'blip', p: 0.83, best: 'quick' };
export const SECRET_CUPS = 4;
export const goldCups = (): number => RIVALS.filter((r) => rivalGold(r.id)).length;
const HOME = 0.12; // so viel sicherer sind sie in ihrem Lieblingsfach
/** Sterne der Figur in einer Runde, immer gleich für denselben Zufallswert */
export function rivalStars(r: Rival, home: boolean, seed: number): number {
  let n = 0, h = seed >>> 0; const p = r.p + (home ? HOME : 0);
  for (let i = 0; i < 3; i++) { h = Math.imul((h ^ (h >>> 15)) + 0x6d2b79f5 + i, 0x2c1b3c6d) >>> 0; h = (h ^ (h >>> 13)) >>> 0; if (h / 4294967296 < p) n++; }
  return n;
}

const KEY = 'meridian.liga';
let wins: Record<string, number> = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } })();
export const rivalWins = (id: CastId): number => wins[id] ?? 0;
/** Ab so vielen Sternen gibt es für einen Sieg den Goldpokal */
export const GOLD = 8;
export const rivalGold = (id: CastId): boolean => !!wins['gold_' + id];
/** Goldpokal eintragen; wahr, wenn es der erste gegen diese Figur war */
export function noteGold(id: CastId): boolean {
  if (rivalGold(id)) return false; wins = { ...wins, ['gold_' + id]: 1 };
  try { localStorage.setItem(KEY, JSON.stringify(wins)); } catch { /* egal */ }
  return true;
}
/** So viele Figuren sind schon der Reihe nach geschlagen; die nächste darf herausgefordert werden. */
export function rivalsDone(): number { let n = 0; while (n < RIVALS.length && rivalWins(RIVALS[n].id)) n++; return n; }
/** Sieg eintragen; wahr, wenn es der erste gegen diese Figur war */
export function noteRival(id: CastId): boolean {
  const first = !rivalWins(id); wins = { ...wins, [id]: rivalWins(id) + 1 };
  try { localStorage.setItem(KEY, JSON.stringify(wins)); } catch { /* egal */ }
  return first;
}

/** mine, theirs: Sterne der gespielten Runden; plus: Extrastern für das fremde Lieblingsfach; end: Schluss */
export interface MatchShot { id: CastId; name: string; you: string; mine: number[]; theirs: number[]; plus: boolean[]; end?: 'won' | 'lost'; gold?: boolean }
export interface MatchArt { foe: (x: number, y: number, k: number) => void; own: (x: number, y: number, k: number, mood: number) => void }
const sum = (l: readonly number[]): number => l.reduce((a, b) => a + b, 0);
function star(c: Ctx, x: number, y: number, r: number, col: string): void { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }
export function drawMatch(c: Ctx, s: MatchShot, t: number, b: number, art: MatchArt): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const g = c.createLinearGradient(0, -20, 0, 560); g.addColorStop(0, '#3a1530'); g.addColorStop(1, '#7a2f3a'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 830);
  for (let i = 0; i < 14; i++) box(c, i % 2 ? 'rgba(0,0,0,.13)' : 'rgba(255,255,255,.035)', -60 + i * 80, -60, 80, 470, 0); // Vorhang
  for (let i = 0; i < 15; i++) { c.fillStyle = '#c9952f'; c.beginPath(); c.arc(-20 + i * 74, -4, 37, 0, Math.PI); c.fill(); }
  const top = s.end ? 40 : 0, lead = Math.sign(sum(s.mine) - sum(s.theirs)), hop = (on: boolean): number => (on ? -12 * Math.abs(Math.sin(t * 5)) : 0);
  for (const d of [-1, 1]) { const x = 500 + d * 196, win = s.end ? (s.end === 'won') === d < 0 : false; if (win) glow(c, 'rgba(255,214,90,.55)', x, 236, 190); c.fillStyle = 'rgba(255,240,190,.10)'; c.beginPath(); c.moveTo(500 + d * 330 - 16, -40); c.lineTo(500 + d * 330 + 16, -40); c.lineTo(x + 116, 400); c.lineTo(x - 116, 400); c.fill(); oval(c, d < 0 ? '#2f6d8c' : '#8c4a2f', x, 236 + top / 2, 98); oval(c, 'rgba(255,255,255,.12)', x, 236 + top / 2, 86); }
  const round = (x: number, draw: () => void): void => { c.save(); c.beginPath(); c.arc(x, 236 + top / 2, 90, Math.PI, 0); c.lineTo(x + 90, 326 + top / 2); c.lineTo(x - 90, 326 + top / 2); c.closePath(); c.clip(); draw(); c.restore(); };
  const up = 130 + top / 2; round(304, () => { c.beginPath(); c.rect(190, 0, 230, 340); art.own(304, up + 20 + hop(s.end === 'won'), 2.05, s.end ? (s.end === 'won' ? 1 : -0.6) : lead * 0.7); }); round(696, () => art.foe(696, 326 + top / 2 + hop(s.end === 'lost'), 1.95));
  // Tisch mit Namen
  box(c, '#5a3524', -60, 326 + top / 2, 1120, 260, 0); box(c, '#7a4a30', -60, 326 + top / 2, 1120, 14, 0);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const [x, n] of [[304, s.you], [696, s.name]] as const) { box(c, '#f4ead0', x - 92, 350 + top / 2, 184, 36, 6); c.fillStyle = '#3a2418'; c.font = '700 21px sans-serif'; c.fillText(n, x, 369 + top / 2, 172); }
  // Tafel in der Mitte
  const y0 = 134 + top / 2; box(c, '#8a5a2e', 402, y0 - 10, 196, 200, 10); box(c, '#22483c', 410, y0 - 2, 180, 184, 6);
  c.fillStyle = '#fff'; c.font = '800 46px sans-serif'; c.fillText(`${sum(s.mine)} : ${sum(s.theirs)}`, 500, y0 + 28);
  for (let i = 0; i < DUEL_LEN; i++) {
    const y = y0 + 78 + i * 42, now = i === s.mine.length && !s.end, fresh = i === s.mine.length - 1; if (now) box(c, `rgba(255,226,140,${0.16 + 0.08 * Math.sin(t * 4)})`, 414, y - 19, 172, 38, 5); line(c, 'rgba(255,255,255,.18)', 1.5, 416, y - 21, 584, y - 21);
    c.fillStyle = 'rgba(255,255,255,.6)'; c.font = '700 17px sans-serif'; c.fillText(String(i + 1), 500, y);
    for (const [d, l] of [[-1, s.mine], [1, s.theirs]] as const) for (let k = 0; k < 3; k++) { const x = 500 + d * (74 - k * 24), full = i < l.length && k < Math.min(3, l[i]), q = full && fresh ? ease(b, 0.3 + k * 0.25 + (d > 0 ? 0.5 : 0), 0.6 + k * 0.25 + (d > 0 ? 0.5 : 0)) : 1; star(c, x, y, 10, 'rgba(255,255,255,.16)'); if (full && q > 0) star(c, x, y, 10 * q, '#ffcf3f'); }
    if (s.plus[i]) { const q = fresh ? ease(b, 1.2, 1.6) : 1; c.save(); c.translate(406, y - 4); c.scale(q, q); oval(c, '#e2583c', 0, 0, 13); c.fillStyle = '#fff'; c.font = '800 14px sans-serif'; c.fillText('+1', 0, 1); c.restore(); }
  }
  if (s.gold) { // Goldpokal auf dem Tisch
    const q = ease(b, 1.4, 2), y = 446; if (q > 0) { glow(c, 'rgba(255,214,90,.6)', 500, y - 50, 90 * q); c.save(); c.translate(500, y); c.scale(q, q); box(c, '#4a2c1c', -30, -14, 60, 14, 3); box(c, '#d99a1c', -7, -34, 14, 22, 2); for (const d of [-1, 1]) { c.strokeStyle = '#d99a1c'; c.lineWidth = 6; c.beginPath(); c.arc(32 * d, -66, 12, 0, 7); c.stroke(); } c.fillStyle = '#f5c23a'; c.beginPath(); c.moveTo(-34, -90); c.lineTo(34, -90); c.quadraticCurveTo(31, -40, 0, -30); c.quadraticCurveTo(-31, -40, -34, -90); c.fill(); oval(c, '#ffe9a8', 0, -90, 34, 6); star(c, 0, -64, 13, '#fff3c0'); c.restore(); }
  }
  if (s.end === 'won') for (let i = 0; i < 54; i++) { const q = (t * 0.22 + i * 0.137) % 1; box(c, ['#e2583c', '#f5c23a', '#4ac0a0', '#5a9cf0'][i % 4], ((i * 97) % 1000) + 14 * Math.sin(t * 2 + i), -20 + 600 * q, 8, 12, 2); }
  c.restore();
}

/** Siegerehrung: alle acht Geschlagenen klatschen, in der Mitte stehst du mit dem Pokal */
export interface ChampShot { you: string }
export function drawChamps(c: Ctx, _s: ChampShot, t: number, b: number, art: { cast: (id: CastId, x: number, y: number, k: number) => void; own: (x: number, y: number, k: number) => void }): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const g = c.createLinearGradient(0, -20, 0, 560); g.addColorStop(0, '#1f2a5a'); g.addColorStop(1, '#8a4a5a'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 830);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283 + t * 0.12; c.fillStyle = 'rgba(255,224,150,.10)'; c.beginPath(); c.moveTo(500, 250); c.lineTo(500 + 900 * Math.cos(a), 250 + 900 * Math.sin(a)); c.lineTo(500 + 900 * Math.cos(a + 0.24), 250 + 900 * Math.sin(a + 0.24)); c.fill(); }
  glow(c, 'rgba(255,214,110,.6)', 500, 230, 260);
  const hop = (i: number): number => -9 * Math.abs(Math.sin(t * 4 + i * 1.1)), come = (i: number): number => 260 * (1 - ease(b, 0.15 * i, 0.15 * i + 0.6));
  const bust = (i: number, x: number, y: number, k: number): void => { const id = RIVALS[i].id, q = y + hop(i) + come(i); c.save(); c.beginPath(); c.rect(-60, -80, 1120, y + 80); c.clip(); art.cast(id, x, q, k); c.restore(); };
  box(c, '#5a2f3a', -60, 258, 1120, 30, 0); for (const [i, x] of [[7, 240], [6, 372], [5, 628], [4, 760]] as const) bust(i, x, 262, 1.25); box(c, '#7a3f4a', -60, 258, 1120, 14, 0);
  for (const [i, x] of [[3, 212], [2, 338], [1, 662], [0, 788]] as const) bust(i, x, 392, 1.3); box(c, '#6a3642', -60, 388, 1120, 320, 0); box(c, '#94505a', -60, 388, 1120, 12, 0);
  box(c, '#f2e6c8', 404, 352, 192, 90, 4); box(c, '#d8c49a', 404, 352, 192, 10, 4); c.fillStyle = '#7a3f2a'; c.font = '800 46px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1', 500, 402);
  c.save(); c.beginPath(); c.rect(380, -80, 240, 433); c.clip(); art.own(500, 172 + hop(9) * 0.6, 2.1); c.restore();
  const y = 150 + hop(9) * 0.6; for (const d of [-1, 1]) { line(c, '#4a4a44', 20, 500 + d * 74, 330, 500 + d * 96, 236, 500 + d * 46, 158); oval(c, '#e8b98c', 500 + d * 42, 150 + hop(9) * 0.6, 12); }
  box(c, '#5a3a24', 474, y - 12, 52, 14, 3); box(c, '#e0a820', 493, y - 34, 14, 24, 2); for (const d of [-1, 1]) { c.strokeStyle = '#e0a820'; c.lineWidth = 7; c.beginPath(); c.arc(500 + 36 * d, y - 70, 14, 0, 7); c.stroke(); } c.fillStyle = '#f5c23a'; c.beginPath(); c.moveTo(462, y - 98); c.lineTo(538, y - 98); c.quadraticCurveTo(534, y - 40, 500, y - 30); c.quadraticCurveTo(466, y - 40, 462, y - 98); c.fill(); oval(c, '#ffe9a8', 500, y - 98, 38, 6); star(c, 500, y - 68, 16, '#fff3c0');
  for (let i = 0; i < 70; i++) { const q = (t * 0.2 + i * 0.137) % 1; box(c, ['#e2583c', '#f5c23a', '#4ac0a0', '#5a9cf0', '#f6ecd0'][i % 5], ((i * 97) % 1000) + 14 * Math.sin(t * 2 + i), -20 + 600 * q, 8, 12, 2); }
  c.restore();
}
