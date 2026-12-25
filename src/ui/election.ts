// Wahlkampf: Karte mit Umfrage, Versprechen und Aktionen, Karte nach verlorener Wahl, Abschnitt im Fenster „Staat“.

import { CAMPAIGN, CAMPAIGN_MOVES, campaignBlock, campaignCost, campaignOn, canDelay, DEFY_MOOD, DEFY_STAB, DEFY_THREAT, DELAY_STAB, FACTION_FX, FACTIONS, FLAG_GAIN, FLAG_THREAT, GIFT_GAIN, mandateFx, NOISE, poll, PROMISE_GAIN, promiseFor, record, renewCost, SMEAR_GAIN, SMEAR_ODDS, STRONG, STRONG_FX, support, TOUR_GAIN, COALITION_COST, type CampaignAct, type FactionId, type LostAct } from '../sim';
import { topicHtml } from './art';
import { demandText } from './faction';
import { t } from './i18n';
import { portraitHtml } from './portrait';
import { fxText, signed, type WinCtx } from './windows';

const F_ICON: Record<FactionId, string> = { army: 'Swords', trade: 'Coins', people: 'Users', science: 'FlaskConical' };
const A_ICON: Record<CampaignAct, string> = { tour: 'MapPin', gifts: 'Gift', flag: 'Flag', smear: 'Megaphone' };
const L_ICON: Record<LostAct, string> = { coal: 'Handshake', renew: 'RefreshCw', defy: 'Swords' };
const range = (v: number): string => `${Math.round(Math.max(3, v - NOISE))} – ${Math.round(Math.min(97, v + NOISE))}`;
function head(c: WinCtx): string {
  const { s, esc } = c, x = s.vote!, v = poll(s);
  const why = record(s).map((r) => `<span class="fx ${r.v > 0 ? 'good' : 'bad'}">${esc(t('vor_' + r.key))} ${signed(r.v)}</span>`).join(' ');
  return `<div class="genline">${portraitHtml('wahl' + x.foe.name, x.foe.f === 'army' ? 'attack' : x.foe.f, 0)}<span><b>${esc(t('vo_foe', { name: x.foe.name }))}</b><small>${esc(t('vo_woos', { f: t('fa_' + x.foe.f) }))}</small></span></div>
    <div class="race"><div class="racer"><span>${c.icon('Vote')}</span><b>${esc(t('vo_poll'))}</b><small class="${v >= 50 ? 'good' : 'bad'}">${esc(range(v))} %</small><span class="bar goal ${v >= 50 ? 'ok' : 'low'}"><i style="width:${v}%"></i></span></div></div>${why ? `<p class="why">${esc(t('vo_record'))} ${why}</p>` : ''}`;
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
  return `<div class="offer dilemma waraim summit talks" role="dialog">${topicHtml('vote')}<b>${esc(t('vo_title', { date: c.fdate(x.on) }))}</b>${head(c)}
    <small class="hint">${esc(t(left > 0 ? 'vo_left' : 'vo_done', { n: left }))}</small><small class="hint">${esc(t('vo_promise', { n: PROMISE_GAIN }))}</small><div class="aims two">${promises}</div>${left > 0 ? `<small class="hint">${esc(t('vo_acts'))}</small><div class="aims two">${acts}</div>` : ''}
    ${canDelay(s) ? `<div class="aims">${btn({ act: 'delay' }, 'Hourglass', t('vo_delay'), t('vo_delay_s', { v: signed(DELAY_STAB) }), false)}</div>` : ''}<button class="link" data-cmd="${esc(JSON.stringify({ t: 'campaign', act: 'shut' }))}">${esc(t(left > 0 ? 'vo_later' : 'vo_wait'))}</button></div>`;
}
export function lostCard(c: WinCtx): string {
  const { s, esc, fmt } = c, x = s.vote!, broke = s.countries[s.player].treasury < renewCost(s);
  const n = { name: x.foe.name, v: fmt(x.lost!.v), f: t('fa_' + x.foe.f), g: fmt(renewCost(s)), good: fxText(FACTION_FX[x.foe.f].good), cost: fxText(COALITION_COST), st: signed(DEFY_STAB), h: signed(DEFY_THREAT), m: signed(DEFY_MOOD) };
  const btns = (['coal', 'renew', 'defy'] as const).map((a) => { const off = a === 'renew' && broke; return `<button data-cmd="${esc(JSON.stringify({ t: 'lostVote', act: a }))}" ${off ? 'disabled' : ''}>${c.icon(L_ICON[a])}<span>${esc(t('vol_' + a, n))}<small>${esc(off ? t('vo_x_gold', { v: n.g }) : t(`vol_${a}_s`, n))}</small></span></button>`; }).join('');
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('vote')}<b>${esc(t('vol_title'))}</b><p>${esc(t('vol_text', n))} ${esc(t('dl_until', { date: c.fdate(x.lost!.until) }))}</p><div class="aims">${btns}</div></div>`;
}
export const campaignCardOpen = (c: WinCtx): boolean => campaignOn(c.s) && !c.s.vote!.shut;
/** Abschnitt im Fenster „Staat“: laufende Amtszeit und Weg zurück in den Wahlkampf. */
export function electionHtml(c: WinCtx): string {
  const { s, esc } = c, m = s.mandate;
  if (s.voteNext === undefined) return '';
  const now = m ? `<p><b>${esc(t('vom_' + m.kind, { v: Math.round(m.v), name: m.name ?? '' }))}</b> <span class="hint">${esc(fxText(sum(mandateFx(s))))}</span></p>` : '';
  const run = campaignOn(s) ? `<div class="row"><button data-cmd="${esc(JSON.stringify({ t: 'campaign', act: 'open' }))}">${c.icon('Vote')}${esc(t('vo_open', { v: range(poll(s)) }))}</button></div>` : '';
  return `<h3>${esc(t('vo_head'))}</h3>${now}${run}<p class="hint">${esc(t('vo_hint', { date: c.fdate(s.vote?.on ?? s.voteNext), v: STRONG, fx: fxText(STRONG_FX) }))}</p>`;
}
const sum = (l: ReturnType<typeof mandateFx>): (typeof l)[number] => { const o: Record<string, number> = {}; for (const fx of l) for (const [k, v] of Object.entries(fx)) o[k] = (o[k] ?? 0) + v!; return o as (typeof l)[number]; };
export function electionSituation(c: WinCtx): { cls: string; text: string; w: 'state' }[] {
  const { s } = c;
  return campaignOn(s) && s.vote!.shut ? [{ cls: poll(s) >= 50 ? 'good' : 'bad', text: t('vo_sit', { date: c.fdate(s.vote!.on), v: range(poll(s)) }), w: 'state' }] : [];
}
