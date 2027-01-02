// Rede an die Nation als Karte: für alle, die Zwischensequenzen abgeschaltet oder auf später gelegt haben.

import { CROWD_GOOD, CROWD_GREAT, CROWD_HIT, HECKLES, heckleOpen, SLIP_ACTS, SPEECH_PARTS, speechBlock, speechTones, speechWish, type GameState } from '../sim';
import { SP_ICON, toneText, speechIntro } from './films';
import { t } from './i18n';
import type { WinCtx } from './windows';
import { sceneHtml } from './art';
import { SLIP_ICON } from './summit';

/** Was die letzte Antwort auf dem Platz bewirkt hat: ein Ton oder die Reaktion auf den Zwischenfall. */
export function speechMove(m: NonNullable<GameState['speech']>): number | undefined {
  return m.said.length === 1 && m.heckle && m.calm !== undefined ? HECKLES[m.heckle][m.calm] : m.last;
}
export function speechCard(c: WinCtx): string {
  const { s, esc } = c, m = s.speech!, o = { s: () => s, fmt: c.fmt };
  const cmd = (x: object) => esc(JSON.stringify({ t: 'speech', ...x }));
  const talk = () => `<div class="aims">${speechTones(s).map((x) => `<button data-cmd="${cmd({ act: 'say', id: x })}" ${speechBlock(s, x) ? 'disabled' : ''}>${c.icon(SP_ICON[x])}<span>${esc(t('sp_' + x))}<small>${esc(toneText(o, x))}</small></span></button>`).join('')}</div>`;
  const shout = () => `<p><b>${esc(t(`hk_${m.heckle}_t`))}</b><br>${esc(t(`hk_${m.heckle}_1`))}</p><div class="aims">${SLIP_ACTS.map((x) => `<button data-cmd="${cmd({ act: 'calm', id: x })}">${c.icon(SLIP_ICON[x])}<span>${esc(t(`hk_${m.heckle}_${x}`))}</span></button>`).join('')}</div>`;
  const oops = heckleOpen(s), move = m.said.length ? speechMove(m) : undefined;
  const echo = move === undefined ? t('sp_aim', { a: CROWD_GOOD, b: CROWD_GREAT }) : t(move >= CROWD_HIT / 2 ? 'sp_love' : move > 0 ? 'sp_fine' : 'sp_boo');
  return `<div class="offer dilemma waraim cabinet summit" role="dialog">${sceneHtml('parade')}<b>${esc(t('sp_t_' + m.why))}</b>
    ${oops ? '' : `<p>${esc(m.said.length ? '' : t(speechIntro(m), { c: m.foe >= 0 ? c.name(m.foe) : '' }) + ' ')}${esc(t('sp_w_' + speechWish(s)))}</p>`}
    <div class="mood"><span>${esc(t('sp_crowd'))}</span><i style="--x:${m.crowd}%"></i><b>${m.crowd}</b>${move ? `<em class="${move > 0 ? 'good' : 'bad'}">${move > 0 ? '+' : '−'}${Math.abs(move)}</em>` : ''}</div>
    <small class="hint">${esc(echo)}</small>
    ${oops ? '' : `<small class="hint">${esc(t('sp_part', { n: m.said.length + 1, m: SPEECH_PARTS }))}</small>`}
    ${oops ? shout() : talk()}
    <button class="link" data-a="film" data-v="2">${esc(t('fm_watch'))}</button>${m.said.length ? '' : `<button class="link" data-cmd="${cmd({ act: 'skip' })}">${esc(t('sp_no'))}</button>`}<small class="hint">${esc(t('sp_until', { date: c.fdate(m.until) }))}</small></div>`;
}
