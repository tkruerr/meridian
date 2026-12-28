// Spürratte Rosalie: Wiese mit 6 mal 4 Feldern von schräg oben, darauf Zahlen, Fähnchen und die Ratte (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, unten ab 400 liegt am Rechner die Auswahl).

import { figure } from './folk';
import { RAT_CELLS, RAT_HITS, RAT_MINES, RAT_STAB, RAT_W, ratNum } from '../sim/rat';
import type { RatHunt } from '../sim/types';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const RAT_FILM = 26; // Platz in FILMS (main.ts)
/** from, at: Weg der Ratte; flags: Fähnchen des Spielers; tip: Feld, das leuchtet; end: n Sterne */
export interface RatShot { x: Pick<RatHunt, 'mines' | 'open' | 'hit' | 'site'>; what: 'look' | 'dig' | 'puff' | 'end'; at?: number; from?: number; flags?: readonly number[]; tip?: number; n?: number; was?: readonly number[] }
const CW = 66, CH = 66, X0 = 302, Y0 = 96, INK = '#0b1220', RED = '#e8583f', IVORY = '#f4ead2', TONES = ['', '#1f6fc0', '#2f8a3f', '#c8433a', '#6a3fa0', '#8a4a1a', '#1f7f86', '#15161c', '#5a5a64'];
/** Fläche eines Feldes im Bild, zum Antippen. */
export const ratSpot = (i: number): [number, number, number, number] => [X0 + (i % RAT_W) * CW, Y0 + Math.floor(i / RAT_W) * CH, CW, CH];
const mid = (i: number): [number, number] => { const [x, y, w, h] = ratSpot(i); return [x + w / 2, y + h / 2]; };

