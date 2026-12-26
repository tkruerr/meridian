// Andenken: Wer nach einer guten Antwort wiederkommt, lässt etwas da. Die letzten stehen in jeder Sprechstunde auf dem Schreibtisch.

import { guestGood, type GameState, type GuestId } from '../sim';

type Ctx = CanvasRenderingContext2D;
/** So viele haben Platz; Reihenfolge der Plätze (x auf der Bühne): die neuesten stehen dort, wo auch das Handy sie zeigt. */
export const GIFT_SPOTS = [424, 380, 768, 812, 856, 262] as const;
export const GIFT_Y = 432;

const box = (c: Ctx, f: string, x: number, y: number, w: number, h: number, r = 2): void => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const dot = (c: Ctx, f: string, x: number, y: number, r: number, ry = r): void => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 7); c.fill(); };
const line = (c: Ctx, f: string, w: number, ...p: number[]): void => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
const area = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const ring = (c: Ctx, f: string, w: number, x: number, y: number, r: number): void => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); };
const IVORY = '#f7ecd2', GOLD = '#e6b93f', RED = '#e8583f', INK = '#22304a', GREEN = '#4f8f6b', BLUE = '#5b8fb9', WOOD = '#8f5a34', STEEL = '#a9b4c2';
/** Bilderrahmen für Fotos und Zeichnungen, 30 breit. */
const frame = (c: Ctx, back: string): void => { box(c, GOLD, -16, -32, 32, 32); box(c, back, -13, -29, 26, 26, 1); };

