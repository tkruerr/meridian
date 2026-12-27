// Leuchtturm im Sturm: 7 mal 4 Felder Meer bei Nacht (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795), am Ende der Hafen im Morgenlicht.

import { LAMP_CELLS, LAMP_STAB, LAMP_W, lampRay } from '../sim/lamp';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const LAMP_FILM = 44; // Platz in FILMS (main.ts)
/** turn: Spiegel, der sich gerade dreht; saved: Schiffe im Hafen */
export interface LampShot { what: 'sea' | 'end'; sea: readonly number[]; row: number; turn?: number; saved: number; color: readonly number[]; n?: number }
const X0 = 276, Y0 = 88, W = 72, H = 63, INK = '#0b1220', GOLD = '#ffd36b', IVORY = '#fdf8ea', RED = '#e2453a', HULL = ['#e2604a', '#2f8f8a', '#8d5aa8'], SK = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'];
export const lampCell = (k: number): [number, number, number, number] => [X0 + (k % LAMP_W) * W, Y0 + Math.floor(k / LAMP_W) * H, W, H];
const mid = (k: number): [number, number] => [X0 + (k % LAMP_W) * W + W / 2, Y0 + Math.floor(k / LAMP_W) * H + H / 2];
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
/** Leuchtturm, Lampe bei x, y, Fuß h tiefer */
export function tower(c: Ctx, x: number, y: number, h: number, k: number): void {
  c.save(); poly(c, IVORY, x - 11 * k, y + 14 * k, x + 11 * k, y + 14 * k, x + 17 * k, y + h, x - 17 * k, y + h); c.beginPath(); c.moveTo(x - 11 * k, y + 14 * k); c.lineTo(x + 11 * k, y + 14 * k); c.lineTo(x + 17 * k, y + h); c.lineTo(x - 17 * k, y + h); c.clip(); for (let q = y + 26 * k; q < y + h; q += 40 * k) box(c, RED, x - 20 * k, q, 40 * k, 20 * k, 0); c.restore();
  box(c, INK, x - 16 * k, y + 10 * k, 32 * k, 5 * k, 2); glow(c, 'rgba(255,240,170,.95)', x, y, 46 * k); box(c, '#fff4b8', x - 9 * k, y - 11 * k, 18 * k, 21 * k, 3); poly(c, RED, x - 14 * k, y - 11 * k, x, y - 25 * k, x + 14 * k, y - 11 * k); oval(c, GOLD, x, y - 26 * k, 3 * k);
}
/** Kleines Schiff, Wasserlinie auf y */
function ship(c: Ctx, x: number, y: number, k: number, i: number, t: number, glad: boolean): void {
  c.save(); c.translate(x, y + 3 * Math.sin(t * 2.6 + i)); c.rotate((glad ? 0.03 : 0.1) * Math.sin(t * 2.2 + i)); c.scale(k, k); box(c, IVORY, -14, -27, 26, 16, 3); box(c, HULL[(i + 1) % 3], -6, -40, 9, 14, 2); for (const d of [-8, 3]) box(c, glad ? GOLD : '#5a7a90', d, -23, 7, 7, 2);
  oval(c, SK[i % 4], 19, -21, 5.5); oval(c, INK, 17.5, -21, 1.1); oval(c, INK, 21.5, -21, 1.1); if (glad) { line(c, SK[i % 4], 3, 23, -15, 29, -26 - 5 * Math.sin(t * 9)); line(c, SK[i % 4], 3, 15, -15, 9, -26 + 5 * Math.sin(t * 9)); } poly(c, HULL[i % 3], -31, -13, 33, -13, 23, 4, -22, 4); line(c, IVORY, 2.5, -27, -8, 29, -8); c.restore();
}
export function drawLamp(c: Ctx, s: LampShot, t: number, b: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; if (s.what === 'end') port(c, s, t); else storm(c, s, t, b); c.restore(); }
function storm(c: Ctx, s: LampShot, t: number, b: number): void {
  const g = c.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#142042'); g.addColorStop(0.2, '#1b3a5e'); g.addColorStop(1, '#0f2746'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 820);
  for (let r = 0; r < 14; r++) { c.strokeStyle = r % 2 ? 'rgba(130,190,220,.2)' : 'rgba(130,190,220,.12)'; c.lineWidth = 3; c.beginPath(); for (let x = -60; x < 1070; x += 24) c.lineTo(x, 84 + r * 42 + 6 * Math.sin(x * 0.045 + t * 1.6 + r)); c.stroke(); }
  for (let i = 0; i < 7; i++) { const x = ((i * 171 + t * 14) % 1160) - 80; oval(c, '#2b3558', x, 22, 78, 24); oval(c, '#374268', x + 34, 10, 58, 24); }
  for (let k = 0; k < LAMP_CELLS; k++) { const [x, y] = lampCell(k); c.strokeStyle = 'rgba(160,210,235,.16)'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x + 2, y + 2, W - 4, H - 4, 8); c.stroke(); }
  const [, ty] = mid(s.row * LAMP_W), tx = 243; oval(c, '#3a4658', tx, 372, 52, 24); oval(c, '#526074', tx - 10, 364, 34, 15); tower(c, tx, ty, 360 - ty, 1);
  // Strahl: erst dreht sich der Spiegel, dann läuft das Licht los
  const ray = lampRay(s), q = s.turn === undefined ? 1 : ease(b, 0.25, 0.95), p: [number, number][] = [[tx + 8, ty], ...ray.path.map(mid)];
  if (ray.out) { const [x, y] = p.at(-1)!; p.push([x + ray.out[0] * 62, y + ray.out[1] * 56]); }
  const len = p.slice(1).reduce((a, [x, y], i) => a + Math.hypot(x - p[i][0], y - p[i][1]), 0), draw = (f: string, w: number): void => { c.strokeStyle = f; c.lineWidth = w; c.setLineDash([len * q, 9999]); c.beginPath(); for (const [x, y] of p) c.lineTo(x, y); c.stroke(); c.setLineDash([]); };
  draw('rgba(255,226,120,.2)', 26); draw('rgba(255,232,140,.45)', 13); draw('#fffbe0', 5);
  const lit = ray.hit && q >= 1;
  s.sea.forEach((v, k) => {
    if (!v) return; const [x, y] = mid(k);
    if (v === 3) { poly(c, '#46536a', x - 27, y + 20, x - 15, y - 12, x - 3, y + 3, x + 9, y - 21, x + 27, y + 20); poly(c, '#65748d', x - 15, y - 12, x - 9, y + 20, x - 27, y + 20); poly(c, '#65748d', x + 9, y - 21, x + 11, y + 20, x - 2, y + 20); line(c, 'rgba(220,240,250,.6)', 3, x - 28, y + 21, x + 28, y + 21); return; }
    if (v === 4) { if (lit) glow(c, 'rgba(255,232,140,.95)', x, y, 72); else { const w = 0.5 + 0.5 * Math.sin(t * 5); c.strokeStyle = `rgba(255,120,100,${0.25 + 0.5 * w})`; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, 32, 27, 0, 0, 7); c.stroke(); } ship(c, x, y + 18, 0.88, s.saved, t, lit); return; }
    // Boje mit drehbarem Spiegel
    const on = ray.path.includes(k), old = k === s.turn ? 1 - ease(b, 0, 0.28) : 0, a = (v === 1 ? -Math.PI / 4 : Math.PI / 4) + old * Math.PI / 2; oval(c, 'rgba(0,0,0,.3)', x, y + 21, 23, 6); oval(c, '#d9604a', x, y + 12, 18, 9); oval(c, IVORY, x, y + 9, 15, 6); oval(c, INK, x, y, 6);
    if (on) glow(c, 'rgba(255,240,170,.8)', x, y, 30); c.save(); c.translate(x, y); c.rotate(a); box(c, INK, -28, -6.5, 56, 13, 5); box(c, on ? '#fffbe0' : '#bfe4f5', -25, -3.6, 50, 7.2, 3); box(c, 'rgba(255,255,255,.75)', -20, -2.5, 15, 2.4, 1); c.restore();
  });
  for (let i = 0; i < 60; i++) { const y = ((i * 97 + t * 520) % 700) - 60, x = ((i * 61) % 1080) - y * 0.16; line(c, 'rgba(190,220,240,.22)', 2, x, y, x - 5, y + 26); }
  for (let i = 0; i < s.saved; i++) ship(c, 330 + i * 110, 432, 1.15, i, t, true); // schon in Sicherheit
}
function port(c: Ctx, s: LampShot, t: number): void {
  const n = s.n ?? 1, col = `rgb(${s.color.join()})`, g = c.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, '#6aa7d8'); g.addColorStop(1, '#ffd9a0'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 400); glow(c, 'rgba(255,240,180,.9)', 690, 250, 190); oval(c, '#fff3c4', 690, 262, 44);
  c.fillStyle = '#3f8fb8'; c.fillRect(-60, 290, 1120, 470); for (let r = 0; r < 8; r++) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.beginPath(); for (let x = -60; x < 1070; x += 24) c.lineTo(x, 306 + r * 26 + 3 * Math.sin(x * 0.05 + t * 1.5 + r)); c.stroke(); }
  for (let i = 0; i < 5; i++) { const x = ((i * 210 + t * 22) % 1100) - 40, y = 120 + (i % 3) * 32, w = 9 * Math.sin(t * 6 + i); c.strokeStyle = IVORY; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 16, y - w); c.quadraticCurveTo(x - 5, y - 6, x, y); c.quadraticCurveTo(x + 5, y - 6, x + 16, y - w); c.stroke(); }
  oval(c, '#5a6a5a', 330, 330, 92, 34); oval(c, '#7a9a6a', 330, 318, 80, 22); tower(c, 330, 142, 172, 1.35); for (let i = 0; i < 3; i++) ship(c, 455 + i * 104, 372 + (i % 2) * 14, 1.55, i, t, true);
  c.fillStyle = '#8a6a4a'; c.fillRect(-60, 414, 1120, 350); for (let i = 0; i < 20; i++) box(c, 'rgba(0,0,0,.14)', -60 + i * 58, 414, 3, 350, 0); box(c, '#a8845c', -60, 408, 1120, 10, 0);
  for (let i = 0; i < 12; i++) { const x = 48 + i * 82, y = 456 + (i % 2) * 16 - (n > 1 ? 8 : 3) * Math.abs(Math.sin(t * 5 + i)); box(c, [col, '#e2604a', '#5aa7e0', '#e0a03a', '#8d5aa8'][i % 5], x - 17, y + 18, 34, 64, 9); for (const d of [-1, 1]) line(c, SK[i % 4], 7, x + 15 * d, y + 28, x + 27 * d, y - 8 * Math.sin(t * 6 + i)); oval(c, SK[i % 4], x, y, 15, 17); c.fillStyle = ['#3a2a22', '#15161c', '#b5622c', '#d9d5cc'][(i * 3) % 4]; c.beginPath(); c.ellipse(x, y - 5, 16, 13, 0, Math.PI, 0); c.fill(); for (const d of [-5, 5]) oval(c, INK, x + d, y + 1, 2); }
  for (let i = 0; i < 12 * n; i++) { const q = (t * 0.2 + i * 0.173) % 1; box(c, [GOLD, RED, '#5aa7e0', IVORY, '#7fe08a'][i % 5], ((i * 113) % 1000) + 14 * Math.sin(t * 2 + i), -20 + 560 * q, 8, 12, 2); }
}
export function lampCard(c: WinCtx): string {
  const { s, esc } = c, x = s.lamp!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('lighthouse', 'play:lamp')}<b>${esc(t('lmp_t'))}</b><p>${esc(t('lmp_in'))}</p><div class="aims"><button data-a="film" data-v="${LAMP_FILM}">${c.icon('Lightbulb')}<span>${esc(t(x.turns || x.round ? 'lmp_on' : 'lmp_go'))}<small>${esc(t('lmp_go_s', { a: LAMP_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'lamp', at: -1 }))}">${esc(t('lmp_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
