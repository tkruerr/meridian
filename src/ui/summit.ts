// Gipfeltreffen: Einladung im Länderblatt und die Gesprächskarte mit Stimmung, Ton und Bitte.

import { ASKS, askChance, askFund, askOk, FAIL_REL, FIRM_THREAT, FRIEND_REL, PEACE_YEARS, SECRET_REL, SUMMIT_GAP, SUMMIT_TALKS, summitBlock, summitCost, summitName, summitThird, summitTones, summitWish, doorId, doorOpen, slipOpen, SLIP_ACTS, toneBlock, toneCost, YIELD_STAB, type SlipAct, type SummitAsk, type SummitTone } from '../sim';
import { styleOf } from '../sim/ai-style';
import { topicHtml } from './art';
import { flagHtml } from './flags';
import { t } from './i18n';
import { portraitHtml } from './portrait';
import { flag, signed, type WinCtx } from './windows';

export const LOOK: Record<string, string> = { balanced: 'trade', conqueror: 'attack', trader: 'trade', fortress: 'defence', shadow: 'trade' };
export const TONE_ICON: Record<SummitTone, string> = { firm: 'Swords', gift: 'Coins', yield: 'HeartHandshake', secret: 'Eye', honour: 'Users' };
export const SLIP_ICON: Record<SlipAct, string> = { laugh: 'Laugh', polite: 'HeartHandshake', bold: 'Swords' };
export const ASK_ICON: Record<SummitAsk, string> = { friend: 'HeartHandshake', peace: 'Shield', fund: 'Coins', ally: 'Handshake' };
export function summitButton(c: WinCtx, on: number): string {
  const { s, esc } = c, no = summitBlock(s, on), v = c.fmt(summitCost(s));
  if (no === 'impossible') return '';
  const tip = no ? t('su_no_' + no, { c: c.name(on), v, date: c.fdate(s.summitNext ?? 0) }) : t('su_tip', { c: c.name(on), n: Math.round(SUMMIT_GAP / 30) });
  return `<button data-cmd="${esc(JSON.stringify({ t: 'summit', act: 'invite', target: on }))}" ${no ? 'disabled' : ''} title="${esc(tip)}">${c.icon('Users')}${esc(no === 'wait' ? tip : t('su_go', { v }))}</button>`;
}
export function summitCard(c: WinCtx): string {
  const { s, esc } = c, m = s.summit!, who = m.with, style = styleOf(s, who), n = m.said.length, talk = n < SUMMIT_TALKS;
  const btn = (cmd: object, ic: string, label: string, sub: string, off = false) => `<button data-cmd="${esc(JSON.stringify({ t: 'summit', ...cmd }))}" ${off ? 'disabled' : ''}>${c.icon(ic)}<span>${esc(label)}<small>${esc(sub)}</small></span></button>`;
  const tones = talk ? summitTones(s).map((x) => {
    const no = toneBlock(s, x), v = c.fmt(toneCost(s, x)), third = summitThird(s, who);
    const sub = no === 'gold' ? t('su_no_gold', { v }) : no ? t('su_nobody') : t('sud_' + x, { v, n: x === 'firm' ? FIRM_THREAT : x === 'yield' ? YIELD_STAB : SECRET_REL, c: third >= 0 ? c.name(third) : '' });
    return btn({ act: 'say', id: x }, TONE_ICON[x], t('su_t_' + x), sub, !!no);
  }).join('') : '';
  const asks = ASKS.filter((a) => askOk(s, a)).map((a) => btn({ act: 'ask', id: a }, ASK_ICON[a], t('su_a_' + a), `${t('sua_' + a, { n: a === 'friend' ? FRIEND_REL : PEACE_YEARS, v: c.fmt(askFund(s)) })}, ${t('su_odds', { v: Math.round(askChance(s, a) * 100) })}`)).join('');
  const react = m.last === undefined ? '' : `<b class="${m.last >= 15 ? 'good' : m.last > 0 ? '' : 'bad'}">${esc(t(m.last >= 15 ? 'su_r_good' : m.last > 0 ? 'su_r_ok' : 'su_r_bad'))} ${signed(m.last)}</b> `;
  const slipBox = () => `<p><b>${esc(t(`sl_${m.slip}_t`))}</b><br>${esc(t(`sl_${m.slip}_1`, { who: summitName(s, who) }))}</p><div class="aims">${SLIP_ACTS.map((a) => btn({ act: 'slip', id: a }, SLIP_ICON[a], t(`sl_${m.slip}_${a}`), '')).join('')}</div>`;
  const doorBox = () => { const d = doorId(s); return `<p><b>${esc(t(`dor_${d}_t`))}</b><br>${esc(t(`dor_${d}_1`, { who: summitName(s, who) }))}</p><div class="aims">${SLIP_ACTS.map((a) => btn({ act: 'door', id: a }, SLIP_ICON[a], t(`dor_${d}_${a}`), '')).join('')}</div>`; };
  const x = Math.max(0, Math.min(100, m.mood + 15));
  return `<div class="offer dilemma waraim cabinet summit" role="dialog"><div class="salon">${topicHtml('summit' + (m.mood >= 25 ? 2 : m.mood >= 0 ? 1 : 0))}${flagHtml(s.countries[s.player], 'big')}${flagHtml(s.countries[who], 'big')}</div><div class="genline">${portraitHtml(summitName(s, who), LOOK[style], 4)}<span><b>${flag(c, who)}${esc(t('su_title', { c: c.name(who) }))}</b><small>${esc(`${summitName(s, who)}, ${t('style_' + style)}`)}</small></span></div>
    <div class="mood"><span>${esc(t('su_mood'))}</span><i style="--x:${x}%"></i><b>${signed(m.mood)}</b></div>
    ${doorOpen(s) ? doorBox() : slipOpen(s) ? slipBox() : `<p>${react}${esc(talk ? t('su_w_' + summitWish(s)) : t('su_done'))}</p>
    ${talk ? `<small class="hint">${esc(t('su_round', { n: n + 1, m: SUMMIT_TALKS }))}</small><div class="aims">${tones}</div><p class="hint">${esc(t('su_askNow'))}</p>` : ''}<div class="aims two">${asks}</div>`}
    <button class="link" data-a="film" data-v="0">${esc(t('fm_watch'))}</button><button class="link" data-cmd="${esc(JSON.stringify({ t: 'summit', act: 'leave' }))}">${esc(t('su_leave'))}</button><small class="hint">${esc(t('su_hint', { n: FAIL_REL, date: c.fdate(m.until) }))}</small></div>`;
}
