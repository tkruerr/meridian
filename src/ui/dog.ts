// Spürhund Bello: Nebel über dem Wald, 8 mal 4 Felder (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795).

import { figure } from './folk';
import { DOG_CELLS, DOG_STAB, DOG_W, dogFar } from '../sim/dog';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const DOG_FILM = 42; // Platz in FILMS (main.ts)
/** from: Feld, von dem Bello kommt (-1: Zelt); maybe: Felder, die noch infrage kommen, als Hilfe */
export interface DogShot { /** 1: Schneesturm in den Bergen */ kit?: number; what: 'wood' | 'end'; at: number; seen: readonly number[]; from?: number; found?: boolean; maybe?: readonly number[]; n?: number }
const X0 = 212, Y0 = 86, W = 72, H = 63, INK = '#0b1220', GOLD = '#ffd36b', IVORY = '#fdf8ea', FUR = '#c98a4a', EAR = '#7a4a28', SK = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'], HA = ['#3a2a22', '#15161c', '#b5622c', '#d9d5cc'];
export const dogCell = (k: number): [number, number, number, number] => [X0 + (k % DOG_W) * W, Y0 + Math.floor(k / DOG_W) * H, W, H];
const mid = (k: number): [number, number] => (k < 0 ? [X0 - 34, Y0 + 3.5 * H] : [X0 + (k % DOG_W) * W + W / 2, Y0 + Math.floor(k / DOG_W) * H + H / 2]);
/** Bello, Füße auf y; run: läuft, dir: Blickrichtung */
export function bello(c: Ctx, x: number, y: number, k: number, t: number, run: boolean, dir = 1): void {
  c.save(); c.translate(x, y); c.scale(k * dir, k); const g = run ? Math.sin(t * 22) * 6 : 0; line(c, FUR, 5, -17, -18, -28, -30 + 5 * Math.sin(t * 16)); for (const [a, d] of [[-13, 1], [-7, -1], [9, 1], [15, -1]]) line(c, FUR, 5, a, -12, a + g * d, 0); oval(c, FUR, 0, -17, 20, 10); box(c, '#e2453a', 9, -31, 8, 14, 3); oval(c, FUR, 19, -32, 11, 10); oval(c, '#e8b98c', 28, -28, 8, 6); oval(c, INK, 34, -31, 3.2, 2.6); oval(c, INK, 21, -35, 2); oval(c, EAR, 11, -31, 5, 10, 0.25); oval(c, '#ff8a9a', 29, -21 + (run ? 0 : Math.sin(t * 9)), 3, 4); c.restore();
}
function kid(c: Ctx, x: number, y: number, k: number, i: number, up: number): void { figure(c, x, y, 0.6 * k, { coat: ['#a84c3e', '#4a769c', '#b8923a', '#735484'][i % 4], skin: SK[i % 4], hair: HA[i % 4], up, i }); }
function tree(c: Ctx, x: number, y: number, k: number, f = '#3f7a4a'): void { box(c, '#6b4630', x - 3 * k, y - 10 * k, 6 * k, 10 * k, 1); for (let i = 0; i < 3; i++) { const w = (17 - i * 4) * k, b = y - (8 + i * 11) * k; c.fillStyle = f; c.beginPath(); c.moveTo(x - w, b); c.lineTo(x, b - 19 * k); c.lineTo(x + w, b); c.fill(); } }
/** Verschneite Tanne, Fuß auf y */
function fir(c: Ctx, x: number, y: number, k: number): void { tree(c, x, y, k, '#3d6a62'); for (let i = 0; i < 3; i++) { const w = (17 - i * 4) * k * 0.62, b = y - (8 + i * 11) * k - 7 * k; c.fillStyle = '#fbfdff'; c.beginPath(); c.moveTo(x - w, b); c.lineTo(x, b - 12.4 * k); c.lineTo(x + w, b); c.quadraticCurveTo(x + w * 0.5, b - 3 * k, x, b + 2 * k); c.quadraticCurveTo(x - w * 0.5, b - 3 * k, x - w, b); c.fill(); } }
/** Fässchen mit Kakao am Halsband */
const keg = (c: Ctx, x: number, y: number, k: number, dir: number): void => { c.save(); c.translate(x, y); c.scale(k * dir, k); box(c, '#a03428', 10, -20, 15, 11, 4); for (const d of [13, 20]) line(c, '#e0b050', 2, d, -20, d, -9); c.restore(); };
/** Skigebiet von oben: Schnee, Pistenspuren, Felsen, Berghütte */
function slope(c: Ctx): void {
  c.fillStyle = '#e4eef6'; c.fillRect(-60, -60, 1120, 800); for (let i = 0; i < 110; i++) oval(c, i % 2 ? 'rgba(120,160,200,.16)' : 'rgba(255,255,255,.8)', (i * 197) % 1010, (i * 83) % 600, 18, 6);
  for (const d of [0, 9]) { c.strokeStyle = 'rgba(110,150,190,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(560 + d, -60); c.bezierCurveTo(500 + d, 90, 690 + d, 190, 610 + d, 300); c.bezierCurveTo(560 + d, 380, 640 + d, 470, 600 + d, 760); c.stroke(); }
  for (let i = 0; i < 20; i++) fir(c, 30 + ((i * 53) % 150), 70 + i * 28, 1.3); for (let i = 0; i < 20; i++) fir(c, 826 + ((i * 53) % 160), 70 + i * 28, 1.3); for (let i = 0; i < 26; i++) fir(c, -10 + i * 41, 400 + (i % 3) * 18, 1.2);
  for (let k = 0; k < DOG_CELLS; k++) { const [x, y] = mid(k), v = (k * 7 + 3) % 5; if (v < 2) fir(c, x + 16 - v * 30, y + 22, 0.8); else if (v === 2) { oval(c, '#8a97a6', x + 14, y + 16, 13, 9); oval(c, '#fff', x + 13, y + 10, 11, 5); } else if (v === 3) { oval(c, '#fff', x - 14, y + 18, 9, 8); oval(c, '#fff', x - 14, y + 7, 6, 6); oval(c, INK, x - 16, y + 6, 1.1); oval(c, INK, x - 12, y + 6, 1.1); line(c, '#f08a2a', 2.4, x - 14, y + 8, x - 8, y + 9); } }
  box(c, '#8a5a34', 132, 298, 72, 36, 3); for (const y of [308, 318, 328]) line(c, '#6b4426', 2, 134, y, 202, y); c.fillStyle = '#fbfdff'; c.beginPath(); c.moveTo(122, 302); c.lineTo(168, 266); c.lineTo(214, 302); c.lineTo(206, 306); c.lineTo(168, 280); c.lineTo(130, 306); c.fill(); c.fillStyle = '#6b4426'; c.beginPath(); c.moveTo(138, 300); c.lineTo(168, 280); c.lineTo(198, 300); c.fill(); box(c, '#ffd98a', 142, 308, 16, 14, 2); box(c, '#5a341c', 174, 308, 16, 26, 2);
}
/** Abends in der warmen Hütte */
function cabin(c: Ctx, s: DogShot, t: number): void {
  const n = s.n ?? 0, g = c.createLinearGradient(0, 0, 0, 380); g.addColorStop(0, '#5a3420'); g.addColorStop(1, '#8a5632'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 440); for (let y = -40; y < 340; y += 38) line(c, 'rgba(40,20,10,.45)', 3, -60, y, 1060, y); c.fillStyle = '#6a4026'; c.fillRect(-60, 332, 1120, 440); for (let i = 0; i < 15; i++) line(c, 'rgba(30,14,6,.35)', 3, 500 + (i - 7) * 70, 334, 500 + (i - 7) * 150, 760);
  for (const x of [110, 730]) { box(c, '#3e2414', x - 8, 66, 176, 146, 6); box(c, '#1d2c56', x, 74, 160, 130, 3); for (let i = 0; i < 16; i++) oval(c, '#fff', x + 6 + ((i * 47 + 5 * Math.sin(t + i)) % 148), 76 + ((i * 29 + t * 24) % 122), 2.4); c.fillStyle = '#e8f1fa'; c.beginPath(); c.moveTo(x, 204); c.lineTo(x, 176); c.quadraticCurveTo(x + 50, 160, x + 90, 180); c.quadraticCurveTo(x + 130, 192, x + 160, 174); c.lineTo(x + 160, 204); c.fill(); line(c, '#3e2414', 6, x + 80, 74, x + 80, 204); line(c, '#3e2414', 6, x, 138, x + 160, 138); for (const d of [0, 1]) { c.fillStyle = '#c23a44'; c.beginPath(); c.moveTo(x + (d ? 170 : -10), 58); c.quadraticCurveTo(x + (d ? 134 : 26), 130, x + (d ? 168 : -8), 212); c.lineTo(x + (d ? 184 : -24), 212); c.lineTo(x + (d ? 184 : -24), 58); c.fill(); } }
  // Kamin
  box(c, '#8d8a96', 392, 96, 216, 238, 4); for (let i = 0; i < 22; i++) box(c, i % 2 ? '#9c99a6' : '#7d7a88', 396 + (i % 4) * 53 + (Math.floor(i / 4) % 2) * 8, 102 + Math.floor(i / 4) * 40, 46, 34, 7); box(c, '#5a341c', 376, 176, 248, 18, 4); box(c, '#20140e', 428, 214, 144, 120, 40); box(c, '#20140e', 428, 270, 144, 64, 0); glow(c, `rgba(255,170,80,${0.8 + 0.1 * Math.sin(t * 11)})`, 500, 300, 230); for (const d of [-1, 1]) line(c, '#6b4630', 11, 500 - 42 * d, 330, 500 + 42 * d, 320); for (let i = 0; i < 6; i++) { const h = 58 + 18 * Math.sin(t * 9 + i * 1.8); oval(c, ['#e2604a', '#f0a03a', '#ffd36b'][i % 3], 466 + i * 13, 324 - h / 2, 11, h / 2); }
  for (const [x, f] of [[410, '#d8453a'], [450, '#3a8f6a'], [560, '#e0b050']] as const) { box(c, f, x, 194, 13, 24, 3); box(c, f, x, 210, 22, 10, 5); box(c, '#fff', x - 1, 193, 15, 6, 2); }
  oval(c, '#b8483a', 500, 440, 250, 40); oval(c, '#e0b050', 500, 440, 206, 30); oval(c, '#b8483a', 500, 440, 176, 24);
  [330, 390, 610, 668].forEach((x, i) => { const y = 424 + (i % 2) * 12 - (n > 1 ? 5 * Math.abs(Math.sin(t * 5 + i)) : 0); kid(c, x, y, 1.5, i, 0.35); box(c, ['#fdf8ea', '#e2604a', '#5fa8d8', '#ffd36b'][i], x + 20, y - 54, 14, 14, 3); for (let q = 0; q < 2; q++) { const u = (t * 0.5 + q / 2 + i * 0.2) % 1; oval(c, `rgba(255,255,255,${0.5 * (1 - u)})`, x + 27 + 4 * Math.sin(u * 6), y - 58 - 26 * u, 3 + 4 * u); } });
  bello(c, 494, 476, 2.1, t, false); keg(c, 494, 476, 2.1, 1); for (let i = 0; i < 3; i++) { const q = (t * 0.5 + i / 3) % 1; c.globalAlpha = 1 - q; c.fillStyle = '#ff8a9a'; c.font = `${20 + 10 * q}px sans-serif`; c.textAlign = 'center'; c.fillText('♥', 556 + 16 * Math.sin(t * 2 + i), 400 - 60 * q); } c.globalAlpha = 1; oval(c, IVORY, 560, 482, 15, 5); line(c, IVORY, 7, 552, 477, 568, 473);
}
export function drawDog(c: Ctx, s: DogShot, t: number, b: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; if (s.what === 'end') (s.kit ? cabin : camp)(c, s, t); else wood(c, s, t, b); c.restore(); }
function forest(c: Ctx): void {
  c.fillStyle = '#6f9f62'; c.fillRect(-60, -60, 1120, 800); for (let i = 0; i < 120; i++) oval(c, i % 2 ? 'rgba(40,90,50,.18)' : 'rgba(255,255,255,.1)', (i * 197) % 1010, (i * 83) % 600, 16, 6);
  c.strokeStyle = '#7fb8d8'; c.lineWidth = 15; c.beginPath(); c.moveTo(560, -60); c.bezierCurveTo(500, 90, 690, 190, 610, 300); c.bezierCurveTo(560, 380, 640, 470, 600, 760); c.stroke();
  for (let i = 0; i < 20; i++) tree(c, 30 + ((i * 53) % 150), 70 + i * 28, 1.3); for (let i = 0; i < 20; i++) tree(c, 826 + ((i * 53) % 160), 70 + i * 28, 1.3); for (let i = 0; i < 26; i++) tree(c, -10 + i * 41, 400 + (i % 3) * 18, 1.2, i % 2 ? '#3f7a4a' : '#4c8a52');
  for (let k = 0; k < DOG_CELLS; k++) { const [x, y] = mid(k), v = (k * 7 + 3) % 5; if (v < 2) tree(c, x + 16 - v * 30, y + 22, 0.8); else if (v === 2) { oval(c, '#9aa3a8', x + 14, y + 16, 12, 8); oval(c, '#b9c2c6', x + 11, y + 12, 7, 4); } else if (v === 3) for (let i = 0; i < 3; i++) { oval(c, ['#ffd36b', '#ff8a9a', '#fff'][i], x - 18 + i * 13, y + 17 - (i % 2) * 6, 3.4); } }
  // Zelt am Waldrand
  c.fillStyle = '#e07a3a'; c.beginPath(); c.moveTo(136, 330); c.lineTo(168, 276); c.lineTo(200, 330); c.fill(); c.fillStyle = '#7a3a1c'; c.beginPath(); c.moveTo(158, 330); c.lineTo(168, 296); c.lineTo(178, 330); c.fill();
}
function wood(c: Ctx, s: DogShot, t: number, b: number): void {
  if (s.kit) slope(c); else forest(c);
  const last = s.seen.at(-1) ?? -1, run = s.from !== undefined, q = run ? ease(b, 0, 0.8) : 1, here = q >= 1; if (s.found && here) { const [x, y] = mid(s.at); glow(c, 'rgba(255,226,130,.9)', x, y, 90); kid(c, x - 14, y + 24, 0.78, 0, 0.5 + 0.5 * Math.sin(t * 8)); kid(c, x + 15, y + 25, 0.72, 1, 0.5 - 0.5 * Math.sin(t * 8)); }
  for (let k = 0; k < DOG_CELLS; k++) { const [x, y] = mid(k), open = s.seen.includes(k) && (k !== last || here), hint = s.maybe?.includes(k); if (open) continue; const w = 0.86 + 0.06 * Math.sin(t * 0.9 + k * 1.7); c.globalAlpha = k === last ? w * (1 - q) + 0.1 : w; box(c, (k + Math.floor(k / DOG_W)) % 2 ? (s.kit ? '#b9cfe4' : '#dfe7ea') : s.kit ? '#c6d9ea' : '#e9eff1', x - W / 2 + 1, y - H / 2 + 1, W - 2, H - 2, 12); for (let i = 0; i < 2; i++) oval(c, 'rgba(255,255,255,.8)', x - 14 + i * 26 + 5 * Math.sin(t * 0.7 + k + i), y - 6 + i * 13, 19, 9); c.globalAlpha = 1; if (hint) { c.strokeStyle = `rgba(226,69,58,${0.78 + 0.22 * Math.sin(t * 4)})`; c.lineWidth = 4; c.setLineDash([8, 6]); c.beginPath(); c.roundRect(x - W / 2 + 6, y - H / 2 + 6, W - 12, H - 12, 10); c.stroke(); c.setLineDash([]); } }
  s.seen.forEach((k) => { if (k === s.at || (k === last && !here)) return; const [x, y] = mid(k), n = dogFar(k, s.at); oval(c, INK, x, y - 6, 19); oval(c, n < 3 ? '#ff8a5a' : n < 5 ? GOLD : '#a9dcf4', x, y - 6, 16.5); c.fillStyle = INK; c.font = '800 23px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), x, y - 5); });
  const a = mid(s.from ?? last), z = mid(last), off = here && last >= 0 && !s.found ? 26 : 0, dx = a[0] + (z[0] - a[0]) * q, dy = a[1] + (z[1] - a[1]) * q; if (last < 0) { bello(c, 236, 372, 1.15, t, false); if (s.kit) keg(c, 236, 372, 1.15, 1); } else { if (!here) for (let i = 1; i < 4; i++) oval(c, 'rgba(255,255,255,.6)', dx - (z[0] - a[0]) * 0.05 * i, dy + 24, 6 + i * 2, 4); const bx = dx - (s.found && here ? 40 : off * 0.2), by = dy + 31 - (s.found && here ? 7 * Math.abs(Math.sin(t * 9)) : 0), dir = z[0] < a[0] && !here ? -1 : 1; bello(c, bx, by, 0.72, t, !here, dir); if (s.kit) keg(c, bx, by, 0.72, dir); }
  if (s.kit) for (let i = 0; i < 70; i++) { const u = (t * (0.16 + (i % 5) * 0.03) + i * 0.071) % 1; oval(c, 'rgba(255,255,255,.95)', ((i * 143 + 220 * u) % 1100) - 50, -20 + 640 * u, 2 + (i % 3)); }
  if (run && here && b < 2.4 && !s.found) for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(255,255,255,${0.9 - i * 0.25})`; c.lineWidth = 3; c.beginPath(); c.arc(dx + 30, dy + 8, 8 + i * 8 + 3 * Math.sin(t * 14), -0.7, 0.7); c.stroke(); }
}
function camp(c: Ctx, s: DogShot, t: number): void {
  const n = s.n ?? 0, g = c.createLinearGradient(0, 0, 0, 340); g.addColorStop(0, '#1c2350'); g.addColorStop(1, '#6a4a7a'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 440); for (let i = 0; i < 46; i++) oval(c, `rgba(255,255,255,${0.4 + 0.4 * Math.sin(t * 2 + i)})`, (i * 173) % 1000, (i * 61) % 240, 1.7); oval(c, '#fdf3cf', 740, 84, 30); oval(c, '#2a2c5a', 728, 76, 26);
  for (let i = 0; i < 24; i++) tree(c, -20 + i * 46, 330 + (i % 2) * 8, 2 + (i % 3) * 0.3, '#22403f'); c.fillStyle = '#3f5f45'; c.fillRect(-60, 322, 1120, 440); glow(c, `rgba(255,170,80,${0.75 + 0.1 * Math.sin(t * 11)})`, 500, 380, 260);
  for (const d of [-1, 1]) line(c, '#6b4630', 10, 500 - 32 * d, 396, 500 + 32 * d, 384); for (let i = 0; i < 5; i++) { const h = 50 + 18 * Math.sin(t * 9 + i * 1.8); oval(c, ['#e2604a', '#f0a03a', '#ffd36b'][i % 3], 480 + i * 10, 388 - h / 2, 10, h / 2); }
  [330, 390, 610, 668].forEach((x, i) => { kid(c, x, 424 + (i % 2) * 12 - (n > 1 ? 7 * Math.abs(Math.sin(t * 5 + i)) : 0), 1.5, i, 0.5 + 0.4 * Math.sin(t * 5 + i)); }); bello(c, 494, 476, 2.1, t, false); for (let i = 0; i < 3; i++) { const q = (t * 0.5 + i / 3) % 1; c.globalAlpha = 1 - q; c.fillStyle = '#ff8a9a'; c.font = `${20 + 10 * q}px sans-serif`; c.textAlign = 'center'; c.fillText('♥', 556 + 16 * Math.sin(t * 2 + i), 400 - 60 * q); } c.globalAlpha = 1;
  oval(c, IVORY, 560, 482, 15, 5); line(c, IVORY, 7, 552, 477, 568, 473);
}
export function dogCard(c: WinCtx): string {
  const { s, esc } = c, x = s.dog!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'rescuer' : 'tracker', 'play:dog')}<b>${esc(t('dog_t'))}</b><p>${esc(t(x.kit ? 'dog_in_1' : 'dog_in'))}</p><div class="aims"><button data-a="film" data-v="${DOG_FILM}">${c.icon('PawPrint')}<span>${esc(t(x.seen.length ? 'dog_on' : 'dog_go'))}<small>${esc(t('dog_go_s', { a: DOG_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'dog', at: -1 }))}">${esc(t('dog_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