/** Jedes Andenken steht mit der Unterkante auf 0 und ist rund 32 hoch. */
export const GIFT_ART: Record<GuestId, (c: Ctx) => void> = {
  baker: (c) => { for (const [x, y] of [[-8, -15], [8, -15], [0, -20]]) { dot(c, '#d9964a', x, y, 11, 8); line(c, '#f3cf8d', 2, x - 4, y - 3, x + 4, y - 5); } area(c, WOOD, -19, -13, 19, -13, 14, 0, -14, 0); line(c, '#c98d55', 2, -17, -8, 17, -8); },
  inventor: (c) => { box(c, INK, -10, -5, 20, 5); line(c, STEEL, 4, 0, -5, -7, -15, 2, -25); line(c, STEEL, 3, 2, -25, 10, -21); dot(c, GOLD, -7, -15, 4); dot(c, RED, 2, -26, 4.5); },
  child: (c) => { frame(c, '#bfe3f2'); dot(c, GOLD, 7, -23, 4); box(c, GREEN, -13, -10, 26, 7, 0); line(c, RED, 2.4, -5, -10, -5, -18); dot(c, RED, -5, -20, 3); line(c, INK, 2.4, 2, -10, 2, -15); dot(c, INK, 2, -17, 2.6); },
  veteran: (c) => { box(c, '#3a2230', -15, -30, 30, 30, 4); area(c, RED, -6, -27, 6, -27, 3, -15, -3, -15); dot(c, GOLD, 0, -11, 7); dot(c, '#fff1c4', 0, -11, 3); },
  farmer: (c) => { for (const x of [-9, 0, 9]) { line(c, '#c9992f', 2, x * 0.4, -12, x, -30); for (let i = 0; i < 4; i++) dot(c, GOLD, x + (i % 2 ? 2 : -2), -22 - i * 3.4, 2.4, 3); } area(c, BLUE, -9, -14, 9, -14, 7, 0, -7, 0); },
  teacher: (c) => { box(c, BLUE, -16, -7, 32, 7); box(c, RED, -13, -14, 27, 7); dot(c, '#d8432f', 0, -22, 8); line(c, WOOD, 2, 0, -29, 3, -34); dot(c, GREEN, 6, -32, 4, 2); },
  youth: (c) => { box(c, INK, -17, -6, 34, 4); dot(c, IVORY, -10, -2.6, 3); dot(c, IVORY, 10, -2.6, 3); dot(c, RED, 0, -19, 11); line(c, IVORY, 2, -10, -19, 10, -19); line(c, IVORY, 2, 0, -30, 0, -8); },
  doctor: (c) => { box(c, IVORY, -16, -24, 32, 24, 4); line(c, STEEL, 3, -6, -24, -6, -29, 6, -29, 6, -24); box(c, RED, -3, -20, 6, 16, 0); box(c, RED, -8, -15, 16, 6, 0); },
  rich: (c) => { box(c, '#1b1d2b', -12, -5, 24, 5); area(c, GOLD, -9, -30, 9, -30, 5, -14, -5, -14); box(c, GOLD, -2, -14, 4, 9, 0); ring(c, GOLD, 2, -10, -24, 4); ring(c, GOLD, 2, 10, -24, 4); },
  bridge: (c) => { box(c, WOOD, -19, -3, 38, 3); line(c, RED, 3, -18, -10, 18, -10); for (const x of [-9, 9]) line(c, RED, 3, x, -3, x, -28); c.strokeStyle = GOLD; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-18, -11); c.lineTo(-9, -27); c.quadraticCurveTo(0, -6, 9, -27); c.lineTo(18, -11); c.stroke(); },
  front: (c) => { for (const x of [-7, 6]) { box(c, x < 0 ? '#b7573f' : '#c7684b', x - 5, -29, 10, 22, 3); box(c, x < 0 ? '#b7573f' : '#c7684b', x - 5, -9, 16, 9, 4); box(c, IVORY, x - 5, -27, 10, 4, 1); } },
  mayor: (c) => { box(c, STEEL, -2, -8, 4, 8, 0); c.save(); c.translate(0, -20); c.rotate(-0.5); ring(c, GOLD, 4, 0, -7, 6); line(c, GOLD, 4, 0, -1, 0, 15); line(c, GOLD, 4, 0, 14, 6, 14); line(c, GOLD, 4, 0, 8, 5, 8); c.restore(); box(c, INK, -10, -4, 20, 4); },
  strike: (c) => { box(c, GOLD, -15, -14, 30, 5, 2); c.fillStyle = GOLD; c.beginPath(); c.arc(0, -13, 12, Math.PI, 0); c.fill(); box(c, '#fff1c4', -2, -26, 4, 13, 2); box(c, WOOD, -12, -9, 24, 9, 1); },
  fisher: (c) => { area(c, WOOD, -18, -10, 18, -10, 11, 0, -12, 0); line(c, IVORY, 2, 0, -10, 0, -33); area(c, IVORY, 2, -32, 15, -13, 2, -13); area(c, RED, -2, -28, -11, -13, -2, -13); },
  ruins: (c) => { area(c, '#c7713f', -8, -28, 8, -28, 6, -22, 13, -13, 6, 0, -6, 0, -13, -13, -6, -22); line(c, INK, 2, -11, -16, -6, -11, 0, -16, 6, -11, 11, -16); ring(c, '#c7713f', 2.4, -11, -21, 4); ring(c, '#c7713f', 2.4, 11, -21, 4); },
  club: (c) => { dot(c, IVORY, 0, -14, 14); dot(c, INK, 0, -14, 5); for (let i = 0; i < 5; i++) { const a = i * 1.257 - 1.57; line(c, INK, 1.6, Math.cos(a) * 5, -14 + Math.sin(a) * 5, Math.cos(a) * 11, -14 + Math.sin(a) * 11); dot(c, INK, Math.cos(a) * 11.6, -14 + Math.sin(a) * 11.6, 2.4); } },
  stars: (c) => { line(c, WOOD, 2.6, 0, -16, -9, 0); line(c, WOOD, 2.6, 0, -16, 9, 0); line(c, WOOD, 2.6, 0, -16, 0, 0); c.save(); c.translate(0, -19); c.rotate(-0.5); box(c, GOLD, -16, -4, 24, 8); box(c, BLUE, 8, -5.5, 8, 11); c.restore(); },
  hacker: (c) => { dot(c, '#ffd23f', 0, -9, 13, 9); dot(c, '#ffd23f', 6, -21, 8); area(c, RED, 13, -23, 20, -20, 13, -18); dot(c, INK, 8, -23, 1.6); line(c, '#d9a51f', 2, -8, -10, 0, -8); },
  granny: (c) => { box(c, '#e9e1d0', -13, -5, 26, 5); area(c, '#e9e1d0', -9, -5, -5, -20, 5, -20, 9, -5); area(c, '#e9e1d0', -9, -20, -10, -31, -5, -28, 0, -33, 5, -28, 10, -31, 9, -20); dot(c, GOLD, 0, -36, 3); line(c, RED, 3, -7, -22, 7, -22); },
  zoo: (c) => { dot(c, INK, 0, -15, 11, 15); dot(c, '#ffffff', 0, -12, 7, 11); dot(c, INK, 0, -30, 8); dot(c, '#ffffff', -3, -31, 2.2); dot(c, '#ffffff', 3, -31, 2.2); dot(c, INK, -3, -31, 1); dot(c, INK, 3, -31, 1); area(c, '#f29a2c', -3, -28, 3, -28, 0, -23); dot(c, '#f29a2c', -5, -1, 5, 2); dot(c, '#f29a2c', 5, -1, 5, 2); },
  clown: (c) => { dot(c, RED, 0, -13, 13); dot(c, '#ff8a7a', -4, -18, 4, 3); line(c, '#8f2020', 2, -5, -1, 5, -1); },
  postman: (c) => { box(c, '#f0c02c', -15, -30, 30, 30); box(c, '#c99a14', -15, -33, 30, 5); line(c, INK, 3, -9, -22, 9, -22); area(c, INK, -6, -9, 6, -9, 9, -13, 3, -14, 0, -17, -8, -15); },
  tram: (c) => { box(c, RED, -22, -22, 44, 17); box(c, '#fbf3dd', -22, -24, 44, 4); for (const x of [-16, -5, 6]) box(c, '#bfe0ee', x, -18, 9, 7); line(c, INK, 2, -4, -24, 4, -33); for (const x of [-13, 13]) dot(c, INK, x, -3, 4); },
  lotto: (c) => { for (const [x, y, f] of [[-10, -8, RED], [10, -8, '#3f8fc0'], [0, -24, GOLD]] as const) { dot(c, f, x, y, 9); dot(c, '#ffffff', x, y, 4.5); } },
  bees: (c) => { box(c, '#f0b030', -13, -24, 26, 24, 5); box(c, IVORY, -10, -17, 20, 11, 2); dot(c, INK, 1, -11.5, 4, 2.8); line(c, GOLD, 2, 0, -14, 0, -9); dot(c, 'rgba(255,255,255,.9)', -2, -15, 3, 2); box(c, RED, -14, -29, 28, 6, 2); },
  ghost: (c) => { c.fillStyle = IVORY; c.beginPath(); c.moveTo(-13, 0); c.lineTo(-13, -19); c.arc(0, -19, 13, Math.PI, 0); c.lineTo(13, 0); c.lineTo(8.7, -4); c.lineTo(4.3, 0); c.lineTo(0, -4); c.lineTo(-4.3, 0); c.lineTo(-8.7, -4); c.fill(); dot(c, INK, -4.5, -20, 2.2, 3); dot(c, INK, 4.5, -20, 2.2, 3); dot(c, INK, 0, -12.5, 2.4, 1.6); },
  snail: (c) => { dot(c, '#d8c08a', -1, -3, 17, 3.4); line(c, '#d8c08a', 6, 12, -4, 16, -14); line(c, '#d8c08a', 2, 15, -16, 13, -24); line(c, '#d8c08a', 2, 17, -16, 20, -23); dot(c, GOLD, -3, -14, 12); ring(c, WOOD, 2, -3, -14, 7.5); ring(c, WOOD, 2, -2, -13, 3); box(c, RED, -8, -31, 10, 5, 1); },
  twins: (c) => { frame(c, '#cfe6d0'); for (const d of [-5.5, 5.5]) { dot(c, '#e0ac80', d, -19, 4.4); dot(c, '#7a3a1c', d, -22.4, 4.6, 2.8); box(c, d < 0 ? RED : BLUE, d - 5, -14.5, 10, 11, 3); dot(c, INK, d - 1.5, -18.6, 0.8); dot(c, INK, d + 1.5, -18.6, 0.8); } },
  clock: (c) => { box(c, WOOD, -14, -28, 28, 28, 6); dot(c, IVORY, 0, -15, 10.5); for (let i = 0; i < 12; i++) dot(c, INK, 8.4 * Math.cos(i * 0.5236), -15 + 8.4 * Math.sin(i * 0.5236), 0.9); line(c, INK, 2, 0, -15, 0, -21); line(c, RED, 2, 0, -15, 5, -12); dot(c, GOLD, 0, -31, 3); },
  rooster: (c) => { line(c, INK, 2.6, 0, 0, 0, -12); line(c, INK, 2.2, -13, -7, 13, -7); dot(c, INK, -1, -18, 10, 6.5); area(c, INK, -8, -19, -18, -30, -13, -14); area(c, INK, 3, -20, 7, -30, 12, -28, 8, -16); dot(c, RED, 9, -31, 3.6, 2.6); area(c, GOLD, 11, -28.5, 16, -27, 11, -25.6); },
  river: (c) => { box(c, STEEL, -15, -14, 30, 12, 5); box(c, INK, -13, -9.6, 26, 5, 0); for (let i = 0; i < 7; i++) box(c, i % 2 ? STEEL : IVORY, -11.6 + i * 3.5, -8.8, 2.4, 3.4, 0); line(c, GOLD, 2, 5, -19, 5, -29, 11, -27); dot(c, GOLD, 3, -19, 2.8, 2.2); },
  nurse: (c) => { area(c, BLUE, -8, -14, 8, -14, 6, 0, -6, 0); for (const [x, y, f] of [[-8, -24, '#fff'], [1, -28, '#ffe08a'], [9, -23, '#fff']] as const) { line(c, GREEN, 2, 0, -13, x, y); for (let i = 0; i < 6; i++) dot(c, f, x + Math.cos(i * 1.05) * 4, y + Math.sin(i * 1.05) * 4, 2.4); dot(c, GOLD, x, y, 2.4); } },
  cook: (c) => { box(c, STEEL, -14, -20, 28, 20, 4); box(c, '#cfd7e2', -16, -23, 32, 4, 2); dot(c, INK, 0, -26, 3); line(c, STEEL, 3, -14, -14, -19, -14); line(c, STEEL, 3, 14, -14, 19, -14); dot(c, RED, 0, -10, 4); },
  reporter: (c) => { box(c, INK, -17, -22, 34, 22, 4); box(c, INK, -6, -27, 12, 6, 2); box(c, '#8a6a4a', -17, -14, 34, 8, 0); dot(c, STEEL, 0, -11, 9); dot(c, '#2b4a78', 0, -11, 6); dot(c, '#fff', -2, -13, 1.8); },
  sister: (c) => { area(c, '#b8683f', -9, -10, 9, -10, 7, 0, -7, 0); line(c, GREEN, 2.4, 0, -10, 0, -32); for (const [x, y] of [[-7, -17], [7, -20], [-5, -27]]) { line(c, GREEN, 1.8, 0, y - 4, x, y); dot(c, RED, x, y + 1, 4.4); } dot(c, GREEN, 6, -30, 5, 3); },
  helmets: (c) => { c.fillStyle = GOLD; c.beginPath(); c.arc(0, -7, 14, Math.PI, 0); c.fill(); box(c, '#b98a22', -16, -8, 32, 4, 2); dot(c, '#b98a22', 0, -22, 3); dot(c, '#fff1c4', -5, -14, 3, 2); box(c, INK, -6, -4, 12, 4, 1); },
  runaway: (c) => { dot(c, '#b5651d', 0, -10, 12, 10); dot(c, '#f3cf8d', 0, -10, 7, 5.5); ring(c, '#b5651d', 3, 0, -10, 9); line(c, '#b5651d', 4, -9, -16, 7, -4); line(c, '#b5651d', 4, 9, -16, -7, -4); },
  courier: (c) => { box(c, IVORY, -17, -22, 34, 22, 2); line(c, '#c9b48a', 2, -16, -21, 0, -9, 16, -21); dot(c, RED, 0, -9, 4.6); },
  radio: (c) => { box(c, WOOD, -17, -22, 34, 22, 4); for (const y of [-17, -13, -9, -5]) line(c, '#5b3622', 2, -13, y, 1, y); dot(c, GOLD, 9, -14, 5); dot(c, INK, 9, -5, 2); line(c, STEEL, 1.8, 10, -22, 16, -35); },
  turncoat: (c) => { box(c, '#6b4a2f', -15, -5, 30, 5); dot(c, '#5b6b45', 0, -18, 11); for (let i = 0; i < 6; i++) line(c, '#b8c29a', 1.8, 0, -18, Math.cos(i * 1.047) * 8, -18 + Math.sin(i * 1.047) * 8); ring(c, '#b8c29a', 1.6, 0, -18, 9); },
  driver: (c) => { box(c, RED, -18, -20, 22, 15, 2); box(c, BLUE, 5, -16, 12, 11, 2); box(c, IVORY, 9, -14, 6, 5, 1); for (const x of [-11, -2, 11]) { dot(c, INK, x, -4, 4); dot(c, STEEL, x, -4, 1.6); } },
  lessons: (c) => { frame(c, '#2f4a3c'); line(c, IVORY, 1.8, -9, -22, 7, -22); line(c, IVORY, 1.8, -9, -17, 3, -17); dot(c, GOLD, 5, -9, 3); line(c, IVORY, 1.8, -9, -11, -2, -11); },
};
/** Andenken auf dem Tisch, das neueste zuerst. */
export const giftsOf = (s: GameState): GuestId[] => (s.guests?.met ?? []).filter((m) => m.done && guestGood(m.id, m.pick)).map((m) => m.id).reverse().slice(0, GIFT_SPOTS.length);
/** Die Andenken auf ihren Plätzen. */
export function drawGifts(c: Ctx, list: readonly GuestId[]): void { list.forEach((id, i) => put(c, id, GIFT_SPOTS[i], GIFT_Y, 1.15, 1)); }
/** Das neue Andenken wird groß vor den Gast gestellt; q läuft von 0 bis 1. */
export const showGift = (c: Ctx, id: GuestId, q: number): void => { if (q > 0) put(c, id, 596, 458 - (1 - q) * 46, 2.7, q); };
function put(c: Ctx, id: GuestId, x: number, y: number, z: number, a: number): void {
  c.save(); c.lineCap = c.lineJoin = 'round'; c.translate(x, y); c.globalAlpha = a; c.scale(z, z); dot(c, 'rgba(10,6,6,.35)', 0, 0, 19, 3.4); GIFT_ART[id](c); c.restore();
}
