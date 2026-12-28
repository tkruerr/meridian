// Bildnisse der sechs Figuren der Kampagne, dazu ein Schattenriss für alle, die noch nicht aufgetreten sind.

import { blob, limb, poly, type Ctx } from '../render/scenes';
import { make } from './art';
import { plain as bare } from './tone';

const S = 96, INK = '#0c1423', GOLD = '#e6b93f', IVORY = '#f4efe3';
export type CastId = 'mara' | 'emil' | 'otto' | 'marshal' | 'voss' | 'seven' | 'fini' | 'trude' | 'mimi' | 'waldi' | 'rita' | 'bluff' | 'tilda' | 'knall' | 'lotte' | 'blip' | 'pia' | 'bird' | 'unknown';
interface Look { sky: [string, string]; skin: [string, string]; hair: string; cloth: string; brow: string; lips: string; w: number }
const LOOK: Record<CastId, Look> = {
  mara: { sky: ['#14283f', '#4f8a9a'], skin: ['#d9a47c', '#b57f5a'], hair: '#17151b', cloth: '#1d2836', brow: '#17151b', lips: '#93453c', w: 13.4 },
  emil: { sky: ['#33425a', '#d9b77c'], skin: ['#eec6a2', '#cd9d78'], hair: '#8a6a45', cloth: '#5a3440', brow: '#6e5233', lips: '#9a5548', w: 13.6 },
  otto: { sky: ['#263a33', '#b9a566'], skin: ['#dda985', '#b67f5e'], hair: '#c4c3bf', cloth: '#46543c', brow: '#a9a8a4', lips: '#8c4d40', w: 15.4 },
  marshal: { sky: ['#2a1420', '#c9502f'], skin: ['#e0b08c', '#b9825f'], hair: '#2b2522', cloth: '#2a2f38', brow: '#211c1a', lips: '#7c4035', w: 15 },
  voss: { sky: ['#1a1230', '#8a7fb0'], skin: ['#f2d8c4', '#d3b09a'], hair: '#e9e6df', cloth: '#f0ece2', brow: '#9c958a', lips: '#a3202c', w: 12.6 },
  seven: { sky: ['#1c2a26', '#8fa07a'], skin: ['#ecc9ab', '#c69b7b'], hair: '#dcdad4', cloth: '#4a5a4e', brow: '#c4c0b8', lips: '#93594c', w: 13 },
  fini: { sky: ['#1d4a52', '#f0b56a'], skin: ['#f3cba8', '#d69e76'], hair: '#b4502a', cloth: '#e0a02e', brow: '#8f3f22', lips: '#b55a4c', w: 12.8 },
  trude: { sky: ['#3a5f86', '#f2c48c'], skin: ['#efc9a8', '#cf9f7c'], hair: '#d9d6d2', cloth: '#a3405a', brow: '#a8a29c', lips: '#b23a3a', w: 13.6 },
  mimi: { sky: ['#1b1440', '#7a5fa8'], skin: ['#efc4a4', '#c9977a'], hair: '#23202c', cloth: '#2a2438', brow: '#17151b', lips: '#c0304a', w: 12.8 },
  rita: { sky: ['#4a2f1c', '#e8c27a'], skin: ['#c98f63', '#a06c45'], hair: '#2a1a16', cloth: '#2f7a78', brow: '#2a1a16', lips: '#b5403a', w: 13 },
  bluff: { sky: ['#1f2a18', '#9ab04a'], skin: ['#f0cdb0', '#cc9c7c'], hair: '#1c1712', cloth: '#5b2a6e', brow: '#1c1712', lips: '#8c4038', w: 12.6 },
  tilda: { sky: ['#241a4a', '#c08a4a'], skin: ['#e6b48c', '#bf8a66'], hair: '#c65a2a', cloth: '#3f5a52', brow: '#8a3a1a', lips: '#a8483c', w: 12.8 },
  knall: { sky: ['#123c3a', '#e0a84a'], skin: ['#f0c8a4', '#cd9a76'], hair: '#eeeae0', cloth: '#f3f0e6', brow: '#d8d3c6', lips: '#a8504a', w: 13.2 },
  lotte: { sky: ['#5a2f4a', '#f0b98a'], skin: ['#f2cdb0', '#d3a182'], hair: '#e8c25a', cloth: '#d2456a', brow: '#a8842e', lips: '#c92f4a', w: 12.8 },
  blip: { sky: ['#1a1248', '#6a7fd0'], skin: ['#58cbb0', '#2f8f7a'], hair: '#2f8f7a', cloth: '#3fae93', brow: '#2f8f7a', lips: '#1c5a4c', w: 14 },
  pia: { sky: ['#1f4a6a', '#f2b56a'], skin: ['#a8704a', '#85532f'], hair: '#1c1412', cloth: '#e8893a', brow: '#1c1412', lips: '#8c3a34', w: 12.8 },
  waldi: { sky: ['#2c3f4a', '#d8b070'], skin: ['#a8652f', '#8a4e22'], hair: '#5f3418', cloth: '#7d6a4a', brow: '#5f3418', lips: '#5f3418', w: 14 },
  bird: { sky: ['#1c3a34', '#e0b45a'], skin: ['#3fa45b', '#26733c'], hair: '#26733c', cloth: '#7d5a34', brow: '#26733c', lips: '#ffd34d', w: 14 },
  unknown: { sky: ['#0f1a2b', '#26384f'], skin: ['#0b1220', '#0b1220'], hair: '#0b1220', cloth: '#0b1220', brow: '#0b1220', lips: '#0b1220', w: 14 },
};
export const castHtml = (id: CastId, cls = ''): string => `<img class="portrait cast ${cls}" alt="" src="${make('cast-' + id, S, S, 2.5, (c) => draw(c, id), true)}">`;

