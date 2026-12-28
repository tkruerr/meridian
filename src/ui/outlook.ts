// Karte „Kriegsrat“: vor jeder Kriegserklärung die Aussichten, die Risiken und bessere Wege.

import { AMASS_REL, amassBlock, schemeBlock, shutOff, THREAT_COALITION, warOutlook } from '../sim';
import { topicHtml } from './art';
import { flagHtml } from './flags';
import { t } from './i18n';
import { signed, type WinCtx } from './windows';

export function councilCard(c: WinCtx, foe: number): string {
  const { s, esc } = c, o = warOutlook(s, foe), n = { c: c.name(foe) }, me = Math.round((o.odds / (1 + o.odds)) * 100);
  const v = (o.odds >= 1 ? o.odds : 1 / o.odds), times = (v >= 10 ? Math.round(v) : Math.round(v * 10) / 10).toLocaleString(c.lang);
  const list = (ids: number[]) => ids.slice(0, 4).map(c.name).join(', ') + (ids.length > 4 ? ' …' : '');
  const facts: [string, string, string][] = [], shut = shutOff(s, foe);
  if (o.mate >= 0) facts.push(['good', 'Handshake', t('kc_mate', { a: c.name(o.mate) })]);
  // Heute stehende Soldaten und was sich noch einziehen lässt: Der Gegner rüstet nach der Kriegserklärung auf
  const side = [foe, ...o.helpers], men = (ids: number[]) => c.fmt(ids.reduce((q, i) => q + s.stats[i].armyStrength, 0)), rest = (ids: number[]) => c.fmt(ids.reduce((q, i) => q + s.countries[i].manpower, 0));
  facts.push(['', 'Users', t('kc_men', { a: men([s.player]), ar: rest([s.player]), b: men(side), br: rest(side) })]);
  facts.push(o.helpers.length ? ['bad', 'HeartHandshake', t('kc_help', { list: list(o.helpers) })] : ['good', 'HeartHandshake', t('kc_alone')]);
  if (o.rear >= 0) facts.push(['bad', 'Eye', t('kc_rear', { a: c.name(o.rear) })]);
  if (!shut && o.far.share > 0.25) facts.push(['bad', 'Hourglass', t('kc_far', { p: Math.round(o.far.share * 100), n: o.far.days })]);
  if (o.days >= 0 && o.days < 365) facts.push(['bad', 'Coins', t('kc_gold', { n: o.days })]);
  facts.push(o.anger ? ['', 'Earth', t('kc_anger', { n: o.anger })] : ['good', 'Scale', t('kc_just')]);
  // Wie viel Land nimmt die Welt hin?
  if (o.threat >= THREAT_COALITION) facts.push(['bad', 'Earth', t(o.calm < 5 ? 'mh_none' : 'mh_part', { n: o.calm, all: o.land, v: o.threat })]);
  const plan = s.scheme ? s.scheme.foe === foe && !s.scheme.hit : schemeBlock(s, foe) === '';
  const btn = (a: string, icon: string, head: string, sub: string, x = '') => `<button ${x} data-a="${a}" data-v="${foe}">${icon}<span>${esc(head)}<small>${esc(sub)}</small></span></button>`;
  return `<div class="offer envoy waraim council" role="dialog">${topicHtml('of_ultimatum', 'dare:last', foe)}<b class="from">${flagHtml(s.countries[foe], 'huge')}${esc(t('kc', n))}</b>
    ${shut ? `<p><strong class="bad">${esc(t('kc_shut'))}</strong> ${esc(t(shut.length ? 'kc_shut_s' : 'kc_shut_0', { list: shut.slice(0, 4).map(c.name).join(', ') }))}</p>` : `<p><strong class="${o.level < 2 ? 'good' : o.level > 2 ? 'bad' : ''}">${esc(t('kc_' + o.level))}</strong> ${esc(t(o.odds > 1 / 1.1 && o.odds < 1.1 ? 'kc_even' : o.odds >= 1 ? 'kc_more' : 'kc_less', { v: times }))}</p>
    <div class="ringbar" role="img" aria-label="${esc(t('kc_bar', { n: me }))}"><i style="width:${me}%"></i></div>
    <p class="hint">${esc(t('kc_test', { w: o.win, l: o.lose }))}</p>`}
    <ul class="rows">${facts.map(([cls, ic, x]) => `<li class="${cls}">${c.icon(ic)}<span class="grow">${esc(x)}</span></li>`).join('')}</ul>
    <div class="aims">${btn('warGo', c.icon('Swords'), t('declare'), t('kc_go'), 'class="war"')}${amassBlock(s, foe) ? '' : btn('amass', c.icon('Tent'), t('ams_first'), t('ams_first_s', { v: signed(AMASS_REL) }))}${plan ? btn('warPlan', c.icon('Eye'), t('kc_plan'), t('kc_plan_s'), 'data-p="plans"') : ''}${o.easier >= 0 ? `<button data-a="warEasier" data-v="${o.easier}">${flagHtml(s.countries[o.easier])}<span>${esc(t('kc_easy', { a: c.name(o.easier) }))}<small>${esc(t('kc_easy_s'))}</small></span></button>` : ''}</div>
    <button class="link" data-a="warNo">${esc(t('kc_no'))}</button></div>`;
}
