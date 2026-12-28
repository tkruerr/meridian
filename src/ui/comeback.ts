// Rückblick beim Fortsetzen eines Spielstands: Wo stehst du, was läuft gerade, was ist zuletzt passiert?

import { enemiesOf, researchRate, type GameState } from '../sim';
import { goalText } from './goals';
import { span, t } from './i18n';
import { capitalPic, type WinCtx } from './windows';
import { flagHtml } from './flags';
import { sagaRecap } from './saga';

export const BACK_FROM = 30; // vorher gibt es nichts zu erzählen

/** Lohnt sich der Rückblick für diesen Spielstand? */
export const worthBack = (s: GameState): boolean => s.day >= BACK_FROM && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;

/** Stand der Dinge in kurzen Zeilen: Krieg oder Frieden, Forschung, laufendes Reichsziel. */
export function backLines(c: WinCtx): { icon: string; cls: string; text: string }[] {
  const { s } = c, p = s.player, k = s.countries[p], foes = enemiesOf(s, p), a = s.ambition;
  const out = [foes.length
    ? { icon: 'Swords', cls: 'bad', text: t('back_war', { list: foes.slice(0, 3).map(c.name).join(', ') + (foes.length > 3 ? ` +${foes.length - 3}` : '') }) }
    : { icon: 'Handshake', cls: 'good', text: t('back_peace') }];
  if (s.cities) out.push(k.research
    ? { icon: 'FlaskConical', cls: '', text: t('back_tech', { tech: t('tech_' + k.research.id), n: span(k.research.left / Math.max(0.01, researchRate(s, p)), true) }) }
    : { icon: 'FlaskConical', cls: '', text: t('back_idle') });
  if (a) out.push({ icon: 'Crown', cls: '', text: t('back_goal', { a: goalText(c, a.id, a.goal, a.arg ?? -1) }) });
  return out;
}

/** `last`: jüngste Einträge der Chronik, neueste zuerst. `fresh`: gerade erst beim Zuschauen übernommen. */
export function backCard(c: WinCtx, rank: number, last: { day: number; cls: string; text: string }[], fresh = false): string {
  const { s, esc } = c, p = s.player;
  const tale = sagaRecap(c); if (tale?.past.length) last = tale.past; // in der Kampagne zählt die Geschichte, nicht die Chronik
  const lines = [...(tale ? [{ icon: 'Feather', cls: '', text: tale.now }] : []), ...backLines(c)].map((x) => `<li class="${x.cls}">${c.icon(x.icon)}<span>${esc(x.text)}</span></li>`).join('');
  const past = last.map((x) => `<li class="${x.cls}"><span>${esc(x.text)}<small>${esc(c.fdate(x.day))}</small></span></li>`).join('');
  return `<div class="offer back" role="dialog">${capitalPic(s, p)}<b>${flagHtml(s.countries[p], 'big')}<span>${esc(t(fresh ? 'back_new' : 'back_t'))}<small>${esc(t('back_s', { c: c.name(p), date: c.fdate(), n: rank }))}</small></span></b>
    <ul>${lines}</ul>${past ? `<h3>${esc(t(tale?.past.length ? 'sg_story' : 'back_last'))}</h3><ul class="past">${past}</ul>` : ''}
    <button data-a="backGo" aria-pressed="true">${c.icon('Play')}${esc(t(fresh ? 'back_newGo' : 'back_go'))}</button><button data-a="backLook">${esc(t('back_look'))}</button></div>`;
}
