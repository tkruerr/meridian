// Vor der Premiere: was sich im Labor rund um das Tuch abspielt (Zusatz zur Szene in premiere.ts, Boden der Bühne bei y 372).

import { man, poly } from './dusk';
import { drawPet } from './pet';
import { child } from './quiz';
import { box, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
const F = 372;
/** Zu den Sätzen prm_in4 bis prm_in11 */
export const ANTICS: readonly ((c: Ctx, t: number) => void)[] = [
  (c, t) => { // ein Katzenschwanz schaut heraus
    c.strokeStyle = '#d88a3c'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(640, F - 6); c.quadraticCurveTo(712, F - 4, 690 + 12 * Math.sin(t * 3), F - 74); c.stroke(); c.strokeStyle = '#fff4e0'; c.beginPath(); c.moveTo(691 + 11 * Math.sin(t * 3), F - 66); c.lineTo(690 + 12 * Math.sin(t * 3), F - 76); c.stroke(); for (const d of [0, 20]) oval(c, '#d88a3c', 590 + d, F - 3, 10, 7);
  },
  (c, t) => { // zwei Kinder lüpfen das Tuch
    poly(c, '#2a2438', 556, F, 634, F, 618, F - 70); poly(c, '#cfc6e4', 618, F - 74, 556, F, 546, F, 606, F - 76); for (const x of [592, 610]) { oval(c, '#ffe08a', x, F - 24, 6, 7 * (Math.sin(t * 2) > -0.8 ? 1 : 0.12)); oval(c, '#2a2438', x, F - 24, 2, 5 * (Math.sin(t * 2) > -0.8 ? 1 : 0.1)); } child(c, 646, F - 20, 1.2, 3, t, 'oh'); child(c, 692, F - 18, 1.1, 0, t, 'oh'); line(c, '#e8e2f4', 9, 614, F - 74, 636, F - 80);
  },
  (c, t) => { // vorsichtshalber drei Feuerlöscher
    for (let i = 0; i < 3; i++) { const x = 662 + i * 27, y = F + (i % 2) * 10; box(c, '#d8302c', x - 12, y - 60, 24, 60, 8); box(c, '#fff4e0', x - 9, y - 40, 18, 15, 2); box(c, '#2a2430', x - 7, y - 72, 14, 13, 3); line(c, '#2a2430', 5, x + 4, y - 68, x + 15, y - 56, x + 12, y - 34); } man(c, 614, F + 34, 1.35, 1, { hat: '#d8402f', coat: '#e6a03c', up: 0.24 + 0.05 * Math.sin(t * 3), mood: 'oh' });
  },
  (c, t) => { // der riesige Stecker
    c.strokeStyle = '#2a2a38'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(610, F - 8); c.quadraticCurveTo(650, F + 34, 676, F - 40); c.stroke(); man(c, 676, F + 30, 1.4, 0, { up: 0.94 + 0.04 * Math.sin(t * 6), mood: 'oh', coat: '#f0f0f4' }); c.save(); c.translate(676, F - 116 + 3 * Math.sin(t * 6)); box(c, '#3a3a4c', -34, -18, 68, 38, 9); box(c, '#5a5a70', -28, -14, 56, 9, 4); for (const d of [-16, 10]) box(c, '#e6c860', d, -44, 8, 27, 2); c.restore();
  },
  (c, t) => { // die Laborgans in der ersten Reihe
    box(c, '#8a5a34', 612, F + 12, 94, 9, 3); for (const x of [620, 692]) box(c, '#6a4226', x, F + 20, 7, 24, 1); drawPet(c, 'goose', 640, F + 13, 0.85, t, 'sit', true); drawPet(c, 'cat', 686, F + 13, 0.68, t, 'sit', true);
  },
  (c, t) => { // es raucht
    for (let i = 0; i < 9; i++) { const u = (t * 0.3 + i / 9) % 1, s = i % 2 ? 1 : -1; c.globalAlpha = 1 - u; oval(c, ['#b07ae0', '#4cc88a', '#f08ab0'][i % 3], 550 + s * (112 + 26 * u + 8 * Math.sin(u * 8 + i)), F - 14 - 190 * u, 12 + 24 * u, 11 + 21 * u); } c.globalAlpha = 1;
  },
  (c, t) => { // der Assistent mit Ruß im Gesicht
    man(c, 670, F + 32, 1.6, 0, { coat: '#f0f0f4', up: 0.8 + 0.08 * Math.sin(t * 5), hair: '#2a2430' }); for (let i = 0; i < 9; i++) line(c, '#2a2430', 6, 670 + (i - 4) * 5, F - 104, 670 + (i - 4) * 11, F - 134 - 9 * Math.cos((i - 4) * 0.4)); for (const [x, y] of [[656, -76], [684, -72], [668, -40], [684, -26], [660, -14]] as const) oval(c, 'rgba(50,42,56,.6)', x, F + y, 6, 4.5); for (let i = 0; i < 2; i++) { const u = (t * 0.5 + i / 2) % 1; c.globalAlpha = 0.6 * (1 - u); oval(c, '#8a8494', 670 + 8 * Math.sin(u * 6 + i), F - 142 - 50 * u, 8 + 12 * u, 7 + 10 * u); } c.globalAlpha = 1;
  },
  (c, t) => { // Tage ohne Knall: 3
    const sw = 0.03 * Math.sin(t * 2); c.save(); c.translate(664, F + 8); c.rotate(sw); for (const d of [-26, 26]) line(c, '#8a5e3e', 7, d, 0, d * 0.7, -140); box(c, '#fff8e8', -44, -156, 88, 104, 6); box(c, '#d8302c', -44, -156, 88, 34, 6); for (let i = 0; i < 8; i++) { const a = i * 0.785; line(c, '#ffe08a', 5, 0, -139, 14 * Math.cos(a), -139 + 12 * Math.sin(a)); } c.fillStyle = '#17202e'; c.font = '800 62px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('3', 0, -85); c.restore();
  },
];
