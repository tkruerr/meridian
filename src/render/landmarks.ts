// Wahrzeichen berühmter Städte, aus der Nähe vor den Häusern. Maße in Bildpunkten, y zählt vom Boden nach oben.

import type { Graphics } from 'pixi.js';

const INK = 0x0b1624, IVORY = 0xf4efe3, SAND = 0xe3bd78, ROCK = 0xb9a88c, IRON = 0x8a6a4c, GOLD = 0xe8b93e, MINT = 0x79b0a2, BRICK = 0xb4583f, RED = 0xcf4a3a, STEEL = 0x9fb6c8, BLUE = 0x3f86a6, GLASS = 0x7fb7d6;

interface Pen {
  /** Fläche aus x,y-Paaren */
  p(color: number, ...v: number[]): void;
  /** Rechteck: Mitte x, Fuß y, Breite, Höhe */
  b(color: number, x: number, y: number, w: number, h: number): void;
  c(color: number, x: number, y: number, r: number): void;
  /** Linienzug mit Tuschekontur */
  l(color: number, w: number, ...v: number[]): void;
  /** Kuppel: Mitte x, Fuß y, Halbmesser, Höhe */
  d(color: number, x: number, y: number, r: number, h: number): void;
}

const pagoda = (k: Pen, body: number, roof: number, n: number, w: number) => {
  for (let i = 0, y = 0; i < n; i++, y += 4.2) { const q = w * (1 - i * 0.17); k.b(body, 0, y, q * 1.3, 3); k.p(roof, -q - 1.4, y + 3.4, -q * 0.7, y + 3, q * 0.7, y + 3, q + 1.4, y + 3.4, q * 0.55, y + 5, -q * 0.55, y + 5); }
};
const tower = (k: Pen, color: number, h: number, ball: number) => { k.p(color, -1.6, 0, 1.6, 0, 0.6, h * 0.7, -0.6, h * 0.7); k.l(INK, 0.6, 0, h * 0.7, 0, h); k.c(ball, 0, h * 0.66, 2.3); };
const temple = (k: Pen, w: number, n: number) => { k.b(IVORY, 0, 0, w * 2 + 2, 1.4); for (let i = 0; i < n; i++) k.b(IVORY, -w + 1 + (i * (2 * w - 2)) / (n - 1), 1.4, 1.3, 5); k.p(IVORY, -w - 0.8, 6.4, w + 0.8, 6.4, 0, 10); };

