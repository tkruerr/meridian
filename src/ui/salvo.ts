// Raketenabwehr: Nacht über der Stadt, oben die Bahnen, unten sechs Viertel und der Schutzkeller (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795).

import { SALVO_LANES, SALVO_STAB, salvoPath, salvoX, type SalvoPath } from '../sim/salvo';
import { topicHtml } from './art';
import { t } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import { cityName, type WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const SALVO_FILM = 36; // Platz in FILMS (main.ts)
/** state je Viertel: 0 heil, 1 getroffen; at: Viertel, über dem abgefangen wird */
export interface SalvoShot { what: 'look' | 'fire' | 'end'; seed: number; i: number; more?: number; state: readonly number[]; at?: number; n?: number }
const INK = '#0b1220', GOLD = '#ffd36b', IVORY = '#fdf8ea', RED = '#ff7a5a', TEAL = '#6fe3d2', G = 300, SKIN = ['#f0c9a4', '#8a5a3c', '#d9a274', '#e8b98c'], HAIR = ['#3a2a22', '#15161c', '#b5622c', '#d9d5cc'];
/** Fläche des Viertels i, zum Antippen */
export const salvoSpot = (i: number): [number, number, number, number] => [salvoX(i) - 46, 196, 92, 140];
const at = (p: SalvoPath, q: number): [number, number] => [p.from + (p.to - p.from) * q, G - (G - p.top) * 4 * q * (1 - q)];

const windows = (c: Ctx, lit: string, x: number, y: number, nx: number, ny: number, dx = 14, dy = 15): void => { for (let i = 0; i < nx * ny; i++) box(c, (i * 7 + nx) % 4 ? lit : '#3a4a66', x + (i % nx) * dx, y + Math.floor(i / nx) * dy, 7, 9, 1); };
/** Gebäude des Viertels i, steht auf 0,0, bis 88 breit und 84 hoch */
function house(c: Ctx, i: number, t: number, day: boolean): void {
  const L = day ? '#bfe0f0' : '#ffdf8f';
  if (i === 0) for (const [x, w, h, f, r] of [[-42, 27, 38, '#c9705a', '#7a3a34'], [-13, 27, 50, '#d9a35f', '#8a4a34'], [16, 27, 42, '#6f93b8', '#3f4f74']] as const) { box(c, f, x, -h, w, h, 1); c.fillStyle = r; c.beginPath(); c.moveTo(x - 4, -h); c.lineTo(x + w / 2, -h - 19); c.lineTo(x + w + 4, -h); c.fill(); windows(c, L, x + 4, -h + 7, 2, 1, 12); box(c, '#4a3226', x + w / 2 - 4, -14, 8, 14, 1); }
  else if (i === 1) { box(c, '#dfe7ee', -42, -56, 84, 56, 2); box(c, '#c3ced9', -20, -74, 40, 74, 2); box(c, RED, -4, -70, 8, 22, 1); box(c, RED, -11, -63, 22, 8, 1); windows(c, L, -36, -48, 1, 3); windows(c, L, 29, -48, 1, 3); windows(c, L, -13, -42, 2, 1, 19); box(c, '#5f8fae', -9, -20, 18, 20, 1); }
  else if (i === 2) { box(c, '#e0913f', -42, -42, 84, 42, 1); box(c, '#e0913f', -13, -64, 26, 24, 1); c.fillStyle = '#a8442f'; c.beginPath(); c.moveTo(-18, -62); c.lineTo(0, -82); c.lineTo(18, -62); c.fill(); box(c, '#a8442f', -46, -46, 92, 6, 1); oval(c, IVORY, 0, -52, 8); line(c, INK, 1.8, 0, -57, 0, -52, 4, -50); windows(c, L, -36, -33, 2, 2); windows(c, L, 15, -33, 2, 2); box(c, '#6a3a26', -7, -20, 14, 20, 1); }
  else if (i === 3) { box(c, '#a9a2b8', -36, -44, 72, 44, 1); for (const x of [-30, 30]) { box(c, '#bdb6ca', x - 9, -62, 18, 62, 1); c.fillStyle = '#4f8a78'; c.beginPath(); c.moveTo(x - 12, -61); c.quadraticCurveTo(x - 9, -76, x, -86); c.quadraticCurveTo(x + 9, -76, x + 12, -61); c.fill(); } c.fillStyle = L; c.beginPath(); c.arc(0, -26, 9, 0, 7); c.fill(); line(c, '#6a6480', 1.6, -9, -26, 9, -26); line(c, '#6a6480', 1.6, 0, -35, 0, -17); box(c, '#5a4030', -7, -13, 14, 13, 5); }
  else if (i === 4) { for (const [x, h, k] of [[-26, 66, 0], [22, 56, 1]] as const) { line(c, '#dfe5ec', 5, x, 0, x, -h); for (let a = 0; a < 3; a++) { const w = t * (1.3 + k * 0.3) + a * 2.094; line(c, '#f4f7fa', 4, x, -h, x + 24 * Math.cos(w), -h + 24 * Math.sin(w)); } oval(c, '#aab6c4', x, -h, 4); } box(c, '#54708e', -8, -28, 24, 28, 1); c.fillStyle = GOLD; c.beginPath(); c.moveTo(6, -25); c.lineTo(-3, -13); c.lineTo(3, -13); c.lineTo(1, -4); c.lineTo(11, -16); c.lineTo(5, -16); c.fill(); }
  else { c.fillStyle = '#4a7f96'; c.beginPath(); c.moveTo(-44, 0); c.lineTo(-38, -36); c.quadraticCurveTo(0, -56, 38, -36); c.lineTo(44, 0); c.fill(); c.fillStyle = '#6faac0'; c.beginPath(); c.ellipse(0, -38, 38, 10, 0, 0, 7); c.fill(); c.fillStyle = '#4fa05a'; c.beginPath(); c.ellipse(0, -36, 28, 6, 0, 0, 7); c.fill(); for (let k = -3; k <= 3; k++) line(c, '#33617a', 3, k * 11, -28 + Math.abs(k), k * 12, 0); for (const x of [-36, 36]) { line(c, '#cfd8e2', 3, x, -36, x, -66); box(c, day ? '#cfd8e2' : '#fff3c0', x - 8, -74, 16, 9, 2); } }
}
const smoke = (c: Ctx, x: number, y: number, t: number): void => { for (let k = 0; k < 6; k++) { const q = (t * 0.22 + k / 6) % 1; c.globalAlpha = 0.6 * (1 - q); oval(c, '#77808f', x + 14 * Math.sin(k * 2 + q * 3), y - 96 * q, 7 + 15 * q); } c.globalAlpha = 1; };
function burst(c: Ctx, x: number, y: number, q: number, f: string): void {
  if (q <= 0 || q >= 1) return; glow(c, `rgba(255,230,150,${0.8 * (1 - q)})`, x, y, 110); c.globalAlpha = 1 - q;
  for (let k = 0; k < 16; k++) { const a = k * 0.393, r = 74 * ease(q, 0, 0.7) * (k % 2 ? 1 : 0.7); line(c, k % 3 ? f : '#fff', 3.4, x + r * 0.55 * Math.cos(a), y + r * 0.55 * Math.sin(a), x + r * Math.cos(a), y + r * Math.sin(a) + 10 * q * q); } c.globalAlpha = 1;
}
function rocket(c: Ctx, p: SalvoPath, q: number, t: number): void {
  const [x, y] = at(p, q), [x2, y2] = at(p, q + 0.01); c.save(); c.translate(x, y); c.rotate(Math.atan2(y2 - y, x2 - x)); glow(c, 'rgba(255,150,70,.8)', -16, 0, 26);
  c.fillStyle = '#ffb45a'; c.beginPath(); c.moveTo(-10, -4); c.lineTo(-25 - 5 * Math.sin(t * 40), 0); c.lineTo(-10, 4); c.fill(); box(c, '#dfe3ea', -11, -5, 20, 10, 3); c.fillStyle = RED; c.beginPath(); c.moveTo(8, -5); c.lineTo(19, 0); c.lineTo(8, 5); c.fill(); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(-11, 4 * d); c.lineTo(-16, 10 * d); c.lineTo(-4, 5 * d); c.fill(); } c.restore();
}
function folk(c: Ctx, x: number, y: number, k: number, i: number, up = 0): void {
  c.save(); c.translate(x, y); c.scale(k, k); const S = SKIN[i % 4], C = ['#5aa7e0', '#e0a03a', '#8d5aa8', '#4fa078', '#d9604a'][i % 5];
  if (up) for (const d of [-1, 1]) line(c, S, 7, 13 * d, 34, 24 * d, 34 - 38 * up); box(c, C, -17, 18, 34, 66, 10); oval(c, S, 0, 0, 14, 16); c.fillStyle = HAIR[(i * 3) % 4]; c.beginPath(); c.ellipse(0, -4, 15, 13, 0, Math.PI, 0); c.fill(); for (const e of [-5, 5]) oval(c, INK, e, 1, 2); c.strokeStyle = '#7a2a26'; c.lineWidth = 2; c.beginPath(); c.arc(0, 5, 4.6, 0.3, 2.8); c.stroke(); c.restore();
}
function city(c: Ctx, s: SalvoShot, t: number, day: boolean): void {
  const g = c.createLinearGradient(0, -40, 0, G); if (day) { g.addColorStop(0, '#6f86c0'); g.addColorStop(0.6, '#f0a884'); g.addColorStop(1, '#ffe2a8'); } else { g.addColorStop(0, '#0a1230'); g.addColorStop(1, '#2f3f74'); } c.fillStyle = g; c.fillRect(-60, -60, 1120, 420);
  if (day) { glow(c, 'rgba(255,240,180,.9)', 500, 250, 260); oval(c, '#fff3c4', 500, 236, 44); } else { for (let i = 0; i < 46; i++) { c.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(t + i)); oval(c, '#dfe8ff', (i * 173) % 1000, (i * 71) % 230, 1.4); } c.globalAlpha = 1; for (const [x, a] of [[120, 0.5], [880, -0.5]] as const) { const w = -Math.PI / 2 + a * 0.6 + 0.35 * Math.sin(t * 0.7 + a); c.fillStyle = 'rgba(200,220,255,.09)'; c.beginPath(); c.moveTo(x, G); c.lineTo(x + 520 * Math.cos(w - 0.07), G + 520 * Math.sin(w - 0.07)); c.lineTo(x + 520 * Math.cos(w + 0.07), G + 520 * Math.sin(w + 0.07)); c.fill(); } }
  for (let i = 0; i < 26; i++) { const h = 40 + ((i * 53) % 64); box(c, day ? '#a8809a' : '#1c284e', -40 + i * 42, G - h, 38, h + 6, 1); }
  box(c, day ? '#8a7460' : '#2a3550', -60, G + 10, 1120, 28, 0); box(c, day ? '#c0aa8a' : '#3f4d70', -60, G + 8, 1120, 4, 0);
  for (let i = 0; i < SALVO_LANES; i++) { c.save(); c.translate(salvoX(i), G + 9); if (s.state[i]) { c.globalAlpha = 0.55; } c.scale(0.93, 0.93); house(c, i, t, day); c.globalAlpha = 1; c.restore(); if (s.state[i]) { box(c, '#4a4f5c', salvoX(i) - 40, G - 2, 80, 12, 5); for (const d of [-26, 0, 24]) oval(c, '#5f6573', salvoX(i) + d, G, 12, 8); smoke(c, salvoX(i), G - 20, t); } }
}
function cellar(c: Ctx, t: number, shake: number): void {
  box(c, '#241e2a', -60, G + 38, 1120, 420, 0); box(c, '#4a3b3a', 130, G + 62, 740, 300, 26); box(c, '#5d4a42', 130, G + 62, 740, 230, 26); for (let i = 0; i < 40; i++) box(c, 'rgba(0,0,0,.09)', 146 + (i % 10) * 72 + (Math.floor(i / 10) % 2) * 34, G + 78 + Math.floor(i / 10) * 44, 60, 34, 3);
  for (const x of [320, 500, 680]) { const a = 0.12 * Math.sin(t * 2 + x) * (1 + 3 * shake); c.save(); c.translate(x, G + 62); c.rotate(a); line(c, INK, 2, 0, 0, 0, 26); glow(c, 'rgba(255,214,120,.55)', 0, 36, 120); oval(c, '#ffe9a8', 0, 34, 8, 10); c.restore(); }
  box(c, '#8a5f3a', 200, G + 214, 600, 12, 3); for (let i = 0; i < 8; i++) folk(c, 236 + i * 76, G + 146 + (i % 2) * 5 + shake * 3 * Math.sin(t * 30 + i), 0.9, i); box(c, '#b5794a', 420, G + 178, 20, 22, 8); oval(c, '#b5794a', 430, G + 172, 10); for (const d of [-7, 7]) oval(c, '#b5794a', 430 + d, G + 163, 4); for (const d of [-3, 3]) oval(c, INK, 430 + d, G + 171, 1.5);
}
export function drawSalvo(c: Ctx, s: SalvoShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.what !== 'end') {
    const p = salvoPath(s.seed, s.i), see = p.see + (s.more ?? 0), fire = s.what === 'fire', hit = fire && s.at === p.lane, boom = 1.35, q = fire ? see + (0.9 - see) * Math.min(1, b / boom) + (hit ? 0 : 0.1 * ease(b, boom, boom + 0.3)) : see * ease(b, 0, 1.5), down = fire && !hit && b > boom + 0.3;
    city(c, { ...s, state: down ? s.state.map((v, i) => (i === p.lane ? 1 : v)) : s.state }, t, false); cellar(c, t, down ? Math.max(0, 1 - (b - boom - 0.3) * 1.6) : 0);
    oval(c, 'rgba(255,122,90,.35)', p.from, G + 6, 20, 6); for (let k = 0; k < q * 46; k++) { const [x, y] = at(p, k / 46); oval(c, RED, x, y, 2.6); }
    if (!fire) { const [x, y] = at(p, q); c.strokeStyle = 'rgba(255,122,90,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 24 + 5 * Math.sin(t * 5), 0, 7); c.stroke(); for (let i = 0; i < SALVO_LANES; i++) { const X = salvoX(i), k = 2 * Math.sin(t * 4 + i); c.strokeStyle = TEAL; c.lineWidth = 3; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(X + d * (33 + k), G + 32); c.lineTo(X + d * (43 + k), G + 32); c.lineTo(X + d * (43 + k), G + 20); c.stroke(); } } }
    if (!(hit && b > boom) && !down) rocket(c, p, Math.max(0.01, q), t);
    if (fire) {
      const x = salvoX(s.at!), y1 = at(p, 0.9)[1], tip = hit ? at(p, 0.9)[0] : x, u = ease(b, 0.35, boom), y = G - (G - y1) * u; line(c, TEAL, 3, x, G, x + (tip - x) * u, y); glow(c, 'rgba(111,227,210,.8)', x + (tip - x) * u, y, 22); if (b < boom) oval(c, '#fff', x + (tip - x) * u, y, 5);
      burst(c, tip, y1, (b - boom) / 1.5, hit ? GOLD : TEAL); if (down) burst(c, p.to, G - 16, (b - boom - 0.3) / 1.1, RED);
    }
  } else {
    const n = s.n ?? 0; city(c, s, t, true); box(c, '#a8937a', -60, G + 38, 1120, 420, 0); for (let i = 0; i < 14; i++) box(c, '#c9b698', -40 + i * 82, G + 118, 46, 7, 2);
    if (n < 3) { const x = 860 - 330 * ease(b, 0, 2); box(c, '#d93f33', x, G + 50, 130, 44, 6); box(c, '#cfeaf6', x + 8, G + 56, 24, 18, 3); box(c, IVORY, x + 4, G + 78, 122, 5, 0); line(c, '#e6ebf0', 6, x + 122, G + 48, x + 40, G + 26); for (const d of [28, 102]) { oval(c, INK, x + d, G + 95, 12); oval(c, '#c9d0d8', x + d, G + 95, 5); } oval(c, Math.sin(t * 12) > 0 ? '#5fb0ff' : '#dcefff', x + 20, G + 47, 6, 4); }
    for (let i = 0; i < 17; i++) folk(c, 28 + i * 59, G + 140 + (i % 3) * 30 - (n > 1 ? 9 * Math.abs(Math.sin(t * 4 + i * 1.7)) : 0), 1.05, i, n > 1 ? 1 : 0);
    for (let i = 0; i < 3 * n; i++) { const q = (t * 0.12 + i * 0.13) % 1, x = 120 + ((i * 223) % 760) + 120 * q, y = 190 - 150 * q, f = 6 * Math.sin(t * 14 + i); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 13, y - f); c.quadraticCurveTo(x - 5, y - 6, x, y); c.quadraticCurveTo(x + 5, y - 6, x + 13, y - f); c.stroke(); }
  }
  c.restore();
}
export function salvoCard(c: WinCtx): string {
  const { s, esc } = c, x = s.salvo!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('arms')}<b>${esc(t('slv_t'))}</b><p>${esc(t('slv_in', { city: cityName(s, x.city, c.lang), c: c.name(x.by) }))}</p><div class="aims"><button data-a="film" data-v="${SALVO_FILM}">${c.icon('Crosshair')}<span>${esc(t('slv_go'))}<small>${esc(t('slv_go_s', { a: SALVO_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'salvo', at: -1 }))}">${esc(t('slv_no'))}</button><small class="hint">${esc(t('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
