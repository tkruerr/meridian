// Auftrag für alle Armeen ohne eigenen Befehl: steht bei den Kriegen im Seitenfeld und im Militärfenster.

import { standingOf, enemiesOf, foeMen, ledArmies, type StandingId } from '../sim';
import { t } from './i18n';
import type { WinCtx } from './windows';

const MODES: [StandingId, string][] = [['guard', 'Shield'], ['attack', 'Swords'], ['near', 'Hand']];
/** Schalter für laufenden Nachschub, nur im Krieg. */
export function musterHtml(c: WinCtx): string {
  const { s, esc } = c, on = !!s.muster;
  if (!s.cities || s.player < 0 || !enemiesOf(s, s.player).length) return '';
  const men = t('mu_men', { own: c.fmt(s.stats[s.player].armyStrength), foe: c.fmt(foeMen(s)) });
  return `<div class="row"><button data-cmd="${esc(JSON.stringify({ t: 'muster', on: !on }))}" aria-pressed="${on}" title="${esc(t('mu_t'))}">${c.icon('Users')}${esc(t('mu'))}</button></div><p class="hint">${esc(men)}</p>${on ? `<p class="hint">${esc(t('mu_t'))}</p>` : ''}`;
}
export function standingHtml(c: WinCtx): string {
  const { s, esc } = c, now = standingOf(s);
  if (!s.cities || s.player < 0) return '';
  const n = ledArmies(s), btns = MODES.map(([m, ic]) => `<button data-cmd="${esc(JSON.stringify({ t: 'standing', mode: m }))}" aria-pressed="${m === now}" title="${esc(t('sg_' + m + '_t'))}">${c.icon(ic)}<span>${esc(t('sg_' + m))}</span></button>`).join('');
  return `<h3>${esc(t('sg'))}</h3><div class="row standing">${btns}</div><p class="hint">${esc(t('sg_' + now + '_t'))}${now === 'attack' && !s.standing ? ` ${esc(t('sg_auto'))}` : ''}${n ? ` ${esc(t(n === 1 ? 'sg_now1' : 'sg_busy', { n }))}` : ''}</p>${musterHtml(c)}`;
}
