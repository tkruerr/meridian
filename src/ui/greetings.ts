// Fünf weitere Bräuche beim Staatsbesuch: der große Gong, die Ehrengarde mit Kitzeln in der Nase, der Freundschaftsbaum,
// der Begrüßungsroboter und das Standbild mit der viel zu großen Nase. Erst das Bild im Schlosshof (evening.ts, 1000 breit),
// darunter je drei Zettel (slipart.ts, 280 breit, Boden bei 118).

import { boss } from './cheek';
import { envoy } from './climb';
import { say, type Draw } from './dealart';
import { folk, hop, lawn } from './intern';
import { palace, print, sky } from './newsroom';
import { child } from './quiz';
import { box, line, oval } from './slips';

type Ctx = CanvasRenderingContext2D;
const INK = '#23283a', RED = '#d8583c';
const shape = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const ring = (c: Ctx, f: string, w: number, x: number, y: number, r: number): void => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, 6.29); c.stroke(); };
const at = (c: Ctx, x: number, y: number, k: number, a: number, f: () => void): void => { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); f(); c.restore(); };
/** Gong im Gestell, Mitte bei 0,0, Scheibe 60 groß; q: wie stark er gerade schwingt */
const gong = (c: Ctx, t: number, q: number): void => {
  for (const d of [-1, 1]) { line(c, '#7a3428', 11, d * 82, 92, d * 82, -84); box(c, '#5c2820', d * 82 - 22, 86, 44, 12, 4); } shape(c, '#a8483a', -108, -78, -96, -98, 96, -98, 108, -78); for (const d of [-1, 1]) line(c, '#e8c878', 3, d * 34, -80, d * 30, -48);
  at(c, 0, 0, 1, 0.05 * q * Math.sin(t * 22), () => { oval(c, '#a87420', 0, 3, 62, 62); oval(c, '#e8b440', 0, 0, 60, 60); ring(c, '#c08a28', 4, 0, 0, 44); oval(c, '#f8dc80', 0, 0, 20, 20); oval(c, 'rgba(255,255,255,.5)', -24, -28, 14, 8, -0.7); });
  if (q > 0) for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; ring(c, `rgba(255,220,120,${0.8 * (1 - u) * q})`, 5, 0, 0, 64 + 60 * u); }
};
const mallet = (c: Ctx, x: number, y: number, a: number, k: number): void => at(c, x, y, k, a, () => { line(c, '#8a5438', 8, 0, 0, 0, -70); oval(c, '#f4ece0', 0, -84, 19, 17); oval(c, RED, 0, -84, 19, 5); });
/** Bärenfellmütze, unterer Rand bei 0,0 */
const fur = (c: Ctx, x: number, y: number, k: number, a = 0): void => at(c, x, y, k, a, () => { box(c, '#1c1a24', -19, -46, 38, 50, 17); for (let i = 0; i < 6; i++) line(c, '#3a3648', 2, -13 + i * 5, -36 + (i % 2) * 8, -14 + i * 5, -26 + (i % 2) * 8); box(c, '#ffd36b', -17, -2, 34, 5, 2); });
const sapling = (c: Ctx, x: number, y: number, k: number, t: number, col: string): void => at(c, x, y, k, 0.03 * Math.sin(t * 1.7), () => { line(c, '#8a5a38', 7, 0, 0, 0, -78); for (const [a, b, d] of [[-24, -66, -0.6], [24, -78, 0.6], [-16, -96, -0.9], [18, -104, 0.9], [0, -118, 0]] as const) { line(c, '#8a5a38', 3, 0, b + 20, a * 0.8, b); oval(c, '#6ab04c', a, b, 19, 12, d); oval(c, '#9ad46c', a - 3, b - 3, 8, 4, d); } shape(c, col, 0, -44, -20, -56, -20, -34); shape(c, col, 0, -44, 20, -56, 20, -34); oval(c, '#ffd36b', 0, -44, 5, 5); });
const spoon = (c: Ctx, x: number, y: number, k: number, a: number): void => at(c, x, y, k, a, () => { line(c, '#c8d0dc', 4, 0, 0, 0, 26); oval(c, '#e8eef6', 0, -5, 7, 9); });
/** Blechkasten mit Lämpchen, Füße bei 0,0, etwa 150 hoch; mad: Rauch und wirre Augen */
const robot = (c: Ctx, x: number, y: number, k: number, t: number, col: string, mad = false): void => at(c, x, y, k, mad ? 0.06 * Math.sin(t * 17) : 0, () => {
  for (const d of [-1, 1]) { oval(c, INK, d * 20, -5, 14, 9); line(c, '#8a96a8', 11, d * 35, -72, d * 58, -58 - 26 * Math.abs(Math.sin(t * 3 + d))); oval(c, '#5c6878', d * 60, -60 - 27 * Math.abs(Math.sin(t * 3 + d)), 9, 9); } box(c, '#a8b4c4', -38, -90, 76, 80, 10); box(c, '#c8d2de', -30, -82, 60, 40, 6); for (let i = 0; i < 3; i++) oval(c, Math.floor(t * 4) % 3 === i ? '#ffe27a' : ['#d8583c', '#4ca86c', '#4c88c8'][i], -18 + i * 18, -26, 6, 6); shape(c, col, -14, -62, 0, -52, -14, -42); shape(c, col, 14, -62, 0, -52, 14, -42);
  line(c, '#8a96a8', 9, 0, -88, 0, -98); box(c, '#b8c4d2', -34, -146, 68, 50, 12); box(c, '#1c2838', -26, -138, 52, 32, 7); for (const d of [-1, 1]) { if (mad) { line(c, '#ff7a5a', 3, d * 12 - 5, -130, d * 12 + 5, -120); line(c, '#ff7a5a', 3, d * 12 + 5, -130, d * 12 - 5, -120); } else oval(c, '#7af0c0', d * 12, -126, 5, 6); } c.strokeStyle = mad ? '#ff7a5a' : '#7af0c0'; c.lineWidth = 3; c.beginPath(); c.arc(0, mad ? -106 : -120, 9, mad ? 3.5 : 0.4, mad ? 5.9 : 2.74); c.stroke();
  line(c, '#8a96a8', 4, 0, -146, 0, -162); oval(c, RED, 0, -164, 6, 6); if (mad) for (let i = 0; i < 4; i++) { const u = (t * 0.6 + i / 4) % 1; oval(c, `rgba(90,90,110,${0.6 * (1 - u)})`, 22 + 16 * Math.sin(i * 3), -150 - 60 * u, 8 + 14 * u, 7 + 12 * u); } });
