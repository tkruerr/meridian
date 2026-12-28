// Blinkzeichen: Berghütte bei Nacht mit blinkender Lampe, Morsetabelle zum Antippen, Lagerfeuer am Ende (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; unter y 390 liegt am Rechner der Text).

import { MORSE, MORSE_STAB, type MorseSheet } from '../sim/morse';
import { topicHtml } from './art';
import { t as say } from './i18n';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const MORSE_FILM = 73; // Platz in FILMS (main.ts)
/** pos: Buchstabe, der gerade blinkt, trail: Zeichen mitschreiben, bad: falsch getippt, done: Wort fertig */
export interface MorseShot { /** 1: Wal statt Lampe */ kit?: number; what: 'hut' | 'sheet' | 'end'; sheet?: MorseSheet; pos?: number; trail?: boolean; bad?: number; done?: boolean }
export const DOT = 0.32, DASH = 0.95, PAUSE = 0.38, REST = 1.5, LEAD = 0.5;
/** Wann blinkt es? Liefert, ob die Lampe b Sekunden nach dem Start leuchtet und wie viele Zeichen fertig sind. */
export function blink(code: string, b: number): { on: boolean; seen: number } {
  const len = [...code].reduce((a, c) => a + (c === '.' ? DOT : DASH) + PAUSE, 0) + REST; if (b < LEAD) return { on: false, seen: 0 };
  let u = (b - LEAD) % len, seen = 0; for (const c of code) { const d = c === '.' ? DOT : DASH; if (u < d) return { on: true, seen }; seen++; if (u < d + PAUSE) return { on: false, seen }; u -= d + PAUSE; } return { on: false, seen };
}
const cell = (i: number): [number, number] => [436 + (i % 4) * 90, 62 + Math.floor(i / 4) * 112];
export const morseSpot = (i: number): [number, number, number, number] => { const [x, y] = cell(i); return [x - 42, y - 4, 84, 108]; };
function signs(c: Ctx, code: string, x: number, y: number, k: number, col: string): void { const w = [...code].reduce((a, q) => a + (q === '.' ? 8 : 20) + 6, -6) * k; let u = x - w / 2; for (const q of code) { const d = (q === '.' ? 8 : 20) * k; box(c, col, u, y - 4 * k, d, 8 * k, 4 * k); u += d + 6 * k; } }
function night(c: Ctx, t: number, on: boolean): void {
  const g = c.createLinearGradient(0, -20, 0, 380); g.addColorStop(0, '#0d1638'); g.addColorStop(1, '#3a4f86'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 820); for (let i = 0; i < 46; i++) { c.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t * 0.7 + i)); oval(c, '#fff', (i * 197) % 1040 - 20, (i * 83) % 210, 1.6); } c.globalAlpha = 1;
  c.fillStyle = '#2a3868'; c.beginPath(); c.moveTo(-60, 330); for (const [x, y] of [[60, 210], [170, 290], [420, 150], [560, 250], [720, 130], [860, 240], [960, 170], [1060, 280]]) c.lineTo(x, y); c.lineTo(1060, 760); c.lineTo(-60, 760); c.fill();
  c.fillStyle = '#1c2850'; c.beginPath(); c.moveTo(-60, 400); c.lineTo(120, 280); c.lineTo(300, 214); c.lineTo(400, 262); c.lineTo(560, 350); c.lineTo(1060, 380); c.lineTo(1060, 760); c.lineTo(-60, 760); c.fill(); c.fillStyle = '#e8f0fa'; c.beginPath(); c.moveTo(206, 249); c.lineTo(300, 214); c.lineTo(372, 248); c.lineTo(330, 243); c.lineTo(300, 256); c.lineTo(262, 243); c.fill();
  if (on) { glow(c, 'rgba(255,226,130,.85)', 300, 150, 190); }
}
function hut(c: Ctx, t: number, on: boolean): void {
  box(c, '#5a3f2c', 238, 158, 62, 60, 3); for (let i = 0; i < 4; i++) line(c, 'rgba(0,0,0,.25)', 2, 238, 172 + i * 13, 300, 172 + i * 13); c.fillStyle = '#e8f0fa'; c.beginPath(); c.moveTo(226, 162); c.lineTo(269, 126); c.lineTo(312, 162); c.fill(); box(c, on ? '#ffd98a' : '#39476e', 254, 176, 22, 20, 2);
  soldier(c, 334, 190, 0.62, 1, t, 'calm'); line(c, '#8a93a0', 5, 304, 214, 304, 172); box(c, '#39404a', 284, 132, 40, 42, 8); oval(c, '#1c2026', 304, 153, 16); oval(c, on ? '#fff6c8' : '#5a5540', 304, 153, 12); if (on) for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.39; line(c, 'rgba(255,240,170,.9)', 4, 304 + 27 * Math.cos(a), 153 + 27 * Math.sin(a), 304 + 42 * Math.cos(a), 153 + 42 * Math.sin(a)); }
}
function soldier(c: Ctx, x: number, y: number, k: number, i: number, t: number, mood: 'calm' | 'glad'): void {
  const S = ['#f0c9a4', '#c98d62', '#8a5a3c', '#e8b98c'][i % 4]; c.save(); c.translate(x, y + 1.5 * Math.sin(t * 1.8 + i)); c.scale(k, k); c.fillStyle = '#5f6f4a'; c.beginPath(); c.moveTo(-32, 62); c.quadraticCurveTo(-32, 24, -10, 22); c.lineTo(10, 22); c.quadraticCurveTo(32, 24, 32, 62); c.fill(); box(c, '#b8443a', -17, 17, 34, 11, 5); oval(c, S, 0, 0, 19, 21); c.fillStyle = '#4c5a3c'; c.beginPath(); c.moveTo(-25, -5); c.quadraticCurveTo(-23, -31, 0, -31); c.quadraticCurveTo(23, -31, 25, -5); c.fill();
  for (const d of [-1, 1]) if (mood === 'glad') { c.strokeStyle = '#23272f'; c.lineWidth = 2.6; c.beginPath(); c.arc(d * 7, 3, 3.8, 3.4, 6); c.stroke(); } else oval(c, '#23272f', d * 7, 2, 2.5, 3.2); c.strokeStyle = '#8a3a30'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, 8, 6, 0.4, 2.74); c.stroke(); c.restore();
}
/** 1: im Hafen liegt ein Wal quer und morst mit seiner Fontäne statt mit der Lampe */
let whaley = false;
function harbour(c: Ctx, t: number): void {
  box(c, '#a6dcee', -400, -300, 1800, 700, 0); glow(c, 'rgba(255,240,190,.9)', 560, 60, 260); for (let i = 0; i < 6; i++) for (const [u, v, r] of [[0, 0, 26], [28, -9, 22], [54, 3, 20]]) oval(c, 'rgba(255,255,255,.8)', ((i * 260 + t * 6) % 1400) - 220 + u, 40 + (i % 2) * 46 + v, r * 1.2, r * 0.8);
  for (let i = 0; i < 15; i++) { const x = i * 84 - 90, h = 40 + ((i * 37) % 34); box(c, ['#f0dcb8', '#e8b8a0', '#d8e0c0', '#f4e8d0'][i % 4], x, 232 - h, 68, h + 6, 0); c.fillStyle = i % 2 ? '#c8685a' : '#a85a50'; c.beginPath(); c.moveTo(x - 6, 233 - h); c.lineTo(x + 34, 210 - h); c.lineTo(x + 74, 233 - h); c.fill(); for (let q = 0; q < 2; q++) box(c, '#6a8aa8', x + 12 + q * 28, 246 - h, 13, 15, 2); }
  box(c, '#4aa6c0', -400, 230, 1800, 700, 0); box(c, '#5cb6cc', -400, 230, 1800, 14, 0); for (let i = 0; i < 26; i++) box(c, 'rgba(255,255,255,.32)', ((i * 173 + t * 10) % 1200) - 100, 262 + ((i * 47) % 260), 38, 3.4, 2);
}
/** Wal nach rechts, Rücken etwa bei y; on: pustet gerade; glad: lacht */
function whale(c: Ctx, x: number, y: number, k: number, t: number, on: boolean, glad = false): void {
  c.save(); c.translate(x, y + 2.5 * Math.sin(t * 1.5)); c.scale(k, k); const B = '#4a78b0', q = on ? 1 : 0;
  if (on) { for (const d of [-1, 0, 1]) { c.strokeStyle = d ? '#d4f2fc' : '#ffffff'; c.lineWidth = d ? 9 : 12; c.beginPath(); c.moveTo(16, -38); c.quadraticCurveTo(16 + d * 6, -96, 16 + d * 40, -88 + Math.abs(d) * 22); c.stroke(); } for (let i = 0; i < 9; i++) { const u = (t * 1.6 + i / 9) % 1, d = ((i % 5) - 2) / 2; oval(c, '#eafaff', 16 + d * 58 * u, -92 - 34 * u * (1 - u) * 4 + 70 * u * u, 4.6 - 2 * u); } glow(c, 'rgba(255,255,255,.55)', 16, -78, 60); }
  c.fillStyle = B; c.beginPath(); c.moveTo(-86, 20); c.quadraticCurveTo(-84, -24, -30, -36); c.quadraticCurveTo(28, -48, 66, -14); c.quadraticCurveTo(82, 4, 78, 30); c.lineTo(-86, 30); c.fill(); c.beginPath(); c.moveTo(-74, 18); c.quadraticCurveTo(-104, 0, -108, -34); c.quadraticCurveTo(-128, -36, -138, -54 + 4 * Math.sin(t * 2)); c.quadraticCurveTo(-116, -58, -104, -44); c.quadraticCurveTo(-92, -60, -72, -56 + 4 * Math.sin(t * 2)); c.quadraticCurveTo(-78, -36, -94, -32); c.quadraticCurveTo(-88, -10, -58, -8); c.fill();
  c.fillStyle = '#dcecf8'; c.beginPath(); c.moveTo(78, 30); c.quadraticCurveTo(80, 18, 76, 8); c.quadraticCurveTo(40, 24, -8, 20); c.lineTo(-14, 30); c.fill(); c.strokeStyle = '#2a4a78'; c.lineWidth = 3; c.beginPath(); c.moveTo(77, glad ? 0 : 7); c.quadraticCurveTo(54, glad ? 20 : 17, 34, glad ? 8 : 14); c.stroke(); oval(c, '#fff', 46, -6, 6.6, 7.4 - 5 * q * 0.6); oval(c, '#1a2238', 48, -5, 3.4, 4.2 - 2.4 * q); oval(c, 'rgba(255,130,130,.5)', 32, 5, 7, 4.4); oval(c, '#33588a', 16, -38, 7, 2.6);
  box(c, 'rgba(92,182,204,.88)', -150, 22, 290, 22, 11); for (const d of [-1, 1]) box(c, 'rgba(255,255,255,.7)', d * 74 - 26 + 4 * Math.sin(t * 2 + d), 19, 52, 5, 2.5); c.restore();
}
function boat(c: Ctx, x: number, y: number, t: number, i: number): void { c.save(); c.translate(x, y + 2 * Math.sin(t * 1.7 + i)); line(c, '#8a6040', 3, 0, 0, 0, -44); c.fillStyle = '#fff6e4'; c.beginPath(); c.moveTo(4, -42); c.lineTo(28, -7); c.lineTo(4, -7); c.fill(); c.fillStyle = ['#d8604c', '#3f8f86', '#e8a83c'][i % 3]; c.beginPath(); c.moveTo(-30, -3); c.lineTo(34, -3); c.lineTo(24, 12); c.lineTo(-20, 12); c.fill(); c.restore(); }
function bay(c: Ctx, s: MorseShot, t: number, b: number, still: boolean): void {
  if (s.what === 'hut') { const on = blink(MORSE.S, b).on || still; harbour(c, t); for (let i = 0; i < 4; i++) boat(c, [230, 330, 700, 800][i], 262, t, i); whale(c, 490, 306, 1.55, t, on); for (const [x, i] of [[300, 1], [700, 2]] as const) boat(c, x, 372, t, i); return; }
  harbour(c, t); for (let i = 0; i < 3; i++) boat(c, [170, 830, 900][i], 262, t, i); for (let i = 0; i < 6; i++) { const u = (t * 0.35 + i / 6) % 1; oval(c, `rgba(234,250,255,${1 - u})`, 520 + ((i % 3) - 1) * 70 * u, 176 - 60 * u, 6); } whale(c, 480, 330, 2, t, Math.sin(t * 2.4) > 0.2, true);
  for (const [x, i] of [[372, 0], [430, 1], [600, 3]] as const) { const y = 252 + (x > 500 ? 24 : 0); child(c, x, y + 10, 0.85, i, t, 'glad'); } c.save(); c.translate(664, 330); c.rotate(-0.25 + 0.05 * Math.sin(t * 2)); c.fillStyle = '#f2b63a'; c.beginPath(); c.moveTo(-34, -14); c.lineTo(34, -14); c.lineTo(0, 44); c.fill(); line(c, '#b86a2a', 11, -34, -14, 34, -14); for (const [x, y] of [[-14, 0], [12, 0], [0, 18]]) oval(c, '#d8402f', x, y, 6.4); c.restore();
  for (let i = 0; i < 20; i++) { const u = (t * 0.2 + i * 0.137) % 1; box(c, ['#ff8a5a', '#ffe08a', '#5ad0a0', '#ffffff'][i % 4], 210 + ((i * 97) % 580) + 14 * Math.sin(t * 2 + i), -20 + 400 * u, 8, 11, 2); }
}
function sheet(c: Ctx, s: MorseShot, t: number, b: number, still: boolean): void {
  const q = s.sheet!, code = MORSE[q.word[s.pos ?? 0]], f = s.done ? { on: Math.sin(t * 9) > 0 && b < 1.4, seen: 0 } : blink(code, b); if (whaley) { harbour(c, t); whale(c, 288, 218, 0.8, t, f.on, s.done); } else { night(c, t, f.on); hut(c, t, f.on); }
  box(c, 'rgba(8,12,28,.5)', 386, 50, 368, 236, 12); box(c, '#f4e8c8', 382, 46, 368, 236, 12);
  q.table.forEach((l, i) => { const [x, y] = cell(i), hit = s.done && q.word.includes(l), bad = s.bad === i; box(c, bad ? '#f2a496' : hit ? '#bfe6b0' : '#fffaf0', x - 40, y, 80, 100, 9); c.strokeStyle = bad ? '#c63a2a' : '#cdb98a'; c.lineWidth = 3; c.beginPath(); c.roundRect(x - 40, y, 80, 100, 9); c.stroke(); c.fillStyle = '#2a2a34'; c.font = '700 48px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(l, x, y + 38); signs(c, MORSE[l], x, y + 80, 0.82, '#8a4a1a'); });
  // Mitschrift unter dem Berg: fertige Buchstaben und beim ersten Wort die gesehenen Zeichen
  const n = q.word.length, x0 = 500 - ((n - 1) * 64) / 2; for (let i = 0; i < n; i++) { const got = s.done || i < (s.pos ?? 0), now = !s.done && i === s.pos, x = x0 + i * 64, up = s.done ? 8 * Math.abs(Math.sin(t * 5 + i * 0.6)) * (1 - ease(b, 1.6, 2.4)) : 0; box(c, got ? '#ffd86a' : now ? '#fff' : 'rgba(255,255,255,.28)', x - 27, 306 - up, 54, 62, 9); if (now) { c.strokeStyle = '#ffb52a'; c.lineWidth = 4; c.beginPath(); c.roundRect(x - 27, 306, 54, 62, 9); c.stroke(); } c.fillStyle = '#23272f'; c.font = '700 42px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; if (got) c.fillText(q.word[i], x, 339 - up); else if (now) c.fillText('?', x, 339); }
  if (!s.done && (s.trail || still)) { const got = still ? code : code.slice(0, f.seen + (f.on ? 1 : 0)); if (got) { box(c, 'rgba(8,12,28,.75)', 236, 262, 134, 30, 15); signs(c, got, 303, 277, 1, '#ffe08a'); } }
}
export function drawMorse(c: Ctx, s: MorseShot, t: number, b: number, still = false): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; whaley = !!s.kit;
  if (whaley && s.what !== 'sheet') bay(c, s, t, b, still);
  else if (s.what === 'sheet') sheet(c, s, t, b, still);
  else if (s.what === 'hut') { const f = blink(MORSE.S, b), on = f.on || still; c.save(); c.translate(500, 150); c.scale(1.5, 1.5); c.translate(-306, -128); night(c, t, on); hut(c, t, on); c.restore(); }
  else {
    night(c, t, false); c.fillStyle = '#e8f0fa'; c.beginPath(); c.moveTo(-60, 306); c.quadraticCurveTo(500, 262, 1060, 306); c.lineTo(1060, 760); c.lineTo(-60, 760); c.fill(); glow(c, 'rgba(255,170,70,.75)', 500, 330, 250);
    for (const [x, i] of [[320, 0], [412, 1], [588, 2], [680, 3]] as const) { soldier(c, x, 268, 1.15, i, t, 'glad'); const h = 6 * Math.sin(t * 2 + i); c.fillStyle = '#f2b63a'; c.beginPath(); c.moveTo(x + 14, 312 + h); c.lineTo(x + 50, 304 + h); c.lineTo(x + 36, 340 + h); c.fill(); line(c, '#b86a2a', 6, x + 14, 312 + h, x + 50, 304 + h); oval(c, '#d8402f', x + 30, 314 + h, 4); oval(c, '#d8402f', x + 37, 324 + h, 3.4); }
    for (const a of [-1, 1]) line(c, '#5a3a20', 13, 500 - 40 * a, 372, 500 + 34 * a, 356); for (let i = 0; i < 5; i++) { const h = 44 + 16 * Math.sin(t * 8 + i * 2), x = 474 + i * 13; c.fillStyle = ['#ff7a2a', '#ffb52a', '#ffe07a', '#ffb52a', '#ff7a2a'][i]; c.beginPath(); c.moveTo(x - 12, 360); c.quadraticCurveTo(x - 10, 340, x, 360 - h); c.quadraticCurveTo(x + 10, 340, x + 12, 360); c.fill(); }
  }
  c.restore();
}
export function morseCard(c: WinCtx): string {
  const { s, esc } = c, x = s.morse!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'whalecode' : 'beacon', 'play:morse')}<b>${esc(say(x.kit ? 'bkz_t_1' : 'bkz_t'))}</b><p>${esc(say(x.kit ? 'bkz_in_1' : 'bkz_in'))}</p><div class="aims"><button data-a="film" data-v="${MORSE_FILM}">${c.icon('Play')}<span>${esc(say((x.round || x.pos ? 'bkz_on' : 'bkz_go') + (x.kit ? '_1' : '')))}<small>${esc(say(x.kit ? 'bkz_go_s_1' : 'bkz_go_s', { a: MORSE_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'morse', at: -1 }))}">${esc(say(x.kit ? 'bkz_no_1' : 'bkz_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
