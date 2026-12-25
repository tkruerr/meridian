// Auftrag für alle Armeen ohne eigenen Befehl: steht bei den Kriegen im Seitenfeld und im Militärfenster.

import { ledArmies, type StandingId } from '../sim';
import { t } from './i18n';
import type { WinCtx } from './windows';

const MODES: [StandingId, string][] = [['guard', 'Shield'], ['attack', 'Swords'], ['near', 'Hand']];
export function standingHtml(c: WinCtx): string {
  const { s, esc } = c, now = s.standing ?? 'guard';
  if (!s.cities || s.player < 0) return '';
  const n = ledArmies(s), btns = MODES.map(([m, ic]) => `<button data-cmd="${esc(JSON.stringify({ t: 'standing', mode: m }))}" aria-pressed="${m === now}" title="${esc(t('sg_' + m + '_t'))}">${c.icon(ic)}<span>${esc(t('sg_' + m))}</span></button>`).join('');
  return `<h3>${esc(t('sg'))}</h3><div class="row standing">${btns}</div><p class="hint">${esc(t('sg_' + now + '_t'))}${n ? ` ${esc(t(n === 1 ? 'sg_now1' : 'sg_now', { n }))}` : ''}</p>`;
}
