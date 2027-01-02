// Exilregierung: ersetzt das Panel „Lage“, solange das eigene Land besetzt ist.

import { EXILE_ACTS, EXILE_ARMS, EXILE_DAYS, EXILE_RISE, enemiesOf, exileBlock, exileCost, exileHost, occupier, occupierTroops, risingArmies, supportTrend, type Command, type ExileAct } from '../sim';
import { planHtml, topicHtml } from './art';
import { flagHtml } from './flags';
import { fleeButton } from './flee';
import { t } from './i18n';
import type { WinCtx } from './windows';

const signed = (v: number) => (v > 0 ? '+' : '−') + c1(Math.abs(v));
const c1 = (v: number) => (Math.round(v * 10) / 10).toLocaleString(document.documentElement.lang === 'en' ? 'en' : 'de');

export function exileHtml(c: WinCtx): string {
  const { s, esc, fmt } = c, e = s.exile!, foe = occupier(s, s.player), host = exileHost(s), trend = supportTrend(s);
  const cmd = (x: Command) => esc(JSON.stringify(x)), wars = foe.id >= 0 ? enemiesOf(s, foe.id).length : 0;
  const acts = (Object.keys(EXILE_ACTS) as ExileAct[]).map((a) => {
    const why = exileBlock(s, a), cost = exileCost(s, a);
    return `<button class="opt" data-cmd="${cmd({ t: 'exile', act: a })}" ${why ? 'disabled' : ''} title="${esc(why ? t('xb_' + why, { date: c.fdate(e.next), n: EXILE_RISE }) : '')}">${planHtml('xa_' + a)}<span><b>${esc(t('xa_' + a))}</b><small>${esc(`${t('xad_' + a, { n: EXILE_ACTS[a].support, max: EXILE_ARMS, have: e.arms })}, ${cost ? t('xPay', { v: fmt(cost) }) : t('xFree')}`)}</small></span></button>`;
  }).join('');
  const wait = exileBlock(s, 'appeal') === 'wait' ? `<p class="hint">${esc(t('xb_wait', { date: c.fdate(e.next) }))}</p>` : '';
  const why = exileBlock(s, 'rise');
  // Reicht der Rückhalt, steht der Aufstand oben: Er ist dann der nächste Schritt.
  const rise = `<button class="war" data-cmd="${cmd({ t: 'exile', act: 'rise' })}" ${why ? 'disabled' : ''}>${c.icon('Swords')}${esc(t('xRise', { n: risingArmies(s) }))}</button><p class="hint">${esc(why ? t('xb_' + why, { n: EXILE_RISE, date: '' }) : t('xRiseHint'))}</p>`;
  return `<div class="exhead">${topicHtml('government')}<h2>${flagHtml(s.countries[s.player], 'big')}${esc(t('exile'))}</h2></div><p>${esc(t(e.support >= EXILE_RISE ? 'xIntroR' : s.day - e.from > 45 ? 'xIntroS' : 'xIntro', { host: host >= 0 ? c.name(host) : '?', date: c.fdate(e.from + EXILE_DAYS), n: EXILE_RISE }))}</p>
    <b>${esc(t('xSupport', { n: Math.round(e.support), v: signed(trend.value) }))}</b><span class="bar goalbar ${e.support >= EXILE_RISE ? 'ok' : ''}" style="--at:${EXILE_RISE}%"><i style="width:${Math.round(e.support)}%"></i></span>
    <p>${trend.parts.map((p) => `<span class="fx ${p.v > 0 ? 'good' : 'bad'}">${esc(t('xp_' + p.key))} ${signed(p.v)}</span>`).join(' ')}</p>
    ${why ? '' : rise}${wait}${fleeButton(c)}<div class="row exacts">${acts}</div>${why ? rise : ''}
    <dl><dt>${esc(t('xFoe'))}</dt><dd>${foe.id >= 0 ? flagHtml(s.countries[foe.id]) + ' ' + esc(c.name(foe.id)) : '?'}</dd><dt>${esc(t('xTroops'))}</dt><dd>${fmt(occupierTroops(s))}</dd><dt>${esc(t('xWars'))}</dt><dd>${wars}</dd><dt>${esc(t('xGold'))}</dt><dd>${fmt(s.countries[s.player].treasury)}</dd></dl>
    <button data-cmd="${cmd({ t: 'exile', act: 'quit' })}">${esc(t('xQuit'))}</button>`;
}
