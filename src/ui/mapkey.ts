// Bildtafel in der Hilfe: dieselben Zeichen wie auf der Karte, vom selben Zeichner, mit einem Satz dazu.

import type { Graphics } from 'pixi.js';
import { drawDeposit } from '../render/cityscape';
import { drawBeast } from '../render/fauna';
import { make } from './art';
import { t } from './i18n';

type Ctx = CanvasRenderingContext2D;
interface Paint { color: number; alpha?: number; width?: number; cap?: CanvasLineCap; join?: CanvasLineJoin }
/** Gibt einer Leinwand die wenigen Befehle von Pixi, die die Kartenzeichen brauchen. */
export function asGraphics(c: Ctx): Graphics {
  let done = true; // nach dem Malen beginnt mit der nächsten Form ein neuer Pfad
  const open = () => { if (done) { c.beginPath(); done = false; } };
  const css = (p: Paint) => `rgba(${p.color >> 16},${(p.color >> 8) & 255},${p.color & 255},${p.alpha ?? 1})`;
  const g = {
    moveTo(x: number, y: number) { open(); c.moveTo(x, y); return g; },
    lineTo(x: number, y: number) { open(); c.lineTo(x, y); return g; },
    poly(v: number[]) { open(); c.moveTo(v[0], v[1]); for (let i = 2; i < v.length; i += 2) c.lineTo(v[i], v[i + 1]); c.closePath(); return g; },
    circle(x: number, y: number, r: number) { return g.ellipse(x, y, r, r); },
    ellipse(x: number, y: number, a: number, b: number) { open(); c.moveTo(x + a, y); c.ellipse(x, y, a, b, 0, 0, Math.PI * 2); return g; },
    fill(p: Paint) { c.fillStyle = css(p); c.fill(); done = true; return g; },
    stroke(p: Paint) { c.strokeStyle = css(p); c.lineWidth = p.width ?? 1; c.lineCap = p.cap ?? 'butt'; c.lineJoin = p.join ?? 'miter'; c.stroke(); done = true; return g; },
  };
  return g as unknown as Graphics;
}

const W = 64, H = 48;
const SIGNS: Record<string, (c: Ctx) => void> = {
  army(c) {
    c.fillStyle = '#4a3a24'; c.strokeStyle = '#f4efe3'; c.lineWidth = 2.4; c.beginPath(); c.rect(15, 14, 30, 22); c.fill(); c.stroke();
    c.fillStyle = '#f4efe3'; c.beginPath(); c.arc(30, 23.5, 4.6, Math.PI, 0); c.fill(); c.fillRect(23.6, 23.2, 12.8, 1.8); c.beginPath(); c.arc(30, 26, 3.2, 0, Math.PI); c.fill(); c.fillRect(24, 30.4, 12, 3.4);
    c.font = '700 14px "Barlow Semi Condensed",sans-serif'; c.lineWidth = 3; c.strokeStyle = '#0b1624'; c.strokeText('3', 48, 19); c.fillText('3', 48, 19);
  },
  star(c) {
    c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 6 : 14; c.lineTo(32 + Math.cos(a) * r, 25 + Math.sin(a) * r); } c.closePath();
    c.fillStyle = '#e6b93f'; c.fill(); c.strokeStyle = '#0b1624'; c.lineWidth = 2; c.stroke();
  },
  herd(c) { for (const [x, y, k] of [[-3, 0, 0.72], [26, 11, 0.5]]) { c.save(); c.translate(x, y); c.scale(k, k); drawBeast(c, 'elephant', 0); c.restore(); } },
  ...Object.fromEntries([0, 1, 2, 3].map((r) => ['res' + r, (c: Ctx) => drawDeposit(asGraphics(c), r, 32, 27, 2.1)])),
};
export const MAP_SIGNS = ['army', 'star', 'res0', 'res1', 'res2', 'res3', 'herd'] as const;
export const mapKey = (esc: (s: string) => string): string => `<ul class="mapkey">${MAP_SIGNS.map((id) => `<li><img alt="" src="${make('sign-' + id, W, H, 2, SIGNS[id])}"><span><b>${esc(t('mk_' + id))}</b><small>${esc(t(`mk_${id}_s`))}</small></span></li>`).join('')}</ul>`;
