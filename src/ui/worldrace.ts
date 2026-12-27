// Die Weltspiele im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795; am Rechner beginnt der Text bei y 380): fünf Bahnen nebeneinander, die eigene in der
// Mitte, oben das Pendel. Beim Stiefelwurf steht das Team links auf der Wiese, und Wimpel zeigen die Weiten der anderen. Am Ende das Siegertreppchen.

import type { WorldSport } from '../sim';
import { bootAngle, bootForce, type Run, raceAt } from '../sim/worldrace';
import { figure } from './folk';
import { box, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
type Land = { tag: string; color: readonly number[] };
export const RACE_FILM = 104; // Platz in FILMS (main.ts)
/** lands: eigenes Team, dann die Gegner, der stärkste zuerst; marks: ihre Zeiten oder Weiten; from: Sekunden seit dem Start; run: eigener Lauf zu Beginn der Einstellung;
 * hit: Güte des letzten Tipps; a, far: Wurfwinkel und Weite; best: beste eigene Weite; place: eigener Platz */
export interface RaceShot { what: 'scene' | 'race' | 'angle' | 'force' | 'fly' | 'podium'; sport: WorldSport; lands: Land[]; marks: number[]; from?: number; run?: Run; hit?: number; a?: number; f?: number; far?: number; best?: number; place?: number; still?: boolean; clock?: { v: number } }
interface Tools { flag: (l: Land, x: number, y: number, w: number, h: number) => void }
const X0 = 268, X1 = 724, LANE = [2, 1, 3, 0, 4], SKIN = ['#e0b088', '#8a5a3a', '#c89068', '#d8a078', '#a8704c'], HAIR = ['#4a3028', '#1c1a1a', '#a8703a', '#6a4028', '#2a2020'], TILT: Partial<Record<WorldSport, number>> = { cheese: 0.085, stairs: -0.085 };
const tint = (l: Land): string => `rgb(${l.color.map((v) => Math.round(60 + v * 0.7)).join()})`;
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const laneY = (k: number): number => 150 + k * 49;
/** Läufer von der Seite, Füße auf 0, etwa 50 hoch; lean nach vorn */
function jog(c: Ctx, coat: string, i: number, step: number, lean = 0.12): void {
  const a = Math.sin(step); oval(c, 'rgba(0,0,0,.22)', 0, 1, 13, 3); c.save(); c.translate(0, -2 * Math.abs(a)); c.rotate(lean);
  for (const d of [-1, 1]) line(c, d < 0 ? '#1c2438' : '#2c3856', 4.6, 0, -20, 6 * a * d, -11, 9 * a * d - 3, -1); line(c, SKIN[i], 3.4, 0, -34, -7 * a, -27, -3 * a + 5, -23); box(c, coat, -6, -38, 12, 20, 5); line(c, coat, 4, 0, -35, 7 * a, -28); line(c, SKIN[i], 3.2, 7 * a, -28, 7 * a + 6, -31);
  oval(c, HAIR[i], -1, -45.5, 7.4, 7.6); oval(c, SKIN[i], 1.2, -44.5, 6, 6.4); oval(c, '#1a1620', 4, -45, 1, 1.4); c.restore();
}
function racer(c: Ctx, sport: WorldSport, l: Land, i: number, x: number, y: number, step: number, t: number, k: Tools): void {
  const coat = tint(l); c.save(); c.translate(x, y);
  if (sport !== 'tub') { line(c, '#5a4030', 2, -7, -26, -14, -50); k.flag(l, -38, -51, 24, 16); } else { line(c, '#5a4030', 2, -25, -14, -25, -48); k.flag(l, -49, -48, 24, 16); }
  if (sport === 'tub') {
    c.translate(0, 1.6 * Math.sin(t * 3 + i)); for (let q = 0; q < 3; q++) oval(c, `rgba(255,255,255,${0.5 - q * 0.14})`, -36 - q * 15, 3, 8 - q, 2.6); line(c, SKIN[i], 5, 0, -26, 0, -20); box(c, coat, -8, -32, 16, 24, 6); oval(c, HAIR[i], -1, -40, 7.6, 7.8); oval(c, SKIN[i], 1, -39, 6.2, 6.6); oval(c, '#1a1620', 4, -40, 1, 1.4); const a = Math.sin(step); line(c, '#8a5a3a', 3, 2, -19, 12 - 20 * a, 6); oval(c, '#a87a4c', 12 - 20 * a, 5, 5, 3.2); line(c, coat, 4, 0, -28, 7 - 6 * a, -18);
    c.fillStyle = '#d8dce8'; c.beginPath(); c.moveTo(-32, -17); c.lineTo(34, -17); c.quadraticCurveTo(32, 4, 14, 5); c.lineTo(-18, 5); c.quadraticCurveTo(-30, 3, -32, -17); c.fill(); poly(c, '#fff', -32, -17, 34, -17, 33, -11, -31, -11); line(c, '#c8a048', 2.6, 30, -17, 30, -25, 25, -25); for (let q = 0; q < 3; q++) oval(c, 'rgba(255,255,255,.9)', -18 + q * 9, -19 - (q % 2) * 2, 5, 4); line(c, 'rgba(255,255,255,.7)', 2.2, -38, 5, 38, 5);
  } else if (sport === 'cycle') {
    for (const w of [-15, 15]) { c.strokeStyle = '#1c2030'; c.lineWidth = 3; c.beginPath(); c.arc(w, -10, 9.5, 0, 7); c.stroke(); c.save(); c.translate(w, -10); c.rotate(step); line(c, '#c8ccd8', 1.2, -8, 0, 8, 0); line(c, '#c8ccd8', 1.2, 0, -8, 0, 8); c.restore(); } line(c, coat, 3, -15, -10, -3, -24, 14, -23, 0, -10, -3, -24); line(c, coat, 3, 15, -10, 12, -28);
    const a = Math.sin(step), b = Math.cos(step); line(c, '#2c3856', 4.4, 0, -27, -6 + 2 * b, -19, 4 * b, -10 + 4 * a); box(c, coat, -6, -44, 12, 19, 5); line(c, SKIN[i], 3.4, 2, -39, 9, -33, 12, -28); oval(c, HAIR[i], 1, -51, 7.4, 7.6); oval(c, SKIN[i], -1.4, -50, 6, 6.4); oval(c, '#1a1620', -4.4, -51, 1, 1.4); // schaut nach hinten
  } else {
    if (sport === 'pull') { const w = t * 0.4 + step * 0.4; line(c, '#d8b878', 2.4, -4, -26, -36, -16); box(c, '#c4523c', -66, -26, 30, 15, 3); box(c, '#a8443a', -66, -40, 15, 16, 3); box(c, '#b8e0f0', -63, -37, 9, 9, 2); line(c, '#3a3a44', 3, -42, -26, -42, -37); for (const [wx, r] of [[-58, 10], [-41, 7]]) { oval(c, '#1c1a20', wx, -r + 1, r, r); oval(c, '#d8a040', wx, -r + 1, r * 0.45, r * 0.45); oval(c, '#1c1a20', wx + r * 0.3 * Math.cos(w), -r + 1 + r * 0.3 * Math.sin(w), 1.6, 1.6); } }
    if (sport === 'cheese') { const cx = 32 + 4 * Math.sin(t * 2 + i), h = 3 * Math.abs(Math.sin(t * 6 + i)); c.save(); c.translate(cx, -10 - h); c.rotate(t * 7); oval(c, '#e0a030', 0, 0, 10.5, 10.5); oval(c, '#ffd45e', 0, 0, 8.4, 8.4); for (const [q, w, r] of [[3, 2, 2.2], [-3, -2, 1.8], [-1, 4.6, 1.4]]) oval(c, '#d89a28', q, w, r, r); c.restore(); }
    jog(c, coat, i, step, sport === 'pull' ? 0.42 : sport === 'cheese' ? 0.2 : 0.1);
  }
  c.restore();
}
function track(c: Ctx, sport: WorldSport, t: number): void {
  const T = TILT[sport] ?? 0, base: Record<string, string[]> = { tub: ['#5cb8e8', '#6cc6f2'], cheese: ['#9cdc76', '#aee88a'], stairs: ['#c8b8a0', '#d8c8b0'], cycle: ['#d88a5c', '#e2986a'], pull: ['#9a7a5a', '#a88866'] }, [p, q] = base[sport] ?? base.cycle;
  if (sport === 'stairs') { box(c, '#6a6488', -60, -60, 1120, 700, 0); for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { box(c, '#4a4668', -20 + i * 124, -20 + j * 96 - i * 2, 74, 72, 4); box(c, j ? '#a8d0f0' : '#90c0e8', -14 + i * 124, -14 + j * 96 - i * 2, 62, 60, 3); line(c, '#4a4668', 4, 17 + i * 124, -14 + j * 96, 17 + i * 124, 46 + j * 96); } }
  else { box(c, '#8ec5e8', -60, -60, 1120, 400, 0); glow(c, 'rgba(255,240,200,.7)', 760, 40, 200); for (let i = 0; i < 5; i++) { const x = ((i * 250 + t * 7) % 1250) - 120; for (const [a, r] of [[-22, 15], [0, 21], [24, 14]]) oval(c, 'rgba(255,255,255,.65)', x + a, 34 + (i % 3) * 12, r * 1.5, r * 0.6); } }
  c.save(); c.transform(1, T, 0, 1, 0, -500 * T); const top = 98;
  if (sport !== 'stairs') { box(c, '#6a5a78', -120, 52, 1240, 60, 0); for (let r = 0; r < 2; r++) for (let i = 0; i < 46; i++) { const x = -100 + i * 27 + r * 13, y = 68 + r * 17 - 2.5 * Math.abs(Math.sin(t * 5 + i * 1.7 + r)); oval(c, HAIR[(i + r) % 5], x, y - 1, 6.8, 7.2); oval(c, SKIN[(i * 3 + r) % 5], x, y + 1, 5.4, 5.8); box(c, ['#c4523c', '#4a7ab0', '#e0b050', '#6aa070'][(i * 7 + r) % 4], x - 7, y + 7, 14, 14, 4); } box(c, '#e8dcc0', -120, top - 8, 1240, 8, 0); }
  box(c, p, -160, top, 1320, 640, 0); for (let k = 0; k < 5; k++) { const y = laneY(k) + 8; if (k % 2 === 0) box(c, q, -160, y - 50, 1320, 50, 0); if (k === 2) box(c, 'rgba(255,240,170,.3)', -160, y - 50, 1320, 50, 0); }
  if (sport === 'tub') for (let i = 0; i < 34; i++) { const x = ((i * 137 + t * 9) % 1200) - 100, y = 112 + ((i * 71) % 270); line(c, 'rgba(255,255,255,.4)', 2.2, x, y, x + 9, y - 3, x + 18, y); }
  if (sport === 'stairs') for (let k = 0; k < 5; k++) for (let i = 0; i < 40; i++) { const x = -100 + i * 30, y = laneY(k) + 8; box(c, i % 2 ? 'rgba(90,60,40,.16)' : 'rgba(255,255,255,.14)', x, y - 49, 30, 49, 0); box(c, 'rgba(70,44,30,.5)', x, y - 49, 4, 49, 0); }
  if (sport === 'pull') for (let i = 0; i < 26; i++) oval(c, i % 2 ? 'rgba(80,54,36,.5)' : 'rgba(255,230,190,.2)', ((i * 191) % 1100) - 40, 110 + ((i * 53) % 250), 22, 5); if (sport === 'cheese') for (let i = 0; i < 40; i++) { const x = ((i * 173) % 1100) - 40, y = 112 + ((i * 67) % 250); line(c, '#6cb850', 2, x, y, x - 3, y - 7); line(c, '#6cb850', 2, x + 3, y, x + 5, y - 6); }
  for (let k = 0; k <= 5; k++) { const y = laneY(k) - 42; if (sport === 'tub') for (let i = 0; i < 44; i++) oval(c, i % 2 ? '#e8503c' : '#fff', -100 + i * 28, y + 1.5 * Math.sin(t * 2.4 + i), 5, 3.4); else line(c, 'rgba(255,255,255,.55)', 2.6, -160, y, 1160, y); }
  for (let j = 0; j < 25; j++) for (let i = 0; i < 2; i++) box(c, (i + j) % 2 ? '#2a2438' : '#fff', X1 + 14 + i * 10, laneY(0) - 42 + j * 10, 10, 10, 0); c.restore();
}
/** Pendel: tippen, wenn der Zeiger im goldenen Feld der anderen Seite steht */
function swing(c: Ctx, r: Run, hit: number | undefined, b: number, t: number): void {
  const m = Math.sin(r.ph), y = 78, d = -r.side, W = 150, on = m * d > 0.68; box(c, 'rgba(18,20,40,.86)', 500 - W - 18, y - 21, 2 * W + 36, 42, 21); box(c, '#4a5474', 500 - W, y - 7, 2 * W, 14, 7);
  for (const e of [-1, 1]) { const live = e === d; c.globalAlpha = live ? 1 : 0.28; box(c, '#6ad08a', e < 0 ? 500 - W : 500 + W * 0.68, y - 11, W * 0.32, 22, 7); box(c, live && on ? '#fff0a0' : '#ffd45e', e < 0 ? 500 - W : 500 + W * 0.9, y - 13, W * 0.1 + 3, 26, 5); c.globalAlpha = 1; }
  if (on) glow(c, 'rgba(255,230,130,.8)', 500 + d * W * 0.86, y, 46); const x = 500 + W * m; oval(c, '#1a1c30', x, y, 15, 15); oval(c, '#fff', x, y, 12, 12); oval(c, '#e8503c', x, y, 6.5, 6.5);
  if (hit !== undefined && b < 0.45) { const u = b / 0.45, hx = 500 - d * W * 0.86; c.globalAlpha = 1 - u; if (hit) for (let i = 0; i < 6 + 5 * hit; i++) { const a = i * (6.283 / (6 + 5 * hit)), R = 16 + 40 * u; oval(c, hit > 1 ? '#ffe070' : '#8ae0a0', hx + R * Math.cos(a), y + R * Math.sin(a) * 0.8, 4.4, 4.4); } else { line(c, '#ff6a50', 7, 488, y + 26, 512, y + 50); line(c, '#ff6a50', 7, 512, y + 26, 488, y + 50); } c.globalAlpha = 1; } void t;
}
/** Zuschauer von hinten am unteren Rand, vor allem fürs Handy */
function fans(c: Ctx, t: number, glad: boolean): void { box(c, '#4a4060', -60, 432, 1120, 200, 0); box(c, '#7a6a98', -60, 426, 1120, 10, 3); for (let i = 0; i < 24; i++) figure(c, -39 + i * 49, 556 + (i % 2) * 14 - (glad ? 5 : 2) * Math.abs(Math.sin(t * 5 + i * 1.3)), 1.3, { coat: ['#c4523c', '#4a7ab0', '#e0b050', '#6aa070'][(i * 7) % 4], skin: SKIN[(i * 3) % 5], hair: HAIR[(i * 2) % 5], up: i % 3 ? 0.15 : 0.7 + 0.2 * Math.sin(t * 6 + i), back: true, i }); }
const M = 8.4, GX = 262, GY = 318; // Wiese beim Stiefelwurf: Meter in Punkten, Abwurf
function boot(c: Ctx, x: number, y: number, a: number, k = 1): void { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); c.fillStyle = '#e8b83c'; c.beginPath(); c.moveTo(-7, -17); c.lineTo(5, -17); c.lineTo(5, 0); c.quadraticCurveTo(16, 1, 17, 9); c.lineTo(-7, 9); c.fill(); box(c, '#a87a20', -8, 8, 26, 4, 1.5); box(c, '#c89a2c', -8, -19, 14, 4.5, 1.5); c.restore(); }
function field(c: Ctx, s: RaceShot, t: number, b: number, k: Tools): void {
  box(c, '#8ec5e8', -60, -60, 1120, 400, 0); glow(c, 'rgba(255,240,200,.7)', 720, 60, 220); for (let i = 0; i < 5; i++) { const x = ((i * 250 + t * 7) % 1250) - 120; for (const [a, r] of [[-22, 15], [0, 21], [24, 14]]) oval(c, 'rgba(255,255,255,.65)', x + a, 74 + (i % 3) * 16, r * 1.5, r * 0.6); }
  box(c, '#6a5a78', -60, 210, 1120, 70, 0); for (let r = 0; r < 2; r++) for (let i = 0; i < 42; i++) { const x = -50 + i * 27 + r * 13, y = 226 + r * 17 - 2.5 * Math.abs(Math.sin(t * 5 + i * 1.7 + r)); oval(c, HAIR[(i + r) % 5], x, y - 1, 6.8, 7.2); oval(c, SKIN[(i * 3 + r) % 5], x, y + 1, 5.4, 5.8); box(c, ['#c4523c', '#4a7ab0', '#e0b050', '#6aa070'][(i * 7 + r) % 4], x - 7, y + 7, 14, 14, 4); } box(c, '#e8dcc0', -60, 262, 1120, 8, 0);
  box(c, '#9cdc76', -60, 270, 1120, 400, 0); for (let i = 0; i <= 6; i++) { const x = GX + i * 10 * M; if (i % 2) box(c, 'rgba(255,255,255,.12)', x, 270, 10 * M, 400, 0); line(c, 'rgba(255,255,255,.8)', 2.6, x, 292, x, 352); if (i) { c.fillStyle = '#fff'; c.font = '700 17px sans-serif'; c.textAlign = 'center'; c.fillText(String(i * 10), x, 370); } }
  for (let i = 1; i < s.lands.length; i++) { const x = GX + s.marks[i - 1] * M, h = 46 + (i % 2) * 20; line(c, '#5a4030', 2.4, x, GY + 4, x, GY - h); k.flag(s.lands[i], x + 1, GY - h, 27, 18); } if (s.best) { const x = GX + s.best * M; line(c, '#ffd45e', 3.4, x, GY + 14, x, GY - 88); k.flag(s.lands[0], x + 1, GY - 88, 36, 24); }
  fans(c, t, s.what === 'fly'); const a = s.what === 'angle' ? bootAngle(b) : s.a ?? 45, f = s.what === 'force' ? bootForce(b) : 1, w = (a * Math.PI) / 180, fly = s.what === 'fly', B = b + (s.from ?? 0), thrown = fly && B > 0.18, hx = GX - 18, hy = GY - 58; if (s.clock) s.clock.v = b;
  figure(c, GX - 18, GY + 4, 1.05, { coat: tint(s.lands[0]), skin: SKIN[0], hair: HAIR[0], up: thrown ? 0.9 : 0.55, mood: 'glad', i: 0 });
  if (!fly) { if (s.what !== 'scene') { for (let i = 1; i < 9; i++) { const r = 30 + i * (6 + 11 * f); oval(c, 'rgba(255,255,255,.95)', hx + r * Math.cos(w), hy - r * Math.sin(w), 5.2 - i * 0.3, 5.2 - i * 0.3); } if (s.what === 'force') { box(c, 'rgba(18,20,40,.86)', 212, 78, 26, 128, 13); for (let i = 0; i < 10; i++) if (f * 10 > i) box(c, i < 5 ? '#6ad08a' : i < 8 ? '#ffd45e' : '#ff7a5a', 217, 190 - i * 11.6, 16, 9, 3); } } boot(c, hx + 17 * Math.cos(w), hy - 17 * Math.sin(w), -w + 0.6 + 0.08 * Math.sin(t * 6), 1.15); }
  else { const far = s.far ?? 0, T = 0.7 + far * 0.016, u = Math.max(0, Math.min(1, (B - 0.18) / T)), x = hx + (GX + far * M - hx) * u, up = Math.min(210, (far * M * Math.tan(w)) / 4), y = hy + (GY - hy) * u - 4 * up * u * (1 - u), n = Math.max(0, B - 0.18 - T); for (let i = 1; i < 12; i++) { const v = u - i * 0.022; if (v > 0 && u < 1) oval(c, `rgba(255,255,255,${0.6 - i * 0.05})`, hx + (GX + far * M - hx) * v, hy + (GY - hy) * v - 4 * up * v * (1 - v), 3.6, 3.6); } boot(c, x, Math.max(56, y) - 14 * Math.abs(Math.sin(Math.min(1, n * 2.4) * Math.PI)), u < 1 ? B * 11 : 0.25, 1.15); if (n && n < 0.5) for (let d = -2; d < 3; d++) oval(c, '#7cb858', x + d * 16 * n * 2, GY - 26 * Math.sin(n * 6.28), 4, 4); }
}
function podium(c: Ctx, s: RaceShot, t: number, k: Tools): void {
  box(c, '#5a5488', -60, -60, 1120, 700, 0); glow(c, 'rgba(255,214,140,.75)', 500, 210, 330); for (let r = 0; r < 3; r++) for (let i = 0; i < 40; i++) { const x = -50 + i * 28 + r * 13, y = 190 + r * 20 - 3 * Math.abs(Math.sin(t * 5 + i * 1.7 + r)); oval(c, HAIR[(i + r) % 5], x, y - 1, 7, 7.4); oval(c, SKIN[(i * 3 + r) % 5], x, y + 1, 5.6, 6); box(c, ['#c4523c', '#4a7ab0', '#e0b050', '#6aa070'][(i * 7 + r) % 4], x - 7, y + 7, 14, 16, 4); }
  box(c, '#7a6a98', -60, 258, 1120, 400, 0); box(c, '#8a7aa8', -60, 258, 1120, 8, 0); const me = s.place ?? 5, foes = s.lands.slice(1), all = [...foes.slice(0, me - 1), s.lands[0], ...foes.slice(me - 1)];
  for (const [i, x, h] of [[2, 622, 40], [1, 378, 62], [0, 500, 88]] as const) { const l = all[i], own = l === s.lands[0], y = 362 - h, j = own ? 9 * Math.abs(Math.sin(t * 5)) : 0; box(c, ['#ffd45e', '#d4dae6', '#d89a68'][i], x - 56, y, 112, 220, 5); box(c, 'rgba(255,255,255,.35)', x - 56, y, 112, 7, 3); c.fillStyle = '#4a3a4a'; c.font = '800 42px sans-serif'; c.textAlign = 'center'; c.fillText(String(i + 1), x, y + (h > 60 ? 50 : 38)); if (own) glow(c, 'rgba(255,240,170,.7)', x, y - 60, 100); figure(c, x, y - j, 1.18, { coat: tint(l), skin: SKIN[(i + 1) % 5], hair: HAIR[(i + 2) % 5], up: own ? 0.95 : 0.35, mood: 'glad', i: i * 2 }); line(c, '#5a4030', 3, x + 40, y, x + 40, y - 104); k.flag(l, x - 2 + 42, y - 104, 40, 27); oval(c, ['#ffd45e', '#e4e8f0', '#d89a68'][i], x, y - j - 52, 7, 7); }
  if (me > 3) figure(c, 262, 372, 1.18, { coat: tint(s.lands[0]), skin: SKIN[0], hair: HAIR[0], up: 0.55 + 0.1 * Math.sin(t * 9), mood: 'glad', i: 0 }); else for (let i = 0; i < 34 - 8 * me; i++) { const u = (t * 0.33 + i / 19) % 1; box(c, ['#ffb45a', '#ff7a6a', '#8ad0ff', '#ffffff'][i % 4], 210 + ((i * 137) % 580), 20 + 340 * u, 8, 10, 1); }
}
export function drawRace(c: Ctx, s: RaceShot, t: number, b: number, k: Tools): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.what === 'podium') podium(c, s, t, k); else if (s.sport === 'boot') field(c, s, t, b, k);
  else {
    track(c, s.sport, t); const T = TILT[s.sport] ?? 0, live = s.what === 'race' && !s.still, el = (s.from ?? 0) + (live ? b : 0), r0 = s.run, r = r0 && live ? raceAt(r0, b) : r0; if (s.clock) s.clock.v = b;
    for (const i of [3, 1, 0, 2, 4]) { const y = laneY(LANE[i]); if (i === 0) { const u = Math.min(1.03, r?.x ?? 0), x = X0 + (X1 - X0) * u; oval(c, 'rgba(255,240,150,.55)', x, y + (x - 500) * T, 34, 8); racer(c, s.sport, s.lands[0], 0, x, y + (x - 500) * T, live ? (r?.ph ?? 0) : 0.8, t, k); continue; } const q = el / s.marks[i - 1], u = Math.min(1.03, q * (0.86 + 0.14 * Math.min(1, q)) + 0.012 * Math.sin(el * 1.3 + i * 2) * Math.min(1, el) * Math.max(0, 1 - q)), x = X0 + (X1 - X0) * u; racer(c, s.sport, s.lands[i], i, x, y + (x - 500) * T, live && u < 1.03 ? el * 8.4 + i : 0.8, t, k); }
    fans(c, t, s.what === 'race' && !s.still); if (s.what === 'race' && r) swing(c, r, s.hit, b, t);
  }
  c.restore();
}
