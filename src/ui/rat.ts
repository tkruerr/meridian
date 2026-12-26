// Spürratte Rosalie: Wiese mit 6 mal 4 Feldern von schräg oben, darauf Zahlen, Fähnchen und die Ratte (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, unten ab 400 liegt am Rechner die Auswahl).

import { RAT_CELLS, RAT_HITS, RAT_MINES, RAT_STAB, RAT_W, ratNum } from '../sim/rat';
import type { RatHunt } from '../sim/types';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const RAT_FILM = 26; // Platz in FILMS (main.ts)
/** from, at: Weg der Ratte; flags: Fähnchen des Spielers; tip: Feld, das leuchtet; end: n Sterne */
export interface RatShot { x: Pick<RatHunt, 'mines' | 'open' | 'hit'>; what: 'look' | 'dig' | 'puff' | 'end'; at?: number; from?: number; flags?: readonly number[]; tip?: number; n?: number; was?: readonly number[] }
const CW = 66, CH = 66, X0 = 302, Y0 = 96, INK = '#0b1220', RED = '#e8583f', IVORY = '#f4ead2', TONES = ['', '#1f6fc0', '#2f8a3f', '#c8433a', '#6a3fa0', '#8a4a1a', '#1f7f86', '#15161c', '#5a5a64'];
/** Fläche eines Feldes im Bild, zum Antippen. */
export const ratSpot = (i: number): [number, number, number, number] => [X0 + (i % RAT_W) * CW, Y0 + Math.floor(i / RAT_W) * CH, CW, CH];
const mid = (i: number): [number, number] => { const [x, y, w, h] = ratSpot(i); return [x + w / 2, y + h / 2]; };