const MARKS: Record<string, (k: Pen) => void> = {
  Paris: (k) => { k.p(IRON, -7, 0, -4.4, 0, -1.8, 6, 1.8, 6, 4.4, 0, 7, 0, 2.6, 9, 1, 22, -1, 22, -2.6, 9); k.b(IRON, 0, 6.4, 7, 1.3); k.b(IRON, 0, 12, 4, 1.1); k.l(INK, 0.7, 0, 22, 0, 25); },
  London: (k) => { k.b(SAND, 0, 0, 4.4, 15); k.b(SAND, 0, 13, 5.6, 5.4); k.c(IVORY, 0, 15.7, 1.9); k.l(INK, 0.5, 0, 17, 0, 15.7, 1, 15.2); k.p(MINT, -2.8, 18.4, 2.8, 18.4, 0, 25); },
  Berlin: (k) => { k.b(SAND, 0, 0, 19, 1.2); for (let i = 0; i < 6; i++) k.b(SAND, -8 + i * 3.2, 1.2, 1.4, 6.4); k.b(SAND, 0, 7.6, 19, 2.6); k.b(MINT, 0, 10.2, 6, 1.4); k.p(MINT, -2.6, 11.6, 2.6, 11.6, 1.2, 14.4, 0, 13, -1.4, 14.4); },
  Rom: (k) => { k.p(SAND, -10, 0, 10, 0, 9.4, 8, 3, 8, -1, 12, -9.4, 12); for (let i = 0; i < 6; i++) { k.d(INK, -7.6 + i * 3, 1, 0.9, 2.4); if (i < 4) k.d(INK, -7.6 + i * 3, 6, 0.9, 2.4); } },
  Athen: (k) => { k.p(ROCK, -14, 0, 14, 0, 11, 3.4, -11, 3.4); k.p(IVORY, -9, 3.4, 9, 3.4, 9, 4.6, -9, 4.6); for (let i = 0; i < 6; i++) k.b(IVORY, -7.4 + i * 2.96, 4.6, 1.3, 4.6); k.p(IVORY, -9.6, 9.2, 9.6, 9.2, 0, 13); },
  Kairo: (k) => { k.p(0xc79a55, 2, 0, 16, 0, 9, 9.5); k.p(SAND, -14, 0, 8, 0, -3, 15); k.p(0xc79a55, -3, 15, 8, 0, 0, 0); },
  Moskau: (k) => { k.b(BRICK, 0, 0, 14, 5); k.b(BRICK, 0, 5, 4, 7); for (const [x, y, c] of [[-5.4, 5, MINT], [5.4, 5, GOLD], [0, 12, RED]] as const) { k.b(IVORY, x, y, 2.6, 2.4); k.d(c, x, y + 2.4, 2.2, 3.6); k.l(GOLD, 0.7, x, y + 6, x, y + 8.4); } },
  'New York City': (k) => { k.b(ROCK, 0, 0, 8, 4.4); k.b(ROCK, 0, 4.4, 5, 3); k.p(MINT, -2.6, 7.4, 2.6, 7.4, 1.5, 16, -1.5, 16); k.c(MINT, 0, 17.6, 1.5); k.p(MINT, -2.4, 18.4, 0, 21, 2.4, 18.4); k.l(MINT, 1.3, 1.2, 15, 3.4, 21); k.c(GOLD, 3.5, 22, 1.2); },
  Washington: (k) => { k.b(IVORY, 0, 0, 20, 4.6); temple(k, 4.6, 5); k.b(IVORY, 0, 8.4, 6, 3); k.d(IVORY, 0, 11.4, 3.6, 5); k.b(IVORY, 0, 16, 1.2, 2.4); },
  Peking: (k) => { k.b(BRICK, 0, 0, 20, 5); k.d(INK, 0, 0, 1.6, 3.4); k.p(GOLD, -11.6, 5.6, -9, 5, 9, 5, 11.6, 5.6, 7.6, 8, -7.6, 8); k.b(BRICK, 0, 8, 12, 2); k.p(GOLD, -8.4, 10.6, -6, 10, 6, 10, 8.4, 10.6, 4.4, 13.4, -4.4, 13.4); },
  Tokio: (k) => pagoda(k, IVORY, 0x7d3a34, 4, 5.4),
  Seoul: (k) => pagoda(k, RED, 0x3f6f68, 2, 7),
  Agra: (k) => { for (const x of [-10, 10]) { k.b(IVORY, x, 0, 1.6, 12); k.d(IVORY, x, 12, 1.3, 2); } k.b(IVORY, 0, 0, 13, 7); k.d(0x8fa3b5, 0, 0, 1.9, 5); k.d(IVORY, -4.6, 7, 1.7, 2.6); k.d(IVORY, 4.6, 7, 1.7, 2.6); k.d(IVORY, 0, 7, 3.6, 7); k.l(GOLD, 0.7, 0, 14, 0, 16.4); },
  'Neu-Delhi': (k) => { k.b(SAND, -4, 0, 3.4, 10); k.b(SAND, 4, 0, 3.4, 10); k.b(SAND, 0, 10, 12.6, 2.4); k.b(SAND, 0, 12.4, 9, 1.8); k.b(SAND, 0, 14.2, 5, 1.2); },
  Istanbul: (k) => { for (const x of [-9, 9]) { k.b(IVORY, x, 0, 1.4, 14); k.p(STEEL, x - 1, 14, x + 1, 14, x, 18); } k.b(ROCK, 0, 0, 15, 5); k.d(STEEL, -4.8, 5, 2.4, 2.6); k.d(STEEL, 4.8, 5, 2.4, 2.6); k.d(STEEL, 0, 5, 4.6, 6); k.l(GOLD, 0.7, 0, 11, 0, 13.4); },
  Jerusalem: (k) => { k.b(0x6fa3c0, 0, 0, 13, 5); k.b(0x6fa3c0, 0, 5, 7.4, 2); k.d(GOLD, 0, 7, 3.9, 5.4); k.l(GOLD, 0.7, 0, 12.4, 0, 14.6); },
  Sydney: (k) => { k.b(ROCK, 0, 0, 21, 2); for (const [x, h] of [[-9, 6], [-4.6, 9.4], [0.4, 12]]) k.p(IVORY, x, 2, x + 1, 2 + h * 0.6, x + 4.4, 2 + h, x + 5.6, 2 + h * 0.5, x + 5.8, 2); k.p(IVORY, 9.6, 2, 9, 5, 6.6, 7, 6.4, 2); },
  'San Francisco': (k) => { k.l(RED, 1.3, -15, 3, 15, 3); for (const x of [-7, 7]) k.b(RED, x, 0, 1.6, 15); k.l(RED, 0.8, -15, 5, -7, 15, -3.4, 7.4, 0, 5, 3.4, 7.4, 7, 15, 15, 5); },
  'Rio de Janeiro': (k) => { k.p(0x5f7f5a, -10, 0, 10, 0, 5, 7, 1.6, 11, -1.6, 11, -6, 6); k.b(IVORY, 0, 11, 2, 9); k.b(IVORY, 0, 16.4, 12, 1.7); k.c(IVORY, 0, 21, 1.3); },
  Dubai: (k) => { k.p(STEEL, -4, 0, 4, 0, 3, 9, 2, 9, 1.8, 18, 0.9, 18, 0, 30, -0.9, 21, -1.8, 21, -2, 13, -3, 13); },
  'Kuala Lumpur': (k) => { for (const x of [-3.6, 3.6]) { k.b(STEEL, x, 0, 4.2, 15); k.b(STEEL, x, 15, 2.8, 3); k.p(STEEL, x - 1.2, 18, x + 1.2, 18, x, 24); } k.b(IVORY, 0, 8, 3.4, 1.3); },
  Taipeh: (k) => { k.b(MINT, 0, 0, 6, 4); for (let i = 0; i < 5; i++) k.p(MINT, -2.2, 4 + i * 3, 2.2, 4 + i * 3, 3.2, 7 + i * 3, -3.2, 7 + i * 3); k.p(MINT, -1.2, 19, 1.2, 19, 0, 26); },
  Shanghai: (k) => { k.p(ROCK, -4, 0, -2.6, 0, -0.6, 6, 0.6, 6, 2.6, 0, 4, 0, 1, 10, -1, 10); k.b(ROCK, 0, 6, 1.8, 13); k.c(0xc0607a, 0, 7, 3); k.c(0xc0607a, 0, 17, 2.1); k.l(INK, 0.7, 0, 19, 0, 27); },
  Toronto: (k) => tower(k, ROCK, 28, RED),
  Riad: (k) => { k.p(STEEL, -4.4, 0, 4.4, 0, 3, 19, 1.6, 17, 1, 13, -1, 13, -1.6, 17, -3, 19); k.b(IVORY, 0, 18, 5.6, 1.2); },
  Seattle: (k) => { k.p(IVORY, -3.4, 0, -2, 0, -0.5, 9, 0.5, 9, 2, 0, 3.4, 0, 1, 17, -1, 17); k.p(IVORY, -5, 17.6, 5, 17.6, 2.6, 20, -2.6, 20); k.l(INK, 0.7, 0, 20, 0, 25); },
  'St. Louis': (k) => k.l(STEEL, 1.5, -8, 0, -7.2, 7, -4.6, 13, 0, 16, 4.6, 13, 7.2, 7, 8, 0),
  Barcelona: (k) => { for (const [x, h] of [[-6.4, 15], [6.4, 15], [-2.3, 20], [2.3, 20]]) { k.p(SAND, x - 1.8, 0, x + 1.8, 0, x + 1.3, h * 0.7, x, h, x - 1.3, h * 0.7); k.c(GOLD, x, h + 0.6, 0.8); } k.b(SAND, 0, 0, 14, 5); k.d(INK, 0, 0, 1.6, 3.6); },
  Brüssel: (k) => { const v = [[0, 16], [-5, 12.4], [5, 12.4], [0, 9], [-5, 6], [5, 6], [0, 2.4]]; for (const [a, b] of [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [2, 5], [3, 4], [3, 5], [4, 6], [5, 6], [0, 3], [3, 6]]) k.l(STEEL, 0.8, ...v[a], ...v[b]); for (const q of v) k.c(IVORY, q[0], q[1], 2); },
  Wien: (k) => { k.c(IVORY, 0, 10, 8.4); k.c(0x33475f, 0, 10, 7); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + 0.2, x = Math.cos(a) * 7.8, y = 10 + Math.sin(a) * 7.8; k.l(IVORY, 0.5, 0, 10, x, y); k.b(RED, x, y - 1, 2.2, 1.8); } k.l(IVORY, 1.1, -5, 0, 0, 10, 5, 0); },
  Prag: (k) => { k.b(SAND, 0, 0, 13, 5); k.d(INK, 0, 0, 1.4, 3.4); for (const x of [-4, 4]) { k.b(ROCK, x, 0, 3.6, 12); k.p(0x3d4a5e, x - 2.2, 12, x + 2.2, 12, x, 20); } },
  Budapest: (k) => { k.b(IVORY, 0, 0, 22, 5); for (const x of [-9, -5, 5, 9]) k.p(IVORY, x - 0.8, 5, x + 0.8, 5, x, 9.4); k.b(IVORY, 0, 5, 5.4, 3); k.d(BRICK, 0, 8, 3, 5); k.l(INK, 0.7, 0, 13, 0, 16); },
  Amsterdam: (k) => { k.p(BRICK, -3.4, 0, 3.4, 0, 2.2, 9, -2.2, 9); k.d(0x3d4a5e, 0, 9, 2.3, 2.6); for (const [x, y] of [[7, 5], [-7, -5], [5, -7], [-5, 7]]) k.l(IVORY, 1.3, 0, 10, x, 10 + y); k.c(GOLD, 0, 10, 0.9); },
  München: (k) => { k.b(BRICK, 0, 0, 10, 5); for (const x of [-3, 3]) { k.b(BRICK, x, 0, 3.4, 13); k.d(MINT, x, 13, 1.8, 3); } },
  Hamburg: (k) => { k.b(BRICK, 0, 0, 17, 6); for (let i = 0; i < 6; i++) k.b(INK, -6.6 + i * 2.64, 1.6, 0.6, 2.4); k.p(STEEL, -8.5, 6.8, 8.5, 6.8, 8.5, 12, 6.4, 13.4, 4, 11.6, 0.6, 14.6, -3, 12.6, -5.6, 15.4, -8.5, 18); },
  Frankfurt: (k) => { k.b(STEEL, -5.4, 0, 4, 15); k.p(BRICK, -7.4, 15, -3.4, 15, -5.4, 20); k.b(ROCK, 1.8, 0, 5, 18); k.b(ROCK, 0.6, 18, 2.4, 3); k.l(INK, 0.7, 0.6, 21, 0.6, 26); k.b(SAND, 7, 0, 3.4, 11); },
  Kapstadt: (k) => k.p(0x7f8a78, -18, 0, 18, 0, 13, 5, 11, 9.4, -11, 9.4, -13, 5),
  'Mexiko-Stadt': (k) => { for (let i = 0; i < 4; i++) k.b(i % 2 ? SAND : 0xcfa35f, 0, i * 2.7, 20 - i * 4.4, 2.7); k.b(BRICK, 0, 10.8, 4, 2.6); k.p(IVORY, -1.4, 0, 1.4, 0, 0.9, 10.8, -0.9, 10.8); },
  Cusco: (k) => { k.p(0x5f7f5a, -4, 0, 14, 0, 6, 16, 3, 13); for (let i = 0; i < 4; i++) k.b(ROCK, -5 + i, i * 2.2, 14 - i * 2.4, 2.2); },
  Bangkok: (k) => { k.b(IVORY, 0, 0, 14, 2.4); k.p(GOLD, -5.4, 2.4, 5.4, 2.4, 3.6, 7, 1.5, 10, 0, 23, -1.5, 10, -3.6, 7); },
  Singapur: (k) => { for (const x of [-7, 0, 7]) k.p(STEEL, x - 2.4, 0, x + 2.4, 0, x + 1.7, 12, x - 1.7, 12); k.p(IVORY, -11, 13.4, -9, 12, 10, 12, 13, 14.6, -11, 14.6); },
  Teheran: (k) => { k.p(IVORY, -8, 0, -4.6, 0, -2, 7, 2, 7, 4.6, 0, 8, 0, 3.4, 10, 2.8, 17, -2.8, 17, -3.4, 10); },
  'Sankt Petersburg': (k) => { k.b(IVORY, 0, 0, 18, 5); temple(k, 4, 4); k.b(IVORY, 0, 8, 5.6, 3); k.d(GOLD, 0, 11, 3.4, 5); k.l(GOLD, 0.7, 0, 16, 0, 19); },
  Kopenhagen: (k) => { k.b(BRICK, 0, 0, 12, 6); k.b(BRICK, 0, 6, 4, 4); k.p(MINT, -2.2, 10, 2.2, 10, 0.4, 22, -0.4, 22); },
  Kiew: (k) => { k.b(IVORY, 0, 0, 14, 7); for (const [x, y] of [[-5, 7], [5, 7], [0, 9]]) { k.b(IVORY, x, y - 1, 2.6, 2); k.d(GOLD, x, y + 1, 2.3, 4); k.l(GOLD, 0.7, x, y + 5, x, y + 7.4); } },
  // Europa
  Warschau: (k) => { k.b(SAND, 0, 0, 20, 5); for (const x of [-7.6, 7.6]) k.b(SAND, x, 5, 3, 3); k.b(SAND, 0, 5, 9, 9); k.b(SAND, 0, 14, 6, 6); for (const x of [-1.4, 1.4]) k.l(INK, 0.5, x, 7, x, 18); k.b(SAND, 0, 20, 3.4, 3); k.p(IRON, -1.2, 23, 1.2, 23, 0, 31); },
  Madrid: (k) => { k.b(IVORY, 0, 0, 22, 9); for (const [x, r, h] of [[-8.6, 1.1, 4], [-4.6, 1.6, 6], [0, 1.6, 6], [4.6, 1.6, 6], [8.6, 1.1, 4]]) k.d(INK, x, 0, r, h); k.b(IVORY, 0, 9, 9, 3); k.p(IVORY, -4.5, 12, 4.5, 12, 0, 15); },
  Lissabon: (k) => { k.b(ROCK, 0, 0, 20, 2); k.b(IVORY, -3, 2, 13, 5); k.b(IVORY, 4, 2, 7, 13); k.b(IVORY, 4, 15, 8.4, 2); k.b(IVORY, 4, 17, 5, 4); for (const x of [0.6, 7.4]) k.d(IVORY, x, 17, 0.9, 2); k.d(IVORY, -8.4, 7, 1, 2.2); k.d(INK, 4, 8, 1, 3); },
  Stockholm: (k) => { k.b(BRICK, -3, 0, 18, 7); for (let i = 0; i < 5; i++) k.d(INK, -10 + i * 3.4, 1, 0.9, 3); k.b(BRICK, 8, 0, 5.4, 18); k.b(IVORY, 8, 18, 4, 2.4); k.d(MINT, 8, 20.4, 2, 3); k.c(GOLD, 8, 24.6, 1); },
  Oslo: (k) => { k.p(IVORY, -15, 0, 14, 0, 9, 6, 4, 6, -6, 3); k.p(GLASS, -2, 4.6, 7, 6, 7, 10, 0, 10); k.p(IVORY, -3, 10, 9, 10, 7.6, 11.6, -1.6, 11.6); },
  Helsinki: (k) => { k.b(ROCK, 0, 0, 22, 2.4); k.b(IVORY, 0, 2.4, 15, 6); k.p(IVORY, -4.4, 8.4, 4.4, 8.4, 0, 11); for (const x of [-6, 6]) { k.b(IVORY, x, 8.4, 2.4, 2); k.d(MINT, x, 10.4, 1.5, 2.4); } k.b(IVORY, 0, 10.4, 5.4, 4); k.d(MINT, 0, 14.4, 3.2, 5); k.l(GOLD, 0.7, 0, 19.4, 0, 21.8); },
  Dublin: (k) => { k.l(IVORY, 1.6, -14, 2, 14, 2); k.l(IVORY, 1.6, 6, 2, 9, 9, 6, 18); for (const x of [-12, -9, -6, -3, 0, 3]) k.l(IVORY, 0.4, x, 2.6, 6 + (x + 12) * 0.16, 17 - (x + 12) * 0.55); },
  Mailand: (k) => { k.p(IVORY, -12, 0, 12, 0, 12, 5, 7, 8, 4, 11, 0, 15, -4, 11, -7, 8, -12, 5); for (const [x, y] of [[-12, 5], [-8, 7.6], [-4, 11], [0, 15], [4, 11], [8, 7.6], [12, 5]]) k.p(IVORY, x - 0.8, y - 1, x + 0.8, y - 1, x, y + 4.4); for (const x of [-7.4, 0, 7.4]) k.d(INK, x, 0, 1.3, 4); },
  Venedig: (k) => { k.b(BRICK, 4, 0, 4.6, 16); k.b(IVORY, 4, 16, 5.4, 3); k.p(MINT, 1.6, 19, 6.4, 19, 4, 26); k.p(BLUE, -15, 0, 14, 0, 14, 1.6, -15, 1.6); k.p(INK, -14, 5, -12.6, 2, -3, 2, -1, 4.6, -4, 3.2, -11.6, 3.2); k.l(IVORY, 1.6, -5.6, 3.6, -5.6, 7); k.c(RED, -5.6, 8.4, 1); },
  Bukarest: (k) => { k.b(IVORY, 0, 0, 28, 5); k.b(IVORY, 0, 5, 20, 4); k.b(IVORY, 0, 9, 11, 4); for (let i = 0; i < 7; i++) k.d(INK, -10.5 + i * 3.5, 0.8, 0.8, 3); for (let i = 0; i < 5; i++) k.d(INK, -7 + i * 3.5, 5.6, 0.7, 2.6); },
  Sofia: (k) => { k.b(IVORY, 0, 0, 18, 6); for (const [x, y, r, h] of [[-6.4, 6, 2.2, 2.4], [6.4, 6, 2.2, 2.4], [2, 8.4, 3.6, 4.4], [-3.4, 8, 2.4, 6]]) { k.b(IVORY, x, y - 1, r * 1.8, 2); k.d(x === -3.4 || x === 2 ? GOLD : MINT, x, y + 1, r, h); } k.d(INK, 0, 0, 1.4, 3.6); },
  Belgrad: (k) => { k.b(IVORY, 0, 0, 17, 7); for (const x of [-7.6, 7.6]) { k.b(IVORY, x, 0, 2.6, 13); k.d(MINT, x, 13, 1.5, 2.4); } k.d(MINT, -3.8, 7, 2.8, 2.8); k.d(MINT, 3.8, 7, 2.8, 2.8); k.b(IVORY, 0, 7, 7.4, 4); k.d(MINT, 0, 11, 4.6, 6); k.l(GOLD, 0.8, 0, 17, 0, 20.4); },
  Riga: (k) => { k.b(BRICK, 0, 0, 9, 7); k.b(BRICK, 0, 7, 5, 6); k.d(0x3d4a5e, 0, 13, 2.8, 3); k.b(BRICK, 0, 16, 2.4, 2); k.d(0x3d4a5e, 0, 18, 1.6, 2.4); k.p(0x3d4a5e, -0.6, 20.4, 0.6, 20.4, 0, 29); },
  Tallinn: (k) => { for (const [x, h] of [[-7, 9], [7, 11]]) { k.b(ROCK, x, 0, 6, h); k.p(BRICK, x - 4, h, x + 4, h, x, h + 7); } k.b(ROCK, 0, 0, 9, 6); k.d(INK, 0, 0, 2, 4.6); },
  Minsk: (k) => { k.b(STEEL, 0, 0, 16, 2); k.p(GLASS, -4, 2, 4, 2, 9, 7, 9, 14, 4, 19, -4, 19, -9, 14, -9, 7); k.l(IVORY, 0.7, -9, 7, 9, 7); k.l(IVORY, 0.7, -9, 14, 9, 14); k.l(IVORY, 0.7, -4, 2, -4, 19); k.l(IVORY, 0.7, 4, 2, 4, 19); },
  // Amerika
  Chicago: (k) => { k.b(0x33475f, 0, 0, 10, 12); k.b(0x33475f, -1.4, 12, 7, 6); k.b(0x33475f, 0, 18, 4, 6); for (const x of [-1.2, 1.2]) k.l(IVORY, 0.7, x, 24, x, 30); k.b(STEEL, 9, 0, 5, 14); },
  'Los Angeles': (k) => { k.p(0x6f7f56, -18, 0, 18, 0, 13, 7, 5, 10, -6, 9, -14, 5); for (let i = 0; i < 9; i++) k.b(IVORY, -10 + i * 2.5, 4 + Math.sin(i * 1.3) * 0.6, 1.7, 3); },
  Ottawa: (k) => { k.b(SAND, 0, 0, 22, 6); k.p(MINT, -11.6, 6, 11.6, 6, 9, 9, -9, 9); k.b(SAND, 0, 0, 5, 18); k.c(IVORY, 0, 14.6, 1.6); k.p(MINT, -3, 18, 3, 18, 0, 25); k.d(INK, 0, 0, 1.2, 3.6); },
  Montreal: (k) => { k.p(IVORY, -9, 0, 9, 0, 5, 3, -5, 3); k.p(IVORY, 4, 2, 9, 2, -4, 21, -8, 20); k.l(INK, 0.5, -5, 19.6, -9, 3); k.l(INK, 0.5, -5.6, 19.4, -2, 3); },
  Havanna: (k) => { k.b(IVORY, 0, 0, 24, 5); temple(k, 5, 5); k.b(IVORY, 0, 9, 6, 3); k.d(SAND, 0, 12, 3.6, 5.4); k.b(IVORY, 0, 17, 1.6, 2.4); },
  Brasília: (k) => { k.b(IVORY, 0, 0, 27, 2); k.d(IVORY, -8, 2, 4, 3.4); k.p(IVORY, 4, 6, 12, 6, 10, 2, 6, 2); for (const x of [-2, 1.4]) k.b(STEEL, x, 0, 2.6, 17); k.b(IVORY, -0.3, 9, 1.4, 1.6); },
  'São Paulo': (k) => { k.b(IVORY, 0, 0, 12, 9); k.b(IVORY, 0, 9, 8, 7); k.b(IVORY, 0, 16, 5, 4); k.b(IVORY, 0, 20, 2.4, 2.6); k.l(INK, 0.7, 0, 22.6, 0, 27); for (const x of [-2, 0, 2]) k.l(INK, 0.5, x, 2, x, 15); },
  'Buenos Aires': (k) => { k.b(ROCK, 0, 0, 9, 1.6); k.p(IVORY, -2.4, 1.6, 2.4, 1.6, 1.6, 23, -1.6, 23); k.p(IVORY, -1.6, 23, 1.6, 23, 0, 26); k.b(INK, 0, 20, 0.8, 1.4); },
  'Santiago de Chile': (k) => { k.p(0xd8dfe8, -20, 0, 20, 0, 14, 9, 9, 6, 4, 11, -3, 6, -10, 12, -15, 6); k.p(GLASS, -3, 0, 3, 0, 2.2, 22, -2.2, 22); k.p(IVORY, -2.2, 22, 2.2, 22, 1.4, 27, -1.4, 27); },
  // Afrika und Naher Osten
  Casablanca: (k) => { k.b(IVORY, 5, 0, 15, 6); k.p(MINT, -3, 6, 13, 6, 10, 9, 0, 9); k.b(SAND, -7, 0, 5.4, 20); k.b(MINT, -7, 16, 5.4, 2); k.b(SAND, -7, 20, 3, 4); k.p(MINT, -8.8, 24, -5.2, 24, -7, 27); k.d(INK, 5, 0, 1.8, 4); },
  Algier: (k) => { for (const d of [-1, 1]) k.p(IVORY, 9 * d, 0, 5.6 * d, 0, 1.6 * d, 10, 1.2 * d, 22, 2.6 * d, 22, 4 * d, 10); k.p(IVORY, -2, 0, 2, 0, 0, 22); k.b(STEEL, 0, 12, 5, 3); },
  Dakar: (k) => { k.p(0x7f8a5a, -16, 0, 16, 0, 8, 6, -8, 6); k.p(IRON, -3, 6, 3, 6, 2, 13, 3.4, 17, 0.8, 17.6, -1.4, 13); k.c(IRON, 2.6, 19.4, 1.5); k.l(IRON, 1.5, 2.4, 16.4, 8, 21.4); k.l(IRON, 1.3, 1, 16, -5, 12); k.c(IRON, 6.4, 23, 1.2); },
  Nairobi: (k) => { k.c(IRON, 0, 11, 6.2); k.b(SAND, 0, 0, 9, 19); for (const x of [-2.4, 0, 2.4]) k.l(INK, 0.5, x, 1, x, 18); k.b(SAND, 0, 19, 11.6, 3); k.l(INK, 0.7, 0, 22, 0, 26); k.d(SAND, -11, 0, 4, 5); },
  Johannesburg: (k) => { k.b(STEEL, -8, 0, 5, 12); k.b(ROCK, 8, 0, 5.4, 15); k.b(IVORY, 0, 0, 2.6, 20); k.p(IVORY, -2.6, 17, 2.6, 17, 3.4, 22, -3.4, 22); k.l(RED, 0.9, 0, 22, 0, 29); },
  Bagdad: (k) => { k.b(ROCK, 0, 0, 24, 2); k.p(0x4f9ab0, -9, 2, -1.4, 2, -1.8, 9, -3, 14, -5.4, 18.4, -8.6, 12, -9.6, 7); k.p(0x4f9ab0, 2.4, 2, 9.6, 2, 10.4, 7, 9.4, 12, 6, 18.4, 3.4, 13, 2.2, 8); k.c(GOLD, 0.6, 4.6, 1.3); },
  Damaskus: (k) => { k.b(SAND, 0, 0, 20, 6); k.p(BRICK, -6, 6, 6, 6, 0, 10); k.d(STEEL, 0, 9, 3.4, 4.6); for (const x of [-10, 10]) { k.b(SAND, x, 0, 3, 13); k.d(IVORY, x, 13, 1.4, 4); } k.d(INK, 0, 0, 1.6, 4); },
  Ankara: (k) => { k.b(ROCK, 0, 0, 26, 2.6); k.b(SAND, 0, 2.6, 21, 1.4); for (let i = 0; i < 8; i++) k.b(SAND, -8.4 + i * 2.4, 4, 1.2, 8); k.b(SAND, 0, 12, 20, 2.6); k.l(RED, 1.2, 13, 2, 13, 18); k.p(RED, 13, 18, 18, 17, 13, 14.6); },
  // Asien
  Mumbai: (k) => { k.b(SAND, 0, 0, 19, 11); k.d(INK, 0, 0, 2.8, 8); for (const x of [-6.6, 6.6]) k.d(INK, x, 0, 1.5, 5); for (const x of [-8.4, -3.6, 3.6, 8.4]) { k.b(SAND, x, 11, 1.8, 4); k.d(SAND, x, 15, 1.2, 1.8); } k.d(SAND, 0, 11, 2.6, 2.4); },
  Lahore: (k) => { k.b(ROCK, 0, 0, 16, 1.6); for (const x of [-3.6, 3.6]) k.p(IVORY, x - 2.4, 1.6, x + 2.4, 1.6, x * 0.4, 7); k.p(IVORY, -2, 3, 2, 3, 1.2, 21, -1.2, 21); k.b(IVORY, 0, 20, 4, 1.4); k.d(STEEL, 0, 21.4, 1.4, 2.8); },
  Islamabad: (k) => { k.p(0x5f7f5a, -20, 0, 20, 0, 12, 9, 3, 7, -8, 11); for (const x of [-11, 11]) k.p(IVORY, x - 0.9, 0, x + 0.9, 0, x, 19); k.p(IVORY, -9, 0, 9, 0, 0, 12); k.p(STEEL, -4.4, 0, 4.4, 0, 0, 12); k.c(GOLD, 0, 13, 0.8); },
  Kathmandu: (k) => { k.b(IVORY, 0, 0, 22, 2.4); k.d(IVORY, 0, 2.4, 8, 7); k.b(GOLD, 0, 9, 5, 4); for (const x of [-1.2, 1.2]) k.c(INK, x, 11.2, 0.5); k.p(GOLD, -2.6, 13, 2.6, 13, 0, 22); k.l(RED, 0.5, 0, 21, -12, 3); k.l(BLUE, 0.5, 0, 21, 12, 3); },
  Rangun: (k) => { k.b(IVORY, 0, 0, 20, 2); k.p(GOLD, -9, 2, 9, 2, 6.6, 6, 4.4, 8, 3.4, 13, 1.4, 17, 0, 27, -1.4, 17, -3.4, 13, -4.4, 8, -6.6, 6); for (const x of [-9.4, 9.4]) k.p(GOLD, x - 1.6, 2, x + 1.6, 2, x, 8); },
  Hanoi: (k) => { k.p(BLUE, -13, 0, 13, 0, 13, 1.6, -13, 1.6); k.b(0x5f7f5a, 0, 1.6, 15, 1.4); for (const [y, w] of [[3, 10], [8, 7.4], [12, 5]]) { k.b(SAND, 0, y, w, 4); for (const x of w > 6 ? [-w / 4, w / 4] : [0]) k.d(INK, x, y, 0.9, 2.6); } k.p(BRICK, -3.4, 16, 3.4, 16, 0, 19); },
  Jakarta: (k) => { k.p(IVORY, -3, 0, 3, 0, 9, 5.4, -9, 5.4); k.p(IVORY, -2, 5.4, 2, 5.4, 0.9, 21, -0.9, 21); k.b(IVORY, 0, 21, 4.4, 1.6); k.p(GOLD, -1.6, 22.6, 1.4, 22.6, 1.8, 25, 0.4, 28, -0.4, 25.6, -1.6, 25); },
  Ōsaka: (k) => { k.p(ROCK, -11, 0, 11, 0, 8.4, 5, -8.4, 5); for (const [y, w] of [[5, 7], [9, 5.4], [13, 3.8]]) { k.b(IVORY, 0, y, w * 1.9, 3); k.p(MINT, -w - 2, y + 2.8, w + 2, y + 2.8, w * 0.7, y + 5, -w * 0.7, y + 5); } k.l(GOLD, 0.9, -2.6, 18, -2.6, 20); k.l(GOLD, 0.9, 2.6, 18, 2.6, 20); },
  Pjöngjang: (k) => { k.p(STEEL, -13, 0, 13, 0, 1, 27, -1, 27); k.p(GLASS, -4.4, 0, 4.4, 0, 1, 27, -1, 27); k.p(IVORY, -1, 25, 1, 25, 0, 30); },
  'Xi’an': (k) => { for (let i = 0; i < 6; i++) { const w = 6.4 - i * 0.8; k.b(SAND, 0, 2 + i * 4, w * 2, 3.4); k.b(ROCK, 0, 5.2 + i * 4, w * 2 + 1.6, 0.9); k.d(INK, 0, 2 + i * 4, 0.8, 2.2); } k.b(ROCK, 0, 0, 16, 2); k.p(SAND, -1.4, 26, 1.4, 26, 0, 29); },
  // Hauptstädte kleinerer Länder
  Canberra: (k) => { k.p(0x7f9a62, -13, 0, 13, 0, 7, 4, -7, 4); k.b(IVORY, 0, 2, 13, 3.4); for (const x of [-4.6, -1.6, 1.6, 4.6]) k.b(INK, x, 2.4, 0.7, 2.2); k.l(STEEL, 1.1, -5.4, 5, -1.2, 14, 0, 15, 1.2, 14, 5.4, 5); k.l(STEEL, 0.8, 0, 14, 0, 22); k.p(BLUE, 0, 22, 5.4, 21.2, 5.4, 18, 0, 18.6); },
  Reykjavík: (k) => { for (let i = 5; i > 0; i--) for (const s of [-1, 1]) k.b(IVORY, s * i * 1.9, 0, 2, 13 - i * 2); k.p(IVORY, -2.4, 0, 2.4, 0, 2.4, 15, 0, 21, -2.4, 15); k.d(INK, 0, 0, 1, 3); k.b(INK, 0, 9, 0.8, 4); k.l(GOLD, 0.7, 0, 21, 0, 23.4); },
  Kuwait: (k) => { k.p(IVORY, -4.6, 0, -1.6, 0, -2.8, 24, -3.4, 24); k.c(MINT, -3.1, 10, 3.1); k.c(MINT, -3.1, 16.6, 1.9); k.p(IVORY, 3, 0, 5.6, 0, 4.6, 18, 4, 18); k.c(MINT, 4.3, 9, 2.6); },
  Ulaanbaatar: (k) => { k.b(IVORY, 0, 0, 15, 5); k.p(IVORY, -8.4, 5, 8.4, 5, 2, 9.6, -2, 9.6); k.b(BRICK, 0, 9.4, 3.4, 1.2); k.b(RED, 0, 0, 3, 4.2); k.l(GOLD, 0.8, -7.4, 3.6, -2.2, 3.6); k.l(GOLD, 0.8, 2.2, 3.6, 7.4, 3.6); },
  'Nur-Sultan': (k) => { k.p(IVORY, -4, 0, 4, 0, 1, 7, 1.2, 13, 4.4, 20, -4.4, 20, -1.2, 13, -1, 7); k.l(STEEL, 0.7, 0, 1, 0, 14); k.c(GOLD, 0, 20.6, 3.8); },
  'Abu Dhabi': (k) => { for (const x of [-11, 11]) { k.b(IVORY, x, 0, 1.7, 14); k.b(IVORY, x, 14, 1.1, 3); k.d(GOLD, x, 17, 0.9, 1.8); } k.b(IVORY, 0, 0, 18, 5.4); for (const x of [-6.4, -3.2, 0, 3.2, 6.4]) k.d(0x8fa3b5, x, 0, 1, 3.6); k.d(IVORY, -6, 5.4, 2.5, 3.6); k.d(IVORY, 6, 5.4, 2.5, 3.6); k.d(IVORY, 0, 5.4, 4, 6.4); k.l(GOLD, 0.7, 0, 11.8, 0, 14); },
  Dhaka: (k) => { k.b(ROCK, -6.4, 0, 6, 9); k.b(ROCK, 6.4, 0, 6, 9); k.b(ROCK, 0, 0, 8.6, 12); k.c(INK, -6.4, 5.2, 1.8); k.c(INK, 6.4, 5.2, 1.8); k.p(INK, -2.2, 3, 2.2, 3, 0, 8.6); k.b(BLUE, 0, 0, 19.6, 1.1); },
  'Phnom Penh': (k) => { k.b(ROCK, 0, 0, 21, 3.4); for (const [x, h] of [[-8, 6], [8, 6], [-4, 8.6], [4, 8.6], [0, 12]]) k.d(ROCK, x, 3.4, 1.9, h); k.b(INK, 0, 0, 1.8, 2.6); },
  Vientiane: (k) => { k.b(GOLD, 0, 0, 19, 2.4); for (const x of [-7.6, -5, 5, 7.6]) k.p(GOLD, x - 0.9, 2.4, x + 0.9, 2.4, x, 6.4); k.b(GOLD, 0, 2.4, 8.4, 2.4); k.p(GOLD, -3.4, 4.8, 3.4, 4.8, 2.4, 9, 1, 12, 0, 21, -1, 12, -2.4, 9); },
  Bratislava: (k) => { k.p(0x7f9a62, -13, 0, 13, 0, 9, 4, -9, 4); k.b(IVORY, 0, 4, 15, 7); k.p(BRICK, -8, 11, 8, 11, 6, 13.4, -6, 13.4); for (const x of [-7.4, 7.4]) { k.b(IVORY, x, 4, 3, 10); k.p(BRICK, x - 2, 14, x + 2, 14, x, 17.6); } for (const x of [-3.6, 0, 3.6]) k.b(INK, x, 6.6, 0.9, 2); },
  Bern: (k) => { k.b(MINT, 0, 0, 20, 5.4); for (const x of [-8.2, 8.2]) { k.b(MINT, x, 0, 3.4, 8); k.d(0x4f8a7a, x, 8, 1.7, 2.6); } k.b(MINT, 0, 5.4, 6.4, 3); k.d(0x4f8a7a, 0, 8.4, 3.6, 5.4); k.l(GOLD, 0.7, 0, 13.8, 0, 16); for (const x of [-5, -2.5, 0, 2.5, 5]) k.b(INK, x, 1.4, 0.8, 2.2); },
  Vatikanstadt: (k) => { k.b(IVORY, 0, 0, 20, 5.6); for (let i = 0; i < 7; i++) k.b(SAND, -8.4 + i * 2.8, 0, 1, 4.6); k.b(IVORY, 0, 5.6, 7.4, 3); k.d(STEEL, 0, 8.6, 3.9, 7); k.b(IVORY, 0, 15.2, 1.3, 1.8); k.l(GOLD, 0.7, 0, 17, 0, 19.6); k.d(STEEL, -6.4, 5.6, 1.4, 2.2); k.d(STEEL, 6.4, 5.6, 1.4, 2.2); },
  Colombo: (k) => { k.p(MINT, -2, 0, 2, 0, 1, 14, -1, 14); k.p(0xb06a9a, -1.4, 14, 1.4, 14, 5, 19, 2.4, 18.4, 0, 21, -2.4, 18.4, -5, 19); k.l(INK, 0.7, 0, 21, 0, 26); },
  Baku: (k) => { k.b(ROCK, 0, 0, 20, 1.4); for (const [x, h, s] of [[-6.4, 15, 1], [6.4, 15, -1], [0, 20, 1]]) k.p(x ? 0x5b8fb0 : GLASS, x - 2.6, 1.4, x + 2.6, 1.4, x + 3, h * 0.45, x + s * 1.4, h, x - 2.4, h * 0.6); },
  Zagreb: (k) => { k.b(SAND, 0, 0, 11, 9); k.p(SAND, -3, 9, 3, 9, 0, 13); k.c(INK, 0, 7, 1.3); k.d(INK, 0, 0, 1.3, 3.4); for (const x of [-4.6, 4.6]) { k.b(SAND, x, 0, 3, 13); k.p(IVORY, x - 1.6, 13, x + 1.6, 13, x, 22); } },
  Vilnius: (k) => { k.p(0x7f9a62, -12, 0, 12, 0, 6, 6, -6, 6); k.b(BRICK, 0, 6, 6, 5); k.b(BRICK, 0, 11, 4.6, 4); k.b(INK, 0, 7.6, 1, 2); k.b(INK, 0, 12.2, 1, 1.6); k.l(INK, 0.6, 0, 15, 0, 21); k.p(GOLD, 0, 21, 5, 21, 5, 19.7, 0, 19.7); k.p(0x4f8a5a, 0, 19.7, 5, 19.7, 5, 18.4, 0, 18.4); k.p(RED, 0, 18.4, 5, 18.4, 5, 17.1, 0, 17.1); },
  Yamoussoukro: (k) => { k.b(IVORY, 0, 0, 22, 4.4); for (let i = 0; i < 9; i++) k.b(SAND, -9.6 + i * 2.4, 0, 0.8, 3.8); k.b(IVORY, 0, 4.4, 10, 3); k.d(0xa9b8c6, 0, 7.4, 5.4, 8); k.b(IVORY, 0, 15, 1.4, 2); k.l(GOLD, 0.8, 0, 17, 0, 20.4); },
  Accra: (k) => { k.b(IVORY, 0, 0, 20, 1.6); for (const x of [-8, -2.8, 2.8, 8]) k.b(IVORY, x, 1.6, 2.4, 8); k.b(IVORY, 0, 9.6, 20, 2.4); k.b(IVORY, 0, 12, 7, 1.6); k.p(INK, 0, 19.4, 0.8, 17, 3, 17, 1.3, 15.6, 1.9, 13.6, 0, 14.8, -1.9, 13.6, -1.3, 15.6, -3, 17, -0.8, 17); },
  Wellington: (k) => { k.b(ROCK, 0, 0, 13, 2.4); for (let i = 0; i < 4; i++) k.b(IVORY, 0, 2.4 + i * 1.9, 12 - i * 0.6, 1.9); k.p(0x9c7350, -5.4, 10, 5.4, 10, 3.6, 12.4, 1.6, 13.4, 1.2, 16, -1.2, 16, -1.6, 13.4, -3.6, 12.4); k.l(INK, 0.6, 0, 16, 0, 19.4); },
  Luxemburg: (k) => { k.p(SAND, -14, 0, -14, 10, 14, 10, 14, 0, 11.6, 0, 11.6, 5.4, 9.6, 7, 7.6, 5.4, 7.6, 0, 6, 0, 4.4, 4.6, 0, 7, -4.4, 4.6, -6, 0, -7.6, 0, -7.6, 5.4, -9.6, 7, -11.6, 5.4, -11.6, 0); k.b(IVORY, 0, 10, 29, 1.4); },
  Bogotá: (k) => { k.p(0x5f7f5a, -13, 0, 13, 0, 6, 9, 0, 13, -5, 9); k.b(IVORY, 0, 12, 7, 4); k.p(BRICK, -4.2, 16, 4.2, 16, 0, 18.4); k.b(IVORY, 4.4, 12, 2.4, 7.4); k.p(BRICK, 2.8, 19.4, 6, 19.4, 4.4, 22); },
  Quito: (k) => { k.b(ROCK, 0, 0, 15, 7); k.c(INK, 0, 6.4, 1.6); k.d(INK, 0, 0, 1.4, 3.6); for (const x of [-5.4, 5.4]) { k.b(ROCK, x, 0, 3.6, 14); k.b(INK, x, 9.4, 1.1, 2.6); k.p(STEEL, x - 2, 14, x + 2, 14, x, 20.6); } },
  Lima: (k) => { k.b(SAND, 0, 0, 12, 8); k.p(SAND, -3.4, 8, 3.4, 8, 0, 11); k.d(INK, 0, 0, 1.5, 4.4); for (const x of [-7, 7]) { k.b(SAND, x, 0, 4, 12); k.b(SAND, x, 12, 3, 3.4); k.d(ROCK, x, 15.4, 1.7, 2.6); k.b(INK, x, 8, 1, 2.4); } },
  Caracas: (k) => { for (const x of [-5.4, 5.4]) { k.b(STEEL, x, 0, 6.4, 20); for (let i = 0; i < 5; i++) k.b(INK, x, 2.4 + i * 3.6, 4.6, 1); k.b(IVORY, x, 20, 4.4, 1.6); } k.b(ROCK, 0, 0, 20, 1.6); },
  Montevideo: (k) => { k.b(ROCK, 0, 0, 13, 9); for (let i = 0; i < 4; i++) k.b(INK, -4.5 + i * 3, 1, 1.4, 5.6); k.b(ROCK, 0, 9, 7, 6); k.d(ROCK, 0, 15, 2.8, 5.4); for (const x of [-5.4, 5.4]) k.d(ROCK, x, 9, 1.2, 2.6); k.l(INK, 0.6, 0, 20.4, 0, 23.6); },
  'Panama-Stadt': (k) => { k.p(STEEL, -8.6, 0, -4.6, 0, -4.6, 15, -8.6, 13); k.p(STEEL, 4.6, 0, 8.6, 0, 8.6, 11, 4.6, 13); k.p(0x4f9a8f, -2.6, 0, 2.6, 0, 3, 6, 1.6, 11, 2.6, 17, 0, 22, -2.4, 16, -1.4, 11, -3, 6); },
  'Santo Domingo': (k) => { k.p(ROCK, -12, 0, 12, 0, 10, 4, 5, 5, 4, 8, -4, 8, -5, 5, -10, 4); k.b(INK, 0, 0, 2.4, 4); k.l(GOLD, 0.9, 0, 8, 0, 15); k.l(GOLD, 0.9, -2.4, 12.4, 2.4, 12.4); },
  Tunis: (k) => { k.b(IVORY, 0, 0, 17, 5.4); for (const x of [-5.6, -2.4]) k.d(BLUE, x, 0, 1.1, 3.8); k.b(SAND, 5, 0, 5, 14); k.b(SAND, 5, 14, 2.8, 3); k.p(MINT, 3, 17, 7, 17, 5, 20.4); k.b(INK, 5, 9.4, 1.4, 2.6); k.d(IVORY, -4, 5.4, 2.8, 3.4); },
  Rabat: (k) => { k.b(BRICK, -5, 0, 7, 14); k.b(BRICK, -5, 14, 7, 1.2); for (const x of [-7, -5, -3]) k.b(INK, x, 8, 0.9, 3.4); for (const x of [1.4, 4.4, 7.4, 10.4]) k.b(IVORY, x, 0, 1.2, 4.4); k.b(IVORY, 6, 4.4, 11, 1); k.p(MINT, 1.6, 5.4, 10.4, 5.4, 6, 9); },
  'Addis Abeba': (k) => { k.b(IVORY, 0, 0, 5, 3); k.p(IVORY, -1.6, 3, 1.6, 3, 1.1, 20, -1.1, 20); k.p(RED, 0, 26, 1, 23.2, 3.6, 23.2, 1.5, 21.6, 2.2, 19, 0, 20.6, -2.2, 19, -1.5, 21.6, -3.6, 23.2, -1, 23.2); k.b(ROCK, -7, 0, 5, 4.4); k.b(ROCK, 7, 0, 5, 4.4); },
  Abuja: (k) => { k.b(IVORY, 0, 0, 16, 5); for (const x of [-10, 10]) { k.b(IVORY, x, 0, 1.6, 14); k.p(GOLD, x - 1, 14, x + 1, 14, x, 18); } k.d(GOLD, 0, 5, 5.6, 7.4); k.l(GOLD, 0.7, 0, 12.4, 0, 15); for (const x of [-5, 0, 5]) k.d(INK, x, 0, 1.2, 3.4); },
  Kinshasa: (k) => { k.p(ROCK, -3.6, 0, 3.6, 0, 1.7, 15, -1.7, 15); k.b(IVORY, 0, 15, 5.4, 2.4); k.b(ROCK, 0, 17.4, 2.4, 4); k.l(INK, 0.7, 0, 21, 0, 26); k.b(ROCK, 0, 0, 11, 2); },
  Kampala: (k) => { k.b(SAND, 0, 0, 15, 5.4); for (const x of [-5, -1.7, 1.7, 5]) k.d(INK, x, 0, 1, 3.4); k.d(0xb98a4a, -4.6, 5.4, 2.6, 3.4); k.d(0xb98a4a, 1, 5.4, 3.4, 5); k.b(SAND, 8.4, 0, 2, 17); k.d(0xb98a4a, 8.4, 17, 1.4, 2.6); },
  Khartum: (k) => { k.p(GLASS, -4.4, 0, 4.4, 0, 6, 6, 5, 13, 1.4, 19, -1.4, 19, -5, 13, -6, 6); k.l(INK, 0.6, -5.6, 7, 5.6, 7); k.l(INK, 0.6, -5, 13, 5, 13); k.l(INK, 0.6, 0, 0.6, 0, 18.6); },
  Taschkent: (k) => { k.p(STEEL, -7, 0, -5.4, 0, -0.9, 9, -0.9, 26, 0.9, 26, 0.9, 9, 5.4, 0, 7, 0, 2, 14, -2, 14); k.b(BLUE, 0, 14, 5.4, 2.4); k.l(INK, 0.6, 0, 26, 0, 30); },
  Aşgabat: (k) => { k.p(IVORY, -7.4, 0, -4.4, 0, -1.2, 9, 1.2, 9, 4.4, 0, 7.4, 0, 2.4, 13, -2.4, 13); k.b(IVORY, 0, 12, 4, 6); k.b(GOLD, 0, 18, 1.6, 4.6); k.l(GOLD, 0.9, -2.6, 21.6, 2.6, 21.6); },
  Tiflis: (k) => { k.p(0x7f9a62, -12, 0, 12, 0, 7, 3.4, -7, 3.4); k.b(SAND, 0, 3.4, 13, 6); k.p(SAND, -4, 9.4, 4, 9.4, 0, 12.4); k.b(SAND, 0, 11, 5.4, 5); k.p(GOLD, -3.4, 16, 3.4, 16, 0, 22); k.l(GOLD, 0.7, 0, 22, 0, 24.6); k.b(INK, 0, 4, 1.8, 3.4); },
  Jerewan: (k) => { for (let i = 0; i < 5; i++) k.b(i % 2 ? 0xc99a86 : 0xe0bba8, 0, i * 2.4, 22 - i * 3.6, 2.4); k.b(ROCK, 0, 12, 1.6, 11); k.p(GOLD, -1, 23, 1, 23, 0, 25.4); for (let i = 0; i < 4; i++) k.b(BLUE, 0, i * 2.4 + 0.5, 1.8, 1.2); },
  Manila: (k) => { k.b(ROCK, 0, 0, 18, 6); k.b(ROCK, 0, 6, 11, 4); k.p(ROCK, -5.5, 10, 5.5, 10, 0, 13.4); k.d(INK, 0, 0, 1.6, 4); k.c(INK, 0, 9, 1.3); k.b(ROCK, -7, 0, 4, 14); k.p(STEEL, -9.2, 14, -4.8, 14, -7, 17); k.b(INK, -7, 9, 1.2, 2.6); },
  Beirut: (k) => { k.b(SAND, 0, 0, 17, 6.4); for (const x of [-10, 10]) { k.b(SAND, x, 0, 2, 17); k.p(BLUE, x - 1.2, 17, x + 1.2, 17, x, 21); } k.d(BLUE, -5.4, 6.4, 2.2, 3); k.d(BLUE, 5.4, 6.4, 2.2, 3); k.d(BLUE, 0, 6.4, 4.4, 6.6); k.l(GOLD, 0.7, 0, 13, 0, 15.4); },
};

