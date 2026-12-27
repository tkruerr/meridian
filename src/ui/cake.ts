// Der Tortenkrimi im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; am Rechner beginnt der Text bei y 380): der Festsaal, das
// angeknabberte Beweisstück und sechs Verdächtige mit Hut, Brille oder Schnurrbart.

import { CAKE_FOLK, CAKE_STAB } from '../sim/cake';
import { topicHtml } from './art';
import { t as say } from './i18n';
import { hero } from './incog';
import { drawPet } from './pet';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const CAKE_FILM = 87; // Platz in FILMS (main.ts)
/** folk: Verdächtige von links nach rechts; loot: Beweisstück 0 bis 2; who: um wen es geht; out: schon entlastet */
export interface CakeShot { what: 'scene' | 'line' | 'wrong' | 'caught' | 'end'; folk?: readonly number[]; loot: number; who?: number; out?: number; n?: number }
const INK = '#17202e', IVORY = '#fbf3e0', GOLD = '#f4c84a', RED = '#d8402f', CREAM = '#fff6ec', WOOD = '#8a5230', F = 340, TOP = 304;
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const ring = (c: Ctx, f: string, w: number, x: number, y: number, r: number, a = 0, b = 7): void => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); };
const LOOK: Record<string, { sk: string; coat: string; hair: string; bun?: true }> = { bruno: { sk: '#e8b890', coat: '#f4f4f6', hair: '#5a3a24' }, rosa: { sk: '#b8784a', coat: '#4a9a5a', hair: '#2a1a14', bun: true }, johann: { sk: '#e8c0a0', coat: '#2a2e3a', hair: '#c8c8d0' }, quirl: { sk: '#e0ac82', coat: '#e8eef4', hair: '#d86a3a', bun: true }, willi: { sk: '#8a5a3a', coat: '#3a5aa8', hair: '#1c1a1a' }, pomp: { sk: '#e8b090', coat: '#8a2a5a', hair: '#7a4a2a' } };
export const cakeX = (i: number, n: number): number => 500 + (i - (n - 1) / 2) * (n > 4 ? 108 : n > 3 ? 128 : 150);
export const cakeSpot = (i: number, n: number): readonly [number, number, number, number] => [cakeX(i, n) - 52, 118, 104, 180];
type Mood = 'calm' | 'mad' | 'sorry' | 'glad';
/** Verdächtige; Fußpunkt x, y */
function person(c: Ctx, id: number, x: number, y: number, k: number, t: number, mood: Mood): void {
  const f = CAKE_FOLK[id], q = LOOK[f.id], has = (m: 'hat' | 'glass' | 'beard'): boolean => f.marks.includes(m), sway = mood === 'mad' ? 2 * Math.sin(t * 16) : 1.6 * Math.sin(t * 1.5 + id); c.save(); c.translate(x + sway, y); c.scale(k, k); oval(c, 'rgba(0,0,0,.22)', 0, 0, 30, 6);
  for (const d of [-8, 8]) { line(c, '#2a3040', 11, d, -34, d, -6); box(c, INK, d - 8, -8, 17, 8, 3); } box(c, q.coat, -24, -92, 48, 64, 13); if (f.id === 'bruno') { for (const d of [-7, 7]) for (let i = 0; i < 3; i++) oval(c, '#a8acb8', d, -78 + i * 14, 2.4, 2.4); poly(c, RED, -12, -92, 12, -92, 0, -82); } if (f.id === 'rosa') { box(c, '#c8a878', -16, -66, 32, 38, 5); line(c, '#c8a878', 5, -12, -66, -14, -91); line(c, '#c8a878', 5, 12, -66, 14, -91); } if (f.id === 'johann') { poly(c, '#fff', -9, -92, 9, -92, 0, -56); poly(c, INK, 0, -85, -11, -91, -11, -79); poly(c, INK, 0, -85, 11, -91, 11, -79); } if (f.id === 'quirl') { line(c, '#a8b4c4', 2, 0, -90, 0, -30); box(c, '#5ab0d0', 7, -74, 11, 10, 2); } if (f.id === 'willi') { box(c, INK, -24, -44, 48, 7, 0); box(c, GOLD, -5, -45, 10, 9, 1); oval(c, GOLD, -12, -74, 5, 5); } if (f.id === 'pomp') { line(c, GOLD, 7, -20, -86, 18, -40); oval(c, GOLD, 13, -72, 5, 5); }
  if (mood === 'mad') for (const d of [-1, 1]) { line(c, q.coat, 10, 20 * d, -82, 35 * d, -62, 22 * d, -48); oval(c, q.sk, 21 * d, -47, 6, 6); } else if (mood === 'glad') for (const d of [-1, 1]) { line(c, q.coat, 10, 20 * d, -82, 34 * d, -112); oval(c, q.sk, 35 * d, -116, 6, 6); } else for (const d of [-1, 1]) { line(c, q.coat, 10, 20 * d, -82, 29 * d, -50); oval(c, q.sk, 29 * d, -45, 6, 6); }
  if (q.bun) { oval(c, q.hair, 0, -118, 24, 23); oval(c, q.hair, 0, -146, 10, 9); } for (const d of [-20, 20]) oval(c, q.sk, d, -113, 4, 6); oval(c, q.sk, 0, -114, 20, 22); c.fillStyle = q.hair; c.beginPath(); c.ellipse(0, -120, 21, 17, 0, Math.PI, 0); c.fill();
  for (const d of [-7, 7]) { oval(c, INK, d + (mood === 'sorry' ? 2 : 0), -115, 2.6, t % 3.7 < 0.13 + (id % 3) * 0.02 ? 0.5 : 3); if (mood === 'mad') line(c, INK, 3, d * 1.6, -125, d * 0.5, -121); if (mood === 'sorry') line(c, INK, 2.5, d * 1.5, -121, d * 0.6, -125); } oval(c, 'rgba(160,80,50,.45)', 0, -109, 3.6, 3);
  if (has('glass')) { for (const d of [-8, 8]) ring(c, '#2a2030', 2.8, d, -115, 7); line(c, '#2a2030', 2.8, -1, -115, 1, -115); } if (has('beard')) { for (const d of [-1, 1]) { c.fillStyle = f.id === 'johann' ? '#a8a8b4' : '#4a2a18'; c.beginPath(); c.ellipse(7 * d, -103, 9, 4.6, 0.3 * d, 0, 7); c.fill(); } } c.strokeStyle = '#7a2a22'; c.lineWidth = 2.6; c.beginPath(); if (mood === 'mad') c.arc(0, -93, 5, 3.4, 6); else if (mood === 'sorry') { c.moveTo(-6, -96); c.lineTo(-2, -98); c.lineTo(2, -96); c.lineTo(6, -98); } else c.arc(0, -100, 6, 0.4, 2.74); c.stroke();
  if (has('hat')) { if (f.id === 'bruno') { for (const d of [-13, 0, 13]) oval(c, '#fff', d, -152, 14, 14); box(c, '#fff', -18, -150, 36, 22, 3); line(c, '#d0d4e0', 2, -16, -131, 16, -131); } else if (f.id === 'rosa') { oval(c, '#e8c060', 0, -131, 36, 8); c.fillStyle = '#e8c060'; c.beginPath(); c.ellipse(0, -132, 20, 20, 0, Math.PI, 0); c.fill(); box(c, RED, -20, -138, 40, 6, 0); oval(c, '#fff', 13, -137, 5, 5); oval(c, GOLD, 13, -137, 2.4, 2.4); } else { box(c, '#2a4488', -21, -150, 42, 20, 7); box(c, INK, -24, -134, 48, 7, 3); oval(c, GOLD, 0, -143, 5, 5); } }
  if (mood === 'sorry') { oval(c, CREAM, 1, -108, 7, 5.5); oval(c, CREAM, -12, -100, 5, 4); oval(c, CREAM, 10, -96, 4, 3.4); for (const d of [-14, 14]) oval(c, 'rgba(230,80,80,.4)', d, -106, 5, 3.6); line(c, '#c8ccd6', 3.5, 30, -48, 38, -72); for (const d of [-3, 0, 3]) line(c, '#c8ccd6', 2, 38 + d, -72, 39 + d, -82); }
  c.restore();
}
/** Beweisstücke, Fußpunkt x, y: Geburtstagstorte, Wackelpudding, Windbeutelturm; alle angeknabbert */
function loot(c: Ctx, i: number, x: number, y: number, k: number, t: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); oval(c, '#dfe6ee', 0, -2, 78, 9); oval(c, '#fff', 0, -5, 72, 7);
  if (i === 0) { box(c, '#e8a0b8', -56, -48, 112, 42, 6); box(c, CREAM, -58, -52, 116, 13, 6); for (let q = 0; q < 7; q++) oval(c, CREAM, -48 + q * 16, -38 + (q % 2) * 4, 8, 8); box(c, '#d8809c', -36, -82, 72, 32, 6); box(c, CREAM, -38, -86, 76, 11, 5); for (let q = 0; q < 4; q++) { box(c, ['#6fc0f0', GOLD, '#8ad07a', '#f08a5a'][q], -28 + q * 16, -104, 5, 20, 1); oval(c, '#ffb030', -25.5 + q * 16, -108 + Math.sin(t * 9 + q), 3, 5); } for (const [a, b, r] of [[56, -44, 13], [50, -24, 12], [38, -10, 9], [38, -72, 10]] as const) oval(c, '#6a4a5a', a, b, r, r); }
  else if (i === 1) { const w = 3 * Math.sin(t * 7); c.fillStyle = 'rgba(70,190,90,.92)'; c.beginPath(); c.moveTo(-52, -6); c.bezierCurveTo(-46 + w, -60, -40 + w, -94, w, -96); c.bezierCurveTo(40 + w, -94, 46 + w, -60, 52, -6); c.fill(); for (let q = 0; q < 5; q++) line(c, 'rgba(255,255,255,.3)', 5, -36 + q * 18 + w * 0.7, -70 + Math.abs(q - 2) * 8, -40 + q * 20, -12); oval(c, RED, w, -103, 9, 9); line(c, '#3a7a3a', 3, w, -110, w + 7, -120); for (const [a, b, r] of [[42, -62, 15], [50, -40, 12]] as const) oval(c, '#4a5a5a', a + w * 0.6, b, r, r); line(c, '#c8ccd6', 5, 30, -52, 72, -92); }
  else { for (let r = 0; r < 5; r++) for (let q = 0; q < 5 - r; q++) { const a = (q - (4 - r) / 2) * 25, b = -14 - r * 20; if (r > 1 && q === 4 - r) continue; oval(c, '#e0a858', a, b, 14, 12); oval(c, '#f0c880', a - 2, b - 4, 9, 6); oval(c, CREAM, a, b + 3, 13, 3); oval(c, '#6a3a20', a, b - 8, 8, 4); } for (const [a, b] of [[66, -4], [82, 2], [54, 3]] as const) oval(c, '#e0a858', a, b, 4, 3); }
  c.restore();
}
function hall(c: Ctx, t: number): void {
  const g = c.createLinearGradient(0, -60, 0, F); g.addColorStop(0, '#7a2f45'); g.addColorStop(1, '#b8566a'); c.fillStyle = g; c.fillRect(-60, -60, 1120, F + 60); for (let i = 0; i < 28; i++) box(c, 'rgba(255,230,200,.07)', -50 + i * 42, -60, 18, F + 30, 0);
  for (const x of [120, 880]) { box(c, GOLD, x - 62, 48, 124, 172, 6); box(c, '#28405e', x - 53, 57, 106, 154, 3); oval(c, '#fff6d8', x + 18, 96, 15, 15); for (let i = 0; i < 6; i++) oval(c, '#fff', x - 40 + ((i * 31) % 84), 74 + ((i * 47) % 100), 1.6, 1.6); }
  line(c, GOLD, 4, 500, -60, 500, 14); for (let i = 0; i < 7; i++) { const x = 410 + i * 30, y = 34 + 20 * Math.sin((i / 6) * Math.PI); line(c, GOLD, 4, 500, 14, x, y); box(c, '#fff', x - 3, y - 15, 6, 14, 1); glow(c, 'rgba(255,220,130,.55)', x, y - 19, 24 + 2 * Math.sin(t * 7 + i)); oval(c, '#ffe890', x, y - 19, 3, 5); }
  box(c, '#5a2434', -60, F - 60, 1120, 34, 0); const w = c.createLinearGradient(0, F - 28, 0, 700); w.addColorStop(0, '#c8905a'); w.addColorStop(1, '#5a3420'); c.fillStyle = w; c.fillRect(-60, F - 28, 1120, 430); for (let i = 0; i < 12; i++) line(c, 'rgba(80,40,20,.35)', 2.5, 500 + (i - 5.5) * 80, F - 28, 500 + (i - 5.5) * 230, 700);
}
function glass(c: Ctx, x: number, y: number, k: number): void { c.save(); c.translate(x, y); c.scale(k, k); line(c, WOOD, 11, 18, 20, 44, 50); oval(c, 'rgba(200,235,255,.5)', 0, 0, 25, 25); ring(c, '#c8a040', 6, 0, 0, 26); ring(c, 'rgba(255,255,255,.8)', 3, 0, 0, 17, 3.5, 4.6); c.restore(); }
export function drawCake(c: Ctx, s: CakeShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; hall(c, t); const folk = s.folk ?? [], n = folk.length;
  if (s.what === 'scene') { glow(c, 'rgba(255,240,190,.45)', 560, 250, 190); box(c, IVORY, 440, 262, 240, 14, 5); poly(c, '#f0e4cc', 448, 274, 672, 274, 664, F + 12, 456, F + 12); loot(c, s.loot, 560, 262, 1.2, t); hero(c, 366, F + 14, 1.4, -1, t, 34); glass(c, 424, 186 + 4 * Math.sin(t * 2), 0.9); drawPet(c, 'dog', 690, F + 30, 0.8, t, 'sit'); for (const [x, y] of [[640, F + 22], [610, F + 30], [664, F + 40]] as const) oval(c, '#f0c8a0', x, y, 5, 3); }
  else if (s.what === 'end') {
    const k = s.n ?? 1; hero(c, 440, F + 14, 1.55, -1, t, k === 3 ? 34 : 12, 0, 1); const y = F + 14 - 1.55 * 118; if (k === 3) { oval(c, '#a87a48', 440, y + 10, 40, 11); c.fillStyle = '#b88a54'; c.beginPath(); c.ellipse(440, y + 8, 31, 32, 0, Math.PI, 0); c.fill(); for (const d of [-14, 0, 14]) line(c, 'rgba(90,50,20,.45)', 2.5, 440 + d, y - 16 + Math.abs(d) * 0.5, 440 + d * 1.5, y + 6); oval(c, '#8a5a30', 440, y - 25, 6, 5); } if (k > 1) glass(c, k === 3 ? 508 : 506, k === 3 ? 188 : 222, 1);
    if (k === 1) { for (const [a, d, r] of [[0, 34, 8], [-15, 42, 6], [13, 46, 6], [-3, 52, 6]] as const) oval(c, CREAM, 440 + a, y + d, r, r * 0.8); line(c, '#c8ccd6', 5, 496, 246, 506, 206); for (const d of [-5, 0, 5]) line(c, '#c8ccd6', 3, 506 + d, 206, 508 + d, 190); }
    loot(c, 0, 626, F + 6, 1.1, t); drawPet(c, 'dog', 716, F + 28, 0.85, t, k > 1 ? 'sing' : 'sit'); if (k > 1) for (let i = 0; i < 22; i++) { const u = (t * 0.3 + i * 0.077) % 1; c.save(); c.translate(230 + ((i * 83) % 540), -20 + 390 * u); c.rotate(t * 3 + i); box(c, [GOLD, '#f07aa0', '#6fd0f0', '#fff'][i % 4], -5, -4, 10, 8, 1); c.restore(); }
  } else {
    const spot = s.who, caught = s.what === 'caught'; if (spot !== undefined) { const x = cakeX(spot, n), u = ease(b, 0, 0.4); poly(c, `rgba(255,245,200,${(0.3 * u).toFixed(2)})`, x - 14, -60, x + 14, -60, x + 74, 330, x - 74, 330); }
    folk.forEach((id, i) => { const out = i === s.out; c.globalAlpha = out && spot !== i ? 0.45 : 1; person(c, id, cakeX(i, n), 316, 1.18, t, i === spot ? (caught ? 'sorry' : 'mad') : caught && t % 9 > 0 ? 'glad' : 'calm'); c.globalAlpha = 1; });
    box(c, IVORY, 226, TOP, 548, 15, 5); poly(c, '#f0e4cc', 234, TOP + 14, 766, TOP + 14, 756, TOP + 108, 244, TOP + 108); for (let i = 0; i < 9; i++) oval(c, '#e0d0b0', 262 + i * 60, TOP + 26, 26, 9); loot(c, s.loot, 500, TOP + 5, 0.72, t);
  }
  c.restore();
}
export function cakeCard(c: WinCtx): string {
  const { s, esc } = c, x = s.cake!, going = x.round > 0 || x.tried !== undefined;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('cake', 'play:cake')}<b>${esc(say('cke_t'))}</b><p>${esc(say('cke_in'))}</p><div class="aims"><button data-a="film" data-v="${CAKE_FILM}">${c.icon('Play')}<span>${esc(say(going ? 'cke_on' : 'cke_go'))}<small>${esc(say('cke_go_s', { a: CAKE_STAB[3] }))}</small></span></button></div>${going ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'cake', pick: -1 }))}">${esc(say('cke_no'))}</button>`}<small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
