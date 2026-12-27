// Die alte Schatzkarte: Pergament mit Länderumriss (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795) und die Truhe am Strand.

import { QUEST_STAB, QUEST_STOPS } from '../sim/quest';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const QUEST_FILM = 45; // Platz in FILMS (main.ts)
/** shape: Felder des Landes, wide: Breite eines Felds im Verhältnis zur Höhe, fill: Farbe, sobald es erkannt ist */
export interface QuestShot { what: 'map' | 'end'; shape: readonly (readonly [number, number])[]; wide: number; at: number; fill?: readonly number[]; n?: number }
/** Auf der Karte sind Felder im Norden schmaler, als sie aussehen. */
export const questWide = (row: number, H: number): number => Math.max(0.36, Math.cos(((84 - (row / H) * 144) * Math.PI) / 180));
const INK = '#0b1220', GOLD = '#ffd36b', DARK = '#c98a2a', IVORY = '#fdf8ea', WOOD = '#8a5a34', RED = '#c2402e', SK = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'], HA = ['#3a2a22', '#15161c', '#b5622c', '#d9d5cc'];
/** Schatztruhe, Boden auf y; open 0 bis 1 */
export function chest(c: Ctx, x: number, y: number, k: number, open: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); if (open > 0.1) { for (let i = 0; i < 15; i++) oval(c, i % 3 ? GOLD : DARK, -23 + (i % 8) * 6.6, -23 - (i % 3) * 4 * open, 5, 4.2); oval(c, RED, -8, -31, 4); oval(c, '#5ad1ff', 9, -31, 4); }
  c.save(); c.translate(-28, -21); c.rotate(-0.95 * open); c.fillStyle = WOOD; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0, -20, 28, -20); c.quadraticCurveTo(56, -20, 56, 0); c.fill(); for (const a of [6, 28, 50]) line(c, GOLD, 3.4, a, -1, a, -14 - (a === 28 ? 5 : 0)); c.restore();
  box(c, WOOD, -29, -22, 58, 22, 4); box(c, 'rgba(0,0,0,.18)', -29, -11, 58, 3, 0); for (const a of [-22, 22]) line(c, GOLD, 3.4, a, -20, a, -2); box(c, GOLD, -6, -24, 12, 12, 3); oval(c, INK, 0, -18, 2.4); c.restore();
}
export function drawQuest(c: Ctx, s: QuestShot, t: number, b: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; if (s.what === 'end') beach(c, s, t, b); else map(c, s, t, b); c.restore(); }
function map(c: Ctx, s: QuestShot, t: number, b: number): void {
  c.fillStyle = '#4a2f1f'; c.fillRect(-60, -60, 1120, 820); for (let i = 0; i < 9; i++) { box(c, i % 2 ? '#553723' : '#4f3321', -60, -60 + i * 92, 1120, 90, 0); for (let k = 0; k < 4; k++) line(c, 'rgba(0,0,0,.14)', 2, k * 290 + (i % 3) * 60, -20 + i * 92, k * 290 + 150 + (i % 3) * 60, -18 + i * 92); } glow(c, `rgba(255,190,100,${0.5 + 0.05 * Math.sin(t * 9)})`, 500, 190, 520);
  // Pergament mit rissigem Rand
  const edge = (o: number): void => { c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo(218 + i * 14.1, 46 + o + 5 * Math.sin(i * 2.3)); for (let i = 0; i <= 20; i++) c.lineTo(782 + 5 * Math.sin(i * 1.9), 46 + o + i * 14.6); for (let i = 40; i >= 0; i--) c.lineTo(218 + i * 14.1, 338 + o + 5 * Math.sin(i * 1.7)); for (let i = 20; i >= 0; i--) c.lineTo(218 + 5 * Math.sin(i * 2.7), 46 + o + i * 14.6); c.closePath(); c.fill(); };
  c.fillStyle = 'rgba(0,0,0,.4)'; edge(9); c.fillStyle = '#ecd5a0'; edge(0); for (let i = 0; i < 16; i++) oval(c, 'rgba(150,100,40,.09)', 250 + ((i * 137) % 500), 70 + ((i * 71) % 240), 20 + (i % 4) * 9, 12 + (i % 3) * 7);
  c.strokeStyle = 'rgba(120,75,30,.55)'; c.lineWidth = 3; c.strokeRect(236, 62, 528, 262); for (let i = 0; i < 6; i++) { const x = i % 2 ? 690 : 258, y = 112 + i * 34; c.strokeStyle = 'rgba(60,110,130,.4)'; c.lineWidth = 3; c.beginPath(); for (let q = 0; q < 5; q++) c.quadraticCurveTo(x + 6 + q * 12, y - 7, x + 12 + q * 12, y); c.stroke(); }
  // Windrose
  c.save(); c.translate(712, 112); c.rotate(0.05 * Math.sin(t)); for (let i = 0; i < 8; i++) { const r = i % 2 ? 17 : 32; c.save(); c.rotate((i * Math.PI) / 4); c.fillStyle = i ? '#7a4a22' : RED; c.beginPath(); c.moveTo(0, -r); c.lineTo(6, -5); c.lineTo(-6, -5); c.fill(); c.restore(); } oval(c, '#7a4a22', 0, 0, 7); oval(c, GOLD, 0, 0, 4); c.restore();
  // Weg der drei Zettel
  for (let i = 0; i < QUEST_STOPS; i++) { const x = 272, y = 128 + i * 62, done = i < s.at, now = i === s.at; if (i) { c.strokeStyle = '#7a4a22'; c.lineWidth = 3; c.setLineDash([5, 8]); c.beginPath(); c.moveTo(x, y - 46); c.quadraticCurveTo(x + (i % 2 ? 18 : -18), y - 31, x, y - 17); c.stroke(); c.setLineDash([]); } if (now) glow(c, `rgba(255,120,70,${0.4 + 0.25 * Math.sin(t * 4)})`, x, y, 32); const f = done ? '#4c8a52' : now ? RED : 'rgba(122,74,34,.45)'; if (done) { line(c, f, 6, x - 10, y, x - 2, y + 9); line(c, f, 6, x - 2, y + 9, x + 12, y - 9); } else { line(c, f, 6, x - 9, y - 9, x + 9, y + 9); line(c, f, 6, x + 9, y - 9, x - 9, y + 9); } }
  if (s.shape.length) {
    const xs = s.shape.map((q) => q[0]), ys = s.shape.map((q) => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = (Math.max(...xs) - x0 + 1) * s.wide, h = Math.max(...ys) - y0 + 1, k = Math.min(330 / w, 226 / h, 26), kx = k * s.wide, ox = 490 - (w * k) / 2, oy = 193 - (h * k) / 2, q = ease(b, 0, 0.7);
    // An jeder Stelle etwas größer in Dunkel, dann die Fläche darüber: So entsteht der Rand
    c.globalAlpha = s.fill ? 1 : q; for (const pass of [0, 1]) { const o = pass ? 0.4 : 4, r = Math.min(k, kx) * 0.45; c.fillStyle = pass ? (s.fill ? `rgb(${s.fill.join()})` : '#b98d52') : '#5a3417'; c.beginPath(); for (const [x, y] of s.shape) c.roundRect(ox + (x - x0) * kx - o, oy + (y - y0) * k - o, kx + 2 * o, k + 2 * o, r * (1 - pass) + 0.1); c.fill(); }
    c.globalAlpha = 1; const [cx, cy] = s.shape[0], px = ox + (cx - x0 + 0.5) * kx, py = oy + (cy - y0 + 0.5) * k; for (const [f, z] of [[IVORY, 9], [RED, 5]] as const) { line(c, f, z, px - 8, py - 8, px + 8, py + 8); line(c, f, z, px + 8, py - 8, px - 8, py + 8); }
    if (s.fill) for (let i = 0; i < 16; i++) { const a = i * 0.393, r = 40 + 130 * ease(b, 0, 1.4); c.globalAlpha = 1 - ease(b, 0.6, 1.6); oval(c, [GOLD, RED, '#5aa7e0'][i % 3], px + r * Math.cos(a), py + r * Math.sin(a), 5); } c.globalAlpha = 1;
  }
  // Kerze, Lupe, Münzen
  box(c, '#7a5a3a', 838, 250, 70, 14, 6); box(c, IVORY, 858, 180, 30, 72, 5); oval(c, '#ffb040', 873, 163 + Math.sin(t * 11), 8, 15); oval(c, '#fff3c4', 873, 168, 4, 8); glow(c, 'rgba(255,200,110,.7)', 873, 162, 70); line(c, WOOD, 13, 106, 262, 72, 318); oval(c, '#8a96a8', 132, 214, 52); oval(c, '#cfe6ee', 132, 214, 43); line(c, 'rgba(255,255,255,.8)', 6, 108, 200, 124, 184); for (let i = 0; i < 4; i++) { oval(c, DARK, 850 + i * 22, 332 + (i % 2) * 12, 16, 11); oval(c, GOLD, 850 + i * 22, 329 + (i % 2) * 12, 15, 10); }
  ['#a8453a', '#2f7f7a', '#c98a2a', '#5a5aa0'].forEach((f, i) => { const y = 520 - i * 34, x = 372 + [0, 14, -8, 10][i]; box(c, 'rgba(0,0,0,.3)', x - 4, y + 6, 264, 30, 4); box(c, IVORY, x + 8, y + 4, 246, 24, 3); box(c, f, x, y, 262, 7, 3); box(c, f, x, y + 25, 262, 7, 3); box(c, f, x, y, 22, 32, 5); for (const q of [7, 21]) line(c, 'rgba(0,0,0,.18)', 1.5, x + 26, y + 4 + q, x + 250, y + 4 + q); }); // Bücherstapel, nur auf dem Handy zu sehen
}
function beach(c: Ctx, s: QuestShot, t: number, b: number): void {
  const n = s.n ?? 1, g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#4aa8d8'); g.addColorStop(1, '#bfe8f0'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 380); oval(c, '#fff3c4', 800, 80, 42); c.fillStyle = '#2f95b8'; c.fillRect(-60, 250, 1120, 120); for (let r = 0; r < 3; r++) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.beginPath(); for (let x = -60; x < 1070; x += 24) c.lineTo(x, 266 + r * 22 + 3 * Math.sin(x * 0.05 + t * 1.6 + r)); c.stroke(); }
  c.fillStyle = '#f0d596'; c.beginPath(); c.moveTo(-60, 350); c.quadraticCurveTo(480, 296, 1060, 346); c.lineTo(1060, 760); c.lineTo(-60, 760); c.fill();
  for (const [x, k, d] of [[250, 1, 1], [764, 1.15, -1]] as const) { c.strokeStyle = '#8a6238'; c.lineWidth = 17 * k; c.beginPath(); c.moveTo(x, 356); c.quadraticCurveTo(x + 8 * d, 230, x + 48 * d, 356 - 215 * k); c.stroke(); for (let i = 0; i < 7; i++) { const a = -2.9 + i * 0.44 + 0.04 * Math.sin(t * 2 + i), hx = x + 48 * d, hy = 356 - 215 * k; c.strokeStyle = i % 2 ? '#3f9a54' : '#57b468'; c.lineWidth = 13; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(hx + 46 * Math.cos(a), hy + 46 * Math.sin(a) - 12, hx + 86 * Math.cos(a), hy + 62 * Math.sin(a) + 26); c.stroke(); } for (const q of [-7, 8]) oval(c, '#6b4630', x + 48 * d + q, 366 - 215 * k, 9); }
  const o = ease(b, 0.3, 1.1); oval(c, '#c9a862', 500, 402, 150, 25); if (o > 0.3) { glow(c, `rgba(255,220,110,${0.9 * o})`, 500, 320, 190); for (let i = 0; i < 9; i++) line(c, `rgba(255,236,160,${0.3 * o})`, 9, 500 + 60 * Math.cos(-2.8 + i * 0.31), 310 + 60 * Math.sin(-2.8 + i * 0.31), 500 + 230 * Math.cos(-2.8 + i * 0.31 + 0.04 * Math.sin(t)), 310 + 230 * Math.sin(-2.8 + i * 0.31 + 0.04 * Math.sin(t))); } chest(c, 500, 404, 3.1, o);
  for (let i = 0; i < 4; i++) { const x = [312, 372, 632, 692][i], y = 466 + (i % 2) * 14 - (n > 1 ? 12 : 5) * Math.abs(Math.sin(t * 5 + i)); for (const d of [-7, 7]) line(c, '#33466b', 8, x + d, y - 24, x + d, y); box(c, ['#e2604a', '#5aa7e0', '#8d5aa8', '#4fa078'][i], x - 17, y - 66, 34, 46, 9); for (const d of [-1, 1]) line(c, SK[i], 7, x + 16 * d, y - 58, x + 28 * d, y - 86 - 6 * Math.sin(t * 6 + i)); oval(c, SK[i], x, y - 82, 15, 17); c.fillStyle = HA[i]; c.beginPath(); c.ellipse(x, y - 87, 16, 13, 0, Math.PI, 0); c.fill(); for (const d of [-5, 5]) oval(c, INK, x + d, y - 81, 2); c.strokeStyle = '#7a3a2a'; c.lineWidth = 2.2; c.beginPath(); c.arc(x, y - 77, 5, 0.3, 2.8); c.stroke(); }
  for (let i = 0; i < 6 * n; i++) { const q = (t * 0.45 + i * 0.137) % 1, a = -2.5 + ((i * 0.61) % 1.9); if (o < 1) break; c.globalAlpha = 1 - q; oval(c, i % 3 ? GOLD : DARK, 500 + 200 * q * Math.cos(a), 310 + 190 * q * Math.sin(a) + 190 * q * q, 8, 8 * Math.abs(Math.cos(t * 7 + i))); } c.globalAlpha = 1;
}
export function questCard(c: WinCtx): string {
  const { s, esc } = c, x = s.quest!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('treasure', 'play:quest')}<b>${esc(t('qst_t'))}</b><p>${esc(t('qst_in'))}</p><div class="aims"><button data-a="film" data-v="${QUEST_FILM}">${c.icon('MapPin')}<span>${esc(t(x.at || x.faults ? 'qst_on' : 'qst_go'))}<small>${esc(t('qst_go_s', { a: QUEST_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'quest', pick: -1 }))}">${esc(t('qst_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
