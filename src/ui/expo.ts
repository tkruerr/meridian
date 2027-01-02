// Weltausstellung auf der Seite „Besucher“: Bewerbung mit Aussicht, Bau, Pavillon und die laufende Ausstellung.

import { EXPO_BUILD, EXPO_GAIN, EXPO_LEARN, EXPO_LEVELS, EXPO_OPEN, EXPO_REL, EXPO_STAB, expoBlock, expoChance, expoCity, expoCost, expoPoints, PAVILION_LEARN, PAVILION_REL, pavilionBlock, pavilionCost } from '../sim';
import { percent, t } from './i18n';
import { bar, cityName, cmdBtn, flag, hint, type WinCtx } from './windows';

export function expoHtml(c: WinCtx): string {
  const { s, esc, fmt } = c, x = s.expo, p = s.player;
  if (!s.cities) return '';
  const pct = (v: number): string => Math.round(v * 100) + percent(), head = `<h3>${esc(t('xpo'))}</h3>`;
  if (!x) {
    const old = s.cities.filter((y) => y.expo !== undefined && s.owner[y.cell] === p).map((y) => y[c.lang]);
    return old.length ? `${head}${hint(c, t('xpo_had', { city: old.join(', ') }))}` : '';
  }
  const date = c.fdate(x.until);
  if (x.phase === 'bid') {
    const i = expoCity(s, p), why = expoBlock(s);
    const rows = [...x.rivals.map((k) => [k, expoPoints(s, k)]), ...(i >= 0 ? [[p, expoPoints(s, p)]] : [])].sort((a, b) => b[1] - a[1]).map(([k, v]) => `<li>${flag(c, k)}<span class="grow"><b>${esc(c.name(k))}</b></span><b>${esc(t('xpo_pts', { n: v }))}</b></li>`).join('');
    const offers = why === '' || why === 'gold' ? `<ul class="works plans">${[0, 1, 2].map((n) => `<li>${cmdBtn(c, `${c.icon('Coins')}<span><b>${esc(t('xpo_bid' + n))}</b><small>${esc(t('priceIs', { v: fmt(expoCost(s, n)) }))}, ${esc(t('xpo_odds', { p: pct(expoChance(s, n)) }))}</small></span>`, { t: 'expo', act: 'bid', tier: n }, expoBlock(s, n) === 'gold' ? t('bb_gold') : '')}</li>`).join('')}</ul>` : '';
    return `${head}<p>${esc(t('xpo_call', { date }))}</p><ul class="rows">${rows}</ul>${offers}${hint(c, t(why === '' || why === 'gold' ? 'xpo_hint' : 'xpo_no_' + why, { n: EXPO_LEVELS, st: EXPO_STAB, city: i < 0 ? '' : cityName(s, i, c.lang), g: pct(EXPO_GAIN), r: EXPO_REL, f: pct(EXPO_LEARN) }), why === '' || why === 'gold' || why === 'bid' ? '' : 'warn')}`;
  }
  const host = x.host!, city = cityName(s, x.city!, c.lang), all = x.phase === 'build' ? EXPO_BUILD : EXPO_OPEN, block = pavilionBlock(s);
  const pav = block === '' || block === 'gold' ? `<ul class="works plans"><li>${cmdBtn(c, `${c.icon('Tent')}<span><b>${esc(t('xpo_pav'))}</b><small>${esc(t('priceIs', { v: fmt(pavilionCost(s)) }))}, ${esc(t('xpo_pav_s', { r: PAVILION_REL, c: c.name(host), f: pct(PAVILION_LEARN) }))}</small></span>`, { t: 'expo', act: 'pavilion' }, block ? t('bb_gold') : '')}</li></ul>` : block === 'done' ? hint(c, t('xpo_pav_done')) : '';
  return `${head}<p>${flag(c, host)} ${esc(t((x.phase === 'build' ? 'xpo_build' : 'xpo_open') + (host === p ? '_me' : ''), { city, date, g: pct(EXPO_GAIN) }))}</p>${bar(1 - Math.max(0, x.until - s.day) / all)}${pav}`;
}
