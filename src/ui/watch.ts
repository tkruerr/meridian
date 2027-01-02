// Tafel beim Zuschauen: laufende Kriege und die stärksten Länder. Ein Klick zeigt das Land auf der Karte.

import { ranking, warScore } from '../sim';
import { wideArt } from './art';
import { lang, t } from './i18n';
import { flag, type WinCtx } from './windows';

const WARS = 6, TOP = 8;
/** Punkte der Rangliste als ganze Zahl, alle Länder zusammen 10.000: Mit einer Nachkommastelle standen im Mittelfeld alle gleich. */
export const rankPoints = (score: number): string => Math.round(score * 100).toLocaleString(lang() === 'de' ? 'de-DE' : 'en-US');

export function watchHtml(c: WinCtx): string {
  const { s, esc } = c;
  const land = (id: number): string => `<button class="link" data-a="pick" data-v="${id}">${flag(c, id)}${esc(c.name(id))}</button>`;
  // Die jüngsten Kriege zuerst; der Balken zeigt, wer gerade vorn liegt
  const wars = [...s.wars].sort((x, y) => y.start - x.start), list = wars.slice(0, WARS).map((w) => {
    const v = Math.max(5, Math.min(95, 50 + warScore(s, w, w.a) * 50));
    return `<li class="duel"><span>${land(w.a)}${land(w.b)}</span><i class="tug"><i style="width:${v.toFixed(0)}%"></i></i></li>`;
  }).join('');
  const top = ranking(s).slice(0, TOP).map((x, i) => `<li><em>${i + 1}</em>${land(x.id)}<small>${esc(t('wt_pts', { n: rankPoints(x.score) }))}</small></li>`).join('');
  return `<figure class="capital">${wideArt('worldmap').replace('50% 40%', '50% 30%')}</figure><h2>${esc(t('wt'))}</h2><p class="hint">${esc(t('wt_hint'))}</p>
    ${wars.length ? `<h3>${esc(t('wt_wars', { n: wars.length }))}</h3>` : `<p class="calm">${esc(t('wt_peace'))}.</p>`}${list ? `<ul class="rows watch">${list}</ul>` : ''}${wars.length > WARS ? `<p class="hint">${esc(t('wt_more', { n: wars.length - WARS }))}</p>` : ''}
    <h3>${esc(t('wt_top'))}</h3><ul class="rows watch">${top}</ul>`;
}
