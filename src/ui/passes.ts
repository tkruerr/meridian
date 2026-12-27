// Passkontrolle im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; am Rechner beginnt der Text bei y 380): Links steht die reisende
// Person mit ihren Koffern am Schalter, rechts liegt groß ihr Pass, oben hängt der Stempel, der heute gilt.

import { PASSES_STAB, passesCase, passesStamp, type PassLook } from '../sim/passes';
import { topicHtml } from './art';
import { figure } from './folk';
import { t as say } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const PASSES_FILM = 94; // Platz in FILMS (main.ts)
/** ask: Pass liegt auf dem Tisch; told: entschieden, ok durchgelassen, right richtig; n: Ergebnis am Ende */
export interface PassesShot { what: 'scene' | 'ask' | 'told' | 'end'; seed: number; round: number; ok?: boolean; right?: boolean; n?: number }
const HAIR = ['#2c2226', '#c4553a', '#e4be62', '#c9c9d2'], SKIN = ['#e6b894', '#9c6a48', '#c89068', '#d8a47c'], COAT = ['#3f6f9e', '#b8503e', '#4a8058', '#8a5a94', '#c8923a'], DESK = 340, FACE = 350, PASS = [506, 180, 264, 148] as const;
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const arc = (c: Ctx, f: string, w: number, x: number, y: number, r: number, a: number, b: number): void => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); };
/** Kopf mit Schultern, Kinn bei y, etwa 90 k hoch */
function bust(c: Ctx, x: number, y: number, k: number, l: PassLook, mood: 'calm' | 'glad' | 'sad' | 'oh', t: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); const hair = HAIR[l.hair], skin = SKIN[l.skin], coat = COAT[l.coat];
  if (l.cut === 1) { oval(c, hair, 0, -34, 35, 40); c.fillStyle = hair; c.beginPath(); c.roundRect(-35, -36, 70, 56, 14); c.fill(); } if (l.cut === 2) oval(c, hair, 0, -80, 14, 13);
  c.fillStyle = coat; c.beginPath(); c.moveTo(-54, 92); c.quadraticCurveTo(-56, 16, -18, 8); c.lineTo(18, 8); c.quadraticCurveTo(56, 16, 54, 92); c.fill(); poly(c, '#f0e6d4', -13, 7, 13, 7, 0, 32); box(c, skin, -9, -8, 18, 20, 5);
  oval(c, hair, 0, -42, 31, 33); oval(c, skin, 0, -31, 27, 31); for (const d of [-1, 1]) oval(c, skin, 27 * d, -29, 5, 7);
  c.fillStyle = hair; c.beginPath(); c.ellipse(0, -48, 29, 23, 0, Math.PI, 0); c.quadraticCurveTo(12, -56, -6, -57); c.quadraticCurveTo(-20, -54, -29, -44); c.fill();
  if (l.beard) { c.fillStyle = hair; c.beginPath(); c.moveTo(-27, -28); c.quadraticCurveTo(-26, 10, 0, 11); c.quadraticCurveTo(26, 10, 27, -28); c.quadraticCurveTo(16, -18, 0, -21); c.quadraticCurveTo(-16, -18, -27, -28); c.fill(); }
  const blink = mood !== 'oh' && t % 3.4 > 3.25; for (const d of [-1, 1]) { if (blink) line(c, '#1a2030', 2.4, 10 * d - 4, -34, 10 * d + 4, -34); else { oval(c, '#fff4e2', 10 * d, -34, 5.4, mood === 'oh' ? 6.6 : 5.4); oval(c, '#1a2030', 10 * d + 0.6, -33.6, 3, mood === 'oh' ? 3.6 : 3.6); } line(c, hair, 3, 10 * d - 5.5, -44 + (mood === 'sad' ? -1.5 * d : 0), 10 * d + 5.5, -44 + (mood === 'sad' ? 1.5 * d : 0)); } line(c, 'rgba(90,40,30,.4)', 2.6, 0, -30, 1, -24);
  const lip = l.beard ? '#e8a088' : '#8a3a34'; if (mood === 'oh') oval(c, '#5a2422', 0, -11, 4.5, 5.5); else if (mood === 'sad') arc(c, lip, 3, 0, -5, 7, Math.PI * 1.2, Math.PI * 1.8); else arc(c, lip, 3, 0, mood === 'glad' ? -18 : -17, mood === 'glad' ? 10 : 7.5, 0.35, Math.PI - 0.35);
  if (l.glasses) { for (const d of [-1, 1]) { oval(c, 'rgba(200,230,250,.28)', 11.5 * d, -33, 10, 9.5); c.strokeStyle = '#1c2236'; c.lineWidth = 3.4; c.beginPath(); c.ellipse(11.5 * d, -33, 10, 9.5, 0, 0, 7); c.stroke(); line(c, '#1c2236', 3, 21 * d, -34, 27 * d, -36); } line(c, '#1c2236', 3, -2, -34, 2, -34); } c.restore();
}
/** Stern, Mond oder Herz im Ring */
function seal(c: Ctx, x: number, y: number, k: number, kind: number, col: string): void {
  c.save(); c.translate(x, y); c.scale(k, k); arc(c, col, 3, 0, 0, 22, 0, 7); c.fillStyle = col; c.beginPath();
  if (kind === 0) for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 14, a = -Math.PI / 2 + (i * Math.PI) / 5; c.lineTo(r * Math.cos(a), r * Math.sin(a)); } else if (kind === 1) { c.arc(0, 0, 13, 0.9, Math.PI * 2 - 0.9); c.arc(7, 0, 10.4, Math.PI * 2 - 1.35, 1.35, true); } else { c.moveTo(0, 13); c.bezierCurveTo(-19, -1, -12, -15, 0, -6); c.bezierCurveTo(12, -15, 19, -1, 0, 13); } c.fill(); c.restore();
}
const bag = (c: Ctx, x: number, y: number, k: number, i: number): void => { const col = ['#a8683c', '#3f7a84', '#a84a48'][i % 3]; c.save(); c.translate(x, y); c.scale(k, k); arc(c, '#3a2620', 4, 0, -36, 8, Math.PI, 0); box(c, col, -23, -34, 46, 34, 5); for (const d of [-13, 11]) box(c, 'rgba(40,24,20,.4)', d - 2, -34, 5, 34, 0); line(c, 'rgba(255,230,190,.35)', 2, -20, -31, 20, -31); c.restore(); };
function hall(c: Ctx, seed: number, t: number, board: boolean): void {
  box(c, '#4a5674', -60, -60, 1120, 470, 0); for (let i = 0; i < 9; i++) box(c, 'rgba(20,26,50,.16)', -60 + i * 128, -60, 64, 420, 0);
  box(c, '#26304a', 22, 60, 172, 190, 6); box(c, '#d88a5a', 30, 68, 156, 174, 2); poly(c, '#f0b070', 30, 150, 186, 150, 186, 242, 30, 242); oval(c, '#ffe0a0', 120, 158, 24, 24); poly(c, '#3c4a52', 30, 204, 80, 176, 130, 200, 186, 172, 186, 242, 30, 242); line(c, '#26304a', 5, 108, 68, 108, 242); line(c, '#e8e0d0', 4, 60, 242, 60, 196); for (let i = 0; i < 4; i++) line(c, i % 2 ? '#e8e0d0' : '#c8403a', 7, 60 + i * 28, 200, 88 + i * 28, 200);
  box(c, '#26304a', 822, 60, 150, 200, 6); for (let i = 0; i < 5; i++) { box(c, '#38486a', 834, 74 + i * 36, 126, 26, 3); box(c, ['#ffd27a', '#8ad0a0', '#ffd27a', '#ff9a78', '#8ad0a0'][i], 842, 83 + i * 36, 40 + ((i * 17) % 30), 7, 2); box(c, '#c8d0e0', 922, 83 + i * 36, 26, 7, 2); }
  if (board) { for (const x of [446, 554]) line(c, '#26304a', 3, x, -40, x, 60); box(c, '#26304a', 424, 56, 152, 102, 8); box(c, '#efe2c4', 431, 63, 138, 88, 4); c.fillStyle = '#4a3a34'; c.font = '700 16px sans-serif'; c.textAlign = 'center'; c.fillText(say('pas_board'), 500, 82); seal(c, 500, 117, 1.1, passesStamp(seed), '#b83a34'); } for (const x of [280, 720]) { line(c, '#26304a', 3, x, -40, x, 26); poly(c, '#d8a850', x - 26, 44, x - 12, 24, x + 12, 24, x + 26, 44); glow(c, 'rgba(255,215,140,.42)', x, 60 + Math.sin(t), 120); }
}
function counter(c: Ctx): void { box(c, '#5a3a28', -60, DESK + 12, 1120, 420, 0); box(c, '#8a5c3e', -60, DESK, 1120, 18, 0); line(c, 'rgba(255,220,160,.4)', 3, -60, DESK + 1, 1060, DESK + 1); for (let i = 0; i < 8; i++) box(c, 'rgba(30,18,14,.25)', -30 + i * 134, DESK + 34, 108, 130, 5); }
/** Der aufgeschlagene Pass: Bild, Koffer, Stempel */
function booklet(c: Ctx, l: PassLook, drop: number, t: number): void {
  const [x, y, w, h] = PASS; c.save(); c.translate(0, -40 * (1 - drop)); c.globalAlpha = drop; box(c, 'rgba(10,12,26,.4)', x + 6, y + 8, w, h, 8); box(c, '#7a2f3a', x - 5, y - 5, w + 10, h + 10, 9); box(c, '#f2e6cc', x, y, w / 2 - 1, h, 5); box(c, '#eadcbe', x + w / 2 + 1, y, w / 2 - 1, h, 5); line(c, 'rgba(90,60,40,.45)', 3, x + w / 2, y, x + w / 2, y + h);
  c.save(); c.beginPath(); c.roundRect(x + 12, y + 12, 110, 126, 4); c.clip(); box(c, '#a8c0c8', x + 12, y + 12, 110, 126, 0); bust(c, x + 67, y + 100, 0.92, l, 'calm', t + 1.7); c.restore(); c.strokeStyle = '#8a7258'; c.lineWidth = 2; c.strokeRect(x + 12, y + 12, 110, 126);
  for (let i = 0; i < 2; i++) line(c, 'rgba(90,70,60,.4)', 3, x + 148, y + 20 + i * 11, x + 148 + 96 - i * 30, y + 20 + i * 11); for (let i = 0; i < l.bags; i++) bag(c, x + 168 + i * 34, y + 74, 0.62, i); line(c, 'rgba(90,70,60,.25)', 2, x + 146, y + 82, x + w - 12, y + 82); c.save(); c.translate(x + 202, y + 114); c.rotate(-0.14); seal(c, 0, 0, 1.05, l.stamp, '#b83a34'); c.restore(); c.restore();
}
const mark = (c: Ctx, x: number, y: number, rx: number, ry: number, q: number): void => { c.strokeStyle = '#1c2036'; c.lineWidth = 9; c.beginPath(); c.ellipse(x, y, rx, ry, -0.08, -1.2, -1.2 + 6.4 * q); c.stroke(); c.strokeStyle = '#ffd27a'; c.lineWidth = 5; c.stroke(); };
/** Was wirklich unter dem Mantel steckt: eine Gans schaut heraus */
function goose(c: Ctx, x: number, y: number, up: number, t: number): void { c.save(); c.translate(x, y - 46 * up); line(c, '#f4f0e6', 13, 0, 50, 0, 6); oval(c, '#f4f0e6', 3, 2, 12, 10); poly(c, '#e8923a', 12, -3, 29, 1 + Math.sin(t * 9), 12, 6); oval(c, '#1a2030', 6, -1, 2.2, 2.6); c.restore(); }
export function drawPasses(c: Ctx, s: PassesShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; hall(c, s.seed, t, s.what === 'ask' || s.what === 'told');
  if (s.what === 'scene' || s.what === 'end') {
    const end = s.what === 'end'; for (let i = 0; i < 6; i++) { const { face } = passesCase(s.seed, i), x = 236 + i * 82; figure(c, x, DESK + 2, 1.18, { coat: COAT[face.coat], skin: SKIN[face.skin], hair: HAIR[face.hair], up: end ? 0.55 + 0.35 * Math.sin(t * 5 + i) : 0.05, i: face.cut ? 1 : 0 }); if (!end) bag(c, x + 32, DESK + 4, 0.62, i); }
    if (end) for (let i = 0; i < 4 - (s.n ?? 1); i++) goose(c, 670 - i * 164, DESK - 2, 0.9 + 0.1 * Math.sin(t * 4 + i), t + i); counter(c); c.restore(); return;
  }
  const { face, pass, lie } = passesCase(s.seed, s.round), told = s.what === 'told', came = told ? 1 : ease(b, 0, 0.45), away = told ? ease(b, 1.25, 1.75) : 0, x = FACE - 150 * (1 - came) - 60 * away, mood = !told ? 'calm' : lie ? (s.ok ? 'glad' : 'oh') : s.ok ? 'glad' : 'sad';
  c.globalAlpha = came; bust(c, x, 262 + 1.6 * Math.sin(t * 1.8), 1.32, face, mood, t); if (told && lie) goose(c, x + 54, 306, ease(b, 0.45, 0.8), t); counter(c); for (let i = 0; i < face.bags; i++) bag(c, x - 62 + i * 58, DESK + 5, 1.04, i); c.globalAlpha = 1;
  booklet(c, pass, told ? 1 : ease(b, 0.35, 0.75), t);
  if (told) {
    const [px, py] = PASS, q = ease(b, 0.1, 0.5); if (lie) { const at = { hair: [[FACE, 186, 58, 34], [px + 67, py + 50, 42, 26]], glasses: [[FACE, 218, 52, 24], [px + 67, py + 70, 40, 19]], beard: [[FACE, 254, 48, 28], [px + 67, py + 93, 38, 21]], bags: [[FACE - 4, DESK - 14, 100, 34], [px + 200, py + 62, 62, 26]], stamp: [[500, 117, 36, 32], [px + 202, py + 114, 36, 32]] }[lie]; for (const [mx, my, rx, ry] of at) mark(c, mx, my, rx, ry, q); }
    const hit = ease(b, 0.05, 0.22), good = !!s.right; c.save(); c.translate(px + 134, py + 172); c.scale(1.7 - 0.7 * hit, 1.7 - 0.7 * hit); c.rotate(-0.07); c.globalAlpha = hit; const txt = say(s.ok ? 'pas_f_ok' : 'pas_f_no'); c.font = '800 25px sans-serif'; c.textAlign = 'center'; const w = c.measureText(txt).width + 30; box(c, '#1c2036', -w / 2 - 3, -25, w + 6, 41, 8); box(c, good ? '#3f8a5c' : '#b8443c', -w / 2, -22, w, 35, 6); c.fillStyle = '#fff6e0'; c.fillText(txt, 0, 4); c.restore();
  }
  c.restore();
}
export function passesCard(c: WinCtx): string {
  const { s, esc } = c, x = s.passes!, going = x.got.length > 0;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('passes', 'play:passes')}<b>${esc(say('pas_t'))}</b><p>${esc(say('pas_in'))}</p><div class="aims"><button data-a="film" data-v="${PASSES_FILM}">${c.icon('Play')}<span>${esc(say(going ? 'pas_on' : 'pas_go'))}<small>${esc(say('pas_go_s', { a: PASSES_STAB[3] }))}</small></span></button></div>${going ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'passes', ok: null }))}">${esc(say('pas_no'))}</button>`}<small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
