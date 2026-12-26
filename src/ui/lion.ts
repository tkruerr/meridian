// Löwe Leo im Stadtpark: Rasenwaben mit Bäumen und Gittern, ringsum die Stadt (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, unten ab 400 liegt am Rechner die Auswahl).

import { LION_CELLS, LION_STAB, LION_W } from '../sim/lion';
import type { LionHunt } from '../sim/types';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const LION_FILM = 29; // Platz in FILMS (main.ts)
/** from: woher Leo gerade kommt; bar: neues Gitter; tip: Feld, das leuchtet; end: n Sterne, 0: entwischt */
export interface LionShot { x: Pick<LionHunt, 'at' | 'trees' | 'bars'>; what: 'look' | 'walk' | 'end'; from?: number; bar?: number; tip?: number; n?: number }
const CW = 62, CH = 48, X0 = 206, Y0 = 52, INK = '#0b1220', RED = '#e8583f', GOLD = '#ffd36b', SK = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'], HA = ['#3a2a22', '#15161c', '#b5622c', '#e0c070'], CO = ['#5aa7e0', '#f08a3a', '#8d5aa8', '#e2604a'];
/** Fläche eines Feldes im Bild, zum Antippen. */
export const lionSpot = (i: number): [number, number, number, number] => { const y = Math.floor(i / LION_W); return [X0 + (i % LION_W) * CW + (y % 2 ? CW / 2 : 0), Y0 + y * CH, CW, CH]; };
const mid = (i: number): [number, number] => { const [x, y, w, h] = lionSpot(i); return [x + w / 2, y + h / 2]; };