/** Dein Standbild auf dem Sockel, Fuß bei 0,0, etwa 170 hoch */
const statue = (c: Ctx, x: number, y: number, k: number, chip = false): void => at(c, x, y, k, 0, () => {
  box(c, '#8a8c98', -46, -46, 92, 46, 3); box(c, '#a8aab6', -52, -54, 104, 12, 3); box(c, '#ffd36b', -24, -34, 48, 18, 2); shape(c, '#b8a07c', -44, -54, -36, -96, 36, -96, 44, -54); oval(c, '#c8b08c', 0, -124, 29, 34); c.fillStyle = '#9a825c'; c.beginPath(); c.ellipse(0, -136, 31, 26, 0, Math.PI, 0); c.fill(); for (const d of [-1, 1]) { oval(c, '#6c5838', d * 11, -128, 3.4, 4); line(c, '#8a7048', 3, d * 5, -138, d * 17, -140); } c.strokeStyle = '#6c5838'; c.lineWidth = 3; c.beginPath(); c.arc(0, -106, 10, 0.3, 2.84); c.stroke();
  if (!chip) { oval(c, '#b89a70', 14, -118, 31, 15, 0.1); oval(c, '#dcc6a0', 22, -123, 12, 5); } else oval(c, '#dcc6a0', 0, -118, 6, 7); });

