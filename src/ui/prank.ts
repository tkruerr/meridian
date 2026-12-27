// Wer ist da? im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; am Rechner beginnt der Text bei y 380): die Person am anderen Ende der Leitung und ihre Antworten auf Zetteln.

import { PRANK_STAB } from '../sim/prank';
import { topicHtml } from './art';
import type { Face, Land } from './filmset';
import { t as say } from './i18n';
import { drawPet } from './pet';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const PRANK_FILM = 81; // Platz in FILMS (main.ts)
/** Zettel mit einer Antwort: welche Frage, was gesagt wurde, ob das Lexikon zustimmt (undefined: nicht nachgeschlagen) */
export interface PrankNote { i: number; text: string; ok?: boolean }
export interface PrankShot { what: 'start' | 'call' | 'real' | 'fake' | 'end'; land?: Land; face?: Face; notes?: readonly PrankNote[]; fresh?: number; who?: number; n?: number; own?: Land }
export interface PrankTools { flag: (l: Land, x: number, y: number, w: number, h: number) => void; bust: (f: Face, x: number, y: number, k: number, mood: number) => void }
const INK = '#17202e';
const poly = (c: Ctx, col: string, p: readonly number[]): void => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const fill = (c: Ctx, stops: string[], y0: number, y1: number): void => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((q, i) => g.addColorStop(i / (stops.length - 1), q)); c.fillStyle = g; c.fillRect(-60, y0, 1120, y1 - y0); };
function room(c: Ctx): void {
  fill(c, ['#2f5a62', '#4a7f80'], -60, 290); for (let i = 0; i < 14; i++) for (let r = 0; r < 5; r++) oval(c, 'rgba(255,240,200,.08)', -30 + i * 84 + (r % 2) * 42, -20 + r * 66, 11, 15); fill(c, ['#9a6238', '#5e3820'], 290, 700); box(c, '#c08850', -60, 284, 1120, 11, 0);
}
function phone(c: Ctx, x: number, y: number, k: number, t: number, ring: boolean): void {
  c.save(); c.translate(x, y); c.scale(k, k); if (ring) c.rotate(0.035 * Math.sin(t * 40) * (t % 1.6 < 0.9 ? 1 : 0)); oval(c, 'rgba(20,10,6,.35)', 0, 4, 76, 11); poly(c, '#b8241c', [-64, 0, -42, -58, 42, -58, 64, 0]); poly(c, '#e0483a', [-54, -4, -36, -52, 36, -52, 54, -4]); oval(c, '#fff6e2', 0, -27, 23, 21); for (let i = 0; i < 9; i++) { const a = i * 0.62 - 1.2; oval(c, INK, 15 * Math.cos(a), -27 + 14 * Math.sin(a), 3, 3); } oval(c, '#f4c84a', 0, -27, 6, 6);
  const up = ring ? 7 * Math.abs(Math.sin(t * 20)) * (t % 1.6 < 0.9 ? 1 : 0) : 0; if (ring) { c.translate(0, -up); line(c, '#8a1814', 17, -46, -72, 46, -72); for (const d of [-1, 1]) oval(c, '#b8241c', 52 * d, -66, 18, 14); } c.restore();
  if (ring && t % 1.6 < 0.9) for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { c.strokeStyle = '#ffe27a'; c.lineWidth = 5; c.beginPath(); c.arc(x, y - 60 * k, (84 + i * 22) * k, d > 0 ? -0.5 : 3.64 - 0.0 - 1, d > 0 ? 0.5 : 3.64); c.stroke(); }
}
/** Rundes Fenster in die Leitung */
function lens(c: Ctx, cols: [string, string], inside: () => void): void {
  c.save(); c.translate(500, 170); c.scale(0.9, 0.9); c.translate(-500, -152); oval(c, 'rgba(8,16,24,.35)', 500, 160, 132, 132); oval(c, '#f4c84a', 500, 152, 128, 128); c.beginPath(); c.arc(500, 152, 118, 0, 7); c.clip(); const g = c.createLinearGradient(0, 30, 0, 275); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); c.fillStyle = g; c.fillRect(370, 20, 260, 260); inside(); c.restore();
}
function cord(c: Ctx, t: number): void { c.strokeStyle = '#b8241c'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60; c.lineTo(310 + 80 * u + 7 * Math.cos(i * 1.5), 272 - 80 * u + 7 * Math.sin(i * 1.5) + 3 * Math.sin(t * 3 + u * 6)); } c.stroke(); }
/** Zettel auf dem Schreibtisch, je Frage ein eigenes Bild */
function note(c: Ctx, q: PrankNote, x: number, y: number, a: number): void {
  c.save(); c.globalAlpha = Math.min(1, a * 1.4); c.translate(x, y - 46 * (1 - a)); c.rotate((q.i - 1) * 0.035); box(c, 'rgba(20,10,6,.3)', -88, -40, 184, 92, 5); box(c, '#fffaf0', -92, -46, 184, 92, 4); box(c, ['#6ab0e0', '#8ac46a', '#f0b84a'][q.i], -92, -46, 184, 11, 3);
  if (q.i === 0) { box(c, '#8a5a34', -80, -27, 52, 44, 3); box(c, '#9ad4f4', -76, -23, 44, 36, 0); poly(c, '#b8523a', [-74, 13, -74, -3, -66, -12, -58, -3, -58, 13]); box(c, '#e8dcc0', -54, -14, 14, 27, 0); line(c, '#8a5a34', 3, -54, -24, -54, 14); }
  else if (q.i === 1) { for (let i = 0; i < 4; i++) { poly(c, '#c89a5a', [-80 + i * 14, 16, -80 + i * 14, -14, -75 + i * 14, -22, -70 + i * 14, -14, -70 + i * 14, 16]); } line(c, '#a87a3c', 4, -82, -4, -26, -4); oval(c, '#e0b08a', -44, -24, 8, 8); }
  else { oval(c, '#4a9ad0', -53, -4, 25, 25); poly(c, '#6ab05a', [-66, -18, -50, -22, -46, -8, -58, 4, -68, -4]); poly(c, '#6ab05a', [-46, 2, -36, -4, -34, 10, -44, 16]); }
  c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; const words = q.text.split(' '), rows = words.length > 1 && q.text.length > 11 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [q.text]; let z = 22; do { c.font = `700 ${z}px sans-serif`; z--; } while (z > 10 && rows.some((r) => c.measureText(r).width > 104)); rows.forEach((r, i) => c.fillText(r, 32, -4 + (i - (rows.length - 1) / 2) * (z + 5)));
  if (q.ok !== undefined) { oval(c, q.ok ? '#3a9a5a' : '#d8402f', 84, -40, 18, 18); if (q.ok) { line(c, '#fff', 5, 76, -40, 82, -33); line(c, '#fff', 5, 82, -33, 93, -47); } else { line(c, '#fff', 5, 77, -47, 91, -33); line(c, '#fff', 5, 91, -47, 77, -33); } } c.restore();
}
export function drawPrank(c: Ctx, s: PrankShot, t: number, b: number, k: PrankTools): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; room(c);
  if (s.what === 'start') { glow(c, 'rgba(255,230,160,.5)', 500, 240, 250); phone(c, 500, 336, 2, t, true); drawPrankKids(c, t, 276, 0.8); if (s.own) { line(c, '#d8dce4', 5, 716, 300, 716, 150); k.flag(s.own, 718, 152, 72, 48); } }
  else if (s.what === 'end') {
    const n = s.n ?? 1; glow(c, 'rgba(255,230,160,.6)', 500, 230, 260); phone(c, 500, 336, 1.9, t, n === 3); for (const [i, x] of [220, 318, 682, 780].entries()) child(c, x, 346, 1.6, i + 1, t + i, n > 1 ? 'glad' : 'calm'); for (let i = 0; i < 3; i++) { const x = 420 + i * 80, y = 108 - (i === 1 ? 16 : 0), on = i < n; c.fillStyle = on ? '#ffd84a' : 'rgba(255,255,255,.22)'; c.beginPath(); for (let j = 0; j < 10; j++) { const a = -1.571 + j * 0.628 + 0.05 * Math.sin(t * 3 + i), r = j % 2 ? 14 : 32; c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } c.fill(); }
  } else {
    cord(c, t); phone(c, 286, 340, 0.95, t, false);
    if (s.what === 'call') {
      lens(c, ['#33507a', '#8a9ac0'], () => { const y = 2 * Math.sin(t * 2); oval(c, '#131c30', 500, 134 + y, 44, 52); box(c, '#131c30', 484, 170 + y, 32, 40, 6); oval(c, '#131c30', 500, 268 + y, 92, 74); line(c, '#0a1020', 17, 552, 96 + y, 556, 158 + y); for (const q of [90, 164]) oval(c, '#0a1020', 546, q + y, 17, 13); c.fillStyle = '#f4c84a'; c.font = '800 66px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 494, 140 + y); });
      for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; c.globalAlpha = 1 - u; c.strokeStyle = '#ffe9b0'; c.lineWidth = 5; c.beginPath(); c.arc(604, 170, 24 + 44 * u, -0.7, 0.7); c.stroke(); c.globalAlpha = 1; }
    } else if (s.what === 'real') { lens(c, ['#9ad4f4', '#f6e6b8'], () => { if (s.face) k.bust(s.face, 500 - 42 * 2.35, 52, 2.35, (s.n ?? 1) > 0 ? 0.9 : -0.7); }); if ((s.n ?? 1) > 0) for (let i = 0; i < 26; i++) { const u = (b * 0.4 + i * 0.137) % 1; box(c, ['#f4c84a', '#e0483a', '#3aa394', '#fff'][i % 4], 240 + ((i * 97) % 520) + 16 * Math.sin(t * 3 + i), 20 + 330 * u, 9, 13, 1); } }
    else { const w = (s.who ?? 0) % 3; lens(c, ['#f7b0c0', '#ffe2a0'], () => { if (w === 0) drawPrankKids(c, t, 500, 1.5); else if (w === 1) { drawPet(c, 'goose', 484, 264, 2, t, 'sing'); line(c, '#8a1814', 14, 590, 92, 590, 150); for (const q of [86, 156]) oval(c, '#b8241c', 582, q, 16, 12); } else { child(c, 500, 262, 2.5, 4, t, 'glad'); oval(c, '#e0304a', 500, 136 - 22 * Math.abs(Math.sin(t * 6 + 4)), 13, 13); poly(c, '#5a3ac0', [462, 98 - 22 * Math.abs(Math.sin(t * 6 + 4)), 500, 34 - 22 * Math.abs(Math.sin(t * 6 + 4)), 538, 98 - 22 * Math.abs(Math.sin(t * 6 + 4))]); } });
      for (let i = 0; i < 5; i++) { const u = (t * 0.5 + i / 5) % 1; c.globalAlpha = Math.sin(u * Math.PI); c.fillStyle = '#fff'; c.font = '800 26px sans-serif'; c.textAlign = 'center'; c.fillText('Ha!', 500 + (i % 2 ? 1 : -1) * (140 + 50 * u), 180 - 90 * u + i * 8); c.globalAlpha = 1; } }
    if (s.land) { line(c, '#d8dce4', 5, 700, 288, 700, 92); k.flag(s.land, 702, 94, 84, 56); }
    (s.notes ?? []).forEach((q, j) => note(c, q, s.notes!.length === 1 ? 500 : 402 + j * 196, 330, j === s.fresh ? ease(b, 0.1, 0.7) : 1));
  }
  c.restore();
}
/** Zwei Kinder unter der Bettdecke mit Dosentelefon */
function drawPrankKids(c: Ctx, t: number, x: number, k: number): void {
  c.save(); c.translate(x, k > 1 ? 252 : 352); c.scale(k, k); c.fillStyle = '#5a7ac8'; c.beginPath(); c.moveTo(-86, 14); c.quadraticCurveTo(-80, -112, 0, -114 + 3 * Math.sin(t * 5)); c.quadraticCurveTo(80, -112, 86, 14); c.fill(); for (let i = 0; i < 9; i++) oval(c, '#ffe27a', 68 * Math.cos(3.5 + i * 0.29), -28 + 70 * Math.sin(3.5 + i * 0.29), 3, 3); oval(c, '#1c2444', 0, -26, 58, 48); child(c, -24, 0, 0.95, 1, t, 'calm'); child(c, 24, 0, 0.95, 4, t, 'calm'); box(c, '#c8ccd6', -9, -50, 18, 20, 3); line(c, '#e8e8ee', 2, 0, -40, 0, 14); c.restore();
}
export function prankCard(c: WinCtx): string {
  const { s, esc } = c, x = s.prank!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('hotline', 'play:prank')}<b>${esc(say('prk_t'))}</b><p>${esc(say('prk_in'))}</p><div class="aims"><button data-a="film" data-v="${PRANK_FILM}">${c.icon('Play')}<span>${esc(say(x.round || x.calls[0].asked.length ? 'prk_on' : 'prk_go'))}<small>${esc(say('prk_go_s', { a: PRANK_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'prank', act: 'no' }))}">${esc(say('prk_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
