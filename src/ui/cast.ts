// Bildnisse der fünf Figuren der Kampagne, dazu ein Schattenriss für alle, die noch nicht aufgetreten sind.

import { blob, limb, poly, type Ctx } from '../render/scenes';
import { make } from './art';
import { plain as bare } from './tone';

const S = 96, INK = '#0c1423', GOLD = '#e6b93f', IVORY = '#f4efe3';
export type CastId = 'mara' | 'emil' | 'otto' | 'marshal' | 'voss' | 'unknown';
interface Look { sky: [string, string]; skin: [string, string]; hair: string; cloth: string; brow: string; lips: string; w: number }
const LOOK: Record<CastId, Look> = {
  mara: { sky: ['#14283f', '#4f8a9a'], skin: ['#d9a47c', '#b57f5a'], hair: '#17151b', cloth: '#1d2836', brow: '#17151b', lips: '#93453c', w: 13.4 },
  emil: { sky: ['#33425a', '#d9b77c'], skin: ['#eec6a2', '#cd9d78'], hair: '#8a6a45', cloth: '#5a3440', brow: '#6e5233', lips: '#9a5548', w: 13.6 },
  otto: { sky: ['#263a33', '#b9a566'], skin: ['#dda985', '#b67f5e'], hair: '#c4c3bf', cloth: '#46543c', brow: '#a9a8a4', lips: '#8c4d40', w: 15.4 },
  marshal: { sky: ['#2a1420', '#c9502f'], skin: ['#e0b08c', '#b9825f'], hair: '#2b2522', cloth: '#2a2f38', brow: '#211c1a', lips: '#7c4035', w: 15 },
  voss: { sky: ['#1a1230', '#8a7fb0'], skin: ['#f2d8c4', '#d3b09a'], hair: '#e9e6df', cloth: '#f0ece2', brow: '#9c958a', lips: '#a3202c', w: 12.6 },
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
  // Haar hinter dem Kopf
  c.fillStyle = l.hair;
  if (id === 'mara') { c.beginPath(); c.moveTo(X - w - 5, 34); c.quadraticCurveTo(X - w - 7, 62, X - w - 2, 66); c.lineTo(X + w + 2, 66); c.quadraticCurveTo(X + w + 7, 62, X + w + 5, 34); c.quadraticCurveTo(X, 6, X - w - 5, 34); c.fill(); }
  if (id === 'voss') { ell(c, X + 1, 16, 9, 7.5); ell(c, X, 34, w + 4, 17); }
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
function face(c: Ctx, id: CastId, l: Look, X: number): void {
  const woman = id === 'mara' || id === 'voss', stern = id === 'marshal' ? 2 : id === 'voss' ? 1.1 : id === 'otto' ? 0.8 : 0;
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
  if (woman) { c.fillStyle = l.lips; c.beginPath(); c.moveTo(X - 4.8, 57.4); c.quadraticCurveTo(X - 2, 55.4, X, 56.5); c.quadraticCurveTo(X + 2, 55.4, X + 4.8, id === 'voss' ? 56.4 : 57.4); c.quadraticCurveTo(X, 60.4, X - 4.8, 57.4); c.fill(); }
  else if (id === 'emil') { c.lineWidth = 1.5; c.beginPath(); c.moveTo(X - 5, 56.6); c.quadraticCurveTo(X, 59.6, X + 5.6, 56); c.stroke(); }
  else limb(c, 1.5, X - 4.6, 58, X + 4.6, id === 'marshal' ? 58.8 : 58);
  if (id === 'otto') { c.fillStyle = l.hair; c.beginPath(); c.moveTo(X, 53.4); c.quadraticCurveTo(X + 9, 53, X + 12, 59); c.quadraticCurveTo(X + 6, 58, X, 56.8); c.quadraticCurveTo(X - 6, 58, X - 12, 59); c.quadraticCurveTo(X - 9, 53, X, 53.4); c.fill(); }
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
  } else if (id === 'voss') { // hochgestecktes weißes Haar, Perlen
    c.beginPath(); c.moveTo(X - w - 2, 42); c.quadraticCurveTo(X - w - 5, 18, X, 17); c.quadraticCurveTo(X + w + 5, 18, X + w + 2, 42); c.quadraticCurveTo(X + w - 1, 31, X + 4, 26); c.quadraticCurveTo(X - 8, 29, X - w - 2, 42); c.fill();
    c.strokeStyle = 'rgba(120,112,130,.5)'; for (const q of [0, 5, 10]) { c.lineWidth = 0.9; c.beginPath(); c.moveTo(X - 11 + q, 34 - q * 0.8); c.quadraticCurveTo(X - 6 + q, 22, X + 3 + q * 0.4, 18); c.stroke(); }
    c.fillStyle = IVORY; for (const q of [-1, 1]) { ell(c, X + q * (w + 0.6), 51.5, 1.9, 1.9); }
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
