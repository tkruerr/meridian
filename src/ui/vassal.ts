// Im Panel eines eigenen Vasallen: wie du ihn führst.

import { bindCost, levyMen, RULE_IDS, RULES, ruleOf, type VassalRule } from '../sim';
import { lang, t } from './i18n';
import type { WinCtx } from './windows';

export function vassalPanel(c: WinCtx, v: number): string {
  const { s, esc } = c, k = s.countries[v];
  if (!s.cities || s.player < 0 || k.overlord !== s.player) return '';
  const cur = ruleOf(s, v), wait = (k.nextRule ?? 0) > s.day ? t('vr_wait', { date: c.fdate(k.nextRule!) }) : '';
  const text = (x: VassalRule) => t('vrd_' + x, { s: Math.round(RULES[x].share * 100), r: String(RULES[x].rel).replace('-', '−'), g: (x === 'bind' ? bindCost(s, v) : Math.max(0, s.stats[v].income) * RULES[x].share).toLocaleString(lang(), { maximumFractionDigits: 2 }), m: c.fmt(levyMen(s, v) * 30) });
  const rows = RULE_IDS.map((x) => `<button class="opt" data-cmd="${esc(JSON.stringify({ t: 'rule', target: v, id: x }))}" ${x === cur || !wait ? '' : 'disabled'} aria-pressed="${x === cur}" title="${esc(x === cur ? '' : wait)}"><span><b>${esc(t('vr_' + x))}</b><small>${esc(text(x))}</small></span></button>`).join('');
  return `<p class="hint">${esc(t('vr', { c: c.name(v) }))}${wait ? ` · ${esc(wait)}` : ''}</p><div class="vrules">${rows}</div>`;
}
