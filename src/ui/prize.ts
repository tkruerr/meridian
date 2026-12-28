// Forschungspreis: ein Knopf unter der laufenden Forschung.

import { prizeBlock, prizeCost, prizeDays, PRIZE_SHARE } from '../sim';
import { t } from './i18n';
import { cmdBtn, hint, type WinCtx } from './windows';

export function prizeHtml(c: WinCtx): string {
  const p = c.s.player, why = prizeBlock(c.s, p);
  if (why === 'none' || why === 'late') return '';
  if (why === 'had') return hint(c, t('prz_had'));
  return `<div class="prize">${cmdBtn(c, `${c.icon('Trophy')}<span>${c.esc(t('prz_go'))}<small>${c.esc(t('prz_s', { v: c.fmt(prizeCost(c.s, p)), n: Math.max(1, Math.round(prizeDays(c.s, p))) }))}</small></span>`, { t: 'prize' }, why ? t('bb_gold') : '', t('prz_tip', { p: Math.round(PRIZE_SHARE * 100) }))}</div>`;
}