/** Weltwunder stehen neben den größten Städten ihres Landes. */
const WONDER_MARKS: Record<string, (k: Pen) => void> = {
  expo: (k) => { k.b(ROCK, 0, 0, 12, 1.6); k.c(GLASS, 0, 9, 8); for (const x of [-3.4, 0, 3.4]) k.l(INK, 0.6, x * 0.6, 1.4, x, 9, x * 0.6, 16.6); k.l(INK, 0.6, -7.6, 6.4, 7.6, 6.4); k.l(INK, 0.6, -7.6, 11.6, 7.6, 11.6); k.p(RED, 0, 17, 5, 18.8, 0, 20.6); },
  canal: (k) => { k.p(BLUE, -10, 0, 10, 0, 7, 4, -7, 4); for (const x of [-8.6, 8.6]) { k.b(ROCK, x, 0, 3.4, 9); k.b(GOLD, x, 9, 4.2, 1.4); } k.b(BRICK, 0, 3.4, 9, 2.6); k.b(IVORY, -2, 6, 3, 3.4); k.b(GOLD, 2, 6, 3, 1.8); },
  seedvault: (k) => { k.p(IVORY, -11, 0, 11, 0, 7, 6, -1, 8, -8, 5); k.p(ROCK, -3.6, 0, 3.6, 0, 3.6, 12, 0.6, 13, -3.6, 13); k.b(GLASS, 0, 6.4, 4, 4.6); k.b(INK, 0, 0, 3, 4); },
  memorial: (k) => { k.b(ROCK, 0, 0, 11, 1.6); k.b(ROCK, 0, 1.6, 7, 1.6); k.p(IVORY, -2, 3.2, 2, 3.2, 1.2, 17, -1.2, 17); k.p(IVORY, -6, 21, -1, 18.4, 1, 18, 6, 22.4, 2.4, 21, 0, 20.4); k.c(GOLD, 0, 10, 1.7); },
  accelerator: (k) => { k.b(ROCK, 0, 0, 13, 2); k.c(STEEL, 0, 10, 8); k.c(0x14304a, 0, 10, 5.6); k.c(GOLD, 0, 10, 1.8); k.l(GOLD, 0.7, -4, 13, 4, 7); k.l(GOLD, 0.7, -4, 7, 4, 13); },
  skycity: (k) => { k.p(GLASS, -2.2, 0, 2.2, 0, 1.1, 20, -1.1, 20); k.p(IVORY, -9, 9, 9, 9, 6, 11.4, -6, 11.4); k.p(IVORY, -6.4, 15, 6.4, 15, 4, 17.2, -4, 17.2); k.l(INK, 0.7, 0, 20, 0, 25); for (const x of [-5, 5]) k.b(MINT, x, 11.4, 2, 1.6); },
  dome: (k) => { k.l(GLASS, 1.1, -11, 0, -10, 7, -6, 13, 0, 15.6, 6, 13, 10, 7, 11, 0); k.b(STEEL, 0, 0, 7, 3); k.p(IVORY, -5, 9.6, -3.6, 4.4, 1.6, 4, 4.6, 7.4); k.l(INK, 0.7, 0, 6, 2.6, 11.4); k.c(RED, 2.8, 11.8, 0.9); },
  telescope: (k) => { k.b(IVORY, 0, 0, 12, 6); k.d(STEEL, 0, 6, 6.2, 7.4); k.p(INK, 0.4, 8, 3, 7.2, 5, 12.6, 2.6, 13.6); k.l(GOLD, 2, 2, 9, 7.4, 18); },
};

