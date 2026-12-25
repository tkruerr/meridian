// Neutralität und Schutzmächte im Fenster „Staat“.

import { NEUTRAL_DAYS, SHIELD_FEE, isNeutral, neutralBlock, relation, shieldCost, shieldOffers, shieldsOf } from '../sim';
import { t } from './i18n';
import type { WinCtx } from './windows';

const SHOWN = 4;
export function shieldHtml(c: WinCtx): string {
  const { s, esc } = c, p = s.player, k = s.countries[p], on = isNeutral(s, p), cmd = (x: object) => esc(JSON.stringify(x));
  const why = neutralBlock(s, p, !on);
  const text = why === 'wait' ? t('policyWait', { date: c.fdate(on ? k.neutral! + NEUTRAL_DAYS : k.nextNeutral) }) : why ? t('nb_' + why) : '';
  const have = shieldsOf(s, p), offers = shieldOffers(s, p).slice(0, SHOWN), fee = c.fmt(shieldCost(s, p));
  const row = (id: number, small: string, btn: string) => `<li><span class="grow"><b>${esc(c.name(id))}</b><small>${esc(small)}</small></span>${btn}</li>`;
  // In der Not gerufener Schutz (loom.ts) kostet mehr und läuft aus
  const paid = (id: number) => { const g = s.guarantees!.find((x) => x.by === id && x.of === p && x.fee)!; return t('shPays', { v: c.fmt((shieldCost(s, p) / SHIELD_FEE) * g.fee!) }) + (g.until ? ` · ${t('until', { date: c.fdate(g.until) })}` : ''); };
  const list = have.map((id) => row(id, paid(id), `<button data-cmd="${cmd({ t: 'unprotect', target: id })}">${esc(t('shEnd'))}</button>`))
    .concat(offers.map((o) => row(o.id, o.why === 'ok' ? t('shAsk', { v: fee }) : t('shw_' + o.why, { v: relation(s, p, o.id) }), `<button data-cmd="${cmd({ t: 'protect', target: o.id })}" ${o.why === 'ok' ? '' : 'disabled'}>${esc(t('shGo'))}</button>`)));
  return `<h3>${esc(t('neutrality'))}</h3><div class="row"><button class="opt" data-cmd="${cmd({ t: 'neutral', on: !on })}" ${why ? 'disabled' : ''} aria-pressed="${on}" title="${esc(text)}"><span><b>${esc(t(on ? 'neutralEnd' : 'neutralGo'))}</b><small>${esc(t('neutralHint'))}</small></span></button></div>${text ? `<p class="hint">${esc(text)}</p>` : ''}
    <h3>${esc(t('shields'))}</h3><p class="hint">${esc(t('shHint', { n: Math.round(SHIELD_FEE * 100) }))}</p>${list.length ? `<ul class="rows">${list.join('')}</ul>` : `<p class="hint">${esc(t('shNone'))}</p>`}`;
}
