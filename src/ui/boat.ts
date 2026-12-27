// Hochwasser: Dächer im Wasser, das Rettungsboot fährt von Haus zu Haus (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795).

import { BOAT_N, BOAT_STAB, boatAt, boatWay } from '../sim/boat';
import type { BoatJob } from '../sim/types';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const BOAT_FILM = 40; // Platz in FILMS (main.ts)
/** from: Platz, von dem das Boot eben kommt; ok: Fahrt kam rechtzeitig; ask: Minuten je Fahrt anzeigen */
export interface BoatShot { what: 'town' | 'end'; x: Pick<BoatJob, 'start' | 'at' | 'left' | 'clock' | 'pos' | 'got' | 'gone'>; from?: number; ok?: boolean; ask?: boolean; n?: number }
const INK = '#0b1220', GOLD = '#ffd36b', IVORY = '#fdf8ea', SK = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'], HA = ['#3a2a22', '#15161c', '#b5622c', '#d9d5cc'], CO = ['#4a769c', '#b87038', '#735484', '#a84c3e', '#4a7a62'], ROOF = ['#b5483c', '#a8623a', '#7a4a6a', '#4a6a8a', '#8a5a34'];
export const boatSpot = (k: number): [number, number, number, number] => { const [x, y] = boatAt(k); return [x - 52, y - 52, 104, 88]; };
function head(c: Ctx, x: number, y: number, i: number, k: number, wave: number): void { c.save(); c.translate(x, y); c.scale(k, k); box(c, CO[i % 5], -9, 0, 18, 18, 5); if (wave) line(c, SK[i % 4], 4.5, 8, 4, 15, -7 - 5 * wave); oval(c, SK[i % 4], 0, -8, 8, 9); c.fillStyle = HA[(i * 3) % 4]; c.beginPath(); c.ellipse(0, -11, 8.5, 6.5, 0, Math.PI, 0); c.fill(); for (const d of [-3, 3]) oval(c, INK, d, -7, 1.3); c.strokeStyle = '#7a3a2a'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, -4.5, 3, 0.3, 2.8); c.stroke(); c.restore(); }
function cat(c: Ctx, x: number, y: number, t: number): void { oval(c, '#e09a3a', x, y - 5, 6, 6); oval(c, '#e09a3a', x, y - 13, 5); for (const d of [-1, 1]) { c.fillStyle = '#e09a3a'; c.beginPath(); c.moveTo(x + d * 5, y - 14); c.lineTo(x + d * 4.5, y - 21); c.lineTo(x + d, y - 17); c.fill(); oval(c, INK, x + d * 2, y - 13, 1); } line(c, '#e09a3a', 3, x + 5, y - 3, x + 12, y - 9 + 2 * Math.sin(t * 3)); }
const ripple = (c: Ctx, x: number, y: number, w: number, t: number): void => { for (let i = 0; i < 2; i++) { const q = (t * 0.4 + i * 0.5) % 1; c.strokeStyle = `rgba(255,255,255,${0.5 * (1 - q)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, w * (0.8 + 0.4 * q), 9 + 6 * q, 0, 0, 7); c.stroke(); } };
/** Dach mit Schornstein, Unterkante im Wasser bei y */
function house(c: Ctx, x: number, y: number, i: number, t: number, full: boolean): void {
  ripple(c, x, y + 4, 46, t + i); box(c, '#efe2c8', x - 34, y - 12, 68, 18, 1); box(c, '#5a86a8', x - 22, y - 8, 14, 12, 1); box(c, '#5a86a8', x + 8, y - 8, 14, 12, 1); box(c, '#8a4a3a', x + 17, y - 42, 10, 18, 1); c.fillStyle = ROOF[i % 5]; c.beginPath(); c.moveTo(x - 43, y - 10); c.lineTo(x - 24, y - 33); c.lineTo(x + 24, y - 33); c.lineTo(x + 43, y - 10); c.fill(); for (let k = 0; k < 3; k++) line(c, 'rgba(255,255,255,.18)', 2, x - 38 + k * 6, y - 15 - k * 7, x + 38 - k * 6, y - 15 - k * 7); c.fillStyle = 'rgba(70,130,150,.72)'; c.fillRect(x - 46, y + 1, 92, 8);
  if (full) { const up = 0.5 + 0.5 * Math.sin(t * 5 + i * 2); head(c, x - 14, y - 43, i, 0.95, up); head(c, x + 5, y - 41, i + 2, 0.75, 1 - up); if (i % 2) cat(c, x + 28, y - 24, t); }
}
function boat(c: Ctx, x: number, y: number, t: number, crew: number, dir: number, k = 1): void { c.save(); c.translate(x, y + 2 * Math.sin(t * 3)); c.scale(k, k); ripple(c, 0, 8, 44, t); for (let i = 0; i < Math.min(4, crew); i++) head(c, -20 + i * 13, -14, i + 1, 0.72, 0); c.scale(dir, 1); head(c, 27, -16, 6, 0.85, 0); box(c, '#ffd84a', 19, -30, 16, 5, 2); c.fillStyle = '#f0702a'; c.beginPath(); c.moveTo(-42, -8); c.lineTo(48, -10); c.quadraticCurveTo(44, 10, 28, 12); c.lineTo(-34, 12); c.quadraticCurveTo(-42, 8, -42, -8); c.fill(); box(c, IVORY, -42, -10, 88, 5, 2); box(c, '#2a2f3c', -50, -12, 9, 20, 2); c.restore(); }
function plate(c: Ctx, x: number, y: number, txt: string, f: string, ink: string, w: number): void { box(c, INK, x - w / 2 - 2, y - 13, w + 4, 26, 8); box(c, f, x - w / 2, y - 11, w, 22, 6); c.fillStyle = ink; c.font = '700 16px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, y + 1); }
export function drawBoat(c: Ctx, s: BoatShot, t: number, b: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; if (s.what === 'end') safe(c, s, t); else town(c, s, t, b); c.restore(); }
function town(c: Ctx, s: BoatShot, t: number, b: number): void {
  const x = s.x, g = c.createLinearGradient(0, 0, 0, 720); g.addColorStop(0, '#5d8f9c'); g.addColorStop(0.5, '#4a8294'); g.addColorStop(1, '#2f5f78'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 780);
  c.fillStyle = '#93a9b0'; c.fillRect(-60, -60, 1120, 122); for (let i = 0; i < 9; i++) { oval(c, '#6f868f', 30 + i * 122 + 8 * Math.sin(t * 0.3 + i), 6 + (i % 3) * 10, 84, 25); } for (let i = 0; i < 15; i++) { oval(c, '#4f7a5a', -20 + i * 76, 58, 38, 19); }
  c.fillStyle = '#5d8f9c'; c.fillRect(-60, 62, 1120, 20); for (let i = 0; i < 46; i++) { const u = (i * 197 + t * 9) % 1080 - 40, v = 86 + ((i * 71) % 560); line(c, 'rgba(255,255,255,.2)', 2.4, u, v, u + 20 + (i % 3) * 8, v); }
  for (let i = 0; i < 60; i++) { const q = (t * 1.5 + i * 0.137) % 1; line(c, 'rgba(230,240,250,.24)', 1.6, (i * 83) % 1040, -20 + 640 * q, ((i * 83) % 1040) - 6, 2 + 640 * q); }
  const [hx, hy] = boatAt(x.start); oval(c, '#6f9a5a', hx, hy + 4, 54, 20); oval(c, '#8ab56c', hx, hy, 48, 15); c.fillStyle = IVORY; c.beginPath(); c.moveTo(hx - 32, hy + 2); c.lineTo(hx - 6, hy - 36); c.lineTo(hx + 20, hy + 2); c.fill(); box(c, '#e2453a', hx - 9, hy - 19, 6, 16, 0); box(c, '#e2453a', hx - 14, hy - 14, 16, 6, 0); line(c, '#6b4630', 3, hx + 32, hy + 2, hx + 32, hy - 38); box(c, '#e2453a', hx + 32, hy - 38, 17, 11, 1);
  const from = s.from === undefined ? null : boatAt(s.from), to = boatAt(x.pos), q = from ? ease(b, 0, 1) : 1, bx = from ? from[0] + (to[0] - from[0]) * q : to[0], by = (from ? from[1] + (to[1] - from[1]) * q : to[1]) + 24, last = s.from === undefined ? -1 : x.at.indexOf(x.pos);
  if (from && q < 1) for (let i = 1; i < 5; i++) oval(c, `rgba(255,255,255,${0.5 - i * 0.1})`, bx - (to[0] - from[0]) * 0.05 * i, by + 8 - (to[1] - from[1]) * 0.05 * i, 9 + i * 3, 4 + i);
  x.at.map((k, i) => ({ k, i })).sort((a, d) => boatAt(a.k)[1] - boatAt(d.k)[1]).forEach(({ k, i }) => {
    const [ax, ay] = boatAt(k), arriving = i === last && q < 0.9, open = !x.got.includes(i) && !x.gone.includes(i); house(c, ax, ay, i, t, open || (arriving && !!s.ok));
    if (open) { const left = x.left[i] - x.clock, way = boatWay(x.pos, k), bad = way > left; plate(c, ax - (s.ask ? 23 : 0), ay + 20, t0(left), bad ? '#e2604a' : left - way <= 1 ? GOLD : IVORY, bad ? '#fff' : INK, 50); if (s.ask) plate(c, ax + 27, ay + 20, `${way}'`, '#f0702a', '#fff', 38); }
    else if (!arriving && x.got.includes(i)) { oval(c, '#3f9a5a', ax, ay - 22, 15); line(c, '#fff', 4, ax - 7, ay - 22, ax - 2, ay - 16); line(c, '#fff', 4, ax - 2, ay - 16, ax + 8, ay - 28); } else if (!arriving) { c.save(); c.translate(ax - 34, ay + 16); c.scale(0.62, 0.62); box(c, '#8a5a34', -30, -6, 60, 16, 7); head(c, -12, -14, i, 0.8, 0); head(c, 9, -13, i + 2, 0.7, 0); line(c, '#c98a4a', 4, 20, -14, 38, 12); c.restore(); }
  });
  boat(c, bx, by, t, x.got.length * 2 - (last >= 0 && s.ok && q < 0.9 ? 2 : 0), from && to[0] < from[0] && q < 1 ? -1 : 1);
}
const t0 = (v: number): string => `⏱ ${v}'`;
function safe(c: Ctx, s: BoatShot, t: number): void {
  const n = s.n ?? 0, g = c.createLinearGradient(0, 0, 0, 340); g.addColorStop(0, '#7cc0e6'); g.addColorStop(1, '#fbe7b8'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 420); glow(c, 'rgba(255,240,180,.9)', 740, 110, 150); oval(c, '#fff0b8', 740, 110, 36);
  ['#e2604a', '#f0a03a', '#f5dc6a', '#7fbf6a', '#5a9ad8', '#8d6ab8'].forEach((f, i) => { c.strokeStyle = f; c.globalAlpha = 0.65; c.lineWidth = 11; c.beginPath(); c.arc(450, 300, 270 - i * 11, Math.PI, 0); c.stroke(); }); c.globalAlpha = 1;
  c.fillStyle = '#5a98a8'; c.fillRect(-60, 250, 1120, 140); for (let i = 0; i < 4; i++) house(c, 190 + i * 200, 262 + (i % 2) * 12, i, t, false); boat(c, 500 + 24 * Math.sin(t * 0.5), 316, t, 4, 1, 1.1); c.fillStyle = '#7fae62'; c.beginPath(); c.moveTo(-60, 372); c.quadraticCurveTo(500, 322, 1060, 372); c.lineTo(1060, 760); c.lineTo(-60, 760); c.fill();
  for (let i = 0; i < 9; i++) { const x = 110 + i * 98, y = 420 + (i % 3) * 42 - (n > 1 ? 8 * Math.abs(Math.sin(t * 5 + i)) : 0); head(c, x, y, i, 2.2, 0.5 + 0.5 * Math.sin(t * 4 + i)); if (i % 3 !== 1) { oval(c, IVORY, x - 24, y + 22, 8, 7); for (let k = 0; k < 2; k++) oval(c, `rgba(255,255,255,${0.5 - 0.2 * k})`, x - 24 + 3 * Math.sin(t * 2 + k), y + 6 - k * 10, 4 + k * 2); } } c.save(); c.translate(560, 540); c.scale(2.2, 2.2); cat(c, 0, 0, t); c.restore();
}
export function boatCard(c: WinCtx): string {
  const { s, esc } = c, x = s.boat!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('dam', 'play:boat')}<b>${esc(t('bot_t'))}</b><p>${esc(t('bot_in'))}</p><div class="aims"><button data-a="film" data-v="${BOAT_FILM}">${c.icon('LifeBuoy')}<span>${esc(t(x.clock ? 'bot_on' : 'bot_go'))}<small>${esc(t('bot_go_s', { a: BOAT_STAB[3], n: BOAT_N }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'boat', at: -1 }))}">${esc(t('bot_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
