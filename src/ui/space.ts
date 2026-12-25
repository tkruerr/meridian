// Wettlauf ins All: Karte mit beiden Raketenspuren und der anstehenden Entscheidung, Abschnitt im Forschungsfenster.

import { BUILD_NORMAL, BUILD_RUSH, FIRST_STAB, GRIEF_STAB, HALT_DAYS, HALT_STAB, HUSH_ODDS, HUSH_STAB, JOINT_BOND, JOINT_GAIN, launchRisk, manned, partner, RUSH_RISK, spaceBlock, spaceCost, spaceOpen, spaceTrack, STAGE_FX, STAGES, STEAL_GAIN, STEAL_ODDS, STEAL_REL, TEST_DAYS, testGain, type SpaceAct } from '../sim';
import { topicHtml } from './art';
import { t } from './i18n';
import { flag, fxText, signed, type WinCtx } from './windows';

const ICON: Partial<Record<SpaceAct, string>> = { go: 'Factory', rush: 'FastForward', launch: 'Rocket', test: 'FlaskConical', steal: 'Eye', joint: 'Handshake', mourn: 'Flag', hush: 'Hand', halt: 'Hourglass' };
const ACTS: Record<string, readonly SpaceAct[]> = { offer: ['go', 'rush'], plan: ['go', 'rush'], pad: ['launch', 'test', 'steal', 'joint'], wreck: ['mourn', 'hush', 'halt'] };
const pct = (v: number): number => Math.round(v * 100);
const stage = (i: number): string => t('rf_s_' + STAGES[Math.min(3, i)]);
/** Beide Länder auf dem Weg zum Mond, mit einer Marke je Etappe. */
function tracks(c: WinCtx): string {
  const { s, esc } = c, x = s.space!;
  const row = (id: number, who: 'me' | 'foe', n: number) => `<div class="racer"><span>${flag(c, id)}</span><b>${esc(c.name(id))}</b><small>${esc(n ? t('rf_done', { s: stage(n - 1) }) : t('rf_none'))}</small><span class="bar quarters ${who === 'me' ? 'ok' : 'low'}"><i style="width:${pct(spaceTrack(s, who))}%"></i></span></div>`;
  return `<div class="race">${row(s.player, 'me', x.at)}${x.foe < 0 ? '' : row(x.foe, 'foe', x.foeAt)}</div>`;
}
export const spaceCardOpen = (c: WinCtx): boolean => spaceOpen(c.s) && !c.s.space!.shut;
export function spaceCard(c: WinCtx): string {
  const { s, esc, fmt } = c, x = s.space!, risk = launchRisk(s), mate = partner(s), i = Math.min(3, x.at);
  const n = (a: SpaceAct) => ({ v: fmt(spaceCost(s, a)), d: a === 'go' ? BUILD_NORMAL : BUILD_RUSH, r: pct(RUSH_RISK), t: TEST_DAYS, g: pct(testGain(s)), o: pct(STEAL_ODDS), sg: pct(STEAL_GAIN), sr: signed(STEAL_REL), j: pct(JOINT_GAIN), jr: signed(JOINT_BOND), c: mate < 0 ? '' : c.name(mate), p: 100 - pct(risk), st: signed(GRIEF_STAB), h: pct(1 - HUSH_ODDS), hs: signed(HUSH_STAB), a: signed(HALT_STAB), m: Math.round(HALT_DAYS / 30), foe: x.foe < 0 ? '' : c.name(x.foe) });
  const btns = ACTS[x.phase].map((a) => {
    const no = spaceBlock(s, a);
    if (no === 'none' || (a === 'joint' && no)) return '';
    const sub = no === 'gold' ? t('pe_no_gold', { v: fmt(spaceCost(s, a)) }) : a === 'steal' && x.stolen ? t('rf_steal_' + x.stolen, n(a)) : t(`rf_${a}_s`, n(a));
    return `<button data-cmd="${esc(JSON.stringify({ t: 'space', act: a }))}" ${no ? 'disabled' : ''}>${c.icon(ICON[a]!)}<span>${esc(t('rf_' + a, n(a)))}<small>${esc(sub)}</small></span></button>`;
  }).join('');
  const gain = `<p class="hint">${esc(t(x.foeAt > i ? 'rf_late' : 'rf_gain', { fx: fxText(STAGE_FX[i]), v: signed(FIRST_STAB) }))}</p>`;
  const extra = x.phase === 'pad' ? `<p><b class="${risk > 0.25 ? 'bad' : 'good'}">${esc(t('rf_risk', { v: pct(risk) }))}</b> ${esc(t(manned(i) ? 'rf_crew' : 'rf_empty'))}</p>` : '';
  const link = (act: SpaceAct, k: string) => `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'space', act }))}">${esc(t(k))}</button>`;
  const title = x.phase === 'offer' ? t('rf_offer') : x.phase === 'wreck' ? t('rf_wreck') : t('rf_t_' + x.phase, { s: stage(i) });
  const text = x.phase === 'offer' ? t('rf_offer_t', n('go')) : x.phase === 'wreck' ? `${t('rf_wreck_t')} ${t('dl_until', { date: c.fdate(x.until) })}` : t(`rf_d_${STAGES[i]}`);
  return `<div class="offer dilemma waraim summit talks" role="dialog">${topicHtml(x.phase === 'wreck' ? 'spaceWreck' : x.phase === 'pad' ? 'spacePad' : 'space' + i)}<b>${esc(title)}</b><p>${esc(text)}</p>${extra}${tracks(c)}${x.phase === 'wreck' ? '' : gain}<div class="aims">${btns}</div>${x.phase === 'offer' ? link('no', 'rf_no') : x.phase === 'wreck' ? '' : link('shut', 'rf_later')}</div>`;
}
/** Abschnitt im Forschungsfenster. */
export function spaceHtml(c: WinCtx): string {
  const { s, esc } = c, x = s.space;
  if (!x || x.phase === 'offer') return '';
  const now = x.phase === 'build' ? t('rf_now_build', { s: stage(x.at), date: c.fdate(x.until) }) : x.phase === 'done' ? t('rf_now_done') : x.phase === 'rest' ? t('rf_now_rest', { date: c.fdate(x.until) }) : '';
  const fx = x.won.map((w, i) => `<span class="fx good">${esc(`${stage(i)}: ${fxText(w === 1 ? STAGE_FX[i] : Object.fromEntries(Object.entries(STAGE_FX[i]).map(([k, v]) => [k, v! / 2])))}`)}</span>`).join(' ');
  return `<h3>${esc(t('rf_head'))}</h3>${tracks(c)}${fx ? `<p class="why">${fx}</p>` : ''}${now ? `<p class="hint">${esc(now)}</p>` : ''}${spaceOpen(s) && x.shut ? `<div class="row"><button data-cmd="${esc(JSON.stringify({ t: 'space', act: 'open' }))}">${c.icon('Rocket')}${esc(t('rf_open'))}</button></div>` : ''}`;
}
export function spaceSituation(c: WinCtx): { cls: string; text: string; w: 'research' }[] {
  const x = c.s.space;
  return x && spaceOpen(c.s) && x.shut ? [{ cls: '', text: t(x.phase === 'pad' ? 'rf_sit_pad' : 'rf_sit_plan', { s: stage(x.at) }), w: 'research' }] : [];
}