/** Leo von der Seite, Füße bei y; run: läuft, ice: schleckt Eis, nap: zufrieden */
function leo(c: Ctx, x: number, y: number, k: number, t: number, dir: number, how: 'sit' | 'run' | 'ice' | 'nap'): void {
  const run = how === 'run'; c.save(); c.translate(x, y - (run ? 5 * Math.abs(Math.sin(t * 11)) : 0)); c.scale(k * dir, k); c.lineCap = 'round';
  c.strokeStyle = '#d9983e'; c.lineWidth = 5; c.beginPath(); c.moveTo(-26, -22); c.quadraticCurveTo(-46, -20, -46, -40 + 6 * Math.sin(t * 3)); c.stroke(); oval(c, '#7a4320', -46, -43 + 6 * Math.sin(t * 3), 6, 7);
  if (how === 'nap') { oval(c, '#e0a24a', -4, -13, 32, 14); line(c, '#e0a24a', 9, 8, -3, 30, -3); } else { for (const [a, p] of [[-20, 0], [-12, 2.2], [10, 3.1], [18, 1]] as const) line(c, p > 1.5 ? '#c98a36' : '#e0a24a', 9, a, -16, a + (run ? 8 * Math.sin(t * 11 + p) : 0), -3); oval(c, '#e0a24a', 0, -23, 30, 14); oval(c, '#f2c983', 2, -16, 20, 6); }
  const hx = 27, hy = how === 'nap' ? -28 : -40; for (let i = 0; i < 12; i++) { const a = i * 0.524 + 0.05 * Math.sin(t * 2); oval(c, i % 2 ? '#8a4a1e' : '#a55a24', hx + 17 * Math.cos(a), hy + 17 * Math.sin(a), 9.5); } oval(c, '#a55a24', hx, hy, 18); for (const d of [-12, 12]) oval(c, '#e0a24a', hx + d, hy - 15, 5.5);
  oval(c, '#ebb159', hx + 1, hy, 16, 15); oval(c, '#fbe6bd', hx + 3, hy + 7, 9.5, 6.5); const shut = how === 'nap' || t % 3.4 < 0.13; for (const d of [-6, 7]) if (shut) { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(hx + 1 + d, hy - 4, 3.4, how === 'nap' ? 0.2 : 0, how === 'nap' ? 2.9 : 3.1); c.stroke(); } else { oval(c, '#fff', hx + 1 + d, hy - 4, 4.4, 5); oval(c, INK, hx + 2.4 + d, hy - 4, 2.5); }
  c.fillStyle = '#7a3a2a'; c.beginPath(); c.moveTo(hx - 1, hy + 2); c.lineTo(hx + 8, hy + 2); c.lineTo(hx + 3.5, hy + 7); c.fill(); c.strokeStyle = '#7a3a2a'; c.lineWidth = 1.8; c.beginPath(); c.arc(hx, hy + 7.5, 3.6, 0.2, 2.8); c.arc(hx + 7, hy + 7.5, 3.6, 0.3, 2.9); c.stroke();
  if (how === 'ice') { const u = 2 * Math.sin(t * 6); c.fillStyle = '#d99a4a'; c.beginPath(); c.moveTo(hx + 18, hy + 10); c.lineTo(hx + 34, hy + 10); c.lineTo(hx + 26, hy + 34); c.fill(); oval(c, '#f7a8c0', hx + 26, hy + 3, 11); oval(c, '#fff0c8', hx + 26, hy - 11, 9); oval(c, '#e88aa0', hx + 13 + u, hy + 9, 7, 4, -0.2); }
  c.restore();
}
function tree(c: Ctx, x: number, y: number, i: number, t: number): void { const w = 1.6 * Math.sin(t * 1.3 + i); oval(c, 'rgba(20,50,20,.35)', x + 3, y + 15, 22, 7); box(c, '#7a5230', x - 4, y - 4, 8, 20, 2); const f = [['#2f7a3f', '#469a50'], ['#3a8246', '#58a85a'], ['#2a6e4a', '#3f9462']][i % 3]; oval(c, f[0], x + w, y - 12, 21, 19); oval(c, f[1], x - 5 + w, y - 17, 13, 11); if (i % 4 === 1) for (const [a, d] of [[8, -8], [-9, -8], [3, -20]]) oval(c, RED, x + a + w, y + d, 2.8); }
function bar(c: Ctx, x: number, y: number, up: number, fresh: boolean): void { c.save(); c.translate(x, y - 40 * up); c.globalAlpha = 1 - up * 0.6; oval(c, 'rgba(20,40,16,.35)', 0, 17 + 40 * up, 24, 6); for (const d of [-19, 19]) { line(c, '#4a5560', 5, d, -14, d, 15); line(c, '#4a5560', 4, d - 6, 17, d + 6, 17); } for (const d of [-9, 4]) { box(c, '#fff', -24, d, 48, 10, 2); c.save(); c.beginPath(); c.roundRect(-24, d, 48, 10, 2); c.clip(); for (let i = -2; i < 4; i++) line(c, RED, 6, -22 + i * 16, d + 14, -10 + i * 16, d - 4); c.restore(); } if (fresh) glow(c, 'rgba(255,240,180,.35)', 0, 0, 40); c.restore(); }
function body(c: Ctx, x: number, y: number, k: number, f: string, skin: string, hair: string, up: number, wow: boolean): void { c.save(); c.translate(x, y); c.scale(k, k); line(c, '#33466b', 7, -6, -22, -6, 0); line(c, '#33466b', 7, 6, -22, 6, 0); box(c, f, -13, -54, 26, 34, 8); line(c, skin, 5.5, -12, -46, -22, -46 - 24 * up); line(c, skin, 5.5, 12, -46, 22, -46 - 24 * up); oval(c, skin, 0, -66, 12, 13); c.fillStyle = hair; c.beginPath(); c.ellipse(0, -70, 13, 10, 0, Math.PI, 0); c.fill(); for (const d of [-4.5, 4.5]) oval(c, INK, d, -65, 1.9); if (wow) oval(c, '#7a2a26', 0, -58, 3, 4); else { c.strokeStyle = '#7a3a2a'; c.lineWidth = 2; c.beginPath(); c.arc(0, -61, 5, 0.3, 2.8); c.stroke(); } c.restore(); }
function keeper(c: Ctx, x: number, y: number, t: number, glad: boolean): void { body(c, x, y, 1.25, '#6f8a4a', SK[1], HA[1], glad ? 0.9 + 0.2 * Math.sin(t * 6) : 0.25, false); c.fillStyle = '#c9a868'; c.beginPath(); c.arc(x, y - 88, 17, Math.PI, 0); c.fill(); oval(c, '#c9a868', x, y - 88, 25, 5); if (!glad) { const u = y - 66; line(c, '#8a929a', 3, x + 28, u, x + 44, u - 12); oval(c, '#b5482f', x + 50, u - 18, 13, 9, -0.5); oval(c, '#e0806a', x + 48, u - 19, 8, 5, -0.5); oval(c, '#fff0dc', x + 58, u - 25, 4); } }
function city(c: Ctx, t: number, crowd: boolean): void {
  c.fillStyle = '#c9c2b4'; c.fillRect(-60, -60, 1120, 780); for (let i = 0; i < 24; i++) line(c, 'rgba(90,80,70,.14)', 2, -60 + i * 50, -60, -60 + i * 50, 720); for (let i = 0; i < 15; i++) line(c, 'rgba(90,80,70,.14)', 2, -60, -40 + i * 50, 1060, -40 + i * 50);
  [[20, '#d98a5a'], [112, '#7fa8c0'], [806, '#c9708a'], [900, '#8aa86a']].forEach(([x, f], i) => { box(c, f as string, x as number, 50, 82, 142, 4); c.fillStyle = '#5a4a44'; c.beginPath(); c.moveTo((x as number) - 7, 54); c.lineTo((x as number) + 41, 16); c.lineTo((x as number) + 89, 54); c.fill(); for (let k = 0; k < 4; k++) box(c, k === i ? '#ffe9a8' : '#eaf4fa', (x as number) + 12 + (k % 2) * 34, 68 + Math.floor(k / 2) * 38, 22, 26, 2); box(c, '#5a4a44', (x as number) + 30, 154, 22, 38, 2); });
  if (crowd) for (const [x, i] of [[60, 0], [140, 1], [862, 2], [944, 3]] as const) body(c, x, 300 + (i % 2) * 34, 0.95, CO[i], SK[i], HA[(i + 1) % 4], 0.3 + 0.15 * Math.sin(t * 3 + i), true);
}
function cart(c: Ctx, x: number, y: number, t: number): void { for (const d of [-34, 34]) { oval(c, INK, x + d, y, 13); oval(c, '#9aa4ae', x + d, y, 6); } box(c, '#fff', x - 56, y - 62, 112, 56, 8); for (let i = 0; i < 4; i++) box(c, i % 2 ? '#f7a8c0' : '#8fd0e0', x - 50 + i * 26, y - 54, 22, 40, 4); line(c, '#8a929a', 5, x - 48, y - 60, x - 48, y - 130); line(c, '#8a929a', 5, x + 48, y - 60, x + 48, y - 130); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff' : RED; c.beginPath(); c.moveTo(x - 63 + i * 21, y - 146); c.lineTo(x - 42 + i * 21, y - 146); c.lineTo(x - 42 + i * 21, y - 126); c.quadraticCurveTo(x - 52.5 + i * 21, y - 112 + Math.sin(t * 3 + i), x - 63 + i * 21, y - 126); c.fill(); } }
export function drawLion(c: Ctx, s: LionShot, t: number, b: number): void {
  const x = s.x, end = s.what === 'end', n = s.n ?? 0; c.save(); c.lineCap = c.lineJoin = 'round'; city(c, t, !end);
  if (end) { finale(c, n, t, b); c.restore(); return; }
  box(c, '#8a9a6a', X0 - 14, Y0 - 12, CW * LION_W + CW / 2 + 28, CH * 7 + 26, 26); box(c, '#6fae58', X0 - 8, Y0 - 6, CW * LION_W + CW / 2 + 16, CH * 7 + 14, 22);
  const put = s.what === 'walk' ? ease(b, 0, 0.25) : 1, go = s.what === 'walk' && s.from !== undefined ? ease(b, 0.3, 0.75) : 1;
  for (let i = 0; i < LION_CELLS; i++) {
    const [cx, cy] = mid(i), rim = i < LION_W || i >= LION_CELLS - LION_W || i % LION_W === 0 || i % LION_W === LION_W - 1;
    c.beginPath(); for (let k = 0; k < 6; k++) { const a = k * 1.0472 + 0.5236; c.lineTo(cx + 32 * Math.cos(a), cy + 28 * Math.sin(a)); } c.closePath(); c.fillStyle = rim ? '#a8cf78' : (i + Math.floor(i / LION_W)) % 2 ? '#7fbf62' : '#88c76a'; c.fill(); c.strokeStyle = 'rgba(50,96,44,.45)'; c.lineWidth = 2; c.stroke();
    if (i % 5 === 2) { oval(c, ['#fff', '#ffd84a', '#f7a8c0'][i % 3], cx - 14, cy + 9, 2.6); oval(c, ['#fff', '#ffd84a', '#f7a8c0'][i % 3], cx + 13, cy - 8, 2.2); }
    if (s.tip === i) { glow(c, `rgba(255,240,170,${0.65 + 0.3 * Math.sin(t * 5)})`, cx, cy, 44); c.strokeStyle = '#fff3b8'; c.lineWidth = 4; c.beginPath(); c.ellipse(cx, cy, 24, 18, 0, 0, 7); c.stroke(); }
  }
  // Reihenweise von hinten nach vorn, damit Leo richtig vor und hinter den Bäumen steht
  const [ax, ay] = mid(x.at), [fx, fy] = s.from === undefined ? [ax, ay] : mid(s.from), lx = fx + (ax - fx) * go, ly = fy + (ay - fy) * go, dir = ax < fx ? -1 : 1; let done = false;
  const cat = (): void => { done = true; oval(c, 'rgba(20,50,20,.35)', lx, ly + 13, 24, 6); leo(c, lx - 4 * dir, ly + 15, 0.82, t, dir, go > 0 && go < 1 ? 'run' : 'sit'); };
  for (let r = 0; r < 7; r++) { for (let i = r * LION_W; i < (r + 1) * LION_W; i++) { const [cx, cy] = mid(i); if (x.trees.includes(i)) tree(c, cx, cy, i, t); else if (x.bars.includes(i)) bar(c, cx, cy, i === s.bar ? 1 - put : 0, i === s.bar && b < 0.6); } if (!done && ly <= mid(r * LION_W)[1] + 1) cat(); }
  if (!done) cat();
  keeper(c, 176, 452, t, false); // Am Handy sieht man auch den Platz vor dem Park
  cart(c, 680, 536, t); for (const [px, i] of [[270, 0], [352, 3], [436, 1], [540, 2]] as const) body(c, px, 526 + (i % 2) * 12, 0.95, CO[i], SK[(i + 1) % 4], HA[(i + 2) % 4], 0.3 + 0.15 * Math.sin(t * 3 + i), true);
  c.restore();
}
function finale(c: Ctx, n: number, t: number, b: number): void {
  c.fillStyle = '#7fbf62'; c.fillRect(-60, 250, 1120, 470); oval(c, '#93cf74', 500, 330, 330, 74); for (const [x, y, i] of [[250, 250, 1], [742, 246, 5], [330, 226, 3], [664, 222, 4]] as const) { c.save(); c.translate(x, y); c.scale(1.9, 1.9); tree(c, 0, 0, i, t); c.restore(); }
  if (n) { oval(c, 'rgba(20,50,20,.3)', 500, 366, 100, 16); leo(c, 494, 366, 2.3, t, 1, 'nap'); oval(c, '#b5482f', 614, 366, 22, 12, -0.2); oval(c, '#e0806a', 611, 364, 13, 7, -0.2); for (let i = 0; i < 3; i++) { const u = (t * 0.35 + i / 3) % 1; c.globalAlpha = 1 - u; c.font = `700 ${16 + 12 * u}px Bitter, Georgia, serif`; c.fillStyle = '#fff'; c.fillText('♥', 590 + 22 * Math.sin(u * 5 + i), 262 - 74 * u); c.globalAlpha = 1; } keeper(c, 340, 384, t, true); }
  else { cart(c, 610, 356, t); body(c, 612, 300, 1, '#fff', SK[0], HA[2], 0.2, true); box(c, '#fff', 554, 294, 112, 56, 8); for (let i = 0; i < 4; i++) box(c, i % 2 ? '#f7a8c0' : '#8fd0e0', 560 + i * 26, 302, 22, 40, 4); leo(c, 430, 378, 2, t, 1, 'ice'); keeper(c, 270, 392, t, true); }
  for (const [i, px] of [[0, 726], [1, 772], [2, 232]] as const) if (n || i < 2) body(c, px, 400 - (n ? 9 * Math.abs(Math.sin(t * 5 + i)) : 0), 0.85, CO[i], SK[(i + 2) % 4], HA[(i + 3) % 4], n ? 1 : 0.4, !n);
  for (let i = 0; i < 12 * n; i++) { const q = (t * 0.28 + i / 12) % 1; c.save(); c.globalAlpha = Math.min(1, 3 * (1 - q)) * ease(b, 0, 0.4); c.translate(215 + ((i * 97) % 570) + 12 * Math.sin(t * 3 + i), 40 + 380 * q); c.rotate(t * 3 + i); box(c, [GOLD, '#7fe08a', '#e2604a', '#5aa7e0'][i % 4], -5, -3, 10, 6, 1); c.restore(); }
}
export function lionCard(c: WinCtx): string {
  const { s, esc } = c, x = s.lion!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('festival')}<b>${esc(t('leo_t'))}</b><p>${esc(t('leo_in'))}</p><div class="aims"><button data-a="film" data-v="${LION_FILM}">${c.icon('Footprints')}<span>${esc(t(x.bars.length ? 'leo_on' : 'leo_go'))}<small>${esc(t('leo_go_s', { a: LION_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'lion', at: -1 }))}">${esc(t('leo_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
