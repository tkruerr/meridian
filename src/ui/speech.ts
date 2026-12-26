// Rede an die Nation als Karte: für alle, die Zwischensequenzen abgeschaltet oder auf später gelegt haben.

import { SPEECH_PARTS, speechBlock, speechTones, speechWish } from '../sim';
import { SP_ICON, toneText } from './films';
import { t } from './i18n';
import type { WinCtx } from './windows';
import { sceneHtml } from './art';

export function speechCard(c: WinCtx): string {
  const { s, esc } = c, m = s.speech!, o = { s: () => s, fmt: c.fmt };
  const cmd = (x: object) => esc(JSON.stringify({ t: 'speech', ...x }));
  return `<div class="offer dilemma waraim cabinet summit" role="dialog">${sceneHtml('parade')}<b>${esc(t('sp_t_' + m.why))}</b>
    <p>${esc(m.said.length ? '' : t('sp_i_' + m.why, { c: m.foe >= 0 ? c.name(m.foe) : '' }) + ' ')}${esc(t('sp_w_' + speechWish(s)))}</p>
    <div class="mood"><span>${esc(t('sp_crowd'))}</span><i style="--x:${m.crowd}%"></i><b>${m.crowd}</b></div>
    <small class="hint">${esc(t('sp_part', { n: m.said.length + 1, m: SPEECH_PARTS }))}</small>
    <div class="aims">${speechTones(s).map((x) => `<button data-cmd="${cmd({ act: 'say', id: x })}" ${speechBlock(s, x) ? 'disabled' : ''}>${c.icon(SP_ICON[x])}<span>${esc(t('sp_' + x))}<small>${esc(toneText(o, x))}</small></span></button>`).join('')}</div>
    <button class="link" data-a="film" data-v="2">${esc(t('fm_watch'))}</button>${m.said.length ? '' : `<button class="link" data-cmd="${cmd({ act: 'skip' })}">${esc(t('sp_no'))}</button>`}<small class="hint">${esc(t('sp_until', { date: c.fdate(m.until) }))}</small></div>`;
}
