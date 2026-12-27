// Wahlkampf: Karte mit Umfrage, Versprechen und Aktionen, Karte nach verlorener Wahl, Abschnitt im Fenster „Staat“.

import { CAMPAIGN, CAMPAIGN_MOVES, campaignBlock, campaignCost, campaignOn, canDelay, DEFY_MOOD, DEFY_STAB, DEFY_THREAT, DELAY_STAB, FACTION_FX, FACTIONS, FLAG_GAIN, FLAG_THREAT, GIFT_GAIN, mandateFx, NOISE, poll, PROMISE_GAIN, promiseFor, record, renewCost, SMEAR_GAIN, SMEAR_ODDS, STRONG, STRONG_FX, support, TOUR_GAIN, COALITION_COST, type CampaignAct, type FactionId, type LostAct } from '../sim';
import { topicHtml } from './art';
import { demandText } from './faction';
import { flagHtml } from './flags';
import { DEAL_FILM } from './dealart';
import { t, percent } from './i18n';
import { portraitHtml } from './portrait';
import { fxText, signed, type WinCtx } from './windows';

export const F_ICON: Record<FactionId, string> = { army: 'Swords', trade: 'Coins', people: 'Users', science: 'FlaskConical' };
export const A_ICON: Record<CampaignAct, string> = { tour: 'MapPin', gifts: 'Gift', flag: 'Flag', smear: 'Megaphone' };
const L_ICON: Record<LostAct, string> = { coal: 'Handshake', renew: 'RefreshCw', defy: 'Swords' };
export const range = (v: number): string => `${Math.round(Math.max(3, v - NOISE))} – ${Math.round(Math.min(97, v + NOISE))}`;
/** Zweikampf: du links in Gold, der Gegner rechts in Blau. Der schraffierte Teil ist die Unschärfe der Umfrage, der Strich die Mehrheit. */
function duel(c: WinCtx, v: number, noise: number): string {
  const { s, esc } = c, x = s.vote!, a = noise ? range(v) : c.fmt(v), b = noise ? range(100 - v) : c.fmt(100 - v), lo = Math.max(3, v - noise), hi = Math.min(97, v + noise);
  return `<div class="duel" role="img" aria-label="${esc(t('vo_band', { a, b, name: x.foe.name }))}">
    <span class="me">${flagHtml(s.countries[s.player])}<b>${a}${percent()}</b><small>${esc(t('vo_you'))}</small></span><span class="foe">${portraitHtml('wahl' + x.foe.name, x.foe.f === 'army' ? 'attack' : x.foe.f, 0)}<b>${b}${percent()}</b><small>${esc(x.foe.name)}</small></span>
    <i style="background:linear-gradient(90deg,var(--gold) ${lo}%,transparent ${lo}% ${hi}%,#5b8fb5 ${hi}%),repeating-linear-gradient(120deg,var(--gold) 0 4px,#5b8fb5 4px 8px)"></i></div>`;
}
function head(c: WinCtx): string {
  const { s, esc } = c, x = s.vote!;
  const why = record(s).map((r) => `<span class="fx ${r.v > 0 ? 'good' : 'bad'}">${esc(t('vor_' + r.key))} ${signed(r.v)}</span>`).join(' ');
  return `${duel(c, poll(s), NOISE)}<p class="why">${esc(t('vo_woos', { name: x.foe.name, f: t('fa_' + x.foe.f) }))}${why ? `<br>${esc(t('vo_record'))} ${why}` : ''}</p>`;
}
/** Zustimmung der vier Kräfte als kleine Balken, die versprochene hervorgehoben. */
function forces(c: WinCtx): string {
  const { s, esc } = c, q = s.vote!.promise;
  return `<div class="forces">${FACTIONS.map((f) => { const v = Math.round(support(s, f)); return `<span class="${q?.f === f ? 'on' : ''}">${c.icon(F_ICON[f])}<small>${esc(t('fa_' + f))}</small><b class="${v >= 50 ? 'good' : 'bad'}">${v}${percent()}</b></span>`; }).join('')}</div>`;
}
export function campaignCard(c: WinCtx): string {
  const { s, esc } = c, x = s.vote!, left = CAMPAIGN_MOVES - x.used.length;
  const btn = (cmd: object, icon: string, label: string, sub: string, off: boolean, on = false) => `<button data-cmd="${esc(JSON.stringify({ t: 'campaign', ...cmd }))}" ${off ? 'disabled' : ''} ${on ? 'aria-pressed="true"' : ''}>${c.icon(icon)}<span>${esc(label)}<small>${esc(sub)}</small></span></button>`;
  const promises = FACTIONS.map((f) => {
    const q = x.promise?.f === f ? x.promise : promiseFor(s, f);
    return btn({ act: 'promise', f }, F_ICON[f], t('vo_side', { f: t('fa_' + f), v: Math.round(support(s, f)) }), q ? demandText(q.id, q.goal) : t('vo_x_none'), campaignBlock(s, 'promise', f) !== '', x.promise?.f === f);
  }).join('');
  const acts = CAMPAIGN.map((a) => {
    const no = campaignBlock(s, a), n = { v: c.fmt(campaignCost(s, a)), n: a === 'tour' ? TOUR_GAIN : a === 'gifts' ? GIFT_GAIN : a === 'flag' ? FLAG_GAIN : SMEAR_GAIN, h: signed(FLAG_THREAT), p: Math.round(SMEAR_ODDS * 100) };
    return btn({ act: a }, A_ICON[a], t('vo_' + a), a === 'smear' && x.smear ? t('vo_smear_' + x.smear, n) : no === 'used' ? t('vo_x_used') : no === 'gold' ? t('vo_x_gold', n) : t(`vo_${a}_s`, n), no !== '');
  }).join('');
  return `<div class="offer dilemma waraim summit talks" role="dialog">${topicHtml('vote', 'campaign:ask')}<b>${esc(t('vo_title', { date: c.fdate(x.on) }))}</b>${head(c)}
    <small class="hint">${esc(t(left > 0 ? 'vo_left' : 'vo_done', { n: left }))}</small>${x.promise || left <= 0 ? `${forces(c)}${x.promise ? `<small class="hint given">${c.icon(F_ICON[x.promise.f])}${esc(t('vo_given', { x: demandText(x.promise.id, x.promise.goal) }))}</small>` : ''}` : `<small class="hint">${esc(t('vo_promise', { n: PROMISE_GAIN }))}</small><div class="aims two">${promises}</div>`}${left > 0 ? `<small class="hint">${esc(t('vo_acts'))}</small><div class="aims two">${acts}</div>` : ''}
    <div class="aims"><button data-a="film" data-v="${DEAL_FILM.campaign}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_campaign'))}</small></span></button></div>${canDelay(s) ? `<div class="aims">${btn({ act: 'delay' }, 'Hourglass', t('vo_delay'), t('vo_delay_s', { v: signed(DELAY_STAB) }), false)}</div>` : ''}<button class="link" data-cmd="${esc(JSON.stringify({ t: 'campaign', act: 'shut' }))}">${esc(t(left > 0 ? 'vo_later' : 'vo_wait'))}</button></div>`;
}
export function lostCard(c: WinCtx): string {
  const { s, esc, fmt } = c, x = s.vote!, broke = s.countries[s.player].treasury < renewCost(s);
  const n = { name: x.foe.name, v: fmt(x.lost!.v), f: t('fa_' + x.foe.f), g: fmt(renewCost(s)), good: fxText(FACTION_FX[x.foe.f].good), cost: fxText(COALITION_COST), st: signed(DEFY_STAB), h: signed(DEFY_THREAT), m: signed(DEFY_MOOD) };
  const btns = (['coal', 'renew', 'defy'] as const).map((a) => { const off = a === 'renew' && broke; return `<button data-cmd="${esc(JSON.stringify({ t: 'lostVote', act: a }))}" ${off ? 'disabled' : ''}>${c.icon(L_ICON[a])}<span>${esc(t('vol_' + a, n))}<small>${esc(off ? t('vo_x_gold', { v: n.g }) : t(`vol_${a}_s`, n))}</small></span></button>`; }).join('');
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('vote', 'lost:ask')}<b>${esc(t('vol_title'))}</b>${duel(c, x.lost!.v, 0)}<p>${esc(t('vol_text', n))} ${esc(t('dl_until', { date: c.fdate(x.lost!.until) }))}</p><div class="aims"><button data-a="film" data-v="${DEAL_FILM.lost}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_lost'))}</small></span></button>${btns}</div></div>`;
}
export const campaignCardOpen = (c: WinCtx): boolean => campaignOn(c.s) && !c.s.vote!.shut;
/** Zwischen den Wahlen: Wie sie heute ausginge, mit den Marken für Mehrheit und starkes Mandat. */
function forecast(c: WinCtx): string {
  const { s, esc } = c;
  if (s.vote || !s.factions || s.exile) return '';
  const v = Math.round(poll(s)), at = v >= STRONG ? 2 : v >= 50 ? 1 : 0;
  return `<div class="ballot b${at}"><b>${esc(t('vo_today', { v }))}</b><div class="meter"><i style="width:${v}%"></i><u style="left:50%"></u><u style="left:${STRONG}%"></u></div><p class="hint">${esc(t('vo_today_' + at, { v: STRONG, fx: fxText(STRONG_FX) }))}</p></div>`;
}
/** Abschnitt im Fenster „Staat“: laufende Amtszeit und Weg zurück in den Wahlkampf. */
export function electionHtml(c: WinCtx): string {
  const { s, esc } = c, m = s.mandate;
  if (s.voteNext === undefined) return '';
  const now = m ? `<p><b>${esc(t('vom_' + m.kind, { v: Math.round(m.v), name: m.name ?? '' }))}</b> <span class="hint">${esc(fxText(sum(mandateFx(s))))}</span></p>` : '';
  const run = campaignOn(s) ? `<div class="row"><button data-cmd="${esc(JSON.stringify({ t: 'campaign', act: 'open' }))}">${c.icon('Vote')}${esc(t('vo_open', { v: range(poll(s)) }))}</button></div>` : '';
  const soon = forecast(c), date = c.fdate(s.vote?.on ?? s.voteNext);
  return `<h3>${esc(t('vo_head'))}</h3>${now}${run}${soon}<p class="hint">${esc(t(soon ? 'vo_next' : 'vo_hint', { date, v: STRONG, fx: fxText(STRONG_FX) }))}</p>`;
}
const sum = (l: ReturnType<typeof mandateFx>): (typeof l)[number] => { const o: Record<string, number> = {}; for (const fx of l) for (const [k, v] of Object.entries(fx)) o[k] = (o[k] ?? 0) + v!; return o as (typeof l)[number]; };
export function electionSituation(c: WinCtx): { cls: string; text: string; w: 'state'; pg: 'rule' }[] {
  const { s } = c;
  return campaignOn(s) && s.vote!.shut ? [{ cls: poll(s) >= 50 ? 'good' : 'bad', text: t('vo_sit', { date: c.fdate(s.vote!.on), v: range(poll(s)) }), w: 'state', pg: 'rule' }] : [];
}
