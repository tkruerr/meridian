// Lagekarte des Geheimdienstes: der Weg des laufenden Auftrags von der eigenen Hauptstadt zum Ziel.
import { t } from './i18n';
import { worldPics } from './seachart';
import { tradeNet } from './tradenet';
import { flag, type WinCtx } from './windows';

/** `done`: Fortschritt 0 bis 1. Der Agent bleibt im Bild immer zwischen den beiden Flaggen. */
export function spyMap(c: WinCtx, target: number, done: number): string {
  const { s, esc } = c, pics = worldPics(s, target);
  if (!pics) return '';
  const n = tradeNet({ ...s, trades: [] }, s.player, [target], 3, 95), q = n.partners[0], [hx, hy] = n.home;
  const side = q.fx < hx ? -1 : 1, mx = (hx + q.fx) / 2 + (q.fy - hy) * 0.22 * side, my = (hy + q.fy) / 2 - (q.fx - hx) * 0.22 * side, u = Math.max(0, Math.min(1, done));
  const at = (v: number): [number, number] => [(1 - v) ** 2 * hx + 2 * v * (1 - v) * mx + v * v * q.fx, (1 - v) ** 2 * hy + 2 * v * (1 - v) * my + v * v * q.fy];
  const path = (a: number, b: number) => { let d = ''; for (let i = 0; i <= 24; i++) { const [x, y] = at(a + ((b - a) * i) / 24); d += `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`; } return d; };
  const px = (x: number, y: number) => `left:${(((x - n.x) / n.w) * 100).toFixed(2)}%;top:${(((y - n.y) / n.h) * 100).toFixed(2)}%`, [ax, ay] = at(0.3 + u * 0.4);
  return `<div class="tradenet spymap" role="img" aria-label="${esc(t('sm_alt', { c: c.name(target), n: Math.round(u * 100) }))}"><svg viewBox="${n.x.toFixed(1)} ${n.y.toFixed(1)} ${n.w.toFixed(1)} ${n.h.toFixed(1)}" preserveAspectRatio="none" aria-hidden="true">${pics}<path class="plan" vector-effect="non-scaling-stroke" d="${path(0.3 + u * 0.4, 1)}"/><path vector-effect="non-scaling-stroke" d="${path(0, 0.3 + u * 0.4)}"/></svg><i style="${px(hx, hy)}">${flag(c, s.player)}</i><i class="goal" style="${px(q.fx, q.fy)}">${flag(c, target)}</i><i class="spy" style="${px(ax, ay)}">${c.icon('Eye')}</i></div>`;
}
