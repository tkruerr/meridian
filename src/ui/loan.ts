// Kredite im Fenster „Handel“: Gold leihen, verleihen, zurückzahlen.

import { DEFAULT_REL, DEFAULT_STAB, LOAN_BAN, LOAN_MAX, LOAN_SIZES, SEIZE_PART, SEIZE_PAY, claimCost, claims, creditsOf, debtsOf, loanBlock, loanLeft, loanPayoff, loanRate, loanSum, shaky, type Loan } from '../sim';
import { t } from './i18n';
import { bar, capitalPic, cmdBtn, flag, type WinCtx } from './windows';

export function loanHtml(c: WinCtx): string {
  const { s, esc, fmt } = c, p = s.player, gold = s.countries[p].treasury;
  const pct = (x: number) => Math.round(x * 100);
  const head = (l: Loan, o: number) => `${flag(c, o)}<span class="grow"><b>${esc(c.name(o))}</b><small>${l.seized ? `${esc(t('loSeized'))} ` : ''}${esc(t('loRow', { v: fmt(loanLeft(l)), pay: fmt(l.pay), n: l.left }))}</small>${l.seized ? '' : bar(1 - l.left / 730, 'ok')}</span>`;
  const debts = debtsOf(s, p), credits = creditsOf(s, p);
  const mine = debts.map((l) => `<li>${head(l, l.a)}<span class="duo">${cmdBtn(c, esc(t('loRepay', { v: fmt(loanPayoff(l)) })), { t: 'repay', target: l.a }, gold < loanPayoff(l) ? t('bb_gold') : '', t('loRepayHint'))}${l.seized ? '' : cmdBtn(c, esc(t('loStop')), { t: 'default', target: l.a }, '', t('loStopHint', { rel: DEFAULT_REL, stab: DEFAULT_STAB, n: LOAN_BAN / 365, p: SEIZE_PAY * 100, q: SEIZE_PART * 100 }))}</span></li>`).join('');
  const theirs = credits.map((l) => `<li>${head(l, l.b)}${cmdBtn(c, esc(t('loForgive')), { t: 'forgive', target: l.b }, '', t('loForgiveHint'))}</li>`).join('');
  const others = s.countries.filter((k) => k.alive && k.id !== p).map((k) => k.id);
  // Je Summe das günstigste Angebot
  const ban = (s.loanBan ?? 0) > s.day;
  const offers = LOAN_SIZES.map((_, i) => {
    const from = others.filter((o) => loanBlock(s, o, p, i) === '').sort((a, b) => loanRate(s, a, p, i) - loanRate(s, b, p, i) || a - b)[0];
    if (from === undefined) return '';
    const sum = loanSum(s, p, i), r = loanRate(s, from, p, i);
    return cmdBtn(c, `${capitalPic(s, from)}${flag(c, from)}<span><b>${esc(t('loTake', { v: fmt(sum) }))}</b><small>${esc(t('loOffer', { c: c.name(from), pay: fmt((sum * (1 + r)) / 730), r: pct(r) }))}</small></span>`, { t: 'borrow', target: from, size: i }, '', '', 'opt');
  }).join('');
  const why = ban ? t('loBan', { date: c.fdate(s.loanBan!) }) : debts.length >= LOAN_MAX ? t('loMax', { n: LOAN_MAX }) : t('loNone');
  const needy = others.map((o) => ({ o, i: [2, 1, 0].find((i) => loanBlock(s, p, o, i) === '') })).filter((x) => x.i !== undefined).sort((a, b) => Number(shaky(s, a.o)) - Number(shaky(s, b.o)) || loanSum(s, b.o, b.i!) - loanSum(s, a.o, a.i!)).slice(0, 4);
  const lend = needy.map(({ o, i }) => { const r = loanRate(s, p, o, i!); return cmdBtn(c, `${capitalPic(s, o)}${flag(c, o)}<span><b>${esc(t('loLend', { c: c.name(o), v: fmt(loanSum(s, o, i!)) }))}</b><small>${esc(t('loLendSub', { v: fmt(loanSum(s, o, i!) * (1 + r)), r: pct(r) }))}${shaky(s, o) ? ` <b class="bad">${esc(t('loRisky'))}</b>` : ''}</small></span>`, { t: 'lend', target: o, size: i! }, '', '', 'opt'); }).join('');
  const buy = claims(s).slice(0, 4).map((l) => { const v = claimCost(s, l); return `<li>${flag(c, l.b)}<span class="grow"><b>${esc(t('loBuyRow', { c: c.name(l.b) }))}</b><small>${esc(t('loBuySub', { a: c.name(l.a), n: l.left, v: fmt(loanLeft(l)) }))}${shaky(s, l.b) ? ` <b class="bad">${esc(t('loShaky'))}</b>` : ''}</small></span>${cmdBtn(c, esc(t('loBuyFor', { v: fmt(v) })), { t: 'claim', from: l.a, of: l.b }, gold < v ? t('bb_gold') : '')}</li>`; }).join('');
  return `<h3>${esc(t('loTitle'))}</h3>${mine ? `<ul class="rows">${mine}</ul>` : ''}${offers ? `<div class="row loans">${offers}</div>` : `<p class="hint">${esc(why)}</p>`}<p class="hint">${esc(t('loHint'))}</p>
    <h3>${esc(t('loOut'))}</h3>${theirs ? `<ul class="rows">${theirs}</ul>` : ''}${lend ? `<div class="row loans">${lend}</div>` : `<p class="hint">${esc(t('loNoNeed'))}</p>`}<p class="hint">${esc(t('loOutHint'))}</p>
    <h3>${esc(t('loBuy'))}</h3>${buy ? `<ul class="rows claims">${buy}</ul>` : `<p class="hint">${esc(t('loBuyNone'))}</p>`}<p class="hint">${esc(t('loBuyHint'))}</p>`;
}
