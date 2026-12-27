// Das Schattentheater im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795, sonst 290 bis 710; am Rechner beginnt der Text bei y 380): warm beleuchtetes
// Tuch, davor vier Dinge auf einem Brett. Der Schatten ist derselbe Umriss, einmal in Schwarz gemalt und aufgehoben.

import { SHADOW_STAB, shadowRound, type ShadowId } from '../sim/shadow';
import { topicHtml } from './art';
import { figure } from './folk';
import { t as say } from './i18n';
import { child } from './quiz';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const SHADOW_FILM = 89; // Platz in FILMS (main.ts)
/** ask: raten; tell: das Tuch geht auf, pick ist die eigene Antwort; n: Ergebnis am Ende */
export interface ShadowShot { what: 'scene' | 'ask' | 'tell' | 'end'; seed: number; round: number; pick?: number; n?: number }
const GOLD = '#e6b93f', WOOD = '#7a4a2a', TIN = '#8f9ab0', SX = 500, SY = 158;
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const arc = (c: Ctx, f: string, w: number, x: number, y: number, r: number, a: number, b: number): void => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); };
/** Dinge um die Mitte, etwa 100 × 100 */
const THING: Record<ShadowId, (c: Ctx) => void> = {
  teapot(c) { arc(c, '#a8443a', 8, 32, 4, 17, -1.7, 1.7); poly(c, '#a8443a', -24, 22, -52, -14, -42, -18, -22, 0); oval(c, '#c05a4a', 0, 8, 34, 28); box(c, '#a8443a', -22, -24, 44, 8, 4); oval(c, GOLD, 0, -30, 6); box(c, '#a8443a', -20, 32, 40, 7, 3); },
  can(c) { arc(c, '#3f7a6a', 7, 20, -6, 26, -2.3, 1.2); poly(c, '#4a8a78', -20, 26, -50, -26, -43, -31, -18, 4); poly(c, '#3f7a6a', -60, -24, -42, -42, -37, -34, -52, -18); poly(c, '#5a9a86', -24, -14, 24, -14, 28, 38, -28, 38); box(c, '#3f7a6a', -27, -18, 54, 8, 3); },
  cup(c) { arc(c, '#3f6a94', 9, 28, 6, 17, -1.6, 1.6); poly(c, '#5a86b0', -32, -20, 32, -20, 24, 32, -24, 32); box(c, '#e8dcc0', -34, -24, 68, 8, 4); box(c, '#e8dcc0', -40, 34, 80, 7, 3); },
  jug(c) { arc(c, '#8a6a3a', 8, 25, -4, 22, -1.6, 1.6); poly(c, '#b08a4a', -20, -34, 18, -34, 14, -14, 30, 12, 22, 40, -22, 40, -30, 12, -15, -14); poly(c, '#b08a4a', -18, -34, -34, -42, -16, -22); box(c, '#d8b060', -29, 6, 58, 7, 2); },
  guitar(c) { box(c, '#5a3420', -5, -50, 10, 60, 2); box(c, '#3a2418', -9, -58, 18, 14, 3); oval(c, '#b8743a', 0, 2, 19, 17); oval(c, '#b8743a', 0, 30, 27, 23); oval(c, '#2a1a14', 0, 14, 8); for (const x of [-2, 2]) line(c, '#e8dcc0', 1, x, -48, x, 36); },
  pan(c) { box(c, '#3a3e4a', -6, -56, 12, 52, 6); oval(c, '#4a5060', 0, 22, 34, 33); oval(c, '#2c303c', 0, 22, 27, 26); oval(c, '#f4efe3', -2, 24, 16, 13); oval(c, '#f0b03a', 0, 22, 6); },
  racket(c) { line(c, WOOD, 9, 0, 54, 0, 14); line(c, '#b8443a', 6, 0, 22, -14, 4); line(c, '#b8443a', 6, 0, 22, 14, 4); c.strokeStyle = '#b8443a'; c.lineWidth = 7; c.beginPath(); c.ellipse(0, -22, 26, 32, 0, 0, 7); c.stroke(); for (let i = -2; i <= 2; i++) { line(c, '#e8dcc0', 1.6, i * 9, -49 + i * i * 2.4, i * 9, 5 - i * i * 2.4); line(c, '#e8dcc0', 1.6, -23 + i * i, -22 + i * 11, 23 - i * i, -22 + i * 11); } },
  spoon(c) { line(c, WOOD, 9, 0, 54, 0, -14); oval(c, '#9a6236', 0, -32, 20, 26); oval(c, '#7a4a2a', 0, -30, 13, 18); },
  pear(c) { oval(c, '#a8b04a', 0, 18, 30, 28); oval(c, '#a8b04a', 0, -14, 17, 24); line(c, WOOD, 5, 0, -36, 5, -50); poly(c, '#4a7a4a', 4, -44, 26, -54, 20, -38); },
  bulb(c) { oval(c, '#f4d67a', 0, -14, 32, 34); poly(c, '#f4d67a', -22, 8, 22, 8, 13, 28, -13, 28); box(c, TIN, -14, 26, 28, 18, 3); oval(c, '#4a5060', 0, 46, 8, 5); line(c, '#c8803a', 2.4, -10, 14, -8, -14, 0, -4, 8, -14, 10, 14); },
  bell(c) { oval(c, '#a87a2a', 0, 38, 9, 9); poly(c, GOLD, -14, -34, 14, -34, 22, 10, 36, 32, -36, 32, -22, 10); oval(c, GOLD, 0, -34, 14, 10); arc(c, '#a87a2a', 6, 0, -48, 7, 0, 7); box(c, '#a87a2a', -30, 18, 60, 5, 2); },
  bottle(c) { box(c, '#3f7a5a', -10, -52, 20, 36, 3); poly(c, '#4a8a66', -10, -22, 10, -22, 23, 0, -23, 0); box(c, '#4a8a66', -23, -2, 46, 48, 6); box(c, '#b8743a', -8, -60, 16, 10, 2); box(c, '#e8dcc0', -20, 10, 40, 22, 2); },
  hat(c) { box(c, '#3e4a6e', -25, -42, 50, 62, 4); box(c, '#a8443a', -25, 4, 50, 11, 0); oval(c, '#3e4a6e', 0, 22, 50, 10); },
  boat(c) { poly(c, '#a8443a', -48, 14, 48, 14, 30, 40, -30, 40); line(c, WOOD, 5, 0, 14, 0, -52); poly(c, '#e8dcc0', 5, -48, 5, 6, 38, 6); poly(c, '#d8b060', -5, -36, -5, 6, -30, 6); },
  crown(c) { poly(c, GOLD, -38, 32, -46, -26, -20, 2, 0, -40, 20, 2, 46, -26, 38, 32); for (const [x, y] of [[-46, -28], [0, -42], [46, -28]] as const) oval(c, '#f4d67a', x, y, 7); for (const x of [-20, 0, 20]) oval(c, x ? '#4a8a78' : '#a8443a', x, 18, 6); },
  basket(c) { arc(c, WOOD, 7, 0, 0, 34, Math.PI, 0); poly(c, '#b8843e', -42, 0, 42, 0, 30, 38, -30, 38); for (let i = 0; i < 3; i++) line(c, '#8a5a2a', 2.4, -37 + i * 4, 10 + i * 10, 37 - i * 4, 10 + i * 10); box(c, '#d8a85a', -45, -5, 90, 9, 4); },
};
const cut = new Map<ShadowId, HTMLCanvasElement>();
function shade(id: ShadowId): HTMLCanvasElement {
  let v = cut.get(id); if (v) return v; v = Object.assign(document.createElement('canvas'), { width: 280, height: 280 }); const c = v.getContext('2d')!; c.scale(2, 2); c.translate(70, 70); c.lineCap = c.lineJoin = 'round'; THING[id](c);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#2a1626'; c.fillRect(0, 0, 280, 280); cut.set(id, v); return v;
}
const cast = (c: Ctx, id: ShadowId, x: number, y: number, k: number, turn = 0, wide = 1, a = 0.92): void => { c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(turn); c.scale(k * wide, k); c.drawImage(shade(id), -70, -70, 140, 140); c.restore(); };
const itemX = (i: number): number => 500 + (i - 1.5) * 112, ITEM = 318;
export const shadowSpot = (i: number): readonly [number, number, number, number] => [itemX(i) - 52, ITEM - 50, 104, 96];
function hall(c: Ctx, t: number): void {
  const g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, '#1c1430'); g.addColorStop(1, '#3a2436'); c.fillStyle = g; c.fillRect(-60, -60, 1120, 820);
  for (let i = 0; i < 6; i++) for (const d of [-1, 1]) box(c, i % 2 ? '#7a2430' : '#5e1a28', 500 + d * (256 + i * 58) - 29, -60, 59, 470, 0); for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#7a2430' : '#8e2e38'; c.beginPath(); c.ellipse(500 + (i - 4.5) * 118, -22, 66, 52, 0, 0, 7); c.fill(); } line(c, GOLD, 3, -60, 402, 1060, 402);
  box(c, '#3a2420', -60, 404, 1120, 360, 0); for (let i = 0; i < 14; i++) line(c, 'rgba(0,0,0,.22)', 2, -60 + i * 90, 406, -160 + i * 106, 760); glow(c, `rgba(255,190,100,${0.2 + 0.03 * Math.sin(t * 7)})`, SX, SY, 330);
}
function cloth(c: Ctx, t: number, w = 236, h = 112): void {
  box(c, '#4a2c1c', SX - w - 12, SY - h - 10, 2 * w + 24, 2 * h + 20, 5); const g = c.createRadialGradient(SX, SY, 10, SX, SY, w * 1.1); g.addColorStop(0, '#fff0c0'); g.addColorStop(0.5, '#f6c878'); g.addColorStop(1, '#c8803e'); c.fillStyle = g; c.fillRect(SX - w, SY - h, 2 * w, 2 * h);
  for (let i = 0; i < 7; i++) line(c, 'rgba(120,60,20,.1)', 5, SX - w + 34 + i * 66 + 3 * Math.sin(t + i), SY - h, SX - w + 30 + i * 66, SY + h);
}
function play(c: Ctx, s: ShadowShot, t: number, b: number): void {
  const q = shadowRound(s.seed, s.round), tell = s.what === 'tell', open = tell ? ease(b, 0.5, 1.3) : 0, sway = 0.03 * Math.sin(t * 1.3); hall(c, t); cloth(c, t); c.save(); c.beginPath(); c.rect(SX - 236, SY - 112, 472, 224); c.clip();
  if (q.kind === 'pile') q.items.filter((_, i) => i !== q.right).forEach((id, i) => cast(c, id, SX + (i - 1) * (30 + 110 * open), SY + (i === 1 ? -10 : 12) * (1 - open), 1.22 - 0.2 * open, (i - 1) * 0.35 * (1 - open) + sway));
  else cast(c, q.items[q.right], SX, SY + 4, 1.5, ((q.turn * Math.PI) / 180) * (1 - open) + sway, q.kind === 'spin' ? 0.12 + 0.36 * Math.abs(Math.sin(t * 0.9)) + (0.88 - 0.36 * Math.abs(Math.sin(t * 0.9))) * open : 1); c.restore();
  box(c, '#a07a68', 262, 280, 476, 84, 0); box(c, '#5a3420', 256, 362, 488, 16, 4); box(c, '#7a4a2a', 250, 356, 500, 9, 3);
  q.items.forEach((id, i) => { const good = i === q.right, mine = i === s.pick, x = itemX(i), up = tell && good ? -10 * Math.abs(Math.sin(b * 4)) : 0; if (tell && good) glow(c, 'rgba(255,220,130,.6)', x, ITEM, 70); c.save(); c.globalAlpha = tell && !good && !mine ? 0.45 : 1; c.translate(x, ITEM + up); c.scale(0.74, 0.74); THING[id](c); c.restore(); if (tell && mine && !good) for (const d of [-1, 1]) line(c, '#e0604a', 5, x - 14, ITEM - 14 * d, x + 14, ITEM + 14 * d); });
}
export function drawShadow(c: Ctx, s: ShadowShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.what === 'ask' || s.what === 'tell') play(c, s, t, b);
  else {
    hall(c, t); c.save(); c.translate(0, 62); cloth(c, t, 178, 88); c.save(); c.beginPath(); c.rect(SX - 178, SY - 88, 356, 176); c.clip();
    if (s.what === 'end') { const n = s.n ?? 1; (['crown', 'boat', 'teapot'] as const).slice(0, n).forEach((id, i) => cast(c, id, SX + (i - (n - 1) / 2) * 108, SY + 24 + 8 * Math.sin(t * 3 + i * 2), 0.9, 0.12 * Math.sin(t * 2.4 + i))); }
    else { const w = 0.35 * Math.sin(t * 2.6); c.fillStyle = '#2a1626'; c.beginPath(); c.ellipse(SX - 14, SY + 34, 46, 30, -0.3, 0, 7); c.fill(); poly(c, '#2a1626', SX - 66, SY + 96, SX - 50, SY + 30, SX + 6, SY + 48, SX + 4, SY + 96); for (const d of [0, 1]) { c.save(); c.translate(SX + 12 + d * 15, SY + 18); c.rotate(0.12 + d * 0.3 + w * 0.3); c.beginPath(); c.ellipse(0, -34, 9, 36, 0, 0, 7); c.fill(); c.restore(); } c.fillStyle = '#ffe0a0'; c.beginPath(); c.arc(SX + 8, SY + 28, 4, 0, 7); c.fill(); } // Hase aus zwei Händen
    c.restore(); c.restore(); const glad = s.what === 'end'; figure(c, 700, 412, 1.12, { coat: '#3a3a5a', skin: '#c89068', hair: '#a8443a', up: glad ? 0.9 : 0.35 });
    for (let i = 0; i < 6; i++) child(c, 322 + i * 62, 446 - 26 * 0.9 + (i % 2) * 14, 0.9, i, t, glad ? 'glad' : i % 3 ? 'calm' : 'oh');
  }
  c.restore();
}
export function shadowCard(c: WinCtx): string {
  const { s, esc } = c, x = s.shadow!, going = x.round > 0;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('shadow', 'play:shadow')}<b>${esc(say('shd_t'))}</b><p>${esc(say('shd_in'))}</p><div class="aims"><button data-a="film" data-v="${SHADOW_FILM}">${c.icon('Play')}<span>${esc(say(going ? 'shd_on' : 'shd_go'))}<small>${esc(say('shd_go_s', { a: SHADOW_STAB[3] }))}</small></span></button></div>${going ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'shadow', pick: -1 }))}">${esc(say('shd_no'))}</button>`}<small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
