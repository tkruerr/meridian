// Wo ein gefangener General sitzt. Beim Gegner hinter Gittern: im Bauch eines Schiffs (1), im Burgturm (2) oder in einer Berghütte (3).
// Bei uns im Hauptquartier: im Zelt (1), in der Bibliothek (2) oder im Kartenraum (3). 0 ist jeweils das alte Zimmer. Der Ort hängt am Namen und bleibt.
// 1000 breit; der General sitzt in der Mitte (x 340 bis 660, ab y 96), Gitter oder Tisch kommen später davor.

import { box, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export const JAILS = 3;
export const jailOf = (name: string): number => { let h = 5; for (const x of name) h = (h * 31 + x.charCodeAt(0)) >>> 0; return h % (JAILS + 1); };
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const fill = (c: Ctx, stops: readonly string[], y0: number, y1: number): void => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((q, i) => g.addColorStop(i / (stops.length - 1), q)); c.fillStyle = g; c.fillRect(-60, y0, 1120, y1 - y0); };
const HELD: readonly ((c: Ctx) => void)[] = [
  (c) => { // Schiffsbauch: genietete Platten, zwei Bullaugen, Hängematte
    fill(c, ['#5a7086', '#40566c', '#26384c'], -60, 480); for (let x = 0; x < 6; x++) { line(c, '#2c4054', 5, x * 200, -60, x * 200, 480); for (let y = 0; y < 13; y++) for (const d of [-12, 12]) oval(c, '#8aa0b4', x * 200 + d, 8 + y * 38, 3.4); } line(c, '#2c4054', 5, -60, 250, 1060, 250);
    for (const x of [270, 730]) { oval(c, '#b8925a', x, 150, 64); oval(c, '#7a5a34', x, 150, 53); oval(c, '#a8d4e8', x, 150, 48); for (let i = 0; i < 8; i++) oval(c, '#7a5a34', x + 58 * Math.cos(i * 0.785), 150 + 58 * Math.sin(i * 0.785), 4); }
    for (const y of [30, 52]) { line(c, '#a8644a', 11, -60, y, 1060, y); line(c, 'rgba(255,230,200,.3)', 3, -60, y - 3, 1060, y - 3); } c.strokeStyle = '#d8c49a'; c.lineWidth = 20; c.beginPath(); c.moveTo(40, 270); c.quadraticCurveTo(160, 420, 300, 280); c.stroke(); fill(c, ['#3a2f34', '#1c181e'], 470, 640); for (let i = 0; i < 8; i++) line(c, '#120f14', 3, i * 140, 470, i * 170 - 100, 640);
  },
  (c) => { // Burgturm: runde Mauer, schmales Fenster mit Mond, Kerze
    fill(c, ['#6a6478', '#4a4458', '#2c2838'], -60, 480); for (let y = 0; y < 12; y++) for (let x = 0; x < 13; x++) { const v = (x * 7 + y * 11) % 5; box(c, ['#7a7488', '#6a6478', '#827a8c', '#625c72', '#746c80'][v], x * 88 - 60 + (y % 2) * 44, -30 + y * 43, 83, 38, 7); }
    c.fillStyle = '#2a2436'; c.beginPath(); c.roundRect(684, 40, 92, 170, [46, 46, 4, 4]); c.fill(); c.fillStyle = '#28406e'; c.beginPath(); c.roundRect(696, 52, 68, 152, [34, 34, 2, 2]); c.fill(); oval(c, '#fff0c4', 736, 96, 17); for (const [x, y] of [[710, 130], [748, 142], [718, 170], [712, 84]] as const) oval(c, '#fff', x, y, 2);
    box(c, '#4a3a34', 204, 268, 118, 13, 2); box(c, '#f4ead2', 232, 226, 20, 42, 3); oval(c, '#e6b93f', 242, 268, 24, 6); for (const [x, f] of [[272, '#a83c3a'], [286, '#3f7eb0'], [300, '#5a8a5e']] as const) box(c, f, x, 226, 12, 42, 1);
    line(c, '#26222e', 6, 330, 40, 330, 130); for (let i = 0; i < 5; i++) { c.strokeStyle = '#26222e'; c.lineWidth = 4; c.beginPath(); c.ellipse(330, 44 + i * 19, i % 2 ? 4 : 7, 11, 0, 0, 7); c.stroke(); } fill(c, ['#3a3444', '#1a1720'], 470, 640);
  },
  (c) => { // Berghütte: Baumstämme, Fenster mit Schnee, Skier
    fill(c, ['#9a6a44', '#7a4e32', '#4a2c20'], -60, 480); for (let y = 0; y < 12; y++) { box(c, y % 2 ? '#a87448' : '#98663e', -60, -40 + y * 44, 1120, 41, 18); line(c, 'rgba(255,226,180,.24)', 4, -60, -32 + y * 44, 1060, -32 + y * 44); for (let i = 0; i < 4; i++) oval(c, 'rgba(60,30,16,.5)', (i * 283 + y * 137) % 1000, -20 + y * 44, 12, 6); }
    box(c, '#5a3420', 650, 50, 150, 150, 4); box(c, '#bcd8ec', 662, 62, 126, 126, 0); poly(c, '#8aa4c4', 662, 160, 706, 90, 740, 134, 762, 106, 788, 150, 788, 188, 662, 188); poly(c, '#fff', 690, 116, 706, 90, 722, 111, 712, 118, 704, 110); box(c, '#fff', 662, 172, 126, 16, 6); line(c, '#5a3420', 8, 725, 60, 725, 190); line(c, '#5a3420', 8, 660, 125, 790, 125); box(c, '#fff', 644, 196, 162, 11, 5);
    for (const x of [206, 246]) { box(c, '#d8483e', x - 10, 150, 20, 330, 4); c.strokeStyle = '#d8483e'; c.lineWidth = 18; c.beginPath(); c.moveTo(x, 156); c.quadraticCurveTo(x, 118, x + 20, 102); c.stroke(); box(c, '#fff4dc', x - 10, 196, 20, 14, 0); box(c, '#2a2c30', x - 13, 300, 26, 46, 4); } for (const x of [288, 308]) { line(c, '#e0e0e4', 5, x, 480, x, 214); box(c, '#2a2c30', x - 6, 206, 12, 34, 5); oval(c, '#2a2c30', x, 446, 14, 4); } fill(c, ['#5a3828', '#2a1a14'], 470, 640);
  },
];
const HERE: readonly ((c: Ctx) => void)[] = [
  (c) => { // Zelt: gestreifte Bahnen, offener Eingang mit Abendhimmel, Feldbett
    fill(c, ['#7a7450', '#a89c6c', '#5a5438'], -60, 480); for (let i = -6; i <= 6; i++) poly(c, i % 2 ? '#a89a68' : '#8e8456', 500 + i * 20, -80, 500 + i * 20 + 20, -80, 500 + (i + 1) * 104, 480, 500 + i * 104, 480); line(c, '#5a4028', 14, 500, -60, 500, 480);
    poly(c, '#e8a878', 740, 480, 800, 110, 870, 480); poly(c, '#6a5a78', 748, 430, 780, 400, 830, 410, 862, 440, 870, 480, 740, 480); poly(c, '#d8c890', 740, 480, 800, 110, 760, 480); poly(c, '#d8c890', 870, 480, 800, 110, 890, 480);
    box(c, '#5a7a5e', 40, 372, 270, 30, 8); box(c, '#f4ead2', 44, 350, 70, 28, 10); for (const x of [60, 290]) line(c, '#4a3424', 8, x - 14, 440, x + 14, 400, x - 14, 400, x + 14, 440); box(c, '#f4ead2', 214, 168, 104, 78, 2); line(c, '#c8443a', 4, 228, 226, 252, 196, 276, 212, 304, 182); oval(c, '#3f7eb0', 246, 218, 9, 6); fill(c, ['#6a5a40', '#2c2418'], 468, 640);
  },
  (c) => { // Bibliothek: Regale bis zur Decke, Leiter, Kamin
    fill(c, ['#6a3f2c', '#4a2a20'], -60, 480); const col = ['#a83c3a', '#3f6e8c', '#5a8a5e', '#d8a83f', '#7a4a7a', '#c86a3a', '#e8d8b0']; for (let r = 0; r < 6; r++) { const y = -4 + r * 80; for (let i = 0; i < 40; i++) { const h = 46 + ((i * 17 + r * 23) % 20); box(c, col[(i * 5 + r * 3) % 7], 4 + i * 25, y + 66 - h, 20, h, 2); box(c, 'rgba(255,240,200,.4)', 4 + i * 25, y + 76 - h, 20, 3, 0); } box(c, '#7a4a30', -60, y + 66, 1120, 12, 0); } for (const x of [180, 340, 660, 820]) box(c, '#7a4a30', x - 7, -60, 14, 540, 0);
    line(c, '#c89a5a', 9, 232, 480, 282, -20); line(c, '#c89a5a', 9, 292, 480, 328, -20); for (let i = 0; i < 10; i++) line(c, '#c89a5a', 7, 236 + i * 4.8, 440 - i * 48, 295 + i * 3.5, 440 - i * 48);
    box(c, '#d8c8b0', 672, 236, 196, 244, 3); box(c, '#f0e4d0', 660, 222, 220, 20, 3); c.fillStyle = '#1c1214'; c.beginPath(); c.roundRect(704, 292, 132, 188, [66, 66, 0, 0]); c.fill(); box(c, '#e6b93f', 752, 176, 36, 46, 5); oval(c, '#fff8ec', 770, 196, 12); fill(c, ['#5a2c2c', '#2a1416'], 474, 640);
  },
  (c) => { // Kartenraum: große Wandkarte mit Fähnchen, Telefone, Uhren
    fill(c, ['#4a6a68', '#355250', '#213634'], -60, 480); box(c, '#7a4f30', 176, 44, 648, 300, 5); box(c, '#a8d0dc', 188, 56, 624, 276, 0);
    for (const [x, y, a, b] of [[270, 130, 62, 44], [320, 240, 40, 62], [480, 120, 70, 40], [510, 220, 56, 68], [680, 130, 104, 56], [746, 270, 46, 28]] as const) { oval(c, '#d8c890', x, y, a, b, 0.2); oval(c, '#c4b478', x + a * 0.4, y + b * 0.3, a * 0.5, b * 0.5); } for (let i = 1; i < 6; i++) line(c, 'rgba(40,80,100,.25)', 2, 188 + i * 104, 56, 188 + i * 104, 332);
    for (const [x, y, f] of [[262, 118, '#c8443a'], [300, 220, '#3f6eb0'], [690, 110, '#c8443a'], [730, 150, '#c8443a'], [650, 150, '#3f6eb0'], [748, 262, '#3f6eb0']] as const) { line(c, '#3a2c28', 3, x, y, x, y - 30); poly(c, f, x, y - 30, x + 22, y - 23, x, y - 15); } line(c, '#c8443a', 4, 262, 118, 300, 90, 650, 90, 690, 110);
    for (let i = 0; i < 4; i++) { const x = i % 2 ? 900 : 100, y = i > 1 ? 262 : 130; oval(c, '#2a2c30', x, y, 45); oval(c, '#fff8ec', x, y, 37); for (let k = 0; k < 12; k++) oval(c, '#2a2c30', x + 30 * Math.cos(k * 0.5236), y + 30 * Math.sin(k * 0.5236), 2.4); line(c, '#2a2c30', 5, x, y, x + 18 * Math.cos(i * 2), y + 18 * Math.sin(i * 2)); line(c, '#2a2c30', 4, x, y, x, y - 27); } box(c, '#6a4630', 40, 390, 240, 90, 3); box(c, '#6a4630', 720, 390, 260, 90, 3); for (const [x, f] of [[90, '#c8443a'], [180, '#2c3038'], [790, '#2c3038'], [890, '#3f7e6a']] as const) { poly(c, f, x - 26, 390, x - 18, 362, x + 18, 362, x + 26, 390); box(c, f, x - 30, 348, 60, 14, 7); oval(c, '#f4ead2', x, 376, 8); } fill(c, ['#2c3a38', '#141c1c'], 474, 640);
  },
];
/** Was sich bewegt: Wellen im Bullauge, Kerze, Schnee, Laterne, Kaminfeuer, blinkende Lampen */
export const jailLive = (c: Ctx, own: boolean, n: number, t: number): void => {
  if (own && n === 1) for (const x of [270, 730]) { c.save(); c.beginPath(); c.arc(x, 150, 48, 0, 7); c.clip(); c.fillStyle = '#3f7ea0'; c.beginPath(); c.moveTo(x - 60, 220); for (let i = -60; i <= 60; i += 6) c.lineTo(x + i, 156 + 10 * Math.sin(t * 0.9) + 6 * Math.sin(i * 0.09 + t * 2)); c.lineTo(x + 60, 220); c.fill(); if (x > 500) { const f = x - 60 + ((t * 22) % 130); oval(c, '#f0a03c', f, 180 + 3 * Math.sin(t * 4), 12, 7); poly(c, '#f0a03c', f - 10, 180, f - 21, 172, f - 21, 188); } oval(c, 'rgba(255,255,255,.3)', x - 18, 130, 8, 16, 0.5); c.restore(); }
  if (own && n === 2) { const f = 1 + 0.1 * Math.sin(t * 9) + 0.06 * Math.sin(t * 15); glow(c, 'rgba(255,190,90,.6)', 242, 208, 130 * f); poly(c, '#ffb84a', 235, 226, 242 + Math.sin(t * 6), 226 - 26 * f, 249, 226); }
  if (own && n === 3) { c.save(); c.beginPath(); c.rect(662, 62, 126, 110); c.clip(); for (let i = 0; i < 22; i++) oval(c, '#fff', 662 + ((i * 47 + 8 * Math.sin(t + i)) % 126), 62 + ((i * 31 + t * (22 + i % 9)) % 110), 2.4); c.restore(); }
  if (!own && n === 2) { const f = 1 + 0.12 * Math.sin(t * 8) + 0.08 * Math.sin(t * 13); glow(c, 'rgba(255,150,60,.7)', 770, 370, 150 * f); for (const [x, h, g] of [[740, 54, '#e8683a'], [770, 86, '#ff9a3c'], [800, 60, '#e8683a'], [766, 48, '#ffe28a']] as const) poly(c, g, x - 20, 408, x + 5 * Math.sin(t * 7 + x), 408 - h * f, x + 20, 408); line(c, '#6a4028', 13, 722, 410, 818, 403); }
  if (!own && n === 3) for (let i = 0; i < 8; i++) { const on = Math.sin(t * 2.4 + i * 1.9) > 0.1; oval(c, on ? '#ffd86b' : '#7a6a40', 60 + i * 26 + (i > 3 ? 610 : 0), 424, 6); }
};
export const jailSet = (c: Ctx, own: boolean, n: number): void => (own ? HELD : HERE)[n - 1](c);
