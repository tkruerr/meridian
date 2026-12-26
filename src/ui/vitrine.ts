// Vitrine im Regierungssitz: für jedes gut bestandene Abenteuer ein Erinnerungsstück, offene Plätze zeigen ein Fragezeichen.

import { KEEP_IDS, KEEP_STAB, keepCount, keepNext, type KeepId } from '../sim/vitrine';
import type { GameState } from '../sim/types';
import { make } from './art';
import { bello } from './dog';
import { sock } from './sock';
import { tower } from './lamp';
import { chest } from './quest';
import { sweeper } from './sweep';
import { coin } from './coin';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export interface VitrineShot { have: readonly KeepId[]; fresh?: KeepId; color: readonly number[] }
const INK = '#0b1220', GOLD = '#f0c04a', IVORY = '#fdf8ea', RED = '#e2604a', TEAL = '#2f8f8a', WOOD = '#8a5632', STEEL = '#c3ccd6', FUR = '#8d8f98', DARK = '#33353f';
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const eyes = (c: Ctx, x: number, y: number, d: number, r = 2): void => { for (const k of [-d, d]) oval(c, INK, x + k, y, r); };
/** Jedes Stück steht mit der Unterkante auf 0, rund 56 breit und 60 hoch. */
const ART: Record<KeepId, (c: Ctx) => void> = {
  kick: (c) => { box(c, WOOD, -16, -9, 32, 9, 2); poly(c, GOLD, -7, -9, 7, -9, 3, -24, -3, -24); oval(c, '#fff', 0, -40, 18); oval(c, INK, 0, -40, 6); for (let i = 0; i < 5; i++) { const a = i * 1.257 - 1.57; line(c, INK, 2, 6 * Math.cos(a), -40 + 6 * Math.sin(a), 13 * Math.cos(a), -40 + 13 * Math.sin(a)); oval(c, INK, 15 * Math.cos(a), -40 + 15 * Math.sin(a), 3.4); } },
  outage: (c) => { c.strokeStyle = '#b5622c'; c.lineWidth = 13; c.beginPath(); c.moveTo(14, -6); c.quadraticCurveTo(36, -24, 20, -50); c.stroke(); oval(c, '#c9743a', 0, -17, 15, 17); oval(c, '#f3d9b8', -4, -14, 8, 11); oval(c, '#c9743a', -5, -40, 13, 11); poly(c, '#c9743a', -14, -46, -12, -58, -5, -49); poly(c, '#c9743a', 0, -50, 5, -58, 7, -46); eyes(c, -8, -42, 4); oval(c, WOOD, -14, -22, 6, 7); box(c, '#6b3f22', -20, -31, 12, 5, 3); },
  coon: (c) => { for (let i = 0; i < 4; i++) oval(c, i % 2 ? DARK : FUR, 17 + i * 6, -9 - i * 3, 7, 8); oval(c, FUR, 0, -17, 16, 17); oval(c, '#c9cbd2', 0, -14, 10, 12); oval(c, FUR, 0, -41, 19, 15); for (const d of [-1, 1]) { oval(c, FUR, 14 * d, -54, 6, 7); oval(c, DARK, 8 * d, -42, 8, 5.5); oval(c, '#fff', 8 * d, -42, 3.4); oval(c, INK, 8 * d, -42, 1.8); } oval(c, IVORY, 0, -34, 7, 5); oval(c, INK, 0, -37, 2.6, 2); },
  boat: (c) => { c.fillStyle = '#5a98a8'; c.beginPath(); c.ellipse(0, -5, 29, 6, 0, 0, 7); c.fill(); c.fillStyle = '#f0702a'; c.beginPath(); c.moveTo(-27, -24); c.lineTo(29, -26); c.quadraticCurveTo(26, -6, 16, -5); c.lineTo(-20, -5); c.quadraticCurveTo(-27, -10, -27, -24); c.fill(); box(c, IVORY, -27, -26, 55, 4, 2); c.strokeStyle = RED; c.lineWidth = 7; c.beginPath(); c.arc(-1, -40, 11, 0, 7); c.stroke(); c.strokeStyle = '#fff'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-1, -40, 11, i * 1.571, i * 1.571 + 0.6); c.stroke(); } },
  shred: (c) => { box(c, WOOD, -15, -6, 30, 6, 2); line(c, STEEL, 3, 0, -6, 0, -24); c.save(); c.translate(0, -32); c.rotate(-0.18); oval(c, IVORY, 0, 0, 27, 8); poly(c, RED, -24, 0, -31, -18, -20, -17, -14, -4); poly(c, RED, -6, 2, 10, 2, 2, 17, -11, 17); poly(c, '#9fd4ee', 13, -7, 23, -4, 14, -2); c.restore(); },
  cogs: (c) => { box(c, WOOD, -18, -7, 36, 7, 2); box(c, STEEL, -2.5, -14, 5, 9, 0); c.fillStyle = GOLD; c.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.157, r = i % 4 < 2 ? 25 : 19; c.lineTo(r * Math.cos(a), -34 + r * Math.sin(a)); } c.fill(); oval(c, '#c98f24', 0, -34, 13); oval(c, GOLD, 0, -34, 10); oval(c, INK, 0, -34, 4); },
  coin: (c) => { box(c, WOOD, -24, -6, 48, 6, 2); box(c, '#d8a640', -2, -44, 4, 38, 1); line(c, '#f0c768', 3.5, -20, -46, 20, -38); for (const [x, y] of [[-20, -46], [20, -38]]) { line(c, '#c9b98a', 1.4, x, y, x - 8, y + 18); line(c, '#c9b98a', 1.4, x, y, x + 8, y + 18); oval(c, '#f0c768', x, y + 19, 10, 2.6); } oval(c, '#d8a640', 0, -45, 4); coin(c, 20, -25, 0.26, 'crown'); },
  veil: (c) => { box(c, WOOD, -26, -6, 52, 6, 2); for (const x of [-15, -5, 5, 15]) oval(c, DARK, x, -12, 6); box(c, '#5f7048', -24, -26, 48, 12, 5); box(c, '#6c7f52', -12, -37, 26, 12, 4); box(c, '#5f7048', 12, -34, 20, 5, 2); c.fillStyle = 'rgba(70,110,60,.92)'; c.beginPath(); c.moveTo(-30, -10); c.quadraticCurveTo(-24, -46, -4, -48); c.quadraticCurveTo(6, -46, 6, -24); c.quadraticCurveTo(-6, -30, -10, -16); c.quadraticCurveTo(-20, -20, -30, -10); c.fill(); for (const [x, y] of [[-16, -34], [-4, -40], [-20, -22], [-4, -30]] as const) oval(c, x % 8 ? '#a3b86a' : '#8a6a3c', x, y, 5, 3.4, 0.5); },
  glyph: (c) => { box(c, '#b8975a', -16, -14, 32, 14, 2); box(c, '#e0c48a', -20, -17, 40, 5, 2); line(c, '#6a4a24', 2, -8, -10, -8, -3); c.strokeStyle = '#6a4a24'; c.lineWidth = 2; c.beginPath(); c.arc(6, -7, 3.6, 0, 7); c.stroke(); for (const x of [-3, 4]) line(c, '#c98f24', 2.4, x, -17, x, -25); oval(c, GOLD, 0, -34, 15, 11, -0.2); oval(c, GOLD, -13, -47, 8); poly(c, '#c98f24', -20, -49, -29, -45, -20, -43); poly(c, '#d9a632', -4, -37, 24, -56, 14, -30); oval(c, INK, -15, -49, 1.8); },
  raft: (c) => { box(c, WOOD, -22, -6, 44, 6, 2); poly(c, STEEL, -4, -6, 4, -6, 2, -14, -2, -14); poly(c, '#8a94a2', -22, -40, -19, -57, -12, -44); poly(c, '#8a94a2', -10, -44, -5, -57, 0, -40); oval(c, '#8a94a2', -11, -34, 12, 11); oval(c, '#dfe5ec', -9, -30, 6, 5); oval(c, INK, -8, -32, 2); eyes(c, -11, -38, 4, 1.5); oval(c, IVORY, 13, -34, 9, 11); for (const d of [-1, 1]) line(c, '#a08a62', 3, 13 + 4 * d, -43, 13 + 9 * d, -54); eyes(c, 13, -37, 3.4, 1.5); oval(c, '#f2d9c8', 13, -29, 5, 4); poly(c, '#a8562e', -30, -26, 30, -26, 22, -11, -22, -11); line(c, '#f2d8a4', 3, -30, -26, 30, -26); },
  quiz: (c) => { box(c, WOOD, -30, -52, 60, 46, 3); box(c, '#fffdf4', -26, -48, 52, 38, 1); oval(c, GOLD, -17, -40, 5); oval(c, '#4a9be0', 0, -28, 14); oval(c, '#6fbf5a', -5, -32, 6, 4, 0.4); oval(c, '#6fbf5a', 5, -24, 5, 6); eyes(c, 0, -31, 4, 1.5); c.strokeStyle = RED; c.lineWidth = 2; c.beginPath(); c.arc(0, -27, 6, 0.3, 2.8); c.stroke(); for (let i = 0; i < 3; i++) oval(c, '#f0a020', 21, -42 + i * 9, 2.8); line(c, WOOD, 4, -16, -6, -20, 0); line(c, WOOD, 4, 16, -6, 20, 0); },
  sweep: (c) => { box(c, WOOD, -26, -6, 52, 6, 2); sweeper(c, -4, -7, 0.72, 0); },
  quest: (c) => chest(c, 0, 0, 0.78, 0.8),
  lamp: (c) => { oval(c, '#7a8698', 0, -4, 22, 7); tower(c, 0, -34, 32, 0.78); },
  sock: (c) => { box(c, WOOD, -20, -7, 40, 7, 2); sock(c, -4, -50, 0.66, 2); oval(c, IVORY, 12, -48, 3); },
  dog: (c) => { box(c, WOOD, -22, -7, 44, 7, 2); bello(c, -4, -7, 1.12, 0.1, false); },
  blaze: (c) => { c.fillStyle = '#d93f33'; c.beginPath(); c.ellipse(0, -16, 21, 28, 0, Math.PI, 0); c.fill(); box(c, '#b5302a', -28, -18, 56, 9, 5); box(c, '#d93f33', -4, -48, 8, 32, 3); poly(c, GOLD, -9, -36, 9, -36, 9, -26, 0, -18, -9, -26); },
  mole: (c) => { c.save(); c.translate(-4, -34); c.rotate(0.75); box(c, WOOD, 17, -5, 26, 10, 4); c.restore(); oval(c, GOLD, -6, -36, 20); oval(c, '#bfe3f2', -6, -36, 15); oval(c, '#5a4a48', -6, -31, 9, 8); oval(c, '#f0a8a0', -6, -28, 3.4, 2.6); eyes(c, -6, -34, 3.6, 1.3); },
  feast: (c) => { oval(c, STEEL, 0, -4, 28, 5); c.fillStyle = GOLD; c.beginPath(); c.arc(0, -7, 24, Math.PI, 0); c.fill(); oval(c, '#c98f24', 0, -34, 5); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; c.beginPath(); c.arc(0, -7, 17, 3.5, 4.3); c.stroke(); box(c, '#c98f24', -26, -9, 52, 4, 2); },
  band: (c) => { c.save(); c.translate(0, -26); c.rotate(0.3); oval(c, '#b5622c', 0, 13, 15, 13); oval(c, '#b5622c', 0, -5, 11, 10); box(c, '#3a2230', -3, -34, 6, 36, 2); oval(c, '#3a2230', 0, -35, 5); for (const x of [-1.4, 1.4]) line(c, IVORY, 1.2, x, -32, x, 20); box(c, '#3a2230', -7, 15, 14, 4, 1); c.restore(); line(c, '#d9b98a', 3, 24, -3, 14, -56); },
  lion: (c) => { oval(c, '#e8a83f', 0, -13, 17, 13); oval(c, '#b5622c', 0, -37, 23, 21); oval(c, '#f2b84f', 0, -36, 15, 14); for (const d of [-1, 1]) { oval(c, '#f2b84f', 13 * d, -51, 5); oval(c, '#f2b84f', 12 * d, -4, 7, 5); } eyes(c, 0, -39, 6); oval(c, '#7a3a2a', 0, -33, 4, 3); c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.arc(0, -31, 5, 0.3, 2.8); c.stroke(); },
  fake: (c) => { oval(c, '#d9a56a', 0, -26, 28, 22); oval(c, '#5d3820', 11, -17, 5); for (const [x, y, f] of [[-15, -32, RED], [-4, -40, GOLD], [10, -37, '#5aa7e0'], [-15, -18, '#6fbf62'], [-3, -12, '#8d5aa8']] as const) oval(c, f, x, y, 5.4); line(c, WOOD, 4, 26, -4, 8, -56); oval(c, RED, 7, -58, 4, 7, -0.3); },
  rat: (c) => { poly(c, '#4a7ea8', -13, -60, -1, -60, 6, -34, -4, -34); poly(c, RED, 13, -60, 1, -60, -6, -34, 4, -34); oval(c, GOLD, 0, -19, 19); oval(c, '#fbe6a2', 0, -19, 15); oval(c, '#8a7a72', 0, -16, 8, 7); for (const d of [-1, 1]) oval(c, '#8a7a72', 7 * d, -24, 4.4); eyes(c, 0, -18, 3, 1.2); oval(c, '#f0a8a0', 0, -12, 2); },
  balloon: (c) => { oval(c, RED, 0, -40, 21, 22); oval(c, GOLD, 0, -40, 12, 22); oval(c, RED, 0, -40, 4, 22); line(c, WOOD, 1.6, -11, -22, -6, -11); line(c, WOOD, 1.6, 11, -22, 6, -11); box(c, WOOD, -8, -12, 16, 12, 3); },
  photo: (c) => { box(c, GOLD, -28, -44, 56, 44, 3); box(c, '#a9dcf4', -23, -39, 46, 34, 1); for (const [x, f, k] of [[-10, '#e8b98c', '#5aa7e0'], [9, '#8a5a3c', '#e0a03a']] as const) { box(c, k, x - 8, -18, 16, 13, 4); oval(c, f, x, -24, 6, 7); eyes(c, x, -25, 2.2, 1); } line(c, '#e8b98c', 3, -3, -14, 3, -12); },
  crest: (c) => { box(c, WOOD, -20, -6, 24, 6, 2); line(c, GOLD, 4, -10, -6, -10, -60); poly(c, TEAL, -8, -58, 30, -54, 30, -28, -8, -30); poly(c, IVORY, -8, -48, 30, -45, 30, -37, -8, -40); oval(c, GOLD, 11, -43, 6); },
  town: (c) => { box(c, '#6fbf62', -30, -8, 60, 8, 3); for (const [x, h, f] of [[-24, 26, '#d9a35f'], [-8, 42, '#6f93b8'], [10, 30, '#c9705a']] as const) { box(c, f, x, -8 - h, 15, h, 1); poly(c, '#7a3a34', x - 2, -8 - h, x + 7.5, -18 - h, x + 17, -8 - h); for (let i = 0; i < 2; i++) box(c, '#ffe9a8', x + 5, -h + i * 11, 5, 6, 1); } },
  crane: (c) => { poly(c, '#c9c2b4', -27, -40, 27, -40, 17, -4, -17, -4); poly(c, '#e6dfd0', -27, -40, 27, -40, 23, -34, -23, -34); box(c, WOOD, -24, -4, 48, 4, 1); for (let i = 0; i < 5; i++) { const a = i * 1.257 - 1.57, b = a + 0.63; if (!i) { c.fillStyle = GOLD; c.beginPath(); } c.lineTo(11 * Math.cos(a), -19 + 11 * Math.sin(a)); c.lineTo(5 * Math.cos(b), -19 + 5 * Math.sin(b)); if (i === 4) c.fill(); } },
  train: (c) => { box(c, WOOD, -28, -6, 56, 6, 2); for (const x of [-17, 0, 17]) { oval(c, INK, x, -11, 6.5); oval(c, STEEL, x, -11, 3); } box(c, TEAL, -25, -34, 36, 20, 8); box(c, GOLD, -9, -34, 4, 20, 0); box(c, INK, -20, -48, 9, 15, 1); oval(c, '#fff', -9, -54, 8, 5); box(c, RED, 7, -48, 20, 35, 2); box(c, '#ffe9a8', 11, -43, 12, 12, 2); },
  museum: (c) => { poly(c, '#2f74b5', -7, -58, 7, -58, 6, -47, 19, -28, 9, 0, -9, 0, -19, -28, -6, -47); line(c, IVORY, 3, -16, -34, -8, -27, 0, -34, 8, -27, 16, -34); line(c, GOLD, 2.4, -14, -16, 14, -16); box(c, '#2f74b5', -10, -60, 20, 4, 2); },
  salvo: (c) => { box(c, WOOD, -20, -7, 40, 7, 2); box(c, '#dfe3ea', -10, -36, 20, 30, 3); poly(c, RED, -10, -36, 10, -36, 0, -60); line(c, '#8a93a2', 3, -10, -28, 10, -28); poly(c, RED, -10, -20, -19, -7, -10, -7); poly(c, RED, 10, -20, 19, -7, 10, -7); line(c, '#8fd4f0', 4, -7, -14, 0, -20, 7, -14); },
  cipher: (c) => { box(c, '#5a3a24', -26, -30, 52, 30, 4); box(c, '#2a2f3c', -22, -26, 44, 9, 2); for (let i = 0; i < 3; i++) box(c, IVORY, -18 + i * 13, -36, 10, 18, 2); for (let i = 0; i < 10; i++) oval(c, i % 3 ? IVORY : GOLD, -18 + (i % 5) * 9, -12 + Math.floor(i / 5) * 7, 3); },
  tvduel: (c) => { box(c, WOOD, -16, -8, 32, 8, 2); line(c, STEEL, 4, 0, -8, 0, -26); c.save(); c.translate(0, -26); c.rotate(0.35); box(c, INK, -4, -8, 8, 18, 3); oval(c, GOLD, 0, -19, 12, 14); for (const d of [-6, 0, 6]) { line(c, '#a87c1c', 1.4, d, -30, d, -8); line(c, '#a87c1c', 1.4, -11, -19 + d, 11, -19 + d); } c.restore(); },
  lander: (c) => { box(c, '#2a2f3c', -20, -7, 40, 7, 2); poly(c, '#b9bcc6', -16, -8, -21, -24, -8, -41, 12, -38, 21, -21, 15, -8); poly(c, '#8f939f', -16, -8, -21, -24, -6, -18, 2, -8); for (const [x, y, r] of [[3, -28, 4], [11, -19, 3], [-7, -30, 2.6]] as const) oval(c, '#8f939f', x, y, r, r * 0.7); c.strokeStyle = 'rgba(190,230,250,.7)'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, -25, 29, Math.PI * 0.86, Math.PI * 2.14); c.stroke(); },
};
const ROWS = 4, TALL = 30 + ROWS * 90;
/** Schrank mit vier Brettern, 700 breit, 390 hoch; die Stücke verteilen sich gleichmäßig */
const place = (i: number): [number, number, number] => { let r = 0; for (let row = 0; ; row++) { const l = Math.ceil((KEEP_IDS.length - r) / (ROWS - row)); if (i < r + l) return [350 + (i - r - (l - 1) / 2) * Math.min(84, 656 / Math.ceil(KEEP_IDS.length / ROWS)), row, i - r]; r += l; } };
function cabinet(c: Ctx, have: readonly KeepId[], fresh: KeepId | null, t: number, b: number): void {
  box(c, '#5d3820', 0, 0, 700, TALL, 10); box(c, '#2b3a52', 14, 14, 672, TALL - 28, 4); glow(c, 'rgba(255,226,150,.38)', 350, 60, 420); c.fillStyle = '#2b3a52';
  KEEP_IDS.forEach((id, i) => {
    const [x, row, col] = place(i), y = 96 + row * 90, on = have.includes(id), pop = id === fresh ? ease(b, 0.7, 1.3) : 1;
    if (!col) { box(c, WOOD, 14, y, 672, 9, 0); box(c, 'rgba(0,0,0,.3)', 14, y + 9, 672, 4, 0); }
    if (id === fresh && pop > 0) glow(c, `rgba(255,214,110,${0.75 * pop})`, x, y - 32, 62);
    if (!on || pop < 1) { c.globalAlpha = on ? 1 - pop : 1; box(c, 'rgba(255,255,255,.07)', x - 21, y - 50, 42, 50, 6); c.fillStyle = 'rgba(255,255,255,.26)'; c.font = '800 28px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', x, y - 24); c.globalAlpha = 1; }
    if (on && pop > 0) { c.save(); c.translate(x, y - (1 - pop) * 40); c.globalAlpha = pop; const k = 1.12 * (id === fresh ? 1 + 0.06 * Math.sin(t * 4) : 1); c.scale(k, k); oval(c, 'rgba(0,0,0,.35)', 0, 0, 25, 4); ART[id](c); c.restore(); }
  });
  c.globalAlpha = 1; for (const x of [120, 470]) poly(c, 'rgba(255,255,255,.05)', x, 14, x + 70, 14, x - 40, TALL - 14, x - 110, TALL - 14);
}
/** Besuch vor der Vitrine; das Handy zeigt nur etwa 290 bis 710, dort ist der Schrank schmaler. */
export function drawVitrine(c: Ctx, s: VitrineShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const g = c.createLinearGradient(0, 0, 0, 400); g.addColorStop(0, '#7c3f46'); g.addColorStop(1, '#a45a54'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 470); for (let i = 0; i < 12; i++) box(c, 'rgba(255,255,255,.05)', -40 + i * 94, -60, 46, 460, 0);
  for (const x of [84, 916]) { box(c, `rgb(${s.color.join()})`, x - 34, 0, 68, 220, 2); poly(c, `rgb(${s.color.join()})`, x - 34, 219, x + 34, 219, x, 250); oval(c, GOLD, x, 90, 18); } box(c, '#6b4630', -60, 380, 1120, 400, 0); for (let i = 0; i < 8; i++) line(c, 'rgba(30,16,8,.25)', 3, -60, 408 + i * 40, 1060, 408 + i * 40); oval(c, 'rgba(0,0,0,.3)', 500, 392, 320, 14);
  const w = c.canvas.width < c.canvas.height * 1.2 ? 415 : 590; c.save(); c.translate(500 - w / 2, 375 - (w * TALL) / 700); c.scale(w / 700, w / 700); cabinet(c, s.have, s.fresh ?? null, t, b); c.restore();
  for (let i = 0; i < 13; i++) { const x = 60 + i * 74, y = 446 + (i % 3) * 26 - 6 * Math.abs(Math.sin(t * 3 + i)), S = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'][i % 4]; box(c, ['#5aa7e0', '#e0a03a', '#8d5aa8', '#4fa078', '#d9604a'][i % 5], x - 20, y + 20, 40, 150, 11); oval(c, S, x, y, 17, 19); c.fillStyle = ['#3a2a22', '#15161c', '#b5622c', '#d9d5cc'][(i * 3) % 4]; c.beginPath(); c.ellipse(x, y - 1, 18.5, 20, 0, 0, 7); c.fill(); if (i % 4 === 1) { line(c, S, 8, x + 17, y + 38, x + 34, y - 8); oval(c, S, x + 34, y - 10, 6); } }
  c.restore();
}
export interface FloatShot { have: readonly KeepId[]; color: readonly number[] }
/** Festumzug zum Ende der Partie: Jedes Erinnerungsstück fährt groß auf einem Wagen vorbei. */
export function drawFloats(c: Ctx, s: FloatShot, t: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const f = `rgb(${s.color.join()})`, g = c.createLinearGradient(0, 0, 0, 340); g.addColorStop(0, '#1d2452'); g.addColorStop(1, '#8a4f7a'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 420);
  for (let i = 0; i < 8; i++) { const q = (t * 0.38 + i * 0.29) % 1, x = 150 + ((i * 211) % 720), y = 70 + ((i * 67) % 80); if (q < 0.2) line(c, 'rgba(255,230,160,.6)', 3, x, 300 - (300 - y) * q * 5, x, 320 - (320 - y) * q * 5); else for (let k = 0; k < 12; k++) { const r = 64 * ease(q, 0.2, 0.75), a = k * 0.524; c.globalAlpha = 1 - ease(q, 0.55, 1); oval(c, [GOLD, '#7fe08a', '#ff8a7a', '#8ac8ff'][i % 4], x + r * Math.cos(a), y + r * Math.sin(a) + 14 * q, 3.6); } c.globalAlpha = 1; }
  for (let i = 0; i < 12; i++) { const h = 110 + ((i * 53) % 90), x = -50 + i * 94; box(c, ['#4a3a68', '#573f6c', '#3f3a66'][i % 3], x, 332 - h, 88, h, 3); for (let k = 0; k < 6; k++) box(c, (i + k) % 4 ? '#ffd98a' : '#6a5580', x + 13 + (k % 3) * 23, 346 - h + Math.floor(k / 3) * 32, 14, 18, 2); }
  for (let i = -1; i < 11; i++) { const x = i * 100; c.strokeStyle = '#2a2140'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 150); c.quadraticCurveTo(x + 50, 182, x + 100, 150); c.stroke(); for (let k = 0; k < 4; k++) { const u = (k + 0.5) / 4, y = 150 + 64 * u * (1 - u); poly(c, [f, GOLD, IVORY, TEAL][(k + i + 1) % 4], x + u * 100 - 9, y, x + u * 100 + 9, y, x + u * 100, y + 19); } }
  c.fillStyle = '#4b4a5c'; c.fillRect(-60, 328, 1120, 440); box(c, '#6a687c', -60, 322, 1120, 9, 0); const D = 190, n = Math.max(s.have.length, 7), span = n * D;
  for (let i = 0; i < n; i++) { const id = s.have[i % s.have.length], x = (((i * D - t * 62) % span) + span) % span - 150; if (x > 1100) continue; const y = 412 - 2 * Math.abs(Math.sin(t * 5 + i)); oval(c, 'rgba(0,0,0,.35)', x, 428, 88, 9); box(c, [f, '#d9604a', '#2f8f8a', '#e0a03a'][i % 4], x - 78, y - 44, 156, 38, 9); for (let k = 0; k < 7; k++) oval(c, k % 2 ? GOLD : IVORY, x - 66 + k * 22, y - 42 + 7 * Math.abs(Math.sin(k + 0.5)), 6); for (const d of [-46, 46]) { oval(c, INK, x + d, y + 2, 15); oval(c, STEEL, x + d, y + 2, 7); } line(c, INK, 5, x + 78, y - 16, x + 112, y - 16);
    c.save(); c.translate(x, y - 46); c.rotate(0.07 * Math.sin(t * 3.4 + i)); c.scale(2.05, 2.05 + 0.1 * Math.sin(t * 6.8 + i)); ART[id](c); c.restore(); }
  for (let i = 0; i < 14; i++) { const x = 24 + i * 74, y = 512 + (i % 3) * 26 - 9 * Math.abs(Math.sin(t * 5 + i)), S = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'][i % 4]; box(c, ['#5aa7e0', '#e0a03a', '#8d5aa8', '#4fa078', '#d9604a'][i % 5], x - 20, y + 20, 40, 150, 11); for (const d of [-1, 1]) line(c, S, 7, x + 17 * d, y + 36, x + 30 * d, y - 4 - 12 * Math.sin(t * 5 + i)); oval(c, S, x, y, 17, 19); c.fillStyle = ['#3a2a22', '#15161c', '#b5622c', '#d9d5cc'][(i * 3) % 4]; c.beginPath(); c.ellipse(x, y - 1, 18.5, 20, 0, 0, 7); c.fill(); }
  for (let i = 0; i < 40; i++) { const q = (t * 0.2 + i * 0.137) % 1; box(c, [GOLD, RED, TEAL, IVORY, '#8ac8ff'][i % 5], ((i * 97) % 1000) + 16 * Math.sin(t * 2 + i), -20 + 560 * q, 8, 12, 2); }
  c.restore();
}
export const keepName = (id: KeepId): string => t('kp_' + id);
/** Kasten über dem Abenteuerbuch */
export function vitrineHtml(c: WinCtx): string {
  const { s, esc } = c, have = KEEP_IDS.filter((id) => s.keeps?.[id] !== undefined), n = keepCount(s as GameState), next = keepNext(s as GameState), last = [...have].sort((a, b) => s.keeps![b]! - s.keeps![a]!)[0];
  const src = make('vitrine-' + have.join('-'), 700, TALL, 2, (x) => { x.lineJoin = 'round'; cabinet(x, have, null, 0, 9); });
  return `<h3>${esc(t('kp_t'))} · ${n} / ${KEEP_IDS.length}</h3><img class="vitrine" alt="${esc(have.map(keepName).join(', ') || t('kp_none'))}" src="${src}"><p class="hint">${esc(n ? t('kp_last', { x: keepName(last) }) : t('kp_none'))} ${esc(next ? t('kp_next', { n: next - n, a: KEEP_STAB }) : t('kp_full'))}</p>`;
}
