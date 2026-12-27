// Karte „Das Heer steht bereit“: Der Aufmarsch an der Grenze ist fertig, jetzt fällt die Entscheidung.

import { AMASS_ACTS, AMASS_OFF_REL, AMASS_WAIT, AMASS_WAIT_REL, amassTroops, type AmassAct } from '../sim';
import { topicHtml } from './art';
import { t } from './i18n';
import { signed, type WinCtx } from './windows';

const ICON: Record<AmassAct, string> = { go: 'Swords', wait: 'Hourglass', off: 'House' };
export function amassCard(c: WinCtx): string {
  const { s, esc, fmt } = c, x = s.amass!, men = amassTroops(s).reduce((n, a) => n + a.strength, 0), n = { c: c.name(x.foe), a: fmt(men), b: fmt(s.stats[x.foe].armyStrength) };
  const small = (act: AmassAct): string => t('ams_s_' + act, { d: AMASS_WAIT, v: signed(act === 'wait' ? AMASS_WAIT_REL : AMASS_OFF_REL) });
  const btn = (act: AmassAct): string => `<button data-cmd="${esc(JSON.stringify({ t: 'amassAct', act }))}">${c.icon(ICON[act])}<span>${esc(t('ams_' + act))}<small>${esc(small(act))}</small></span></button>`;
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('loom', 'loom:ask', x.foe)}<b>${esc(t('ams_h'))}</b><p>${esc(t(x.seen ? 'ams_t2' : 'ams_t', n))} ${esc(t('dl_until', { date: c.fdate(x.until!) }))}</p><div class="aims">${AMASS_ACTS.map(btn).join('')}</div></div>`;
}
