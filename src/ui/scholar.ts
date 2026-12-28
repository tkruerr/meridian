// Forschungsbund im Forschungsfenster: der Partner und was er bringt, oder die drei lohnendsten Länder zur Auswahl.

import { SCHOLAR_DAYS, SCHOLAR_REL, SCHOLAR_KNOWS, SCHOLAR_BASE, scholarBlock, scholarCost, scholarGives, scholarMate, scholarPicks, scholarTop, SCHOLAR_SAME } from '../sim';
import { t } from './i18n';
import { cmdBtn, flag, hint, type WinCtx } from './windows';

const pct = (v: number) => String(Math.round(v * 100));
export function scholarHtml(c: WinCtx): string {
  const { s, esc } = c, p = s.player, by = scholarMate(s), head = `<h3 class="sch">${esc(t('sch'))}</h3>`;
  const swap = (id: number) => `${t('sch_swap', { a: scholarGives(s, id, p), b: scholarGives(s, p, id) })}${scholarTop(s, p, id) ? ' ' + t('sch_top', { n: pct(SCHOLAR_SAME) }) : ''}`;
  if (by >= 0) return `${head}<ul class="rows"><li>${flag(c, by)}<span class="grow"><b>${esc(c.name(by))}</b><small>${esc(`${swap(by)} ${t('sch_got', { n: Math.floor(s.scholar!.got) })}`)}</small></span>${cmdBtn(c, esc(t('sch_leave')), { t: 'scholar', target: -1 }, '', t('sch_leaveTip'))}</li></ul>`;
  const picks = scholarPicks(s);
  const why = (id: number) => { const b = scholarBlock(s, id); return b === '' ? '' : b === 'gold' ? t('bb_gold') : b === 'wait' ? t('sch_wait', { date: c.fdate(s.scholar!.next) }) : t('sch_no'); };
  return `${head}${hint(c, t('sch_hint', { k: pct(SCHOLAR_KNOWS), b: pct(SCHOLAR_BASE) }))}${picks.length ? `<ul class="rows">${picks.map((id) => `<li>${flag(c, id)}<span class="grow"><b>${esc(c.name(id))}</b><small>${esc(swap(id))}</small></span>${cmdBtn(c, `<span>${esc(t('sch_join'))} <small>${c.icon('Coins')}${esc(c.fmt(scholarCost(s)))}</small></span>`, { t: 'scholar', target: id }, why(id), t('sch_cost', { n: SCHOLAR_DAYS }))}</li>`).join('')}</ul>` : hint(c, t('sch_none', { n: SCHOLAR_REL }))}`;
}
