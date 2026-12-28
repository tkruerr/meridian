// Patente im Forschungsfenster: eigene Patente mit Ertrag, der Wettlauf um eine neue Technologie und die Zeile unter jeder Technologie.

import { licence, patentOf, patentRace, PATENT_DAYS, PATENT_GIFT, researchRate, unknownYet } from '../sim';
import { t } from './i18n';
import { cmdBtn, hint, type WinCtx } from './windows';

const MONTH = 30;
/** Eigene Patente auf der Seite „Wissen teilen“. */
export function patentHtml(c: WinCtx): string {
  const { s, esc, fmt } = c, mine = (s.patents ?? []).filter((x) => x.by === s.player);
  const rows = mine.map((x) => `<li>${c.icon('Lightbulb')}<span class="grow"><b>${esc(t('tech_' + x.id))}</b><small>${esc(t('ptt_got', { g: fmt(x.got), max: fmt(x.top), date: c.fdate(x.until) }))}</small><i class="bar"><i style="width:${Math.round(Math.min(1, x.got / x.top) * 100)}%"></i></i></span>${cmdBtn(c, esc(t('ptt_gift')), { t: 'patent', id: x.id }, '', t('ptt_giftTip', { n: PATENT_GIFT }))}</li>`).join('');
  return `<h3>${esc(t('ptt', { n: mine.length }))}</h3>${rows ? `<ul class="rows patents">${rows}</ul>` : ''}${hint(c, t('ptt_hint', { n: Math.round(PATENT_DAYS / 365) }))}`;
}
/** Unter der laufenden Forschung: Kann es noch niemand, zählt, wer zuerst fertig ist. */
export function raceHtml(c: WinCtx, id: string): string {
  const { s } = c, list = patentRace(s, id, (k) => researchRate(s, k)), me = list.find((x) => x.c === s.player), foe = list.find((x) => x.c !== s.player);
  if (!me) return '';
  const n = foe ? Math.max(1, Math.round(Math.abs(foe.days - me.days) / MONTH)) : 0;
  return hint(c, foe ? t(foe.days < me.days ? 'ptt_behind' : 'ptt_ahead', { c: c.name(foe.c), n }) : t('ptt_alone'), foe && foe.days < me.days ? 'warn' : '');
}
/** Zeile an einer noch offenen Technologie. */
export function patentTag(c: WinCtx, id: string): string {
  const { s, esc } = c, x = patentOf(s, id);
  if (unknownYet(s, id)) return `<i class="patent">${esc(t('ptt_free'))}</i>`;
  const fee = x ? licence(s, s.player, id) : 0;
  return x && fee >= 0.05 ? `<i class="patent paid">${esc(t('ptt_fee', { c: c.name(x.by), g: c.fmt(fee) }))}</i>` : '';
}
