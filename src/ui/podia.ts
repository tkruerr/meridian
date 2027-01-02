// Rede an die Nation, mitten auf dem Platz: Einstiege (Krieg, Angriff, Unruhe, Feiertag) und wie die Leute einen Satz aufnehmen.
// 1000 breit, das Handy zeigt etwa 290 bis 710; oben liegt der Titel bis y 162, unten ab y 440 der Text.

import { type Flag, man, pole, poly } from './dusk';
import type { Land } from './filmset';
import { MORE, type Podium2 } from './podia2';
import { child } from './quiz';
import { box, glow, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
/** Anlass oder Wirkung und die Nummer des Satzes dazu (sp_i_* und sp_r_*) */
export type PodiumId = 'war1' | 'war2' | 'war3' | 'defend1' | 'defend2' | 'unrest1' | 'unrest2' | 'holiday1' | 'holiday2' | 'good1' | 'good2' | 'good3' | 'ok1' | 'ok2' | 'ok3' | 'bad1' | 'bad2' | 'bad3' | Podium2;
export interface PodiumShot { id: PodiumId; own: Land }
type Scene = (c: Ctx, t: number, own: Land, flag: Flag) => void;
const cheer = (t: number, i = 0): number => 0.86 + 0.12 * Math.sin(t * 5 + i);

/** Platz mit Häusern: abends (Krieg, Unruhe) oder am Tag */
export function plaza(c: Ctx, day: boolean, low = 396): void {
  box(c, day ? '#9cc4dc' : '#3e3a5e', -60, -60, 1120, 700, 0); glow(c, day ? 'rgba(255,240,190,.75)' : 'rgba(255,170,110,.5)', 500, 300, 430);
  for (let i = 0; i < 9; i++) { const x = -40 + i * 122, h = 118 + ((i * 53) % 60), wall = day ? ['#e8c89a', '#d8a08c', '#c8d0b8'][i % 3] : ['#5e4e6a', '#6a5464', '#544c70'][i % 3]; box(c, wall, x, low - h, 118, h + 6, 0); poly(c, day ? '#a8604c' : '#3a2e48', x - 6, low - h, x + 59, low - h - 42, x + 124, low - h); for (let r = 0; r < 2; r++) for (let q = 0; q < 3; q++) box(c, day ? '#fff4d4' : (i + r * 2 + q) % 3 ? '#ffd890' : '#3e3654', x + 16 + q * 33, low - h + 18 + r * 44, 20, 28, 2); }
  box(c, day ? '#c8b494' : '#5e5468', -60, low, 1120, 260, 0);
}
/** Köpfe der Menge von hinten */
function heads(c: Ctx, t: number, y: number, n: number, hop: number, up = 0): void { for (let i = 0; i < n; i++) man(c, 250 + (i * 500) / (n - 1), y - hop * Math.abs(Math.sin(t * 5 + i * 1.7)), 1.5, i + 1, { back: true, up: up ? up + 0.1 * Math.sin(t * 5 + i) : 0.1 }); }
function desk(c: Ctx, x: number, y: number, k = 1): void { c.save(); c.translate(x, y); c.scale(k, k); poly(c, '#7a4a2c', -44, -76, 44, -76, 34, 0, -34, 0); box(c, '#a8683c', -50, -86, 100, 14, 3); for (const d of [-14, 14]) { line(c, '#2a2430', 3.4, d, -86, d * 0.5, -108); oval(c, '#1c1822', d * 0.5, -112, 6, 8); } c.restore(); }
const bell = (c: Ctx, x: number, y: number, k: number, r: number): void => { c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k); oval(c, '#8a6420', 4 * Math.sin(-r * 6), 46, 8); poly(c, '#d8a03c', -13, 0, 13, 0, 20, 30, 30, 44, -30, 44, -20, 30); oval(c, '#d8a03c', 0, 2, 13, 11); poly(c, '#f0c868', -8, 4, -3, 4, -9, 38, -18, 38); c.restore(); };