export const LANDMARK_CITIES = Object.keys(MARKS), WONDER_MODELS = Object.keys(WONDER_MARKS);

interface Brush { fill(color: number): void; line(color: number, w: number): void }

/** Zeichnet mit beliebigem Pinsel (Pixi oder Canvas); Rückgabe ist die Höhe, 0 ohne Wahrzeichen. */
function paint(g: Pick<Graphics, 'moveTo' | 'lineTo' | 'rect' | 'arc' | 'bezierCurveTo' | 'closePath'> | CanvasRenderingContext2D, brush: Brush, begin: () => void, city: string, x: number, ground: number, u: number): number {
  const mark = MARKS[city] ?? WONDER_MARKS[city];
  if (!mark) return 0;
  let top = 0;
  const see = (y: number) => { top = Math.max(top, y); };
  const path = (v: number[]) => { begin(); for (let i = 0; i < v.length; i += 2) { see(v[i + 1]); const X = x + v[i] * u, Y = ground - v[i + 1] * u; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } };
  const body = (color: number) => { brush.fill(color); brush.line(INK, 0.8 * u); };
  mark({
    p: (color, ...v) => { path(v); g.closePath(); body(color); },
    b: (color, cx, y, w, h) => { see(y + h); begin(); g.rect(x + (cx - w / 2) * u, ground - (y + h) * u, w * u, h * u); body(color); },
    c: (color, cx, y, r) => { see(y + r); begin(); g.moveTo(x + (cx + r) * u, ground - y * u); g.arc(x + cx * u, ground - y * u, r * u, 0, Math.PI * 2); g.closePath(); body(color); },
    l: (color, w, ...v) => { if (color !== INK) { path(v); brush.line(INK, (w + 1.3) * u); } path(v); brush.line(color, w * u); },
    d: (color, cx, y, r, h) => {
      const X = x + cx * u, Y = ground - y * u, R = r * u, H = h * u;
      see(y + h); begin();
      g.moveTo(X - R, Y); g.bezierCurveTo(X - R * 1.25, Y - H * 0.75, X - R * 0.3, Y - H * 0.85, X, Y - H); g.bezierCurveTo(X + R * 0.3, Y - H * 0.85, X + R * 1.25, Y - H * 0.75, X + R, Y); g.closePath();
      body(color);
    },
  });
  return top * u;
}

/** Wahrzeichen auf der Karte. */
export const drawLandmark = (g: Graphics, city: string, x: number, ground: number, u: number): number =>
  paint(g, { fill: (color) => g.fill({ color }), line: (color, width) => g.stroke({ color, width, cap: 'round', join: 'round' }) }, () => {}, city, x, ground, u);

/** Wahrzeichen in der Stadtansicht. */
export function landmarkOn(c: CanvasRenderingContext2D, city: string, x: number, ground: number, u: number): number {
  const css = (n: number) => '#' + n.toString(16).padStart(6, '0');
  c.save(); c.lineCap = c.lineJoin = 'round';
  const h = paint(c, { fill: (n) => { c.fillStyle = css(n); c.fill(); }, line: (n, w) => { c.strokeStyle = css(n); c.lineWidth = w; c.stroke(); } }, () => c.beginPath(), city, x, ground, u);
  c.restore();
  return h;
}
