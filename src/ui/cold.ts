// Weltspannung im Ratsfenster und in der Lage (nur Startwelt „Kalter Krieg“).

import { ARMS_HEAT, COLD_BRINK, SMEAR_COH, SMEAR_HEAT, TALK_HEAT, coldBlock, coldGold, leagueOf, sideOf, smearSide, type ColdAct } from '../sim';
import { topicHtml } from './art';
import { t } from './i18n';
import { flag, signed, type WinCtx } from './windows';

const ICON: Record<ColdAct, string> = { talk: 'Handshake', arms: 'Coins', smear: 'Vote' };
export function coldHtml(c: WinCtx): string {
  const { s, esc } = c, k = s.cold;
  if (!k) return '';
  const me = sideOf(s, s.player), h = Math.round(k.heat);
  const side = (i: 0 | 1) => { const l = leagueOf(s, k.lead[i]); return `<div><b>${flag(c, k.lead[i])}${esc(t(i ? 'co_east' : 'co_west'))}</b><small>${esc(t('co_side', { n: l?.members.length ?? 0, coh: Math.round(l?.coh ?? 0) }))}</small></div>`; };
  const btn = (act: ColdAct) => {
    const why = coldBlock(s, act), v = coldGold(s, act), n = { v: c.fmt(Math.abs(v)), h: signed(act === 'talk' ? TALK_HEAT : act === 'arms' ? ARMS_HEAT : SMEAR_HEAT), c: c.name(k.lead[smearSide(s)]), z: SMEAR_COH };
    return `<button data-cmd="${esc(JSON.stringify({ t: 'cold', act }))}" ${why ? 'disabled' : ''}>${c.icon(ICON[act])}<span>${esc(t('co_' + act, n))}<small>${esc(why ? t('co_no_' + why, { date: c.fdate(k.wait ?? 0), v: n.v }) : t(`co_${act}_s`, n))}</small></span></button>`;
  };
  return `<section class="cold waraim ${h >= COLD_BRINK ? 'brink' : ''}">${topicHtml(h >= COLD_BRINK || k.hot ? 'cold2' : h < 25 ? 'cold0' : 'cold1')}<h3>${esc(t('co'))} <b>${h}</b></h3>
    <div class="heat" role="meter" aria-valuenow="${h}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(t('co'))}"><i style="left:${h}%"></i></div><div class="heatends"><span>${esc(t('co_0'))}</span><span>${esc(t('co_100'))}</span></div>
    <p class="hint">${esc(t(k.hot ? 'co_hot' : me < 0 ? 'co_free' : 'co_in', { c: me < 0 ? '' : c.name(k.lead[me as 0 | 1]) }))}</p><div class="sides">${side(0)}${side(1)}</div>${k.hot ? '' : `<div class="aims">${btn('talk')}${btn('arms')}${btn('smear')}</div>`}</section>`;
}
export function coldSituation(c: WinCtx): { cls: string; text: string; w: 'council' }[] {
  const k = c.s.cold;
  return k ? [{ cls: k.hot || k.heat >= COLD_BRINK ? 'bad' : k.heat < 25 ? 'good' : '', text: t(k.hot ? 'co_hot' : k.heat >= COLD_BRINK ? 'sit_brink' : 'sit_cold2', { n: Math.round(k.heat) }), w: 'council' }] : [];
}
