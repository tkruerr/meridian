// „Zum Greifen nah“ im Forschungsfenster: Geistesblitze, die ein einziger Klick näher bringt.

import { RES_BUDGET, TAX, sparks, type Spark } from '../sim';
import { span, t } from './i18n';
import { B_ICON, cityName, cmdBtn, type WinCtx } from './windows';

const ICON: Record<Spark['what'], string> = { build: 'Factory', invest: 'PiggyBank', pact: 'Handshake', tax: 'Coins', budget: 'FlaskConical' };
export function sparksHtml(c: WinCtx): string {
  const { s, esc, fmt } = c, list = sparks(s);
  if (!list.length) return '';
  const name = (x: Spark): string => x.cmd.t === 'city' || x.cmd.t === 'plan' ? t('cityWork', { b: t('b_' + x.b), city: cityName(s, x.cmd.city, c.lang) }) : x.cmd.t === 'pact' ? t('spk_pact', { c: c.name(x.cmd.target) }) : t('spk_' + x.what);
  const rows = list.map((x) => {
    const more = x.need > 1 ? t('spk_need', { n: x.need }) : '', later = x.cmd.t === 'plan' ? t('spk_plan') : '';
    return `<li>${cmdBtn(c, `${c.icon(x.b ? B_ICON[x.b] : ICON[x.what])}<span><b>${esc(name(x))}</b><small>${c.icon('Lightbulb')}${esc(t('spk_save', { x: t('tech_' + x.id), p: span(x.days, true) }))}</small><small>${esc([x.cost ? t('priceIs', { v: fmt(x.cost) }) : '', x.what === 'tax' ? t('spk_less', { n: Math.round(-(TAX[-1].income ?? 0) * 100) }) : x.what === 'budget' ? t('spk_less', { n: Math.round(RES_BUDGET[2].cost * 100) }) : '', more, later].filter(Boolean).join(', '))}</small></span>`, x.cmd)}</li>`;
  }).join('');
  return `<h3>${esc(t('spk'))}</h3><ul class="works plans stakes">${rows}</ul>`;
}
