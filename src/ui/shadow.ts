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
export interface ShadowShot { /** 1: Krokodil beim Röntgen */ kit?: number; what: 'scene' | 'ask' | 'tell' | 'end'; seed: number; round: number; pick?: number; n?: number }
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
  key(c) { arc(c, GOLD, 10, 0, -34, 17, 0, 7); box(c, GOLD, -5, -18, 10, 72, 2); box(c, GOLD, 4, 26, 18, 9, 1); box(c, GOLD, 4, 42, 13, 9, 1); box(c, '#a87a2a', -9, -16, 18, 6, 2); },
  hammer(c) { box(c, WOOD, -6, -30, 12, 86, 4); box(c, TIN, -34, -52, 46, 25, 4); poly(c, TIN, 10, -52, 40, -40, 42, -32, 10, -28); box(c, '#6a7488', -38, -55, 11, 31, 3); },
  brush(c) { box(c, '#4a9ac0', -6, -18, 12, 74, 6); box(c, '#4a9ac0', -7, -56, 14, 42, 5); for (let i = 0; i < 6; i++) box(c, i % 2 ? '#f4efe3' : '#8ad0e8', 6, -53 + i * 6.4, 17, 5, 1); },
  fork(c) { box(c, TIN, -5, -6, 10, 62, 5); poly(c, TIN, -19, -24, 19, -24, 6, 2, -6, 2); for (const x of [-16, -5.4, 5.4, 16]) box(c, TIN, x - 3, -57, 6, 36, 3); },
  duck(c) { oval(c, '#f4c83a', -2, 20, 40, 24); poly(c, '#f4c83a', -30, 14, -54, -8, -14, 2); oval(c, '#f4c83a', 20, -18, 21, 20); poly(c, '#e8783a', 36, -24, 58, -14, 36, -8); oval(c, '#2a1a14', 25, -22, 3.4); oval(c, '#d8a42a', -8, 16, 19, 11); },
  whale(c) { oval(c, '#4a7aa8', 10, 14, 42, 28); poly(c, '#4a7aa8', -24, 8, -46, -10, -38, 26); poly(c, '#4a7aa8', -40, 0, -60, -26, -34, -18, -26, -34, -32, 0); oval(c, '#d8e4ee', 18, 30, 30, 11); oval(c, '#1a2230', 36, 8, 3.4); for (const d of [-1, 1]) arc(c, '#8ad0f0', 5, 14 + d * 9, -20, 9, d > 0 ? Math.PI : -1.8, d > 0 ? 5 : 0); line(c, '#8ad0f0', 5, 14, -12, 14, -22); },
  snail(c) { poly(c, '#d8b080', -52, 40, -38, 26, 30, 26, 34, -10, 48, -10, 50, 40); oval(c, '#d8b080', 42, -10, 11, 11); for (const d of [-6, 6]) { line(c, '#d8b080', 4, 42 + d, -16, 42 + d * 2, -36); oval(c, '#d8b080', 42 + d * 2, -38, 4.4); } oval(c, '#a8623a', -8, 2, 33, 33); arc(c, '#e0a068', 5, -8, 2, 20, 0.4, 5.4); arc(c, '#e0a068', 5, -6, 4, 9, 2, 7.4); },
  hen(c) { oval(c, '#f0e8dc', -4, 14, 36, 26); poly(c, '#f0e8dc', -30, 14, -52, -28, -34, -20, -26, -34, -8, 0); poly(c, '#f0e8dc', 6, 6, 12, -34, 36, -34, 34, 16); oval(c, '#f0e8dc', 24, -32, 14, 14); for (const [x, y] of [[14, -48], [24, -52], [33, -47]] as const) oval(c, '#c8403a', x, y, 6); poly(c, '#e8a03a', 36, -36, 52, -29, 36, -25); oval(c, '#c8403a', 35, -18, 4.4, 7); oval(c, '#2a1a14', 27, -34, 2.8); for (const x of [-10, 6]) { line(c, '#e8a03a', 4, x, 38, x, 54); line(c, '#e8a03a', 4, x - 6, 54, x + 9, 54); } },
  car(c) { box(c, '#c8503c', -54, -2, 108, 30, 10); poly(c, '#c8503c', -36, 2, -22, -30, 18, -30, 36, 2); poly(c, '#cfe6f0', -26, -2, -16, -23, -3, -23, -3, -2); poly(c, '#cfe6f0', 3, -2, 3, -23, 15, -23, 26, -2); for (const x of [-30, 30]) { oval(c, '#2a2c38', x, 28, 14); oval(c, TIN, x, 28, 6); } },
  bus(c) { box(c, '#e0a83a', -56, -40, 112, 68, 9); for (let i = 0; i < 4; i++) box(c, '#cfe6f0', -48 + i * 25, -31, 19, 22, 2); box(c, '#a87a1e', -56, 2, 112, 5, 0); for (const x of [-34, 32]) { oval(c, '#2a2c38', x, 30, 13); oval(c, TIN, x, 30, 5); } },
  loco(c) { box(c, '#3f7a5a', -52, -2, 76, 30, 5); box(c, '#a8443a', 14, -44, 38, 72, 3); box(c, '#cfe6f0', 22, -34, 22, 20, 2); box(c, '#5a3420', 8, -52, 50, 10, 3); box(c, '#2a2c38', -40, -34, 13, 34, 2); box(c, '#2a2c38', -46, -44, 25, 12, 3); oval(c, GOLD, -8, -4, 9, 9); poly(c, '#2a2c38', -52, 14, -64, 36, -46, 36); for (const x of [-32, -4, 34]) { oval(c, '#2a2c38', x, 32, 12); oval(c, GOLD, x, 32, 4.6); } },
  skate(c) { poly(c, '#5a86c0', -40, -46, -6, -46, -2, -14, 30, -4, 44, 10, 44, 20, -42, 20); box(c, '#e8dcc0', -44, -50, 42, 10, 3); for (let i = 0; i < 3; i++) line(c, '#e8dcc0', 3.4, -8 + i * 9, -20 + i * 7, -18 + i * 9, -12 + i * 7); box(c, '#3a3e4a', -44, 18, 92, 8, 2); for (const x of [-30, 32]) { oval(c, '#c8503c', x, 36, 13); oval(c, '#e8dcc0', x, 36, 5); } },
  cactus(c) { box(c, '#4f9a5a', -12, -52, 24, 78, 12); for (const [d, y] of [[-1, -8], [1, -22]] as const) { line(c, '#4f9a5a', 14, 0, y + 14, d * 31, y + 14); line(c, '#4f9a5a', 14, d * 31, y + 14, d * 31, y - 12); } for (let i = 0; i < 5; i++) line(c, '#d8e8b0', 2, -3, -42 + i * 13, 3, -38 + i * 13); poly(c, '#b8643a', -26, 24, 26, 24, 19, 54, -19, 54); },
  glove(c) { box(c, '#b8443a', -20, 24, 40, 30, 4); box(c, '#c85a4a', -24, -14, 46, 44, 12); [-18, -5, 8].forEach((x, i) => box(c, '#c85a4a', x - 6, [-46, -54, -46][i], 12, 46, 6)); line(c, '#c85a4a', 14, 18, 14, 38, -10); box(c, '#e8dcc0', -21, 32, 42, 6, 1); },
  lights(c) { for (const d of [-1, 1]) { line(c, GOLD, 7, 0, 18, d * 32, 10); line(c, GOLD, 7, d * 32, 10, d * 32, -8); } line(c, GOLD, 8, 0, -10, 0, 46); poly(c, GOLD, -26, 54, 26, 54, 12, 42, -12, 42); for (const [x, y] of [[-32, -8], [0, -14], [32, -8]] as const) { box(c, GOLD, x - 9, y - 3, 18, 6, 2); box(c, '#f4efe3', x - 5, y - 28, 10, 26, 1); oval(c, '#f4a83a', x, y - 36, 4.4, 9); } },
  tulip(c) { line(c, '#4a8a4a', 7, 0, -10, 0, 56); poly(c, '#4a8a4a', 0, 52, -34, 4, -30, 34); poly(c, '#4a8a4a', 0, 52, 34, 10, 28, 38); poly(c, '#d8506a', -24, -50, -11, -34, 0, -56, 11, -34, 24, -50, 24, -16, 0, 2, -24, -16); oval(c, '#d8506a', 0, -16, 24, 18); },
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
/** 1: Beim Tierarzt. Krokodil, das alles verschluckt hat; Röntgenschirm vor dem Bauch */
const lit = new Map<ShadowId, HTMLCanvasElement>();
function ray(id: ShadowId): HTMLCanvasElement { let v = lit.get(id); if (v) return v; v = Object.assign(document.createElement('canvas'), { width: 280, height: 280 }); const c = v.getContext('2d')!; c.drawImage(shade(id), 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#d4f6ff'; c.fillRect(0, 0, 280, 280); lit.set(id, v); return v; }
const beam = (c: Ctx, id: ShadowId, x: number, y: number, k: number, turn = 0, wide = 1): void => { c.save(); c.globalAlpha *= 0.94; c.translate(x, y); c.rotate(turn); c.scale(k * wide, k); c.drawImage(ray(id), -70, -70, 140, 140); c.restore(); };
/** Krokodil um die Mitte, Kopf links; open: wie weit das Maul offen steht */
function croc(c: Ctx, x: number, y: number, k: number, t: number, open: number, glad: boolean): void {
  const G = '#9be05a', D = '#6cb83e', B = '#f4f0a8', br = 1 + 0.012 * Math.sin(t * 2.2); c.save(); c.translate(x, y); c.scale(k, k); poly(c, G, 150, -44, 236, -14, 306, -46 + 8 * Math.sin(t * 2), 250, 30, 150, 58); for (let i = 0; i < 4; i++) poly(c, D, 176 + i * 26, -34 + i * 8, 190 + i * 26, -54 + i * 7, 202 + i * 26, -26 + i * 6); for (const u of [-112, 118]) { oval(c, D, u, 66, 32, 26); oval(c, G, u - 8, 88, 34, 12); for (const d of [-14, 0, 14]) oval(c, '#fff8e0', u - 18 + d, 94, 5, 4); }
  for (let i = 0; i < 9; i++) poly(c, D, -160 + i * 36, -58 - 16 * Math.sin((i + 1) * 0.32), -143 + i * 36, -84 - 18 * Math.sin((i + 1) * 0.32), -124 + i * 36, -58 - 16 * Math.sin((i + 1) * 0.32)); oval(c, G, 0, 6, 192 * br, 78 * br); oval(c, B, 0, 36, 160 * br, 48 * br); for (let i = -4; i <= 4; i++) line(c, 'rgba(150,150,60,.35)', 3, i * 32, 24, i * 34, 72 - Math.abs(i) * 5);
  c.save(); c.translate(-176, -14); c.save(); c.rotate(-0.3 * open); oval(c, B, -56, 24, 62, 13); for (let i = 0; i < 5; i++) poly(c, '#fff', -108 + i * 20, 17, -100 + i * 20, 5, -92 + i * 20, 17); c.restore(); if (open > 0.1) oval(c, '#d8586a', -40, 14, 40, 5 + 12 * open); c.save(); c.rotate(0.34 * open); oval(c, G, -54, 0, 70, 19); oval(c, G, 0, -8, 40, 32); for (let i = 0; i < 5; i++) poly(c, '#fff', -112 + i * 20, 12, -104 + i * 20, 24, -96 + i * 20, 12); oval(c, D, -112, -12, 9, 7); oval(c, '#33481e', -114, -13, 3); for (const d of [0, 1]) { oval(c, G, -18 + d * 26, -34, 16, 16); oval(c, '#fff', -20 + d * 26, -37, 11, 12); if (glad) arc(c, '#23272f', 3.4, -20 + d * 26, -34, 6, Math.PI, 0); else { oval(c, '#23272f', -23 + d * 26, -35, 5, 7); oval(c, '#fff', -25 + d * 26, -38, 2); } } oval(c, 'rgba(255,110,110,.5)', 6, 2, 11, 7); c.restore(); c.restore(); c.restore();
}
/** Praxis im Zoo */
function clinic(c: Ctx, t: number): void {
  c.fillStyle = '#d8f4ea'; c.beginPath(); c.rect(-60, -60, 1120, 470); c.fill(); for (let y = -10; y < 400; y += 46) line(c, 'rgba(70,150,140,.16)', 2, -60, y, 1060, y); for (let x = -50; x < 1060; x += 46) line(c, 'rgba(70,150,140,.12)', 2, x, -60, x, 404);
  for (const [x, f] of [[96, '#ffd27a'], [904, '#ffb0c0']] as const) { box(c, '#fffaf0', x - 62, 60, 124, 150, 5); box(c, f, x - 52, 70, 104, 92, 3); for (const d of [-20, 20]) { oval(c, '#fff', x + d, 108, 9, 10); oval(c, '#23272f', x + d, 110, 4.4); } arc(c, '#6a3a3a', 4, x, 122, 16, 0.3, 2.84); line(c, '#b8b0a0', 4, x - 40, 180, x + 40, 180); line(c, '#b8b0a0', 4, x - 40, 194, x + 16, 194); }
  c.fillStyle = '#c89a78'; c.beginPath(); c.rect(-60, 404, 1120, 360); c.fill(); box(c, '#8a6a58', -60, 398, 1120, 9, 0); for (let i = 0; i < 12; i++) line(c, 'rgba(90,50,30,.14)', 3, i * 100 - 60, 408, i * 134 - 246, 760); glow(c, `rgba(255,250,210,${0.4 + 0.02 * Math.sin(t * 2)})`, 500, 40, 330);
}
function xray(c: Ctx, s: ShadowShot, t: number, b: number): void {
  const q = shadowRound(s.seed, s.round), tell = s.what === 'tell', open = tell ? ease(b, 0.5, 1.3) : 0, sway = 0.03 * Math.sin(t * 1.3), hit = s.pick === q.right, W = 172, H = 102; clinic(c, t); croc(c, SX, SY + 8, 1, t, tell ? (hit ? 0.5 + 0.4 * Math.sin(b * 7) : 0.15) : 0.12, tell && hit);
  for (const x of [SX - W + 30, SX + W - 30]) line(c, '#8a96a4', 9, x, -60, x, SY - H); box(c, '#eef3f6', SX - W - 13, SY - H - 12, 2 * W + 26, 2 * H + 26, 14); box(c, '#0f2f44', SX - W, SY - H, 2 * W, 2 * H, 8); c.save(); c.beginPath(); c.roundRect(SX - W, SY - H, 2 * W, 2 * H, 8); c.clip(); glow(c, 'rgba(70,190,230,.55)', SX, SY, 190);
  line(c, 'rgba(170,230,255,.4)', 10, SX - W, SY - 74, SX + W, SY - 74); for (let i = -3; i <= 3; i++) for (const d of [-1, 1]) { c.strokeStyle = 'rgba(170,230,255,.2)'; c.lineWidth = 9; c.beginPath(); c.moveTo(SX + i * 46, SY - 74); c.quadraticCurveTo(SX + i * 46 + d * 20, SY, SX + i * 46 + d * 5, SY + 92); c.stroke(); }
  if (q.kind === 'pile') q.items.filter((_, i) => i !== q.right).forEach((id, i) => beam(c, id, SX + (i - 1) * (30 + 84 * open), SY + (i === 1 ? -10 : 12) * (1 - open), 1.16 - 0.24 * open, (i - 1) * 0.35 * (1 - open) + sway));
  else beam(c, q.items[q.right], SX, SY + 4, 1.42, ((q.turn * Math.PI) / 180) * (1 - open) + sway, q.kind === 'spin' ? 0.12 + 0.36 * Math.abs(Math.sin(t * 0.9)) + (0.88 - 0.36 * Math.abs(Math.sin(t * 0.9))) * open : 1);
  const y = SY - H + ((t * 60) % (2 * H)); box(c, 'rgba(150,255,230,.28)', SX - W, y, 2 * W, 4, 0); c.restore(); for (let i = 0; i < 3; i++) oval(c, i === Math.floor(t * 2) % 3 ? '#ff6a4a' : '#a8b4be', SX + W - 14 - i * 14, SY + H + 7, 4);
  box(c, '#eef3f6', 256, 282, 488, 84, 8); box(c, '#a8b8c4', 250, 358, 500, 13, 5); for (const x of [276, 724]) { line(c, '#a8b8c4', 8, x, 370, x, 412); oval(c, '#4a5562', x, 418, 9); }
  q.items.forEach((id, i) => { const good = i === q.right, mine = i === s.pick, x = itemX(i), up = tell && good ? -10 * Math.abs(Math.sin(b * 4)) : 0; if (tell && good) glow(c, 'rgba(255,190,60,.75)', x, ITEM, 62); c.save(); c.globalAlpha = tell && !good && !mine ? 0.45 : 1; c.translate(x, ITEM + up); c.scale(0.74, 0.74); THING[id](c); c.restore(); if (tell && mine && !good) for (const d of [-1, 1]) line(c, '#e0604a', 5, x - 14, ITEM - 14 * d, x + 14, ITEM + 14 * d); });
}
function vet(c: Ctx, s: ShadowShot, t: number): void {
  const end = s.what === 'end', n = s.n ?? 1; clinic(c, t); box(c, '#eef3f6', 316, 334, 372, 22, 6); for (const x of [346, 656]) box(c, '#a8b8c4', x - 7, 354, 14, 54, 2); croc(c, 520, 268, 0.72, t, end ? 0.5 + 0.3 * Math.sin(t * 3) : 0.1 + 0.4 * Math.max(0, Math.sin(t * 2.2)), end); if (!end) for (let i = 0; i < 3; i++) { const q = (t * 0.5 + i / 3) % 1; c.globalAlpha = 1 - q; arc(c, '#4a9ab8', 3, 340 + 10 * Math.sin(t * 2 + i), 222 - 70 * q, 5 + 6 * q, 0, 7); c.globalAlpha = 1; } else if (n > 2) { c.save(); c.translate(398, 196); c.rotate(-0.12); c.scale(0.44, 0.44); THING.crown(c); c.restore(); }
  figure(c, 690, 418, 1.2, { coat: '#ffffff', skin: '#c89068', hair: '#5a3a2a', up: end ? 0.9 : 0.4 }); if (end) (['duck', 'boat', 'teapot', 'bell'] as const).slice(0, n + 1).forEach((id, i) => { c.save(); c.translate(400 + i * 68, 392 - 5 * Math.abs(Math.sin(t * 2 + i))); c.scale(0.5, 0.5); THING[id](c); c.restore(); });
  for (const [x, i] of [[312, 1], [350, 3]] as const) child(c, x, 424, 0.95, i, t + i, end ? 'glad' : i % 3 ? 'oh' : 'ask');
}
export function drawShadow(c: Ctx, s: ShadowShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round';
  if (s.kit) { if (s.what === 'ask' || s.what === 'tell') xray(c, s, t, b); else vet(c, s, t); } else if (s.what === 'ask' || s.what === 'tell') play(c, s, t, b);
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
  const { s, esc } = c, x = s.shadow!, going = x.round > 0, kit = x.kit ? '_1' : '';
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(x.kit ? 'gulp' : 'shadow', 'play:shadow')}<b>${esc(say('shd_t' + kit))}</b><p>${esc(say('shd_in' + kit))}</p><div class="aims"><button data-a="film" data-v="${SHADOW_FILM}">${c.icon('Play')}<span>${esc(say((going ? 'shd_on' : 'shd_go') + kit))}<small>${esc(say('shd_go_s' + kit, { a: SHADOW_STAB[3] }))}</small></span></button></div>${going ? '' : `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'shadow', pick: -1 }))}">${esc(say('shd_no' + kit))}</button>`}<small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
