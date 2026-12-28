// Baupläne im Forschungsfenster: was Freunde verkaufen und wer dem Spieler etwas abkauft.

import { PRINT_REL, PRINT_SHARE, printBlock, printBuyers, printOffers, treeDone, type PrintDeal } from '../sim';
import { t } from './i18n';
import { cmdBtn, flag, hint, type WinCtx } from './windows';

export function printHtml(c: WinCtx): string {
  const { s, esc } = c, buy = printOffers(s), sell = printBuyers(s), wait = s.day < (s.printNext ?? 0);
  const row = (x: PrintDeal, sale: boolean) => {
    const o = sale ? x.to : x.from, n = Math.round(x.days), why = printBlock(s, x.from, x.to, x.id);
    const text = sale ? t('bpr_to', { c: c.name(o) }) : t(n === 1 ? 'bpr_from1' : 'bpr_from', { c: c.name(o), n });
    return `<li>${flag(c, o)}<span class="grow"><b>${esc(t('tech_' + x.id))}</b><small>${esc(text)}</small></span>${cmdBtn(c, `<span>${esc(t(sale ? 'bpr_sell' : 'bpr_buy'))} <small>${c.icon('Coins')}${sale ? '+' : ''}${esc(c.fmt(x.gold))}</small></span>`, { t: 'print', target: o, id: x.id, sell: sale }, why === '' ? '' : why === 'gold' ? t('bb_gold') : t('sch_no'), sale ? t('bpr_sellTip') : '')}</li>`;
  };
  const list = (l: PrintDeal[], sale: boolean) => `<ul class="rows">${l.map((x) => row(x, sale)).join('')}</ul>`;
  const sales = wait ? hint(c, t('bpr_wait', { date: c.fdate(s.printNext) })) : sell.length ? `<h4>${esc(t('bpr_buyers'))}</h4>${list(sell, true)}` : '';
  // Wer alles kann, kauft nichts mehr, verkauft aber noch
  if (treeDone(s, s.player)) return `<h3 class="bpr">${esc(t('bpr'))}</h3>${hint(c, t('bpr_late', { n: PRINT_REL }))}${sales}`;
  return `<h3 class="bpr">${esc(t('bpr'))}</h3>${hint(c, t('bpr_hint', { n: Math.round(PRINT_SHARE * 100) }))}${buy.length ? list(buy, false) : hint(c, t('bpr_noBuy', { n: PRINT_REL }))}${sales}`;
}
