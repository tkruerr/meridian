// Wo der Redner spricht: Neben dem Platz vor dem Parlament gibt es den Hafenplatz (1), den Markt in der Altstadt (2), den Platz am Fuß der Berge (3)
// und den Platz vor dem alten Stadttor (4). Eine Rede bleibt immer an einem Ort. SET wird zwischengespeichert, LIVE bewegt sich.
// 1000 breit; das Pult steht bei 500/340, die Menge beginnt bei y 400, die Fahnenmasten stehen bei x 150, 290, 610 und 750.

import { box, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export const SPEECH_SITES = 4;
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const fill = (c: Ctx, stops: readonly string[], y0: number, y1: number): void => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((q, i) => g.addColorStop(i / (stops.length - 1), q)); c.fillStyle = g; c.fillRect(-60, y0, 1120, y1 - y0); };
const arch = (c: Ctx, f: string, x: number, y: number, w: number, h: number): void => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, [w / 2, w / 2, 0, 0]); c.fill(); };
const cloud = (c: Ctx, f: string, x: number, y: number, k: number): void => { for (const [a, b, r] of [[0, 0, 30], [-40, 8, 22], [42, 7, 24], [84, 13, 14], [-78, 13, 13]] as const) oval(c, f, x + a * k, y + b * k, r * 1.6 * k, r * 0.42 * k); };
const stars = (c: Ctx, n: number, y: number): void => { for (let i = 0; i < n; i++) oval(c, `rgba(255,244,220,${0.3 + ((i * 7) % 6) / 9})`, (i * 197) % 1000, (i * 71) % y, 1 + (i % 3) * 0.5); };
const ground = (c: Ctx, f: string): void => { box(c, f, -60, 396, 1120, 200, 0); };
const SET: readonly ((c: Ctx) => void)[] = [
  (c) => { // Hafenplatz: Abendsonne über dem Wasser, Segler, Leuchtturm
    fill(c, ['#24406a', '#8a6a86', '#f0a468', '#ffd89a'], -60, 330); for (const [x, y, k] of [[210, 60, 1.2], [720, 92, 1.4], [520, 30, 0.9]] as const) cloud(c, 'rgba(255,206,170,.34)', x, y, k);
    glow(c, 'rgba(255,226,160,.9)', 500, 270, 260); oval(c, '#fff0c4', 500, 270, 74); fill(c, ['#d8905e', '#5a5a80', '#2a3658'], 312, 400); for (let i = 0; i < 18; i++) line(c, 'rgba(255,232,180,.7)', 3, 420 + ((i * 47) % 150), 318 + i * 4.4, 450 + ((i * 47) % 150), 318 + i * 4.4);
    poly(c, '#3a3450', -60, 330, 60, 296, 220, 318, 300, 334, -60, 350); box(c, '#f4e4cc', 96, 176, 0, 0, 0); poly(c, '#f4e4cc', 72, 306, 82, 170, 116, 170, 126, 306); poly(c, '#d8504a', 76, 262, 79, 224, 119, 224, 122, 262); box(c, '#3a3040', 74, 160, 50, 11, 2); box(c, '#ffe9a8', 84, 132, 30, 28, 2); poly(c, '#d8504a', 78, 133, 99, 106, 120, 133);
    for (const [x, k] of [[380, 0.7], [640, 0.9], [850, 1.4]] as const) { c.save(); c.translate(x, 344); c.scale(k, k); line(c, '#4a3a40', 4, 0, 0, 0, -118); poly(c, '#fff0dc', 5, -114, 58, -14, 5, -14); poly(c, '#e8c8b0', -5, -100, -40, -14, -5, -14); poly(c, '#4a2f3a', -52, -8, 66, -8, 44, 14, -36, 14); c.restore(); }
    ground(c, '#15182a'); box(c, '#5a4a54', -60, 392, 1120, 8, 0); for (let i = 0; i < 12; i++) { box(c, '#2a2438', 30 + i * 86, 372, 14, 24, 4); }
  },
  (c) => { // Markt in der Altstadt: Fachwerk, warme Fenster, Kirchturm
    fill(c, ['#141c3e', '#3a3464', '#8a5470'], -60, 400); stars(c, 60, 150); oval(c, '#fff0cc', 830, 66, 34); oval(c, '#1f2448', 844, 58, 30);
    poly(c, '#2c2646', 452, 400, 452, 120, 548, 120, 548, 400); poly(c, '#4a2f4c', 440, 122, 500, -10, 560, 122); oval(c, '#ffe9b4', 500, 160, 26); line(c, '#2c2646', 4, 500, 160, 500, 142); line(c, '#2c2646', 4, 500, 160, 513, 166);
    const wall = ['#d8b48a', '#c88a6a', '#e0c49a', '#b8a088', '#d49a78', '#dcc0a0', '#c89478', '#d8b48a'];
    for (let i = 0; i < 8; i++) {
      const x = -30 + i * 134, h = 176 + ((i * 47) % 50), y = 398 - h, lit = i % 3; if (i === 3 || i === 4) { /* vor dem Turm etwas niedriger */ } const top = i === 3 || i === 4 ? y + 40 : y;
      box(c, wall[i], x, top, 128, 398 - top, 0); poly(c, ['#7a3a38', '#5a3448', '#8a4638'][i % 3], x - 10, top + 2, x + 64, top - 82, x + 138, top + 2); c.fillStyle = 'rgba(24,16,44,.42)'; c.fillRect(x, top, 128, 398 - top);
      for (const q of [0, 62, 124]) line(c, '#4a2c28', 7, x + q + 2, top, x + q + 2, 398); for (let r = 0; r * 62 < 398 - top; r++) line(c, '#4a2c28', 7, x, top + r * 62, x + 128, top + r * 62); line(c, '#4a2c28', 6, x + 4, top + 60, x + 60, top + 4); line(c, '#4a2c28', 6, x + 124, top + 60, x + 68, top + 4);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) { const on = (r + k + i) % 3 !== lit % 2, wx = x + 18 + k * 62, wy = top + 74 + r * 62; if (wy > 372) continue; box(c, on ? '#ffd88a' : '#4a4660', wx, wy, 32, 36, 3); line(c, '#4a2c28', 3, wx + 16, wy, wx + 16, wy + 36); box(c, '#b84a4a', wx - 3, wy + 36, 38, 6, 2); }
      box(c, '#ffd88a', x + 54, top - 42, 22, 24, 3);
    }
    ground(c, '#151326');
  },
  (c) => { // Am Fuß der Berge: Alpenglühen, Tannen, Hütten
    fill(c, ['#2a3a6e', '#8a6a9a', '#f0a890'], -60, 330); cloud(c, 'rgba(255,220,210,.36)', 180, 40, 1.3); cloud(c, 'rgba(255,220,210,.36)', 800, 56, 1.1);
    for (const [x, y, w, f, g] of [[180, 96, 270, '#6a5a8a', '#ffb898'], [820, 84, 280, '#6a5a8a', '#ffb898'], [500, 26, 310, '#7a6494', '#ffc8a4'], [340, 170, 190, '#54497a', '#f0a090'], [670, 164, 200, '#54497a', '#f0a090']] as const) { const r = 400 - y; poly(c, f, x - w, 400, x, y, x + w, 400); poly(c, g, x, y, x - w * 0.36, y + r * 0.36, x - w * 0.22, y + r * 0.32, x - w * 0.12, y + r * 0.42, x, y + r * 0.32, x + w * 0.13, y + r * 0.44, x + w * 0.22, y + r * 0.3, x + w * 0.35, y + r * 0.35); poly(c, 'rgba(50,30,90,.24)', x, y, x + w, 400, x + w * 0.16, 400); }
    for (let i = 0; i < 40; i++) { const x = -20 + i * 27, h = 54 + ((i * 31) % 34), y = 398; for (let k = 0; k < 3; k++) poly(c, k % 2 ? '#2c3a56' : '#243048', x - 24 + k * 6, y - k * h * 0.32, x, y - h * 0.62 - k * h * 0.32, x + 24 - k * 6, y - k * h * 0.32); }
    for (const [x, k] of [[78, 1], [230, 0.8], [780, 0.86], [920, 1.05]] as const) { c.save(); c.translate(x, 398); c.scale(k, k); box(c, '#6a4438', -58, -66, 116, 66, 0); for (let i = 1; i < 5; i++) line(c, '#4a2c2a', 2, -58, -i * 14, 58, -i * 14); poly(c, '#f4dcd8', -80, -60, 0, -122, 80, -60); poly(c, '#4a2c2a', -64, -58, 0, -106, 64, -58); for (const q of [-38, 14]) { box(c, '#ffd88a', q, -48, 26, 24, 2); line(c, '#4a2c2a', 3, q + 13, -48, q + 13, -24); } box(c, '#8a5a48', 34, -140, 14, 40, 0); c.restore(); }
    ground(c, '#171a30');
  },
  (c) => { // Vor dem alten Stadttor bei Nacht, angestrahlt
    fill(c, ['#0a1230', '#24305e', '#5a4672'], -60, 400); stars(c, 90, 230); for (const [x, d] of [[120, 1], [880, -1]] as const) { c.globalAlpha = 0.13; poly(c, '#ffe8b0', x, 396, x + d * 160, -60, x + d * 300, -60); c.globalAlpha = 1; }
    box(c, '#8a7260', -60, 250, 1120, 150, 0); for (let i = 0; i < 24; i++) box(c, '#8a7260', -50 + i * 48, 232, 28, 20, 0); for (let y = 0; y < 6; y++) for (let x = 0; x < 20; x++) box(c, (x * 7 + y * 5) % 4 ? 'rgba(50,34,60,.2)' : 'rgba(255,226,170,.14)', -50 + x * 56 + (y % 2) * 28, 256 + y * 24, 52, 21, 3);
    glow(c, 'rgba(255,206,120,.55)', 500, 300, 330);
    for (const x of [318, 598]) { box(c, '#c8a47a', x, 96, 84, 304, 0); box(c, 'rgba(60,34,60,.26)', x + 54, 96, 30, 304, 0); for (let i = 0; i < 3; i++) box(c, '#c8a47a', x - 4 + i * 33, 76, 24, 24, 0); poly(c, '#5a3a58', x - 10, 78, x + 42, -14, x + 94, 78); line(c, '#e6b93f', 4, x + 42, -12, x + 42, -36); oval(c, '#e6b93f', x + 42, -38, 5); for (const y of [130, 200]) arch(c, '#ffdf98', x + 32, y, 20, 38); }
    box(c, '#d8b48a', 400, 150, 200, 250, 0); for (let i = 0; i < 5; i++) box(c, '#d8b48a', 402 + i * 43, 130, 25, 22, 0); arch(c, '#1a1730', 432, 214, 136, 190); arch(c, '#ffcf80', 444, 226, 112, 176); arch(c, '#5a3f5c', 456, 240, 88, 162); oval(c, '#e6b93f', 500, 180, 17); oval(c, '#c8443a', 500, 180, 12); poly(c, '#fff0c4', 500, 170, 503, 178, 511, 178, 505, 183, 507, 191, 500, 186, 493, 191, 495, 183, 489, 178, 497, 178);
    ground(c, '#10122a');
  },
];
const LIVE: readonly ((c: Ctx, t: number) => void)[] = [
  (c, t) => {
    for (let i = 0; i < 5; i++) { const x = ((i * 230 + t * 26) % 1140) - 70, y = 150 + (i % 3) * 36 + 10 * Math.sin(t + i), w = 7 * Math.sin(t * 5 + i); line(c, '#fff0dc', 4, x - 18, y - w, x - 6, y - 5, x, y, x + 6, y - 5, x + 18, y - w); }
    c.globalAlpha = 0.34 + 0.3 * Math.sin(t * 1.4); glow(c, 'rgba(255,240,180,.95)', 99, 146, 90); c.globalAlpha = 1;
  },
  (c, t) => { for (let i = 0; i < 18; i++) { const x = i * 58, y = 218 + 22 * Math.sin(((x % 250) / 250) * Math.PI) + 2 * Math.sin(t * 1.4 + i); oval(c, ['#ffd86b', '#ff9a6a', '#a8e0c0', '#ffb8d0'][i % 4], x, y, 7, 9); glow(c, 'rgba(255,220,130,.34)', x, y, 26 + 3 * Math.sin(t * 3 + i * 2)); } },
  (c, t) => { for (const [x, y] of [[121, 258], [270, 286], [821, 278], [965, 251]] as const) for (let i = 0; i < 4; i++) { const u = (t * 0.16 + i / 4) % 1; c.globalAlpha = 0.34 * (1 - u); oval(c, '#fff0ec', x + 34 * u * u, y - 88 * u, 6 + 18 * u); } c.globalAlpha = 1; },
  (c, t) => {
    for (const x of [420, 580]) { const f = 1 + 0.16 * Math.sin(t * 9 + x) + 0.1 * Math.sin(t * 14); glow(c, 'rgba(255,170,70,.6)', x, 282, 60 * f); line(c, '#3a2430', 7, x, 322, x, 294); poly(c, '#ff9a3c', x - 9, 294, x + 2 * Math.sin(t * 8), 294 - 32 * f, x + 9, 294); poly(c, '#ffe28a', x - 5, 294, x, 294 - 18 * f, x + 5, 294); }
    for (let i = 0; i < 5; i++) { const x = 150 + ((i * 170 + t * 40) % 760), y = 66 + 26 * Math.sin(t * 1.3 + i * 2), w = 6 * Math.sin(t * 13 + i); poly(c, '#0c1024', x, y + 4, x - 16, y - w, x - 6, y - 3, x, y - 6, x + 6, y - 3, x + 16, y - w); }
  },
];
export const stageSet = (c: Ctx, n: number): void => SET[n - 1](c);
export const stageLive = (c: Ctx, n: number, t: number): void => LIVE[n - 1](c, t);
