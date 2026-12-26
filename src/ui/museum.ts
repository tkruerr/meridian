// Kunstschätze retten: Museumssaal mit undichtem Dach, unten der Lastwagen (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, unten ab 340 liegt am Rechner die Auswahl).

import { MUSEUM_N, MUSEUM_ROOM, MUSEUM_SIZE, MUSEUM_STAB } from '../sim/museum';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import { cityName, type WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
type Team = { color: readonly number[]; tag: string };
export const MUSEUM_FILM = 34; // Platz in FILMS (main.ts)
export interface MuseumShot { hearts: readonly number[]; pack: number; what: 'look' | 'drive' | 'end'; foe: Team; n?: number }
const INK = '#0b1220', GOLD = '#ffd36b', IVORY = '#fdf8ea', RED = '#e8583f', WOOD = ['#c98a4a', '#5f9ec9', '#e8835f', '#b9a27a', '#3f4a66', '#e6b93f', '#5aa878', '#a8566a'];
/** Fläche des Stücks i, zum Antippen: zwei Reihen zu vieren */
export const museumSpot = (i: number): [number, number, number, number] => [222 + (i % 4) * 141, 50 + Math.floor(i / 4) * 106, 133, 100];
function heart(c: Ctx, x: number, y: number, r: number): void { c.fillStyle = RED; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.8, y - r * 1.3, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.2, x, y + r); c.fill(); }
/** Stück i, steht auf 0,0 und passt in 100 breit, 74 hoch */
function piece(c: Ctx, i: number, t: number): void {
  if (i === 0) { const M = '#c3cbd6', D = '#95a0b0'; box(c, D, -22, -9, 44, 9, 2); c.fillStyle = M; c.beginPath(); c.moveTo(-20, -9); c.quadraticCurveTo(-16, -34, -11, -40); c.lineTo(11, -40); c.quadraticCurveTo(16, -34, 20, -9); c.fill(); for (const x of [-9, 0, 9]) line(c, D, 2, x * 0.6, -36, x, -11); line(c, M, 7, 10, -39, 24, -52, 20, -70); line(c, M, 7, -10, -39, -21, -28, -8, -24); oval(c, M, 0, -52, 9, 11); c.fillStyle = D; c.beginPath(); c.ellipse(0, -56, 10, 8, 0, Math.PI, 0); c.fill(); oval(c, INK, -3, -52, 1.3); oval(c, INK, 4, -52, 1.3); c.strokeStyle = '#8a7a62'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, -48, 3.4, 0.2, 2.9); c.stroke(); }
  else if (i === 1) { box(c, '#c99a35', -44, -68, 88, 66, 3); box(c, '#f0cf78', -40, -64, 80, 58, 2); box(c, '#8fc8e8', -34, -58, 68, 46, 0); oval(c, '#ffd84a', 17, -46, 7); c.fillStyle = '#5f9a6a'; c.beginPath(); c.moveTo(-34, -24); c.quadraticCurveTo(-14, -44, 4, -26); c.quadraticCurveTo(20, -38, 34, -24); c.lineTo(34, -12); c.lineTo(-34, -12); c.fill(); c.fillStyle = '#fffdf6'; c.beginPath(); c.moveTo(-12, -20); c.lineTo(-12, -44); c.lineTo(6, -20); c.fill(); box(c, '#8a4a2a', -17, -20, 26, 5, 2); }
  else if (i === 2) { c.fillStyle = '#2f74b5'; c.beginPath(); c.moveTo(-9, -68); c.quadraticCurveTo(-6, -58, -10, -52); c.quadraticCurveTo(-32, -30, -11, -2); c.lineTo(11, -2); c.quadraticCurveTo(32, -30, 10, -52); c.quadraticCurveTo(6, -58, 9, -68); c.fill(); box(c, '#2f74b5', -13, -70, 26, 5, 2); c.strokeStyle = IVORY; c.lineWidth = 3; c.beginPath(); for (let x = -18; x <= 18; x += 3) c.lineTo(x, -30 + 5 * Math.sin(x * 0.7)); c.stroke(); for (const x of [-9, 0, 9]) oval(c, IVORY, x, -18, 2.6); for (const x of [-6, 6]) oval(c, IVORY, x, -44, 2.4); }
  else if (i === 3) { c.save(); c.translate(0, 1.5 * Math.sin(t * 1.5)); const B = '#f1e8d2', S = '#a8987a'; c.strokeStyle = S; c.lineWidth = 8; const bone = (w: number, ...p: number[]) => { line(c, S, w + 2.4, ...p); line(c, B, w, ...p); }; bone(4, -46, -14, -30, -26, -12, -36, 10, -38, 24, -52, 34, -62); for (let k = 0; k < 5; k++) { const x = -14 + k * 6; bone(2.4, x, -36, x - 3, -20 - (k % 2) * 2); } bone(4, -8, -34, -14, -18, -8, -3); bone(4, 6, -36, 12, -18, 6, -3); bone(2.6, 18, -44, 25, -34, 21, -29); c.fillStyle = S; c.beginPath(); c.roundRect(27, -73, 24, 17, 5); c.fill(); c.fillStyle = B; c.beginPath(); c.roundRect(28.2, -71.8, 21.6, 14.6, 4); c.fill(); oval(c, INK, 35, -66, 3); for (let k = 0; k < 4; k++) box(c, '#fff', 38 + k * 3, -60, 2, 5, 0); c.restore(); }
  else if (i === 4) { c.fillStyle = '#262c40'; c.beginPath(); c.moveTo(-42, -34); c.lineTo(-20, -70); c.quadraticCurveTo(20, -72, 42, -44); c.lineTo(42, -34); c.fill(); box(c, '#363e58', -44, -36, 88, 15, 3); box(c, IVORY, -42, -32, 38, 7, 1); for (let k = 0; k < 6; k++) box(c, INK, -38 + k * 6, -32, 2.6, 4, 0); for (const x of [-36, 34, 4]) box(c, '#262c40', x - 3, -22, 6, 21, 1); line(c, GOLD, 2, -14, -62, 18, -42); }
  else if (i === 5) { oval(c, '#8a2f3c', 0, -8, 34, 9); oval(c, '#b8485a', 0, -12, 30, 8); c.fillStyle = GOLD; c.beginPath(); c.moveTo(-24, -16); c.lineTo(-29, -50); c.lineTo(-13, -34); c.lineTo(0, -58); c.lineTo(13, -34); c.lineTo(29, -50); c.lineTo(24, -16); c.fill(); box(c, '#c98f24', -24, -23, 48, 7, 2); for (const [x, y, f] of [[-29, -51, RED], [0, -59, '#5fa8e8'], [29, -51, RED], [-12, -20, '#7fe0a0'], [0, -20, RED], [12, -20, '#7fe0a0']] as const) oval(c, f, x, y, 4); if (t % 2 < 0.5) line(c, '#fff', 2, 16, -56, 22, -64); }
  else if (i === 6) { box(c, '#7a4e2c', -18, -8, 36, 7, 3); box(c, '#7a4e2c', -3, -20, 6, 14, 1); c.strokeStyle = '#c98f24'; c.lineWidth = 4; c.beginPath(); c.arc(0, -42, 28, 0.6, 3.6); c.stroke(); oval(c, '#4f9ed0', 0, -42, 24); c.save(); c.beginPath(); c.arc(0, -42, 24, 0, 7); c.clip(); const d = (t * 9) % 64; for (const x of [-60, 4]) { oval(c, '#6fb765', x + d, -50, 13, 9); oval(c, '#6fb765', x + d + 8, -33, 8, 11); oval(c, '#6fb765', x + d + 34, -44, 14, 7); } c.restore(); oval(c, 'rgba(255,255,255,.3)', -8, -52, 7, 5, -0.6); }
  else { for (const [y, w, f, x] of [[-14, 66, '#a8566a', 0], [-28, 58, '#3f7a8a', 4], [-42, 62, '#c9983a', -3]] as const) { box(c, f, x - w / 2, y, w, 13, 2); box(c, IVORY, x - w / 2 + 4, y + 3, w - 4, 7, 1); box(c, GOLD, x - w / 2, y + 2, 5, 9, 0); } c.save(); c.translate(0, -50); c.rotate(-0.1); box(c, '#5a3a74', -27, -20, 54, 22, 2); box(c, GOLD, -12, -14, 24, 9, 1); c.restore(); }
}
function room(c: Ctx, t: number): void {
  const g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, '#4a5a70'); g.addColorStop(1, '#8a92a0'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 500);
  for (const x of [24, 128, 846, 950]) { box(c, '#c9cdd2', x - 20, -60, 40, 420, 0); for (const d of [-11, 0, 11]) line(c, '#a9afb8', 3, x + d, -60, x + d, 340); box(c, '#dfe2e6', x - 28, 338, 56, 16, 2); }
  box(c, '#6d5a48', -60, 350, 1120, 400, 0); for (let i = 0; i < 6; i++) box(c, i % 2 ? '#7a6652' : '#65523f', -60, 352 + i * 44, 1120, 40, 0);
  for (const [x, y] of [[190, 0], [824, 0.6], [76, 0.3], [906, 0.8]]) { const q = (t * 0.9 + y) % 1; oval(c, 'rgba(160,210,240,.9)', x, -10 + 380 * q * q, 3, 7); box(c, '#5a7fa8', x - 16, 356, 32, 26, 4); oval(c, '#9fd0ea', x, 358, 15, 4); if (q > 0.92) for (const d of [-9, 9]) oval(c, '#cfeaf6', x + d, 350, 2.4); }
}
/** Lastwagen mit elf Plätzen, linke obere Ecke der Ladefläche bei x, y */
function truck(c: Ctx, s: MuseumShot, x: number, y: number, t: number): void {
  const U = 40, W = U * MUSEUM_ROOM; c.save(); c.translate(x, y); oval(c, 'rgba(0,0,0,.3)', 240, 86, 310, 9);
  box(c, '#e0e6ea', -8, 0, W + 16, 8, 2); box(c, '#3f5a78', -8, 56, W + 16, 12, 3); box(c, 'rgba(20,30,46,.45)', -2, 8, W + 4, 48, 2); for (let k = 0; k < MUSEUM_ROOM; k++) { c.setLineDash([4, 4]); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.4; c.strokeRect(k * U + 3, 12, U - 6, 40); c.setLineDash([]); }
  let at = 0; for (let i = 0; i < MUSEUM_N; i++) if (s.pack >> i & 1) { const w = MUSEUM_SIZE[i] * U; box(c, WOOD[i], at + 2, 10, w - 4, 44, 4); for (let k = 1; k < MUSEUM_SIZE[i]; k++) line(c, 'rgba(0,0,0,.16)', 2, at + k * U, 12, at + k * U, 52); box(c, 'rgba(255,255,255,.35)', at + 2, 10, w - 4, 4, 2); c.save(); c.translate(at + w / 2, 52); c.scale(0.55, 0.55); piece(c, i, t); c.restore(); at += w; }
  c.fillStyle = '#e6a13a'; c.beginPath(); c.moveTo(W + 12, 66); c.lineTo(W + 12, -2); c.lineTo(W + 52, -2); c.quadraticCurveTo(W + 66, 4, W + 70, 30); c.lineTo(W + 80, 36); c.lineTo(W + 80, 66); c.fill(); c.fillStyle = '#cfeaf6'; c.beginPath(); c.moveTo(W + 28, 6); c.lineTo(W + 50, 6); c.quadraticCurveTo(W + 59, 10, W + 61, 29); c.lineTo(W + 28, 29); c.fill(); oval(c, '#e8b98c', W + 42, 21, 7, 8); box(c, '#3f5a78', W + 34, 11, 16, 5, 2); oval(c, GOLD, W + 77, 46, 4, 5);
  for (const k of [46, 96, W - 60, W + 46]) { oval(c, INK, k, 72, 17); oval(c, '#c9d0d8', k, 72, 7); const a = s.what === 'drive' ? t * 12 : 0; line(c, INK, 2, k - 5 * Math.cos(a), 72 - 5 * Math.sin(a), k + 5 * Math.cos(a), 72 + 5 * Math.sin(a)); } c.restore();
}
function folk(c: Ctx, x: number, y: number, i: number, up: number, tint: string): void { const S = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'][i % 4], H = ['#3a2a22', '#15161c', '#b5622c', '#d9d5cc'][(i * 3) % 4]; line(c, S, 7, x - 13, y + 32, x - 23, y + 32 - 36 * up); line(c, S, 7, x + 13, y + 32, x + 23, y + 32 - 36 * up); box(c, i % 3 ? ['#5aa7e0', '#e0a03a', '#8d5aa8'][i % 3] : tint, x - 17, y + 18, 34, 110, 9); oval(c, S, x, y, 14, 16); c.fillStyle = H; c.beginPath(); c.ellipse(x, y - 4, 15, 13, 0, Math.PI, 0); c.fill(); for (const e of [-5, 5]) oval(c, INK, x + e, y + 1, 2); c.strokeStyle = '#7a2a26'; c.lineWidth = 2; c.beginPath(); c.arc(x, y + 5, 5, 0.2, 2.9); c.stroke(); }
export function drawMuseum(c: Ctx, s: MuseumShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; c.textAlign = 'left'; c.textBaseline = 'middle';
  if (s.what === 'look') {
    room(c, t);
    for (let i = 0; i < MUSEUM_N; i++) { const [x, y, w, h] = museumSpot(i), on = !!(s.pack >> i & 1); box(c, on ? 'rgba(12,20,34,.35)' : 'rgba(253,248,234,.94)', x, y, w, h, 7); if (on) { c.setLineDash([7, 6]); c.strokeStyle = GOLD; c.lineWidth = 2.6; c.strokeRect(x + 4, y + 4, w - 8, h - 8); c.setLineDash([]); }
      c.save(); c.globalAlpha = on ? 0.22 : 1; c.translate(x + w / 2 + 14, y + h - 20); c.scale(0.92, 0.92); piece(c, i, t); c.restore();
      heart(c, x + 14, y + 16, 8); c.fillStyle = on ? IVORY : INK; c.font = '800 20px Barlow, sans-serif'; c.fillText(String(s.hearts[i]), x + 26, y + 16.5); for (let k = 0; k < MUSEUM_SIZE[i]; k++) box(c, WOOD[i], x + 8 + k * 15, y + h - 16, 12, 9, 2); }
    truck(c, s, 242, 268, t);
  } else if (s.what === 'drive') {
    const g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, '#5a6a84'); g.addColorStop(1, '#c9b8a0'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 520); for (let i = 0; i < 16; i++) { const x = ((i * 92 - t * 60) % 1300 + 1300) % 1300 - 150, h = 90 + ((i * 47) % 110); box(c, ['#6d7686', '#7c8494', '#636c7c'][i % 3], x, 300 - h, 82, h + 10, 3); for (let k = 0; k < 8; k++) box(c, (i + k) % 3 ? '#ffdf9a' : '#4a5362', x + 10 + (k % 4) * 17, 316 - h + Math.floor(k / 4) * 26, 10, 14, 1); }
    c.fillStyle = '#4a4e58'; c.fillRect(-60, 306, 1120, 460); for (let i = 0; i < 12; i++) box(c, '#e9e1cf', ((i * 120 - t * 330) % 1440 + 1440) % 1440 - 200, 420, 60, 8, 2); for (let i = 0; i < 60; i++) { const y = ((i * 71 + t * 700) % 640) - 40; line(c, 'rgba(200,225,245,.45)', 2, (i * 137) % 1040, y, (i * 137) % 1040 - 5, y + 20); }
    truck(c, s, 242 - 300 * (1 - ease(b, 0, 0.8)), 296 + 1.6 * Math.sin(t * 17), t);
  } else {
    const n = s.n ?? 0, g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, '#f4dfb4'); g.addColorStop(1, '#fdf3dc'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 460); for (const x of [60, 940]) { box(c, '#e9e4d6', x - 26, -60, 52, 440, 0); for (const d of [-14, 0, 14]) line(c, '#d3ccb8', 3, x + d, -60, x + d, 370); } box(c, '#b98a5a', -60, 372, 1120, 400, 0); glow(c, 'rgba(255,230,150,.8)', 500, 150, 300);
    const l = Array.from({ length: MUSEUM_N }, (_, i) => i).filter((i) => s.pack >> i & 1), k = Math.min(1.25, 560 / (l.length * 108)); l.forEach((i, j) => { const x = 500 + (j - (l.length - 1) / 2) * 108 * k, u = ease(b, 0.1 + j * 0.12, 0.5 + j * 0.12); box(c, '#d9cfb8', x - 42 * k, 270, 84 * k, 104, 3); box(c, '#efe7d2', x - 48 * k, 262, 96 * k, 12, 3); c.save(); c.translate(x, 263 - 40 * (1 - u)); c.scale(k * 1.02, k * 1.02); c.globalAlpha = u; piece(c, i, t); c.restore(); });
    line(c, '#b8485a', 5, 170, 356, 500, 366, 830, 356); for (const x of [170, 500, 830]) { box(c, GOLD, x - 4, 326, 8, 74, 2); oval(c, GOLD, x, 324, 7); }
    for (let i = 0; i < 20; i++) folk(c, 24 + i * 50, 446 + (i % 3) * 34 - (n ? 7 * Math.abs(Math.sin(t * 4 + i)) : 0), i, n > 1 ? 0.9 : 0.15, `rgb(${s.foe.color.join()})`);
    for (let i = 0; i < 5 * n; i++) { const q = (t * 0.3 + i * 0.17) % 1; c.globalAlpha = 1 - q; heart(c, 200 + ((i * 137) % 620), 420 - 330 * q, 11); c.globalAlpha = 1; }
  }
  c.restore();
}
export function museumCard(c: WinCtx): string {
  const { s, esc } = c, x = s.museum!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('festival')}<b>${esc(t('mus_t'))}</b><p>${esc(t('mus_in', { city: cityName(s, x.city, c.lang) }))}</p><div class="aims"><button data-a="film" data-v="${MUSEUM_FILM}">${c.icon('Truck')}<span>${esc(t('mus_go'))}<small>${esc(t('mus_go_s', { a: MUSEUM_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'museum', pack: -1 }))}">${esc(t('mus_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until!) }))}</small></div>`;
}
