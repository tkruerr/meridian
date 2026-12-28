// Das Heckenlabyrinth im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795; am Rechner beginnt der Text bei y 380): der Garten von oben, 12 mal 6 Felder.
// Was die Laterne nicht erreicht, liegt im Dunkeln; die Verlaufenen rufen und verraten so die Richtung. Unterwegs gleitet das Bild von Feld zu Feld.

import { MAZE_GUESTS, MAZE_H, MAZE_STAB, MAZE_W, mazeField, type MazeField } from '../sim/maze';
import { topicHtml } from './art';
import { figure } from './folk';
import { t as say } from './i18n';
import { child } from './quiz';
import { box, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const MAZE_FILM = 169; // Platz in FILMS (main.ts)
/** trail: alle Felder bis hierher; path: die Felder dieses Laufs; got: wer mitläuft (Nummer des Gastes); home: wer schon am Tisch sitzt; seen: bekannte Felder; ways: Pfeile */
export interface MazeShot { /** 1: Schulklasse im Maisfeld */ kit?: number; what: 'scene' | 'above' | 'field' | 'end'; seed?: number; trail?: number[]; path?: number[]; got?: number[]; home?: number[]; seen?: ReadonlySet<number>; ways?: number[]; n?: number }
const CELL = 46, X0 = 500 - (CELL * MAZE_W) / 2, Y0 = 82, COAT = ['#7a5ab0', '#2f8a7c', '#d88a2c'], SKIN = ['#f0c8a0', '#8a5a3c', '#d8a078'], HAIR = ['#d8d4cc', '#1c1a24', '#8a4a2c'];
/** Sekunden je Feld */
export const MAZE_PACE = 0.17;
export const mazeSpot = (at: number): [number, number] => [X0 + CELL * ((at % MAZE_W) + 0.5), Y0 + CELL * (Math.floor(at / MAZE_W) + 0.5)];
/** So weit reicht die Laterne, in Feldern */
export const MAZE_LIGHT = 1.6;
let last = { seed: -1, f: null as MazeField | null };
const fieldOf = (seed: number): MazeField => { if (last.seed !== seed) last = { seed, f: mazeField(seed) }; return last.f!; };
const poly = (c: Ctx, f: string, ...q: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.fill(); };
function topper(c: Ctx, x: number, y: number, k: number, f = '#2a2430'): void { box(c, f, x - 13 * k, y - 3 * k, 26 * k, 4 * k, 1); box(c, f, x - 8 * k, y - 17 * k, 16 * k, 15 * k, 2 * k); box(c, '#c4523c', x - 8 * k, y - 7 * k, 16 * k, 3.4 * k, 0); }
/** Einer der drei Verlaufenen, Füße auf y: Staatsgast mit Zylinder oder Kind aus der Schulklasse */
function guest(c: Ctx, kit: number | undefined, x: number, y: number, k: number, i: number, up: number, t: number, oh = false): void {
  if (kit) { child(c, x, y - 26 * k * 1.3, k * 1.3, i + 1, t, oh ? 'oh' : up > 0.6 ? 'glad' : 'calm'); return; }
  figure(c, x, y, k, { coat: COAT[i % 3], skin: SKIN[i % 3], hair: HAIR[i % 3], up, mood: oh ? 'oh' : 'glad', i: i + 1 }); topper(c, x, y - 90 * k, k);
}
/** Du: roter Mantel, Laterne in der Hand */
function you(c: Ctx, x: number, y: number, k: number, t: number): void { figure(c, x, y, k, { coat: '#e0483c', skin: SKIN[0], hair: '#4a3020', up: 0.42, mood: 'glad', i: 0 }); const lx = x + 24 * k, ly = y - 58 * k + Math.sin(t * 4) * k; glow(c, 'rgba(255,220,130,.8)', lx, ly, 34 * k); c.strokeStyle = '#d8a040'; c.lineWidth = 2 * k; c.beginPath(); c.arc(lx, ly - 13 * k, 6 * k, 3.1, 6.3); c.stroke(); poly(c, '#d8a040', lx - 10 * k, ly - 7 * k, lx, ly - 15 * k, lx + 10 * k, ly - 7 * k); box(c, '#fff0a8', lx - 7 * k, ly - 7 * k, 14 * k, 16 * k, k); oval(c, '#ff9a3c', lx, ly + 2 * k, 3 * k, 5 * k); for (const d of [-7, 7]) line(c, '#d8a040', 2 * k, lx + d * k, ly - 7 * k, lx + d * k, ly + 9 * k); box(c, '#d8a040', lx - 10 * k, ly + 8 * k, 20 * k, 4 * k, k); }
/** Teetisch mit Schirm, Mitte unten auf x, y */
function tea(c: Ctx, x: number, y: number, k: number, t: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); oval(c, 'rgba(30,40,20,.3)', 0, 1, 44, 8); line(c, '#f0e4d0', 5, 0, 0, 0, -104); for (let i = 0; i < 6; i++) poly(c, i % 2 ? '#fff4e0' : '#e0604c', 0, -122, -54 + i * 18, -92, -36 + i * 18, -92); line(c, '#8a5a3a', 6, -24, -30, -28, 0); line(c, '#8a5a3a', 6, 24, -30, 28, 0); oval(c, '#fff4e0', 0, -32, 40, 9); box(c, '#fff4e0', -40, -32, 80, 9, 3);
  oval(c, '#6a9ac8', -6, -44, 14, 11); line(c, '#6a9ac8', 5, 6, -46, 17, -53); oval(c, '#4a7aa8', -6, -55, 6, 3); c.strokeStyle = '#6a9ac8'; c.lineWidth = 3; c.beginPath(); c.arc(-21, -44, 6, 1.4, 4.9); c.stroke(); for (const d of [22, 32]) box(c, '#ffd05c', d - 4, -41, 8, 8, 2); for (let i = 0; i < 2; i++) { const u = (t * 0.5 + i / 2) % 1; c.globalAlpha = 0.6 * (1 - u); oval(c, '#ffffff', 18 + 4 * Math.sin(u * 6), -58 - 18 * u, 3 + 4 * u, 3 + 3 * u); c.globalAlpha = 1; } c.restore();
}
/** Heuwagen mit Kürbissen */
function cart(c: Ctx, x: number, y: number, k: number): void { c.save(); c.translate(x, y); c.scale(k, k); oval(c, 'rgba(40,30,10,.3)', 0, 1, 56, 8); for (const [d, h, r] of [[-26, -46, 15], [2, -48, 18], [28, -45, 13]] as const) { oval(c, '#e8842c', d, h, r, r * 0.84); oval(c, '#f4a04a', d, h, r * 0.45, r * 0.8); line(c, '#4a7a3a', 3.4, d, h - r * 0.8, d + 3, h - r * 1.15); } box(c, '#a8683c', -50, -40, 100, 24, 3); box(c, '#c8824c', -50, -40, 100, 6, 2); line(c, '#a8683c', 6, 50, -24, 72, -30); for (const d of [-28, 28]) { oval(c, '#3a2a24', d, -13, 14); oval(c, '#c8a878', d, -13, 6); } c.restore(); }
const goal = (c: Ctx, kit: number | undefined, x: number, y: number, k: number, t: number): void => (kit ? cart(c, x, y, k) : tea(c, x, y, k, t));
/** Alle Hecken in einem Zug: Schatten, Seite, Oberkante, Blätter */
function hedges(c: Ctx, f: MazeField, kit: number | undefined): void {
  const all = (dy: number, w: number, col: string, dash: number[] = [], off = 0): void => {
    c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash); c.lineDashOffset = off; c.beginPath();
    for (let at = 0; at < f.open.length; at++) { const x = X0 + CELL * (at % MAZE_W), y = Y0 + CELL * Math.floor(at / MAZE_W) + dy; if (!(f.open[at] & 1)) { c.moveTo(x, y); c.lineTo(x + CELL, y); } if (!(f.open[at] & 8)) { c.moveTo(x, y); c.lineTo(x, y + CELL); } }
    c.moveTo(X0 + CELL * MAZE_W, Y0 + dy); c.lineTo(X0 + CELL * MAZE_W, Y0 + CELL * MAZE_H + dy); c.lineTo(X0, Y0 + CELL * MAZE_H + dy); c.stroke();
  };
  all(5, 15, 'rgba(60,40,20,.3)'); if (kit) { all(2, 13, '#8a6a26'); all(-3, 12, '#d8a83c'); all(-3, 12, '#f0cc6a', [3, 7]); all(-4, 5, '#7a9a3c', [3, 11], 5); } else { all(2, 14, '#3f7a42'); all(-3, 13, '#74b862'); all(-5, 7, '#a8dc84', [1, 11]); all(-1, 5, '#569a4c', [1, 14], 7); } c.setLineDash([]);
}
function bubble(c: Ctx, x: number, y: number, a: number): void { const s = say('mze_hey'); c.save(); c.globalAlpha = a; c.font = '700 17px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(s).width + 18; box(c, '#fff8ec', x - w / 2, y - 13, w, 26, 12); poly(c, '#fff8ec', x - 5, y + 11, x + 7, y + 11, x, y + 21); c.fillStyle = '#4a2e3a'; c.fillText(s, x, y + 1); c.restore(); }
function plan(c: Ctx, s: MazeShot, t: number, b: number): void {
  const f = fieldOf(s.seed ?? 3), kit = s.kit, above = s.what === 'above', trail = s.trail ?? [f.home], path = s.path ?? [], full = [...trail, ...path], now = trail.length - 1 + Math.min(path.length, b / MAZE_PACE), run = path.length > 0 && now < full.length - 1;
  const on = (v: number): [number, number] => { const i = Math.max(0, Math.min(full.length - 1, Math.floor(v))), [x0, y0] = mazeSpot(full[i]), [x1, y1] = mazeSpot(full[Math.min(full.length - 1, i + 1)]), u = Math.max(0, v - i); return [x0 + (x1 - x0) * Math.min(1, u), y0 + (y1 - y0) * Math.min(1, u)]; };
  box(c, kit ? '#8a7038' : '#3c6a44', -60, -60, 1120, 760, 0); for (let i = 0; i < 70; i++) oval(c, kit ? 'rgba(240,210,110,.22)' : 'rgba(150,200,120,.2)', ((i * 263) % 1120) - 60, ((i * 97) % 620) - 40, 26, 13); box(c, kit ? '#b48a54' : '#dcc498', X0, Y0, CELL * MAZE_W, CELL * MAZE_H, 0); for (let i = 0; i < 80; i++) oval(c, 'rgba(90,60,30,.16)', X0 + ((i * 131) % (CELL * MAZE_W)), Y0 + ((i * 71) % (CELL * MAZE_H)), 2.4, 1.6);
  const [hx, hy] = mazeSpot(f.home); if (above) glow(c, 'rgba(255,240,170,.8)', hx, hy, 44); hedges(c, f, kit); goal(c, kit, hx, hy + 17, kit ? 0.3 : 0.32, t); (s.home ?? []).forEach((g, i) => guest(c, kit, hx - 14 + i * 14, hy + 19, 0.24, g, 0.7, t));
  const got = s.got ?? [], away = [0, 1, 2].filter((g) => !got.includes(g) && !(s.home ?? []).includes(g)); for (const g of away) { const [x, y] = mazeSpot(f.guests[g]); guest(c, kit, x, y + 17, 0.36, g, 0.55 + 0.4 * Math.sin(t * 6 + g), t, Math.sin(t * 2 + g) > 0); }
  [...got].reverse().forEach((g, j) => { const [x, y] = on(now - (got.length - j) * 0.52); guest(c, kit, x, y + 17 - (run ? 3 * Math.abs(Math.sin(t * 14 + g)) : 0), 0.34, g, 0.25, t); }); const [px, py] = on(now); you(c, px, py + 18 - (run ? 3 * Math.abs(Math.sin(t * 14)) : 0), 0.4, t);
  if (!above) { // Laterne: rund um dich ist es hell, Bekanntes bleibt schwach zu sehen
    const night = kit ? '46,34,40' : '24,38,50', R = CELL * (MAZE_LIGHT + 0.5); for (const [known, a] of [[true, 0.5], [false, 0.95]] as const) {
      const g = c.createRadialGradient(px, py, CELL * 1.05, px, py, CELL * 1.95); g.addColorStop(0, `rgba(${night},0)`); g.addColorStop(1, `rgba(${night},${a})`); c.fillStyle = g; c.beginPath();
      for (let at = 0; at < f.open.length; at++) if (!!s.seen?.has(at) === known) { const x = at % MAZE_W, y = Math.floor(at / MAZE_W), l = X0 + CELL * x - (x ? 0 : 9), o = Y0 + CELL * y - (y ? 0 : 11); c.rect(l, o, X0 + CELL * (x + 1) + (x === MAZE_W - 1 ? 9 : 0) - l, Y0 + CELL * (y + 1) + (y === MAZE_H - 1 ? 14 : 0) - o); }
      c.fill();
    }
    glow(c, 'rgba(255,214,120,.34)', px, py, R); for (const g of away) { const [x, y] = mazeSpot(f.guests[g]), u = (t * 0.42 + g / 3) % 1; if (u < 0.5) bubble(c, Math.max(250, Math.min(750, x)), y - 26, Math.min(1, u * 10, (0.5 - u) * 10)); }
    if (!(s.home ?? []).length || got.length) { c.save(); c.globalAlpha = 0.5 + 0.3 * Math.sin(t * 3); c.strokeStyle = '#ffe07a'; c.lineWidth = 3; c.beginPath(); c.arc(hx, hy, 21, 0, 7); c.stroke(); c.restore(); }
  } else for (const g of away) { const [x, y] = mazeSpot(f.guests[g]); c.strokeStyle = '#ffe07a'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 24 + 2 * Math.sin(t * 5), 0, 7); c.stroke(); }
  for (const w of s.ways ?? []) { const a = (w - 1) * 1.5708, r = 33 + 3 * Math.sin(t * 6); c.save(); c.translate(px + r * Math.cos(a), py + r * Math.sin(a)); c.rotate(a); c.beginPath(); c.moveTo(12, 0); c.lineTo(-7, -11); c.lineTo(-7, 11); c.closePath(); c.strokeStyle = '#5a2e2a'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#ffe04a'; c.fill(); c.restore(); }
}
/** Vor dem Eingang: am Anfang laufen nur Hüte hinter der Hecke hin und her, am Ende sitzen die Geretteten vorn */
function gate(c: Ctx, s: MazeShot, t: number): void {
  const kit = s.kit, end = s.what === 'end', home = s.home ?? []; box(c, kit ? '#e8a860' : '#7a9ac8', -60, -60, 1120, 420, 0); glow(c, 'rgba(255,220,150,.85)', 640, 150, 300); for (const [x, y, k] of [[250, 60, 1], [560, 40, 1.2], [780, 90, 0.9]]) for (const d of [-28, 0, 28]) oval(c, 'rgba(255,248,232,.55)', x + d * k, y - (d ? 0 : 8), 28 * k, 14 * k);
  if (!kit) { box(c, '#d8b890', 330, 66, 340, 190, 0); poly(c, '#8a5a5a', 318, 70, 360, 34, 640, 34, 682, 70); for (let i = 0; i < 8; i++) box(c, '#ffe8a8', 348 + i * 40, 88, 20, 34, 2); for (let i = 0; i < 8; i++) box(c, '#c8a07c', 348 + i * 40, 146, 20, 34, 2); }
  const lost = [0, 1, 2].filter((g) => !home.includes(g)); for (const g of lost) { const x = 500 + (g - 1) * 125 + 58 * Math.sin(t * (0.7 + g * 0.13) + g * 2), y = (kit ? 214 : 206) + 5 * Math.sin(t * 6 + g); guest(c, kit, x, y + 84, 1, g, 0.9 + 0.1 * Math.sin(t * 7 + g), t, true); }
  for (let i = 0; i < 26; i++) { const x = -30 + i * 42; if (kit) { line(c, '#8a9a3c', 8, x, 350, x + 3 * Math.sin(t + i), 214 + (i % 3) * 8); line(c, '#a8b84a', 6, x, 290, x + 20, 262, x + 26, 278); line(c, '#a8b84a', 6, x, 266, x - 18, 242, x - 24, 256); oval(c, '#f0c43a', x + 6, 244 + (i % 3) * 8, 7, 14, 0.2); } else { oval(c, '#3f7a3c', x, 236 + (i % 2) * 5, 30, 20); } } if (kit) box(c, '#8a8a3c', -60, 262, 1120, 100, 0); if (kit) for (let i = 0; i < 54; i++) line(c, i % 2 ? '#a8a84a' : '#6e7432', 5, -40 + i * 21, 360, -36 + i * 21, 262 + (i % 4) * 9); else { box(c, '#3f7a3c', -60, 236, 1120, 126, 0); for (let i = 0; i < 70; i++) oval(c, i % 2 ? '#549448' : '#33683a', -40 + ((i * 97) % 1100), 244 + ((i * 37) % 104), 13, 8); }
  poly(c, kit ? '#5a4a2a' : '#24482e', 474, 362, 474, 274, 500, 256, 526, 274, 526, 362); box(c, kit ? '#c89a5a' : '#8cc068', -60, 356, 1120, 340, 0); poly(c, kit ? '#a87a44' : '#e0cca0', 474, 356, 526, 356, 640, 700, 360, 700);
  if (!end) { box(c, '#8a5e3e', 566, 296, 8, 72, 1); box(c, '#fff0d0', 530, 282, 82, 30, 4); c.fillStyle = '#5a3a2a'; c.font = '700 17px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(say(kit ? 'mze_sign_1' : 'mze_sign'), 571, 298); }
  goal(c, kit, 392, 420, kit ? 1.25 : 1.1, t); if (!end) { you(c, 650, 424, 1.25, t); return; }
  you(c, 640, 424, 1.2, t); home.forEach((g, i) => guest(c, kit, [318, 470, 540][i], 424 - 6 * Math.abs(Math.sin(t * 5 + i)), 1.15, g, 0.9, t)); for (let i = 0; i < 12 * (s.n ?? 1); i++) { const u = (t * 0.33 + i / 19) % 1; box(c, ['#ffb45a', '#ff7a6a', '#8ad0ff', '#ffffff', '#b8f0a0'][i % 5], 205 + ((i * 137) % 590), 40 + 330 * u, 8, 10, 1); }
}
export function drawMaze(c: Ctx, s: MazeShot, t: number, b: number): void { c.save(); c.lineCap = c.lineJoin = 'round'; if (s.what === 'above' || s.what === 'field') plan(c, s, t, b); else gate(c, s, t); c.restore(); }
export function mazeCard(c: WinCtx): string {
  const { s, esc } = c, x = s.maze!, k = x.kit ? '_1' : '';
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'cornmaze' : 'maze', 'play:maze')}<b>${esc(say('mze_t' + k))}</b><p>${esc(say('mze_in' + k))}</p><div class="aims"><button data-a="film" data-v="${MAZE_FILM}">${c.icon('Play')}<span>${esc(say('mze_go' + k))}<small>${esc(say('mze_go_s' + k, { a: MAZE_STAB[3], n: MAZE_GUESTS }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'maze', home: null }))}">${esc(say('mze_no' + k))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
