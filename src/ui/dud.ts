// Der Blindgänger: Stadtpark mit Grube, geöffneter Zünder mit Drähten, Zange, Lämpchen (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; unter y 390 liegt am Rechner der Text).

import { DUD_STAB, type DudFuse } from '../sim/dud';
import { topicHtml } from './art';
import { t as say } from './i18n';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const DUD_FILM = 71; // Platz in FILMS (main.ts)
/** cut: dieser Draht wird gerade durchtrennt, names: Farbnamen in der Sprache des Spielers */
export interface DudShot { what: 'park' | 'wires' | 'end'; fuse?: DudFuse; cut?: number; names?: readonly string[]; round?: number; ok?: number }
const WIRE = ['#e2402f', '#2f7fe2', '#f6c62f', '#3fae55', '#f6f6f2', '#23272f'], TOP = 104, LOW = 336;
const gap = (n: number): number => Math.min(112, 552 / n), wx = (n: number, i: number): number => 500 + (i - (n - 1) / 2) * gap(n);
export const dudSpot = (n: number, i: number): [number, number, number, number] => [wx(n, i) - gap(n) / 2, TOP - 14, gap(n), LOW - TOP + 62];
function bomb(c: Ctx, x: number, y: number, k: number, a: number): void { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); for (const d of [-1, 1]) { c.fillStyle = '#4a5a48'; c.beginPath(); c.moveTo(-70, 8 * d); c.lineTo(-122, 40 * d); c.lineTo(-128, 6 * d); c.fill(); } c.fillStyle = '#5f7259'; c.beginPath(); c.moveTo(-112, -12); c.quadraticCurveTo(-40, -46, 40, -40); c.quadraticCurveTo(100, -34, 116, 0); c.quadraticCurveTo(100, 34, 40, 40); c.quadraticCurveTo(-40, 46, -112, 12); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(20, -22, 66, 8, 0.03, 0, 7); c.fill(); for (const [u, v, r] of [[-50, 14, 15], [30, 20, 19], [74, -6, 11]]) oval(c, 'rgba(160,84,40,.65)', u, v, r, r * 0.6); box(c, '#c9b23f', -22, -39, 11, 78, 2); oval(c, '#3c4838', 4, 0, 15); c.restore(); }
function park(c: Ctx, t: number, done: boolean): void {
  const g = c.createLinearGradient(0, -20, 0, 260); g.addColorStop(0, '#7cc4ee'); g.addColorStop(1, '#e4f5fb'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 420); oval(c, '#fff3b8', 836, 66, 30); for (const [x, y] of [[180, 60], [560, 44]]) for (const [d, r] of [[-34, 20], [0, 30], [36, 22]]) oval(c, 'rgba(255,255,255,.9)', ((x + t * 5 + 100) % 1200) - 100 + d, y, r * 1.3, r * 0.8);
  for (let i = 0; i < 13; i++) { const h = 60 + ((i * 47) % 80), x = -30 + i * 84; box(c, i % 2 ? '#c4d2dc' : '#b4c6d4', x, 236 - h, 70, h + 20, 2); for (let k = 0; k < 6; k++) box(c, 'rgba(255,255,255,.55)', x + 10 + (k % 3) * 20, 248 - h + Math.floor(k / 3) * 24, 10, 13, 1); }
  c.fillStyle = '#84c465'; c.beginPath(); c.moveTo(-60, 244); c.quadraticCurveTo(480, 214, 1060, 246); c.lineTo(1060, 760); c.lineTo(-60, 760); c.fill(); c.fillStyle = '#73b356'; c.beginPath(); c.moveTo(-60, 330); c.quadraticCurveTo(520, 290, 1060, 340); c.lineTo(1060, 760); c.lineTo(-60, 760); c.fill();
  for (const [x, y, k] of [[70, 260, 1.15], [196, 246, 0.8], [806, 250, 0.9], [944, 264, 1.2]]) { box(c, '#7a5236', x - 8 * k, y - 44 * k, 16 * k, 50 * k, 3); for (const [dx, dy, r] of [[-26, -66, 32], [26, -66, 32], [0, -96, 38]]) oval(c, dy < -80 ? '#4f9a4c' : '#438a44', x + dx * k, y + dy * k, r * k); } void done;
}
function digger(c: Ctx, x: number, y: number, k: number): void { c.save(); c.translate(x, y); c.scale(k, k); box(c, '#3a3f46', -52, -18, 104, 24, 12); for (const d of [-32, 0, 32]) oval(c, '#7a828c', d, -6, 8); box(c, '#f2b430', -44, -58, 84, 40, 6); box(c, '#f2b430', -34, -98, 46, 44, 5); box(c, '#bfe3f2', -28, -92, 34, 28, 3); line(c, '#d99a1e', 12, 34, -46, 78, -96); line(c, '#d99a1e', 10, 78, -96, 112, -48); c.fillStyle = '#6a727c'; c.beginPath(); c.moveTo(98, -52); c.lineTo(128, -50); c.lineTo(122, -22); c.lineTo(100, -28); c.fill(); c.restore(); }
function tape(c: Ctx, x0: number, x1: number, y: number): void { for (const x of [x0, (x0 + x1) / 2, x1]) line(c, '#c9d2da', 6, x, y - 14, x, y + 40); for (let x = x0, i = 0; x < x1; x += 20, i++) box(c, i % 2 ? '#fff' : '#e2402f', x, y + 5 * Math.sin(((x - x0) / (x1 - x0)) * Math.PI * 2), 20, 11, 0); }
/** Geöffneter Zünder mit Drähten; der durchtrennte springt auseinander */
function wires(c: Ctx, s: DudShot, t: number, b: number): void {
  const f = s.fuse!, n = f.wires.length, cut = s.cut ?? -1, snap = cut >= 0 && b > 0.75, good = cut === f.at;
  c.fillStyle = '#46553f'; c.fillRect(-60, -60, 1120, 820); for (let i = 0; i < 26; i++) oval(c, i % 3 ? 'rgba(160,84,40,.32)' : 'rgba(255,255,255,.05)', (i * 173) % 1040, (i * 97) % 700, 20 + (i % 5) * 9, 12 + (i % 4) * 5);
  box(c, '#2c3629', 186, 44, 628, 392, 26); box(c, '#76837a', 194, 52, 612, 376, 22); box(c, '#20262a', 212, 68, 576, 318, 14); for (const [x, y] of [[203, 61], [797, 61], [203, 418], [797, 418]]) { oval(c, '#b9c2bc', x, y, 7); line(c, '#59635d', 2.4, x - 4, y - 3, x + 4, y + 3); }
  for (const y of [TOP - 22, LOW + 2]) box(c, '#3c464c', 226, y, 548, 22, 5);
  for (let i = 0; i < n; i++) {
    const x = wx(n, i), col = WIRE[f.wires[i]], sway = 13 * Math.sin(i * 1.9 + 1), mid = (TOP + LOW) / 2 - 14, part = (y0: number, y1: number, bend: number, edge: string, w: number): void => { c.strokeStyle = edge; c.lineWidth = w; c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x + bend, (y0 + y1) / 2, x, y1); c.stroke(); };
    for (const y of [TOP - 11, LOW + 13]) { oval(c, '#d0a95a', x, y, 11); oval(c, '#7a5f2a', x, y, 4.5); }
    if (snap && i === cut) { const q = ease(b, 0.75, 1), d = 26 * q; for (const [y0, y1] of [[TOP, mid - 8 - d], [LOW, mid + 8 + d]] as const) { part(y0, y1, sway + 14 * q, 'rgba(0,0,0,.5)', 17); part(y0, y1, sway + 14 * q, col, 13); oval(c, '#e8a45a', x, y1, 5); } }
    else { part(TOP, LOW, sway * 2, 'rgba(0,0,0,.5)', 17); part(TOP, LOW, sway * 2, col, 13); part(TOP + 8, LOW - 8, sway * 2 - 6, 'rgba(255,255,255,.35)', 2.4); }
    box(c, '#efe6cf', x - gap(n) / 2 + 5, LOW + 27, gap(n) - 10, 27, 4); c.fillStyle = '#2a2a24'; c.font = `700 ${n > 5 ? 19 : 21}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s.names?.[f.wires[i]] ?? '', x, LOW + 41, gap(n) - 16);
  }
  if (cut >= 0) { const x = wx(n, cut), y = (TOP + LOW) / 2 - 12, q = ease(b, 0, 0.5), open = b < 0.7 ? 0.34 : 0.05, off = b > 1.1 ? 220 * ease(b, 1.1, 1.7) : 0; c.save(); c.translate(x + 150 * (1 - q) + off, y + 120 * (1 - q) + off); c.rotate(0.62); for (const d of [-1, 1]) { c.save(); c.rotate(d * open); c.fillStyle = '#c3ccd4'; c.beginPath(); c.moveTo(-26, d * 2); c.lineTo(20, d * 13); c.lineTo(24, 0); c.fill(); line(c, '#e2402f', 15, 24, -d * 4, 128, -d * 17); c.restore(); } oval(c, '#7a828c', 20, 0, 8); c.restore(); }
  if (snap) { const z = b - 0.75; if (good) { glow(c, `rgba(120,255,140,${0.5 * Math.max(0, 1 - z / 2.4)})`, wx(n, cut), 210, 230); } else { c.fillStyle = `rgba(255,60,30,${0.4 * Math.max(0, Math.sin(z * 9)) * Math.max(0, 1 - z / 2.6)})`; c.fillRect(-60, -60, 1120, 820); for (let i = 0; i < 16; i++) { const q = Math.min(1, z / 2.8 + (i % 4) * 0.05); oval(c, `rgba(${170 + (i % 3) * 20},${170 + (i % 3) * 20},${172 + (i % 3) * 20},${0.8 * (1 - q)})`, wx(n, cut) + Math.sin(i * 2.4) * 160 * q, 236 - (i % 6) * 40 * q, 20 + 60 * q); } } }
  // Lämpchen je Zünder
  for (let i = 0; i < 3; i++) { const now = i === (s.round ?? 0), on = i < (s.round ?? 0) || (now && snap), col = on ? '#58e070' : now ? (Math.sin(t * 6) > 0 ? '#ff4a30' : '#7a2418') : '#4a2a24'; if (on || now) glow(c, on ? 'rgba(90,230,110,.5)' : 'rgba(255,80,50,.4)', 440 + i * 60, 409, 26); oval(c, '#1c2220', 440 + i * 60, 409, 14); oval(c, col, 440 + i * 60, 409, 10); }
}
export function drawDud(c: Ctx, s: DudShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.what === 'wires') wires(c, s, t, b);
  else if (s.what === 'park') {
    park(c, t, false); digger(c, 330, 300, 1.05); oval(c, '#8a6440', 540, 350, 158, 38); oval(c, '#5a3d26', 540, 346, 134, 28); bomb(c, 540, 322, 0.98, -0.16); c.fillStyle = '#8a6440'; c.beginPath(); c.moveTo(384, 352); c.quadraticCurveTo(540, 398, 696, 352); c.quadraticCurveTo(690, 404, 540, 408); c.quadraticCurveTo(390, 404, 384, 352); c.fill(); for (const [x, r] of [[418, 12], [474, 9], [622, 13], [664, 8]]) oval(c, '#a87a50', x, 380, r, r * 0.7);
    tape(c, 290, 710, 400); child(c, 728, 330, 0.85, 2, t, 'oh'); child(c, 776, 336, 0.85, 4, t + 1, 'ask'); oval(c, '#e2402f', 752, 366, 11);
  } else {
    park(c, t, true); box(c, '#5b6470', 640, 288, 214, 22, 4); box(c, '#3f7f5a', 812, 226, 70, 78, 8); box(c, '#bfe3f2', 842, 236, 34, 30, 4); for (const x of [676, 732, 846]) { oval(c, '#23272f', x, 316, 19); oval(c, '#9aa4ae', x, 316, 8); } bomb(c, 726, 262, 0.62, 0); line(c, '#e2402f', 5, 690, 236, 690, 292); line(c, '#e2402f', 5, 760, 236, 760, 292);
    for (const [x, i] of [[300, 1], [372, 2], [444, 3], [516, 4], [588, 0]] as const) child(c, x, 368, 1.05, i, t + i, 'glad'); for (let i = 0; i < 9; i++) { const x = 236 + i * 62, y = 392 + (i % 3) * 14; line(c, '#4a8a3c', 2.4, x, y, x, y + 14); oval(c, ['#fff', '#f6c62f', '#e87aa0'][i % 3], x, y, 5); }
    for (let i = 0; i < 6; i++) { const x = 270 + i * 88, y = 96 + 26 * Math.sin(t * 0.8 + i * 1.7); line(c, 'rgba(90,90,90,.5)', 1.5, x, y + 26, x + 6 * Math.sin(t + i), y + 74); oval(c, WIRE[i % 5], x, y, 19, 24); oval(c, 'rgba(255,255,255,.5)', x - 6, y - 8, 5, 7); }
  }
  c.restore();
}
export function dudCard(c: WinCtx): string {
  const { s, esc } = c, x = s.dud!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('olduxb', 'play:dud')}<b>${esc(say('bdg_t'))}</b><p>${esc(say('bdg_in'))}</p><div class="aims"><button data-a="film" data-v="${DUD_FILM}">${c.icon('Play')}<span>${esc(say(x.round ? 'bdg_on' : 'bdg_go'))}<small>${esc(say('bdg_go_s', { a: DUD_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'dud', at: -1 }))}">${esc(say('bdg_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
