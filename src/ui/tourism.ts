// Seite „Besucher“ im Städtefenster: wie viele Gäste kommen, was sie anlockt und die Reisewerbung.

import { adBlock, adCost, adGain, adRuns, AD_DAYS, BEACH_MAX, PACT_MAX, SIGHTS, visitOf, type Sight } from '../sim';
import { topicHtml } from './art';
import { percent, t } from './i18n';
import { expoHtml } from './expo';
import { sisterHtml } from './sister';
import { bar, cmdBtn, hint, type WinCtx } from './windows';

const ICON: Record<Sight, string> = { grand: 'Drama', wonder: 'Landmark', beach: 'Sun', pact: 'Handshake', sister: 'HeartHandshake', expo: 'FerrisWheel' }, MAX: Partial<Record<Sight, number>> = { beach: BEACH_MAX, pact: PACT_MAX };
export function tourismHtml(c: WinCtx): string {
  const { s, esc, fmt } = c, p = s.player;
  if (!s.cities) return '';
  const x = visitOf(s, p), v = s.stats[p].visit ?? 0, why = adBlock(s, p), gain = adGain(s, p), cost = adCost(s, p), idle = gain < cost * 0.02, dull = x.full ? 'vst_ad_full' : 'vst_ad_idle', pct = (n: number): string => (n * 100).toLocaleString(c.lang, { maximumFractionDigits: 2 }) + percent();
  const row = (icon: string, name: string, sub: string, right: string): string => `<li>${c.icon(icon)}<span><b>${esc(name)}</b><small>${esc(sub)}</small></span><b class="amount">${right}</b></li>`;
  const list = x.sights.map(([id, n]) => row(ICON[id], `${t('vst_' + id)}: ${n}`, t(`vst_${id}_s`, { n: MAX[id] ?? 0 }), n ? `<span class="good">+${esc(pct(n * SIGHTS[id]))}</span>` : '')).join('');
  const mood = row('Heart', t('vst_mood'), t('vst_mood_s'), `<span class="${x.mood >= 1 ? 'good' : 'bad'}">×${x.mood.toLocaleString(c.lang, { maximumFractionDigits: 2 })}</span>`);
  const ad = adRuns(s, p) ? `<p class="good">${esc(t('vst_ad_runs', { date: c.fdate(s.countries[p].adUntil!) }))}</p>${bar((s.countries[p].adUntil! - s.day) / AD_DAYS)}`
    : `<ul class="works plans"><li>${cmdBtn(c, `${c.icon('Megaphone')}<span><b>${esc(t('vst_ad_go'))}</b><small>${c.icon('Coins')}${esc(fmt(cost))}, ${esc(t('vst_ad_s', { n: AD_DAYS, g: fmt(gain) }))}</small>${!why && !idle && gain < cost ? `<small class="bad">${esc(t('vst_ad_poor'))}</small>` : ''}</span>`, { t: 'advert' }, why ? t(why === 'gold' ? 'bb_gold' : 'vst_ad_war') : idle ? t(dull) : '')}</li></ul>`;
  return `<section class="cold waraim guests">${topicHtml('festival')}<p>${esc(v > 0.005 ? t('vst_sum', { n: fmt(x.guests), v: fmt(v) }) : t('vst_none'))}${x.war ? ` <span class="bad">${esc(t('vst_war'))}</span>` : x.full ? ` ${esc(t('vst_full'))}` : ''}</p>
    ${s.expo ? expoHtml(c) : ''}<ul class="works sights">${list}${mood}</ul>${s.expo ? '' : expoHtml(c)}<h3>${esc(t('vst_ad'))}</h3>${ad}${!adRuns(s, p) && !why && idle ? hint(c, t(dull)) : ''}${hint(c, t('vst_ad_hint', { n: AD_DAYS }))}${sisterHtml(c)}</section>`;
}