function rat(c: Ctx, x: number, y: number, k: number, t: number, run: number, dir: number, glad: boolean): void {
  c.save(); c.translate(x, y - (run ? 3 * Math.abs(Math.sin(t * 16)) : glad ? 9 * Math.abs(Math.sin(t * 6)) : 0)); c.scale(k * dir, k);
  c.strokeStyle = '#d99a94'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(-20, 2); c.quadraticCurveTo(-36, 8 + 4 * Math.sin(t * 5), -46, -6 + 5 * Math.sin(t * 5 + 1)); c.stroke();
  for (const [a, p] of [[-12, 0], [-4, 2], [8, 1], [15, 3]] as const) line(c, '#d99a94', 4, a, 6, a + (run ? 5 * Math.sin(t * 18 + p) : 0), 13);
  oval(c, '#8a6a52', 0, -2, 23, 13); oval(c, '#a98a6e', 2, 4, 17, 6); box(c, RED, -5, -15, 8, 22, 3); oval(c, '#ffd36b', -1, -15, 3); // Geschirr
  oval(c, '#8a6a52', 23, -6, 13, 10, 0.25); oval(c, '#d9a89c', 15, -17, 8, 9); oval(c, '#f0c4b8', 15, -16, 5, 6); oval(c, INK, 27, -9, 2.4); oval(c, '#fff', 28, -10, 0.9); oval(c, '#e88aa0', 36 + (run ? 0 : 1.4 * Math.sin(t * 22)), -3, 3.2); for (const d of [-3, 1, 5]) line(c, 'rgba(40,24,16,.6)', 1.1, 31, -2, 41, -4 + d);
  c.restore();
}
function flag(c: Ctx, x: number, y: number, t: number, f = RED): void { oval(c, 'rgba(20,40,16,.35)', x, y + 17, 11, 4); line(c, IVORY, 3.6, x, y + 16, x, y - 20); c.fillStyle = f; c.beginPath(); c.moveTo(x + 1, y - 21); c.quadraticCurveTo(x + 12, y - 22 + 3 * Math.sin(t * 4 + x), x + 23, y - 12); c.lineTo(x + 1, y - 3); c.fill(); }
function keeper(c: Ctx, x: number, y: number, t: number, glad: boolean): void { // Betreuer mit Banane
  c.save(); c.translate(x, y); box(c, '#4a5a3a', -15, -42, 12, 42, 3); box(c, '#4a5a3a', 3, -42, 12, 42, 3); oval(c, INK, -10, 1, 11, 5); oval(c, INK, 10, 1, 11, 5); box(c, '#c9a868', -21, -92, 42, 56, 10); box(c, '#f08a3a', -21, -90, 11, 50, 4); box(c, '#f08a3a', 10, -90, 11, 50, 4); box(c, '#ffe9a8', -21, -66, 11, 5, 0); box(c, '#ffe9a8', 10, -66, 11, 5, 0);
  oval(c, '#8a5a3c', 0, -110, 17, 19); c.fillStyle = '#c9a868'; c.beginPath(); c.arc(0, -115, 18, Math.PI, 0); c.fill(); oval(c, '#c9a868', 0, -115, 27, 5); for (const d of [-6, 6]) { oval(c, '#fff', d, -108, 4, t % 3.3 < 0.12 ? 0.6 : 4.4); oval(c, INK, d + 1.6, -107, 2.2); } c.strokeStyle = '#4a2a1c'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, -102, 6, 0.3, 2.84); c.stroke();
  const u = glad ? -138 + 6 * Math.sin(t * 7) : -70; line(c, '#c9a868', 10, 19, -84, 32, -70, 38, u); oval(c, '#8a5a3c', 38, u, 6.5); line(c, '#c9a868', 10, -19, -84, -30, glad ? -110 : -58, glad ? -36 : -24, glad ? -140 : -46); oval(c, '#8a5a3c', glad ? -36 : -24, glad ? -140 : -46, 6.5); c.strokeStyle = '#ffd84a'; c.lineWidth = 8; c.beginPath(); c.arc(38, u - 18, 15, 0.5, 2.4); c.stroke(); c.restore();
}
function kid(c: Ctx, x: number, y: number, k: number, f: string, skin: string, hair: string, up: number): void { c.save(); c.translate(x, y); c.scale(k, k); line(c, '#33466b', 5, -4, -14, -5, 0); line(c, '#33466b', 5, 4, -14, 5, 0); box(c, f, -9, -34, 18, 22, 6); line(c, skin, 4, -8, -30, -17, -30 - 14 * up); line(c, skin, 4, 8, -30, 17, -30 - 14 * up); oval(c, skin, 0, -43, 9, 10); c.fillStyle = hair; c.beginPath(); c.arc(0, -45, 10, Math.PI, 0); c.fill(); for (const d of [-3.4, 3.4]) oval(c, INK, d, -42, 1.4); c.strokeStyle = '#7a3a2a'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, -40, 3.6, 0.3, 2.84); c.stroke(); c.restore(); }
export function drawRat(c: Ctx, s: RatShot, t: number, b: number): void {
  const x = s.x, end = s.what === 'end', n = s.n ?? 0, won = end && n > 0; c.save(); c.lineCap = c.lineJoin = 'round';
  const g = c.createLinearGradient(0, -20, 0, 90); g.addColorStop(0, '#6fb6dc'); g.addColorStop(1, '#e6f3e2'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 160); for (const [a, d, k] of [[150, 40, 1], [470, 28, 0.8], [830, 44, 1.1]]) { const q = a + 12 * Math.sin(t * 0.15 + a); oval(c, 'rgba(255,255,255,.85)', q, d + 14, 44 * k, 11 * k); oval(c, 'rgba(255,255,255,.85)', q - 12, d + 4, 19 * k); oval(c, 'rgba(255,255,255,.85)', q + 14, d + 7, 14 * k); }
  c.fillStyle = '#5f9a5c'; c.beginPath(); c.moveTo(-60, 110); for (let a = -60; a <= 1060; a += 40) c.lineTo(a, 74 + 9 * Math.sin(a * 0.012 + 1)); c.lineTo(1060, 110); c.fill(); c.fillStyle = '#86b765'; c.fillRect(-60, 86, 1120, 620);
  for (let i = 0; i < 60; i++) { const a = (i * 149) % 1100 - 40, d = 104 + ((i * 97) % 480); if (a > X0 - 30 && a < X0 + RAT_W * CW + 30 && d < Y0 + 4 * CH + 20) continue; if (i % 4) { line(c, '#6c9c50', 2.4, a - 4, d, a - 6, d - 8); line(c, '#6c9c50', 2.4, a, d, a, d - 10); line(c, '#6c9c50', 2.4, a + 4, d, a + 6, d - 8); } else { oval(c, '#fff', a, d, 4); oval(c, '#ffd36b', a, d, 2); } }
  // Zaun mit Warnband rund um die Wiese
  const L = X0 - 16, R = X0 + RAT_W * CW + 16, T = Y0 - 12, B = Y0 + 4 * CH + 12; if (!won) for (const [ax, ay, bx, by] of [[L, T, R, T], [L, B, R, B], [L, T, L, B], [R, T, R, B]]) { line(c, '#fff', 6, ax, ay, bx, by); c.setLineDash([13, 13]); c.lineCap = 'butt'; line(c, RED, 6, ax, ay, bx, by); c.setLineDash([]); c.lineCap = 'round'; }
  if (!won) for (const [px, py] of [[L, T], [R, T], [L, B], [R, B], [500, T], [500, B]]) box(c, '#7a5230', px - 4, py - 18, 8, 28, 2);
  if (won) { playground(c, s, t, b); c.restore(); return; }
  const now = s.at === undefined ? 0 : ease(b, 0, s.what === 'look' ? 0 : 0.5);
  for (let i = 0; i < RAT_CELLS; i++) {
    const [cx, cy] = mid(i), hit = x.hit.includes(i), late = s.what === 'dig' && !s.was?.includes(i) && b < 0.5 || (s.what === 'puff' && i === s.at && b < 0.5), open = x.open.includes(i) && !late, mine = x.mines.includes(i);
    if (open || (hit && !late)) {
      box(c, '#b98f5c', cx - CW / 2 + 1.5, cy - CH / 2 + 1.5, CW - 3, CH - 3, 7); box(c, '#c9a06c', cx - CW / 2 + 5, cy - CH / 2 + 4, CW - 10, CH - 13, 6); for (const [a, d] of [[-20, 18], [14, -20], [22, 12]]) oval(c, 'rgba(90,60,30,.35)', cx + a, cy + d, 2.4, 1.6);
      if (hit) { oval(c, '#4a3626', cx, cy + 6, 24, 15); oval(c, '#2a1e16', cx, cy + 8, 17, 9); for (let q = 0; q < 2; q++) { const u = (t * 0.3 + q / 2) % 1; oval(c, `rgba(90,86,84,${0.35 * (1 - u)})`, cx + 5 * Math.sin(u * 6), cy - 34 * u, 5 + 9 * u); } }
      else { const v = ratNum(x.mines, i); const h = s.from === i && !end ? 11 : 0; if (v) { c.font = '700 34px Bitter, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 5; c.strokeStyle = 'rgba(255,246,226,.85)'; c.strokeText(String(v), cx, cy + 1 - h); c.fillStyle = TONES[v]; c.fillText(String(v), cx, cy + 1 - h); } else { line(c, '#5f8f45', 2.6, cx - 8, cy + 12, cx - 8, cy + 4); oval(c, i % 2 ? '#fff' : '#f0c0d0', cx - 8, cy + 2, 3.4); line(c, '#5f8f45', 2.4, cx + 10, cy - 4, cx + 8, cy - 11); line(c, '#5f8f45', 2.4, cx + 10, cy - 4, cx + 13, cy - 10); } }
    } else {
      box(c, 'rgba(34,66,28,.55)', cx - CW / 2 + 1.5, cy - CH / 2 + 3, CW - 3, CH - 3, 8); box(c, (i + Math.floor(i / RAT_W)) % 2 ? '#5f9a48' : '#69a552', cx - CW / 2 + 1.5, cy - CH / 2 + 1, CW - 3, CH - 7, 8);
      for (let q = 0; q < 5; q++) { const a = cx - 22 + ((i * 31 + q * 47) % 45), d = cy - 12 + ((i * 17 + q * 29) % 32), w = 2 * Math.sin(t * 1.4 + a); line(c, '#7fbf62', 2.4, a - 3, d, a - 5 + w, d - 9); line(c, '#7fbf62', 2.4, a + 2, d, a + 3 + w, d - 11); }
      if (s.tip === i) { glow(c, `rgba(255,240,170,${0.6 + 0.3 * Math.sin(t * 5)})`, cx, cy, 52); c.strokeStyle = '#fff3b8'; c.lineWidth = 4; c.beginPath(); c.roundRect(cx - CW / 2 + 5, cy - CH / 2 + 4, CW - 10, CH - 13, 7); c.stroke(); }
      if (end && mine) { oval(c, '#3a4046', cx, cy + 3, 19, 13); oval(c, '#565e66', cx, cy - 1, 19, 12); oval(c, RED, cx, cy - 3, 5, 3.4); } else if (s.flags?.includes(i)) flag(c, cx - 5, cy, t);
    }
  }
  // Ratte: läuft zum gewählten Feld; bei einer Mine springt sie weg, es pufft nur Erde hoch
  if (!end) {
    const from = s.from ?? -1, [fx, fy] = from < 0 ? [X0 - 58, Y0 + 44] : mid(from), to = s.at ?? from, [gx, gy] = to < 0 ? [fx, fy] : mid(to), away = s.what === 'puff' ? ease(b, 0.55, 0.95) : 0, run = s.at !== undefined && b < 0.5, dir = gx < fx && s.what !== 'look' ? -1 : 1;
    const px = fx + (gx - fx) * now, py = fy + (gy - fy) * now - Math.sin(Math.PI * away) * 60, sit = to < 0 ? 0 : 1; rat(c, px + (fx - gx) * away, py + (fy - gy) * away + 21 * sit * (1 - away), sit && !run && s.what !== 'puff' ? 0.62 : 0.8, t, run ? 1 : 0, dir, false);
    if (s.what === 'puff' && b > 0.5) { const u = ease(b, 0.5, 1.5); if (b < 0.75) glow(c, 'rgba(255,220,150,.9)', gx, gy, 80); for (let q = 0; q < 16; q++) { const a = (q / 16) * Math.PI * 2, r = 74 * u * (0.6 + (q % 3) * 0.2); oval(c, `rgba(${q % 2 ? '110,82,56' : '150,120,90'},${1 - u})`, gx + Math.cos(a) * r, gy + Math.sin(a) * r * 0.7 - 46 * u, 7 + 13 * u); } }
  }
  keeper(c, 243, 388, t, false);
  // Rechts: so viele Minen fehlen noch, darunter die Bananen für übrige Fehler
  for (let i = 0; i < RAT_MINES; i++) { const y = 112 + i * 27, got = i < x.hit.length + (s.flags?.length ?? 0); oval(c, INK, 758, y, 13, 11); oval(c, got ? '#7a828a' : '#565e66', 758, y - 1, 10.5, 8); oval(c, got ? '#7fe08a' : RED, 758, y - 3, 3.6, 2.6); }
  for (let i = 0; i < RAT_HITS; i++) { const y = 268 + i * 27, on = i < RAT_HITS - x.hit.length; c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.arc(758, y - 8, 14, 0.5, 2.6); c.stroke(); c.strokeStyle = on ? '#ffd84a' : '#4a5a48'; c.lineWidth = 7; c.stroke(); }
  c.restore();
}
function playground(c: Ctx, s: RatShot, t: number, b: number): void { // Aus der Wiese ist ein Spielplatz geworden
  const u = ease(b, 0, 0.7), SK = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'], HA = ['#3a2a22', '#15161c', '#b5622c', '#e0c070']; oval(c, '#e6cf98', 500, 300, 250, 92); oval(c, '#efdcae', 500, 294, 226, 78);
  c.save(); c.translate(0, (1 - u) * 30); c.globalAlpha = u;
  for (const d of [-1, 1]) line(c, '#c8433a', 8, 330 + d * 58, 306, 330 + d * 44, 160); line(c, '#c8433a', 9, 284, 160, 376, 160); [306, 354].forEach((px, i) => { const a = 0.42 * Math.sin(t * 2.4 + i * 0.35), X = px + Math.sin(a) * 104, Y = 160 + Math.cos(a) * 104; line(c, '#5a4632', 2.6, px, 162, X, Y); box(c, '#3f78b0', X - 13, Y, 26, 6, 2); kid(c, X, Y + 13, 0.95, i ? '#f0c040' : '#5fae5c', SK[i], HA[i], 0.6); });
  box(c, '#7a5230', 598, 178, 9, 136, 2); box(c, '#7a5230', 650, 178, 9, 136, 2); for (let i = 0; i < 5; i++) line(c, '#a97a4c', 6, 603, 204 + i * 22, 654, 204 + i * 22); box(c, '#3f78b0', 590, 172, 78, 11, 3); c.fillStyle = '#c8433a'; c.beginPath(); c.moveTo(588, 124); c.lineTo(629, 92); c.lineTo(670, 124); c.fill(); line(c, '#7a5230', 5, 596, 124, 596, 174); line(c, '#7a5230', 5, 662, 124, 662, 174); c.strokeStyle = '#f0c040'; c.lineWidth = 24; c.beginPath(); c.moveTo(596, 184); c.quadraticCurveTo(556, 266, 486, 300); c.stroke(); c.strokeStyle = '#ffe08a'; c.lineWidth = 12; c.stroke();
  { const q = (t * 0.45) % 1, e = q * q, X = (1 - e) ** 2 * 596 + 2 * (1 - e) * e * 556 + e * e * 486, Y = (1 - e) ** 2 * 184 + 2 * (1 - e) * e * 266 + e * e * 300; kid(c, X, Y + 4, 0.95, '#e2604a', SK[2], HA[2], 1); } kid(c, 629, 174, 0.9, '#8d5aa8', SK[3], HA[3], 0.9);
  for (const [i, px] of [[0, 424], [1, 722], [2, 556]] as const) kid(c, px, 356 + (i === 2 ? 14 : 0) - 9 * Math.abs(Math.sin(t * 5 + i)), 1.1, ['#5aa7e0', '#f08a3a', '#5fae5c'][i], SK[(i + 1) % 4], HA[(i + 2) % 4], 1); c.restore();
  keeper(c, 243, 388, t, true); rat(c, 486, 380, 1.25, t, 0, 1, true); c.strokeStyle = '#ffd36b'; c.lineWidth = 3; line(c, '#3f78b0', 3, 482, 366, 488, 382); oval(c, '#ffd36b', 488, 384, 6);
  for (let i = 0; i < 12 * (s.n ?? 0); i++) { const q = (t * 0.28 + i / 12) % 1; c.save(); c.globalAlpha = Math.min(1, 3 * (1 - q)); c.translate(215 + ((i * 97) % 570) + 12 * Math.sin(t * 3 + i), 50 + 380 * q); c.rotate(t * 3 + i); box(c, ['#ffd36b', '#7fe08a', '#e2604a', '#5aa7e0'][i % 4], -5, -3, 10, 6, 1); c.restore(); }
}
export function ratCard(c: WinCtx): string {
  const { s, esc } = c, x = s.rat!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('festival')}<b>${esc(t('rat_t'))}</b><p>${esc(t('rat_in'))}</p><div class="aims"><button data-a="film" data-v="${RAT_FILM}">${c.icon('Footprints')}<span>${esc(t(x.n ? 'rat_on' : 'rat_go'))}<small>${esc(t('rat_go_s', { a: RAT_STAB[3] }))}</small></span></button></div>${x.n ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'rat', at: -1 }))}">${esc(t('rat_no'))}</button>`}<small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
