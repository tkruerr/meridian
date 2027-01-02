// „Geld anlegen“ auf der Seite „Haushalt“: was mehr Gold am Tag bringt, nach der Zeit geordnet, in der es sich bezahlt macht.

import { stakes, type Stake } from '../sim';
import { span, t } from './i18n';
import { B_ICON, cityName, cmdBtn, hint, type WinCtx } from './windows';

const ICON: Record<Stake['id'], string> = { invest: 'PiggyBank', project: 'Landmark', build: 'Factory', road: 'TrainFront', advert: 'Megaphone', store: 'Hammer', found: 'Tent', course: 'Scale' };
export function stakesHtml(c: WinCtx): string {
  const { s, esc, fmt } = c, list = stakes(s, s.player);
  if (!list.length) return '';
  const name = (x: Stake): string => x.id === 'build' ? t('cityWork', { b: t('b_' + x.what), city: cityName(s, (x.cmd as { city: number }).city, c.lang) }) : t(x.id === 'project' ? 'proj_' + x.what : x.id === 'road' ? 'stk_road' : x.id === 'advert' ? 'vst_ad' : x.id === 'store' ? 'stk_store' : x.id === 'found' ? 'stk_found' : x.id === 'course' ? 'stk_course' : 'invest');
  const rows = list.map((x) => {
    const wait = x.wait && !x.later ? t(x.wait === Infinity ? 'bb_gold' : 'stk_wait', { n: x.wait }) : '';
    return `<li>${cmdBtn(c, `${c.icon(x.id === 'build' ? B_ICON[x.what as keyof typeof B_ICON] : ICON[x.id])}<span><b>${esc(name(x))}</b><small>${c.icon('Coins')}${esc(fmt(x.cost))}, ${esc(t('stk_gain', { g: x.gain.toLocaleString(c.lang, { maximumFractionDigits: x.gain < 0.1 ? 3 : 2 }) }))}</small><small>${esc([t('stk_back', { p: span(x.back, true) }), x.later ? t('stk_later') : wait].filter(Boolean).join('. '))}</small></span>`, x.cmd, wait)}</li>`;
  }).join('');
  return `<h3>${esc(t('stk'))}</h3>${hint(c, t('stk_hint'))}<ul class="works plans stakes">${rows}</ul>`;
}