/** Der Brauch in der Mitte des Schlosshofs */
export function greetProp(c: Ctx, id: string, t: number, col: string, good?: boolean): void {
  if (id === 'gong') { at(c, 500, 238, 0.98, 0, () => gong(c, t, good === undefined ? 0.25 : 1)); mallet(c, 408, 330, 0.5 + 0.06 * Math.sin(t * 2.4), 0.9); }
  else if (id === 'guard') for (const [i, x] of [404, 500, 596].entries()) { const tick = i === 1 ? 0.07 * Math.sin(t * 9) : 0, y = 350; at(c, x, y, 1.25, tick, () => { child(c, 0, 0, 1, i + 1, i === 1 ? t : 0, i === 1 ? 'oh' : 'calm'); box(c, '#c8303c', -15, -38, 30, 33, 6); line(c, '#fff', 3, 0, -36, 0, -8); fur(c, 0, -66, 1.05); }); if (i === 1) { const u = t % 1.4; at(c, x + 30 + 8 * Math.sin(t * 3), y - 150 + 40 * u, 1, 0.5 + 0.4 * Math.sin(t * 4), () => { oval(c, '#fff6e2', 0, 0, 17, 5); line(c, '#c8b48a', 1.6, -20, 0, 14, 0); }); } }
  else if (id === 'tree') { oval(c, '#7a5434', 500, 340, 74, 17); oval(c, '#4a3020', 500, 338, 50, 10); sapling(c, 500, 338, 1.3, t, col); shape(c, '#8a6040', 566, 352, 604, 306, 646, 352); spoon(c, 604, 294 + 3 * Math.sin(t * 3), 1.5, 0.3); }
  else if (id === 'robot') robot(c, 500, 356, 1.12, t, col, good === false);
  else if (id === 'statue') { statue(c, 500, 362, 1.3); if (good === undefined) { for (const [x, w, h] of [[398, 46, 20], [440, 58, 28], [566, 50, 18], [610, 38, 14]] as const) { oval(c, '#e8dcc0', x, 366, w, h); oval(c, '#fff6e2', x - 4, 361, w * 0.8, h * 0.7); } } }
}