const SCENES: Record<Exclude<PodiumId, Podium2>, Scene> = {
  war1: (c, t) => { // in jedem Schaufenster läuft ein Radio
    plaza(c, false); box(c, '#4a3448', 326, 178, 350, 226, 4); for (let i = 0; i < 9; i++) poly(c, i % 2 ? '#e8dcc4' : '#a8483c', 318 + i * 40.7, 172, 358.7 + i * 40.7, 172, 356 + i * 40.7, 204, 316 + i * 40.7, 204);
    for (const [i, x] of [344, 512].entries()) { box(c, '#ffe0a0', x, 222, 146, 112, 4); box(c, '#a8683c', x + 26, 256, 94, 60, 9); oval(c, '#4a2e20', x + 56, 286, 21); for (let q = 0; q < 4; q++) line(c, '#c89a5c', 2, x + 40, 276 + q * 7, x + 72, 276 + q * 7); box(c, '#fff0b8', x + 84, 268, 28, 12, 2); oval(c, '#e6b93f', x + 98, 298, 7); for (let q = 0; q < 2; q++) { const u = (t * 0.7 + q / 2 + i * 0.3) % 1; c.strokeStyle = `rgba(200,72,60,${1 - u})`; c.lineWidth = 4; c.beginPath(); c.arc(x + 74, 254, 8 + 24 * u, -2.5, -0.64); c.stroke(); } }
    man(c, 344, 430, 1.3, 1, { back: true }); man(c, 408, 434, 1.35, 4, { back: true, up: 0.3 }); man(c, 576, 434, 1.35, 0, { back: true, up: 0.3 }); man(c, 648, 430, 1.3, 2, { back: true }); man(c, 494, 432, 1.35, 3, { up: 0.24, mood: 'oh' });
  },
  war2: (c, t, own, flag) => { // Hand in Hand, einer in Hausschuhen
    plaza(c, false); pole(c, flag, own, 306, 396, 206); for (let i = 0; i < 5; i++) if (i < 4) line(c, '#d8a078', 8, 372 + i * 70, 349, 410 + i * 70, 349); for (let i = 0; i < 5; i++) man(c, 356 + i * 70, 424, 1.75, i, { up: 0.12, mood: i === 1 ? 'oh' : 'glad' });
    for (const d of [-1, 1]) { oval(c, '#e87898', 496 + 12 * d, 424, 14, 8); oval(c, '#fff4f4', 496 + 12 * d, 415, 9, 5); oval(c, '#f8a8bc', 496 + 14 * d, 421, 5, 3); } glow(c, `rgba(255,220,150,${0.3 + 0.1 * Math.sin(t * 3)})`, 496, 418, 60);
  },
  war3: (c, t, own, flag) => { // Glocken und ein leeres Blatt
    plaza(c, false); box(c, '#3a2e40', 336, 166, 328, 16, 3); for (const [i, x] of [388, 500, 612].entries()) bell(c, x, 186, i === 1 ? 1.25 : 1, 0.34 * Math.sin(t * 4 + i)); pole(c, flag, own, 306, 400, 176, 60);
    c.save(); c.translate(500, 432); poly(c, '#7a4a2c', -110, -92, 110, -92, 84, 20, -84, 20); poly(c, '#a8683c', -124, -92, 124, -92, 104, -126, -104, -126); poly(c, '#fffdf4', -44, -97, 40, -97, 34, -122, -36, -122); for (const d of [-74, 74]) { line(c, '#2a2430', 5, d, -108, d * 0.78, -158); oval(c, '#1c1822', d * 0.76, -164, 9, 12); } line(c, '#33507a', 5, 54, -100, 78, -118); c.restore(); man(c, 668, 430, 1.7, 1, { up: 0.5, mood: 'oh' }); man(c, 340, 430, 1.65, 5, { up: 0.24 });
  },
  defend1: (c, t, own, flag) => { // der Bus steht quer, die Leute steigen aufs Dach
    plaza(c, false); pole(c, flag, own, 306, 396, 206); box(c, '#c4523c', 352, 262, 306, 138, 14); box(c, '#e8dcc4', 352, 336, 306, 12, 0); for (let i = 0; i < 4; i++) box(c, '#ffe0a0', 368 + i * 60, 280, 48, 44, 5); box(c, '#5a2a24', 612, 278, 36, 118, 3); for (const x of [408, 566]) { oval(c, '#22202a', x, 402, 25); oval(c, '#8a8690', x, 402, 11); } for (let i = 0; i < 4; i++) man(c, 390 + i * 70, 264, 1.15, i + 1, { back: i % 2 === 0, up: i === 3 ? 0.7 : 0.24, mood: 'oh' }); man(c, 340, 432, 1.7, 4, { up: 0.6 + 0.1 * Math.sin(t * 3), mood: 'oh' }); man(c, 486, 434, 1.7, 0, { back: true }); man(c, 672, 432, 1.7, 2, { up: 0.24 });
  },
  defend2: (c, t, own, flag) => { // Kerzen in den Fenstern
    plaza(c, false); pole(c, flag, own, 306, 396, 200); box(c, '#54465e', 396, 176, 290, 226, 4); for (let r = 0; r < 2; r++) for (let q = 0; q < 3; q++) { const x = 416 + q * 88, y = 194 + r * 96; box(c, '#ffd078', x, y, 72, 74, 4); line(c, '#54465e', 4, x + 36, y, x + 36, y + 74); box(c, '#fff8e8', x + 12, y + 44, 9, 26, 2); const f = 3 * Math.sin(t * 9 + q + r * 2); glow(c, 'rgba(255,190,90,.7)', x + 16, y + 34, 26); oval(c, '#ffb03c', x + 16, y + 35, 4.5, 9 + f * 0.6); if ((q + r) % 2) { c.save(); c.beginPath(); c.rect(x, y, 72, 74); c.clip(); man(c, x + 50, y + 112, 1.1, q + r * 2, { up: 0.2 }); c.restore(); } } child(c, 352, 408, 1.45, 1, t, 'calm'); man(c, 410, 432, 1.7, 0, { up: 0.24 }); man(c, 530, 434, 1.7, 5, { back: true }); man(c, 648, 432, 1.7, 3, { back: true });
  },
  unrest1: (c, t, own, flag) => { // Kochtöpfe
    plaza(c, false); pole(c, flag, own, 306, 396, 206); for (let i = 0; i < 4; i++) { const x = 368 + i * 92, y = 430; man(c, x, y, 1.75, i + 1, { up: 0.5, mood: 'oh' }); } for (let i = 0; i < 4; i++) { const x = 368 + i * 92, y = 430, hit = Math.max(0, Math.sin(t * 8 + i * 1.6)); c.save(); c.translate(x - 32, y - 84); box(c, '#8a94a4', -19, -13, 36, 26, 5); box(c, '#b8c0cc', -21, -16, 40, 6, 3); line(c, '#3a3440', 5, -19, -4, -31, -8); c.restore(); line(c, '#c89a5c', 5, x + 30, y - 78, x + 12 - 14 * hit, y - 104 + 12 * hit); oval(c, '#c89a5c', x + 12 - 14 * hit, y - 105 + 12 * hit, 7, 5); if (hit > 0.7) for (let q = 0; q < 3; q++) line(c, '#ffd860', 3, x - 26 + q * 8, y - 112, x - 30 + q * 13, y - 126); }
  },
  unrest2: (c, t, own, flag) => { // einer hat seinen Sessel mitgebracht
    plaza(c, false); pole(c, flag, own, 306, 396, 206); box(c, '#8a3c4c', 424, 270, 152, 110, 26); box(c, '#a84c5e', 440, 338, 120, 48, 10); c.save(); c.beginPath(); c.rect(400, 200, 200, 176); c.clip(); man(c, 500, 432, 1.75, 2, { up: 0.24, mood: 'oh', hair: '#d8d4cc' }); c.restore(); box(c, '#a84c5e', 436, 366, 128, 36, 10); for (const d of [408, 556]) box(c, '#8a3c4c', d, 324, 38, 90, 14); for (const x of [420, 572]) box(c, '#4a2c24', x, 412, 12, 18, 2); line(c, '#2a2430', 7, 474, 402, 470, 426); line(c, '#2a2430', 7, 526, 402, 530, 426); man(c, 354, 430, 1.7, 0, { up: 0.24, mood: 'oh' }); man(c, 634, 430, 1.7, 4, { up: 0.76 + 0.1 * Math.sin(t * 6), mood: 'oh' }); man(c, 694, 428, 1.6, 1, { up: 0.24, mood: 'oh' });
  },
  holiday1: (c, t, own, flag) => { // die längste Tafel
    plaza(c, true); pole(c, flag, own, 306, 396, 206); for (let i = 0; i < 12; i++) poly(c, ['#c4523c', '#e6b93f', '#33507a', '#5a8a5e'][i % 4], 400 + i * 26, 184 + 10 * Math.sin((i / 11) * 3.14), 420 + i * 26, 184 + 10 * Math.sin((i / 11) * 3.14), 410 + i * 26, 206 + 10 * Math.sin((i / 11) * 3.14)); for (let i = 0; i < 5; i++) man(c, 366 + i * 70, 406, 1.6, i, { up: i % 2 ? cheer(t, i) : 0.3 }); poly(c, '#fffaf0', 270, 368, 740, 368, 760, 420, 250, 420); poly(c, '#e8dcc8', 250, 420, 760, 420, 760, 432, 250, 432); for (let i = 0; i < 5; i++) { const x = 330 + i * 82; if (i % 2) { box(c, '#f4b8c4', x - 24, 372, 48, 24, 5); box(c, '#fff4f4', x - 24, 368, 48, 9, 4); oval(c, '#c4302c', x, 364, 6); } else { oval(c, '#d8e0ea', x, 398, 30, 8); for (let q = 0; q < 3; q++) oval(c, '#c8843c', x - 14 + q * 14, 390 - (q === 1 ? 6 : 0), 12, 7); } }
  },
  holiday2: (c, t, own, flag) => { // die Blaskapelle und der Hund an der Pauke
    plaza(c, true); pole(c, flag, own, 306, 396, 206); for (const [i, x] of [388, 460, 532].entries()) { man(c, x, 424, 1.7, i + 1, { up: 0.42, coat: '#2e4a7e' }); box(c, '#1e2e52', x - 18, 266, 36, 14, 4); box(c, '#e6b93f', x - 18, 277, 36, 4, 1); c.save(); c.translate(x + 8, 312); c.rotate(-0.3 + 0.06 * Math.sin(t * 5 + i)); line(c, '#e6b93f', 7, -6, 0, 32, 0); poly(c, '#f0c860', 28, -5, 48, -16, 48, 16, 28, 5); c.restore(); }
    oval(c, '#c4523c', 640, 384, 46); oval(c, '#fff4dc', 632, 384, 41); for (const d of [-1, 1]) line(c, '#5a3c2e', 5, 640 + 30 * d, 420, 640 + 38 * d, 434); const h = Math.max(0, Math.sin(t * 7)); oval(c, '#a8703c', 622, 304 - 3 * h, 23, 25); oval(c, '#c89058', 604, 312 - 3 * h, 13, 9); oval(c, '#1a1620', 592, 309 - 3 * h, 5, 4); oval(c, '#1a1620', 614, 299 - 3 * h, 3); oval(c, '#7a4c28', 638, 308 - 3 * h, 8, 16, 0.2); oval(c, '#a8703c', 646, 340, 24, 22); line(c, '#c89a5c', 5, 632, 334, 604, 356 + 14 * h); oval(c, '#fff', 603, 358 + 14 * h, 9); line(c, '#a8703c', 7, 668, 336, 688, 318 + 10 * Math.sin(t * 9));
  },
  good1: (c, t, own, flag) => { // Hüte fliegen
    plaza(c, true); pole(c, flag, own, 306, 396, 206); for (let i = 0; i < 6; i++) man(c, 340 + i * 66, 428, 1.65, i, { up: cheer(t, i), ...(i === 0 || i === 5 ? { coat: '#e87830' } : {}) }); for (let i = 0; i < 8; i++) { const u = (t * 0.55 + i * 0.29) % 1, x = 390 + ((i * 83) % 290), y = 300 - 120 * Math.sin(u * 3.14); c.save(); c.translate(x, y); c.rotate(Math.sin(t * 3 + i) * 0.7); const f = ['#5a3c2e', '#33507a', '#c4523c', '#3a3a44'][i % 4]; oval(c, f, 0, 0, 24, 6); box(c, f, -13, -19, 26, 19, 6); box(c, '#e8dcc4', -13, -7, 26, 4, 0); c.restore(); }
  },
  good2: (c, t, own, flag) => { // im Chor, bis zum Bahnhof
    plaza(c, true); box(c, '#a89478', 520, 210, 170, 192, 2); poly(c, '#7a4a3c', 506, 214, 605, 158, 704, 214); oval(c, '#fff8e4', 605, 246, 24); line(c, '#2a2430', 4, 605, 246, 605, 230); line(c, '#2a2430', 4, 605, 246, 616, 250); for (const x of [540, 634]) box(c, '#5a4a44', x, 300, 38, 102, 16); box(c, '#33507a', 548, 276, 114, 16, 3); pole(c, flag, own, 306, 396, 206); man(c, 605, 402, 1.25, 0, { up: 0.7, coat: '#2e4a7e', mood: 'oh' }); for (let i = 0; i < 4; i++) { const u = (t * 0.5 + i / 4) % 1; c.strokeStyle = `rgba(255,250,220,${0.95 * (1 - u)})`; c.lineWidth = 6; c.beginPath(); c.arc(420, 350, 60 + 150 * u, -0.95, 0.05); c.stroke(); } for (let i = 0; i < 4; i++) man(c, 338 + i * 56, 432, 1.7, i + 1, { up: 0.4 + 0.2 * Math.sin(t * 4), mood: 'oh' });
  },
  good3: (c, t, own, flag) => { // Fremde in den Armen
    plaza(c, true); pole(c, flag, own, 306, 396, 206); for (const [i, x] of [394, 510, 626].entries()) { const s = 3 * Math.sin(t * 2 + i); man(c, x - 17 + s, 428, 1.75, i * 2, {}); man(c, x + 17 + s, 428, 1.75, i * 2 + 1, {}); line(c, ['#4e7a86', '#7a5a86', '#a86a4a'][i], 10, x + 26 + s, 345, x - 26 + s, 352); line(c, ['#b8503e', '#c49a4a', '#5a8a5e'][i], 10, x - 28 + s, 354, x + 26 + s, 366); } for (let i = 0; i < 6; i++) { const u = (t * 0.32 + i / 6) % 1, x = 400 + ((i * 101) % 260) + 12 * Math.sin(u * 6), y = 278 - 90 * u, f = ['#c4523c', '#33507a', '#8a5a9a'][i % 3]; c.globalAlpha = Math.sin(u * 3.14); oval(c, f, x, y, 9, 6.5, -0.3); line(c, f, 3.4, x + 8, y, x + 8, y - 30, x + 19, y - 22); } c.globalAlpha = 1;
  },
  ok1: (c, t, own, flag) => { // erst ein paar, dann ein paar mehr
    plaza(c, true); pole(c, flag, own, 306, 396, 206); for (let i = 0; i < 6; i++) { const on = t * 1.6 > i || t > 4, x = 340 + i * 66; man(c, x, 428, 1.65, i, { up: on ? 0.36 : 0.1 }); if (on) { const d = 7 * Math.abs(Math.sin(t * 8 + i)); oval(c, '#e4b48c', x - 3 - d, 350, 8, 10, 0.3); oval(c, '#d8a078', x + 3 + d, 350, 8, 10, -0.3); if (d < 2.5) for (let q = -1; q < 2; q++) line(c, '#fff4b0', 3, x + q * 10, 332, x + q * 15, 320); } }
  },
  ok2: (c, t, own, flag) => { // das Kind mit dem Fähnchen
    plaza(c, true); for (const [i, x] of [346, 420, 582, 660].entries()) man(c, x, 428 + 3 * Math.max(0, Math.sin(t * 3 + i)), 1.75, i + 1, { up: 0.16 }); child(c, 500, 402, 1.5, 0, t, 'glad'); c.save(); c.translate(526, 292); c.rotate(0.22 * Math.sin(t * 6)); line(c, '#8a5e3e', 5, 0, 20, 0, -62); flag(own, 2, -62, 66, 42); c.restore();
  },
  ok3: (c, t, own, flag) => { // der Platz hört zu
    plaza(c, true); pole(c, flag, own, 306, 396, 206); box(c, '#a89a8a', 400, 356, 200, 46, 4); man(c, 500, 352, 1.35, 0, { up: 0.5 + 0.1 * Math.sin(t * 3), coat: '#2e3a5e', mood: 'oh' }); desk(c, 500, 372, 0.72); heads(c, t, 440, 8, 0); for (const [x, y] of [[640, 262], [388, 200]] as const) { oval(c, '#e8e4e0', x, y, 12, 8); oval(c, '#e8e4e0', x + 10, y - 7, 6); poly(c, '#e6a03c', x + 15, y - 8, x + 22, y - 6, x + 15, y - 4); }
  },
  bad1: (c, t, own, flag) => { // die Ersten gehen
    plaza(c, true); pole(c, flag, own, 306, 396, 206); const w = (t * 9) % 40; for (const [i, x] of [620, 676].entries()) man(c, x + w * 0.4, 396 + Math.abs(Math.sin(t * 4 + i)) * -4, 1.35, i + 3, { back: true }); box(c, '#5a3c2e', 700 + w * 0.4, 368, 22, 18, 3); man(c, 366, 430, 1.75, 1, { up: 0.24, mood: 'oh' }); man(c, 434, 430, 1.75, 0, { up: 0.24, mood: 'oh' }); man(c, 540, 432, 1.75, 5, { up: 0.24, mood: 'oh' }); for (const [x, y] of [[400, 246], [540, 244]] as const) { oval(c, '#fffaf0', x, y, 24, 19); poly(c, '#fffaf0', x - 5, y + 14, x + 9, y + 14, x + 2, y + 30); for (let q = -1; q < 2; q++) oval(c, '#6a5a5a', x + q * 11, y, 3.6); }
  },
  bad2: (c, t, own, flag) => { // einer hustet, sonst ist es still
    plaza(c, true); pole(c, flag, own, 306, 396, 206); for (const [i, x] of [364, 434, 584, 656].entries()) man(c, x, 428, 1.7, i, { up: 0.1, mood: 'oh' }); const h = Math.max(0, Math.sin(t * 5)); man(c, 510, 432 + 3 * h, 1.85, 2, { up: 0.56, mood: 'oh', hair: '#d8d4cc' }); for (let i = 0; i < 4; i++) oval(c, `rgba(255,255,255,${0.8 * h})`, 540 + i * 13, 306 - i * 7, 5 + i * 2); const u = (t * 0.16) % 1, x = 390 + 280 * u; c.save(); c.translate(x, 420 - 4 * Math.abs(Math.sin(t * 6))); c.rotate(t * 5); oval(c, '#b08a4c', 0, 0, 15); for (let i = 0; i < 5; i++) line(c, i % 2 ? '#7a5a2c' : '#d8b878', 2.4, -13 * Math.cos(i), -13 * Math.sin(i), 13 * Math.cos(i + 0.7), 13 * Math.sin(i + 0.7)); c.restore();
  },
  bad3: (c, t, own, flag) => { // der Rufer von hinten
    plaza(c, true); pole(c, flag, own, 306, 396, 206); box(c, '#a8683c', 548, 360, 78, 50, 3); line(c, '#7a4a2c', 4, 548, 384, 626, 384); man(c, 587, 360, 1.75, 0, { up: 0.46, mood: 'oh' }); c.save(); c.translate(574, 250); c.scale(-1, 1); poly(c, '#e87830', 0, -7, 40, -26, 40, 26, 0, 8); box(c, '#c4523c', 37, -28, 8, 56, 2); c.restore(); for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; c.strokeStyle = `rgba(196,82,60,${1 - u})`; c.lineWidth = 5; c.beginPath(); c.arc(522, 250, 10 + 60 * u, 2.6, 3.7); c.stroke(); } for (const [i, x] of [356, 424, 492, 668].entries()) man(c, x, 434, 1.65, i + 2, i === 3 ? { up: 0.24, mood: 'oh' } : { back: true });
  },
};

const scene = (id: PodiumId): Scene => (id in MORE ? MORE[id as Podium2] : SCENES[id as Exclude<PodiumId, Podium2>]);
export const drawPodium = (c: Ctx, s: PodiumShot, t: number, flag: Flag): void => { c.save(); scene(s.id)(c, t, s.own, flag); c.restore(); };
/** Szenen gibt es zu den Sätzen ab Nummer 1, der erste Satz behält das Rednerpult */
export const podiumOf = (key: string): PodiumId | undefined => { const id = key.replace(/^sp_[ir]_/, ''); return id in SCENES || id in MORE ? id as PodiumId : undefined; };
