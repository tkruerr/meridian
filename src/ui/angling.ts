// Wettangeln im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; am Rechner beginnt der Text bei y 380): ein See am Abend, links der
// Steg mit der Anglerin, rechts der Schwimmer. Er zuckt beim Knabbern und verschwindet beim Biss, und ein Schatten verrät, wie nah der Fisch schon ist.

import { ANGLING_NIB, ANGLING_STAB, anglingPlan } from '../sim/angling';
import { topicHtml } from './art';
import { figure } from './folk';
import { child } from './quiz';
import { t as say } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const ANGLING_FILM = 93; // Platz in FILMS (main.ts)
/** aim: der Schwimmer liegt im Wasser und schreibt die Zeit in clock; pull: gezogen, hit Güte, early zu früh; n: Ergebnis am Ende */
export interface AnglingShot { what: 'scene' | 'aim' | 'pull' | 'end'; seed: number; round: number; clock?: { v: number }; hit?: number; early?: boolean; caught?: readonly number[]; n?: number }
const LAKE = 236, FX = 610, FY = 306, TIP = [470, 150] as const, FISH = ['#8a9aa8', '#c8a050', '#d87848', '#5a9a88', '#6a8a4a'];
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const curve = (c: Ctx, f: string, w: number, x: number, y: number, mx: number, my: number, X: number, Y: number): void => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx, my, X, Y); c.stroke(); };
const ripple = (c: Ctx, x: number, y: number, r: number, a: number): void => { c.strokeStyle = `rgba(255,240,215,${a})`; c.lineWidth = 2.6; c.beginPath(); c.ellipse(x, y, r, r * 0.28, 0, 0, 7); c.stroke(); };
/** Fisch von der Seite, Kopf nach rechts, Länge etwa 60 k */
export function fish(c: Ctx, x: number, y: number, k: number, col: string, turn: number, pike = false): void {
  c.save(); c.translate(x, y); c.rotate(turn); c.scale(k, k); const w = pike ? 40 : 27, h = pike ? 11 : 14;
  poly(c, col, -w + 5, 0, -w - 17, -14, -w - 11, 0, -w - 17, 14); poly(c, col, pike ? -20 : -8, -h + 3, pike ? -14 : 2, -h - 9, pike ? 0 : 12, -h + 4); oval(c, col, 0, 0, w, h); c.save(); c.beginPath(); c.ellipse(0, 0, w, h, 0, 0, 7); c.clip(); oval(c, 'rgba(255,244,220,.5)', 2, h * 0.75, w, h * 0.62); for (let i = 0; i < (pike ? 6 : 4); i++) oval(c, 'rgba(20,30,40,.18)', -w + 14 + i * 11, -3 - (i % 2) * 3, 3, 3); c.restore();
  poly(c, 'rgba(20,30,40,.3)', -4, 3, -14, 11, 0, 8); oval(c, '#fff6e0', w - 10, -3, 4.2, 4.2); oval(c, '#1a2030', w - 9, -3, 2.2, 2.2); curve(c, '#3a2a30', 1.8, w - 9, 5, w - 5, 6.5, w - 1.5, 4); c.restore();
}
function lake(c: Ctx, t: number): void {
  c.fillStyle = '#8ec5e8'; c.fillRect(-60, -60, 1120, 340); poly(c, '#4a4a6a', -60, 240, 60, 176, 190, 222, 340, 160, 480, 224, 640, 172, 800, 226, 930, 170, 1060, 220, 1060, 250, -60, 250); for (let i = 0; i < 34; i++) { const x = -40 + i * 33 + (i % 3) * 8, h = 22 + (i % 4) * 7; poly(c, '#26383c', x - h * 0.34, LAKE + 2, x, LAKE - h, x + h * 0.34, LAKE + 2); }
  c.fillStyle = '#2f5a78'; c.fillRect(-60, LAKE, 1120, 540); for (let i = 0; i < 9; i++) { const w = 150 - i * 11; oval(c, `rgba(255,205,130,${0.3 - i * 0.026})`, 648 + 7 * Math.sin(t * 1.3 + i), LAKE + 8 + i * 13, w * 0.5, 3.2); } for (let i = 0; i < 26; i++) line(c, 'rgba(210,230,240,.16)', 2.4, ((i * 173 + t * 9) % 1100) - 50, 250 + ((i * 47) % 260), ((i * 173 + t * 9) % 1100) - 16, 250 + ((i * 47) % 260));
  for (const x of [748, 770, 792, 836, 868, 160, 128]) { const s = 3 * Math.sin(t * 1.2 + x); curve(c, '#4a6a44', 4, x, 372, x, 320, x + s, 276 + (x % 3) * 9); line(c, '#6a4430', 9, x + s * 0.8, 296 + (x % 3) * 9, x + s, 278 + (x % 3) * 9); } for (const [x, k] of [[800, 1], [846, 0.8]] as const) { oval(c, '#3f6e48', x, 366, 24 * k, 6 * k); oval(c, '#f0b8c0', x + 4, 361, 6 * k, 4 * k); }
}
/** Steg mit Eimer und der Anglerin; bend biegt die Rute */
function pier(c: Ctx, bend: number, glad: boolean, fx: number, fy: number, caught: number): void {
  for (const x of [222, 306, 390]) box(c, '#4a3226', x, 330, 12, 80, 2); box(c, '#8a5e3e', 60, 318, 356, 18, 3); for (let i = 0; i < 9; i++) line(c, 'rgba(40,24,18,.45)', 2, 92 + i * 38, 320, 92 + i * 38, 334); line(c, 'rgba(255,214,150,.4)', 2.4, 62, 319, 414, 319);
  box(c, '#5a7a94', 246, 288, 34, 31, 4); oval(c, '#3a5468', 263, 289, 17, 5); for (let i = 0; i < Math.min(3, caught); i++) { c.save(); c.translate(254 + i * 9, 288); c.rotate((i - 1) * 0.2); poly(c, FISH[i], -3, 0, -8, -17, 0, -12, 8, -17, 3, 0); c.restore(); }
  figure(c, 352, 322, 1.25, { coat: '#c8503e', skin: '#d8a078', hair: '#6a4028', hat: '#c8a050', up: glad ? 0.62 : 0.4, i: 0 }); const hx = 377, hy = 247, [ax, ay] = [TIP[0] - 46 * bend, TIP[1] + 34 * bend];
  curve(c, '#5a3a24', 6, hx - 18, hy + 26, hx + 10, hy - 14, hx + 34, hy - 46); curve(c, '#a8703c', 3.6, hx + 30, hy - 40, ax - 40, ay - 8 - 30 * bend, ax, ay); oval(c, '#2a2a34', hx - 1, hy + 8, 6, 6); curve(c, 'rgba(255,250,235,.8)', 1.5, ax, ay, (ax + fx) / 2, (ay + fy) / 2 + 44 * (1 - bend), fx, fy);
}
function float(c: Ctx, x: number, y: number, tilt: number): void { c.save(); c.translate(x, y); c.rotate(tilt); line(c, '#f4ead2', 3.4, 0, -20, 0, -36); oval(c, '#f4ead2', 0, 0, 13, 17); c.save(); c.beginPath(); c.rect(-20, -40, 40, 38); c.clip(); oval(c, '#e04a38', 0, 0, 13, 17); c.restore(); oval(c, 'rgba(255,255,255,.6)', -5, -8, 3, 4.5); oval(c, '#ffd27a', 0, -37, 3.4, 3.4); c.restore(); }
const word = (c: Ctx, text: string, x: number, y: number, px: number, col: string): void => { c.font = `800 ${px}px sans-serif`; c.textAlign = 'center'; c.strokeStyle = '#1c2036'; c.lineWidth = 9; c.strokeText(text, x, y); c.fillStyle = col; c.fillText(text, x, y); };
export function drawAngling(c: Ctx, s: AnglingShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; lake(c, t); const got = s.caught ?? [], many = got.filter((h) => h > 0).length, big = s.round === 4;
  if (s.what === 'aim') {
    const p = anglingPlan(s.seed, s.round), ms = Math.max(0, Math.round(b * 1000)), u = ms % p.lap, nib = p.nibs.find((n) => u >= n && u < n + ANGLING_NIB), late = u - p.bite, under = late >= 0 && late < 1300; if (s.clock) s.clock.v = ms;
    const near = late >= 0 ? (under ? 1 : 1 - ease(late, 1300, 2100)) : ease(u, 200, p.nibs[0]) * (nib !== undefined ? 0.96 : 0.8 + 0.06 * Math.sin(u / 160)), sx = FX + 190 * (1 - near) + 16, k = big ? 1.9 : 1.15;
    c.globalAlpha = 0.42; c.save(); c.translate(sx, FY + 44); c.scale(-1, 1); fish(c, 0, 0, k, '#142a3e', 0, big); c.restore(); c.globalAlpha = 1;
    const dip = under ? 46 * ease(late, 0, 120) : nib !== undefined ? 8 * Math.abs(Math.sin(((u - nib) / ANGLING_NIB) * Math.PI * 2)) : 2 * Math.sin(t * 2.2), fall = ease(b, 0, 0.35), y = FY - 90 * (1 - fall) + dip;
    if (under) { glow(c, 'rgba(255,225,150,.75)', FX, FY + 6, 96); for (let i = 0; i < 3; i++) { const q = ((late / 700 + i / 3) % 1); ripple(c, FX, FY + 6, 16 + 66 * q, 0.95 * (1 - q)); } for (let i = 0; i < 7; i++) { const q = Math.min(1, late / 480); oval(c, `rgba(240,248,255,${1 - q})`, FX + (i - 3) * 15 * q, FY - 46 * Math.sin(q * 3) * (0.6 + (i % 3) * 0.25), 4.4, 5.4); } }
    else ripple(c, FX, FY + 6, nib !== undefined ? 20 + ((u - nib) / ANGLING_NIB) * 20 : 18 + 2 * Math.sin(t * 2), nib !== undefined ? 0.7 : 0.4);
    c.save(); c.beginPath(); c.rect(FX - 60, 0, 120, FY + 9); c.clip(); float(c, FX, y, under ? 0.2 : nib !== undefined ? 0.22 * Math.sin((u - nib) / 40) : 0.05 * Math.sin(t * 1.7)); c.restore(); if (!under) oval(c, 'rgba(24,50,72,.55)', FX, FY + 10, 15, 4);
    pier(c, under ? 0.6 : nib !== undefined ? 0.1 : 0, false, FX, Math.min(FY + 6, y - 34), many);
  } else if (s.what === 'pull') {
    const h = s.hit ?? 0, q = ease(b, 0, 0.7), x = FX - 70 * q, y = FY - (h ? 116 : 90) * q; for (let i = 0; i < 2; i++) { const v = Math.min(1, b / 1.1 + i * 0.2); ripple(c, FX, FY + 6, 20 + 80 * v, 0.8 * (1 - v)); } for (let i = 0; i < 9; i++) { const v = Math.min(1, b / 0.8); oval(c, `rgba(235,246,255,${1 - v})`, FX + (i - 4) * 18 * v, FY - 80 * Math.sin(v * 3) * (0.5 + (i % 3) * 0.3), 5, 6); }
    pier(c, h ? 0.75 - 0.25 * q : 0.1, h > 0, x, y - (h ? 0 : 14), many);
    if (h) { const k = (big ? 1.35 : 0.7) + 0.24 * h; glow(c, 'rgba(255,220,140,.6)', x, y + 26, 110); fish(c, x, y + 34 * k, k, FISH[big ? 4 : (s.seed + s.round) % 4], -1.25 + 0.22 * Math.sin(t * 13), big); } else { float(c, x, y, 0.3 * Math.sin(t * 6)); curve(c, '#d8dce4', 3, x, y + 18, x + 1, y + 40, x - 9, y + 34); if (s.early) { const v = ease(b, 0.1, 1); c.globalAlpha = 0.45 * (1 - v); c.save(); c.translate(FX + 30 + 180 * v, FY + 40); fish(c, 0, 0, big ? 1.9 : 1.15, '#142a3e', 0, big); c.restore(); c.globalAlpha = 1; } }
    c.globalAlpha = 1 - ease(b, 1.1, 1.5); word(c, h ? '+' + h * (big ? 2 : 1) : say(s.early ? 'agl_f_early' : 'agl_f_late'), h ? x + 92 : 560, h ? y + 34 : 158, h ? 46 : 34, h ? '#ffd27a' : '#f0e6d8'); c.globalAlpha = 1;
  } else {
    const end = s.what === 'end', n = s.n ?? 1; pier(c, 0, end, FX, FY - 30, end ? many : 0); float(c, FX, FY + 2 * Math.sin(t * 2), 0.05 * Math.sin(t * 1.7)); ripple(c, FX, FY + 6, 20, 0.4); for (let i = 0; i < 2; i++) child(c, 300 - i * 170, 319 - 23, 0.86, i + 1, t, 'glad');
    const u = (t * 0.45) % 1; if (u < 0.5) { const v = u * 2; fish(c, 690 + 70 * v, FY + 8 - 74 * Math.sin(v * Math.PI), 0.8, FISH[Math.floor(t * 0.45) % 4], -0.9 + 1.8 * v); } else ripple(c, 760, FY + 10, 60 * (u - 0.5), 0.9 - (u - 0.5) * 1.8);
    if (end && n > 1) for (let i = 0; i < n - 1; i++) { const v = (t * 0.45 + 0.35 + i * 0.3) % 1; if (v < 0.5) fish(c, 500 + i * 60 + 80 * v * 2, FY + 24 - 96 * Math.sin(v * 2 * Math.PI), i ? 1.2 : 0.8, FISH[i ? 4 : 2], -0.9 + 3.6 * v, i > 0); }
  }
  c.restore();
}
export function anglingCard(c: WinCtx): string {
  const { s, esc } = c, x = s.angling!, going = x.got.length > 0;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('angling', 'play:angling')}<b>${esc(say('agl_t'))}</b><p>${esc(say('agl_in'))}</p><div class="aims"><button data-a="film" data-v="${ANGLING_FILM}">${c.icon('Play')}<span>${esc(say(going ? 'agl_on' : 'agl_go'))}<small>${esc(say('agl_go_s', { a: ANGLING_STAB[3] }))}</small></span></button></div>${going ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'angling', ms: null }))}">${esc(say('agl_no'))}</button>`}<small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
