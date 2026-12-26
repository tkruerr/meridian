// Ruf des Herrschers im Fenster „Staat“ und auf dem Endbildschirm.

import { FAME_IDS, FAME_LEVELS, fameFx, famePoints } from '../sim';
import { t } from './i18n';
import { bar, fxText, type WinCtx } from './windows';

export const FAME_ICON: Record<string, string> = { iron: 'Swords', kind: 'Heart', sly: 'Eye', builder: 'Building2', friend: 'Handshake' };
/** Fünfeck des Herrschers: je Seite eine Achse, die Ringe sind die beiden Stufen. */
function star(c: WinCtx): string {
  const { s } = c, max = FAME_LEVELS[FAME_LEVELS.length - 1], R = 46;
  const at = (i: number, r: number) => { const a = (i / FAME_IDS.length) * 2 * Math.PI - Math.PI / 2; return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`; };
  const ring = (r: (i: number) => number) => FAME_IDS.map((_, i) => at(i, r(i))).join(' ');
  const icons = FAME_IDS.map((id, i) => { const [x, y] = at(i, R + 13).split(',').map(Number); return `<g class="${s.fame?.id === id ? 'on' : ''}" transform="translate(${x - 8} ${y - 8})">${c.icon(FAME_ICON[id]).replace('<svg', '<svg width="16" height="16"')}</g>`; }).join('');
  return `<svg class="famestar" viewBox="-70 -70 140 134" aria-hidden="true">${FAME_LEVELS.map((l) => `<polygon points="${ring(() => (R * l) / max)}"/>`).join('')}${FAME_IDS.map((_, i) => `<path d="M0 0L${at(i, R)}"/>`).join('')}<polygon class="me" points="${ring((i) => 3 + (R - 3) * Math.min(1, famePoints(s, FAME_IDS[i]) / max))}"/>${icons}</svg>`;
}
export function fameHtml(c: WinCtx): string {
  const { s, esc } = c, f = s.fame, fx = fameFx(s), max = FAME_LEVELS[FAME_LEVELS.length - 1];
  const goal = (v: number) => { const next = FAME_LEVELS.findIndex((l) => v < l); return next < 0 ? t('faMax') : t('faGoal', { a: Math.floor(v), b: FAME_LEVELS[next] }); };
  const rows = FAME_IDS.map((id) => `<li class="${f?.id === id ? 'on' : ''}">${c.icon(FAME_ICON[id])}<span><b>${esc(t('fa_' + id))}</b><small>${esc(t('fad_' + id))}</small></span><span class="fameto">${bar(famePoints(s, id) / max)}<small>${esc(goal(famePoints(s, id)))}</small></span></li>`).join('');
  const now = f?.id ? `<b>${esc(t('fa_' + f.id))}</b><p class="hint">${esc(t('fameNow', { n: t('fa_' + f.id), w: t('faLvl_' + f.lvl) }))}</p>` : `<p class="hint">${esc(t('fameNone'))}</p>`;
  return `<h3>${esc(t('fame'))}</h3><div class="famehead">${star(c)}<div>${now}${fx ? `<span class="good">${esc(fxText(fx))}</span>` : ''}</div></div><ul class="fame">${rows}</ul>`;
}
