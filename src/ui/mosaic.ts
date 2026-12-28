// Das alte Mosaik im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795; am Rechner beginnt der Text bei y 380): fünf mal fünf Felder, links und oben die Zahlen.
// Beim zweiten Mal ist es ein Hochhaus bei Nacht, dessen Fenster ein Leuchtbild ergeben.

import { MOSAIC_N, MOSAIC_STAB, mosaicCells, mosaicCol, mosaicRow, type MosaicId } from '../sim/mosaic';
import { topicHtml } from './art';
import { figure } from './folk';
import { t as say } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const MOSAIC_FILM = 171; // Platz in FILMS (main.ts)
/** set: gelegte Steine, miss: Fehlgriffe (Felder zeilenweise), last: zuletzt angetippt; done: Bild fertig */
export interface MosaicShot { /** 1: Leuchtbild am Hochhaus */ kit?: number; what: 'scene' | 'play' | 'done' | 'end'; pic: MosaicId; other?: MosaicId; set?: readonly number[]; miss?: readonly number[]; last?: number; n?: number }
const C = 53, X0 = 382, Y0 = 114, TONE: Record<MosaicId, readonly [string, string]> = {
  crown: ['#f0b83a', '#ffd97a'], tree: ['#4a9a5a', '#7ac47a'], cup: ['#4a86c8', '#8ab8e8'], fish: ['#e8784a', '#ffb07a'], plane: ['#5a9ac8', '#a8d4ec'], flag: ['#d8483e', '#f08a78'], heart: ['#d8404e', '#f48a92'], house: ['#c86a42', '#f0a070'], anchor: ['#3a6aa0', '#7aa8d8'], mushroom: ['#d8503e', '#f4c8a0'], umbrella: ['#8a5ab8', '#c09ae0'], cat: ['#d8903a', '#f8c880'], bell: ['#e0a830', '#ffdc80'], key: ['#d8a83a', '#fbe09a'], duck: ['#f0c03a', '#ffe48a'], note: ['#3f9a94', '#8ad4cc'],
};
export const mosaicSpot = (i: number): readonly [number, number, number, number] => [X0 + C * (i % MOSAIC_N), Y0 + C * Math.floor(i / MOSAIC_N), C, C];
const poly = (c: Ctx, f: string, ...q: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.fill(); };
/** Gewölbekeller mit Lampen, Sand und Werkzeug */
function cellar(c: Ctx, t: number): void {
  box(c, '#5c4a5c', -60, -60, 1120, 420, 0); for (let y = 0; y < 8; y++) for (let x = 0; x < 13; x++) box(c, ['#6e5a68', '#665264', '#76626c'][(x * 5 + y * 3) % 3], x * 88 - 60 + (y % 2) * 44, -50 + y * 46, 83, 41, 6); c.strokeStyle = '#4a3a4e'; c.lineWidth = 24; for (const x of [80, 500, 920]) { c.beginPath(); c.arc(x, 210, 208, Math.PI, 0); c.stroke(); }
  box(c, '#c8a070', -60, 306, 1120, 400, 0); for (let i = 0; i < 40; i++) oval(c, i % 2 ? 'rgba(255,230,180,.3)' : 'rgba(110,70,50,.2)', (i * 263) % 1000, 318 + ((i * 71) % 230), 20, 5);
  for (const x of [250, 750]) { const f = 1 + 0.06 * Math.sin(t * 7 + x); line(c, '#3a2c34', 4, x, -60, x, 74); glow(c, 'rgba(255,210,120,.62)', x, 96, 190 * f); poly(c, '#3a2c34', x - 24, 88, x - 10, 72, x + 10, 72, x + 24, 88); oval(c, '#fff0b8', x, 92, 12, 9); }
}
/** Nächtliche Stadt, davor das Hochhaus */
function town(c: Ctx, t: number): void {
  const g = c.createLinearGradient(0, -60, 0, 400); g.addColorStop(0, '#121a3e'); g.addColorStop(1, '#5a4a7c'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 520); for (let i = 0; i < 50; i++) { c.globalAlpha = 0.4 + 0.4 * Math.sin(t * 2 + i); oval(c, '#fff4d8', (i * 197) % 1000, (i * 61) % 190, 1.7); } c.globalAlpha = 1; oval(c, '#fff0c8', 824, 66, 26);
  for (let i = 0; i < 13; i++) { const x = -40 + i * 84, h = 90 + ((i * 53) % 90); box(c, i % 2 ? '#2c2c56' : '#34335f', x, 360 - h, 78, h, 2); for (let q = 0; q < 6; q++) if ((i * 3 + q * 5) % 4) box(c, '#e8b868', x + 12 + (q % 2) * 32, 372 - h + Math.floor(q / 2) * 28, 14, 14, 1); }
  box(c, '#2a2a44', -60, 356, 1120, 400, 0); box(c, '#3c3a56', -60, 356, 1120, 10, 0); for (let i = 0; i < 10; i++) box(c, '#e8d8a0', -40 + i * 112, 402, 56, 5, 2);
}
function stone(c: Ctx, id: MosaicId, i: number, pop: number): void { // vier Splitter je Feld, wie gelegt
  const x = X0 + C * (i % MOSAIC_N), y = Y0 + C * Math.floor(i / MOSAIC_N), [a, b] = TONE[id], k = pop; c.save(); c.translate(x + C / 2, y + C / 2); c.scale(k, k); box(c, 'rgba(60,40,30,.45)', -C / 2 + 2, -C / 2 + 4, C - 4, C - 4, 4);
  for (let q = 0; q < 4; q++) { const d = (i * 7 + q * 3) % 3; box(c, d === 1 ? b : a, -C / 2 + 3 + (q % 2) * 24, -C / 2 + 3 + (q > 1 ? 24 : 0), 22.5, 22.5, 3.5); if (d === 2) box(c, 'rgba(255,255,255,.18)', -C / 2 + 3 + (q % 2) * 24, -C / 2 + 3 + (q > 1 ? 24 : 0), 22.5, 22.5, 3.5); box(c, 'rgba(255,255,255,.35)', -C / 2 + 6 + (q % 2) * 24, -C / 2 + 5.5 + (q > 1 ? 24 : 0), 12, 3, 1.5); } c.restore();
}
function pane(c: Ctx, i: number, lit: boolean, pop: number, t: number): void { // Fenster; hinter hellen Scheiben winkt jemand
  const x = X0 + C * (i % MOSAIC_N) + 5, y = Y0 + C * Math.floor(i / MOSAIC_N) + 5, w = C - 10; box(c, '#7a6a80', x - 2, y - 2, w + 4, w + 4, 3); if (!lit) { box(c, '#262a4c', x, y, w, w, 2); poly(c, 'rgba(140,160,220,.14)', x, y + 20, x + 20, y, x + 32, y, x, y + 32); return; }
  c.globalAlpha = pop; box(c, '#ffd668', x, y, w, w, 2); box(c, '#fff0b0', x + 3, y + 3, w - 6, 15, 2); if (i % 3 === 0) { oval(c, '#7a5240', x + 21, y + 26, 6, 7); box(c, '#7a5240', x + 12, y + 32, 18, 11, 4); line(c, '#7a5240', 3.4, x + 29, y + 35, x + 35 + 2 * Math.sin(t * 5 + i), y + 24); } else if (i % 3 === 1) { box(c, '#6a8a5a', x + 27, y + 24, 6, 12, 3); box(c, '#b8603a', x + 25, y + 34, 10, 9, 2); } c.globalAlpha = 1; line(c, '#8a6a58', 2.4, x + w / 2, y, x + w / 2, y + w);
}
function clue(c: Ctx, kit: number | undefined, l: readonly number[], x: number, y: number, down: boolean, ok: boolean, hot: boolean): void {
  c.font = '700 25px "Barlow Semi Condensed", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = ok ? (kit ? '#7a86b8' : '#a08c74') : hot ? '#ffe07a' : '#fff4dc';
  l.forEach((n, i) => { const o = (l.length - 1 - i) * (down ? 24 : 23); c.fillText(ok && n ? '✓' : String(n), down ? x : x - o, down ? y - o : y); });
}
function boardOf(c: Ctx, s: MosaicShot, t: number, b: number): void {
  const kit = s.kit, cells = mosaicCells(s.pic), set = s.set ?? [], miss = s.miss ?? [], S = C * MOSAIC_N, done = s.what === 'done';
  if (kit) { box(c, '#4a4260', X0 - 96, 34, S + 116, 700, 6); box(c, '#5a5074', X0 - 96, 34, S + 116, 16, 4); box(c, '#3a3450', X0 - 8, Y0 - 6, S + 16, S + 12, 3); for (const x of [X0 - 40, X0 + 150]) { line(c, '#4a4260', 5, x, 34, x, 6); oval(c, Math.sin(t * 3) > 0 ? '#ff6a5a' : '#8a3a3a', x, 5, 5); } }
  else { box(c, '#4a3830', X0 - 100, 40, S + 124, S + 92, 8); box(c, '#7a5e4a', X0 - 94, 46, S + 112, S + 80, 6); box(c, '#d8c4a0', X0 - 5, Y0 - 5, S + 10, S + 10, 3); }
  const hit = s.last ?? -1; for (let i = 0; i < cells.length; i++) {
    const pop = i === hit && set.includes(i) ? 0.55 + 0.45 * ease(b, 0, 0.16) + 0.12 * Math.sin(Math.min(1, b / 0.3) * Math.PI) : 1, [x, y] = mosaicSpot(i);
    if (kit) pane(c, i, set.includes(i), i === hit ? ease(b, 0, 0.2) : 1, t); else if (set.includes(i)) stone(c, s.pic, i, pop); else if (!done) box(c, (i + Math.floor(i / 5)) % 2 ? '#b0967e' : '#b99f86', x + 2, y + 2, C - 4, C - 4, 3); else box(c, '#efe4cc', x + 2, y + 2, C - 4, C - 4, 3);
    if (miss.includes(i) && !done) { const wob = i === hit ? 4 * Math.sin(b * 40) * Math.max(0, 1 - b * 2) : 0; if (kit) { c.fillStyle = '#a8b4e8'; c.font = '700 21px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Zz', x + C / 2 + wob, y + C / 2); } else for (const d of [-1, 1]) line(c, '#a8604a', 5, x + 17 + wob, y + C / 2 - d * 10, x + C - 17 + wob, y + C / 2 + d * 10); }
  }
  if (!done) for (let q = 0; q < MOSAIC_N; q++) { const full = (v: number[]): boolean => v.every((i) => !cells[i] || set.includes(i)), five = [0, 1, 2, 3, 4], row = five.map((i) => q * MOSAIC_N + i), col = five.map((i) => i * MOSAIC_N + q); clue(c, kit, mosaicRow(cells, q), X0 - 24, Y0 + C * (q + 0.5) + 1, false, full(row), row.includes(hit)); clue(c, kit, mosaicCol(cells, q), X0 + C * (q + 0.5), Y0 - 24, true, full(col), col.includes(hit)); }
  else { glow(c, kit ? 'rgba(255,220,120,.3)' : 'rgba(255,240,190,.4)', X0 + S / 2, Y0 + S / 2, 260); const u = (t * 0.4) % 1.6; c.save(); c.beginPath(); c.rect(X0, Y0, S, S); c.clip(); poly(c, 'rgba(255,255,255,.22)', X0 - 120 + u * 400, Y0, X0 - 70 + u * 400, Y0, X0 - 170 + u * 400, Y0 + S, X0 - 220 + u * 400, Y0 + S); c.restore(); }
}
/** Die Ausgräberin mit Pinsel oder der Hausmeister mit Telefon */
function helper(c: Ctx, kit: number | undefined, x: number, y: number, k: number, t: number, up: number, oh = false): void {
  figure(c, x, y, k, kit ? { coat: '#4a6a9a', skin: '#d8a078', hair: '#5a4a44', up, mood: oh ? 'oh' : 'glad', i: 0, hat: '#3a4a70' } : { coat: '#c89a4a', skin: '#8a5a3c', hair: '#2a1c18', up, mood: oh ? 'oh' : 'glad', i: 0, hat: '#d8b878' });
  if (kit) { box(c, '#2a2c38', x + 15 * k, y - (52 + 40 * up) * k, 9 * k, 17 * k, 2 * k); oval(c, '#8ae0c0', x + 19.5 * k, y - (44 + 40 * up) * k, 2.4 * k); } else { line(c, '#7a5030', 4 * k, x + 18 * k, y - (36 + 60 * up) * k, x + 27 * k, y - (52 + 60 * up) * k); box(c, '#f0e0c0', x + 24 * k, y - (62 + 60 * up) * k, 9 * k, 11 * k, 2 * k); } void t;
}
/** Kleine Fassung eines fertigen Bildes für Anfang und Ende */
function small(c: Ctx, kit: number | undefined, id: MosaicId, x: number, y: number, k: number, part: number): void {
  const cells = mosaicCells(id), [a, b] = TONE[id]; box(c, kit ? '#4a4260' : '#7a5e4a', x - 8 * k, y - 8 * k, 116 * k, 116 * k, 4); cells.forEach((v, i) => { const on = v && (i * 7) % 25 < part * 25, px = x + (i % 5) * 20 * k, py = y + Math.floor(i / 5) * 20 * k; box(c, kit ? (on ? '#ffd668' : '#262a4c') : on ? (i % 2 ? a : b) : '#d8c8a8', px + k, py + k, 18 * k, 18 * k, 2); });
}
export function drawMosaic(c: Ctx, s: MosaicShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const kit = s.kit; if (kit) town(c, t); else cellar(c, t);
  if (s.what === 'scene') { small(c, kit, s.pic, 400, 168, 1.9, 0.35); helper(c, kit, 330, 420, 1.7, t, 0.5 + 0.3 * Math.sin(t * 3)); figure(c, 668, 420, 1.6, { coat: '#e0483c', skin: '#f0c8a0', hair: '#4a3020', up: 0.2, mood: 'oh', i: 0 }); if (!kit) for (const [x, y] of [[420, 398], [460, 410], [560, 402], [598, 414]]) box(c, TONE[s.pic][x % 2], x, y, 15, 12, 2); }
  else if (s.what === 'end') { small(c, kit, s.pic, 330, 172, 1.45, 1); if (s.other) small(c, kit, s.other, 522, 172, 1.45, 1); helper(c, kit, 290, 424, 1.6, t, 0.8 + 0.15 * Math.sin(t * 6)); figure(c, 714, 424, 1.6, { coat: '#e0483c', skin: '#f0c8a0', hair: '#4a3020', up: 0.8 + 0.15 * Math.sin(t * 6 + 1), mood: 'glad', i: 0 }); for (let i = 0; i < 10 * (s.n ?? 1); i++) { const u = (t * 0.3 + i / 17) % 1; box(c, ['#ffb45a', '#ff7a6a', '#8ad0c8', '#ffe08a'][i % 4], 230 + ((i * 131) % 540) + 12 * Math.sin(t * 3 + i), 390 * u - 20, 7, 10, 1); } }
  else { const bad = (s.miss ?? []).includes(s.last ?? -1) && b < 1.4; helper(c, kit, 740, 392, 1.5, t, s.what === 'done' ? 0.8 + 0.15 * Math.sin(t * 6) : 0.25 + 0.1 * Math.sin(t * 2), bad); boardOf(c, s, t, b); }
  c.restore();
}
export function mosaicCard(c: WinCtx): string {
  const { s, esc } = c, x = s.mosaic!, k = x.kit ? '_1' : '';
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'windowpic' : 'mosaic', 'play:mosaic')}<b>${esc(say('mos_t' + k))}</b><p>${esc(say('mos_in' + k))}</p><div class="aims"><button data-a="film" data-v="${MOSAIC_FILM}">${c.icon('Play')}<span>${esc(say('mos_go' + k))}<small>${esc(say('mos_go_s', { a: MOSAIC_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'mosaic', oops: null }))}">${esc(say('mos_no' + k))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
