// Ruf des Herrschers im Fenster „Staat“ und auf dem Endbildschirm.

import { FAME_IDS, FAME_LEVELS, fameFx, famePoints } from '../sim';
import { t } from './i18n';
import { bar, fxText, type WinCtx } from './windows';

export const FAME_ICON: Record<string, string> = { iron: 'Swords', kind: 'Heart', sly: 'Eye', builder: 'Building2', friend: 'Handshake' };
export function fameHtml(c: WinCtx): string {
  const { s, esc } = c, f = s.fame, fx = fameFx(s), max = FAME_LEVELS[FAME_LEVELS.length - 1];
  const rows = FAME_IDS.map((id) => `<li class="${f?.id === id ? 'on' : ''}">${c.icon(FAME_ICON[id])}<span><b>${esc(t('fa_' + id))}</b><small>${esc(t('fad_' + id))}</small></span>${bar(famePoints(s, id) / max)}</li>`).join('');
  return `<h3>${esc(t('fame'))}</h3><p class="hint">${esc(f?.id ? t('fameNow', { n: t('fa_' + f.id), w: t('faLvl_' + f.lvl) }) : t('fameNone'))}${fx ? ` <span class="good">${esc(fxText(fx))}</span>` : ''}</p><ul class="fame">${rows}</ul>`;
}
