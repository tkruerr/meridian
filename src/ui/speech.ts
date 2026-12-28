// Rede an die Nation als Karte: für alle, die Zwischensequenzen abgeschaltet oder auf später gelegt haben.

import { heckleOpen, SLIP_ACTS, SPEECH_PARTS, speechBlock, speechTones, speechWish } from '../sim';
import { SP_ICON, toneText, speechIntro } from './films';
import { t } from './i18n';
import type { WinCtx } from './windows';
import { sceneHtml } from './art';
import { SLIP_ICON } from './summit';

export function speechCard(c: WinCtx): string {
  const { s, esc } = c, m = s.speech!, o = { s: () => s, fmt: c.fmt };
  const cmd = (x: object) => esc(JSON.stringify({ t: 'speech', ...x }));
  const talk = () => `<div class="aims">${speechTones(s).map((x) => `<button data-cmd="${cmd({ act: 'say', id: x })}" ${speechBlock(s, x) ? 'disabled' : ''}>${c.icon(SP_ICON[x])}<span>${esc(t('sp_' + x))}<small>${esc(toneText(o, x))}</small></span></button>`).join('')}</div>`;
  const shout = () => `<p><b>${esc(t(`hk_${m.heckle}_t`))}</b><br>${esc(t(`hk_${m.heckle}_1`))}</p><div class="aims">${SLIP_ACTS.map((x) => `<button data-cmd="${cmd({ act: 'calm', id: x })}">${c.icon(SLIP_ICON[x])}<span>${esc(t(`hk_${m.heckle}_${x}`))}</span></button>`).join('')}</div>`;
  const oops = heckleOpen(s);
  return `<div class="offer dilemma waraim cabinet summit" role="dialog">${sceneHtml('parade')}<b>${esc(t('sp_t_' + m.why))}</b>
    ${oops ? '' : `<p>${esc(m.said.length ? '' : t(speechIntro(m), { c: m.foe >= 0 ? c.name(m.foe) : '' }) + ' ')}${esc(t('sp_w_' + speechWish(s)))}</p>`}
    <div class="mood"><span>${esc(t('sp_crowd'))}</span><i style="--x:${m.crowd}%"></i><b>${m.crowd}</b></div>
    ${oops ? '' : `<small class="hint">${esc(t('sp_part', { n: m.said.length + 1, m: SPEECH_PARTS }))}</small>`}
    ${oops ? shout() : talk()}
    <button class="link" data-a="film" data-v="2">${esc(t('fm_watch'))}</button>${m.said.length ? '' : `<button class="link" data-cmd="${cmd({ act: 'skip' })}">${esc(t('sp_no'))}</button>`}<small class="hint">${esc(t('sp_until', { date: c.fdate(m.until) }))}</small></div>`;
}
