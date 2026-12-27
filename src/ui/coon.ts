// Wer war am Schreibtisch? Regal und Tisch mit zehn Plätzen, nachts huscht jemand vorbei (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795).

import { COON_STAB } from '../sim/coon';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const COON_FILM = 38; // Platz in FILMS (main.ts)
/** desk: Ding je Platz; ok: richtige Plätze (Auflösung), at: angetippter Platz */
export interface CoonShot { what: 'eve' | 'night' | 'morning' | 'show' | 'end'; desk: readonly number[]; ok?: readonly number[]; at?: number; n?: number }
const INK = '#0b1220', GOLD = '#ffd36b', IVORY = '#fdf8ea', RED = '#e2604a', GREEN = '#7fe08a', FUR = '#8d8f98', DARK = '#33353f';
/** Fläche des Platzes i, zum Antippen: oben das Regal, unten der Tisch */
export const coonSpot = (i: number): [number, number, number, number] => [220 + (i % 5) * 112, 56 + Math.floor(i / 5) * 136, 112, 128];

/** Ding k, steht auf 0,0, bis 92 breit und 92 hoch */
function thing(c: Ctx, k: number, t: number): void {
  if (k === 0) { oval(c, 'rgba(0,0,0,.2)', 0, 0, 34, 6); box(c, RED, -26, -52, 46, 52, 8); c.strokeStyle = RED; c.lineWidth = 8; c.beginPath(); c.arc(22, -27, 13, -1.4, 1.4); c.stroke(); oval(c, '#6b3f22', -3, -50, 20, 6); c.fillStyle = '#fff'; c.font = '700 24px Bitter, Georgia, serif'; c.textAlign = 'center'; c.fillText('♥', -3, -17); for (const d of [-9, 5]) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(d, -60); c.quadraticCurveTo(d + 7 * Math.sin(t * 2 + d), -70, d, -82); c.stroke(); } }
  else if (k === 1) { box(c, '#7a4e2c', -20, -8, 40, 8, 3); box(c, '#7a4e2c', -3, -20, 6, 14, 1); c.strokeStyle = '#c98f24'; c.lineWidth = 5; c.beginPath(); c.arc(0, -48, 33, 0.6, 3.6); c.stroke(); oval(c, '#4f9ed0', 0, -48, 28); for (const [x, y, a, b] of [[-9, -58, 13, 9], [11, -42, 11, 13], [-12, -34, 7, 6]] as const) oval(c, '#6fb765', x, y, a, b, 0.4); oval(c, 'rgba(255,255,255,.35)', -10, -62, 7, 5, -0.6); }
  else if (k === 2) { for (const x of [-22, 22]) { c.strokeStyle = '#3a4a6e'; c.lineWidth = 7; c.fillStyle = 'rgba(190,230,250,.55)'; c.beginPath(); c.arc(x, -24, 17, 0, 7); c.fill(); c.stroke(); line(c, '#fff', 3, x - 8, -26, x, -34); } line(c, '#3a4a6e', 6, -6, -27, 6, -27); line(c, '#3a4a6e', 5, -39, -28, -44, -44); line(c, '#3a4a6e', 5, 39, -28, 44, -44); }
  else if (k === 3) { c.strokeStyle = '#e6b93f'; c.lineWidth = 10; c.beginPath(); c.arc(-22, -26, 16, 0, 7); c.stroke(); line(c, '#e6b93f', 10, -6, -26, 38, -26); line(c, '#e6b93f', 8, 24, -26, 24, -10); line(c, '#e6b93f', 8, 36, -26, 36, -12); box(c, RED, -36, -9, 28, 9, 3); }
  else if (k === 4) { oval(c, '#d93f33', -10, -27, 20, 26); oval(c, '#d93f33', 10, -27, 20, 26); line(c, '#5a3a22', 5, 0, -48, 5, -66); oval(c, '#5fb35a', 17, -62, 13, 6, -0.4); oval(c, 'rgba(255,255,255,.45)', -16, -36, 5, 9, 0.4); }
  else if (k === 5) { box(c, '#c98f24', -36, -78, 72, 78, 3); box(c, '#cfe8f4', -28, -70, 56, 62, 1); oval(c, '#e8b98c', -10, -40, 11, 13); oval(c, '#8a5a3c', 13, -38, 10, 12); box(c, '#5aa7e0', -23, -26, 25, 18, 5); box(c, '#e0a03a', 3, -25, 22, 17, 5); for (const [x, y] of [[-10, -40], [13, -38]] as const) { for (const d of [-4, 4]) oval(c, INK, x + d, y, 1.6); c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y + 3, 4, 0.2, 2.9); c.stroke(); } }
  else if (k === 6) { box(c, '#5a3a74', -26, -20, 52, 18, 4); box(c, '#3c2550', -30, -5, 60, 5, 2); box(c, '#a8683f', -7, -52, 14, 34, 4); oval(c, '#c98552', 0, -58, 16, 15); }
  else if (k === 7) { c.save(); c.rotate(-0.5); box(c, '#27406e', -40, -26, 62, 12, 6); box(c, GOLD, 6, -26, 5, 12, 0); c.fillStyle = '#c9d0d8'; c.beginPath(); c.moveTo(22, -26); c.lineTo(42, -20); c.lineTo(22, -14); c.fill(); c.restore(); box(c, '#2a3f66', -30, -22, 26, 22, 4); box(c, '#101a30', -24, -28, 14, 8, 2); }
  else if (k === 8) { for (const d of [-1, 1]) { line(c, '#4a5568', 6, 16 * d, -6, 24 * d, 0); oval(c, '#e6b93f', 19 * d, -66, 13, 11, 0.5 * d); } oval(c, '#2f8f8a', 0, -34, 32); oval(c, IVORY, 0, -34, 25); line(c, INK, 4, 0, -34, 0, -50); line(c, INK, 4, 0, -34, 11, -28); oval(c, RED, 0, -34, 3.4); }
  else if (k === 9) { c.fillStyle = '#c9703f'; c.beginPath(); c.moveTo(-22, -28); c.lineTo(22, -28); c.lineTo(16, 0); c.lineTo(-16, 0); c.fill(); box(c, '#b05c30', -26, -34, 52, 9, 2); for (let i = 0; i < 5; i++) { const a = -1.57 + (i - 2) * 0.5 + 0.04 * Math.sin(t * 2 + i); c.save(); c.translate(0, -34); c.rotate(a); oval(c, i % 2 ? '#4fa05a' : '#6fbf62', 28, 0, 27, 8); c.restore(); } }
  else if (k === 10) { oval(c, '#dfe6ec', 0, -4, 42, 7); c.fillStyle = '#f7d9a0'; c.beginPath(); c.moveTo(-32, -8); c.lineTo(30, -8); c.lineTo(30, -40); c.lineTo(-32, -28); c.fill(); c.fillStyle = '#f7a8c0'; c.beginPath(); c.moveTo(-32, -28); c.lineTo(30, -40); c.lineTo(30, -52); c.lineTo(-32, -36); c.fill(); line(c, RED, 4, -32, -18, 30, -25); oval(c, '#d93f33', 14, -57, 9); }
  else if (k === 11) { box(c, '#7a4e2c', -20, -10, 40, 10, 2); box(c, GOLD, -5, -26, 10, 18, 1); c.fillStyle = GOLD; c.beginPath(); c.moveTo(-26, -78); c.lineTo(26, -78); c.quadraticCurveTo(24, -28, 0, -24); c.quadraticCurveTo(-24, -28, -26, -78); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 6; for (const d of [-1, 1]) { c.beginPath(); c.arc(27 * d, -60, 11, d > 0 ? -1.6 : 1.6, d > 0 ? 1.6 : 4.7); c.stroke(); } c.fillStyle = '#b5822a'; c.font = '800 26px Barlow, sans-serif'; c.textAlign = 'center'; c.fillText('1', 0, -46); }
  else { oval(c, '#ffd84a', 0, -20, 30, 21); oval(c, '#ffd84a', -14, -48, 18); c.fillStyle = '#f08a3a'; c.beginPath(); c.moveTo(-30, -50); c.lineTo(-46, -44); c.lineTo(-30, -40); c.fill(); oval(c, INK, -19, -52, 3); oval(c, '#f5c22e', 8, -24, 15, 9, -0.2); }
}
/** Waschbär, Füße bei 0,0, etwa 120 hoch, schaut nach rechts */
function coon(c: Ctx, x: number, y: number, k: number, t: number, arms: number, step = 0): void {
  c.save(); c.translate(x, y - Math.abs(Math.sin(step)) * 5); c.scale(k, k);
  c.save(); c.translate(-26, -18); c.rotate(-0.7 + 0.14 * Math.sin(t * 3)); for (let i = 0; i < 6; i++) oval(c, i % 2 ? DARK : FUR, -8 - i * 11, 0, 11, 13 - i * 0.7); c.restore();
  for (const d of [-1, 1]) oval(c, DARK, 13 * d + 5 * Math.sin(step + d), -4, 13, 7); oval(c, FUR, 0, -38, 32, 36); oval(c, '#c3c5cd', 3, -32, 20, 25);
  for (const d of [-1, 1]) line(c, DARK, 11, 24 * d, -50, 38 * d, -44 - 40 * arms); oval(c, FUR, 0, -84, 36, 28); for (const d of [-1, 1]) { oval(c, FUR, 26 * d, -108, 11, 13); oval(c, '#e9b8b0', 26 * d, -106, 5, 7); oval(c, IVORY, 15 * d, -92, 15, 9, 0.35 * d); oval(c, DARK, 15 * d, -84, 15, 10, 0.35 * d); oval(c, '#fff', 14 * d, -84, 6); oval(c, INK, 14 * d + 1.5, -84, 3.6); oval(c, '#fff', 14 * d + 3, -86, 1.3); }
  oval(c, IVORY, 0, -70, 14, 10); oval(c, INK, 0, -76, 5, 3.6); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(0, -71, 6, 0.3, 2.8); c.stroke(); c.restore();
}
function room(c: Ctx, s: CoonShot, t: number, b: number): void {
  const eve = s.what === 'eve', g = c.createLinearGradient(0, -20, 0, 330); g.addColorStop(0, eve ? '#7a4a4f' : '#8fb0a0'); g.addColorStop(1, eve ? '#a8665a' : '#b9cfb4'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 460); for (let i = 0; i < 15; i++) box(c, 'rgba(255,255,255,.05)', -50 + i * 76, -60, 38, 460, 0);
  box(c, eve ? '#5b3a2c' : '#a87c56', -60, 392, 1120, 400, 0); for (let i = 0; i < 8; i++) line(c, 'rgba(50,28,16,.25)', 3, -60, 420 + i * 38, 1060, 420 + i * 38); box(c, eve ? '#c9a08a' : IVORY, -60, 382, 1120, 12, 0);
  for (const x of [54, 836]) { box(c, IVORY, x, 40, 116, 160, 4); box(c, eve ? '#2c2f5e' : '#a9dcf4', x + 9, 49, 98, 142, 2); if (eve) oval(c, '#fff3c4', x + 74, 82, 13); else { oval(c, '#fff', x + 40, 96, 24, 9); oval(c, '#fff', x + 66, 90, 18, 11); } line(c, IVORY, 6, x + 58, 46, x + 58, 194); line(c, IVORY, 6, x + 6, 120, x + 110, 120); for (const d of [-14, 112]) box(c, '#a8443f', x + d, 28, 20, 190, 6); }
  box(c, '#7a4b2c', 206, 180, 588, 12, 3); box(c, '#5d3820', 206, 190, 588, 6, 1); for (const x of [232, 758]) box(c, '#5d3820', x, 194, 12, 18, 2);
  box(c, '#8a5632', 130, 318, 740, 20, 5); box(c, '#a86b3f', 130, 316, 740, 8, 4); box(c, '#74462a', 152, 338, 696, 420, 4); for (const x of [176, 616]) for (let i = 0; i < 2; i++) { box(c, '#8a5632', x, 356 + i * 74, 208, 62, 4); oval(c, GOLD, x + 104, 387 + i * 74, 8); } box(c, '#4e2e1a', 404, 344, 192, 420, 3);
  box(c, '#7c2f36', 440, 382, 120, 300, 26); glow(c, eve ? 'rgba(255,206,120,.5)' : 'rgba(255,250,220,.55)', 500, 190, 430);
  s.desk.forEach((v, i) => { const [x, y, w, h] = coonSpot(i), good = s.ok?.includes(i), bad = s.at === i && !good; if (s.what === 'show' && (good || bad)) { glow(c, good ? 'rgba(127,224,138,.85)' : 'rgba(226,96,74,.7)', x + w / 2, y + h / 2, 74); }
    if (v >= 0) { c.save(); c.translate(x + w / 2, y + h - 3); const pop = s.what === 'show' && good ? 1 + 0.08 * Math.abs(Math.sin(t * 5)) : 1; c.scale(pop, pop); thing(c, v, t); c.restore(); } if (s.what === 'show' && (good || bad)) { const u = ease(b, 0, 0.25); c.save(); c.translate(x + w - 18, y + 14); c.scale(u, u); oval(c, good ? GREEN : RED, 0, 0, 15); if (good) line(c, INK, 4, -6, 0, -1, 6, 7, -5); else { line(c, '#fff', 4, -5, -5, 5, 5); line(c, '#fff', 4, 5, -5, -5, 5); } c.restore(); } });
}
export function drawCoon(c: Ctx, s: CoonShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; c.textBaseline = 'alphabetic';
  if (s.what === 'night') { // nur Umrisse: Wer da huscht, bleibt bis zum Schluss offen
    room(c, { what: 'eve', desk: s.desk.map(() => -1) }, t, b); box(c, 'rgba(6,10,28,.86)', -60, -60, 1120, 820, 0); const x = -80 + 1160 * Math.min(1, b / 2.8), y = 318; c.save(); c.beginPath(); c.moveTo(x + 30, y - 62); c.lineTo(x + 330, y - 160); c.lineTo(x + 330, y + 30); c.closePath(); c.fillStyle = 'rgba(255,236,150,.24)'; c.fill(); c.restore(); c.save(); c.translate(x, y - Math.abs(Math.sin(b * 14)) * 9); c.fillStyle = '#02040c'; for (const [a, d, r, q] of [[0, -40, 34, 40], [6, -92, 32, 26], [-18, -112, 10, 13], [28, -112, 10, 13], [-44, -28, 32, 14]] as const) { c.beginPath(); c.ellipse(a, d, r, q, 0, 0, 7); c.fill(); } for (const d of [0, 14]) oval(c, '#ffe98a', 8 + d, -94, 4, b % 1.3 < 0.1 ? 0.6 : 4); oval(c, '#02040c', -30, -72, 26, 30); c.restore();
    c.fillStyle = 'rgba(255,255,255,.75)'; c.font = '700 26px Bitter, Georgia, serif'; for (let i = 0; i < 3; i++) if (b > 0.6 + i * 0.6) { c.globalAlpha = Math.max(0, 1 - (b - 0.6 - i * 0.6)); c.fillText('tapp', 260 + i * 200, 250 - i * 12); c.globalAlpha = 1; }
  } else if (s.what === 'end') { // Dachboden mit dem Nest
    const n = s.n ?? 0, g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, '#5a3c2c'); g.addColorStop(1, '#a8764a'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 460); for (let i = 0; i < 8; i++) line(c, 'rgba(40,22,12,.4)', 5, -60, 10 + i * 52, 1060, 10 + i * 52); for (const d of [-1, 1]) line(c, '#4a2e1e', 26, 500, -80, 500 + 620 * d, 380); oval(c, '#fff3c4', 500, 74, 46); line(c, '#4a2e1e', 7, 454, 74, 546, 74); line(c, '#4a2e1e', 7, 500, 28, 500, 120); glow(c, 'rgba(255,240,180,.65)', 500, 200, 400); box(c, '#7a4e2c', -60, 356, 1120, 420, 0); for (let i = 0; i < 9; i++) line(c, 'rgba(40,22,12,.35)', 3, -60, 380 + i * 42, 1060, 380 + i * 42);
    oval(c, '#5f4326', 500, 372, 270, 40); for (let i = 0; i < 44; i++) { const a = (i * 137) % 520; line(c, i % 2 ? '#c9a45a' : '#a8843f', 5, 240 + a, 366 + ((i * 29) % 34), 278 + a, 352 + ((i * 53) % 44)); }
    const pile = n === 3 ? [1, 11, 5, 8, 0, 9, 4, 3] : n === 2 ? [1, 8, 0, 4, 3] : n === 1 ? [0, 4, 3] : [4]; pile.forEach((v, i) => { const u = ease(b, 0.1 + i * 0.1, 0.5 + i * 0.1), d = i % 2 ? 1 : -1; c.save(); c.translate(500 + d * (88 + Math.floor(i / 2) * 50), 366 + (i % 3) * 6 - 60 * (1 - u)); c.globalAlpha = u; c.scale(0.9, 0.9); thing(c, v, t); c.restore(); });
    coon(c, 500, 372, 1.35, t, n > 1 ? 0.5 + 0.5 * Math.sin(t * 3) : 0.1); if (n === 3) for (const [x, k] of [[330, 0.62], [664, 0.58], [264, 0.5]] as const) coon(c, x, 436, k, t + x, 0.4 + 0.4 * Math.sin(t * 4 + x)); for (let i = 0; i < n * 3; i++) { const q = (t * 0.3 + i * 0.17) % 1; c.globalAlpha = 1 - q; c.fillStyle = RED; c.font = '700 26px Bitter, Georgia, serif'; c.fillText('♥', 360 + ((i * 97) % 280), 220 - 150 * q); c.globalAlpha = 1; }
  } else room(c, s, t, b);
  c.restore();
}
export function coonCard(c: WinCtx): string {
  const { s, esc } = c, x = s.coon!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('raccoon', 'play:coon')}<b>${esc(t('coo_t'))}</b><p>${esc(t('coo_in'))}</p><div class="aims"><button data-a="film" data-v="${COON_FILM}">${c.icon('Eye')}<span>${esc(t(x.picks.length ? 'coo_on' : 'coo_go'))}<small>${esc(t('coo_go_s', { a: COON_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'coon', at: -1 }))}">${esc(t('coo_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
