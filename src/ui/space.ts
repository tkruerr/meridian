// Wettlauf ins All: Karte mit beiden Raketenspuren und der anstehenden Entscheidung, Abschnitt im Forschungsfenster.

import { BUILD_NORMAL, BUILD_RUSH, FIRST_STAB, GRIEF_STAB, HALT_DAYS, HALT_STAB, HUSH_ODDS, HUSH_STAB, JOINT_BOND, JOINT_GAIN, launchRisk, manned, partner, RUSH_RISK, spaceBlock, spaceCost, spaceOpen, spaceTrack, STAGE_FX, STAGES, STEAL_GAIN, STEAL_ODDS, STEAL_REL, TEST_DAYS, testGain, type SpaceAct } from '../sim';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { COUNT_FILM } from './countdown';
import { t } from './i18n';
import { flag, fxText, signed, type WinCtx } from './windows';

const ICON: Partial<Record<SpaceAct, string>> = { go: 'Factory', rush: 'FastForward', launch: 'Rocket', test: 'FlaskConical', steal: 'Eye', joint: 'Handshake', mourn: 'Flag', hush: 'Hand', halt: 'Hourglass' };
const ACTS: Record<string, readonly SpaceAct[]> = { offer: ['go', 'rush'], plan: ['go', 'rush'], pad: ['launch', 'test', 'steal', 'joint'], wreck: ['mourn', 'hush', 'halt'] };
const pct = (v: number): number => Math.round(v * 100);
const stage = (i: number): string => t('rf_s_' + STAGES[Math.min(3, i)]);
/** Flugbahn von der Erde zum Mond, u von 0 bis 1, im Bild von 320 mal 92. */
const path = (u: number, off = 0): [number, number] => [34 * (1 - u) ** 2 + 2 * 108 * u * (1 - u) + 286 * u * u, 64 * (1 - u) ** 2 + 2 * 18 * u * (1 - u) + 38 * u * u + off];
const ST_ART = ['<path d="M-3-3h6v6h-6zM-9-2h5v4h-5zM4-2h5v4h-5z"/>', '<path d="M-5 5-2.5-5h5L5 5z"/><circle r="1.6" cy="0" class="hole"/>', '<path d="M-2.4-7h4.8V7h-4.8zM-9-5h5.4v3.6H-9zM3.6-5H9v3.6H3.6zM-9 1.4h5.4V5H-9zM3.6 1.4H9V5H3.6z"/>', ''];
/** Beide Länder auf dem Weg zum Mond, mit einer Marke je Etappe. */
function tracks(c: WinCtx): string {
  const { s, esc } = c, x = s.space!, me = spaceTrack(s, 'me'), foe = spaceTrack(s, 'foe'), next = Math.min(3, x.at);
  const line = (u: number, off: number, cls: string) => u <= 0 ? '' : `<path class="${cls}" d="M${Array.from({ length: 25 }, (_, i) => path(u * i / 24, off).map((v) => v.toFixed(1)).join(' ')).join('L')}"/>`;
  const stops = STAGES.map((_, i) => { const [a, b] = path((i + 1) / 4); return `<g transform="translate(${a.toFixed(1)} ${b.toFixed(1)})" class="stop${x.at > i ? ' me' : ''}${x.at <= i && x.foeAt > i ? ' foe' : ''}${i === next && x.at < 4 ? ' next' : ''}"><title>${esc(stage(i))}</title><circle r="${i === 3 ? 17 : 11}"/>${i === 3 ? '<g class="crater"><circle cx="-5" cy="-5" r="3.4"/><circle cx="6" cy="3" r="4.4"/><circle cx="-5" cy="8" r="2.2"/></g>' : ST_ART[i]}</g>`; }).join('');
  const pin = (id: number, u: number, off: number, who: string) => { const [a, b] = path(u, off); return `<span class="pin ${who}" style="left:${(a / 3.2).toFixed(1)}%;top:${(b / 0.92).toFixed(1)}%">${flag(c, id)}</span>`; };
  const row = (id: number, who: string, n: number) => `<div class="racer ${who}"><span>${flag(c, id)}</span><b>${esc(c.name(id))}</b><small>${esc(n ? t('rf_done', { s: stage(n - 1) }) : t('rf_none'))}</small></div>`;
  const sky = Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 97 + 13) % 320}" cy="${(i * 53 + 7) % 92}" r="${i % 5 ? 0.6 : 1.1}"/>`).join('');
  return `<div class="race"><div class="flight"><svg viewBox="0 0 320 92" aria-hidden="true"><g class="sky">${sky}</g><circle class="earth" cx="14" cy="104" r="50"/><g class="grid"><ellipse cx="14" cy="104" rx="21" ry="50"/><path d="M-30 80h88M-36 96h100"/></g>${line(1, 0, 'way')}${x.foe < 0 ? '' : line(foe, 3, 'foe')}${line(me, -3, 'me')}${stops}</svg>${x.foe < 0 ? '' : pin(x.foe, foe, 20, 'foe')}${pin(s.player, me, -20, 'me')}</div>${row(s.player, 'me', x.at)}${x.foe < 0 ? '' : row(x.foe, 'foe', x.foeAt)}</div>`;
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
  const count = x.phase === 'pad' ? `<button data-a="film" data-v="${COUNT_FILM}">${c.icon('Hand')}<span>${esc(t('cdn_card'))}<small>${esc(t('cdn_card_s'))}</small></span></button>` : '';
  const gain = `<p class="hint">${esc(t(x.foeAt > i ? 'rf_late' : 'rf_gain', { fx: fxText(STAGE_FX[i]), v: signed(FIRST_STAB) }))}</p>`;
  const extra = x.phase === 'pad' ? `<p><b class="${risk > 0.25 ? 'bad' : 'good'}">${esc(t('rf_risk', { v: pct(risk) }))}</b> ${esc(t(manned(i) ? 'rf_crew' : 'rf_empty'))}</p>` : '';
  const link = (act: SpaceAct, k: string) => `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'space', act }))}">${esc(t(k))}</button>`;
  const title = x.phase === 'offer' ? t('rf_offer') : x.phase === 'wreck' ? t('rf_wreck') : t('rf_t_' + x.phase, { s: stage(i) });
  const text = x.phase === 'offer' ? t('rf_offer_t', n('go')) : x.phase === 'wreck' ? `${t('rf_wreck_t')} ${t('dl_until', { date: c.fdate(x.until) })}` : t(`rf_d_${STAGES[i]}`);
  return `<div class="offer dilemma waraim summit talks" role="dialog">${topicHtml(x.phase === 'wreck' ? 'spaceWreck' : x.phase === 'pad' ? 'spacePad' : 'space' + i, 'space:' + x.phase, x.foe)}<b>${esc(title)}</b><p>${esc(text)}</p>${extra}${tracks(c)}${x.phase === 'wreck' ? '' : gain}<div class="aims"><button data-a="film" data-v="${DEAL_FILM.space}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_space'))}</small></span></button>${count}${btns}</div>${x.phase === 'offer' ? link('no', 'rf_no') : x.phase === 'wreck' ? '' : link('shut', 'rf_later')}</div>`;
}
/** Abschnitt im Forschungsfenster. */
export function spaceHtml(c: WinCtx): string {
  const { s, esc } = c, x = s.space;
  if (!x || x.phase === 'offer') return '';
  const now = x.phase === 'build' ? t('rf_now_build', { s: stage(x.at), date: c.fdate(x.until) }) : x.phase === 'done' ? t('rf_now_done') : x.phase === 'rest' ? t('rf_now_rest', { date: c.fdate(x.until) }) : '';
  const fx = x.won.map((w, i) => `<span class="fx good">${esc(`${stage(i)}: ${fxText(w === 1 ? STAGE_FX[i] : Object.fromEntries(Object.entries(STAGE_FX[i]).map(([k, v]) => [k, v! / 2])))}`)}</span>`).join(' ');
  return `<h3>${esc(t('rf_head'))}</h3>${tracks(c)}${fx ? `<p class="why">${fx}</p>` : ''}${now ? `<p class="hint">${esc(now)}</p>` : ''}${spaceOpen(s) && x.shut ? `<div class="row"><button data-cmd="${esc(JSON.stringify({ t: 'space', act: 'open' }))}">${c.icon('Rocket')}${esc(t('rf_open'))}</button></div>` : ''}`;
}
export function spaceSituation(c: WinCtx): { cls: string; text: string; w: 'research'; pg: 'feats' }[] {
  const x = c.s.space;
  return x && spaceOpen(c.s) && x.shut ? [{ cls: '', text: t(x.phase === 'pad' ? 'rf_sit_pad' : 'rf_sit_plan', { s: stage(x.at) }), w: 'research', pg: 'feats' }] : [];
}
