// Besatzungspolitik im Fenster „Staat“.

import { OCC, OCC_IDS, foreignShare, settledShare } from '../sim';
import { t } from './i18n';
import type { WinCtx } from './windows';

export function occupationHtml(c: WinCtx): string {
  const { s, esc } = c, p = s.player, k = s.countries[p], share = foreignShare(s, p), x = settledShare(s, p);
  const wait = (k.nextOcc ?? 0) > s.day ? t('policyWait', { date: c.fdate(k.nextOcc) }) : '';
  const rows = OCC_IDS.map((id) => {
    const on = (k.occ ?? 'normal') === id;
    return `<button class="opt" data-cmd="${esc(JSON.stringify({ t: 'occ', id }))}" ${on || !wait ? '' : 'disabled'} aria-pressed="${on}" title="${esc(on ? '' : wait)}"><span><b>${esc(t('oc_' + id))}</b><small>${esc(t('ocd_' + id, { n: Math.round(Math.abs(OCC[id].income - 1) * 100), s: Math.abs(OCC[id].stab) }))}</small></span></button>`;
  }).join('');
  const now = share > 0 ? t('ocNow', { n: Math.round(share * 100) }) + (x.cells ? ' ' + t('ocDone', { n: Math.round(x.done * 100) }) : '') : t('ocNone');
  return `<h3>${esc(t('occupation'))}</h3><div class="row">${rows}</div><p class="hint">${esc(now)}${wait ? ' ' + esc(wait) : ''}</p>`;
}
