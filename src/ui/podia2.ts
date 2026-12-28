// Mehr Reaktionen auf einen Satz in der Rede (sp_r_*4 bis 6), auf demselben Platz wie in podia.ts.

import { type Flag, man, pole, poly } from './dusk';
import type { Land } from './filmset';
import { plaza } from './podia';
import { box, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
export type Podium2 = 'good4' | 'good5' | 'good6' | 'ok4' | 'ok5' | 'ok6' | 'bad4' | 'bad5' | 'bad6';
const square = (c: Ctx, own: Land, flag: Flag): void => { plaza(c, true); pole(c, flag, own, 306, 396, 206); };
const clap = (c: Ctx, x: number, y: number, t: number, i: number): void => { const d = 7 * Math.abs(Math.sin(t * 8 + i)); oval(c, '#e4b48c', x - 3 - d, y, 8, 10, 0.3); oval(c, '#d8a078', x + 3 + d, y, 8, 10, -0.3); if (d < 2.5) for (let q = -1; q < 2; q++) line(c, '#fff4b0', 3, x + q * 10, y - 18, x + q * 15, y - 30); };
const dove = (c: Ctx, x: number, y: number, k: number, t: number, i: number): void => { c.save(); c.translate(x, y); c.scale(k, Math.abs(k)); const w = Math.sin(t * 13 + i) * 15; oval(c, '#f4f0ea', 0, 0, 15, 8, -0.1); oval(c, '#f4f0ea', 13, -6, 6.5); poly(c, '#e6a03c', 18, -7, 26, -5, 18, -3); poly(c, '#f4f0ea', -12, -2, -27, -7, -26, 5); poly(c, '#d8d4d0', -6, -3, 8, -3, -2, -10 - w); oval(c, '#1a1620', 15, -7, 1.5); c.restore(); };
export const MORE: Record<Podium2, (c: Ctx, t: number, own: Land, flag: Flag) => void> = {
  good4: (c, t, own, flag) => { // der Schornsteinfeger tanzt auf dem Dach
    square(c, own, flag); box(c, '#d8a08c', 420, 270, 240, 132, 0); poly(c, '#9a5040', 404, 272, 440, 226, 640, 226, 676, 272); for (let i = 0; i < 3; i++) { box(c, '#fff4d4', 442 + i * 74, 298, 44, 46, 3); line(c, '#a8604c', 3, 464 + i * 74, 298, 464 + i * 74, 344); } box(c, '#7a4438', 600, 186, 30, 50, 2); box(c, '#8a5044', 595, 180, 40, 10, 2);
    const h = 9 * Math.abs(Math.sin(t * 5)); c.save(); c.translate(520, 230 - h); c.rotate(0.14 * Math.sin(t * 5)); man(c, 0, 0, 1.05, 0, { coat: '#262430', legs: '#262430', up: 0.8 + 0.15 * Math.sin(t * 5) }); box(c, '#1c1a24', -12, -110, 24, 22, 2); box(c, '#1c1a24', -18, -90, 36, 4, 1); line(c, '#5a4030', 4, 18, -84, 40, -46); for (let i = 0; i < 7; i++) line(c, '#1c1a24', 3, 18, -88, 18 + 15 * Math.cos(i * 0.9), -88 + 15 * Math.sin(i * 0.9)); c.restore();
    for (let i = 0; i < 6; i++) man(c, 344 + i * 64, 434, 1.6, i + 1, { back: true, up: 0.84 + 0.12 * Math.sin(t * 5 + i) });
  },
  good5: (c, t, own, flag) => { // Tauben fliegen eine Ehrenrunde
    square(c, own, flag); for (let i = 0; i < 9; i++) { const a = t * 1.1 + i * 0.6, x = 510 + 165 * Math.cos(a), y = 146 + 48 * Math.sin(a), k = 1 + 0.35 * Math.sin(a); dove(c, x, y, Math.sin(a) > 0 ? -k : k, t, i); } for (let i = 0; i < 6; i++) { const x = 340 + i * 66; man(c, x, 430, 1.65, i + 2, { up: 0.36 }); clap(c, x, 352, t, i); }
  },
  good6: (c, t, own, flag) => { // die alte Dame mit dem Gehstock
    square(c, own, flag); for (const [i, x] of [356, 420, 604, 668].entries()) man(c, x, 430, 1.65, i + 2, { up: 0.86 + 0.12 * Math.sin(t * 5 + i) }); man(c, 510, 436, 1.8, 1, { hair: '#e8e4de', coat: '#8a5a86', up: 0.7 + 0.08 * Math.sin(t * 6), mood: 'oh' }); oval(c, '#e8e4de', 510, 262, 11); const y = 436 - 1.8 * (36 + 64 * (0.7 + 0.08 * Math.sin(t * 6))); line(c, '#6a4028', 7, 543, y + 40, 548, y - 62); c.strokeStyle = '#6a4028'; c.lineWidth = 7; c.beginPath(); c.arc(537, y - 62, 11, Math.PI, 0); c.stroke(); for (const d of [-1, 1]) { c.strokeStyle = '#5a4a5a'; c.lineWidth = 2.4; c.beginPath(); c.arc(510 + d * 7, 294, 6, 0, 7); c.stroke(); }
  },
  ok4: (c, t, own, flag) => { // erst links, dann rechts
    square(c, own, flag); const right = t > 2.4; for (let i = 0; i < 6; i++) { const x = 334 + i * 58 + (i > 2 ? 44 : 0), on = i < 3 || right; man(c, x, 430, 1.65, i + 1, { up: on ? 0.36 : 0.08, mood: on ? 'glad' : 'oh' }); if (on) clap(c, x, 352, t, i); }
  },
  ok5: (c, t, own, flag) => { // der Eiswagen klingelt nicht mehr
    square(c, own, flag); for (const x of [450, 570]) { oval(c, '#4a3a3a', x, 412, 21); oval(c, '#e8dcc4', x, 412, 14); line(c, '#4a3a3a', 3, x - 14, 412, x + 14, 412); line(c, '#4a3a3a', 3, x, 398, x, 426); } box(c, '#f4b8c4', 416, 330, 190, 74, 8); box(c, '#fff4f0', 416, 330, 190, 16, 6); for (const d of [430, 592]) line(c, '#c89a5c', 5, d, 332, d, 246); for (let i = 0; i < 8; i++) poly(c, i % 2 ? '#fff4f0' : '#6ab0b0', 404 + i * 27, 226, 431 + i * 27, 226, 431 + i * 27, 252, 417.5 + i * 27, 262, 404 + i * 27, 252);
    poly(c, '#d8a058', 497, 362, 525, 362, 511, 396); oval(c, '#f8e8d0', 511, 358, 14); oval(c, '#e87898', 504, 346, 11); oval(c, '#8a5a3c', 519, 346, 11); for (const [i, f] of ['#e87898', '#f8e8d0', '#8ac08a'].entries()) oval(c, f, 446 + i * 32, 326, 16, 10); man(c, 642, 432, 1.7, 0, { coat: '#fffaf0', hat: '#fffaf0', up: 0.62 }); oval(c, '#e6b93f', 676, 304, 12, 13); box(c, '#8a6420', 673, 288, 6, 8, 2); man(c, 356, 432, 1.7, 3, { back: true, up: 0.12 + 0.05 * Math.sin(t * 2) });
  },
  ok6: (c, t, own, flag) => { // verschränkte Arme gehen auf
    square(c, own, flag); for (let i = 0; i < 5; i++) { const x = 356 + i * 72, open = t > 1 + i * 0.7 && i !== 4, col = ['#b8503e', '#4e7a86', '#c49a4a', '#7a5a86', '#5a8a5e'][i]; man(c, x, 432, 1.75, [0, 2, 3, 5, 6][i], { coat: col, up: open ? 0.3 : 0.02, mood: open ? 'glad' : 'oh' }); if (!open) { for (const d of [-1, 1]) line(c, 'rgba(20,12,24,.42)', 15, x + 20 * d, 335, x - 15 * d, 354); line(c, col, 11, x - 20, 334, x + 15, 350); line(c, col, 11, x + 20, 334, x - 15, 354); line(c, 'rgba(30,20,30,.3)', 2.4, x - 15, 349, x + 12, 343); oval(c, '#d8a078', x + 18, 350, 5.5); oval(c, '#d8a078', x - 18, 354, 5.5); } }
  },
  bad4: (c, t, own, flag) => { // die Bonbontüte
    square(c, own, flag); for (const [i, x] of [352, 420, 596, 664].entries()) man(c, x, 432, 1.7, i + 1, { up: 0.1, mood: 'oh' }); man(c, 508, 436, 1.85, 0, { up: 0.24 }); const j = 2.4 * Math.sin(t * 26) * (Math.sin(t * 2) > -0.2 ? 1 : 0); c.save(); c.translate(508 + j, 362); poly(c, '#e87898', -28, -26, 28, -26, 32, 34, -32, 34); for (let i = 0; i < 5; i++) poly(c, '#e87898', -28 + i * 11.2, -25, -22 + i * 11.2, -36, -16.8 + i * 11.2, -25); for (const x of [-16, 0, 16]) line(c, '#fff4f4', 5, x, -22, x * 1.15, 32); oval(c, '#fff4f4', 0, 6, 14); oval(c, '#6ab0b0', 0, 6, 8); c.restore();
    for (const [x, y, f] of [[462, 322, '#e6b93f'], [556, 312, '#6ab0b0'], [544, 338, '#c4523c']] as const) { const u = y + 4 * Math.sin(t * 5 + x); oval(c, f, x, u, 8, 6); poly(c, f, x - 7, u, x - 17, u - 6, x - 17, u + 6); poly(c, f, x + 7, u, x + 17, u - 6, x + 17, u + 6); } for (const d of [-1, 1]) for (let i = 0; i < 2; i++) line(c, `rgba(90,60,70,${j ? 0.8 : 0.1})`, 3.4, 508 + d * (44 + i * 12), 352 + i * 16, 508 + d * (56 + i * 12), 346 + i * 18);
  },
  bad5: (c, t, own, flag) => { // die Zeitung, aufgeschlagen beim Wetter
    square(c, own, flag); for (const [i, x] of [346, 414, 612, 676].entries()) man(c, x, 432, 1.7, i + 2, { up: 0.1, mood: 'oh' }); man(c, 512, 436, 1.8, 0, { up: 0.3, hat: '#5a4a44' }); const w = 2 * Math.sin(t * 3); poly(c, '#f4eee0', 444, 306 + w, 512, 316, 512, 398, 444, 388 + w); poly(c, '#e8e0cc', 580, 306 - w, 512, 316, 512, 398, 580, 388 - w); oval(c, '#e6a83c', 480, 338, 12); for (let i = 0; i < 8; i++) line(c, '#e6a83c', 3, 480 + 16 * Math.cos(i * 0.785), 338 + 16 * Math.sin(i * 0.785), 480 + 21 * Math.cos(i * 0.785), 338 + 21 * Math.sin(i * 0.785)); for (const [x, y, a] of [[532, 340, 11], [546, 334, 14], [560, 341, 10]]) oval(c, '#8a9ab0', x, y, a, a * 0.8); for (const x of [534, 546, 558]) line(c, '#4a7aa0', 3, x, 354, x - 4, 366); for (const x of [456, 524]) for (let i = 0; i < 2; i++) line(c, '#a89a8a', 3, x, 374 + i * 8, x + 44, 374 + i * 8 + (x < 500 ? 5 : -5));
  },
  bad6: (c, t, own, flag) => { // der Buhrufer entschuldigt sich
    square(c, own, flag); for (const [i, x] of [352, 424, 604, 672].entries()) man(c, x, 432, 1.7, i + 1, { up: 0.12, mood: 'oh' }); const sorry = t % 5 > 2.2; man(c, 512, 436, 1.85, 5, { coat: '#c4823c', up: sorry ? 0.42 : 0.62, mood: sorry ? 'glad' : 'oh' }); if (sorry) for (const d of [-1, 1]) oval(c, 'rgba(232,96,80,.6)', 512 + d * 10, 299, 5.5, 4); else for (const d of [-1, 1]) { const u = (t * 1.2 + (d + 1) / 4) % 1; c.strokeStyle = `rgba(196,82,60,${1 - u})`; c.lineWidth = 5; c.beginPath(); c.arc(512, 290, 34 + 40 * u, d > 0 ? -0.5 : Math.PI - 0.5, d > 0 ? 0.5 : Math.PI + 0.5); c.stroke(); }
    oval(c, '#fffaf0', 582, 246, sorry ? 26 : 38, sorry ? 18 : 27); poly(c, '#fffaf0', 556, 260, 574, 268, 550, 280); if (sorry) { for (let q = -1; q < 2; q++) oval(c, '#8a7a7a', 582 + q * 10, 246, 3); } else { line(c, '#c4523c', 7, 568, 232, 596, 260); line(c, '#c4523c', 7, 596, 232, 568, 260); }
  },
};
