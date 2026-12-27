// Der Drache in allen Größen: Ei, Baby und ausgewachsen als Feuer-, Wasser- oder Steindrache. Gezeichnet um den Nullpunkt, Füße bei 0, etwa 60 hoch.

import type { DragonKind } from '../sim';

type Ctx = CanvasRenderingContext2D;
export const DRAKE_COLORS: Record<DragonKind | 'baby', readonly [body: string, dark: string, belly: string, wing: string]> = {
  baby: ['#6cc07a', '#3f8a56', '#f4ecb4', '#a5dca0'], fire: ['#e0523a', '#8f2a22', '#ffd68a', '#ff9b4a'], water: ['#3f9ad6', '#215f94', '#d9f3f6', '#7fd6e6'], stone: ['#8b8299', '#574f68', '#ded6e2', '#b9a7cf'],
};
const ell = (c: Ctx, f: string, x: number, y: number, a: number, b = a, r = 0): void => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); };
const poly = (c: Ctx, f: string, ...p: number[]): void => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const curve = (c: Ctx, f: string, w: number, ...p: [number, number, number, number, number, number]): void => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[2], p[3], p[4], p[5]); c.stroke(); };
function wing(c: Ctx, dark: string, light: string, up: number): void {
  c.save(); c.translate(-4, -30); c.rotate(up); c.fillStyle = light; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-14, -30, -40, -32); c.quadraticCurveTo(-33, -22, -36, -12); c.quadraticCurveTo(-26, -14, -23, -4); c.quadraticCurveTo(-14, -8, 0, 6); c.fill();
  curve(c, dark, 2.6, 0, 0, -14, -28, -40, -32); curve(c, dark, 1.4, -4, -8, -20, -22, -36, -12); curve(c, dark, 1.4, -2, -3, -12, -12, -23, -4); c.restore();
}
/** happy: Mund offen; spit: Feuer, Wasser oder Steine aus dem Maul */
export function drake(c: Ctx, kind: DragonKind | null, spit = false): void {
  const [body, dark, belly, wg] = DRAKE_COLORS[kind ?? 'baby'];
  c.save(); c.lineJoin = 'round';
  if (kind) { wing(c, dark, dark, -0.35); }
  curve(c, body, kind ? 9 : 7, -12, -9, -34, -4, -40, -20); poly(c, dark, -45, -18, -40, -31, -34, -19); // Schwanz
  for (const x of [-9, 8]) { ell(c, dark, x, -4, 6.4, 5); ell(c, belly, x + 4, -1.6, 1.6, 1.3); }
  ell(c, body, 0, -17, kind ? 17 : 14, kind ? 15 : 13); ell(c, belly, 5, -14, 9.4, 11);
  c.strokeStyle = 'rgba(70,40,30,.22)'; c.lineWidth = 1.1; for (const y of [-20, -15, -10]) { c.beginPath(); c.arc(5, y - 7, 9, 0.7, 2.44); c.stroke(); }
  if (kind) curve(c, body, 13, 6, -26, 15, -34, 14, -42);
  const hx = kind ? 18 : 6, hy = kind ? -48 : -36, k = kind ? 1 : 1.12;
  for (const [x, y] of kind ? [[-14, -28], [-5, -33], [4, -40]] : [[-12, -24], [-6, -30]]) poly(c, dark, x - 4, y + 5, x - 3, y - 5, x + 4, y + 1);
  if (kind) wing(c, dark, wg, 0.12); else { c.save(); c.translate(-3, 4); c.scale(0.42, 0.42); wing(c, dark, wg, 0.1); c.restore(); }
  c.save(); c.translate(hx, hy); c.scale(k, k);
  if (kind === 'stone') { poly(c, '#efe6d6', -8, -8, -15, -20, -2, -12); poly(c, '#efe6d6', 2, -12, 0, -24, 8, -11); } else if (kind === 'fire') { poly(c, '#ffd15a', -8, -8, -18, -17, -3, -12); poly(c, '#ffd15a', 1, -11, -3, -23, 7, -12); } else if (kind === 'water') { poly(c, wg, -9, -4, -21, -12, -15, 0, -20, 8, -8, 6); poly(c, wg, -3, -11, 2, -21, 7, -10); } else { ell(c, dark, -6, -12, 2.6, 4, -0.4); ell(c, dark, 4, -13, 2.6, 4, 0.2); }
  ell(c, body, 0, 0, 13, 11.6); ell(c, body, 11, 4, 9.4, 7); ell(c, dark, 16.4, 1.4, 1.2, 1.5); ell(c, 'rgba(255,130,130,.45)', 4, 6, 3, 2);
  ell(c, '#fff', 3, -3, 5, 5.8); ell(c, '#241a2a', 4.4, -2.4, 3.1, 3.9); ell(c, '#fff', 5.4, -4.2, 1.2);
  if (spit) { poly(c, '#5a1f2a', 10, 7, 20, 5, 17, 10.6); } else curve(c, '#5a2a30', 1.4, 9, 8, 14, 11, 18.6, 7);
  if (kind === 'stone') { ell(c, dark, -7, 4, 2); ell(c, dark, -10, -2, 1.6); }
  if (spit && kind === 'fire') { poly(c, '#ff7a2a', 19, 6, 50, -8, 44, 3, 58, 8, 44, 13, 50, 24); poly(c, '#ffd84a', 21, 7, 40, 0, 37, 7, 44, 10, 34, 13); }
  if (spit && kind === 'water') { curve(c, '#7fd6f6', 6, 20, 7, 40, -8, 54, 18); curve(c, '#e2fbff', 2, 20, 7, 40, -10, 54, 16); }
  if (spit && kind === 'stone') for (const [x, y, r] of [[27, 6, 3.4], [36, 1, 4.4], [47, 8, 5], [56, 2, 3.4]]) ell(c, '#6d6478', x, y, r, r * 0.85);
  c.restore(); c.restore();
}
export function drakeEgg(c: Ctx, crack = false): void {
  ell(c, 'rgba(0,0,0,.25)', 0, 0, 14, 3); c.save(); c.beginPath(); c.moveTo(0, -36); c.bezierCurveTo(18, -34, 20, 1, 0, 1); c.bezierCurveTo(-20, 1, -18, -34, 0, -36); c.fillStyle = '#f0dcae'; c.fill(); c.clip();
  for (const [x, y, r] of [[-7, -24, 4], [7, -17, 5], [-4, -8, 4], [9, -31, 3], [-13, -13, 3], [4, -1, 3]]) ell(c, '#6cc07a', x, y, r); ell(c, 'rgba(255,255,255,.5)', -5, -28, 3, 6, 0.4); c.restore();
  if (crack) { c.strokeStyle = '#6a4a2a'; c.lineWidth = 1.4; c.beginPath(); for (const [x, y] of [[-14, -15], [-8, -20], [-4, -13], [2, -20], [7, -13], [14, -17]]) c.lineTo(x, y); c.stroke(); }
}
