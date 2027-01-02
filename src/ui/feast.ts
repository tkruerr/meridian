// Staatsbankett: runder Tisch im Ballsaal, oben die vier Wünsche als Kärtchen (1000 breit, das Handy zeigt nur etwa 311 bis 689, unten ab 400 liegt am Rechner die Auswahl).

import { FEAST_STAB, FEAST_THREAT, feastCost, wishOk } from '../sim/feast';
import type { FeastWish } from '../sim/types';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, glow, line, oval } from './slips';
import { flag, type WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
type Team = { tag: string; color: readonly number[] };
export const FEAST_FILM = 21; // Platz in FILMS (main.ts)
/** seats: Gäste reihum (-1 frei), next: Platz, der gerade besetzt wird, wish: worum es beim Essen gerade geht */
export interface FeastShot { /** 0 Ballsaal, 1 Schlossgarten, 2 Schiff */ site?: number; own: Team; land: Record<number, Team>; wishes: readonly FeastWish[]; seats: readonly number[]; next: number; what: 'plan' | 'dine' | 'end'; wish?: number; hits?: number }
const INK = '#0b1220', IVORY = '#f4ead2', GOLD = '#e6b93f', SKIN = ['#e8b98c', '#b97f56', '#f0c9a4', '#8a5a3c', '#d9a274'], HAIR = ['#3a2a22', '#15161c', '#b5622c', '#d9d5cc', '#7a4a2a'];
const SEAT: [number, number][] = [[372, 318], [390, 226], [500, 190], [610, 226], [628, 318]], HOST: [number, number] = [500, 372];
const css = (k: readonly number[]): string => `rgb(${k[0]},${k[1]},${k[2]})`;

function diner(c: Ctx, x: number, y: number, look: number, f: string, t: number, mood: -1 | 0 | 1, back = false): void {
  const i = Math.abs(look) % 5, by = mood > 0 ? 3 * Math.abs(Math.sin(t * 5 + look)) : 1.2 * Math.sin(t * 1.5 + look);
  c.save(); c.translate(x, y - by); box(c, '#6b2a2e', -24, -44, 48, 66, 10); box(c, '#8e3a3c', -19, -39, 38, 54, 8);
  c.fillStyle = f; c.beginPath(); c.moveTo(-25, 24); c.quadraticCurveTo(-26, -8, 0, -9); c.quadraticCurveTo(26, -8, 25, 24); c.fill(); if (!back) { c.fillStyle = IVORY; c.beginPath(); c.moveTo(-7, -8); c.lineTo(7, -8); c.lineTo(0, 9); c.fill(); line(c, '#a03a3a', 3, 0, -4, 0, 7); }
  if (!back && i % 2 === 0 && i < 4) { oval(c, HAIR[i], 0, -24, 21, 21); box(c, HAIR[i], -21, -24, 42, 24, 9); } // langes Haar
  oval(c, SKIN[i], 0, -26, 16, 18); c.fillStyle = HAIR[i]; c.beginPath(); if (back) c.ellipse(0, -28, 17, 18, 0, 0, 7); else c.ellipse(0, -35, 17, 11, 0, Math.PI, 0); c.fill();
  if (!back) {
    if (i === 3) for (const d of [-6, 6]) { c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.arc(d, -26, 5, 0, 7); c.stroke(); } if (i === 1 || i === 4) line(c, HAIR[i], 4, -8, -17, 0, -19, 8, -17);
    for (const d of [-6, 6]) { oval(c, '#fff', d, -26, 3.6, t % (3 + i * 0.4) < 0.12 ? 0.5 : 4); oval(c, INK, d, -26, 1.8); if (mood < 0) line(c, INK, 2.4, d - 5, -33 + (d > 0 ? 3 : -1), d + 5, -33 + (d > 0 ? -1 : 3)); }
    c.strokeStyle = '#7a3a2a'; c.lineWidth = 2.2; c.beginPath(); if (mood > 0) c.arc(0, -17, 5, 0.1, 3); else if (mood < 0) c.arc(0, -10, 5, 3.4, 6); else { c.moveTo(-4, -14); c.lineTo(4, -14); } c.stroke();
  }
  c.restore();
}
function ballroom(c: Ctx): void {
  const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#4a2a34'); g.addColorStop(1, '#6e3f42'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 360);
  for (const x of [40, 190, 720, 870]) { box(c, '#caa04a', x - 6, 74, 102, 172, 50); box(c, '#101a34', x, 80, 90, 166, 45); for (let i = 0; i < 6; i++) oval(c, 'rgba(255,255,255,.7)', x + 14 + ((i * 31) % 66), 110 + ((i * 47) % 110), 1.6); line(c, '#caa04a', 3, x + 45, 82, x + 45, 246); line(c, '#caa04a', 3, x, 160, x + 90, 160); for (const d of [0, 1]) { c.fillStyle = '#a03440'; c.beginPath(); c.moveTo(x + (d ? 100 : -10), 66); c.quadraticCurveTo(x + (d ? 66 : 24), 130, x + (d ? 98 : -8), 250); c.lineTo(x + (d ? 118 : -28), 250); c.lineTo(x + (d ? 118 : -28), 66); c.fill(); } }
  c.fillStyle = '#8a5a34'; c.fillRect(-60, 252, 1120, 460); for (let i = 0; i < 14; i++) line(c, 'rgba(60,34,18,.35)', 2, 500 + (i - 6.5) * 50, 252, 500 + (i - 6.5) * 150, 640); box(c, '#caa04a', -60, 246, 1120, 7, 0);
}
/** Gartenfest unter Lampions */
function garden(c: Ctx, t: number, own: string): void {
  const g = c.createLinearGradient(0, -20, 0, 250); g.addColorStop(0, '#2b3f6a'); g.addColorStop(0.6, '#a8708a'); g.addColorStop(1, '#f0b98a'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 330); for (let i = 0; i < 20; i++) oval(c, 'rgba(255,255,255,.6)', (i * 173) % 1000, (i * 47) % 110, 1.5);
  box(c, '#e6d8c0', 330, 120, 340, 128, 2); box(c, '#f4ead2', 440, 96, 120, 152, 2); c.fillStyle = '#6a4a5a'; c.beginPath(); c.moveTo(430, 98); c.lineTo(500, 58); c.lineTo(570, 98); c.fill(); box(c, '#6a4a5a', 322, 112, 116, 10, 2); box(c, '#6a4a5a', 562, 112, 116, 10, 2); for (const x of [346, 390, 460, 520, 584, 628]) for (const y of [136, 186]) box(c, (x + y) % 5 ? '#ffe2a0' : '#7a6a80', x, y, 22, 32, 3);
  c.fillStyle = '#4f7f4c'; c.fillRect(-60, 236, 1120, 480); for (let i = 0; i < 9; i++) if (i % 2) { c.fillStyle = 'rgba(255,255,255,.05)'; c.beginPath(); c.moveTo(500 + (i - 4.5) * 60, 240); c.lineTo(500 + (i - 3.5) * 60, 240); c.lineTo(500 + (i - 3.5) * 180, 720); c.lineTo(500 + (i - 4.5) * 180, 720); c.fill(); }
  for (const [x, y, k] of [[80, 262, 1.3], [226, 250, 0.95], [772, 250, 0.95], [920, 262, 1.3]] as const) { box(c, '#5a3f2a', x - 7 * k, y - 44 * k, 14 * k, 50 * k, 3); for (const [a, b, r] of [[-28, -74, 32], [28, -74, 32], [0, -106, 38]] as const) oval(c, a ? '#2f6a48' : '#3a7a52', x + a * k, y + b * k, r * k); }
  for (let i = 0; i < 24; i++) { const x = ((i * 149) % 1080) - 40, y = 300 + ((i * 83) % 380); if (x > 330 && x < 670 && y < 430) continue; line(c, '#3f6a3e', 2.4, x, y, x, y - 12); oval(c, ['#f4ead2', '#e58fb0', '#ffd36b'][i % 3], x, y - 14, 4.4); }
  const L = ['#e2604a', '#ffd36b', '#5fae8c', '#e58fb0', own]; for (const [y0, d, n] of [[104, 40, 11], [142, 26, 9]] as const) { c.strokeStyle = 'rgba(30,20,30,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(60, y0); c.quadraticCurveTo(500, y0 + d * 2, 940, y0); c.stroke(); for (let i = 0; i < n; i++) { const q = (i + 0.5) / n, x = 60 + 880 * q, y = y0 + 4 * d * q * (1 - q) + 15 + 2 * Math.sin(t * 2 + i); glow(c, 'rgba(255,214,130,.45)', x, y, 30); oval(c, L[i % 5], x, y, 11, 13); oval(c, 'rgba(255,245,200,.6)', x, y, 5, 8); box(c, '#3a2a2a', x - 5, y - 15, 10, 4, 1); } }
}
/** Abendessen auf dem Deck, ringsum das Meer */
function deck(c: Ctx, t: number, own: string): void {
  const g = c.createLinearGradient(0, -20, 0, 210); g.addColorStop(0, '#3a3560'); g.addColorStop(0.55, '#c86a5a'); g.addColorStop(1, '#ffd08a'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 280); glow(c, 'rgba(255,230,160,.8)', 780, 176, 120); oval(c, '#ffe9b0', 780, 178, 40);
  c.fillStyle = '#2a5a7a'; c.fillRect(-60, 178, 1120, 100); for (let i = 0; i < 26; i++) line(c, i % 3 ? 'rgba(255,220,170,.4)' : 'rgba(255,255,255,.4)', 2.6, ((i * 97 + t * 9) % 1120) - 60, 188 + ((i * 13) % 52), ((i * 97 + t * 9) % 1120) - 36, 188 + ((i * 13) % 52)); for (let i = 0; i < 6; i++) line(c, 'rgba(255,235,170,.7)', 3, 780 - 26 + (i % 2) * 8, 186 + i * 8, 780 + 22 - (i % 3) * 9, 186 + i * 8);
  c.fillStyle = '#4a4060'; c.beginPath(); c.moveTo(-60, 180); c.lineTo(60, 142); c.lineTo(170, 164); c.lineTo(270, 152); c.lineTo(350, 180); c.fill(); box(c, '#f4ead2', 196, 116, 12, 42, 1); oval(c, '#ffe9a0', 202, 112, 8);
  for (let i = 0; i < 3; i++) { const x = 380 + i * 90 + 14 * Math.sin(t * 0.5 + i), y = 76 + i * 14 + 5 * Math.sin(t + i), w = 8 * Math.sin(t * 5 + i); c.strokeStyle = '#fdf6e6'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(x - 17, y - w); c.quadraticCurveTo(x - 7, y - 9, x, y); c.quadraticCurveTo(x + 7, y - 9, x + 17, y - w); c.stroke(); }
  // Reling, Rettungsringe, Planken
  c.fillStyle = '#b98a58'; c.fillRect(-60, 252, 1120, 460); for (let i = 0; i < 16; i++) line(c, 'rgba(80,48,24,.4)', 2.4, 500 + (i - 7.5) * 46, 252, 500 + (i - 7.5) * 140, 660); box(c, '#fdf8ea', -60, 246, 1120, 9, 0); for (let x = -40; x < 1060; x += 62) box(c, '#fdf8ea', x, 196, 6, 54, 2); line(c, '#8a5a34', 8, -60, 194, 1060, 194); line(c, '#fdf8ea', 3, -60, 222, 1060, 222);
  for (const x of [150, 850]) { oval(c, '#e2604a', x, 222, 27); for (let i = 0; i < 4; i++) { c.save(); c.translate(x, 222); c.rotate(i * 1.571); box(c, '#fdf8ea', 11, -6, 17, 12, 2); c.restore(); } oval(c, '#2a5a7a', x, 222, 12); }
  for (const x of [26, 966]) { box(c, '#fdf8ea', x - 6, 20, 13, 330, 3); for (let i = 0; i < 4; i++) line(c, 'rgba(90,70,60,.6)', 2, x, 40 + i * 6, x < 500 ? 300 : 700, 194); } line(c, 'rgba(60,40,40,.6)', 2, 26, 30, 500, 62, 966, 30); for (let i = 0; i < 19; i++) { const x = 50 + i * 49, y = 32 + 30 * (1 - Math.abs(x - 500) / 474); c.fillStyle = [own, '#fdf8ea', '#e2604a', '#ffd36b'][i % 4]; c.beginPath(); c.moveTo(x - 13, y); c.lineTo(x + 13, y); c.lineTo(x, y + 21 + 2 * Math.sin(t * 4 + i)); c.fill(); }
}
const heart = (c: Ctx, x: number, y: number, k: number, f: string): void => { c.fillStyle = f; c.beginPath(); c.moveTo(x, y + 9 * k); c.bezierCurveTo(x - 17 * k, y - 3 * k, x - 8 * k, y - 14 * k, x, y - 4 * k); c.bezierCurveTo(x + 8 * k, y - 14 * k, x + 17 * k, y - 3 * k, x, y + 9 * k); c.fill(); };
export function drawFeast(c: Ctx, s: FeastShot, t: number, flag: (l: Team, x: number, y: number, w: number, h: number) => void): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; if (s.site === 1) garden(c, t, css(s.own.color)); else if (s.site === 2) deck(c, t, css(s.own.color)); else ballroom(c);
  // Tisch und Gäste: hinten zuerst
  const w = s.wish === undefined ? undefined : s.wishes[s.wish], good = w ? !!wishOk(w, s.seats) : false, mood = (id: number): -1 | 0 | 1 => (s.what === 'end' ? ((s.hits ?? 0) === s.wishes.length ? 1 : s.wishes.some((x) => (x.a === id || x.b === id) && !wishOk(x, s.seats)) ? -1 : 1) : w && (w.a === id || w.b === id) ? (good ? 1 : -1) : 0);
  const order = Object.keys(s.land).map(Number), draw = (i: number): void => { const [x, y] = SEAT[i], id = s.seats[i] ?? -1; if (id >= 0) diner(c, x, y, order.indexOf(id), css(s.land[id].color), t, mood(id)); else { box(c, '#6b2a2e', x - 24, y - 44, 48, 66, 10); box(c, '#8e3a3c', x - 19, y - 39, 38, 54, 8); if (i === s.next) { const q = 0.55 + 0.45 * Math.sin(t * 5); c.strokeStyle = `rgba(255,211,107,${q})`; c.lineWidth = 4; c.beginPath(); c.roundRect(x - 28, y - 48, 56, 74, 12); c.stroke(); c.fillStyle = '#ffd36b'; c.font = '700 30px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', x, y - 14); } } };
  draw(2); draw(1); draw(3);
  oval(c, 'rgba(0,0,0,.3)', 500, 316, 134, 72); oval(c, '#d8cdb6', 500, 304, 128, 70); oval(c, '#fbf6ea', 500, 296, 128, 68); c.strokeStyle = GOLD; c.lineWidth = 2; c.beginPath(); c.ellipse(500, 296, 118, 60, 0, 0, 7); c.stroke();
  [...SEAT, HOST].forEach(([x, y], i) => { const px = 500 + (x - 500) * 0.7, py = 296 + (y - (i === 5 ? 14 : 0) - 288) * 0.56, id = s.seats[i] ?? -1; oval(c, '#d5dbe4', px, py + 2, 17, 9); oval(c, '#fff', px, py, 17, 9); oval(c, s.what === 'plan' ? '#eef1f5' : '#e08a3a', px, py, 11, 5.5); if (s.what !== 'plan') for (let q = 0; q < 2; q++) { const u = (t * 0.4 + q / 2 + i * 0.13) % 1; oval(c, `rgba(255,255,255,${0.35 * (1 - u)})`, px + 4 * Math.sin(u * 6 + i), py - 6 - 20 * u, 3 + 4 * u); } if (id >= 0) flag(s.land[id], px - 12, py - 26, 24, 15); });
  for (const x of [482, 518]) { box(c, '#c8483e', x - 3, 262, 6, 24, 2); oval(c, GOLD, x, 288, 9, 4); oval(c, '#ffcf5a', x, 256 + Math.sin(t * 9 + x), 3.4, 7); glow(c, 'rgba(255,210,110,.45)', x, 256, 40); } oval(c, '#5f9a4c', 500, 288, 13, 7); for (const [x, y] of [[492, 284], [500, 280], [508, 285]]) oval(c, '#e58fb0', x, y, 5);
  draw(0); draw(4); diner(c, HOST[0], HOST[1], 2, css(s.own.color), t, 0, true); c.fillStyle = GOLD; c.beginPath(); const hy = HOST[1] - 46; c.moveTo(484, hy); c.lineTo(482, hy - 16); c.lineTo(491, hy - 8); c.lineTo(500, hy - 19); c.lineTo(509, hy - 8); c.lineTo(518, hy - 16); c.lineTo(516, hy); c.fill();
  // Was beim Essen geschieht: Erbsen fliegen oder Herzen steigen auf
  if (w && s.what === 'dine') {
    const at = (id: number): [number, number] => { const i = s.seats.indexOf(id); return i < 0 ? HOST : SEAT[i]; }, [ax, ay] = at(w.a), [bx, by] = w.b === undefined ? HOST : at(w.b);
    if (good) for (let i = 0; i < 6; i++) { const u = (t * 0.45 + i / 6) % 1; c.globalAlpha = 1 - u; heart(c, (i % 2 ? ax : bx) + 16 * Math.sin(u * 5 + i), (i % 2 ? ay : by) - 50 - 46 * u, 0.8, '#ff6f86'); } else if (w.k === 'feud') for (let i = 0; i < 12; i++) { const u = (t * 0.9 + i / 12) % 1, z = i % 2 ? u : 1 - u; oval(c, [['#e08a3a', '#7ec850'], ['#e2506a', '#fff4e0'], ['#ffd84a', '#f08a70']][s.site ?? 0][i % 3 ? 1 : 0], ax + (bx - ax) * z, ay - 24 + (by - ay) * z - 60 * Math.sin(Math.PI * u), s.site ? 6 : 4.4); } else for (const [x, y] of w.b === undefined ? [[ax, ay]] : [[ax, ay], [bx, by]]) for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; oval(c, `rgba(150,190,240,${1 - u})`, x + (i % 2 ? 9 : -9), y - 20 + 26 * u, 3, 4.6); }
    c.globalAlpha = 1;
  }
  // Wünsche als Kärtchen, sobald beide sitzen mit Haken oder Kreuz
  s.wishes.forEach((x, i) => {
    const px = 336 + i * 84, y = 52, ok = wishOk(x, s.seats), on = s.wish === i, pop = on ? 3 * Math.sin(t * 6) : 0; box(c, on ? GOLD : ok === undefined ? '#2a1a22' : ok ? '#2f8a4c' : '#b23a2e', px - 2, y - 2 - pop, 80, 44, 8); box(c, '#f8f2e2', px, y - pop, 76, 40, 7); flag(s.land[x.a], px + 5, y + 6 - pop, 24, 16); if (x.b !== undefined) flag(s.land[x.b], px + 47, y + 6 - pop, 24, 16); else { c.fillStyle = '#c8952a'; c.beginPath(); c.moveTo(px + 50, y + 22 - pop); c.lineTo(px + 48, y + 6 - pop); c.lineTo(px + 54, y + 13 - pop); c.lineTo(px + 59, y + 4 - pop); c.lineTo(px + 64, y + 13 - pop); c.lineTo(px + 70, y + 6 - pop); c.lineTo(px + 68, y + 22 - pop); c.fill(); }
    const mx = px + 38, my = y + 14 - pop; if (x.k === 'feud') { c.fillStyle = '#d9402f'; c.beginPath(); c.moveTo(mx + 3, my - 10); c.lineTo(mx - 6, my + 2); c.lineTo(mx, my + 2); c.lineTo(mx - 3, my + 11); c.lineTo(mx + 6, my - 2); c.lineTo(mx, my - 2); c.fill(); } else heart(c, mx, my + 1, 0.62, '#e8506a');
    if (ok !== undefined) { oval(c, ok ? '#2f8a4c' : '#b23a2e', mx, y + 33 - pop, 7); if (ok) line(c, '#fff', 2.2, mx - 3, y + 33 - pop, mx - 1, y + 36 - pop, mx + 4, y + 30 - pop); else { line(c, '#fff', 2.2, mx - 3, y + 30 - pop, mx + 3, y + 36 - pop); line(c, '#fff', 2.2, mx + 3, y + 30 - pop, mx - 3, y + 36 - pop); } } else line(c, '#c9bda0', 2.4, mx - 8, y + 33 - pop, mx + 8, y + 33 - pop);
  });
  if (s.what === 'end' && s.hits === s.wishes.length) for (let i = 0; i < 40; i++) { const q = (t * 0.2 + i * 0.137) % 1; c.save(); c.translate((i * 157) % 1000 + 14 * Math.sin(t * 2 + i), 30 + 460 * q); c.rotate(t * 3 + i); box(c, [GOLD, '#d9483a', '#5fa8d8', IVORY][i % 4], -4, -6, 8, 12, 1); c.restore(); }
  c.restore();
}
export const wishText = (w: FeastWish, name: (c: number) => string): string => t('fst_w_' + w.k, { a: name(w.a), b: w.b === undefined ? '' : name(w.b) });
export function feastCard(c: WinCtx): string {
  const { s, esc } = c, x = s.feast!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('summit', 'play:feast')}<b>${esc(t('fst_t'))}</b><p>${esc(t('fst_in' + (x.site || '')))}</p><ul class="clues seating">${x.wishes.map((w) => `<li class="${w.k}"><i>${flag(c, w.a)}${c.icon(w.k === 'feud' ? 'Swords' : w.k === 'pal' ? 'Heart' : 'Crown')}${flag(c, w.b ?? s.player)}</i><span>${esc(wishText(w, c.name))}</span></li>`).join('')}</ul><div class="aims"><button data-a="film" data-v="${FEAST_FILM}">${c.icon('Users')}<span>${esc(t('fst_go'))}<small>${esc(t('fst_go_s', { v: c.fmt(feastCost(s)), a: FEAST_STAB, b: FEAST_THREAT }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'feast', seats: [] }))}">${esc(t('fst_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
