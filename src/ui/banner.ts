// Fahnen der Armeen mit Tradition: Tuch in der Farbe der Eigenschaft mit eigenem Wappenbild,
// goldene Fransen und Lorbeer für große Namen, zerrissen und mit Trauerflor nach dem Untergang.

import type { LoreId } from '../sim';
import { CLOTH } from '../render/cloth';
import { limb, poly, type Ctx } from '../render/scenes';
import { make } from './art';

const W = 48, H = 60, IVORY = '#f4efe3', GOLD = '#e0b03a', INK = '#0c1626';
export type BannerState = 'new' | 'great' | 'lost';

export const bannerHtml = (id: LoreId, state: BannerState = 'new'): string => `<img class="banner" alt="" src="${make(`banner-${id}-${state}`, W, H, 2.5, (c) => draw(c, id, state))}">`;

function draw(c: Ctx, id: LoreId, state: BannerState): void {
  const [light, dark] = CLOTH[id], lost = state === 'lost', great = state === 'great';
  // Stange mit Spitze und Querholz
  c.strokeStyle = c.fillStyle = lost ? '#7f7257' : GOLD; c.lineCap = 'round';
  limb(c, 2, 5, 8, 43, 8); for (const x of [5, 43]) { c.beginPath(); c.arc(x, 8, 2.3, 0, 7); c.fill(); }
  poly(c, 24, 0, 27, 4.5, 24, 8, 21, 4.5);
  // Tuch mit Schwalbenschwanz, nach dem Untergang ausgefranst
  const cloth = () => { c.beginPath(); c.moveTo(8, 9); c.lineTo(40, 9); if (lost) for (const [x, y] of [[40, 33], [37, 37], [40, 41], [38, 50], [34, 45], [31, 51], [27, 43], [23, 47], [19, 42], [15, 52], [12, 46], [8, 49], [10, 38], [8, 34]]) c.lineTo(x, y); else { c.lineTo(40, 54); c.lineTo(24, 45); c.lineTo(8, 54); } c.closePath(); };
  if (great) { c.strokeStyle = GOLD; c.lineWidth = 1.3; for (let i = 0; i <= 16; i++) { const x = 8 + i * 2, y = 54 - 9 * (1 - Math.abs(i - 8) / 8); c.beginPath(); c.moveTo(x, y - 2); c.lineTo(x, y + 4); c.stroke(); } }
  const g = c.createLinearGradient(8, 0, 40, 0); g.addColorStop(0, light); g.addColorStop(0.3, dark); g.addColorStop(0.55, light); g.addColorStop(0.85, dark); g.addColorStop(1, light);
  c.save(); cloth(); c.clip(); c.fillStyle = light; c.fillRect(0, 0, W, H); c.globalAlpha = 0.55; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
  c.strokeStyle = great ? GOLD : IVORY; c.globalAlpha = great ? 1 : 0.55; c.lineWidth = great ? 2.6 : 2; cloth(); c.stroke(); c.globalAlpha = 1;
  c.translate(24, great ? 25 : 27); if (great) c.scale(0.86, 0.86); c.strokeStyle = c.fillStyle = lost ? '#c9c0ac' : IVORY; EMBLEM[id](c, dark);
  if (lost) { c.fillStyle = dark; for (const [x, y, r] of [[-9, 8, 2.6], [8, -8, 1.8], [10, 9, 2]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
  c.restore();
  if (great) { c.strokeStyle = c.fillStyle = GOLD; for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const a = 0.35 + i * 0.36; c.save(); c.translate(24 + d * Math.sin(a) * 13.4, 28 + Math.cos(a) * 13.4); c.rotate(-d * (a - 0.2)); c.beginPath(); c.ellipse(0, 0, 3, 1.35, 0, 0, 7); c.fill(); c.restore(); } }
  // Trauerflor am rechten Ende des Querholzes
  if (lost) { c.fillStyle = INK; c.strokeStyle = 'rgba(244,239,227,.4)'; c.lineWidth = 0.7; for (const p of [[37, 8, 41, 8, 38, 37, 35, 34, 32, 36], [39, 8, 43, 8, 47, 34, 43.4, 31, 40.4, 34]]) { poly(c, ...p); c.stroke(); } c.beginPath(); c.arc(40, 8, 3.8, 0, 7); c.fill(); c.stroke(); }
}

/** Wappenbilder um den Ursprung, etwa 22 breit. */
const EMBLEM: Record<LoreId, (c: Ctx, cut: string) => void> = {
  // Wehrturm
  guard(c, cut) { poly(c, -8, 11, -6.5, -3, 6.5, -3, 8, 11); poly(c, -9, -3, -9, -11, -5.4, -11, -5.4, -7.6, -1.9, -7.6, -1.9, -11, 1.9, -11, 1.9, -7.6, 5.4, -7.6, 5.4, -11, 9, -11, 9, -3); c.fillStyle = cut; c.beginPath(); c.moveTo(-3, 11.5); c.lineTo(-3, 5); c.arc(0, 5, 3, Math.PI, 0); c.lineTo(3, 11.5); c.fill(); c.fillRect(-0.9, -4, 1.8, 4.6); },
  // Gekreuzte Säbel
  storm(c) { for (const d of [-1, 1]) { c.save(); c.scale(d, 1); c.lineWidth = 2.4; c.beginPath(); c.moveTo(-7, 8); c.quadraticCurveTo(5, 1, 9, -11); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(-9.5, 4.5); c.lineTo(-4, 10.5); c.stroke(); c.beginPath(); c.arc(-9, 10, 1.9, 0, 7); c.fill(); c.restore(); } },
  // Löwenkopf von vorn
  lion(c, cut) {
    const p: number[] = []; for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 8.6 : 12; p.push(Math.cos(a) * r, Math.sin(a) * r); } poly(c, ...p);
    c.fillStyle = cut; c.beginPath(); c.moveTo(-6.3, -5); c.quadraticCurveTo(0, -8, 6.3, -5); c.quadraticCurveTo(6.8, 3, 3.6, 7); c.quadraticCurveTo(0, 9.4, -3.6, 7); c.quadraticCurveTo(-6.8, 3, -6.3, -5); c.fill();
    c.fillStyle = c.strokeStyle = IVORY; poly(c, -4.8, -2.6, -1.5, -0.8, -4.2, 0); poly(c, 4.8, -2.6, 1.5, -0.8, 4.2, 0); poly(c, -2.3, 2, 2.3, 2, 0, 4.4); c.lineWidth = 1; c.beginPath(); c.moveTo(0, 4); c.lineTo(0, 5.6); c.moveTo(-3, 6.4); c.quadraticCurveTo(-1, 7, 0, 5.6); c.quadraticCurveTo(1, 7, 3, 6.4); c.stroke();
  },
  // Gipfel mit Schnee und Stern
  scout(c, cut) { poly(c, -12, 10, -3.5, -6, 0.5, 1, 4, -3.4, 12, 10); c.fillStyle = cut; poly(c, -3.5, -2.4, -0.4, 3.2, -2.4, 2.2, -4, 4.4, -5, 2.4, -7, 3.6); poly(c, 4, 0, 6.6, 4.4, 4.4, 3.6, 2.6, 5, 1.8, 3.2); c.fillStyle = IVORY; star(c, 5.5, -9, 3.4); },
  // Gesprengte Mauer
  breach(c, cut) {
    c.fillRect(-11, -4, 22, 14); for (const x of [-11, -4, 3.6]) c.fillRect(x, -8, 4.4 + (x > 3 ? 3 : 0), 5);
    c.strokeStyle = cut; c.lineWidth = 1; for (const y of [-0.4, 3.2, 6.8]) { c.beginPath(); c.moveTo(-11, y); c.lineTo(11, y); c.stroke(); } for (const [x, y] of [[-7, -4], [6, -4], [-8.6, -0.4], [8.4, -0.4], [-7, 3.2], [7, 3.2], [-8.6, 6.8], [8.6, 6.8]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 3.6); c.stroke(); }
    c.fillStyle = cut; poly(c, -1.6, -9, 4, -9, 1.6, -4.4, 5, -1.6, 2.6, 2, 5.6, 5, 4, 10.5, -4.4, 10.5, -2.8, 6, -5.4, 2.4, -2.2, -0.8, -4, -4.6); c.fillStyle = GOLD; star(c, 0, 4.4, 4.2, 7);
  },
  // Falke im Sturzflug
  chase(c, cut) {
    poly(c, 1, -1, -3, -11, -12, -9.4, -9.6, -7, -11.4, -5.4, -7.8, -3.8, -9, -1.6, -5, -0.6, -5.4, 1.6, -2, 3); poly(c, 0, -1, 6, -10, 12, -6.6, 9.4, -5, 10.8, -3, 7.4, -2, 8, 0.2, 4.6, 0.8, 4, 3);
    c.beginPath(); c.ellipse(1, 2.4, 3.2, 6.6, -0.35, 0, 7); c.fill(); c.beginPath(); c.arc(3.8, 8.2, 2.7, 0, 7); c.fill(); poly(c, 5.4, 7.6, 7.4, 11.4, 3.6, 10.8); poly(c, -1.6, -2, -5, 9.6, -1.8, 8, 0.4, 5);
    c.fillStyle = cut; c.beginPath(); c.arc(4.3, 8, 0.8, 0, 7); c.fill();
  },
};
function star(c: Ctx, x: number, y: number, r: number, n = 5): void { const p: number[] = []; for (let i = 0; i < n * 2; i++) { const a = (i / n) * Math.PI - Math.PI / 2, q = i % 2 ? r * 0.45 : r; p.push(x + Math.cos(a) * q, y + Math.sin(a) * q); } poly(c, ...p); }
