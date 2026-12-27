// Gänsealarm im Bild (1000 breit, das Handy zeigt beim Fragen etwa 205 bis 795; am Rechner beginnt der Text bei y 380): der Palastgarten am Abend, neun Rosenhecken in drei
// Reihen. Die Uhr läuft über alle Antworten weiter: from sind die Sekunden vor dieser Einstellung, das Bild schreibt die Zeit in clock.v.

import { GEESE_BEDS, GEESE_STAB, geeseShow } from '../sim/geese';
import { topicHtml } from './art';
import { figure } from './folk';
import { t as say } from './i18n';
import { box, ease, glow, line, oval } from './slips';
import type { WinCtx } from './windows';

type Ctx = CanvasRenderingContext2D;
export const GEESE_FILM = 100; // Platz in FILMS (main.ts)
/** gone: verscheuchte Köpfe mit Sekunde; puff: Tipp ins Leere (Hecke und Sekunde); n: Ergebnis am Ende */
export interface GeeseShot { what: 'scene' | 'play' | 'end'; seed: number; from?: number; gone?: readonly (readonly [number, number])[]; puff?: readonly [number, number]; wait?: boolean; clock?: { v: number }; n?: number }
const BX = [300, 500, 700], BY = [188, 274, 364], BK = [0.86, 0.95, 1.05];
export const geeseSpot = (i: number): readonly [number, number, number, number] => { const k = BK[Math.floor(i / 3)]; return [BX[i % 3] - 92, BY[Math.floor(i / 3)] - 100 * k + 14, 184, 86]; };
const curve = (c: Ctx, f: string, w: number, ...p: number[]): void => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); c.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]); c.stroke(); };
function rose(c: Ctx, x: number, y: number, k: number): void { oval(c, '#7e2436', x, y, 7.4 * k, 7 * k); oval(c, '#c8445a', x, y - 0.6 * k, 6.2 * k, 5.8 * k); oval(c, '#e8788a', x - 1.4 * k, y - 1.8 * k, 3 * k, 2.6 * k); }
/** Gans hinter der Hecke: Füße des Halses auf 0, etwa 74 hoch; oh: erschrocken; eat: Rose im Schnabel */
function goose(c: Ctx, t: number, oh: boolean, eat: boolean): void {
  const w = 2.4 * Math.sin(t * 5); curve(c, '#8a8a98', 21, 0, 6, -10, -22, 8 + w, -30, 2 + w, -52); curve(c, '#f0ece4', 17, 0, 6, -10, -22, 8 + w, -30, 2 + w, -52); oval(c, '#8a8a98', 5 + w, -58, 15, 12.5); oval(c, '#f6f2ea', 5 + w, -58, 13.4, 11); c.fillStyle = '#a85a1c'; c.beginPath(); c.moveTo(14 + w, -64); c.lineTo(36 + w, -57 - (oh ? 5 : 0)); c.lineTo(14 + w, -55); c.fill(); c.fillStyle = '#ec9434'; c.beginPath(); c.moveTo(14 + w, -57); c.lineTo(33 + w, -54 + (oh ? 7 : 0)); c.lineTo(13 + w, -50); c.fill();
  oval(c, '#1a1620', 8 + w, -61, oh ? 3 : 2.1, oh ? 3.4 : 2.4); oval(c, '#fff', 8.8 + w, -62, 0.8, 0.8); if (!oh) line(c, '#5a5664', 1.8, 3 + w, -67, 11 + w, -65); if (eat) rose(c, 34 + w, -53, 0.95);
}
function man(c: Ctx, t: number, oh: boolean): void { const w = 1.6 * Math.sin(t * 3); box(c, '#4a6a4e', -17, -26, 34, 40, 9); oval(c, '#d8a078', w, -40, 13, 14); oval(c, '#c89048', w, -48, 25, 6.4); box(c, '#dba85a', -13 + w, -65, 26, 17, 7); box(c, '#a8443a', -13 + w, -54, 26, 4, 1); for (const d of [-5, 5]) oval(c, '#1a1620', d + w, -40, oh ? 2.6 : 1.6, oh ? 3 : 1.8); box(c, '#8a8078', -8 + w, -35, 16, 4.6, 2.3); if (oh) oval(c, '#5a2a2a', w, -28.4, 3.6, 3.4); }
function hedge(c: Ctx, i: number, eaten: number): void { oval(c, 'rgba(12,18,20,.35)', 0, 4, 84, 10); box(c, '#2f5a3c', -80, -38, 160, 42, 17); for (let q = 0; q < 9; q++) oval(c, q % 2 ? '#4a8054' : '#3c6c48', -68 + q * 17, -31 + ((q * 7 + i) % 5), 14, 13); for (let q = 0; q < 8; q++) oval(c, 'rgba(190,222,130,.4)', -62 + q * 17.5, -35 + ((q * 5 + i) % 6), 6, 4.6); for (let q = 0; q < 4 - eaten; q++) rose(c, -52 + ((q * 37 + i * 23) % 108), -26 + ((q * 13 + i * 5) % 17), 1.05); }
function garden(c: Ctx): void {
  box(c, '#5c5684', -60, -60, 1120, 300, 0); glow(c, 'rgba(250,180,120,.75)', 500, 150, 420); c.fillStyle = '#3c3a5c'; box(c, '#3c3a5c', 190, 40, 620, 110, 3); for (const x of [180, 700]) { box(c, '#45426a', x, 14, 120, 140, 3); c.fillStyle = '#6a3f4e'; c.beginPath(); c.moveTo(x - 8, 16); c.lineTo(x + 60, -34); c.lineTo(x + 128, 16); c.fill(); } c.fillStyle = '#6a3f4e'; c.fillRect(296, 30, 408, 14); for (let i = 0; i < 9; i++) { const x = 318 + i * 45; box(c, '#ffce82', x, 62, 17, 34, 8); } for (const x of [200, 250, 720, 770]) box(c, '#ffce82', x, 44, 16, 32, 8); box(c, '#2c2a48', 478, 92, 44, 58, 18);
  box(c, '#6a9660', -60, 142, 1120, 500, 0); for (let i = 0; i < 7; i++) box(c, 'rgba(210,232,150,.13)', -60, 150 + i * 66, 1120, 30, 0); c.fillStyle = '#c4ac90'; c.beginPath(); c.moveTo(482, 142); c.lineTo(518, 142); c.lineTo(640, 640); c.lineTo(360, 640); c.fill(); for (let i = 0; i < 70; i++) { const x = -40 + ((i * 263) % 1080), y = 156 + ((i * 71) % 330); if (Math.abs(x - 500) > 30 + (y - 140) * 0.28) oval(c, ['#f4e4a8', '#d8b0e0', '#f6f2ea'][i % 3], x, y, 2.6, 2.2); } for (const d of [-1, 1]) { c.fillStyle = '#44704a'; for (let i = 0; i < 4; i++) { const x = 500 + d * (330 + i * 62), y = 168 + i * 46, k = 0.8 + i * 0.22; c.beginPath(); c.moveTo(x, y - 116 * k); c.quadraticCurveTo(x + 26 * k, y - 30 * k, x + 17 * k, y); c.lineTo(x - 17 * k, y); c.quadraticCurveTo(x - 26 * k, y - 30 * k, x, y - 116 * k); c.fill(); } }
}
/** Federn oder Blätter, die auseinanderfliegen */
function burst(c: Ctx, x: number, y: number, a: number, col: readonly string[], n: number): void { if (a < 0 || a > 0.9) return; c.globalAlpha = 1 - a / 0.9; for (let i = 0; i < n; i++) { const w = -Math.PI * ((i + 0.5) / n), d = (26 + ((i * 31) % 34)) * ease(a, 0, 0.7); c.save(); c.translate(x + d * Math.cos(w), y + d * Math.sin(w) + 60 * a * a); c.rotate(i + a * 5); oval(c, col[i % col.length], 0, 0, 6.4, 2.6); c.restore(); } c.globalAlpha = 1; }
export function drawGeese(c: Ctx, s: GeeseShot, t: number, b: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; garden(c);
  if (s.what === 'play') {
    const m = geeseShow(s.seed), T = s.wait ? -1 : (s.from ?? 0) + b, gone = s.gone ?? [], hit = (i: number): number => gone.find((g) => g[0] === i)?.[1] ?? -1; if (s.clock && !s.wait) s.clock.v = Math.min(m.end, T);
    for (let bed = 0; bed < GEESE_BEDS; bed++) {
      const x = BX[bed % 3], row = Math.floor(bed / 3), y = BY[row], k = BK[row]; let eaten = 0; c.save(); c.translate(x, y); c.scale(k, k);
      m.list.forEach((p, i) => { if (p.bed !== bed || T < p.at) return; const h = hit(i), a = T - p.at, u = h >= 0 ? 1 : Math.min(ease(a, 0, 0.2), 1 - ease(a, p.up, p.up + 0.3)); if (h < 0 && a > p.up && !p.man) eaten++; if (h >= 0 && T - h > 0.7) return; if (u <= 0) return;
        c.save(); if (h >= 0 && !p.man) { const f = T - h; c.globalAlpha = 1 - ease(f, 0.3, 0.7); c.translate(90 * f * (bed % 2 ? 1 : -1), -8 - 170 * f); c.scale(bed % 2 ? -1.32 : 1.32, 1.32); c.rotate(0.5 * Math.sin(f * 16)); for (const d of [-1, 1]) oval(c, '#e4e0d8', d * 20, -24 + 10 * Math.sin(f * 34), 17, 7); } else { c.beginPath(); c.rect(-120, -170, 240, 152); c.clip(); c.translate(0, -8 + 96 * (1 - u) + (h >= 0 ? -6 * Math.abs(Math.sin((T - h) * 18)) : 0)); c.scale(!p.man && bed % 2 ? -1.32 : 1.32, 1.32); if (p.man) c.translate(0, -9); } if (p.man) man(c, t + i, h >= 0); else goose(c, t + i, h >= 0, h < 0 && a > p.up * 0.82); c.restore(); });
      hedge(c, bed, Math.min(4, eaten)); c.restore(); if (s.puff && s.puff[0] === bed) burst(c, x, y - 34 * k, T - s.puff[1], ['#5c8450', '#40663f'], 7); for (const [i, at] of gone) if (m.list[i].bed === bed) burst(c, x, y - 60 * k, T - at, m.list[i].man ? ['#ffb48a', '#e8685a'] : ['#f6f2ea', '#c8c4d0'], 10);
    }
  } else {
    const end = s.what === 'end', n = s.n ?? 1; for (let bed = 0; bed < GEESE_BEDS; bed++) { const row = Math.floor(bed / 3); if (row === 2) continue; c.save(); c.translate(BX[bed % 3], BY[row] + 8); c.scale(BK[row], BK[row]); if (!end && bed % 2 === 0) { c.save(); c.beginPath(); c.rect(-120, -170, 240, 152); c.clip(); c.translate(0, -8 + 8 * Math.sin(t * 2 + bed)); c.scale(bed % 4 ? -1.3 : 1.3, 1.3); goose(c, t + bed, false, bed === 4); c.restore(); } hedge(c, bed, end ? 3 - n : 1); c.restore(); }
    figure(c, 330, 398, 1.45, { coat: '#4a6a4e', skin: '#d8a078', hair: '#8a8078', up: end ? (n > 1 ? 0.9 : 0.35) : 0.95, mood: end ? (n > 1 ? 'glad' : 'oh') : 'oh', i: 0 });
    if (end) { if (n > 1) { for (let i = 0; i < 7; i++) rose(c, 330 + 40 + (i % 3) * 13, 268 - Math.floor(i / 3) * 12, 1.2); for (let i = 0; i < 4 + n; i++) { const u = (t * 0.12 + i * 0.13) % 1; c.save(); c.globalAlpha = 0.9; c.translate(180 + 680 * u, 92 - 34 * Math.sin(u * 3) + (i % 2) * 14); for (const d of [-1, 1]) line(c, '#f0ece4', 4, 0, 0, d * 15, -8 * Math.sin(t * 9 + i) - 3); oval(c, '#f6f2ea', 0, 1, 9, 4.4); c.restore(); } } else for (let i = 0; i < 3; i++) { c.save(); c.translate(500 + i * 92, 396 + (i % 2) * 6); c.scale(1.25, 1.25); oval(c, '#8a8a98', -8, -10, 25, 17); oval(c, '#f0ece4', -8, -11, 23, 15.4); goose(c, t + i, false, true); c.restore(); } }
  }
  c.restore();
}
export function geeseCard(c: WinCtx): string {
  const { s, esc } = c, x = s.geese!;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('geese', 'play:geese')}<b>${esc(say('gee_t'))}</b><p>${esc(say('gee_in'))}</p><div class="aims"><button data-a="film" data-v="${GEESE_FILM}">${c.icon('Play')}<span>${esc(say('gee_go'))}<small>${esc(say('gee_go_s', { a: GEESE_STAB[3] }))}</small></span></button></div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'geese', got: null, oops: 0 }))}">${esc(say('gee_no'))}</button><small class="hint">${esc(say('mol_until', { date: c.fdate(x.until) }))}</small></div>`;
}
