// Kofferpacken im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; am Rechner beginnt der Text bei y 380): ein Schlafzimmer im Palast,
// links liegen die gefalteten Sachen auf dem Bett, rechts steht der offene Koffer. Jedes Teil hat Farbe, Muster und einen goldenen Knopf, der sagt, wo es hinkommt.

import { type CaseSet, SUITCASE_STAB, suitcaseBegun, suitcaseSet } from '../sim/suitcase';
import { topicHtml } from './art';
import { figure } from './folk';
import { t as say } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const SUITCASE_FILM = 97; // Platz in FILMS (main.ts)
/** pack: spots je Teil, held gewähltes Teil, last frisch gelegt; shut: Koffer voll; n: Ergebnis am Ende */
export interface SuitcaseShot { what: 'scene' | 'pack' | 'end'; seed: number; round: number; spots?: readonly number[]; held?: number; last?: number; shut?: boolean; n?: number }
const COL = ['#c4523c', '#3f7aa6', '#dba63c', '#4a8a6a', '#8a5a94', '#d88a9a'], CX = 612, CY = 212, G = 58, DOT = '#ffe08a';
const corner = (m: CaseSet): [number, number] => [CX - (m.w * G) / 2, CY - (m.h * G) / 2];
/** Tippfläche eines Feldes im Koffer und eines Teils auf dem Bett */
export const slotSpot = (m: CaseSet, i: number): readonly [number, number, number, number] => { const [x, y] = corner(m); return [x + (i % m.w) * G, y + Math.floor(i / m.w) * G, G, G]; };
export const partSpot = (m: CaseSet, i: number): readonly [number, number, number, number] => { const h = m.parts.length > 4 ? 92 : 132; return [220 + (i % 2) * 112, 78 + Math.floor(i / 2) * h, 108, h - 4]; };
/** Ein Teil als gefalteter Stoff: Felder verschmelzen, darauf ein Muster und der Knopf */
function cloth(c: Ctx, cells: readonly (readonly [number, number])[], x: number, y: number, g: number, kind: number, dot: boolean): void {
  const has = (a: number, b: number): boolean => cells.some(([u, v]) => u === a && v === b), f = COL[kind], e = g * 0.05; c.save(); c.fillStyle = f; c.beginPath();
  for (const [u, v] of cells) { const px = x + u * g, py = y + v * g, r = g * 0.2, l = has(u - 1, v), q = has(u + 1, v), o = has(u, v - 1), d = has(u, v + 1); c.roundRect(px + (l ? 0 : e), py + (o ? 0 : e), g - (l ? 0 : e) - (q ? 0 : e) + 0.6, g - (o ? 0 : e) - (d ? 0 : e) + 0.6, [l || o ? 0 : r, q || o ? 0 : r, q || d ? 0 : r, l || d ? 0 : r]); } c.fill(); c.clip();
  c.strokeStyle = c.fillStyle = 'rgba(255,246,222,.34)'; c.lineWidth = g * 0.09; const us = cells.map((q) => q[0]), vs = cells.map((q) => q[1]), a = x + Math.min(...us) * g, b = y + Math.min(...vs) * g, w = (Math.max(...us) - Math.min(...us) + 1) * g, h = (Math.max(...vs) - Math.min(...vs) + 1) * g;
  if (kind === 0 || kind === 4) for (let i = 0; i * g * 0.33 < (kind ? h : w); i++) { const q = (i + 0.5) * g * 0.33; c.beginPath(); if (kind) { c.moveTo(a, b + q); c.lineTo(a + w, b + q); } else { c.moveTo(a + q, b); c.lineTo(a + q, b + h); } c.stroke(); }
  else if (kind === 1 || kind === 5) { for (let i = 0; i * g * 0.33 < h; i++) for (let j = 0; j * g * 0.33 < w; j++) { c.beginPath(); c.arc(a + (j + (i % 2 ? 0.9 : 0.4)) * g * 0.33, b + (i + 0.5) * g * 0.33, g * (kind === 1 ? 0.055 : 0.08), 0, 7); c.fill(); } } else for (let i = -8; i * g * 0.4 < w + h; i++) { c.beginPath(); c.moveTo(a + i * g * 0.4, b); c.lineTo(a + i * g * 0.4 + h, b + h); if (kind === 3) { c.moveTo(a + i * g * 0.4 + h, b); c.lineTo(a + i * g * 0.4, b + h); } c.lineWidth = g * 0.05; c.stroke(); } c.restore();
  c.strokeStyle = 'rgba(30,22,34,.7)'; c.lineWidth = Math.max(1.6, g * 0.045); for (const [u, v] of cells) { const px = x + u * g, py = y + v * g; c.beginPath(); if (!has(u - 1, v)) { c.moveTo(px + e, py + g * 0.14); c.lineTo(px + e, py + g * 0.86); } if (!has(u + 1, v)) { c.moveTo(px + g - e, py + g * 0.14); c.lineTo(px + g - e, py + g * 0.86); } if (!has(u, v - 1)) { c.moveTo(px + g * 0.14, py + e); c.lineTo(px + g * 0.86, py + e); } if (!has(u, v + 1)) { c.moveTo(px + g * 0.14, py + g - e); c.lineTo(px + g * 0.86, py + g - e); } c.stroke(); }
  if (dot) { const [px, py] = [x + g / 2, y + g / 2]; oval(c, 'rgba(30,20,30,.55)', px, py + g * 0.03, g * 0.18, g * 0.18); oval(c, DOT, px, py, g * 0.15, g * 0.15); oval(c, '#fff8e0', px - g * 0.04, py - g * 0.05, g * 0.05, g * 0.045); }
}
function room(c: Ctx): void {
  box(c, '#5c4a66', -60, -60, 1120, 420, 0); for (let i = 0; i < 12; i++) box(c, 'rgba(255,220,190,.05)', -60 + i * 96, -60, 48, 420, 0); box(c, '#7a5238', -60, 322, 1120, 460, 0); for (let i = 0; i < 6; i++) line(c, 'rgba(30,18,14,.25)', 3, -60, 366 + i * 46, 1060, 366 + i * 46);
  box(c, '#3a2c3c', 24, 56, 130, 178, 6); box(c, '#d88a5a', 32, 64, 114, 162, 2); oval(c, '#ffe0a0', 92, 158, 25, 25); c.fillStyle = '#4a4a6a'; c.beginPath(); c.moveTo(32, 200); c.lineTo(70, 172); c.lineTo(104, 196); c.lineTo(146, 168); c.lineTo(146, 226); c.lineTo(32, 226); c.fill(); line(c, '#3a2c3c', 5, 89, 64, 89, 226); for (const x of [14, 164]) { c.fillStyle = '#a84a48'; c.beginPath(); c.moveTo(x - 16, 44); c.lineTo(x + 16, 44); c.quadraticCurveTo(x + 6, 150, x + 18, 262); c.lineTo(x - 18, 262); c.fill(); }
  box(c, '#6a4430', 850, 80, 130, 270, 6); box(c, '#7e5238', 860, 92, 52, 246, 3); box(c, '#7e5238', 918, 92, 52, 246, 3); for (const x of [905, 925]) oval(c, '#e0b850', x, 214, 4.4, 4.4); glow(c, 'rgba(255,214,140,.5)', 500, 60, 330);
}
function bed(c: Ctx): void { box(c, '#4a3040', 196, 52, 256, 314, 14); box(c, '#e8dcc8', 206, 62, 236, 294, 10); box(c, '#cdbfae', 206, 62, 236, 20, 8); for (let i = 0; i < 5; i++) line(c, 'rgba(140,110,120,.16)', 3, 214, 122 + i * 52, 434, 112 + i * 52); }
function trunk(c: Ctx, m: CaseSet): void {
  const [x, y] = corner(m), w = m.w * G, h = m.h * G; box(c, 'rgba(12,10,22,.4)', x - 14, y - 6, w + 36, h + 34, 12); box(c, '#8a5434', x - 18, y - 18, w + 36, h + 36, 14); box(c, '#b0744a', x - 14, y - 15, w + 28, 7, 4); for (const [a, b] of [[x - 18, y - 18], [x + w - 4, y - 18], [x - 18, y + h - 4], [x + w - 4, y + h - 4]]) box(c, '#e0b850', a, b, 22, 22, 6);
  box(c, '#3c2c3a', x - 4, y - 4, w + 8, h + 8, 5); for (let i = 0; i < m.w * m.h; i++) box(c, '#6a5262', x + (i % m.w) * G + 2, y + Math.floor(i / m.w) * G + 2, G - 4, G - 4, 5); c.strokeStyle = '#3a2620'; c.lineWidth = 8; c.beginPath(); c.arc(CX, y + h + 20, 22, 0.15, Math.PI - 0.15); c.stroke();
}
export function drawSuitcase(c: Ctx, s: SuitcaseShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const m = suitcaseSet(s.seed, s.round); room(c);
  if (s.what === 'pack') {
    const spots = s.spots ?? m.home, [x, y] = corner(m), fine = spots.map((at, i) => (at >= 0 ? i : -1)).filter((i) => i >= 0); bed(c); trunk(c, m);
    m.parts.forEach((q, i) => { if (spots[i] >= 0) return; const [px, py, w, h] = partSpot(m, i), us = q.map((v) => v[0]), vs = q.map((v) => v[1]), a = Math.min(...us), cw = Math.max(...us) - a + 1, ch = Math.max(...vs) + 1, g = Math.min(m.parts.length > 4 ? 30 : 38, (w - 14) / cw, (h - 14) / ch), on = s.held === i, up = on ? 3 + 2 * Math.sin(t * 5) : 0, X = px + (w - cw * g) / 2 - a * g, Y = py + (h - ch * g) / 2 - up; if (on) { glow(c, 'rgba(255,214,110,.95)', px + w / 2, py + h / 2, 70); c.strokeStyle = '#d8902a'; c.lineWidth = 3.4; c.beginPath(); c.roundRect(px + 2, py + 2, w - 4, h - 4, 10); c.stroke(); } c.save(); c.translate(3, 4 + up); c.globalAlpha = 0.22; for (const [u, v] of q) box(c, '#1a1020', X + u * g, Y + v * g, g, g, 3); c.restore(); cloth(c, q, X, Y, g, i, true); });
    for (const i of fine) { const drop = i === s.last ? 1 - ease(b, 0, 0.25) : 0, at = spots[i], sx = x + (at % m.w) * G, sy = y + Math.floor(at / m.w) * G - 26 * drop - (s.shut ? 3 * Math.abs(Math.sin(t * 6 + i)) : 0); cloth(c, m.parts[i], sx, sy, G, i, false); }
    if (s.shut) for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = 110 + 70 * ease(b, 0, 0.8); c.globalAlpha = 1 - ease(b, 0.8, 1.6); oval(c, i % 2 ? '#ffd27a' : '#fff0c8', CX + r * 1.25 * Math.cos(a), CY + r * Math.sin(a), 5, 5); } c.globalAlpha = 1;
  } else {
    const end = s.what === 'end', n = s.n ?? 1; const lid = (x: number, y: number, k: number, col: string, burst: boolean): void => { c.save(); c.translate(x, y); c.scale(k, k); oval(c, 'rgba(0,0,0,.3)', 0, 3, 66, 9); if (burst) { for (let i = 0; i < 5; i++) cloth(c, [[0, 0], [0, 1]], -58 + i * 24, -96 + (i % 2) * 8 + 2 * Math.sin(t * 4 + i), 20, i, false); } c.strokeStyle = '#3a2620'; c.lineWidth = 7; c.beginPath(); c.arc(0, -80, 16, Math.PI, 0); c.stroke(); box(c, col, -60, -80, 120, 80, 9); for (const d of [-36, 26]) box(c, 'rgba(40,24,20,.4)', d, -80, 10, 80, 0); for (const d of [-60, 42]) { box(c, '#e0b850', d, -80, 18, 16, 5); box(c, '#e0b850', d, -16, 18, 16, 5); } box(c, '#f0e4c8', -14, -52, 28, 22, 3); oval(c, '#c4523c', 0, -41, 7, 7); c.restore(); };
    if (!end) { box(c, '#4a3040', 330, 196, 340, 160, 14); box(c, '#e8dcc8', 340, 206, 320, 120, 10); box(c, '#a84a48', 340, 276, 320, 72, 8); m.parts.forEach((q, i) => cloth(c, q, 372 + i * 74, 222 + (i % 2) * 14, 21, i, false)); lid(724, 398, 1.2, '#8a5434', false); figure(c, 270, 404, 1.45, { coat: '#3f6f9e', skin: '#d8a078', hair: '#6a4028', up: 0.95, mood: 'oh', i: 0 }); }
    else { lid(560, 398, 1.35, '#8a5434', n < 2); lid(712, 402, 1.05, '#3f6a7a', false); figure(c, n < 2 ? 560 : 330, n < 2 ? 398 - 108 + 2 * Math.sin(t * 7) : 404, 1.4, { coat: '#3f6f9e', skin: '#d8a078', hair: '#6a4028', up: n < 2 ? 0.5 : 0.85, mood: n < 2 ? 'oh' : 'glad', i: 0 }); if (n > 1) for (let i = 0; i < 8 * n; i++) { const u = (t * 0.45 + i / 13) % 1; box(c, COL[i % 6], 210 + ((i * 137) % 580), 50 + 330 * u, 7, 10, 1); } }
  }
  c.restore();
}
/** Kleines Bild des Teils für den Knopf */
export function partHtml(m: CaseSet, i: number): string { const q = m.parts[i], a = Math.min(...q.map((v) => v[0])), w = Math.max(...q.map((v) => v[0])) - a + 1, h = Math.max(...q.map((v) => v[1])) + 1, k = 20 / Math.max(w, h), ox = 12 - (w * k) / 2, oy = 12 - (h * k) / 2; return `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${q.map(([x, y]) => `<rect x="${(ox + (x - a) * k).toFixed(1)}" y="${(oy + y * k).toFixed(1)}" width="${(k + 0.2).toFixed(1)}" height="${(k + 0.2).toFixed(1)}" fill="${COL[i]}" stroke="none"/>`).join('')}<circle cx="${(ox + (0.5 - a) * k).toFixed(1)}" cy="${(oy + 0.5 * k).toFixed(1)}" r="${(k * 0.2).toFixed(1)}" fill="${DOT}" stroke="none"/></svg>`; }
export function suitcaseCard(c: WinCtx): string {
  const { s, esc } = c, x = s.suitcase!, going = suitcaseBegun(s);
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('suitcase', 'play:suitcase')}<b>${esc(say('cse_t'))}</b><p>${esc(say('cse_in'))}</p><div class="aims"><button data-a="film" data-v="${SUITCASE_FILM}">${c.icon('Play')}<span>${esc(say(going ? 'cse_on' : 'cse_go'))}<small>${esc(say('cse_go_s', { a: SUITCASE_STAB[3] }))}</small></span></button></div>${going ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'suitcase', part: null, at: 0 }))}">${esc(say('cse_no'))}</button>`}<small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
