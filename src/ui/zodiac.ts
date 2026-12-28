// Die Sternwarte im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; am Rechner beginnt der Text bei y 380): Kuppel mit Fernrohr
// über der Stadt, dann der Blick in den Himmel. Aus dem fertigen Linienzug wird für einen Augenblick das, was er darstellt.

import { zodiacSky, ZODIAC_STAB } from '../sim/zodiac';
import { topicHtml } from './art';
import { figure } from './folk';
import { t as say } from './i18n';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const ZODIAC_FILM = 88; // Platz in FILMS (main.ts)
/** show: Linien leuchten, dann verlöschen sie; draw: selbst verbinden; done: fertiges Bild; pos: schon verbundene Sterne; bad: falscher Stern; hint: nächster Stern funkelt */
export interface ZodiacShot { /** 1: Bienentanz */ kit?: number; what: 'scene' | 'show' | 'draw' | 'done' | 'end'; seed: number; round: number; pos?: number; bad?: number; hint?: boolean; n?: number }
const PALE = '#fff2c8', GOLD = '#f4c84a', INK = '#0c1423', DARK = '#1a2338';
const px = (x: number): number => 500 + (x - 5) * 41, py = (y: number): number => 80 + y * 34;
export const zodiacSpot = (at: readonly [number, number]): readonly [number, number, number, number] => [px(at[0]) - 24, py(at[1]) - 23, 48, 46];
const hash = (n: number): number => { const v = Math.sin(n * 91.7) * 43758.5453; return v - Math.floor(v); };
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
function night(c: Ctx, t: number): void {
  const g = c.createLinearGradient(0, -60, 0, 560); g.addColorStop(0, '#0b1230'); g.addColorStop(0.55, '#27305e'); g.addColorStop(1, '#8a5a6a'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 820);
  c.save(); c.translate(500, 170); c.rotate(-0.32); for (let i = 0; i < 9; i++) glow(c, 'rgba(150,140,210,.16)', -520 + i * 130, 26 * Math.sin(i * 2.1), 130); c.restore();
  for (let i = 0; i < 90; i++) { c.globalAlpha = 0.25 + 0.3 * Math.abs(Math.sin(t * (0.5 + hash(i)) + i)); oval(c, '#cfd8ff', -50 + hash(i + 3) * 1100, -40 + hash(i * 2.7) * 430, 0.7 + 0.6 * hash(i * 5)); } c.globalAlpha = 1;
}
function star(c: Ctx, x: number, y: number, r: number, f = PALE, a = 1): void { c.save(); c.globalAlpha *= a; glow(c, 'rgba(255,226,150,.5)', x, y, r * 4); c.fillStyle = f; c.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.42 : r * 1.5, v = (i * Math.PI) / 4; c.lineTo(x + q * Math.cos(v), y + q * Math.sin(v)); } c.fill(); c.restore(); }
/** Dächer unten, die Kuppel rechts mit ausgefahrenem Fernrohr */
function town(c: Ctx, y: number): void { for (let i = 0; i < 17; i++) { const x = -60 + i * 68, h = 26 + 44 * hash(i * 3.3); box(c, INK, x, y - h, 68, h + 300, 0); if (i % 3) poly(c, INK, x - 5, y - h + 1, x + 31, y - h - 24, x + 67, y - h + 1); for (let q = 0; q < 3; q++) if (hash(i * 7 + q) > 0.45) box(c, '#f0b860', x + 10 + q * 16, y - h + 14, 8, 11, 1); } }
function dome(c: Ctx, x: number, y: number, k: number, t: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); glow(c, 'rgba(255,200,110,.35)', 0, -70, 150); box(c, '#4a4a66', -78, -64, 156, 66, 3); box(c, '#5c5c7a', -86, -72, 172, 12, 3); c.fillStyle = '#7a7c98'; c.beginPath(); c.ellipse(0, -72, 80, 78, 0, Math.PI, 0); c.fill(); c.strokeStyle = 'rgba(12,20,35,.35)'; c.lineWidth = 2.4; for (const q of [0.38, 0.76]) { c.beginPath(); c.ellipse(0, -72, 80 * q, 78, 0, Math.PI, 0); c.stroke(); }
  c.save(); c.translate(8, -96); c.rotate(-0.72 + 0.04 * Math.sin(t * 0.5)); box(c, '#ffd98a', -10, -17, 74, 34, 2); box(c, '#c08a3a', 6, -10, 96, 20, 4); box(c, '#e8b860', 94, -14, 26, 28, 4); box(c, '#8a5a24', 28, -11, 8, 22, 1); c.restore(); box(c, '#2a1c1a', -15, -46, 30, 48, 14); box(c, '#ffcf7a', -12, -43, 24, 45, 12); for (const d of [-52, 34]) box(c, '#ffcf7a', d, -44, 18, 22, 3); c.restore();
}
/** Das Bild, das die Linien meinen, als leuchtende Fläche */
function fillForm(c: Ctx, id: string, pts: readonly (readonly [number, number])[], a: number, t: number): void {
  c.save(); c.globalAlpha = a; const path = (list: readonly (readonly [number, number])[]): void => { c.beginPath(); for (const [x, y] of list) c.lineTo(px(x), py(y)); c.closePath(); }, soft = 'rgba(140,170,255,.28)', o = (f: string, x: number, y: number, rx: number, ry = rx): void => oval(c, f, px(x), py(y), rx, ry);
  if (id !== 'snail' && id !== 'pan') { c.fillStyle = soft; path(id === 'kite' ? pts.slice(1) : id === 'cup' ? pts.slice(0, 5) : pts); c.fill(); }
  if (id === 'house') { box(c, 'rgba(255,214,120,.8)', px(4.2), py(5.2), 74, 75, 3); for (const x of [2.8, 6.3]) box(c, 'rgba(255,214,120,.6)', px(x), py(4), 36, 30, 3); for (let i = 0; i < 3; i++) o('rgba(220,226,255,.35)', 7.1 + 0.4 * Math.sin(t + i), 0.9 - i * 0.7, 9 + i * 4); }
  if (id === 'fish') { o(PALE, 2, 3.6, 6); for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(200,216,255,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(px(-0.4 - i * 0.3), py(3 - i * 0.9 - 0.2 * Math.sin(t * 2 + i)), 4 + i * 2, 0, 7); c.stroke(); } }
  if (id === 'ship') { line(c, 'rgba(255,242,200,.7)', 4, px(5), py(0.4), px(5), py(5)); line(c, 'rgba(255,242,200,.7)', 3, px(1), py(4.6), px(9), py(4.6)); for (let i = 0; i < 3; i++) o('rgba(255,214,120,.8)', 3.6 + i * 1.4, 6, 8); }
  if (id === 'kite') { line(c, 'rgba(255,242,200,.6)', 3, px(5), py(5.6), px(7), py(0.4)); line(c, 'rgba(255,242,200,.6)', 3, px(3.2), py(2), px(8.4), py(3.4)); for (let i = 0; i < 3; i++) { const x = px(2 + i), y = py(7.1 - i * 0.5), w = 4 * Math.sin(t * 3 + i), f = ['rgba(240,120,110,.9)', 'rgba(255,214,120,.9)', 'rgba(140,220,190,.9)'][i]; poly(c, f, x, y, x - 14, y - 10 + w, x - 14, y + 8 + w); poly(c, f, x, y, x + 14, y - 10 - w, x + 14, y + 8 - w); } }
  if (id === 'star') { for (const x of [4.4, 5.6]) { o(PALE, x, 3.7, 8, 10); o(INK, x, 3.8, 3.4, 6); } c.strokeStyle = PALE; c.lineWidth = 4; c.beginPath(); c.arc(px(5), py(4.3), 20, 0.3, Math.PI - 0.3); c.stroke(); }
  if (id === 'cup') { o('rgba(190,120,70,.85)', 4, 1.4, 118, 13); for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(220,226,255,.6)'; c.lineWidth = 4; c.beginPath(); for (let q = 0; q <= 8; q++) c.lineTo(px(2.6 + i * 1.4) + 7 * Math.sin(q * 0.8 + t * 2 + i), py(1) - q * 7); c.stroke(); } }
  if (id === 'hat') { poly(c, 'rgba(240,120,110,.75)', px(2.8), py(5.4), px(7.2), py(5.4), px(6.85), py(4.6), px(3.12), py(4.6)); box(c, 'rgba(255,214,120,.95)', px(5) - 13, py(5) - 12, 26, 24, 3); for (const [x, y] of [[4.6, 3.4], [5.6, 2.1], [2.4, 6.5], [7.4, 6.4]]) star(c, px(x), py(y), 4 + Math.sin(t * 3 + x), PALE); }
  if (id === 'whale') { o(PALE, 1.7, 4.4, 7); o(INK, 1.5, 4.4, 3.4); c.strokeStyle = 'rgba(255,242,200,.8)'; c.lineWidth = 3; c.beginPath(); c.arc(px(1.9), py(4.6), 36, 0.5, 1.7); c.stroke(); for (const d of [-1, 1]) { c.beginPath(); c.arc(px(3.3) + d * 15, py(1.4), 15, d < 0 ? -2.6 : Math.PI, d < 0 ? 0 : 5.74); c.strokeStyle = 'rgba(170,220,255,.9)'; c.lineWidth = 5; c.stroke(); } }
  if (id === 'dino') { for (const x of [3.3, 4.3, 5.9, 6.8]) box(c, soft, px(x) - 9, py(6), 20, 52, 5); o(INK, 1.3, 1.4, 5); o(PALE, 1.27, 1.35, 2); for (let i = 0; i < 4; i++) o('rgba(140,220,190,.8)', 3.9 + i * 0.95, 3.7 + (i % 2) * 0.9, 9); }
  if (id === 'crown') for (const [x, y] of [[2.4, 5.8], [5, 5.8], [7.6, 5.8]]) o(x === 5 ? 'rgba(240,120,110,.85)' : 'rgba(140,220,190,.8)', x, y, 12, 13);
  if (id === 'cat') { for (const x of [3.3, 6.7]) { o('rgba(170,240,150,.9)', x, 4.2, 11, 13); o(INK, x, 4.2, 3, 10); } poly(c, 'rgba(255,170,170,.95)', px(4.7), py(5.5), px(5.3), py(5.5), px(5), py(6)); for (const d of [-1, 1]) for (const q of [-0.3, 0.3]) line(c, 'rgba(255,242,200,.7)', 2, px(5 + d), py(5.9 + q * 0.5), px(5 + d * 3), py(5.8 + q * 2)); }
  if (id === 'pan') { c.fillStyle = soft; path(pts.slice(3)); c.fill(); o('rgba(255,250,235,.85)', 7.6, 5.7, 48, 26); o('rgba(255,190,60,.95)', 7.7, 5.5, 16, 14); }
  if (id === 'rocket') { o('rgba(170,230,255,.9)', 5, 3, 22); o(INK, 5, 3, 14); const u = 1 + 0.18 * Math.sin(t * 22); poly(c, 'rgba(255,170,70,.9)', px(4), py(7.1), px(6), py(7.1), px(5), py(7.1 + 1.3 * u)); }
  if (id === 'snail') { o(soft, 6.2, 3.6, 150, 112); for (const d of [0, 0.7]) { line(c, 'rgba(200,216,255,.8)', 3, px(0.8 + d), py(7.5), px(0.3 + d), py(5.8)); o(PALE, 0.3 + d, 5.7, 5); } }
  if (id === 'butterfly') { for (const [x, y] of [[2.2, 2.3], [7.8, 2.3]]) o('rgba(255,170,120,.6)', x, y, 26, 22); for (const [x, y] of [[3.2, 5.9], [6.8, 5.9]]) o('rgba(170,220,255,.6)', x, y, 17); for (const d of [-1, 1]) line(c, 'rgba(255,242,200,.8)', 2.4, px(5), py(2.4), px(5 + d * 0.8), py(1)); }
  c.restore();
}
function sky(c: Ctx, s: ZodiacShot, t: number, b: number): void {
  const { form, stars } = zodiacSky(s.seed, s.round), n = form.at.length, order = [...form.at.map((_, i) => i), ...(form.back === undefined ? [] : [form.back])], pos = s.pos ?? 1;
  const seg = s.what === 'show' ? Math.min(order.length - 1, Math.max(0, (b - 0.3) * 4)) : s.what === 'done' ? pos - 1 + (order.length - pos) * ease(b, 0.1, 0.7) : pos - 1, fade = s.what === 'show' ? 1 - ease(b, 5, 5.8) : 1;
  if (s.what === 'done') fillForm(c, form.id, form.at, ease(b, 0.7, 1.4), t); c.save(); c.globalAlpha = fade; c.lineCap = 'round';
  for (let i = 0; i < Math.ceil(seg); i++) { const [x0, y0] = stars[order[i]], [x1, y1] = stars[order[i + 1]], q = Math.min(1, seg - i), X = px(x0) + (px(x1) - px(x0)) * q, Y = py(y0) + (py(y1) - py(y0)) * q; line(c, 'rgba(244,200,74,.25)', 11, px(x0), py(y0), X, Y); line(c, '#ffe2a0', 3.4, px(x0), py(y0), X, Y); } c.restore();
  stars.forEach(([x, y], i) => { const on = s.what === 'show' ? i < n : i < pos, next = s.what === 'draw' && i === pos && s.hint, r = 5.6 + 0.9 * Math.sin(t * 2.2 + i * 1.7) + (next ? 3.4 + 2.4 * Math.sin(t * 6) : 0); star(c, px(x), py(y), s.what === 'draw' && i === pos - 1 ? 8 : r, on && s.what !== 'show' ? GOLD : PALE, s.what === 'show' && i >= n ? 1 - 0.85 * fade : 1);
    if (s.what === 'draw' && i === pos - 1) { c.strokeStyle = GOLD; c.lineWidth = 2.6; c.beginPath(); c.arc(px(x), py(y), 17 + 3 * Math.sin(t * 4), 0, 7); c.stroke(); }
    if (i === s.bad && b < 1.5) { const d = 5 * Math.sin(b * 30) * (1 - b / 1.5); c.save(); c.globalAlpha = 1 - ease(b, 1, 1.5); for (const q of [-1, 1]) line(c, '#f07a62', 5, px(x) - 13 + d, py(y) - 13 * q, px(x) + 13 + d, py(y) + 13 * q); c.restore(); } });
}
/** 1: Bienentanz. Blumenwiese statt Himmel, die Königin fliegt die Bilder vor */
function bee(c: Ctx, x: number, y: number, k: number, t: number, crown = false): void {
  c.save(); c.translate(x, y + 3 * Math.sin(t * 6)); c.scale(k, k); for (const d of [-1, 1]) { c.save(); c.translate(d * 4, -12); c.rotate(d * (0.5 + 0.35 * Math.sin(t * 34))); oval(c, 'rgba(235,250,255,.9)', d * 6, -9, 8, 14); c.restore(); } oval(c, '#ffce2e', 0, 0, 18, 14); c.save(); c.beginPath(); c.ellipse(0, 0, 18, 14, 0, 0, 7); c.clip(); for (const d of [-9, 1]) box(c, '#3a2a1c', d - 3, -16, 6, 32, 0); c.restore(); poly(c, '#3a2a1c', -17, -3, -25, 0, -17, 3); oval(c, '#ffdc5a', 15, -3, 11, 11); for (const d of [0, 6]) { line(c, '#3a2a1c', 1.8, 14 + d, -13, 17 + d * 1.6, -21); oval(c, '#3a2a1c', 17 + d * 1.6, -22, 2.2); } for (const d of [12, 20]) { oval(c, '#fff', d, -5, 3.6, 4.2); oval(c, '#23272f', d + 0.6, -4.6, 2, 2.6); } oval(c, 'rgba(255,110,90,.6)', 13, 1, 2.8, 2); c.strokeStyle = '#8a3a30'; c.lineWidth = 1.6; c.beginPath(); c.arc(17, 0, 3, 0.2, 2.9); c.stroke(); if (crown) poly(c, '#ff9a2e', 6, -12, 4, -22, 10, -17, 14, -25, 18, -17, 24, -22, 23, -12); c.restore();
}
const PETAL = ['#ff8ab4', '#ffffff', '#b48aff', '#ff9a5a', '#7ac8ff'];
function bloom(c: Ctx, x: number, y: number, r: number, i: number, t: number, on: boolean, a = 1): void {
  c.save(); c.globalAlpha *= a; if (on) glow(c, 'rgba(255,236,120,.9)', x, y, r * 2.4); c.translate(x, y); c.rotate(0.12 * Math.sin(t * 1.6 + i) + i); oval(c, 'rgba(30,70,30,.22)', 2, 4, r * 1.15, r); for (let q = 0; q < 6; q++) { c.save(); c.rotate((q * Math.PI) / 3); oval(c, on ? '#ffd23a' : PETAL[i % 5], 0, -r * 0.68, r * 0.42, r * 0.56); c.restore(); } oval(c, on ? '#ff9a2e' : '#ffc83a', 0, 0, r * 0.42); oval(c, 'rgba(255,255,255,.5)', -r * 0.12, -r * 0.14, r * 0.13); c.restore();
}
function lawn(c: Ctx, t: number): void {
  c.fillStyle = '#c4f070'; c.beginPath(); c.rect(-60, -60, 1120, 820); c.fill(); for (let i = 0; i < 9; i++) oval(c, i % 2 ? 'rgba(236,255,150,.5)' : 'rgba(130,210,90,.3)', hash(i + 40) * 1000, hash(i * 3.7) * 460, 130, 60); for (let i = 0; i < 70; i++) { const x = -40 + hash(i + 3) * 1090, y = -30 + hash(i * 2.7) * 640, w = 2 * Math.sin(t * 1.5 + i); for (const d of [-1, 0, 1]) line(c, i % 3 ? '#94d850' : '#e2ffa0', 2.6, x + d * 3, y, x + d * 7 + w, y - 11 + Math.abs(d) * 3); }
}
/** Bienenstock aus Stroh */
function hive(c: Ctx, x: number, y: number, k: number, t: number, busy: number): void { c.save(); c.translate(x, y); c.scale(k, k); oval(c, 'rgba(40,60,20,.25)', 0, 2, 78, 11); box(c, '#a8703c', -70, -16, 140, 14, 4); for (const d of [-54, 46]) box(c, '#8a5630', d, -4, 9, 16, 2); for (let i = 0; i < 6; i++) { const w = [62, 66, 62, 52, 38, 20][i]; box(c, i % 2 ? '#ffc84a' : '#f0b03a', -w, -38 - i * 21, 2 * w, 23, 11); } oval(c, '#4a2c1c', 0, -34, 17, 15); for (let i = 0; i < busy; i++) { const a = t * (0.9 + i * 0.13) + i * 1.7; bee(c, 100 * Math.cos(a), -86 + 50 * Math.sin(a * 1.4), 0.55, t + i); } c.restore(); }
function garden(c: Ctx, s: ZodiacShot, t: number, b: number): void {
  if (s.what === 'scene' || s.what === 'end') {
    const end = s.what === 'end'; const g = c.createLinearGradient(0, -20, 0, 330); g.addColorStop(0, '#8ad4f8'); g.addColorStop(1, '#f4fbe8'); c.fillStyle = g; c.beginPath(); c.rect(-60, -60, 1120, 420); c.fill(); oval(c, '#fff3b0', 700, 210, 32); glow(c, 'rgba(255,246,190,.8)', 700, 210, 110); for (const [f, h, y] of [['#b4ec8a', 60, 296], ['#c8f47c', 34, 330]] as const) { c.fillStyle = f; c.beginPath(); c.moveTo(-60, 760); for (let x = -60; x <= 1060; x += 20) c.lineTo(x, y - h * (0.5 + 0.5 * Math.sin((x + y) / 130))); c.lineTo(1060, 760); c.fill(); } for (let i = 0; i < 46; i++) { const x = hash(i + 3) * 1000, y = 322 + hash(i * 2.7) * 150; line(c, '#8ad04a', 2.4, x, y, x, y + 14); bloom(c, x, y, 6 + (y - 320) * 0.05, i, t, false); }
    if (end) for (let r = 0; r < Math.min(3, s.n ?? 1); r++) { const { form } = zodiacSky(s.seed, r), a = ease(b, 0.3 + r * 0.5, 1 + r * 0.5), l = form.at.length + (form.back === undefined ? 0 : 1); c.save(); c.translate([318, 410, 636][r], [200, 150, 106][r]); c.scale(0.17, 0.17); c.translate(-295, -80); c.globalAlpha = a; for (let i = 0; i + 1 < l; i++) { const p = form.at[i], q = form.at[i + 1] ?? form.at[form.back!]; line(c, '#f0a01e', 15, px(p[0]), py(p[1]), px(q[0]), py(q[1])); } form.at.forEach(([x, y], i) => bloom(c, px(x), py(y), 44, i, t, false)); c.restore(); }
    hive(c, 576, 362, 1.02, t, end ? 7 : 4); figure(c, 450, 378, 1.05, { coat: '#fff4d0', skin: '#c89068', hair: '#8a5a3a', up: end ? 0.9 : 0.55 + 0.1 * Math.sin(t * 2), i: 1 }); oval(c, '#ffe08a', 450, 286, 28, 6); box(c, '#ffe08a', 437, 270, 26, 17, 8); [[338, 0, 0.86], [388, 1, 0.8], [690, 3, 0.86]].forEach(([x, i, k]) => child(c, x, 386, k, i, t, end ? 'glad' : 'ask')); bee(c, 500 + 60 * Math.cos(t), 226 + 18 * Math.sin(t * 2), 1.15, t, true); return;
  }
  const { form, stars } = zodiacSky(s.seed, s.round), n = form.at.length, order = [...form.at.map((_, i) => i), ...(form.back === undefined ? [] : [form.back])], pos = s.pos ?? 1; lawn(c, t);
  const seg = s.what === 'show' ? Math.min(order.length - 1, Math.max(0, (b - 0.3) * 4)) : s.what === 'done' ? pos - 1 + (order.length - pos) * ease(b, 0.1, 0.7) : pos - 1, fade = s.what === 'show' ? 1 - ease(b, 5, 5.8) : 1; let bx = px(stars[0][0]), by = py(stars[0][1]);
  if (s.what === 'done') { const a = ease(b, 0.5, 1.2); c.fillStyle = `rgba(24,44,70,${0.62 * a})`; c.fillRect(-60, -60, 1120, 820); fillForm(c, form.id, form.at, ease(b, 0.7, 1.4), t); } c.save(); c.globalAlpha = fade; c.lineCap = 'round';
  for (let i = 0; i < Math.ceil(seg); i++) { const [x0, y0] = stars[order[i]], [x1, y1] = stars[order[i + 1]], q = Math.min(1, seg - i); bx = px(x0) + (px(x1) - px(x0)) * q; by = py(y0) + (py(y1) - py(y0)) * q; line(c, 'rgba(160,80,10,.35)', 12, px(x0), py(y0) + 2, bx, by + 2); line(c, '#ffa81e', 8, px(x0), py(y0), bx, by); line(c, '#ffe68a', 2.6, px(x0), py(y0) - 2, bx, by - 2); } c.restore();
  stars.forEach(([x, y], i) => { const on = s.what === 'show' ? i < n : i < pos, next = s.what === 'draw' && i === pos && s.hint, r = 15 + (next ? 3 + 2.5 * Math.sin(t * 6) : 0); if (next) glow(c, 'rgba(255,255,255,.95)', px(x), py(y), 40); bloom(c, px(x), py(y), r, i, t, on && s.what !== 'show', s.what === 'show' && i >= n ? 1 - 0.8 * fade : 1); if (s.what === 'draw' && i === pos - 1) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(px(x), py(y), 21 + 3 * Math.sin(t * 4), 0, 7); c.stroke(); }
    if (i === s.bad && b < 1.5) { const d = 5 * Math.sin(b * 30) * (1 - b / 1.5); c.save(); c.globalAlpha = 1 - ease(b, 1, 1.5); for (const q of [-1, 1]) line(c, '#d83a2a', 6, px(x) - 13 + d, py(y) - 13 * q, px(x) + 13 + d, py(y) + 13 * q); c.restore(); } });
  if (s.what === 'show') bee(c, bx, by - 14, 1.15, t, true); else if (s.what === 'draw') bee(c, bx, by - 24, 0.9, t); else for (let i = 0; i < 4; i++) { const a = t * 1.1 + i * 1.57; bee(c, 500 + 235 * Math.cos(a), 210 + 135 * Math.sin(a), 0.8, t + i); }
}
export function drawZodiac(c: Ctx, s: ZodiacShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; if (s.kit) { garden(c, s, t, b); c.restore(); return; } night(c, t);
  if (s.what === 'scene' || s.what === 'end') {
    if (s.what === 'end') { const n = s.n ?? 1; for (let r = 0; r < 3; r++) { const { form } = zodiacSky(s.seed, r), a = ease(b, 0.3 + r * 0.5, 1 + r * 0.5); if (r >= n) continue; c.save(); c.translate([306, 398, 664][r], [196, 182, 190][r]); c.scale(0.17, 0.17); c.translate(-295, -80); c.globalAlpha = a; for (let i = 0; i + 1 < form.at.length + (form.back === undefined ? 0 : 1); i++) { const p = form.at[i], q = form.at[i + 1] ?? form.at[form.back!]; line(c, '#ffe2a0', 12, px(p[0]), py(p[1]), px(q[0]), py(q[1])); } for (const [x, y] of form.at) oval(c, PALE, px(x), py(y), 22); c.restore(); } }
    else { const u = (t * 0.35) % 1; if (u < 0.35) line(c, `rgba(255,242,200,${1 - u / 0.35})`, 3, 300 + u * 500, 170 + u * 130, 262 + u * 500, 160 + u * 130); }
    town(c, 330); poly(c, DARK, -60, 420, 200, 344, 500, 322, 800, 344, 1060, 420, 1060, 760, -60, 760); dome(c, 580, 344, 1.05, t);
    const glad = s.what === 'end'; figure(c, 462, 366, 1, { coat: '#6a4a7a', skin: '#c89068', hair: '#d8d4cc', up: glad ? 0.9 : 0.55 + 0.1 * Math.sin(t * 2), i: 1 }); [[352, 0, 0.8], [400, 1, 0.74], [682, 3, 0.8]].forEach(([x, i, k]) => child(c, x, 372 - 26 * k, k, i, t, glad ? 'glad' : 'ask'));
  } else { sky(c, s, t, b); town(c, 440); }
  c.restore();
}
export function zodiacCard(c: WinCtx): string {
  const { s, esc } = c, x = s.zodiac!, going = x.round > 0 || x.pos > 1 || x.slips > 0, kit = x.kit ? '_1' : '';
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'beedance' : 'zodiac', 'play:zodiac')}<b>${esc(say('zod_t' + kit))}</b><p>${esc(say('zod_in' + kit))}</p><div class="aims"><button data-a="film" data-v="${ZODIAC_FILM}">${c.icon('Play')}<span>${esc(say((going ? 'zod_on' : 'zod_go') + kit))}<small>${esc(say('zod_go_s' + kit, { a: ZODIAC_STAB[3] }))}</small></span></button></div>${going ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'zodiac', pick: -1 }))}">${esc(say('zod_no' + kit))}</button>`}<small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}

