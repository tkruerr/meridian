// Schneeballschlacht: verschneiter Schlossgarten, vier Schneemauern, Mützen, Atem, Spuren, Hund (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; unter y 390 liegt am Rechner der Text).

import { SNOWBALL_CLUES, SNOWBALL_STAB, SNOWBALL_WALLS, type SnowballClue, type SnowballSpot } from '../sim/snowball';
import { topicHtml } from './art';
import { t as say } from './i18n';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
type Land = { tag: string; color: readonly number[] };
export const SNOWBALL_FILM = 70; // Platz in FILMS (main.ts)
/** aim: geworfen auf diese Mauer, hits: Treffer bisher */
export interface SnowballShot { /** 1: Wasserbomben am Strand */ kit?: number; what: 'door' | 'hide' | 'throw' | 'end'; clue?: SnowballClue; spot?: SnowballSpot; aim?: number; hits?: number; round?: number; own: Land; foe: Land; face: { name: string; trait: string; level: number } }
interface Tools { flag: (l: Land, x: number, y: number, w: number, h: number) => void; bust: (x: number, y: number, k: number, mood: number) => void }
const X = [275, 425, 575, 725], TOP = 258, BASE = 352, SNOW = '#f4f9ff', SHADE = '#c3d6ec';
export const snowballAim = (i: number): [number, number, number, number] => [X[i] - 70, 168, 140, 196];
const css = (l: Land): string => `rgb(${l.color.join()})`;
/** Sommer: Wasserbomben am Strand statt Schneebälle im Schlossgarten */
let warm = false;
const WET = 'rgba(120,196,240,.82)', SAND = '#f0d596', DUNE = '#d2ab64';
function strawHat(c: Ctx, x: number, y: number, k: number, color: string, tilt: number): void { c.save(); c.translate(x, y); c.rotate(tilt); c.scale(k, k); oval(c, '#cf9c45', 0, 0, 46, 11); oval(c, '#f0cc78', 0, -3, 45, 9); c.fillStyle = '#eac267'; c.beginPath(); c.moveTo(-25, -4); c.bezierCurveTo(-25, -42, 25, -42, 25, -4); c.fill(); c.fillStyle = color; c.beginPath(); c.moveTo(-26, -4); c.quadraticCurveTo(0, 4, 26, -4); c.lineTo(25, -15); c.quadraticCurveTo(0, -7, -25, -15); c.fill(); c.strokeStyle = 'rgba(160,110,40,.55)'; c.lineWidth = 1.6; for (const q of [-21, -27]) { c.beginPath(); c.moveTo(-20, q); c.quadraticCurveTo(0, q + 7, 20, q); c.stroke(); } c.restore(); }
/** Eine Sandburg mit Zinnen, Türmen und Muscheln */
function castle(c: Ctx, x: number, i: number): void {
  oval(c, 'rgba(120,80,30,.28)', x, BASE + 2, 80, 11); c.fillStyle = DUNE; c.beginPath(); c.moveTo(x - 68, BASE); c.lineTo(x - 60, TOP); for (let j = 0; j < 5; j++) { const u = x - 60 + j * 26; c.lineTo(u, TOP - 8); c.lineTo(u + 15, TOP - 8); c.lineTo(u + 15, TOP + 4); c.lineTo(u + 26, TOP + 4); } c.lineTo(x + 60, TOP); c.lineTo(x + 68, BASE); c.fill();
  c.fillStyle = SAND; c.beginPath(); c.moveTo(x - 60, BASE - 2); c.lineTo(x - 53, TOP + 10); c.lineTo(x + 44, TOP + 10); c.lineTo(x + 48, BASE - 2); c.fill(); for (let j = 0; j < 16; j++) oval(c, 'rgba(176,130,60,.5)', x - 46 + ((j * 37 + i * 11) % 88), TOP + 18 + ((j * 23 + i * 7) % 66), 1.7);
  c.fillStyle = '#9a7236'; c.beginPath(); c.moveTo(x - 15, BASE - 2); c.lineTo(x - 15, BASE - 32); c.arc(x, BASE - 32, 15, Math.PI, 0); c.lineTo(x + 15, BASE - 2); c.fill();
  for (const [u, v] of [[-36, 44], [33, 40], [0, 26]]) { if ((u + i) % 2 === 0 && i % 2) { for (let a = 0; a < 5; a++) oval(c, '#e8794a', x + u + 6 * Math.cos(a * 1.257 - 1.57), TOP + v + 6 * Math.sin(a * 1.257 - 1.57), 5, 2.6, a * 1.257 - 1.57); } else { oval(c, '#fff4e4', x + u, TOP + v, 9, 7); for (const a of [-4, 0, 4]) line(c, '#dca98c', 1.3, x + u, TOP + v + 6, x + u + a, TOP + v - 5); } }
  oval(c, SAND, x - 54, BASE - 1, 24, 8); oval(c, SAND, x + 50, BASE - 1, 27, 9);
}
function beach(c: Ctx, s: SnowballShot, t: number, k: Tools): void {
  const g = c.createLinearGradient(0, -20, 0, 190); g.addColorStop(0, '#4aa8e0'); g.addColorStop(1, '#d4f0fa'); c.fillStyle = g; c.fillRect(-300, -60, 1600, 300); glow(c, 'rgba(255,240,170,.9)', 800, 62, 170); oval(c, '#fff2b4', 800, 62, 30);
  for (const [x, y, z] of [[120, 74, 1], [420, 44, 0.8], [980, 110, 1.1]]) for (const [d, e, r] of [[-26, 4, 18], [0, -6, 25], [28, 3, 19]]) oval(c, 'rgba(255,255,255,.85)', x + d * z + 6 * Math.sin(t * 0.2 + x), y + e * z, r * z, r * 0.66 * z);
  const w = c.createLinearGradient(0, 168, 0, 250); w.addColorStop(0, '#1f7fb8'); w.addColorStop(1, '#6fd0d8'); c.fillStyle = w; c.fillRect(-300, 168, 1600, 90); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.4; for (let i = 0; i < 16; i++) { const x = ((i * 173 + t * 9) % 1500) - 250, y = 180 + ((i * 29) % 46); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 16, y - 5, x + 32, y); c.stroke(); }
  for (const [x, l, z] of [[356, s.own, 1], [640, s.foe, 0.9]] as const) { const y = 184 + 2 * Math.sin(t * 1.3 + x); c.save(); c.translate(x, y); c.rotate(0.03 * Math.sin(t * 1.1 + x)); c.scale(z, z); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-4, -72); c.lineTo(-4, -10); c.lineTo(-42, -10); c.fill(); line(c, '#7a5a3a', 4, 0, -2, 0, -112); c.fillStyle = '#8a4a2c'; c.beginPath(); c.moveTo(-46, -4); c.lineTo(52, -4); c.lineTo(36, 14); c.lineTo(-34, 14); c.fill(); k.flag(l, 2, -110, 48, 32); c.restore(); }
  const f = c.createLinearGradient(0, 236, 0, 700); f.addColorStop(0, '#f7e4b0'); f.addColorStop(0.5, '#eccd88'); f.addColorStop(1, '#d9b066'); c.fillStyle = f; c.beginPath(); c.moveTo(-300, 246); c.quadraticCurveTo(100, 226 + 4 * Math.sin(t), 480, 244); c.quadraticCurveTo(860, 256, 1300, 232); c.lineTo(1300, 760); c.lineTo(-300, 760); c.fill(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-300, 246); c.quadraticCurveTo(100, 226 + 4 * Math.sin(t), 480, 244); c.quadraticCurveTo(860, 256, 1300, 232); c.stroke();
  for (const [x, a] of [[-120, '#e8583f'], [60, '#2f7fc0'], [184, '#f2b93f'], [820, '#3f9a6a'], [936, '#e8583f'], [1090, '#2f7fc0']] as const) { oval(c, 'rgba(120,80,30,.25)', x, 300, 50, 8); line(c, '#f4ead2', 5, x, 298, x + 4, 176); c.save(); c.translate(x + 4, 178); c.rotate(0.06); for (let j = 0; j < 6; j++) { c.fillStyle = j % 2 ? '#fff' : a; c.beginPath(); c.moveTo(0, -30); c.quadraticCurveTo(-58 + j * 19, -24, -60 + j * 20, 10); c.quadraticCurveTo(-50 + j * 20, 4, -40 + j * 20, 10); c.quadraticCurveTo(-39 + j * 19, -24, 0, -30); c.fill(); } c.restore(); }
  for (let i = 0; i < 26; i++) oval(c, 'rgba(180,130,60,.35)', ((i * 211) % 1500) - 250, 380 + ((i * 47) % 240), 3 + (i % 3), 1.8);
}
function gulls(c: Ctx, t: number): void { c.strokeStyle = '#fff'; c.lineWidth = 4; for (let i = 0; i < 3; i++) { const x = ((t * (22 + i * 7) + i * 430) % 1300) - 150, y = 104 + i * 22 + 7 * Math.sin(t + i), w = 9 * Math.sin(t * 4 + i * 2); c.beginPath(); c.moveTo(x - 19, y - w); c.quadraticCurveTo(x - 7, y - 6, x, y); c.quadraticCurveTo(x + 7, y - 6, x + 19, y - w); c.stroke(); } }
function bomb(c: Ctx, x: number, y: number, r: number, f: string): void { oval(c, f, x, y, r, r * 1.12); c.fillStyle = f; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x - r * 0.28, y - r * 1.42); c.lineTo(x + r * 0.28, y - r * 1.42); c.fill(); oval(c, 'rgba(255,255,255,.65)', x - r * 0.36, y - r * 0.36, r * 0.2, r * 0.32, 0.5); }
const BOMB = ['#e8583f', '#2f7fc0', '#f2b93f', '#3f9a6a', '#b45ac0'];
function hat(c: Ctx, x: number, y: number, k: number, color: string, tilt = 0): void { if (warm) return strawHat(c, x, y, k, color, tilt); c.save(); c.translate(x, y); c.rotate(tilt); c.scale(k, k); c.fillStyle = color; c.beginPath(); c.moveTo(-27, 0); c.bezierCurveTo(-28, -42, 28, -42, 27, 0); c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.beginPath(); for (let i = -22; i <= 22; i += 11) { c.lineTo(i - 5, -13); c.lineTo(i, -19); } c.stroke(); box(c, '#fff', -30, -8, 60, 13, 6); oval(c, '#fff', 0, -37, 11); oval(c, '#dfe8f2', 3, -34, 6); c.restore(); }
function wall(c: Ctx, x: number, i: number): void { if (warm) return castle(c, x, i); oval(c, 'rgba(90,120,170,.28)', x, BASE + 2, 78, 11); c.fillStyle = SHADE; c.beginPath(); c.moveTo(x - 66, BASE); c.quadraticCurveTo(x - 70, TOP + 14, x - 54, TOP + 4); for (let k = 0; k < 4; k++) c.quadraticCurveTo(x - 42 + k * 28, TOP - 10 - ((k + i) % 2) * 5, x - 27 + k * 27, TOP + 3); c.quadraticCurveTo(x + 70, TOP + 14, x + 66, BASE); c.fill(); c.save(); c.clip(); for (let r = 0; r < 4; r++) for (let q = -1; q < 4; q++) { c.fillStyle = (r + q) % 2 ? SNOW : '#e6f0fb'; c.beginPath(); c.roundRect(x - 64 + q * 42 + (r % 2) * 20, TOP - 8 + r * 27, 39, 24, 9); c.fill(); } c.restore(); oval(c, SNOW, x - 52, BASE - 2, 22, 9); oval(c, SNOW, x + 48, BASE - 1, 26, 10); }
function tree(c: Ctx, x: number, y: number, k: number): void { box(c, '#5a4030', x - 6 * k, y - 16 * k, 12 * k, 20 * k, 2); for (const [d, w] of [[16, 52], [48, 42], [78, 30]]) { c.fillStyle = '#2f5f58'; c.beginPath(); c.moveTo(x - w * k, y - d * k); c.lineTo(x + w * k, y - d * k); c.lineTo(x, y - (d + 50) * k); c.fill(); c.fillStyle = SNOW; c.beginPath(); c.moveTo(x - w * 0.55 * k, y - (d + 22) * k); c.quadraticCurveTo(x, y - (d + 10) * k, x + w * 0.55 * k, y - (d + 22) * k); c.lineTo(x, y - (d + 51) * k); c.fill(); } }
function garden(c: Ctx, s: SnowballShot, t: number, k: Tools): void {
  if (warm) return beach(c, s, t, k);
  const g = c.createLinearGradient(0, -20, 0, 250); g.addColorStop(0, '#6fa9dc'); g.addColorStop(1, '#dff0fb'); c.fillStyle = g; c.fillRect(-300, -60, 1600, 400); glow(c, 'rgba(255,244,200,.8)', 820, 70, 150); oval(c, '#fff6cf', 820, 70, 26);
  c.fillStyle = '#bcd3ea'; c.beginPath(); c.moveTo(-300, 220); for (let i = 0; i <= 16; i++) c.lineTo(-300 + i * 100, 190 - (i % 2 ? 46 : 4) - ((i * 37) % 23)); c.lineTo(1300, 320); c.lineTo(-300, 320); c.fill();
  // Schloss mit Schneedach
  box(c, '#e9d9b8', 340, 96, 320, 130, 0); for (const x of [322, 634]) { box(c, '#dcc9a2', x, 70, 44, 156, 0); c.fillStyle = '#56708e'; c.beginPath(); c.moveTo(x - 8, 72); c.lineTo(x + 22, 22); c.lineTo(x + 52, 72); c.fill(); c.fillStyle = SNOW; c.beginPath(); c.moveTo(x + 6, 48); c.lineTo(x + 22, 20); c.lineTo(x + 38, 48); c.quadraticCurveTo(x + 22, 38, x + 6, 48); c.fill(); } box(c, SNOW, 362, 84, 276, 18, 8); for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) box(c, '#ffdf8f', 382 + i * 36, 112 + r * 44, 18, 26, 3);
  for (const [l, x] of [[s.own, 356], [s.foe, 580]] as const) { line(c, '#8a93a0', 3, x, 38, x, 88); k.flag(l, x + 2, 40, 40, 26); }
  for (const [x, z] of [[-60, 1.2], [80, 1], [176, 0.8], [250, 0.62], [746, 0.62], [838, 0.85], [930, 1.1], [1060, 1.2]]) tree(c, x, 246, z);
  const f = c.createLinearGradient(0, 230, 0, 700); f.addColorStop(0, '#e2eefb'); f.addColorStop(0.4, SNOW); f.addColorStop(1, '#cddff2'); c.fillStyle = f; c.beginPath(); c.moveTo(-300, 246); c.quadraticCurveTo(240, 214, 560, 240); c.quadraticCurveTo(900, 262, 1300, 228); c.lineTo(1300, 760); c.lineTo(-300, 760); c.fill(); void t;
}
function flakes(c: Ctx, t: number): void { if (warm) return gulls(c, t); for (let i = 0; i < 46; i++) oval(c, 'rgba(255,255,255,.9)', ((i * 131 + 16 * Math.sin(t + i)) % 1300) - 100, ((i * 73 + t * (26 + (i % 4) * 9)) % 620) - 30, 2 + (i % 3)); }
const puff = (c: Ctx, x: number, y: number, t: number): void => { if (warm) { for (let i = 0; i < 4; i++) { const q = (t * 0.4 + i / 4) % 1, u = x + 14 + 34 * q + 5 * Math.sin(t * 3 + i), v = y - 62 * q, r = 7 + 5 * (i % 3); oval(c, `rgba(190,235,255,${0.55 * Math.sin(q * Math.PI)})`, u, v, r); c.strokeStyle = `rgba(255,255,255,${Math.sin(q * Math.PI)})`; c.lineWidth = 2.4; c.beginPath(); c.arc(u, v, r, 0, 7); c.stroke(); } return; } for (let i = 0; i < 3; i++) { const q = (t * 0.55 + i / 3) % 1; oval(c, `rgba(255,255,255,${0.95 * Math.sin(q * Math.PI)})`, x + 14 + 30 * q, y - 34 * q, 6 + 12 * q); } };
function hideout(c: Ctx, s: SnowballShot, i: number, t: number, skip: boolean): void {
  const x = X[i], clue = s.clue!, p = s.spot!, me = i === p.at, col = css(s.foe); if (skip || clue === 'run') return;
  const stick = clue === 'stick' && !me, dog = clue === 'dog' && i === p.dog, live = me && clue !== 'tracks', y = TOP - 7 + (live ? 3 * Math.sin(t * 5) : 0) - (stick ? 24 : 0);
  if (stick) { line(c, '#8a5f3a', 7, x, TOP + 12, x, y - 6); line(c, '#8a5f3a', 4, x, TOP - 6, x + 15, TOP - 18); }
  if (dog) { const w = 0.5 * Math.sin(t * 14); c.save(); c.translate(x + 42, TOP + 6); c.rotate(0.5 + w); box(c, '#b9793f', -5, -40, 11, 44, 6); oval(c, '#fff', 0, -38, 6, 8); c.restore(); for (const d of [-1, 1]) oval(c, '#8a5328', x + d * 28, y + 2, 9, 15, d * 0.35); }
  hat(c, x, y, 1.05, col, stick ? 0.22 * (i % 2 ? 1 : -1) : live ? 0.06 * Math.sin(t * 3) : 0);
  if ((me && clue === 'breath') || (clue === 'dog' && (me || dog))) puff(c, x + 20, TOP - 14, t + i * 0.3);
}
function tracks(c: Ctx, x: number): void { const x0 = x < 500 ? -40 : 1040; for (let i = 0; i < 15; i++) { const q = i / 14, u = x0 + (x - x0) * q, v = 452 - 92 * q * q + (i % 2 ? 9 : -3); oval(c, warm ? '#a87c3e' : '#8fabcf', u, v, 9, 5, x < 500 ? -0.2 : 0.2); oval(c, warm ? '#b98d4c' : '#a9c1df', u + (x < 500 ? -11 : 11), v + 1, 5, 4); } }
/** Der Gast sprintet geduckt von Mauer zu Mauer, alle sechs Sekunden zeigt er es noch einmal */
function sprint(c: Ctx, s: SnowballShot, b: number, t: number): void { const p = s.spot!, q = (b - 0.7) % 6; if (q < 0 || q > 2.9) return; const go = (a: number, z: number, u: number): number => X[a] + (X[z] - X[a]) * u, first = q < 1.35, u = first ? ease(q, 0.1, 1.1) : ease(q, 1.6, 2.6), x = first ? go(p.from, p.via, u) : go(p.via, p.at, u), run = u > 0 && u < 1, y = TOP - 8 - (run ? 8 * Math.abs(Math.sin(t * 12)) : 0); hat(c, x, y, 1.05, css(s.foe), 0.08 * Math.sin(t * 12)); if (run) for (let i = 0; i < 4; i++) oval(c, 'rgba(255,255,255,.85)', x - Math.sign((first ? X[p.via] - X[p.from] : X[p.at] - X[p.via])) * (22 + i * 15), TOP - 2 - ((t * 60 + i * 9) % 18), 9 - i * 1.6); }
function splat(c: Ctx, x: number, y: number, r: number): void { const SNOW = warm ? WET : '#f4f9ff'; if (warm) for (let i = 0; i < 4; i++) oval(c, WET, x - r + i * r * 0.7, y + r * (1.5 + (i % 2) * 0.5), r * 0.13, r * 0.34); oval(c, SNOW, x, y, r); for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3; oval(c, SNOW, x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.2, r * (0.22 + (i % 3) * 0.1)); } }
/** Der Gast taucht hinter der Mauer auf */
function guest(c: Ctx, s: SnowballShot, x: number, up: number, hit: boolean, t: number, k: Tools): void { if (up <= 0) return; const y = TOP + 24 - 108 * up + (hit ? 3 * Math.sin(t * 9) : 0); c.save(); c.beginPath(); c.rect(x - 160, -60, 320, TOP + 70); c.clip(); k.bust(x - 42 * 1.75, y - 36, 1.75, hit ? 0.95 : 0.8); hat(c, x, y + 8, 1.18, css(s.foe), hit ? 0.28 : 0); if (hit) { splat(c, x + 14, y + 26, 13); if (!warm) { oval(c, SNOW, x - 34, y + 64, 18, 8); oval(c, SNOW, x + 30, y + 68, 16, 7); } } c.restore(); }
function tally(c: Ctx, s: SnowballShot): void { for (let i = 0; i < SNOWBALL_CLUES.length; i++) { const x = 420 + i * 40; oval(c, 'rgba(40,70,120,.28)', x, 402, 14); if (i >= (s.round ?? 0) && warm) bomb(c, x, 400, 12, BOMB[i]); else if (i >= (s.round ?? 0)) { oval(c, '#fff', x, 400, 13); oval(c, '#dbe7f4', x + 3, 403, 8); } } }
export function drawSnowball(c: Ctx, s: SnowballShot, t: number, b: number, k: Tools): void {
  warm = !!s.kit; c.save(); c.lineCap = c.lineJoin = 'round'; const aim = s.aim ?? 0, p = s.spot, hit = !!p && aim === p.at, land = 0.5;
  if (s.what === 'throw') { const mid = hit ? X[aim] : (X[aim] + X[p!.at]) / 2; c.translate((500 - mid) * 0.75 * ease(b, 0, 0.6), 0); }
  garden(c, s, t, k);
  if (s.what === 'hide' || s.what === 'throw') {
    if (s.clue === 'tracks') tracks(c, X[p!.at]);
    for (let i = 0; i < SNOWBALL_WALLS; i++) { hideout(c, s, i, t, s.what === 'throw' && i === p!.at && b > (hit ? land : 1.1)); if (s.what === 'throw' && i === p!.at) guest(c, s, X[i], hit ? ease(b, land + 0.1, land + 0.5) : ease(b, 1.1, 1.5), hit, t, k); if (s.what === 'hide' && s.clue === 'run' && !i) sprint(c, s, b, t); wall(c, X[i], i); }
    if (s.what === 'throw') { const q = ease(b, 0.02, land); if (q < 1) { const x = 500 + (X[aim] - 500) * q, y = 520 - 290 * q - 70 * Math.sin(Math.PI * q); if (warm) bomb(c, x, y, 27 - 13 * q, BOMB[s.round ?? 0]); else { oval(c, '#fff', x, y, 27 - 13 * q); oval(c, '#d3e2f2', x + 4, y + 4, 15 - 7 * q); } } else if (b < 1.6) for (let i = 0; i < 14; i++) { const a = i * 0.9, z = b - land; oval(c, warm ? WET : '#fff', X[aim] + Math.cos(a) * 110 * z, 236 + Math.sin(a) * 60 * z + 150 * z * z, Math.max(0.1, 7 - 6 * z)); }
      if (!hit) { const z = ease(b, 1.8, 2.3); if (z > 0 && z < 1) oval(c, warm ? BOMB[1] : '#fff', X[p!.at] + ((X[aim] + X[p!.at]) / 2 - X[p!.at]) * z, 190 + 60 * z - 60 * Math.sin(Math.PI * z), 12 + 90 * z); else if (z >= 1) splat(c, (X[aim] + X[p!.at]) / 2 + 30, 290 + 34 * (b - 2.3), 52); } }
    if (s.what === 'hide') tally(c, s);
  } else {
    const end = s.what === 'end'; for (const [i, x] of X.entries()) if (!end || i % 3 === 0) wall(c, x + (end ? (i ? 60 : -60) : 0), i);
    if (end) { box(c, '#8a5f3a', 392, 318, 216, 12, 4); for (const x of [410, 590]) box(c, '#6e4a2c', x - 6, 326, 12, 60, 2); } k.bust(500 - 42 * 2.1, end ? 128 : 122, 2.1, 0.95); hat(c, 500, end ? 177 : 171, 1.42, css(s.foe), 0.1); splat(c, 552, end ? 262 : 256, 10);
    if (end) { box(c, '#8a5f3a', 380, 306, 240, 14, 4); for (const x of [436, 564]) { box(c, css(x < 500 ? s.own : s.foe), x - 14, 276, 28, 31, 5); if (warm) { box(c, '#ffd35c', x - 11, 282, 22, 23, 4); oval(c, '#fff3b8', x, 281, 11, 4); line(c, '#fff', 3.4, x + 2, 298, x + 10, 256); oval(c, '#f2b93f', x - 13, 276, 9); oval(c, '#fff0a8', x - 13, 276, 6); } else oval(c, '#5a3420', x, 277, 12, 4); for (let j = 0; j < (warm ? 0 : 2); j++) { const q = (t * 0.4 + j / 2) % 1; oval(c, `rgba(255,255,255,${0.7 * (1 - q)})`, x + 6 * Math.sin(t * 2 + j), 268 - 40 * q, 5 + 6 * q); } } }
    else for (let i = 0; i < 5; i++) if (warm) bomb(c, 640 + (i % 3) * 26 + (i > 2 ? 13 : 0), 370 - (i > 2 ? 22 : 0), 14, BOMB[i]); else oval(c, i % 2 ? '#fff' : '#e2edf8', 640 + (i % 3) * 24 + (i > 2 ? 12 : 0), 372 - (i > 2 ? 20 : 0), 14);
    for (const [x, i] of [[322, 1], [388, 4], [652, 2]] as const) if (end || i !== 2) child(c, x, 384, 0.95, i, t, 'glad');
  }
  flakes(c, t); c.restore();
}
export function snowballCard(c: WinCtx): string {
  const { s, esc } = c, x = s.snowball!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'waterbomb' : 'snowfight', 'play:snowball', x.foe)}<b>${esc(say(x.kit ? 'snb_t_1' : 'snb_t'))}</b><p>${esc(say(x.kit ? 'snb_in_1' : 'snb_in', { c: c.name(x.foe) }))}</p><div class="aims"><button data-a="film" data-v="${SNOWBALL_FILM}">${c.icon('Play')}<span>${esc(say((x.round ? 'snb_on' : 'snb_go') + (x.kit ? '_1' : '')))}<small>${esc(say('snb_go_s', { a: SNOWBALL_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'snowball', at: -1 }))}">${esc(say(x.kit ? 'snb_no_1' : 'snb_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