const ell = (c: Ctx, x: number, y: number, rx: number, ry: number): void => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
/** Brustbild ohne Hintergrund für Filme, 96 breit und hoch */
export const castBust = (c: Ctx, id: CastId): void => bare(c, () => draw(c, id, true));
function draw(c: Ctx, id: CastId, plain = false): void {
  const l = LOOK[id], w = l.w, X = 48, hidden = id === 'unknown';
  if (!plain) {
  const g = c.createLinearGradient(0, 0, 0, S); g.addColorStop(0, l.sky[0]); g.addColorStop(1, l.sky[1]);
  c.fillStyle = g; c.fillRect(0, 0, S, S);
  if (!hidden) blob(c, id === 'marshal' ? '#ffb46a' : '#ffeec4', X + 14, 40, 52, 0.4);
  // Der Nullmeridian steht hinter allen
  c.strokeStyle = 'rgba(255,240,205,.3)'; c.lineWidth = 0.9; for (const rx of [14, 29, 41]) { c.beginPath(); c.ellipse(X, 44, rx, 41, 0, 0, 7); c.stroke(); }
  c.strokeStyle = 'rgba(230,185,63,.7)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(X, 0); c.lineTo(X, 30); c.stroke();
  }
  c.lineCap = 'round';
  if (id === 'waldi') { dackel(c, X); return; }
  if (id === 'blip') { visitor(c, X); return; }
  if (id === 'bird') { admiral(c, X); return; }
  // Haar hinter dem Kopf
  c.fillStyle = l.hair;
  if (id === 'mara') { c.beginPath(); c.moveTo(X - w - 5, 34); c.quadraticCurveTo(X - w - 7, 62, X - w - 2, 66); c.lineTo(X + w + 2, 66); c.quadraticCurveTo(X + w + 7, 62, X + w + 5, 34); c.quadraticCurveTo(X, 6, X - w - 5, 34); c.fill(); }
  if (id === 'rita') for (const [x, y, r] of [[-16, 30, 8], [-20, 40, 8], [-18, 51, 7], [16, 30, 8], [20, 40, 8], [18, 51, 7], [0, 20, 14]]) ell(c, X + x, y, r, r);
  if (id === 'tilda') for (const [x, y, r] of [[-18, 24, 9], [-22, 35, 9], [-18, 47, 7], [18, 24, 9], [22, 35, 9], [18, 47, 7], [-9, 15, 10], [9, 15, 10], [0, 11, 9]]) ell(c, X + x, y, r, r);
  if (id === 'knall') for (const q of [-1, 1]) for (const [x, y, r] of [[16, 30, 7], [22, 26, 6], [20, 37, 8], [26, 34, 5], [18, 45, 6], [24, 43, 5]]) ell(c, X + q * x, y, r, r);
  if (id === 'lotte') { ell(c, X, 20, 17, 14); ell(c, X, 34, w + 5, 18); for (const q of [-1, 1]) ell(c, X + q * 16.5, 50, 5.4, 6.4); }
  if (id === 'pia') for (const q of [-1, 1]) for (const [x, y, r] of [[13, 36, 6], [16, 44, 6.4], [16, 53, 6], [14, 61, 5]]) ell(c, X + q * x, y, r, r);
  if (id === 'voss') { ell(c, X + 1, 16, 9, 7.5); ell(c, X, 34, w + 4, 17); }
  if (id === 'trude') { ell(c, X, 13, 8.5, 7.5); ell(c, X, 33, w + 4, 16); }
  if (id === 'fini') for (const q of [-1, 1]) { c.beginPath(); c.moveTo(X + q * (w - 1), 34); c.quadraticCurveTo(X + q * (w + 17), 30, X + q * (w + 13), 50); c.quadraticCurveTo(X + q * (w + 12), 60, X + q * (w + 17), 66); c.quadraticCurveTo(X + q * (w + 3), 62, X + q * (w + 3), 47); c.quadraticCurveTo(X + q * (w + 2), 41, X + q * (w - 1), 42); c.fill(); }
  // Schultern und Hals
  const bulk = id === 'otto' || id === 'marshal' ? 3 : 0;
  c.fillStyle = l.cloth; c.beginPath(); c.moveTo(7 - bulk, S); c.quadraticCurveTo(9 - bulk, 75, 35, 70); c.lineTo(61, 70); c.quadraticCurveTo(87 + bulk, 75, 89 + bulk, S); c.fill();
  c.fillStyle = l.skin[1]; poly(c, X - 8, 56, X + 8, 56, X + 9, 71, X, 78, X - 9, 71);
  if (!hidden) dress(c, id, l, X);
  // Kopf
  c.fillStyle = l.skin[1]; for (const q of [-1, 1]) ell(c, X + q * w, 45, 2.8, 4.6);
  c.fillStyle = l.skin[0]; const jaw = id === 'marshal' || id === 'otto' ? 3.4 : 0;
  const head = () => { c.beginPath(); c.moveTo(X - w, 30); c.lineTo(X - w, 47); c.quadraticCurveTo(X - w + 0.6, 60 + jaw * 0.4, X - 4 - jaw, 65); c.quadraticCurveTo(X, 67, X + 4 + jaw, 65); c.quadraticCurveTo(X + w - 0.6, 60 + jaw * 0.4, X + w, 47); c.lineTo(X + w, 30); c.quadraticCurveTo(X, 14, X - w, 30); };
  head(); c.fill();
  if (hidden) { c.fillStyle = l.hair; ell(c, X, 30, w + 2, 13); c.fillStyle = 'rgba(230,185,63,.85)'; c.font = '400 30px Marcellus, serif'; c.textAlign = 'center'; c.fillText('?', X, 55); return; }
  c.save(); head(); c.clip(); c.fillStyle = l.skin[1]; c.globalAlpha = 0.5; c.fillRect(X + w * 0.45, 20, 20, 50); poly(c, X - 20, 28, X + 20, 28, X + 20, 33, X - 20, 32); c.globalAlpha = 0.28; ell(c, X, 63, 9, 3); c.restore();
  face(c, id, l, X);
  hair(c, id, l, X, w);
}
/** Blip vom Planeten Plopp: runder Kopf, zwei Fühler, riesige Augen, Löffel als Orden */
function visitor(c: Ctx, X: number): void {
  c.strokeStyle = '#2f8f7a'; for (const q of [-1, 1]) { c.lineWidth = 3; c.beginPath(); c.moveTo(X + q * 9, 24); c.quadraticCurveTo(X + q * 11, 12, X + q * 20, 10); c.stroke(); } for (const q of [-1, 1]) { blob(c, '#ffe58a', X + q * 21, 10, 12, 0.6); c.fillStyle = '#ffd45a'; ell(c, X + q * 21, 10, 4.2, 4.2); }
  c.fillStyle = '#3fae93'; c.beginPath(); c.moveTo(16, S); c.quadraticCurveTo(20, 70, X, 70); c.quadraticCurveTo(76, 70, 80, S); c.fill(); c.fillStyle = '#7fe0c8'; ell(c, X, 92, 15, 14);
  c.fillStyle = '#2f8f7a'; ell(c, X, 48, 29, 24.6); c.fillStyle = '#58cbb0'; ell(c, X, 46.4, 28.4, 23.4); c.fillStyle = 'rgba(255,255,255,.22)'; ell(c, X - 9, 30, 9, 4);
  for (const q of [-1, 1]) { c.fillStyle = '#fff'; ell(c, X + q * 11, 44, 9.4, 10.4); c.fillStyle = '#2a1f5a'; ell(c, X + q * 10, 45, 6, 7); c.fillStyle = '#fff'; ell(c, X + q * 10 + 2.2, 42, 2, 2.4); ell(c, X + q * 10 - 2, 48, 1, 1.2); c.fillStyle = 'rgba(240,120,150,.45)'; ell(c, X + q * 20, 56, 4, 2.6); }
  c.fillStyle = '#1c5a4c'; c.beginPath(); c.moveTo(X - 6, 58.4); c.quadraticCurveTo(X, 60.6, X + 6, 58.4); c.quadraticCurveTo(X + 3.6, 65.4, X, 65.4); c.quadraticCurveTo(X - 3.6, 65.4, X - 6, 58.4); c.fill(); c.fillStyle = '#ff9ab0'; ell(c, X, 63.6, 2.4, 1.4);
  c.fillStyle = '#e4eaf2'; ell(c, X + 20, 82, 3, 4.2); c.strokeStyle = '#e4eaf2'; limb(c, 1.8, X + 20, 85, X + 20, 95);
}
/** Kommissar Waldi: Dackel im Trenchcoat mit Detektivmütze und Lupe */
/** Admiral, der Papagei des Vorgängers, auf seiner Stange */
function admiral(c: Ctx, X: number): void {
  c.strokeStyle = '#7d5a34'; limb(c, 5, 10, 86, 86, 86); c.fillStyle = '#c8484c'; poly(c, X + 6, 80, X + 20, 78, X + 28, S, X + 14, S);
  c.fillStyle = '#26733c'; ell(c, X + 4, 66, 22, 24); c.fillStyle = '#3fa45b'; ell(c, X - 1, 66, 19, 22); c.fillStyle = '#2f6fb0'; poly(c, X + 10, 54, X + 25, 62, X + 20, 86, X + 9, 76); c.fillStyle = '#ffd34d'; ell(c, X - 6, 68, 9, 13);
  c.fillStyle = '#3fa45b'; ell(c, X - 2, 36, 18, 18); for (const [a, b] of [[4, 6], [-3, 3], [-10, 8]]) { c.fillStyle = b === 3 ? '#ffd34d' : '#c8484c'; poly(c, X + a - 4, 22, X + a + 2, b, X + a + 5, 22); }
  c.fillStyle = IVORY; ell(c, X - 6, 35, 7.6, 7.6); c.fillStyle = INK; ell(c, X - 7, 35, 3.6, 3.8); c.fillStyle = '#fff'; ell(c, X - 6, 33.6, 1.2, 1.2);
  c.fillStyle = '#ffb02e'; c.beginPath(); c.moveTo(X - 13, 35); c.quadraticCurveTo(X - 31, 36, X - 25, 54); c.quadraticCurveTo(X - 19, 46, X - 11, 46); c.fill(); c.fillStyle = '#c87a1c'; ell(c, X - 15, 47, 5, 2.6);
  c.strokeStyle = '#e8a83c'; for (const q of [-9, -3, 5]) limb(c, 3, X + q, 84, X + q, 90);
}
function dackel(c: Ctx, X: number): void {
  c.fillStyle = '#b79a68'; c.beginPath(); c.moveTo(12, S); c.quadraticCurveTo(14, 76, 36, 72); c.lineTo(60, 72); c.quadraticCurveTo(82, 76, 84, S); c.fill();
  c.fillStyle = '#8f7446'; poly(c, X - 14, 71, X, 84, X - 8, 91, X - 22, 76); poly(c, X + 14, 71, X, 84, X + 8, 91, X + 22, 76); c.fillStyle = '#b3341f'; poly(c, X, 80, X - 4, 85, X, S, X + 4, 85);
  c.fillStyle = '#5f3418'; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(X + q * 13, 32); c.quadraticCurveTo(X + q * 29, 34, X + q * 27, 56); c.quadraticCurveTo(X + q * 24, 70, X + q * 16, 62); c.quadraticCurveTo(X + q * 13, 48, X + q * 13, 32); c.fill(); }
  c.fillStyle = '#a8652f'; ell(c, X, 41, 17, 17); c.fillStyle = '#d9a066'; ell(c, X, 57, 11, 13); c.fillStyle = '#e8bd8c'; for (const q of [-1, 1]) ell(c, X + q * 7, 34, 2.6, 1.7);
  for (const q of [-1, 1]) { c.fillStyle = '#fff'; ell(c, X + q * 7, 41, 3.7, 3.9); c.fillStyle = INK; ell(c, X + q * 6.4, 41.6, 2.3, 2.6); c.fillStyle = '#fff'; ell(c, X + q * 6.4 + 0.9, 40.6, 0.8, 0.8); }
  c.fillStyle = INK; ell(c, X, 52, 4.6, 3.4); c.fillStyle = 'rgba(255,255,255,.6)'; ell(c, X - 1.4, 50.8, 1.3, 0.8); c.strokeStyle = '#5a2f14'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X, 55); c.lineTo(X, 60); c.moveTo(X - 6, 60); c.quadraticCurveTo(X - 3, 64, X, 60); c.quadraticCurveTo(X + 3, 64, X + 6, 60); c.stroke();
  c.fillStyle = '#4c6a57'; c.beginPath(); c.moveTo(X - 19, 27); c.quadraticCurveTo(X - 16, 9, X, 9); c.quadraticCurveTo(X + 16, 9, X + 19, 27); c.fill(); c.fillStyle = '#385244'; c.beginPath(); c.ellipse(X, 28, 24, 4.4, 0, 0, 7); c.fill(); c.strokeStyle = '#7fa08a'; limb(c, 1, X - 9, 24, X - 7, 11); limb(c, 1, X + 9, 24, X + 7, 11); c.fillStyle = '#385244'; ell(c, X, 9, 3.4, 2.4);
  c.strokeStyle = '#5a3a14'; limb(c, 4, 76, 92, 70, 82); c.fillStyle = 'rgba(190,225,240,.55)'; ell(c, 65, 74, 8, 8); c.strokeStyle = GOLD; c.lineWidth = 2; c.beginPath(); c.arc(65, 74, 8, 0, 7); c.stroke();
}
function face(c: Ctx, id: CastId, l: Look, X: number): void {
  const merry = id === 'fini' || id === 'trude', woman = id === 'mara' || id === 'voss' || id === 'mimi' || id === 'rita' || id === 'tilda' || id === 'pia' || id === 'lotte' || merry, stern = id === 'marshal' ? 2 : id === 'voss' ? 1.1 : id === 'otto' ? 0.8 : 0;
  if (id === 'mimi') { c.fillStyle = '#17131f'; c.beginPath(); c.moveTo(X - 13, 39); c.quadraticCurveTo(X - 6, 36.6, X, 40.6); c.quadraticCurveTo(X + 6, 36.6, X + 13, 39); c.quadraticCurveTo(X + 12, 50, X + 5, 48.6); c.quadraticCurveTo(X + 2, 47.6, X, 45); c.quadraticCurveTo(X - 2, 47.6, X - 5, 48.6); c.quadraticCurveTo(X - 12, 50, X - 13, 39); c.fill(); }
  c.strokeStyle = l.brow; const bw = woman ? 1.3 : id === 'emil' ? 1.8 : 2.7;
  limb(c, bw, X - 10.5, 39.4 - stern * 0.5, X - 4, 38.6 + stern); limb(c, bw, X + 4, 38.6 + stern, X + 10.5, 39.4 - stern * 0.5);
  for (const q of [-1, 1]) {
    c.fillStyle = '#f7f3ea'; ell(c, X + q * 7, 44, 3.1, woman ? 2 : 1.6);
    c.fillStyle = id === 'voss' ? '#4f7f9c' : id === 'marshal' ? '#4a5a4c' : '#3b2a20'; ell(c, X + q * 7, 44, 1.6, 1.8);
    c.fillStyle = INK; ell(c, X + q * 7, 44, 0.85, 1); c.fillStyle = '#fff'; ell(c, X + q * 7 + 0.6, 43.4, 0.4, 0.4);
    c.strokeStyle = woman ? INK : l.skin[1]; limb(c, woman ? 1.1 : 0.9, X + q * 3.8, 43.6, X + q * 7, 41.9, X + q * 10.4, woman ? 42.6 : 43.8);
    if (id === 'otto' || id === 'marshal') { c.strokeStyle = l.skin[1]; limb(c, 0.8, X + q * 4.6, 47.6, X + q * 9, 47.8); }
  }
  c.strokeStyle = l.skin[1]; limb(c, 1.5, X + 0.6, 43, X + 2, 51, X - 1, 52);
  c.strokeStyle = l.lips;
  if (merry) { // breites Lachen, Fini mit Sommersprossen, Trude mit runder Brille und roten Wangen
    c.fillStyle = '#7a2f2a'; c.beginPath(); c.moveTo(X - 6.6, 55.4); c.quadraticCurveTo(X, 57.4, X + 6.6, 55.4); c.quadraticCurveTo(X + 3, 62.6, X, 62.6); c.quadraticCurveTo(X - 3, 62.6, X - 6.6, 55.4); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(X - 5.4, 56); c.quadraticCurveTo(X, 57.8, X + 5.4, 56); c.lineTo(X + 4.4, 58); c.quadraticCurveTo(X, 59.2, X - 4.4, 58); c.fill();
    if (id === 'fini') { c.fillStyle = 'rgba(170,85,45,.65)'; for (const q of [-1, 1]) for (const [x, y] of [[5.4, 49.6], [8, 48.8], [9.8, 50.8], [7, 51.6]]) ell(c, X + q * x, y, 0.75, 0.75); }
    else { c.fillStyle = 'rgba(214,92,80,.35)'; for (const q of [-1, 1]) ell(c, X + q * 9, 51.4, 3.4, 2.6); c.strokeStyle = GOLD; c.lineWidth = 1.2; for (const q of [-1, 1]) { c.beginPath(); c.arc(X + q * 7, 44, 5, 0, 7); c.stroke(); } limb(c, 1.2, X - 2, 43.4, X + 2, 43.4); }
  } else if (woman) { c.fillStyle = l.lips; c.beginPath(); c.moveTo(X - 4.8, 57.4); c.quadraticCurveTo(X - 2, 55.4, X, 56.5); c.quadraticCurveTo(X + 2, 55.4, X + 4.8, id === 'voss' ? 56.4 : 57.4); c.quadraticCurveTo(X, 60.4, X - 4.8, 57.4); c.fill(); }
  else if (id === 'emil') { c.lineWidth = 1.5; c.beginPath(); c.moveTo(X - 5, 56.6); c.quadraticCurveTo(X, 59.6, X + 5.6, 56); c.stroke(); }
  else limb(c, 1.5, X - 4.6, 58, X + 4.6, id === 'marshal' ? 58.8 : 58);
  if (id === 'otto') { c.fillStyle = l.hair; c.beginPath(); c.moveTo(X, 53.4); c.quadraticCurveTo(X + 9, 53, X + 12, 59); c.quadraticCurveTo(X + 6, 58, X, 56.8); c.quadraticCurveTo(X - 6, 58, X - 12, 59); c.quadraticCurveTo(X - 9, 53, X, 53.4); c.fill(); }
  if (id === 'knall') { // buschiger Schnurrbart, runde Brille, Ruß im Gesicht
    c.fillStyle = l.hair; for (const [x, y, r] of [[-8, 55, 3.6], [-3.4, 54.4, 4], [3.4, 54.4, 4], [8, 55, 3.6]]) ell(c, X + x, y, r, 3); c.strokeStyle = INK; c.lineWidth = 1.7; for (const q of [-1, 1]) { c.beginPath(); c.arc(X + q * 7, 44, 5.4, 0, 7); c.stroke(); } limb(c, 1.6, X - 1.8, 43.6, X + 1.8, 43.6);
    c.fillStyle = 'rgba(30,30,40,.4)'; ell(c, X + 9.4, 53, 3.4, 2); ell(c, X - 8, 33, 4, 2); ell(c, X + 2, 29, 2.6, 1.6);
  }
  if (id === 'bluff') { // Zwirbelbart, Spitzbart und Monokel
    c.strokeStyle = l.hair; for (const q of [-1, 1]) { c.lineWidth = 2.6; c.beginPath(); c.moveTo(X, 54.6); c.quadraticCurveTo(X + q * 8, 58, X + q * 13, 53); c.stroke(); c.lineWidth = 1.5; c.beginPath(); c.moveTo(X + q * 13, 53); c.quadraticCurveTo(X + q * 18, 47, X + q * 14.4, 45.6); c.quadraticCurveTo(X + q * 11.6, 46.4, X + q * 13.6, 49); c.stroke(); }
    c.fillStyle = l.hair; poly(c, X - 3, 61.4, X + 3, 61.4, X, 70); c.strokeStyle = GOLD; c.lineWidth = 1.4; c.beginPath(); c.arc(X + 7, 44, 5, 0, 7); c.stroke(); limb(c, 0.8, X + 11.6, 46, X + 17, 58, X + 14, 72);
  }
  if (id === 'seven') { c.strokeStyle = INK; c.lineWidth = 1.1; for (const q of [-1, 1]) { c.beginPath(); c.arc(X + q * 7, 45.6, 4.4, 0, 7); c.stroke(); } limb(c, 1.1, X - 2.6, 45, X + 2.6, 45); c.strokeStyle = 'rgba(120,80,60,.45)'; for (const q of [-1, 1]) limb(c, 0.8, X + q * 8, 52, X + q * 9.6, 57); }
  if (id === 'marshal') { c.strokeStyle = '#f3d3bd'; limb(c, 1.3, X + 10.5, 35.5, X + 8.4, 41, X + 10.6, 52); c.strokeStyle = 'rgba(70,40,30,.45)'; limb(c, 0.6, X + 11.2, 35.8, X + 9.1, 41, X + 11.3, 52); }
  if (id === 'emil') { c.strokeStyle = GOLD; c.lineWidth = 1.1; for (const q of [-1, 1]) { c.beginPath(); c.arc(X + q * 7, 44, 4.5, 0, 7); c.stroke(); } limb(c, 1.1, X - 2.5, 43.6, X + 2.5, 43.6); }
}
function hair(c: Ctx, id: CastId, l: Look, X: number, w: number): void {
  c.fillStyle = l.hair;
  if (id === 'mara') { // strenger Bob mit Pony und einem hellen Streifen
    c.beginPath(); c.moveTo(X - w - 4, 52); c.quadraticCurveTo(X - w - 7, 16, X, 14); c.quadraticCurveTo(X + w + 7, 16, X + w + 4, 52); c.lineTo(X + w - 1, 50); c.quadraticCurveTo(X + w, 36, X + w - 3, 32); c.quadraticCurveTo(X + 2, 34, X - 5, 27); c.quadraticCurveTo(X - 8, 33, X - w + 2, 36); c.quadraticCurveTo(X - w, 42, X - w + 1, 50); c.fill();
    c.strokeStyle = '#7f93a6'; limb(c, 2, X - 4.4, 17, X - 8, 24, X - w - 0.6, 33);
  } else if (id === 'emil') { // gewelltes Haar mit Seitenscheitel
    c.beginPath(); c.moveTo(X - w - 1.4, 40); c.quadraticCurveTo(X - w - 5, 20, X - 6, 17); c.quadraticCurveTo(X + 6, 10, X + w + 2, 22); c.quadraticCurveTo(X + w + 4, 30, X + w + 1.4, 40); c.quadraticCurveTo(X + w - 1, 32, X + 9, 29); c.quadraticCurveTo(X, 31, X - 6, 25); c.quadraticCurveTo(X - 9, 31, X - w + 1, 32); c.fill();
    c.strokeStyle = 'rgba(255,235,190,.35)'; limb(c, 1.1, X - 4, 20, X + 4, 18, X + 11, 23);
  } else if (id === 'seven') { // Haarkranz, die Maske mit der Sieben in die Stirn geschoben
    for (const q of [-1, 1]) for (const [x, y, r] of [[13, 38, 4], [15, 43, 4], [13.6, 48, 3]]) ell(c, X + q * x, y, r, r);
    c.fillStyle = IVORY; c.beginPath(); c.moveTo(X - 16, 23); c.quadraticCurveTo(X, 13, X + 16, 23); c.quadraticCurveTo(X + 15, 36, X + 6, 34.6); c.quadraticCurveTo(X, 30, X - 6, 34.6); c.quadraticCurveTo(X - 15, 36, X - 16, 23); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = INK; for (const q of [-1, 1]) ell(c, X + q * 9, 28.4, 3.4, 2); c.fillStyle = '#a3202c'; c.font = '700 9px Marcellus, serif'; c.textAlign = 'center'; c.fillText('7', X, 27);
  } else if (id === 'fini') { // Pony, zwei Zöpfe mit Schleifen
    c.beginPath(); c.moveTo(X - w - 1.6, 42); c.quadraticCurveTo(X - w - 5, 15, X, 14); c.quadraticCurveTo(X + w + 5, 15, X + w + 1.6, 42); c.quadraticCurveTo(X + w - 1, 34, X + w - 2.6, 31); c.quadraticCurveTo(X + 6, 36, X + 1, 30); c.quadraticCurveTo(X - 5, 36, X - w + 2.6, 31); c.quadraticCurveTo(X - w + 1, 34, X - w - 1.6, 42); c.fill();
    c.strokeStyle = 'rgba(255,190,130,.45)'; limb(c, 1.1, X - 8, 21, X - 2, 18, X + 6, 19);
    c.fillStyle = '#2f9a9a'; for (const q of [-1, 1]) { const x = X + q * (w + 5), y = 35; poly(c, x, y, x - 5, y - 4, x - 5, y + 4); poly(c, x, y, x + 5, y - 4, x + 5, y + 4); ell(c, x, y, 1.6, 1.8); }
  } else if (id === 'rita') { // Locken, Reporterhut mit Presseschild, Bleistift hinterm Ohr
    for (const [x, y] of [[-12, 31], [-5, 29], [3, 29], [11, 31]]) ell(c, X + x, y, 4.8, 4.4);
    c.fillStyle = '#7a5a3c'; c.beginPath(); c.ellipse(X, 25, w + 11, 4.8, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(X - 14, 24.5); c.quadraticCurveTo(X - 13, 7, X - 5, 8); c.quadraticCurveTo(X, 11, X + 5, 8); c.quadraticCurveTo(X + 13, 7, X + 14, 24.5); c.fill(); c.fillStyle = '#2b1f18'; c.fillRect(X - 14, 19.4, 28, 4.2);
    c.fillStyle = IVORY; poly(c, X + 4, 11, X + 14, 9, X + 15.4, 17.6, X + 5.4, 19.6); c.strokeStyle = '#b3341f'; limb(c, 1.1, X + 6.4, 13.4, X + 12.8, 12.2); limb(c, 1.1, X + 7, 16.4, X + 13.2, 15.2);
    c.strokeStyle = '#e6b93f'; limb(c, 2.4, X - w - 8, 46, X - w + 3, 38); c.fillStyle = INK; ell(c, X - w - 8.6, 46.4, 1.4, 1.4);
  } else if (id === 'mimi') { // kurze Locken unter der Baskenmütze
    for (const [x, y, r] of [[-14, 33, 5], [-15.5, 41, 4.4], [-14.5, 48.6, 3.6], [14, 33, 5], [15.5, 41, 4.4], [14.5, 48.6, 3.6], [-9, 28, 5], [-2, 27, 5], [6, 27.6, 5]]) ell(c, X + x, y, r, r);
    c.fillStyle = '#b3203c'; c.beginPath(); c.moveTo(X - 17, 27); c.quadraticCurveTo(X - 24, 8, X + 4, 8); c.quadraticCurveTo(X + 29, 10, X + 17, 26); c.quadraticCurveTo(X, 20, X - 17, 27); c.fill(); c.strokeStyle = '#7d1228'; limb(c, 2.4, X - 16, 26.4, X, 22, X + 16, 25.6); limb(c, 2, X + 5, 8.6, X + 8, 4);
  } else if (id === 'trude') { // Dutt und Reisehut mit Feder
    c.beginPath(); c.moveTo(X - w - 2, 43); c.quadraticCurveTo(X - w - 5, 19, X, 18); c.quadraticCurveTo(X + w + 5, 19, X + w + 2, 43); c.quadraticCurveTo(X + w - 1, 33, X + 3, 28); c.quadraticCurveTo(X - 8, 31, X - w - 2, 43); c.fill();
    c.fillStyle = '#2f6a5a'; c.beginPath(); c.ellipse(X, 24, w + 11, 4.6, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(X - 14, 23.5); c.quadraticCurveTo(X - 13, 6, X, 6); c.quadraticCurveTo(X + 13, 6, X + 14, 23.5); c.fill(); c.fillStyle = GOLD; c.fillRect(X - 14, 18.6, 28, 3.6);
    c.strokeStyle = IVORY; limb(c, 2.6, X + 9, 20, X + 16, 10, X + 25, 5); 
  } else if (id === 'voss') { // hochgestecktes weißes Haar, Perlen
    c.beginPath(); c.moveTo(X - w - 2, 42); c.quadraticCurveTo(X - w - 5, 18, X, 17); c.quadraticCurveTo(X + w + 5, 18, X + w + 2, 42); c.quadraticCurveTo(X + w - 1, 31, X + 4, 26); c.quadraticCurveTo(X - 8, 29, X - w - 2, 42); c.fill();
    c.strokeStyle = 'rgba(120,112,130,.5)'; for (const q of [0, 5, 10]) { c.lineWidth = 0.9; c.beginPath(); c.moveTo(X - 11 + q, 34 - q * 0.8); c.quadraticCurveTo(X - 6 + q, 22, X + 3 + q * 0.4, 18); c.stroke(); }
    c.fillStyle = IVORY; for (const q of [-1, 1]) { ell(c, X + q * (w + 0.6), 51.5, 1.9, 1.9); }
  } else if (id === 'pia') { // gelber Bauhelm, Bleistift hinterm Ohr
    for (const [x, y] of [[-10, 31], [-4, 30], [3, 30], [10, 31]]) ell(c, X + x, y, 4, 3.6);
    c.fillStyle = '#f0b83a'; c.beginPath(); c.moveTo(X - 17, 27); c.quadraticCurveTo(X - 17, 6, X, 6); c.quadraticCurveTo(X + 17, 6, X + 17, 27); c.fill(); c.fillStyle = '#d69a26'; c.beginPath(); c.ellipse(X, 27, 22, 3.8, 0, 0, 7); c.fill(); c.fillStyle = '#ffd768'; c.beginPath(); c.roundRect(X - 3.4, 5, 6.8, 20, 3); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; ell(c, X - 9, 15, 2.6, 5);
    c.strokeStyle = '#d8503a'; limb(c, 2.6, X + w - 3, 40, X + w + 9, 33); c.fillStyle = INK; ell(c, X + w + 9.6, 32.6, 1.4, 1.4);
  } else if (id === 'lotte') { // Föhnwelle, Katzenaugenbrille, Ohrringe
    c.beginPath(); c.moveTo(X - w - 2, 43); c.quadraticCurveTo(X - w - 6, 12, X, 11); c.quadraticCurveTo(X + w + 6, 12, X + w + 2, 43); c.quadraticCurveTo(X + w - 1, 32, X + 7, 27); c.quadraticCurveTo(X - 4, 34, X - w + 1, 31); c.quadraticCurveTo(X - w, 36, X - w - 2, 43); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; limb(c, 1.4, X - 9, 20, X - 2, 15.4, X + 8, 16.6);
    c.strokeStyle = '#2f9a9a'; c.lineWidth = 1.9; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(X + q * 1.8, 42.6); c.quadraticCurveTo(X + q * 4, 39.6, X + q * 13.6, 38.4); c.quadraticCurveTo(X + q * 12.4, 48.6, X + q * 6.6, 48.4); c.quadraticCurveTo(X + q * 2.4, 48, X + q * 1.8, 42.6); c.stroke(); } limb(c, 1.6, X - 1.8, 42.6, X + 1.8, 42.6);
    c.fillStyle = GOLD; for (const q of [-1, 1]) ell(c, X + q * (w + 1.6), 54, 2.4, 3.4);
  } else if (id === 'knall') { // Glatze, ein rauchendes Löckchen
    c.fillStyle = 'rgba(255,255,255,.35)'; ell(c, X - 5, 23, 4.6, 2.2); c.strokeStyle = l.hair; c.lineWidth = 2.4; c.beginPath(); c.moveTo(X + 1, 21); c.quadraticCurveTo(X - 5, 13, X + 2, 10); c.quadraticCurveTo(X + 8, 9, X + 5, 14); c.stroke(); c.fillStyle = 'rgba(220,225,232,.6)'; for (const [x, y, r] of [[6, 6, 3], [10, 1, 4]]) ell(c, X + x, y, r, r);
  } else if (id === 'tilda') { // wilde Locken, Messingbrille auf der Stirn, Schraubenschlüssel im Haar
    for (const [x, y] of [[-12, 30], [-6, 26], [1, 25], [8, 26], [13, 31]]) ell(c, X + x, y, 5, 4.6);
    c.strokeStyle = '#9aa6b4'; limb(c, 3, X + 13, 20, X + 25, 5); ell(c, X + 25.4, 4.6, 0.1, 0.1); c.lineWidth = 2.6; c.beginPath(); c.arc(X + 26.6, 3.6, 3.4, 0.8, 5.6); c.stroke();
    c.strokeStyle = '#5a3a1e'; limb(c, 3, X - w - 3, 27, X, 24.6, X + w + 3, 27); for (const q of [-1, 1]) { c.fillStyle = GOLD; ell(c, X + q * 6.4, 24.6, 6, 5.8); c.fillStyle = '#7fd0d8'; ell(c, X + q * 6.4, 24.6, 4, 3.8); c.fillStyle = 'rgba(255,255,255,.7)'; ell(c, X + q * 6.4 - 1.3, 23.2, 1.1, 1.1); }
  } else if (id === 'bluff') { // schiefer Zylinder mit einer Spielkarte im Band
    c.fillRect(X - w - 1, 30, 3.2, 14); c.fillRect(X + w - 2.2, 30, 3.2, 14);
    c.save(); c.translate(X, 28); c.rotate(0.1); c.fillStyle = '#241a2c'; c.beginPath(); c.ellipse(0, 0, w + 9.5, 4.2, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(-12.6, 0); c.lineTo(-14, -25); c.quadraticCurveTo(0, -28.5, 14, -25); c.lineTo(12.6, 0); c.fill(); c.fillStyle = '#c94f2f'; c.fillRect(-12.9, -7, 25.8, 5);
    c.rotate(0.22); c.fillStyle = IVORY; c.fillRect(3, -19, 9.6, 13.4); c.fillStyle = '#b3203c'; poly(c, 7.8, -16.4, 11, -12.4, 7.8, -8.4, 4.6, -12.4); c.restore();
  } else if (id === 'otto') { // Schirmmütze in Feldgrün
    c.fillRect(X - w - 0.8, 32, 3, 11); c.fillRect(X + w - 2.2, 32, 3, 11);
    c.fillStyle = '#46543c'; c.beginPath(); c.moveTo(X - 21, 23); c.quadraticCurveTo(X - 20, 10, X, 9); c.quadraticCurveTo(X + 20, 10, X + 21, 23); c.lineTo(X + 15, 30); c.lineTo(X - 15, 30); c.fill();
    c.fillStyle = '#6f2c26'; c.fillRect(X - 15.4, 26.6, 30.8, 4.6); c.fillStyle = INK; c.beginPath(); c.moveTo(X - 16, 31); c.quadraticCurveTo(X, 41, X + 16, 31); c.fill(); c.strokeStyle = GOLD; limb(c, 1.1, X - 15, 31, X + 15, 31); star(c, X, 19, 4.4);
  } else { // hohe schwarze Mütze mit rotem Band
    c.fillRect(X - w - 0.8, 31, 3, 13); c.fillRect(X + w - 2.2, 31, 3, 13);
    c.fillStyle = '#1b1f27'; c.beginPath(); c.moveTo(X - 24, 18); c.quadraticCurveTo(X - 10, 3, X, 4); c.quadraticCurveTo(X + 10, 3, X + 24, 18); c.quadraticCurveTo(X + 20, 25, X + 15.6, 29); c.lineTo(X - 15.6, 29); c.quadraticCurveTo(X - 20, 25, X - 24, 18); c.fill();
    c.strokeStyle = GOLD; limb(c, 1, X - 23.4, 18.6, X - 10, 14.6, X + 10, 14.6, X + 23.4, 18.6);
    c.fillStyle = '#b3341f'; c.fillRect(X - 15.6, 25.4, 31.2, 5); c.fillStyle = INK; c.beginPath(); c.moveTo(X - 16.4, 30.4); c.quadraticCurveTo(X, 42, X + 16.4, 30.4); c.fill(); star(c, X, 19.6, 4.6);
  }
}
function dress(c: Ctx, id: CastId, l: Look, X: number): void {
  if (id === 'mara') { // hochgeschlossener Mantel
    c.fillStyle = '#2b3a4d'; poly(c, X - 14, 69, X - 5, 82, X - 12, S, X - 27, S); poly(c, X + 14, 69, X + 5, 82, X + 12, S, X + 27, S); c.fillStyle = '#0f1722'; poly(c, X - 10, 66, X, 73, X + 10, 66, X + 9, 80, X, 84, X - 9, 80); c.fillStyle = GOLD; ell(c, X - 17, 84, 1.8, 1.8);
  } else if (id === 'emil') { // Anzug, Fliege, Einstecktuch
    c.fillStyle = IVORY; poly(c, X - 10, 69, X, 78, X + 10, 69, X + 7, S, X - 7, S); c.fillStyle = l.cloth; poly(c, X - 13, 69, X - 3, 88, X - 6, S, X - 20, S); poly(c, X + 13, 69, X + 3, 88, X + 6, S, X + 20, S); c.fillStyle = '#23405c'; poly(c, X, 78, X - 7, 74, X - 7, 82); poly(c, X, 78, X + 7, 74, X + 7, 82); ell(c, X, 78, 1.8, 2); c.fillStyle = IVORY; poly(c, X + 22, 83, X + 26, 79, X + 30, 82, X + 30, 86, X + 22, 87);
  } else if (id === 'seven') { // Weste, Ärmelschoner, Rechnungsbuch
    c.fillStyle = IVORY; poly(c, X - 11, 69, X, 79, X + 11, 69, X + 8, S, X - 8, S); c.fillStyle = '#2f3b33'; poly(c, X - 12, 70, X - 1, 90, X - 3, S, X - 19, S); poly(c, X + 12, 70, X + 1, 90, X + 3, S, X + 19, S); c.fillStyle = '#7c2f36'; poly(c, X - 5, 75, X, 78, X + 5, 75, X + 5, 82, X, 79, X - 5, 82);
    c.fillStyle = '#6a2430'; poly(c, X + 16, 82, X + 34, 79, X + 37, S, X + 19, S); c.fillStyle = GOLD; poly(c, X + 21, 86, X + 31, 84.4, X + 31.5, 87, X + 21.5, 88.6);
  } else if (id === 'fini') { // gelber Regenmantel, Notizbuch unterm Arm
    c.fillStyle = '#f6efe0'; poly(c, X - 10, 69, X, 79, X + 10, 69, X + 6, 84, X - 6, 84); c.strokeStyle = 'rgba(90,50,10,.5)'; limb(c, 1.2, X, 82, X, S); c.fillStyle = '#5a3a14'; for (const y of [86, 93]) ell(c, X + 4, y, 1.5, 1.5);
    c.fillStyle = '#23405c'; poly(c, X + 18, 79, X + 34, 76, X + 37, S, X + 20, S); c.fillStyle = IVORY; poly(c, X + 22, 83, X + 31, 81.4, X + 31.6, 85, X + 22.5, 86.6);
  } else if (id === 'pia') { // Warnweste, Plan unterm Arm
    c.fillStyle = '#2c4a66'; poly(c, X - 10, 70, X + 10, 70, X + 6, S, X - 6, S); c.fillStyle = '#e8e4d2'; for (const q of [-1, 1]) poly(c, X + q * 16, 71, X + q * 21, 73, X + q * 20, S, X + q * 15, S); c.save(); c.translate(X + 30, 84); c.rotate(0.5); c.fillStyle = '#cfe4f2'; c.fillRect(-5, -16, 10, 30); c.fillStyle = '#8fb4cc'; ell(c, 0, -16, 5, 2.4); c.restore();
  } else if (id === 'lotte') { // Kostüm, Perlenkette, großer Schlüsselbund
    c.fillStyle = '#a82f52'; poly(c, X - 13, 69, X - 2, 88, X - 6, S, X - 22, S); poly(c, X + 13, 69, X + 2, 88, X + 6, S, X + 22, S); c.fillStyle = IVORY; poly(c, X - 9, 71, X, 79, X + 9, 71, X + 2, 88, X - 2, 88); for (let i = -4; i <= 4; i++) ell(c, X + i * 2.7, 74.6 - i * i * 0.3, 1.6, 1.6);
    c.strokeStyle = GOLD; c.lineWidth = 2; c.beginPath(); c.arc(X + 26, 78, 5, 0, 7); c.stroke(); for (const [x, y, k] of [[20, 90, '#cfd8e2'], [26, 93, '#e6b93f'], [32, 90, '#e88a4a']] as const) { c.strokeStyle = k; limb(c, 2.4, X + 26 + (x - 26) * 0.4, 83, X + x, y); limb(c, 2, X + x, y, X + x + 3, y - 1); }
  } else if (id === 'knall') { // Laborkittel, Fliege, Reagenzglas
    c.fillStyle = '#d9d5c8'; poly(c, X - 13, 69, X - 2, 90, X - 5, S, X - 22, S); poly(c, X + 13, 69, X + 2, 90, X + 5, S, X + 22, S); c.fillStyle = '#4f7fa8'; poly(c, X - 9, 71, X, 78, X + 9, 71, X + 3, 90, X - 3, 90); c.fillStyle = '#d2452f'; poly(c, X, 77, X - 8, 72.6, X - 8, 81.4); poly(c, X, 77, X + 8, 72.6, X + 8, 81.4); ell(c, X, 77, 2, 2.2);
    c.save(); c.translate(X + 29, 82); c.rotate(0.25); c.fillStyle = 'rgba(210,240,250,.8)'; c.fillRect(-3.4, -14, 6.8, 24); c.fillStyle = '#5fcf8a'; c.fillRect(-3.4, -4, 6.8, 14); ell(c, 0, 10, 3.4, 3.4); c.fillStyle = 'rgba(160,240,190,.8)'; ell(c, -2, -18, 2.4, 2.4); ell(c, 3, -23, 1.8, 1.8); c.restore();
  } else if (id === 'tilda') { // Lederschürze mit Zahnrad und Taschenuhr
    c.fillStyle = IVORY; poly(c, X - 10, 69, X, 78, X + 10, 69, X + 7, 84, X - 7, 84); c.fillStyle = '#7a4a28'; poly(c, X - 14, 80, X + 14, 80, X + 19, S, X - 19, S); c.strokeStyle = '#5a3218'; limb(c, 3.4, X - 13, 81, X - 17, 71); limb(c, 3.4, X + 13, 81, X + 17, 71);
    c.fillStyle = GOLD; for (let i = 0; i < 8; i++) { c.save(); c.translate(X - 5, 90); c.rotate((i / 8) * 6.283); c.fillRect(-1.1, -6.4, 2.2, 3); c.restore(); } ell(c, X - 5, 90, 4.4, 4.4); c.fillStyle = '#7a4a28'; ell(c, X - 5, 90, 1.6, 1.6); c.fillStyle = IVORY; ell(c, X + 8, 90, 4, 4); c.strokeStyle = INK; limb(c, 0.9, X + 8, 87.6, X + 8, 90, X + 9.8, 91);
  } else if (id === 'bluff') { // Frack, Rüschen, ein Ass im Ärmel
    c.fillStyle = '#3e1a4e'; poly(c, X - 13, 69, X - 3, 90, X - 6, S, X - 23, S); poly(c, X + 13, 69, X + 3, 90, X + 6, S, X + 23, S); c.fillStyle = IVORY; for (const y of [74, 80, 86]) { ell(c, X - 3, y, 4.6, 3.6); ell(c, X + 3, y, 4.6, 3.6); }
    c.fillStyle = GOLD; for (const q of [-1, 1]) ell(c, X + q * 14, 90, 1.7, 1.7); c.save(); c.translate(X + 31, 86); c.rotate(0.3); c.fillStyle = IVORY; c.fillRect(-5, -9, 10, 14); c.fillStyle = INK; poly(c, 0, -6, 3, -1, -3, -1); ell(c, 0, -1.4, 1.6, 1.6); c.restore();
  } else if (id === 'rita') { // Bluse, Kamera um den Hals
    c.fillStyle = IVORY; poly(c, X - 11, 68, X, 80, X + 11, 68, X + 15, 74, X + 3, 88, X, 82, X - 3, 88, X - 15, 74); c.strokeStyle = '#2b1f18'; limb(c, 1.8, X - 12, 71, X - 7, 86); limb(c, 1.8, X + 12, 71, X + 7, 86);
    c.fillStyle = '#20252e'; c.fillRect(X - 12, 84, 24, 12); c.fillRect(X - 5, 81, 10, 4); c.fillStyle = '#8fb6c9'; ell(c, X, 90.4, 5, 5); c.fillStyle = INK; ell(c, X, 90.4, 2.6, 2.6);
  } else if (id === 'mimi') { // Ringelpulli, Halstuch, Sack mit Beute
    c.save(); c.beginPath(); c.moveTo(7, S); c.quadraticCurveTo(9, 75, 35, 70); c.lineTo(61, 70); c.quadraticCurveTo(87, 75, 89, S); c.clip(); c.fillStyle = IVORY; for (const y of [76, 85, 94]) c.fillRect(0, y, S, 4); c.restore();
    c.fillStyle = '#b3203c'; poly(c, X - 11, 67, X, 75, X + 11, 67, X + 9, 76, X, 81, X - 9, 76); c.fillStyle = '#9a7a4a'; ell(c, 80, 88, 14, 14); poly(c, 74, 77, 86, 77, 89, 68, 72, 68); c.strokeStyle = '#5a3a14'; limb(c, 2, 73, 77, 87, 77);
  } else if (id === 'trude') { // Reisemantel mit Schal, und Hilde schaut heraus
    c.fillStyle = '#e8c25a'; poly(c, X - 14, 68, X, 76, X + 14, 68, X + 12, 77, X, 84, X - 12, 77); poly(c, X - 8, 80, X - 1, 82, X - 4, S, X - 12, S);
    c.strokeStyle = '#f7f5ee'; limb(c, 6, X + 27, S, X + 28, 84, X + 25, 77); c.fillStyle = '#f7f5ee'; ell(c, X + 25, 74.6, 5, 4.4); c.fillStyle = '#ee8a2e'; poly(c, X + 21, 73, X + 13, 75.6, X + 21.4, 77.4); c.fillStyle = INK; ell(c, X + 24, 73.4, 0.9, 0.9);
  } else if (id === 'voss') { // weißer Blazer, Perlenkette, Nadel mit Nulllinie
    c.fillStyle = '#c9c3b6'; poly(c, X - 13, 69, X - 2, 90, X - 6, S, X - 22, S); poly(c, X + 13, 69, X + 2, 90, X + 6, S, X + 22, S); c.fillStyle = '#23203a'; poly(c, X - 9, 72, X, 80, X + 9, 72, X + 2, 91, X - 2, 91); c.fillStyle = IVORY; for (let i = -4; i <= 4; i++) ell(c, X + i * 2.5, 74.6 - Math.abs(i) * Math.abs(i) * 0.32 + 1.4, 1.35, 1.35);
    c.strokeStyle = GOLD; c.lineWidth = 1.2; c.beginPath(); c.arc(X + 23, 84, 4, 0, 7); c.stroke(); limb(c, 1.2, X + 23, 78.6, X + 23, 89.4);
  } else { // Uniformen
    c.fillStyle = id === 'otto' ? '#39452f' : '#1c2028'; poly(c, X - 11, 67, X, 78, X - 6, 84, X - 17, 73); poly(c, X + 11, 67, X, 78, X + 6, 84, X + 17, 73); c.strokeStyle = 'rgba(0,0,0,.45)'; limb(c, 1, X, 80, X, S);
    c.fillStyle = GOLD; for (const y of [84, 91]) ell(c, X + 3.4, y, 1.3, 1.3); for (const q of [-1, 1]) { poly(c, X + q * 20, 73, X + q * 37, 79, X + q * 38, 84, X + q * 20, 78); }
    if (id === 'marshal') { c.strokeStyle = GOLD; c.lineWidth = 1.6; for (const k of [0, 4]) { c.beginPath(); c.moveTo(X - 28, 80); c.quadraticCurveTo(X - 18, 97 + k, X - 4, 83 + k * 0.4); c.stroke(); } star(c, X + 20, 88, 5.4); c.fillStyle = '#b3341f'; ell(c, X + 20, 88, 1.8, 1.8); }
    else for (let i = 0; i < 6; i++) { c.fillStyle = [GOLD, '#ee5a3c', '#7fb2c9', '#8fd3a2', IVORY, '#b8402f'][i]; c.fillRect(X + 13 + (i % 3) * 6, 85 + Math.floor(i / 3) * 4.6, 5.2, 3.6); }
  }
}
function star(c: Ctx, x: number, y: number, r: number): void { c.fillStyle = GOLD; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }
