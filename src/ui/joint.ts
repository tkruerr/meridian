// Gemeinsames Ziel im Krieg: Städteauswahl beim Gegner und die Zeile unter „Lage“.

import { JOINT_DAYS, JOINT_FAIL, JOINT_WIN, jointBlock, jointCities, jointMates } from '../sim';
import { lang, t } from './i18n';
import { cityName, signed, type WinCtx } from './windows';

const names = (c: WinCtx, by: number[]) => by.map((x) => c.name(x)).join(', ');
/** Im Länderblatt eines Kriegsgegners: auf welche Stadt ziehen alle gemeinsam? */
export function jointHtml(c: WinCtx, foe: number): string {
  const { s, esc } = c, by = jointMates(s, foe), x = s.joint;
  if (!by.length || (x && x.foe !== foe)) return '';
  if (x) return `<p class="hint good">${esc(t('jt_now', { city: cityName(s, x.city, lang()), who: names(c, x.by), date: c.fdate(x.until) }))}</p>`;
  const list = jointCities(s, foe);
  if (!list.length || jointBlock(s, list[0]) !== '') return '';
  return `<h3>${esc(t('jt'))}</h3><p class="hint">${esc(t('jt_ask', { who: names(c, by), d: JOINT_DAYS, a: signed(JOINT_WIN), b: signed(JOINT_FAIL) }))}</p><div class="row">${list.map((i) => `<button data-cmd="${esc(JSON.stringify({ t: 'joint', city: i }))}" data-look="${s.cities![i].cell}">${c.icon('Target')}${esc(cityName(s, i, lang()))}</button>`).join('')}</div>`;
}
export function jointSituation(c: WinCtx): { cls: string; text: string; c?: number; city?: number }[] {
  const { s } = c, x = s.joint;
  if (x) return [{ cls: 'good', text: t('jt_now', { city: cityName(s, x.city, lang()), who: names(c, x.by), date: c.fdate(x.until) }), city: x.city }];
  for (const w of s.wars) {
    const foe = w.a === s.player ? w.b : w.b === s.player ? w.a : -1;
    if (foe < 0) continue;
    const by = jointMates(s, foe), i = jointCities(s, foe)[0];
    if (by.length && i !== undefined && jointBlock(s, i) === '') return [{ cls: 'good', text: t('jt_tip', { who: names(c, by), c: c.name(foe) }), c: foe }];
  }
  return [];
}
