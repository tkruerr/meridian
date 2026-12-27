// Eisstockschießen: zugefrorener See von oben (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710).

import { CURL_N, CURL_STAB, type CurlStone } from '../sim/curl';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
type Land = { tag: string; color: readonly number[] };
export const CURL_FILM = 58; // Platz in FILMS (main.ts)
/** frames: Stände der Runde bis jetzt, drop: so viele der letzten Würfe laufen gerade; aim: letztes Ziel des Spielers und nach welchem Wurf; count: diese Stöcke zählen; n: Ergebnis */
export interface CurlShot { what: 'lake' | 'rink' | 'end'; frames?: readonly (readonly CurlStone[])[]; drop?: number; aim?: { cell: number; at: number }; count?: readonly number[]; sum?: readonly [number, number]; ask?: boolean; own: Land; foe: Land; face: { name: string; trait: string; level: number }; n?: number }
interface Tools { flag: (l: Land, x: number, y: number, w: number, h: number) => void; bust: (x: number, y: number, k: number, mood: number) => void }
const CW = 106, CH = 62, X0 = 500 - 2.5 * CW, X1 = 500 - 2.5 * 80, Y0 = 106, COL = ['#d9382f', '#2f6fd0'], RIM = ['#8f1f1a', '#1a438a'];
/** Dauer eines Wurfs in Sekunden */
export const CURL_SLIDE = 1.35;
export const curlSpot = (i: number): [number, number, number, number] => [X0 + (i % CURL_N) * CW + 4, Y0 + Math.floor(i / CURL_N) * CH + 4, CW - 8, CH - 8];
function stock(c: Ctx, who: number, x: number, y: number, r: number, a = 1): void {
  c.save(); c.globalAlpha = a; oval(c, 'rgba(20,50,80,.28)', x + 4, y + 6, r * 1.05, r * 0.85); oval(c, '#3a2a20', x, y, r, r * 0.84); oval(c, RIM[who], x, y - 3, r * 0.94, r * 0.78); oval(c, COL[who], x, y - 5, r * 0.82, r * 0.66); oval(c, 'rgba(255,255,255,.25)', x - r * 0.3, y - 5 - r * 0.28, r * 0.3, r * 0.14, -0.4);
  line(c, '#6b4526', r * 0.24, x, y - 6, x + r * 0.16, y - 6 - r * 0.85); line(c, '#e8b868', r * 0.13, x, y - 6, x + r * 0.16, y - 6 - r * 0.85); oval(c, '#f2d29a', x + r * 0.16, y - 6 - r * 0.88, r * 0.19, r * 0.13); c.restore();
}
function pine(c: Ctx, x: number, y: number, k: number): void { box(c, '#5a3a24', x - 4 * k, y - 8 * k, 8 * k, 12 * k, 1); for (let i = 0; i < 3; i++) { const w = (34 - i * 8) * k, u = y - (6 + i * 19) * k; for (const [col, d] of [['#2c5a4c', 0], ['#f4f9fc', 1]] as const) { c.fillStyle = col; c.beginPath(); c.moveTo(x - w * (1 - d * 0.45), u - d * 13 * k); c.lineTo(x, u - 31 * k); c.lineTo(x + w * (1 - d * 0.45), u - d * 13 * k); c.quadraticCurveTo(x, u - d * 5 * k - 4 * k, x - w * (1 - d * 0.45), u - d * 13 * k); c.fill(); } } }
function snow(c: Ctx, t: number, n: number): void { for (let i = 0; i < n; i++) { const q = (t * (0.05 + (i % 5) * 0.012) + i * 0.137) % 1; oval(c, 'rgba(255,255,255,.75)', ((i * 173) % 1000) + 18 * Math.sin(t + i), -20 + 720 * q, 1.6 + (i % 3)); } }
function rink(c: Ctx, s: CurlShot, x0: number, w: number, t: number, b: number): void {
  c.fillStyle = '#e6eff6'; c.fillRect(-60, -60, 1120, 800); for (let i = 0; i < 22; i++) oval(c, 'rgba(150,185,210,.22)', (i * 211) % 1040, (i * 97) % 700, 40 + (i % 4) * 14, 9);
  const W = w * CURL_N, H = CH * CURL_N, mx = x0 + W / 2, my = Y0 + H / 2, pos = (q: { x: number; y: number }): [number, number] => [x0 + (q.x + 0.5) * w, Y0 + (q.y + 0.5) * CH];
  for (const [u, v, k] of [[x0 - 62, 150, 1], [x0 - 104, 250, 1.2], [x0 - 48, 372, 0.9], [x0 + W + 58, 176, 1.1], [x0 + W + 102, 290, 1], [x0 + W + 50, 400, 1.15]] as const) pine(c, u, v, k);
  box(c, '#fff', x0 - 22, Y0 - 20, W + 44, 640, 26); const g = c.createLinearGradient(0, Y0, 0, 640); g.addColorStop(0, '#a9d3ea'); g.addColorStop(1, '#cfe9f6'); c.fillStyle = g; c.beginPath(); c.roundRect(x0 - 10, Y0 - 9, W + 20, 640, 18); c.fill();
  c.save(); c.beginPath(); c.roundRect(x0 - 10, Y0 - 9, W + 20, 640, 18); c.clip(); for (let i = 0; i < 9; i++) line(c, 'rgba(255,255,255,.4)', 2, x0 + ((i * 131) % W), Y0 + ((i * 83) % 400), x0 + ((i * 131) % W) + 60, Y0 + ((i * 83) % 400) - 26);
  for (const [r, col] of [[2.45, 'rgba(47,111,208,.30)'], [1.5, 'rgba(255,255,255,.75)'], [0.62, 'rgba(217,56,47,.42)']] as const) oval(c, col, mx, my, r * w, r * CH); c.restore();
  for (let i = 1; i < CURL_N; i++) { line(c, 'rgba(60,110,150,.18)', 1.5, x0 + i * w, Y0, x0 + i * w, Y0 + H); line(c, 'rgba(60,110,150,.18)', 1.5, x0, Y0 + i * CH, x0 + W, Y0 + i * CH); }
  line(c, '#8f1f1a', 4, mx - 13, my, mx + 13, my); line(c, '#8f1f1a', 4, mx, my - 10, mx, my + 10); line(c, 'rgba(143,31,26,.6)', 4, x0 - 8, Y0 + H + 8, x0 + W + 8, Y0 + H + 8);
  const f = s.frames ?? [[]], drop = s.drop ?? 0, i = Math.min(drop, Math.floor(b / CURL_SLIDE)), k = Math.max(0, f.length - 1 - drop) + i, q = i < drop ? (b % CURL_SLIDE) / CURL_SLIDE : 1, now = f[Math.min(f.length - 1, i < drop ? k + 1 : k)], was = f[k];
  if (s.aim && (i >= drop ? f.length - 1 : k + 1) > s.aim.at) { const [u, v] = pos({ x: s.aim.cell % CURL_N, y: Math.floor(s.aim.cell / CURL_N) }); c.setLineDash([6, 6]); c.strokeStyle = RIM[0]; c.lineWidth = 3; c.beginPath(); c.ellipse(u, v, 27, 21, 0, 0, 7); c.stroke(); c.setLineDash([]); line(c, RIM[0], 3, u - 7, v - 6, u + 7, v + 6); line(c, RIM[0], 3, u + 7, v - 6, u - 7, v + 6); }
  const list = now.map((m, j) => ({ m, j, p: pos(m), a: m.on ? 1 : 0 }));
  if (i < drop) for (const l of list) {
    const old = was[l.j]; if (old) { const z = ease(q, 0.62, 0.95), o = pos(old); l.p = [o[0] + (l.p[0] - o[0]) * z, o[1] + (l.p[1] - o[1]) * z]; l.a = old.on ? (l.m.on ? 1 : 1 - z) : 0; continue; }
    const z = 1 - (1 - Math.min(1, q / 0.8)) ** 2.2, y = 600 + (l.p[1] - 600) * z, side = s.aim && s.aim.at === k ? pos({ x: s.aim.cell % CURL_N, y: 0 })[0] : l.p[0]; l.p = [side + (l.p[0] - side) * ease(z, 0.45, 1), y]; l.a = l.m.on ? 1 : 1 - ease(q, 0.7, 1);
  }
  for (const l of list.sort((a, d) => a.p[1] - d.p[1])) if (l.a > 0) { if (s.count?.includes(l.j) && i >= drop) { const z = 0.5 + 0.5 * Math.sin(t * 6); oval(c, `rgba(255,214,90,${0.45 + 0.4 * z})`, l.p[0], l.p[1], 39 + 3 * z, 33 + 3 * z); } stock(c, l.m.who, l.p[0], l.p[1], 27, l.a); }
}
export function drawCurl(c: Ctx, s: CurlShot, t: number, b: number, k: Tools): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.what === 'rink') {
    rink(c, s, s.ask ? X0 : X1, s.ask ? CW : 80, t, b); snow(c, t, 26);
    const [a, d] = s.sum ?? [0, 0], x = s.ask ? 640 : 580; box(c, 'rgba(14,26,48,.9)', x, 54, 124, 36, 8); k.flag(s.own, x + 7, 61, 32, 21); k.flag(s.foe, x + 85, 61, 32, 21); line(c, COL[0], 3, x + 7, 86, x + 39, 86); line(c, COL[1], 3, x + 85, 86, x + 117, 86); c.fillStyle = '#fff'; c.font = '700 20px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(`${a}:${d}`, x + 62, 73);
  } else {
    const end = s.what === 'end', n = s.n ?? 3, g = c.createLinearGradient(0, -20, 0, 330); g.addColorStop(0, '#5f8fc0'); g.addColorStop(1, '#f3d9c4'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 420); oval(c, '#fff3d6', 764, 120, 34);
    c.fillStyle = '#b9cfe2'; c.beginPath(); c.moveTo(-60, 300); for (let i = 0; i <= 8; i++) c.lineTo(-60 + i * 150, 300 - (i % 2 ? 150 : 60) - ((i * 37) % 40)); c.lineTo(1140, 340); c.lineTo(-60, 340); c.fill(); for (let i = 0; i < 13; i++) pine(c, 20 + i * 82, 318 + (i % 3) * 6, 0.8 + (i % 4) * 0.12);
    c.fillStyle = '#e6eff6'; c.fillRect(-60, 312, 1120, 420); oval(c, '#bfe0f1', 500, 560, 620, 190); oval(c, 'rgba(255,255,255,.35)', 420, 470, 190, 14);
    for (const [l, x] of [[s.own, 318], [s.foe, 602]] as const) { const u = x + (x < 500 ? 0 : 82); line(c, '#6b4526', 5, u, 178, u, 400); k.flag(l, x + (x < 500 ? 3 : -1), 184, 80, 52); }
    k.bust(500 - 42 * 3, 112, 3, end ? (n === 1 ? 0.9 : 0.55) : 0.5); c.save(); c.translate(500, 372); for (const d of [-1, 1]) box(c, '#c0392b', d < 0 ? -128 : 98, 8, 30, 14, 7); c.restore(); box(c, '#e6eff6', 330, 384, 340, 20, 10); // Schneewall vor dem Gast
    stock(c, 0, 400, 428, 44); stock(c, 1, 600, 428, 44); if (end) { box(c, '#8a5636', 462, 404, 76, 10, 3); for (const x of [482, 518]) { box(c, x < 500 ? COL[0] : COL[1], x - 11, 378, 22, 26, 4); oval(c, '#5a3420', x, 379, 10, 3); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, 370); c.quadraticCurveTo(x + 7 * Math.sin(t * 2 + x), 360, x, 350); c.stroke(); } } snow(c, t, 44);
  }
  c.restore();
}
export function curlCard(c: WinCtx): string {
  const { s, esc } = c, x = s.curl!, on = x.rounds.length > 1 || x.rounds[0].length > 1;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('curling', 'play:curl', x.foe)}<b>${esc(t('ei_t'))}</b><p>${esc(t('ei_in', { c: c.name(x.foe) }))}</p><div class="aims"><button data-a="film" data-v="${CURL_FILM}">${c.icon('Play')}<span>${esc(t(on ? 'ei_on' : 'ei_go'))}<small>${esc(t('ei_go_s', { a: CURL_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'curl', aim: -1 }))}">${esc(t('ei_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
