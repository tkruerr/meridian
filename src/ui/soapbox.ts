// Seifenkistenrennen im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; am Rechner beginnt der Text bei y 380): Blick von hinten auf die
// Kiste, drei Spuren laufen zum Horizont. Die Reihen kommen von selbst näher, die Uhr des Bildes schreibt den Fortschritt in clock.v.

import { SOAPBOX_ROWS, SOAPBOX_STAB, soapboxBegun, soapboxHill } from '../sim/soapbox';
import { topicHtml } from './art';
import { t as say } from './i18n';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const SOAPBOX_FILM = 99; // Platz in FILMS (main.ts)
/** ride: row nächste Reihe, from schon vergangene Sekunden, need Sekunden bis zur Reihe, lane und was Spur jetzt und eben, fx was an der letzten Reihe geschah (1 Ballen, 2 Stern) */
export interface SoapboxShot { what: 'scene' | 'ride' | 'end'; seed: number; row?: number; from?: number; need?: number; lane?: number; was?: number; fx?: number; wait?: boolean; clock?: { v: number }; n?: number }
const HY = 142, SLOPE = 200, WIDE = 142, COL = ['#c4523c', '#3f7aa6', '#dba63c', '#4a8a6a', '#8a5a94'];
const near = (z: number): number => 1 / (1 + Math.max(-0.62, z) * 0.62), px = (l: number, k: number): number => 500 + (l - 1) * WIDE * k, py = (k: number): number => HY + SLOPE * k;
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
function star(c: Ctx, x: number, y: number, r: number, t: number): void { glow(c, 'rgba(255,220,120,.85)', x, y, r * 2.4); const w = Math.cos(t * 3); for (const [f, k] of [['#7a4a20', 1.16], ['#ffd45e', 1], ['#fff0b4', 0.5]] as const) { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, q = r * k * (i % 2 ? 0.48 : 1); c.lineTo(x + q * Math.cos(a) * (0.72 + 0.28 * Math.abs(w)), y + q * Math.sin(a)); } c.fill(); } }
function bale(c: Ctx, x: number, y: number, k: number): void { oval(c, 'rgba(20,14,20,.35)', x, y, 58 * k, 9 * k); box(c, '#5e4020', x - 51 * k, y - 63 * k, 102 * k, 65 * k, 8 * k); box(c, '#d8a64a', x - 48 * k, y - 60 * k, 96 * k, 59 * k, 7 * k); box(c, '#eec46a', x - 48 * k, y - 60 * k, 96 * k, 15 * k, 7 * k); for (let i = 0; i < 9; i++) line(c, 'rgba(110,70,24,.45)', 2 * k, x + (-42 + i * 10) * k, y - (12 + ((i * 17) % 28)) * k, x + (-36 + i * 10) * k, y - (17 + ((i * 17) % 28)) * k); for (const d of [-22, 22]) line(c, '#a8443a', 4.4 * k, x + d * k, y - 59 * k, x + d * k, y - 2 * k); }
/** Die Kiste von hinten mit Kind; lean in Bogenmaß, hop in Bildpunkten */
function cart(c: Ctx, x: number, y: number, k: number, t: number, lean: number, hop: number, glad: boolean): void {
  oval(c, 'rgba(16,12,20,.4)', x, y + 3, 62 * k, 9 * k); c.save(); c.translate(x, y - hop + 1.2 * Math.sin(t * 26) * k); c.rotate(lean); c.scale(k, k);
  for (const d of [-1, 1]) { box(c, '#1c1822', d * 47 - 8, -32, 16, 34, 7); box(c, '#5a5464', d * 47 - 3, -26, 6, 22, 3); } line(c, '#3a2a24', 6, -44, -15, 44, -15); box(c, '#4e2a22', -37, -50, 74, 41, 9); box(c, '#c4523c', -34, -47, 68, 35, 7); box(c, '#de7654', -34, -47, 68, 8, 5); oval(c, '#fff0cc', 0, -27, 11.5, 11.5); c.fillStyle = '#a83a30'; c.font = '700 15px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('7', 0, -26);
  for (const d of [-1, 1]) line(c, '#3f6f9e', 9, d * 13, -58, d * (glad ? 27 : 19), glad ? -92 : -47); box(c, '#3f6f9e', -15, -72, 30, 26, 8); oval(c, '#e4b48c', 0, -80, 9, 8); oval(c, '#241c2a', 0, -90, 16.5, 16.5); oval(c, '#e8b23e', 0, -90, 15, 15); box(c, '#fff0cc', -3, -104, 6, 26, 3); line(c, '#3a2a24', 2.4, 31, -46, 31, -98); const f = 3 * Math.sin(t * 9); poly(c, '#4a8a6a', 31, -98, 56, -92 + f, 31, -83); c.restore();
}
function flags(c: Ctx, k: number, end: boolean): void { const y = py(k), h = 210 * k, a = 500 - 262 * k, b = 500 + 262 * k; for (const x of [a, b]) line(c, end ? '#a8443a' : '#5a4030', 9 * k, x, y, x, y - h); if (end) { box(c, '#2a2030', a, y - h - 8 * k, b - a, 48 * k, 5 * k); for (let i = 0; i < 24; i++) for (let j = 0; j < 2; j++) box(c, (i + j) % 2 ? '#f4ead2' : '#241c2a', a + 6 * k + (i * (b - a - 12 * k)) / 24, y - h - 2 * k + j * 18 * k, (b - a - 12 * k) / 24, 18 * k, 0); } else for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 12, x = a + (b - a) * u, d = y - h + 46 * k * 4 * u * (1 - u); poly(c, COL[i % 5], x - 13 * k, d, x + 13 * k, d, x, d + 25 * k); } }
/** Hang, Häuser und Straße; D zurückgelegter Weg in Reihen */
function hill(c: Ctx, D: number, t: number): void {
  box(c, '#6a5a86', -60, -60, 1120, 260, 0); for (const [y, f] of [[20, 'rgba(214,130,110,.28)'], [70, 'rgba(236,160,110,.34)'], [108, 'rgba(250,196,130,.36)']] as const) box(c, f, -60, y, 1120, 200 - y, 0); glow(c, 'rgba(255,214,140,.8)', 500, 128, 190); oval(c, '#ffe2a0', 500, 128, 27, 27);
  poly(c, '#4a4a70', -60, 200, -60, 122, 90, 88, 230, 130, 360, 104, 470, 142, 610, 116, 760, 90, 900, 128, 1060, 96, 1060, 200); poly(c, '#4f6a52', -60, 600, -60, 150, 260, HY, 740, HY, 1060, 150, 1060, 600); for (let i = 7; i > 0; i--) { const z = i * 2 - (((D % 2) + 2) % 2), a = near(z), b = near(z - 1); box(c, 'rgba(120,160,96,.2)', -60, py(a), 1120, py(b) - py(a), 0); }
  poly(c, '#3a3040', 500 - 262 * near(14), py(near(14)), 500 + 262 * near(14), py(near(14)), 500 + 262 * 2.7, py(2.7), 500 - 262 * 2.7, py(2.7)); poly(c, '#7a6a6c', 500 - 240 * near(14), py(near(14)), 500 + 240 * near(14), py(near(14)), 500 + 240 * 2.7, py(2.7), 500 - 240 * 2.7, py(2.7));
  for (let i = 14; i > -2; i--) { const z = i * 0.5 - ((D % 0.5) + 0.5) % 0.5, a = near(z), b = near(z - 0.24); for (const l of [0.5, 1.5]) poly(c, 'rgba(255,238,206,.5)', px(l, a) - 3 * a, py(a), px(l, a) + 3 * a, py(a), px(l, b) + 3 * b, py(b), px(l, b) - 3 * b, py(b)); for (const d of [-1, 1]) if ((i + Math.floor(D / 0.5)) % 2) { const q = near(z - 0.5); poly(c, '#c4523c', 500 + d * 240 * a, py(a), 500 + d * 262 * a, py(a), 500 + d * 262 * q, py(q), 500 + d * 240 * q, py(q)); } }
  for (let i = 8; i > -1; i--) { const n = Math.floor(D) + i, z = n - D + 0.5, k = near(z); if (z < -0.45) continue; for (const d of [-1, 1]) { const x = 500 + d * 345 * k, y = py(k), q = (n * 2 + (d > 0 ? 1 : 0)) % 5; if (q < 2) { line(c, '#3e2c28', 12 * k, x, y, x, y - 60 * k); oval(c, '#33503e', x, y - 104 * k, 46 * k, 58 * k); oval(c, '#45684c', x - 8 * k, y - 114 * k, 34 * k, 42 * k); } else child(c, x - d * 14 * k, y - 26 * k * 1.15, k * 1.15, n * 2 + q, t, 'glad'); } }
}
export function drawSoapbox(c: Ctx, s: SoapboxShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.what === 'ride') {
    const m = soapboxHill(s.seed), row = s.row ?? 0, need = s.need ?? 1.4, el = s.wait ? 0 : (s.from ?? 0) + b, u = Math.min(1, el / need), D = row - 1 + u; if (s.clock) s.clock.v = Math.min(need, el); hill(c, D, t);
    for (let r = Math.min(SOAPBOX_ROWS, row + 8); r >= Math.max(0, row - 1); r--) { const z = r - D, k = near(z); if (z < -0.5) continue; if (r === SOAPBOX_ROWS || r === 6 || r === 12) flags(c, near(z - 0.12), r === SOAPBOX_ROWS); if (r >= SOAPBOX_ROWS) continue; c.globalAlpha = r < row ? Math.max(0, 1 - el / 0.32) : Math.min(1, (8 - z) * 0.8); m.rows[r].forEach((v, l) => { if (r < row && l === s.was && s.fx) return; if (v === 1) bale(c, px(l, k), py(k), k); else if (v === 2) star(c, px(l, k), py(k) - 34 * k, 25 * k, t + r); }); c.globalAlpha = 1; }
    const from = s.was ?? 1, to = s.lane ?? 1, q = ease(b, 0, 0.17), x = px(from + (to - from) * q, 1), hit = s.fx === 1 && el < 0.6, y = py(1); cart(c, x, y, 1, s.wait ? 0 : t, (to - from) * 0.17 * Math.sin(Math.PI * Math.min(1, b / 0.24)) + (hit ? 0.13 * Math.sin(el * 26) * (1 - el / 0.6) : 0), hit ? 30 * Math.sin((Math.PI * el) / 0.6) : 0, s.fx === 2 && el < 0.45);
    if (s.fx && el < 0.8) { const sx = px(from, 1); for (let i = 0; i < 16; i++) { const a = -Math.PI * ((i + 0.5) / 16), d = (60 + ((i * 37) % 70)) * ease(el, 0, 0.8), fy = y - 40 + d * Math.sin(a) + 90 * el * el; c.globalAlpha = 1 - el / 0.8; if (s.fx === 1) line(c, i % 2 ? '#eec46a' : '#c8923a', 3.4, sx + d * Math.cos(a), fy, sx + d * Math.cos(a) + 9 * Math.cos(i), fy + 9 * Math.sin(i)); else oval(c, i % 2 ? '#ffd45e' : '#fff4c8', sx + d * Math.cos(a), fy, 4, 4); } c.globalAlpha = 1; }
    if (!s.wait) for (let i = 0; i < 5; i++) { const w = (t * 2.6 + i * 0.37) % 1, k = 0.5 + 1.3 * w, d = i % 2 ? 1 : -1; c.globalAlpha = 0.1 + 0.02 * row; line(c, '#fff4dc', 2.4, 500 + d * (300 + i * 14) * k, py(k) - 90 * k, 500 + d * (340 + i * 14) * k, py(k) - 100 * k); } c.globalAlpha = 1;
  } else {
    const end = s.what === 'end', n = s.n ?? 1; hill(c, 0, t); if (!end) { flags(c, 1, false); child(c, 322, 334, 1.5, 3, t, 'glad'); cart(c, 520, 366, 1.35, 0, 0, 0, true); child(c, 668, 334, 1.5, 2, t, 'ask'); }
    else { flags(c, 1, true); if (n < 2) { for (const [x, y] of [[420, 366], [520, 372], [612, 366], [470, 308], [566, 308]]) bale(c, x, y, 1); cart(c, 520, 314, 0.9, 0, 0.35, 0, true); } else { box(c, '#4a3040', 424, 336, 192, 40, 6); box(c, '#a8443a', 428, 332, 184, 12, 5); cart(c, 520, 336, 1.15, 0, 0, 3 * Math.abs(Math.sin(t * 4)), true); child(c, 356, 338, 1.4, 1, t, 'glad'); child(c, 678, 338, 1.4, 4, t, 'glad'); for (let i = 0; i < 9 * n; i++) { const u = (t * 0.4 + i / 11) % 1; box(c, COL[i % 5], 210 + ((i * 137) % 580), 40 + 330 * u, 7, 10, 1); } for (let i = 0; i < n; i++) star(c, 520 + (i - (n - 1) / 2) * 62, 176, 21, t + i); } }
  }
  c.restore();
}
export function soapboxCard(c: WinCtx): string {
  const { s, esc } = c, x = s.soapbox!, going = soapboxBegun(s);
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('soapbox', 'play:soapbox')}<b>${esc(say('spb_t'))}</b><p>${esc(say('spb_in'))}</p><div class="aims"><button data-a="film" data-v="${SOAPBOX_FILM}">${c.icon('Play')}<span>${esc(say(going ? 'spb_on' : 'spb_go'))}<small>${esc(say('spb_go_s', { a: SOAPBOX_STAB[3] }))}</small></span></button></div>${going ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'soapbox', lane: null }))}">${esc(say('spb_no'))}</button>`}<small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
