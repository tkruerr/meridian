// Die Jagd über die Dächer im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795; am Rechner beginnt der Text bei y 380): Vollmond, Häuserzeilen in drei Tiefen,
// vorn der First, auf dem Waldi rennt. Waldi bleibt im Bild stehen, die Dächer laufen; Mimi hat umso mehr Vorsprung, je öfter er gestolpert ist.

import { type Paws, ROOF_STAB, ROOF_TIME, type RoofBar, roofBars, roofHigh, roofWay } from '../sim/roof';
import { topicHtml } from './art';
import { t as say } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const ROOF_FILM = 106; // Platz in FILMS (main.ts)
/** from: Sekunden seit dem Start zu Beginn der Einstellung; paws: Sprung und Purzeln; trips: Stolperer bisher; n: Ergebnis am Ende */
export interface RoofShot { what: 'scene' | 'run' | 'end'; seed: number; from?: number; paws?: Paws; trips?: number; still?: boolean; clock?: { v: number }; n?: number }
const WX = 330, GY = 318;
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
function night(c: Ctx, t: number, way: number): void {
  box(c, '#3c4680', -60, -60, 1120, 700, 0); glow(c, 'rgba(150,150,230,.55)', 500, 330, 460); for (let i = 0; i < 46; i++) oval(c, `rgba(255,250,225,${0.45 + 0.35 * Math.sin(t * 1.6 + i * 2.1)})`, ((i * 211) % 1090) - 40, 44 + ((i * 97) % 170), i % 5 ? 1.5 : 2.4); glow(c, 'rgba(255,240,190,.6)', 640, 120, 130); oval(c, '#fff0c4', 640, 120, 46, 46); for (const [x, y, r] of [[626, 108, 9], [654, 130, 12], [648, 98, 5]]) oval(c, '#f0dca4', x, y, r, r);
  for (const [k, y, f, g, w] of [[0.12, 250, '#4c5490', '#5a62a0', 92], [0.3, 292, '#484a80', '#52548c', 118]] as const) { const off = way * k, i0 = Math.floor((off - 80) / w); for (let i = i0; i < i0 + Math.ceil(1240 / w) + 1; i++) { const x = i * w - off - 60, h = 34 + (((i * 53) % 61) + 61) % 61, top = y - h; box(c, f, x, top, w - 4, 400, 0); poly(c, g, x - 5, top + 1, x + (w - 4) / 2, top - 26, x + w + 1, top + 1); for (let q = 0; q < 3; q++) if ((((i * 7 + q * 3) % 4) + 4) % 4 > 1) box(c, '#ffd888', x + 13 + q * 25, top + 14, 11, 15, 2); } }
}
/** Das Dach vorn mit seinen Lücken; way ist der Weg an Waldis Stelle */
function roofs(c: Ctx, way: number, bars: readonly RoofBar[], t: number): void {
  const at = (x: number): number => WX + x - way, holes = bars.filter((b) => b.kind === 'gap' && at(b.x) < 1080 && at(b.x + b.w) > -80); let a = -80;
  const slab = (x: number, e: number): void => {
    if (e <= x) return; box(c, '#54486c', x + 10, GY + 40, e - x - 20, 400, 0); const s0 = Math.floor((x - WX + way) / 74); for (let i = s0; i < s0 + (e - x) / 74 + 2; i++) { const wx = at(i * 74) + 22; if (wx > x + 18 && wx < e - 44) { box(c, '#3a3252', wx - 3, GY + 66, 32, 42, 4); box(c, (((i * 5) % 3) + 3) % 3 ? '#ffd888' : '#6a6490', wx, GY + 69, 26, 36, 3); line(c, '#3a3252', 2.5, wx + 13, GY + 69, wx + 13, GY + 105); } }
    c.save(); c.beginPath(); c.moveTo(x, GY); c.lineTo(e, GY); c.lineTo(e + 5, GY + 48); c.lineTo(x - 5, GY + 48); c.clip(); box(c, '#a85a4c', x - 10, GY, e - x + 20, 50, 0); for (let r = 0; r < 3; r++) { const i0 = Math.floor((x - WX + way) / 24) - 1; for (let i = i0; i < i0 + (e - x) / 24 + 4; i++) { const tx = at(i * 24 + (r % 2) * 12); oval(c, (((i + r) % 3) + 3) % 3 ? '#c06a58' : '#b4604f', tx + 12, GY + 8 + r * 16, 12.5, 11); } } c.restore(); box(c, '#d8806a', x - 3, GY - 5, e - x + 6, 9, 4); };
  for (const h of holes) { slab(a, at(h.x)); a = at(h.x + h.w); } slab(a, 1080);
  for (const b of bars) { const x = at(b.x); if (x > 1080 || x + b.w < -80 || b.kind === 'gap') { if (b.kind === 'gap' && x < 1080 && x + b.w > -80) { for (let i = 0; i < 4; i++) { const u = (i + 0.5) / 4, lx = x + b.w * u; line(c, '#d8d4e8', 1.6, lx, GY + 71 + 10 * Math.sin(u * Math.PI), lx, GY + 76); box(c, ['#ff9a8a', '#ffe08a', '#a8e0c0', '#a8c8ff'][i], lx - 8, GY + 74 + 9 * Math.sin(u * Math.PI), 16, 20, 2); } c.strokeStyle = '#d8d4e8'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x - 4, GY + 68); c.quadraticCurveTo(x + b.w / 2, GY + 88, x + b.w + 4, GY + 68); c.stroke(); } continue; }
    if (b.kind === 'chimney') { box(c, '#8a4a44', x, GY - b.h, b.w, b.h + 8, 1); for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++) box(c, '#b8685a', x + 2 + q * 15 - (r % 2) * 4, GY - b.h + 9 + r * 10, 12, 7, 1); box(c, '#e0a890', x - 4, GY - b.h - 3, b.w + 8, 9, 2); for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; oval(c, `rgba(235,235,255,${0.4 * (1 - u)})`, x + b.w / 2 - 26 * u + 5 * Math.sin(t * 2 + i), GY - b.h - 12 - 46 * u, 7 + 11 * u, 6 + 8 * u); } }
    else { const z = Math.sin(t * 2.2) * 1.4; oval(c, '#e8a050', x + 22, GY - 12, 22, 12 + z); oval(c, '#e8a050', x + 4, GY - 14, 10, 9); poly(c, '#e8a050', x - 5, GY - 18, x - 4, GY - 28, x + 3, GY - 22); poly(c, '#e8a050', x + 5, GY - 22, x + 12, GY - 28, x + 12, GY - 17); line(c, '#c47a30', 6, x + 42, GY - 8, x + 34, GY - 2, x + 14, GY - 2); for (let i = 0; i < 3; i++) line(c, '#c47a30', 3, x + 18 + i * 8, GY - 23 - z, x + 17 + i * 8, GY - 15); line(c, '#5a3a20', 1.6, x - 1, GY - 14, x + 3, GY - 13); c.fillStyle = '#e8ecff'; c.font = '700 17px sans-serif'; c.textAlign = 'left'; const u = (t * 0.6) % 1; c.globalAlpha = 1 - u; c.fillText('z', x - 4 - 8 * u, GY - 32 - 22 * u); c.globalAlpha = 1; } }
}
/** Kommissar Waldi: Dackel mit Detektivmütze, Pfoten auf 0 */
export function waldi(c: Ctx, x: number, y: number, step: number, tilt: number, oh: boolean, air: boolean): void {
  c.save(); c.translate(x, y - 24); c.rotate(tilt); c.translate(0, 24); c.scale(1.18, 1.18); const a = Math.sin(step), F = '#b8703c', D = '#8f5228'; for (const [px, q] of [[-24, a], [-17, -a], [17, -a], [24, a]]) line(c, px === -17 || px === 17 ? D : F, 6, px, -10, px + (air ? (px < 0 ? -9 : 9) : 7 * q), air ? -5 : -1.5 - 2.5 * Math.max(0, q));
  line(c, F, 4.5, -31, -20, -40, -27 - 3 * a, -45, -36 - 4 * a); box(c, F, -34, -25, 66, 17, 8.5); oval(c, '#e8b888', 4, -10, 24, 4); box(c, '#c4523c', 22, -30, 7, 15, 3); oval(c, F, 33, -33, 11.5, 10.5); oval(c, F, 45, -29, 10, 5.6); oval(c, '#1a1620', 54, -31, 3.4, 3); oval(c, '#1a1620', 38, -36, 1.8, oh ? 3 : 2.2); if (oh) oval(c, '#6a2a2a', 45, -23, 3, 3.4); c.save(); c.translate(28, -36); c.rotate(0.35 + (air ? -1.3 : 0.35 * a)); oval(c, D, -2, 9, 5.4, 11); c.restore();
  c.fillStyle = '#7a8a5a'; c.beginPath(); c.arc(32, -41, 11, Math.PI, 0); c.fill(); box(c, '#94a470', 20, -43, 29, 4.4, 2); oval(c, '#94a470', 32, -52, 2.6, 2.6); c.restore();
}
export function mimi(c: Ctx, x: number, y: number, step: number, wave: number): void {
  c.save(); c.translate(x, y); c.scale(1.12, 1.12); const a = Math.sin(step); for (const d of [-1, 1]) line(c, d < 0 ? '#1c1a30' : '#2c2a48', 6, 0, -30, 7 * a * d, -16, 12 * a * d - 3, -1); oval(c, '#d8b070', -20, -52, 14, 16); poly(c, '#d8b070', -14, -64, -6, -62, -10, -70); line(c, '#1c1a30', 4.5, -4, -56, -13, -62); box(c, '#2c2a48', -8, -60, 16, 32, 6); line(c, '#c4523c', 4, -7, -57, 7, -55); line(c, '#c4523c', 4.5, -5, -57, -20 - 3 * a, -60 + 4 * a); line(c, '#2c2a48', 4.5, 4, -55, 13, -48 - 22 * wave, 19, -52 - 34 * wave);
  oval(c, '#1c1a30', 0, -72, 11, 11.5); oval(c, '#f0c8a0', 2, -70, 8.6, 9.6); box(c, '#1c1a30', -7, -75, 18, 6, 3); oval(c, '#fff', 1, -72, 1.8, 1.8); oval(c, '#fff', 7, -72, 1.8, 1.8); c.strokeStyle = '#a8443a'; c.lineWidth = 1.6; c.beginPath(); c.arc(3, -67, 3.4, 0.2, 2.6); c.stroke(); poly(c, '#1c1a30', -10, -78, -9, -90, -2, -82); poly(c, '#1c1a30', 3, -82, 10, -90, 11, -78); c.restore();
}
export function drawRoof(c: Ctx, s: RoofShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; const bars = roofBars(s.seed);
  if (s.what === 'end') {
    const n = s.n ?? 1; night(c, t, 900); roofs(c, 900, [], t); if (n > 1) { for (let i = 0; i < 12 * n; i++) { const u = (t * 0.33 + i / 19) % 1; box(c, ['#ffb45a', '#ff7a6a', '#8ad0ff', '#ffffff'][i % 4], 210 + ((i * 137) % 580), 20 + 340 * u, 8, 10, 1); } mimi(c, 600, GY - 4, 0.3, 1); waldi(c, 420, GY - 4 - 12 * Math.abs(Math.sin(t * 5)), 0, 0, false, false); box(c, '#a83a4c', 494, GY - 24, 66, 20, 4); box(c, '#ffd0a0', 498, GY - 27, 58, 7, 2); for (let i = 0; i < 4; i++) if (n > 2 || i !== 2) { oval(c, ['#6a3a22', '#8a5230', '#f0dcc0', '#5a2e1c'][i], 506 + i * 14, GY - 30, 6, 5.4); } line(c, '#ffd070', 3, 527, GY - 20, 527, GY - 5); }
    else { waldi(c, 400, GY - 4, 0, 0, false, false); mimi(c, 720, GY - 4, 0.3, 0.7 + 0.3 * Math.sin(t * 7)); for (let i = 0; i < 4; i++) { line(c, '#e88a70', 9, 480 + i * 15, GY - 14, 489 + i * 15, GY - 10); } } c.restore(); return;
  }
  const live = s.what === 'run' && !s.still, T = (s.from ?? 0) + (live ? b : 0), P = s.paws ?? { jump: -9, flop: -9, bar: -1 }, way = s.what === 'scene' ? -120 : roofWay(T), y = live ? roofHigh(P, T) : 0, f = T - P.flop, flop = live && f >= 0 && f < 0.8, run = live ? way * 0.055 : 0.6; if (s.clock) s.clock.v = b;
  night(c, t, way); roofs(c, way, bars, t);
  const lead = 250 + 55 * (s.trips ?? 0) - (s.trips ? 55 * (1 - ease(f, 0, 0.8)) : 0) - 60 * ease(T, ROOF_TIME * 0.5, ROOF_TIME), mw = way + lead, over = bars.find((q) => mw > q.x - 74 && mw < q.x + q.w + 74), mu = over ? (mw - over.x + 74) / (over.w + 148) : 0; mimi(c, WX + lead, GY - 4 - (over ? 96 * 4 * mu * (1 - mu) : 0), live ? run + 1 : 0.6, live ? 0 : 0.6 + 0.4 * Math.sin(t * 6));
  const j = T - P.jump, air = y > 2 && !flop; waldi(c, WX, GY - 4 - y, run, flop ? 6.283 * ease(f, 0, 0.75) : air ? -0.32 + (0.62 * j) / 0.68 : 0, flop, air); if (flop) for (let i = 0; i < 5; i++) { const a = t * 6 + i * 1.257; c.fillStyle = '#ffe070'; c.beginPath(); for (let q = 0; q < 10; q++) { const r = q % 2 ? 3 : 7; c.lineTo(WX + 34 * Math.cos(a) + r * Math.cos(q * 0.628), GY - 62 - y + 12 * Math.sin(a) + r * Math.sin(q * 0.628)); } c.fill(); }
  if (live && !air && !flop) for (let i = 0; i < 3; i++) { const u = (t * 2.4 + i / 3) % 1; oval(c, `rgba(255,235,220,${0.35 * (1 - u)})`, WX - 40 - 40 * u, GY - 7 - 9 * u, 4 + 5 * u, 3 + 3 * u); }
  c.restore();
}
export function roofCard(c: WinCtx): string {
  const { s, esc } = c, x = s.roof!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('roof', 'play:roof')}<b>${esc(say('rfj_t'))}</b><p>${esc(say('rfj_in'))}</p><div class="aims"><button data-a="film" data-v="${ROOF_FILM}">${c.icon('Play')}<span>${esc(say('rfj_go'))}<small>${esc(say('rfj_go_s', { a: ROOF_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'roof', trips: null }))}">${esc(say('rfj_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
