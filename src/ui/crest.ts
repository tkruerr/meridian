// Bündnisflagge: Entwürfe in der Nähstube, danach weht sie am Mast (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, unten ab 340 liegt am Rechner die Auswahl).

import { CREST_REL } from '../sim/crest';
import type { GameState } from '../sim/types';
import { make, topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
type RGB = readonly number[];
type Team = { color: RGB; tag: string };
export const CREST_FILM = 33; // Platz in FILMS (main.ts)
/** pick: bisher gewählt; what plan: sechs Entwürfe zur Wahl, cloth: großes Tuch auf dem Tisch, end: am Mast */
export interface CrestShot { own: Team; foe: Team; pick: readonly number[]; what: 'plan' | 'cloth' | 'end'; motto?: string; n?: number }
const INK = '#0b1220', GOLD = '#ffd36b', IVORY = '#fdf8ea', W = 300, H = 200;
const css = (k: RGB): string => `rgb(${k[0]},${k[1]},${k[2]})`;
/** Zu ähnliche Landesfarben auseinanderziehen, sonst ist vom Muster nichts zu sehen. */
export const crestInk = (a: RGB, b: RGB): [string, string] => { const near = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 110, dark = b[0] + b[1] + b[2] < 380; return [css(a), css(near ? b.map((v) => Math.round(dark ? v + (255 - v) * 0.55 : v * 0.5)) : b)]; };
const star = (c: Ctx, f: string, x: number, y: number, r: number): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.42 : r, a = -1.571 + i * 0.628; c.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } c.fill(); };
/** Muster 0 bis 5 auf 300 mal 200 */
function pattern(c: Ctx, i: number, a: string, b: string): void {
  box(c, a, 0, 0, W, H, 0); c.fillStyle = b;
  if (i === 0) c.fillRect(W / 2, 0, W / 2, H);
  else if (i === 1) for (let k = 0; k < 3; k++) c.fillRect(0, (2 * k + 1) * (H / 7), W, H / 7);
  else if (i === 2) { c.fillStyle = IVORY; c.fillRect(W / 2 - 34, 0, 68, H); c.fillRect(0, H / 2 - 34, W, 68); c.fillStyle = b; c.fillRect(W / 2 - 22, 0, 44, H); c.fillRect(0, H / 2 - 22, W, 44); }
  else if (i === 3) { oval(c, IVORY, W / 2, H / 2, 88); oval(c, b, W / 2, H / 2, 76); }
  else if (i === 4) { c.beginPath(); c.moveTo(0, 0); c.lineTo(190, H / 2); c.lineTo(0, H); c.fill(); }
  else { c.beginPath(); c.moveTo(0, H); c.lineTo(W, 0); c.lineTo(W, H); c.fill(); c.save(); c.translate(W / 2, H / 2); c.rotate(-Math.atan2(H, W)); box(c, IVORY, -220, -8, 440, 16, 0); c.restore(); }
}
/** Zeichen 0 bis 5: Stern, Sonne, Taube, Baum, Anker, Ziege; Mitte x, y, Radius etwa r */
function sign(c: Ctx, i: number, x: number, y: number, r: number): void {
  c.save(); c.translate(x, y); c.scale(r / 50, r / 50); c.lineCap = c.lineJoin = 'round'; oval(c, INK, 0, 0, 56); oval(c, IVORY, 0, 0, 52);
  if (i === 0) star(c, '#e0a21f', 0, 3, 43);
  else if (i === 1) { for (let k = 0; k < 12; k++) { const a = k * 0.5236; line(c, '#f08a2a', 6, 27 * Math.cos(a), 27 * Math.sin(a), 42 * Math.cos(a), 42 * Math.sin(a)); } oval(c, '#ffc93a', 0, 0, 23); oval(c, INK, -8, -3, 2.6); oval(c, INK, 8, -3, 2.6); c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.arc(0, 2, 9, 0.3, 2.84); c.stroke(); }
  else if (i === 2) { c.fillStyle = '#6fa8dc'; c.beginPath(); c.moveTo(-40, 10); c.quadraticCurveTo(-18, -4, -4, 2); c.quadraticCurveTo(-14, -34, 8, -42); c.quadraticCurveTo(14, -18, 18, -8); c.quadraticCurveTo(28, -20, 38, -12); c.lineTo(46, -7); c.lineTo(37, -4); c.quadraticCurveTo(30, 22, 4, 24); c.quadraticCurveTo(-16, 26, -40, 10); c.fill(); oval(c, INK, 33, -9, 2.2); line(c, '#4a9a50', 3.4, 42, -5, 36, 16); for (const [a, d] of [[45, 4], [33, 6], [42, 14]]) oval(c, '#4a9a50', a, d, 5, 3); }
  else if (i === 3) { box(c, '#8a5a34', -6, 8, 12, 34, 3); for (const [a, d, q] of [[0, -20, 24], [-19, -4, 18], [19, -4, 18], [0, 0, 20]]) oval(c, '#3f9150', a, d, q); for (const [a, d] of [[-14, -10], [8, -24], [18, 0], [-4, 4]]) oval(c, '#e8583f', a, d, 4); }
  else if (i === 4) { c.strokeStyle = '#2f5f93'; c.lineWidth = 7; c.beginPath(); c.arc(0, -30, 7.5, 0, 7); c.stroke(); line(c, '#2f5f93', 8, 0, -22, 0, 36); line(c, '#2f5f93', 7, -18, -10, 18, -10); c.beginPath(); c.arc(0, 6, 31, 0.15, Math.PI - 0.15); c.stroke(); for (const d of [-1, 1]) line(c, '#2f5f93', 6, d * 40, 18, d * 31, 8, d * 21, 18); }
  else { for (const d of [-1, 1]) { c.strokeStyle = '#a58c62'; c.lineWidth = 7; c.beginPath(); c.moveTo(d * 8, -18); c.quadraticCurveTo(d * 13, -40, d * 26, -40); c.stroke(); oval(c, '#cfc6b4', d * 27, -8, 13, 5.5, d * 0.35); } c.fillStyle = '#e9e1cf'; c.beginPath(); c.moveTo(-20, -14); c.quadraticCurveTo(0, -36, 20, -14); c.quadraticCurveTo(19, 14, 12, 22); c.quadraticCurveTo(0, 34, -12, 22); c.quadraticCurveTo(-19, 14, -20, -14); c.fill(); for (const d of [-9, 9]) { oval(c, GOLD, d, -6, 5.4, 5); box(c, INK, d - 3.4, -7.4, 6.8, 3, 1); } oval(c, '#f0b8a8', 0, 17, 11, 8); c.strokeStyle = '#8a4a44'; c.lineWidth = 2.2; c.beginPath(); c.arc(0, 17, 6, 0.3, 2.84); c.stroke(); c.fillStyle = '#cfc6b4'; c.beginPath(); c.moveTo(-6, 28); c.lineTo(6, 28); c.lineTo(0, 44); c.fill(); }
  c.restore();
}
const SIGN_AT: readonly (readonly [number, number])[] = [[150, 100], [150, 100], [150, 100], [150, 100], [62, 100], [150, 100]];
/** Die Flagge auf 300 mal 200, ohne Zeichen, solange keins gewählt ist */
function crest(c: Ctx, pick: readonly number[], a: string, b: string): void { pattern(c, pick[0] ?? 0, a, b); if (pick[1] !== undefined) { const [x, y] = SIGN_AT[pick[0] ?? 0]; sign(c, pick[1], x, y, 56); } }
let sheet: HTMLCanvasElement | null = null, sheetOf = '';
/** Wehendes Tuch, aus schmalen Streifen eines fertigen Bildes. */
function cloth(c: Ctx, s: CrestShot, x: number, y: number, w: number, h: number, t: number, wave: number): void {
  const [a, b] = crestInk(s.own.color, s.foe.color), key = `${s.pick.slice(0, 2)}|${a}|${b}`;
  if (sheetOf !== key || !sheet) { sheet ??= Object.assign(document.createElement('canvas'), { width: W * 2, height: H * 2 }); const q = sheet.getContext('2d')!; q.setTransform(2, 0, 0, 2, 0, 0); q.clearRect(0, 0, W, H); crest(q, s.pick, a, b); sheetOf = key; }
  const n = 50; for (let i = 0; i < n; i++) { const q = i / n, d = Math.sin(t * 3 - q * 6.5) * wave * (0.15 + q); c.drawImage(sheet, q * W * 2, 0, (W * 2) / n, H * 2, x + q * w, y + d, w / n + 0.8, h); if (wave) { c.fillStyle = `rgba(0,0,0,${0.1 + 0.1 * Math.cos(t * 3 - q * 6.5)})`; c.fillRect(x + q * w, y + d, w / n + 0.8, h); } }
}
/** Fläche des Entwurfs i, zum Antippen: zwei Reihen zu dreien */
export const crestSpot = (i: number): [number, number, number, number] => [226 + (i % 3) * 188, 58 + Math.floor(i / 3) * 134, 174, 122];
function tailor(c: Ctx, x: number, y: number, k: number, skin: string, hair: string, coat: string, t: number, up: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = coat; c.beginPath(); c.moveTo(-14, 34); c.quadraticCurveTo(-50, 42, -56, 300); c.lineTo(56, 300); c.quadraticCurveTo(50, 42, 14, 34); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 7; c.beginPath(); c.moveTo(-22, 36); c.quadraticCurveTo(-26, 90, -18, 140); c.moveTo(22, 36); c.quadraticCurveTo(26, 90, 20, 120); c.stroke(); for (let i = 0; i < 6; i++) line(c, INK, 1.6, -26, 60 + i * 13, -19, 60 + i * 13);
  for (const d of [-1, 1]) { line(c, coat, 17, d * 40, 62, d * 62, 110 - 60 * up); line(c, skin, 12, d * 62, 110 - 60 * up, d * 54, 112 - 132 * up); }
  c.translate(0, 1.6 * Math.sin(t * 2 + x)); oval(c, skin, 0, 0, 30, 34); c.fillStyle = hair; c.beginPath(); c.ellipse(0, -9, 32, 29, 0, Math.PI, 0); c.quadraticCurveTo(0, -20, -32, -9); c.fill(); oval(c, hair, 0, -40, 13, 11); for (const d of [-11, 11]) { c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.arc(d, -1, 8.5, 0, 7); c.stroke(); oval(c, INK, d, 0, 3.2); } line(c, INK, 2.4, -3, -2, 3, -2); c.strokeStyle = '#7a2a26'; c.lineWidth = 3; c.beginPath(); c.arc(0, 11, 9, 0.3, 2.84); c.stroke(); c.restore();
}
export function drawCrest(c: Ctx, s: CrestShot, t: number, b: number, flag: (l: Team, x: number, y: number, w: number, h: number) => void): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const [a, d] = crestInk(s.own.color, s.foe.color);
  if (s.what !== 'end') { // Nähstube
    const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#7a5c80'); g.addColorStop(0.6, '#b8839a'); g.addColorStop(0.61, '#8a5f3c'); g.addColorStop(1, '#5e3f28'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 800); for (let x = -60; x < 1060; x += 52) box(c, 'rgba(255,255,255,.045)', x, -60, 26, 444, 0);
    for (const x of [30, 846]) { box(c, '#6b4630', x, 90, 124, 9, 2); for (let i = 0; i < 5; i++) { box(c, [a, d, GOLD, '#7fc0a0', '#e8835f'][(i + (x > 500 ? 2 : 0)) % 5], x + 6 + i * 23, 58, 17, 30, 3); box(c, '#e9d8b4', x + 4 + i * 23, 54, 21, 5, 2); box(c, '#e9d8b4', x + 4 + i * 23, 85, 21, 5, 2); } }
    tailor(c, 112, 196, 1, '#d9a274', '#d9d5cc', '#4a6a8a', t, 0.1); tailor(c, 888, 190, 1, '#8a5a3c', '#2a2024', '#8a4a5a', t + 2, s.what === 'cloth' ? 0.7 + 0.1 * Math.sin(t * 6) : 0.1);
    box(c, '#a8764a', -60, 398, 1120, 26, 4); box(c, '#8a5c38', -60, 424, 1120, 320, 0); for (let i = 0; i < 12; i++) box(c, i % 2 ? '#f6e6b8' : '#eed58e', 232 + i * 46, 412, 46, 9, 0);
    if (s.what === 'plan') { const step = s.pick.length; for (let i = 0; i < 6; i++) { const [x, y, w, h] = crestSpot(i), u = ease(b, i * 0.07, 0.35 + i * 0.07); c.save(); c.translate(x + w / 2, y + h / 2 + 30 * (1 - u)); c.rotate(0.012 * Math.sin(t * 1.6 + i * 1.7)); c.globalAlpha = u; box(c, 'rgba(20,10,20,.35)', -w / 2 + 5, -h / 2 + 7, w, h, 5); box(c, IVORY, -w / 2, -h / 2, w, h, 5); c.save(); c.translate(-w / 2 + 6, -h / 2 + 6); c.scale((w - 12) / W, (h - 12) / H); c.beginPath(); c.rect(0, 0, W, H); c.clip(); crest(c, step ? [s.pick[0], i] : [i], a, d); c.restore(); oval(c, '#e8583f', 0, -h / 2 + 2, 6); oval(c, '#ffb09a', -2, -h / 2, 2); c.restore(); } }
    else { box(c, 'rgba(20,10,20,.35)', 332, 76, 354, 238, 4); box(c, IVORY, 322, 66, 356, 240, 4); cloth(c, s, 330, 74, 340, 224, t, 0); c.setLineDash([9, 7]); const u = ease(b, 0, 1.1), per = 2 * (324 + 208), len = per * u; c.strokeStyle = GOLD; c.lineWidth = 3; c.beginPath(); let left = len; for (const [x0, y0, x1, y1] of [[338, 82, 662, 82], [662, 82, 662, 290], [662, 290, 338, 290], [338, 290, 338, 82]]) { const l = Math.abs(x1 - x0) + Math.abs(y1 - y0), q = Math.min(1, left / l); if (q <= 0) break; c.moveTo(x0, y0); c.lineTo(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q); left -= l; if (left <= 0 || (x1 === 338 && y1 === 82)) { const nx = x0 + (x1 - x0) * q, ny = y0 + (y1 - y0) * q; c.stroke(); c.setLineDash([]); if (u < 1) line(c, '#eef2f6', 4, nx, ny, nx + 26, ny - 34 + 6 * Math.sin(t * 24)); c.beginPath(); break; } } c.stroke(); c.setLineDash([]); }
  } else {
    const g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, '#3f8fd0'); g.addColorStop(1, '#fbe7bd'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 520); glow(c, 'rgba(255,236,170,.9)', 500, 190, 330);
    for (const [x, y, k] of [[150, 90, 1], [820, 70, 1.2], [690, 150, 0.7]]) { const q = x + 14 * Math.sin(t * 0.2 + x); oval(c, 'rgba(255,255,255,.85)', q, y, 50 * k, 16 * k); oval(c, 'rgba(255,255,255,.85)', q + 14, y - 13, 28 * k, 18 * k); }
    c.fillStyle = '#7fb765'; c.beginPath(); c.moveTo(-60, 740); for (let x = -60; x <= 1060; x += 40) c.lineTo(x, 384 + 16 * Math.sin(x * 0.01)); c.lineTo(1060, 740); c.fill();
    const u = ease(b, 0.1, 1.6), top = 78 + 190 * (1 - u); for (const [l, x] of [[s.own, 236], [s.foe, 700]] as const) { box(c, '#8a929c', x - 4, 150, 6, 260, 3); oval(c, GOLD, x - 1, 148, 6); flag(l, x + 2, 158, 72, 46); }
    box(c, '#c9d0d8', 342, 52, 10, 372, 4); oval(c, GOLD, 347, 48, 11); cloth(c, s, 352, top, 300, 200, t, 13 * u);
    if (s.motto && b > 1.2) { const q = ease(b, 1.2, 1.8); c.globalAlpha = q; let z = 24; do c.font = `700 ${z}px Georgia, serif`; while (c.measureText(s.motto).width > 420 && --z > 12); const w = c.measureText(s.motto).width / 2 + 34; c.fillStyle = '#a8342c'; for (const e of [-1, 1]) { c.beginPath(); c.moveTo(500 + e * (w - 12), 322); c.lineTo(500 + e * (w + 30), 322); c.lineTo(500 + e * (w + 16), 342); c.lineTo(500 + e * (w + 30), 362); c.lineTo(500 + e * (w - 12), 362); c.fill(); } box(c, '#d2483a', 500 - w, 314, 2 * w, 42, 5); c.fillStyle = IVORY; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s.motto, 500, 336); c.globalAlpha = 1; }
    const S = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'], A = ['#3a2a22', '#15161c', '#b5622c', '#e0c070']; for (let i = 0; i < 24; i++) { const x = 20 + i * 42, y = 470 + (i % 3) * 30 - 9 * Math.abs(Math.sin(t * 4.5 + i * 1.3)), k = i % 2 ? a : d; line(c, S[i % 4], 7, x - 14, y + 34, x - 24, y - 4); line(c, S[i % 4], 7, x + 14, y + 34, x + 24, y - 4); box(c, k, x - 17, y + 20, 34, 90, 9); oval(c, S[i % 4], x, y, 14, 16); c.fillStyle = A[(i * 3) % 4]; c.beginPath(); c.ellipse(x, y - 4, 15, 13, 0, Math.PI, 0); c.fill(); for (const e of [-5, 5]) oval(c, INK, x + e, y + 1, 2); c.strokeStyle = '#7a2a26'; c.lineWidth = 2; c.beginPath(); c.arc(x, y + 5, 5, 0.2, 2.9); c.stroke(); }
    for (let i = 0; i < 14 * (s.n ?? 0); i++) { const q = (t * 0.17 + i * 0.131) % 1; c.save(); c.translate((i * 197) % 1000, -20 + 560 * q); c.rotate(t * 2 + i); box(c, [GOLD, a, d, IVORY][i % 4], -5, -3, 10, 6, 1); c.restore(); }
  }
  c.restore();
}
/** Kleine Bündnisflagge für die Länderansicht, leer ohne Entwurf. */
export function crestHtml(s: GameState, c: number): string {
  const x = s.crests?.[c]; if (!x || s.player < 0) return '';
  const [a, b] = crestInk(s.countries[s.player].color, s.countries[c].color);
  return `<img class="crest" alt="" src="${make(`crest-${x[0]}-${x[1]}-${a}-${b}`, W, H, 1, (q) => crest(q, x, a, b), true)}">`;
}
export function crestCard(c: WinCtx): string {
  const { s, esc } = c, x = s.crest!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('roundtable', 'play:crest', x.foe)}<b>${esc(t('cst_t'))}</b><p>${esc(t('cst_in', { c: c.name(x.foe) }))}</p><div class="aims"><button data-a="film" data-v="${CREST_FILM}">${c.icon('Flag')}<span>${esc(t(x.pick.length ? 'cst_on' : 'cst_go'))}<small>${esc(t('cst_go_s', { b: CREST_REL[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'crest', v: -1 }))}">${esc(t('cst_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