const court = (c: Ctx, t: number): void => { sky(c, t); palace(c, 142); }, garden = (c: Ctx, t: number): void => { sky(c, t); lawn(c); };
const shout = (c: Ctx, t: number, de: string, en: string, x = 142, y = 31, w = 74): void => print(c, say(de, en), x, y + 2 * Math.sin(t * 7), w, 17, undefined, RED);
const heart = (c: Ctx, x: number, y: number, k: number): void => { for (const d of [-1, 1]) oval(c, '#ff6a7a', x + d * 3 * k, y, 3.6 * k, 3.6 * k); shape(c, '#ff6a7a', x - 6.2 * k, y + 1.6 * k, x + 6.2 * k, y + 1.6 * k, x, y + 9 * k); };
const soldier = (c: Ctx, x: number, k: number, up = 0.05, oh = false, tilt = 0): void => at(c, x, 118, k, tilt, () => { folk(c, 0, 0, 1, 1, { coat: '#c8303c', up, oh }); fur(c, 0, -80, 0.8); });
/** Je Brauch drei Zettel: lachen, höflich, frech */
export const GREET_SLIPS: Record<string, Draw> = {
  'hello:gong_laugh': (c, t) => { court(c, t); at(c, 162, 82, 0.44, 0, () => gong(c, t, 0.4)); at(c, 100, 118, 1, 0.12 * Math.sin(t * 12), () => boss(c, 0, 0, 0.7, 0.9, { oh: true })); shout(c, t, 'DOOONG!', 'DOOONG!'); },
  'hello:gong_polite': (c, t) => { court(c, t); at(c, 160, 82, 0.44, 0, () => gong(c, t, 0.12)); boss(c, 98, 118, 0.7, 0.35); mallet(c, 116, 86, 0.75 + 0.06 * Math.sin(t * 2), 0.24); print(c, 'pling', 188, 34 + Math.sin(t * 2), 30, 12, undefined, '#5c4870'); heart(c, 126, 36, 1); },
  'hello:gong_bold': (c, t) => { court(c, t); at(c, 164, 82, 0.46, 0, () => gong(c, t, 1)); at(c, 92, 118 + hop(t, 6, 8), 1, 0.16, () => boss(c, 0, 0, 0.74, 0.95)); mallet(c, 114, 62 + hop(t, 6, 8), 0.8 + 0.4 * Math.sin(t * 6), 0.42); for (let i = 0; i < 5; i++) line(c, '#ffd45e', 3, 164 + 34 * Math.cos(i * 1.26 + t), 82 + 34 * Math.sin(i * 1.26 + t), 164 + 46 * Math.cos(i * 1.26 + t), 82 + 46 * Math.sin(i * 1.26 + t)); },
  'hello:guard_laugh': (c, t) => { court(c, t); soldier(c, 182, 0.72, 0.1, true, 0.05 * Math.sin(t * 11)); at(c, 108, 118, 1, 0.1, () => boss(c, 0, 0, 0.72, 0.8, { oh: true })); line(c, '#c8b48a', 1.6, 132, 66, 160, 62 + 2 * Math.sin(t * 9)); oval(c, '#fff6e2', 160, 62 + 2 * Math.sin(t * 9), 9, 3.4, -0.2); print(c, 'hihi', 150, 32 + 2 * Math.sin(t * 7), 34, 15, undefined, RED); },
  'hello:guard_polite': (c, t) => { court(c, t); soldier(c, 178, 0.72, 0.1); boss(c, 106, 118, 0.7, 0.45); at(c, 138, 72 + Math.sin(t * 2), 1, 0.12, () => { box(c, '#ffffff', -10, -9, 20, 18, 1); line(c, '#8ab8e0', 1.6, -7, -6, 7, -6); line(c, '#8ab8e0', 1.6, -7, 6, 7, 6); }); heart(c, 140, 38, 1.2); },
  'hello:guard_bold': (c, t) => { court(c, t); for (const [i, x] of [142, 172, 202].entries()) soldier(c, x, 0.56, 0.1, i === 1); at(c, 98, 118, 1, 0, () => { boss(c, 0, 0, 0.78, 0.95, { oh: true }); fur(c, 0, -62, 0.7); }); shout(c, t, 'STILLGESTANDEN!', 'ATTENTION!', 168, 37, 76); },
  'hello:tree_laugh': (c, t) => { garden(c, t); oval(c, '#7a5434', 158, 118, 26, 6); sapling(c, 158, 118, 0.62, t, '#e8b83c'); at(c, 104, 118, 1, 0, () => boss(c, 0, 0, 0.7, 0.8)); spoon(c, 120, 52, 0.9, 0.3 + 0.1 * Math.sin(t * 5)); print(c, say('Nachtisch?', 'Dessert?'), 130, 34 + Math.sin(t * 3), 72, 15, undefined, RED); },
  'hello:tree_polite': (c, t) => { garden(c, t); oval(c, '#7a5434', 146, 118, 28, 6); sapling(c, 146, 118, 0.66, t, '#e8b83c'); boss(c, 98, 118, 0.68, 0.4); envoy(c, 194, 118, 0.62, 0.4); at(c, 118, 82, 1, 0.5, () => { box(c, '#5cb0d8', -8, -7, 16, 14, 2); line(c, '#5cb0d8', 3, 7, 0, 16, -5); }); for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i / 4) % 1; oval(c, '#8ad0ff', 134 + 5 * u + i, 84 + 28 * u, 1.6, 2.6); } },
  'hello:tree_bold': (c, t) => { garden(c, t); const d = hop(t, 6, 6); oval(c, '#7a5434', 164, 118, 32, 8); for (let i = 0; i < 7; i++) { const u = (t * 0.9 + i / 7) % 1; oval(c, '#8a6040', 158 - 60 * u + i * 4, 108 - 90 * u * (1 - u) * 2, 4, 3); } sapling(c, 176, 118, 0.6, t, '#e8b83c'); at(c, 112, 118 + d, 1, 0.2, () => boss(c, 0, 0, 0.76, 0.2, { oh: true })); line(c, '#8a5438', 4, 128, 72 + d, 152, 104 + d); shape(c, '#8a96a8', 146, 100 + d, 158, 96 + d, 162, 114 + d, 154, 116 + d); },
  'hello:robot_laugh': (c, t) => { court(c, t); robot(c, 182, 118, 0.52, t, '#e8b83c'); at(c, 106, 118, 1, 0, () => boss(c, 0, 0, 0.7, 0.35 + 0.6 * Math.abs(Math.sin(t * 3)))); print(c, say('BIEP!', 'BEEP!'), 126, 36 + 2 * Math.sin(t * 7), 48, 16, undefined, RED); print(c, say('BIEP!', 'BEEP!'), 214, 44 - 2 * Math.sin(t * 7), 40, 12, undefined, '#4c6c9c'); },
  'hello:robot_polite': (c, t) => { court(c, t); robot(c, 182, 118, 0.52, 0.52, '#e8b83c'); boss(c, 104, 118, 0.72, 0.4); at(c, 142, 74 + Math.sin(t * 2), 1, 0, () => { line(c, '#f0c8a0', 5, -12, 2, -1, 0); line(c, '#8a96a8', 5, 12, 2, 1, 0); oval(c, '#5c6878', 2, 0, 4.4, 4.4); }); heart(c, 142, 40, 1.3); },
  'hello:robot_bold': (c, t) => { court(c, t); robot(c, 176, 118, 0.56, t, '#e8b83c', true); boss(c, 102, 118, 0.74, 0.3, { oh: true }); line(c, '#8a909c', 4, 122, 78, 146, 74 + 3 * Math.sin(t * 9)); ring(c, '#8a909c', 3, 149, 73 + 3 * Math.sin(t * 9), 4); for (let i = 0; i < 4; i++) { const a = i * 1.6 + t * 6; line(c, '#ffd45e', 2, 152 + 5 * Math.cos(a), 74 + 5 * Math.sin(a), 152 + 11 * Math.cos(a), 74 + 11 * Math.sin(a)); } },
  'hello:statue_laugh': (c, t) => { court(c, t); statue(c, 176, 120, 0.56); at(c, 104, 118, 1, 0.05 * Math.sin(t * 5), () => boss(c, 0, 0, 0.74, 0.8, { nose: true })); shout(c, t, 'HAHA!', 'HAHA!', 126, 34, 60); },
  'hello:statue_polite': (c, t) => { court(c, t); statue(c, 178, 120, 0.56); at(c, 104, 118, 1, 0.22 + 0.03 * Math.sin(t * 2), () => boss(c, 0, 0, 0.7, 0.05)); for (const [i, f] of ['#ff7a8a', '#ffd45e', '#c890e0'].entries()) { line(c, '#4c8c4c', 1.6, 140 + i * 5, 116, 138 + i * 6, 100); oval(c, f, 138 + i * 6, 98, 4, 4); } heart(c, 128, 40, 1.2); },
  'hello:statue_bold': (c, t) => { court(c, t); statue(c, 174, 120, 0.58, true); at(c, 106, 118, 1, 0, () => boss(c, 0, 0, 0.74, 0.75, { oh: true })); const q = 0.4 * Math.sin(t * 8); at(c, 124, 56, 1.15, 0.3 + q, () => { line(c, '#8a5438', 3.4, 0, 6, 0, -14); box(c, '#5c6878', -8, -20, 16, 8, 1); }); at(c, 158, 108 + hop(t, 4, 6), 0.42, t, () => { oval(c, '#b89a70', 0, 0, 31, 15); oval(c, '#dcc6a0', 8, -5, 12, 5); }); print(c, say('KLOCK!', 'BONK!'), 112, 34 + 2 * Math.sin(t * 8), 54, 15, undefined, RED); },
};