/** Wo Rosalie sucht: 0 Wiese für den Spielplatz, 1 Strand, 2 Bolzplatz im Dorf */
let where = 0;
/** Deckel (zwei Töne), Rand, Halme, Boden außen und innen */
const SOIL = [['#5f9a48', '#69a552', 'rgba(34,66,28,.55)', '#7fbf62', '#b98f5c', '#c9a06c'], ['#e2c27c', '#ecd08e', 'rgba(120,88,40,.5)', '#f8e6b8', '#b08a54', '#c6a068'], ['#7f9a44', '#8ba74e', 'rgba(60,66,24,.55)', '#b6c668', '#a8804e', '#bd955f']] as const;
function shore(c: Ctx, t: number): void { // Strand mit Meer, Segelboot, Muscheln und Strandkorb
  c.fillStyle = '#2f8fb4'; c.fillRect(-60, 40, 1120, 60); for (let i = 0; i < 16; i++) line(c, 'rgba(255,255,255,.6)', 2.4, -40 + i * 72 + 8 * Math.sin(t + i), 52 + (i % 3) * 9, -14 + i * 72 + 8 * Math.sin(t + i), 52 + (i % 3) * 9);
  const bx = 640 + 20 * Math.sin(t * 0.2), by = 56 + 2 * Math.sin(t * 1.6); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(bx, by - 46); c.lineTo(bx + 26, by - 6); c.lineTo(bx, by - 6); c.fill(); c.fillStyle = RED; c.beginPath(); c.moveTo(bx - 3, by - 38); c.lineTo(bx - 20, by - 6); c.lineTo(bx - 3, by - 6); c.fill(); c.fillStyle = '#7a4a2a'; c.beginPath(); c.moveTo(bx - 26, by - 3); c.lineTo(bx + 30, by - 3); c.lineTo(bx + 20, by + 8); c.lineTo(bx - 18, by + 8); c.fill();
  c.fillStyle = '#f2dca4'; c.beginPath(); c.moveTo(-60, 720); c.lineTo(-60, 90); for (let a = -60; a <= 1060; a += 20) c.lineTo(a, 88 + 5 * Math.sin(a * 0.02 + t * 0.8)); c.lineTo(1060, 720); c.fill(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5; c.beginPath(); for (let a = -60; a <= 1060; a += 20) c.lineTo(a, 87 + 5 * Math.sin(a * 0.02 + t * 0.8)); c.stroke();
  for (let i = 0; i < 46; i++) { const a = (i * 149) % 1100 - 40, d = 116 + ((i * 97) % 470); if (a > X0 - 34 && a < X0 + RAT_W * CW + 34 && d < Y0 + 4 * CH + 24) continue; if (i % 3) line(c, '#dcc084', 3, a - 9, d, a, d - 3, a + 9, d); else { c.fillStyle = i % 2 ? '#fff4e4' : '#f0b8a8'; c.beginPath(); c.arc(a, d, 7, Math.PI, 0); c.fill(); for (const q of [-3, 0, 3]) line(c, 'rgba(150,100,80,.5)', 1, a, d, a + q, d - 6); } }
}
function basket(c: Ctx, x: number, y: number, f: string): void { box(c, '#a8793f', x - 34, y - 70, 68, 70, 6); box(c, '#f4ead2', x - 28, y - 50, 56, 34, 4); for (let i = 0; i < 5; i++) box(c, i % 2 ? '#fff' : f, x - 40 + i * 16, y - 88, 16, 28, 3); box(c, '#8a5f2e', x - 34, y - 18, 68, 18, 3); }
function village(c: Ctx): void { // Dorf mit Kirche hinter dem Bolzplatz
  c.fillStyle = '#7f9a62'; c.fillRect(-60, 70, 1120, 60); for (const [x, w, h, f] of [[60, 74, 40, '#f0dcc0'], [150, 60, 34, '#e8c8a8'], [640, 66, 36, '#f0dcc0'], [722, 78, 42, '#dfe4e0'], [900, 70, 38, '#e8c8a8']] as const) { box(c, f, x, 88 - h, w, h + 4, 2); c.fillStyle = '#a84c3a'; c.beginPath(); c.moveTo(x - 7, 90 - h); c.lineTo(x + w / 2, 62 - h); c.lineTo(x + w + 7, 90 - h); c.fill(); for (const d of [0.2, 0.62]) box(c, '#4a6a86', x + w * d, 98 - h, 11, 13, 2); }
  box(c, '#f4ead2', 420, 34, 30, 58, 2); c.fillStyle = '#4a5a6e'; c.beginPath(); c.moveTo(414, 36); c.lineTo(435, -14); c.lineTo(456, 36); c.fill(); box(c, '#f4ead2', 450, 56, 64, 36, 2); c.fillStyle = '#a84c3a'; c.beginPath(); c.moveTo(446, 58); c.lineTo(470, 34); c.lineTo(520, 58); c.fill(); oval(c, '#fff', 435, 48, 8); line(c, INK, 1.8, 435, 43, 435, 48, 439, 50);
  c.fillStyle = '#93ab58'; c.fillRect(-60, 90, 1120, 620); for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(255,255,255,.07)'; if (i % 2) c.fillRect(-60, 90 + i * 60, 1120, 60); }
  for (let i = 0; i < 40; i++) { const a = (i * 149) % 1100 - 40, d = 110 + ((i * 97) % 470); if (a > X0 - 30 && a < X0 + RAT_W * CW + 30 && d < Y0 + 4 * CH + 20) continue; if (i % 3) for (const q of [-4, 0, 4]) line(c, '#7a9446', 2.4, a + q, d, a + q * 1.5, d - 9); else { oval(c, '#fbd84a', a, d, 4.4); line(c, '#7a9446', 2, a, d + 3, a, d + 10); } }
}
function goal(c: Ctx, x: number, y: number): void { for (let i = 0; i < 6; i++) { line(c, 'rgba(255,255,255,.55)', 1.4, x + i * 16, y, x + i * 16, y + 62); line(c, 'rgba(255,255,255,.55)', 1.4, x, y + i * 12, x + 82, y + i * 12); } line(c, '#fff', 7, x, y + 64, x, y, x + 82, y, x + 82, y + 64); }
function meadow(c: Ctx): void {
  c.fillStyle = '#5f9a5c'; c.beginPath(); c.moveTo(-60, 110); for (let a = -60; a <= 1060; a += 40) c.lineTo(a, 74 + 9 * Math.sin(a * 0.012 + 1)); c.lineTo(1060, 110); c.fill(); c.fillStyle = '#86b765'; c.fillRect(-60, 86, 1120, 620);
  for (let i = 0; i < 60; i++) { const a = (i * 149) % 1100 - 40, d = 104 + ((i * 97) % 480); if (a > X0 - 30 && a < X0 + RAT_W * CW + 30 && d < Y0 + 4 * CH + 20) continue; if (i % 4) { line(c, '#6c9c50', 2.4, a - 4, d, a - 6, d - 8); line(c, '#6c9c50', 2.4, a, d, a, d - 10); line(c, '#6c9c50', 2.4, a + 4, d, a + 6, d - 8); } else { oval(c, '#fff', a, d, 4); oval(c, '#ffd36b', a, d, 2); } }
}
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
function kid(c: Ctx, x: number, y: number, k: number, f: string, skin: string, hair: string, up: number): void { figure(c, x, y, 0.6 * k, { coat: f, skin, hair, up, i: hair.charCodeAt(1) % 3 }); }
export function drawRat(c: Ctx, s: RatShot, t: number, b: number): void {
  where = s.x.site ?? 0; const x = s.x, end = s.what === 'end', n = s.n ?? 0, won = end && n > 0, G = SOIL[where]; c.save(); c.lineCap = c.lineJoin = 'round';
  const g = c.createLinearGradient(0, -20, 0, 90); g.addColorStop(0, '#6fb6dc'); g.addColorStop(1, '#e6f3e2'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 160); for (const [a, d, k] of [[150, 40, 1], [470, 28, 0.8], [830, 44, 1.1]]) { const q = a + 12 * Math.sin(t * 0.15 + a); oval(c, 'rgba(255,255,255,.85)', q, d + 14, 44 * k, 11 * k); oval(c, 'rgba(255,255,255,.85)', q - 12, d + 4, 19 * k); oval(c, 'rgba(255,255,255,.85)', q + 14, d + 7, 14 * k); }
  if (where === 1) shore(c, t); else if (where === 2) village(c); else meadow(c);
  // Zaun mit Warnband rund um die Wiese
  const L = X0 - 16, R = X0 + RAT_W * CW + 16, T = Y0 - 12, B = Y0 + 4 * CH + 12; if (!won) for (const [ax, ay, bx, by] of [[L, T, R, T], [L, B, R, B], [L, T, L, B], [R, T, R, B]]) { line(c, '#fff', 6, ax, ay, bx, by); c.setLineDash([13, 13]); c.lineCap = 'butt'; line(c, RED, 6, ax, ay, bx, by); c.setLineDash([]); c.lineCap = 'round'; }
  if (!won) for (const [px, py] of [[L, T], [R, T], [L, B], [R, B], [500, T], [500, B]]) box(c, '#7a5230', px - 4, py - 18, 8, 28, 2);
  if (won) { playground(c, s, t, b); c.restore(); return; }
  const now = s.at === undefined ? 0 : ease(b, 0, s.what === 'look' ? 0 : 0.5);
  for (let i = 0; i < RAT_CELLS; i++) {
    const [cx, cy] = mid(i), hit = x.hit.includes(i), late = s.what === 'dig' && !s.was?.includes(i) && b < 0.5 || (s.what === 'puff' && i === s.at && b < 0.5), open = x.open.includes(i) && !late, mine = x.mines.includes(i);
    if (open || (hit && !late)) {
      box(c, G[4], cx - CW / 2 + 1.5, cy - CH / 2 + 1.5, CW - 3, CH - 3, 7); box(c, G[5], cx - CW / 2 + 5, cy - CH / 2 + 4, CW - 10, CH - 13, 6); for (const [a, d] of [[-20, 18], [14, -20], [22, 12]]) oval(c, 'rgba(90,60,30,.35)', cx + a, cy + d, 2.4, 1.6);
      if (hit) { oval(c, '#4a3626', cx, cy + 6, 24, 15); oval(c, '#2a1e16', cx, cy + 8, 17, 9); for (let q = 0; q < 2; q++) { const u = (t * 0.3 + q / 2) % 1; oval(c, `rgba(90,86,84,${0.35 * (1 - u)})`, cx + 5 * Math.sin(u * 6), cy - 34 * u, 5 + 9 * u); } }
      else { const v = ratNum(x.mines, i); const h = s.from === i && !end ? 11 : 0; if (v) { c.font = '700 34px Bitter, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 5; c.strokeStyle = 'rgba(255,246,226,.85)'; c.strokeText(String(v), cx, cy + 1 - h); c.fillStyle = TONES[v]; c.fillText(String(v), cx, cy + 1 - h); } else { line(c, '#5f8f45', 2.6, cx - 8, cy + 12, cx - 8, cy + 4); oval(c, i % 2 ? '#fff' : '#f0c0d0', cx - 8, cy + 2, 3.4); line(c, '#5f8f45', 2.4, cx + 10, cy - 4, cx + 8, cy - 11); line(c, '#5f8f45', 2.4, cx + 10, cy - 4, cx + 13, cy - 10); } }
    } else {
      box(c, G[2], cx - CW / 2 + 1.5, cy - CH / 2 + 3, CW - 3, CH - 3, 8); box(c, (i + Math.floor(i / RAT_W)) % 2 ? G[0] : G[1], cx - CW / 2 + 1.5, cy - CH / 2 + 1, CW - 3, CH - 7, 8);
      for (let q = 0; q < 5; q++) { const a = cx - 22 + ((i * 31 + q * 47) % 45), d = cy - 12 + ((i * 17 + q * 29) % 32), w = 2 * Math.sin(t * 1.4 + a); if (where === 1) { oval(c, q % 2 ? G[3] : '#cfae68', a, d - 4, 3, 1.8); continue; } line(c, G[3], 2.4, a - 3, d, a - 5 + w, d - 9); line(c, G[3], 2.4, a + 2, d, a + 3 + w, d - 11); }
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
const SKINS = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'], HAIRS = ['#3a2a22', '#15161c', '#b5622c', '#e0c070'];
function seaside(c: Ctx, t: number, u: number): void { // Badetag: Sonnenschirme, Sandburg, Wasserball
  c.save(); c.translate(0, (1 - u) * 30); c.globalAlpha = u; basket(c, 320, 300, '#3f78b0'); basket(c, 700, 292, RED);
  for (const [x, f] of [[430, RED], [612, '#3f9a8a']] as const) { line(c, '#8a5f2e', 5, x, 150, x, 286); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff' : f; c.beginPath(); c.moveTo(x, 138); c.lineTo(x - 66 + i * 22, 178); c.quadraticCurveTo(x - 55 + i * 22, 188, x - 44 + i * 22, 178); c.fill(); } }
  box(c, '#4a90c0', 392, 288, 76, 13, 5); kid(c, 430, 288, 0.95, '#f0c040', SKINS[0], HAIRS[0], 0.2);
  // Sandburg mit Fahne
  box(c, '#dcb468', 482, 262, 84, 42, 4); for (const x of [476, 512, 548]) { box(c, '#e6c27a', x, 238 - (x === 512 ? 22 : 0), 26, 66 + (x === 512 ? 22 : 0), 3); for (const d of [0, 10, 20]) box(c, '#e6c27a', x + d - 1, 231 - (x === 512 ? 22 : 0), 7, 9, 1); } c.fillStyle = '#8a6430'; c.beginPath(); c.arc(525, 304, 11, Math.PI, 0); c.fill(); line(c, '#7a5230', 3, 525, 210, 525, 178); c.fillStyle = '#e2604a'; c.beginPath(); c.moveTo(526, 178); c.lineTo(550 + 3 * Math.sin(t * 4), 186); c.lineTo(526, 194); c.fill();
  const q = (t * 0.55) % 1, X = 600 + 90 * (q < 0.5 ? q * 2 : 2 - q * 2), Y = 330 - 90 * Math.sin(Math.PI * ((q * 2) % 1)); kid(c, 588, 356, 1.1, '#5aa7e0', SKINS[1], HAIRS[1], 0.9); kid(c, 712, 356, 1.1, '#f08a3a', SKINS[2], HAIRS[2], 0.9); c.save(); c.translate(X, Y - 34); c.rotate(t * 4); for (let i = 0; i < 6; i++) { c.fillStyle = [RED, '#fff', '#3f78b0'][i % 3]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 14, i * 1.0472, (i + 1) * 1.0472); c.fill(); } c.restore();
  kid(c, 400, 366, 1.1, '#5fae5c', SKINS[3], HAIRS[3], 1); c.restore();
}
function pitch(c: Ctx, t: number, u: number): void { // Anstoß: zwei Tore, Kinder und ein Ball
  c.save(); c.translate(0, (1 - u) * 30); c.globalAlpha = u; oval(c, '#7fae50', 500, 280, 300, 104); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5; c.strokeRect(280, 190, 440, 176); line(c, 'rgba(255,255,255,.85)', 5, 500, 190, 500, 366); c.beginPath(); c.ellipse(500, 278, 52, 36, 0, 0, 7); c.stroke(); goal(c, 284, 140); goal(c, 634, 140);
  for (const [i, x, y] of [[0, 326, 222], [1, 676, 222], [2, 428, 262], [3, 574, 262], [1, 390, 338], [0, 620, 338]] as const) kid(c, x + 7 * Math.sin(t * 2 + x), y - 6 * Math.abs(Math.sin(t * 5 + x)), 1.05, x < 500 ? '#e2604a' : '#3f78b0', SKINS[i], HAIRS[(i + 1) % 4], x === 676 ? 1 : 0.35);
  const q = (t * 0.4) % 1, X = 430 + 240 * q, Y = 256 - 74 * Math.sin(Math.PI * q); oval(c, 'rgba(20,40,16,.3)', X, 268 - 40 * q, 9, 3); c.save(); c.translate(X, Y - 20 * q); c.rotate(t * 7); oval(c, '#fff', 0, 0, 11); oval(c, INK, 0, 0, 3.6); for (let i = 0; i < 5; i++) oval(c, INK, 8.4 * Math.cos(i * 1.257), 8.4 * Math.sin(i * 1.257), 2); c.restore(); c.restore();
}
function swings(c: Ctx, t: number, u: number): void {
  const SK = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'], HA = ['#3a2a22', '#15161c', '#b5622c', '#e0c070']; oval(c, '#e6cf98', 500, 300, 250, 92); oval(c, '#efdcae', 500, 294, 226, 78);
  c.save(); c.translate(0, (1 - u) * 30); c.globalAlpha = u;
  for (const d of [-1, 1]) line(c, '#c8433a', 8, 330 + d * 58, 306, 330 + d * 44, 160); line(c, '#c8433a', 9, 284, 160, 376, 160); [306, 354].forEach((px, i) => { const a = 0.42 * Math.sin(t * 2.4 + i * 0.35), X = px + Math.sin(a) * 104, Y = 160 + Math.cos(a) * 104; line(c, '#5a4632', 2.6, px, 162, X, Y); box(c, '#3f78b0', X - 13, Y, 26, 6, 2); kid(c, X, Y + 13, 0.95, i ? '#f0c040' : '#5fae5c', SK[i], HA[i], 0.6); });
  box(c, '#7a5230', 598, 178, 9, 136, 2); box(c, '#7a5230', 650, 178, 9, 136, 2); for (let i = 0; i < 5; i++) line(c, '#a97a4c', 6, 603, 204 + i * 22, 654, 204 + i * 22); box(c, '#3f78b0', 590, 172, 78, 11, 3); c.fillStyle = '#c8433a'; c.beginPath(); c.moveTo(588, 124); c.lineTo(629, 92); c.lineTo(670, 124); c.fill(); line(c, '#7a5230', 5, 596, 124, 596, 174); line(c, '#7a5230', 5, 662, 124, 662, 174); c.strokeStyle = '#f0c040'; c.lineWidth = 24; c.beginPath(); c.moveTo(596, 184); c.quadraticCurveTo(556, 266, 486, 300); c.stroke(); c.strokeStyle = '#ffe08a'; c.lineWidth = 12; c.stroke();
  { const q = (t * 0.45) % 1, e = q * q, X = (1 - e) ** 2 * 596 + 2 * (1 - e) * e * 556 + e * e * 486, Y = (1 - e) ** 2 * 184 + 2 * (1 - e) * e * 266 + e * e * 300; kid(c, X, Y + 4, 0.95, '#e2604a', SK[2], HA[2], 1); } kid(c, 629, 174, 0.9, '#8d5aa8', SK[3], HA[3], 0.9);
  for (const [i, px] of [[0, 424], [1, 722], [2, 556]] as const) kid(c, px, 356 + (i === 2 ? 14 : 0) - 9 * Math.abs(Math.sin(t * 5 + i)), 1.1, ['#5aa7e0', '#f08a3a', '#5fae5c'][i], SK[(i + 1) % 4], HA[(i + 2) % 4], 1); c.restore();
}
function playground(c: Ctx, s: RatShot, t: number, b: number): void { // Aus dem Minenfeld ist ein Platz für alle geworden
  const u = ease(b, 0, 0.7); if (where === 1) seaside(c, t, u); else if (where === 2) pitch(c, t, u); else swings(c, t, u);
  keeper(c, 243, 388, t, true); rat(c, 486, 380, 1.25, t, 0, 1, true); c.strokeStyle = '#ffd36b'; c.lineWidth = 3; line(c, '#3f78b0', 3, 482, 366, 488, 382); oval(c, '#ffd36b', 488, 384, 6);
  for (let i = 0; i < 12 * (s.n ?? 0); i++) { const q = (t * 0.28 + i / 12) % 1; c.save(); c.globalAlpha = Math.min(1, 3 * (1 - q)); c.translate(215 + ((i * 97) % 570) + 12 * Math.sin(t * 3 + i), 50 + 380 * q); c.rotate(t * 3 + i); box(c, ['#ffd36b', '#7fe08a', '#e2604a', '#5aa7e0'][i % 4], -5, -3, 10, 6, 1); c.restore(); }
}
export function ratCard(c: WinCtx): string {
  const { s, esc } = c, x = s.rat!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('sniffer', 'play:rat')}<b>${esc(t('rat_t'))}</b><p>${esc(t('rat_in' + (x.site || '')))}</p><div class="aims"><button data-a="film" data-v="${RAT_FILM}">${c.icon('Footprints')}<span>${esc(t(x.n ? 'rat_on' : 'rat_go'))}<small>${esc(t('rat_go_s', { a: RAT_STAB[3] }))}</small></span></button></div>${x.n ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'rat', at: -1 }))}">${esc(t('rat_no'))}</button>`}<small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
