// Weltspiele: Karten für Bewerbung, Training, die drei Wettkämpfe und die Schlussfeier mit Tabelle.

import { WG_BACK_REL, WG_EVENTS, WG_FORM, WG_HOST_DAYS, WG_PRIZE, WG_SCANDAL, WG_SCANDAL_STAB, worldgamesActs, worldgamesBlock, worldgamesCost, worldgamesOdds, worldgamesPlace, worldgamesTable, type WorldgamesAct } from '../sim';
import { topicHtml } from './art';
import { percent, t } from './i18n';
import { RACE_FILM } from './worldrace';
import { flag, signed, type WinCtx } from './windows';

const ICON: Record<WorldgamesAct, string> = { bid: 'Flag', lavish: 'Trophy', back: 'HeartHandshake', skip: 'Hourglass', steady: 'Heart', coach: 'Coins', soup: 'CookingPot', play: 'Play', safe: 'Shield', bold: 'Trophy', done: 'Trophy' };
const MEDAL = ['–', '🥉', '🥈', '🥇'];
export function worldgamesCard(c: WinCtx): string {
  const { s, esc, fmt } = c, g = s.worldgames!, k = g.card!, p = s.player, pc = (v: number) => `${Math.round(v * 100)}${percent()}`, sport = g.list?.[g.i];
  const place = k === 'end' ? worldgamesPlace(s) : 0, [stab, days] = place ? WG_PRIZE[place - 1] : [0, 0], inc = Math.max(0.05, s.stats[p].income), host = g.host === p;
  const n = { a: g.cand ? c.name(g.cand[0]) : '', b: g.cand ? c.name(g.cand[1]) : '', c: g.host === undefined ? '' : c.name(g.host), i: g.i + 1, m: WG_EVENTS, n: place, date: c.fdate(g.until!) };
  const sub = (a: WorldgamesAct): string => {
    const v = fmt(worldgamesCost(s, a));
    if (worldgamesBlock(s, a)) return t('pe_no_gold', { v });
    if (a === 'safe' || a === 'bold') { const o = worldgamesOdds(s, a); return t(`wsp_${a}_s`, { g: pc(o.gold), s: pc(o.silver), b: pc(o.bronze) }); }
    if (a === 'done') return g.scandal ? t('wsp_done_0') : t('wsp_done_s', { st: signed(stab), v: fmt(inc * (days + (host ? WG_HOST_DAYS : 0))) });
    return t(`wsp_${a}_s`, { v, r: signed(WG_BACK_REL), h: fmt(inc * WG_HOST_DAYS), f: pc(WG_FORM.coach), z: pc(WG_FORM.soup), x: pc(WG_SCANDAL), st: signed(WG_SCANDAL_STAB) });
  };
  const btn = (a: WorldgamesAct) => a === 'play' ? `<button data-a="film" data-v="${RACE_FILM}">${c.icon(ICON[a])}<span>${esc(t('wrc_play'))}<small>${esc(t(sport === 'boot' ? 'wrc_play_boot' : 'wrc_play_s'))}</small></span></button>` : `<button data-cmd="${esc(JSON.stringify({ t: 'worldgames', act: a }))}" ${worldgamesBlock(s, a) ? 'disabled' : ''}>${c.icon(ICON[a])}<span>${esc(t(k === 'event' ? `wsp_${sport}_${a}` : 'wsp_' + a, n))}<small>${esc(sub(a))}</small></span></button>`;
  const fresh = k === 'event' && worldgamesTable(s).every((x) => !x.p); // vor dem ersten Wettkampf: nur, wer antritt
  const table = k === 'event' || k === 'end' ? `<ol class="wsptab${fresh ? ' fresh' : ''}">${worldgamesTable(s).map((x) => `<li class="${x.c === p ? 'me' : ''}">${flag(c, x.c)}<span>${esc(c.name(x.c))}</span><b>${x.p}</b></li>`).join('')}</ol>` : '';
  const last = k === 'event' && g.i > 0 || k === 'end' ? `<p><strong>${g.last ? MEDAL[g.last] + ' ' : ''}${esc(t('wsp_last', { x: t('wsp_got' + (g.last ?? 0)) }))}</strong></p>` : '';
  const who = k === 'bid' ? `<div class="wspbid">${g.cand!.map((x) => `<button class="link" data-a="pick" data-v="${x}">${flag(c, x)}${esc(c.name(x))}</button>`).join('')}</div>` : '';
  const text = k === 'event' ? t(`wsp_${sport}`) : k === 'end' ? t(g.scandal ? 'wsp_end_x' : place === 1 ? 'wsp_end_1' : place <= 3 ? 'wsp_end_3' : 'wsp_end_5', n) : k === 'train' && host ? t('wsp_train_me') : t(`wsp_${k}_t`, n);
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(k === 'event' ? 'wsp_' + sport : 'wsp_' + k, k === 'event' ? `film:${RACE_FILM}` : undefined)}<b>${esc(t(k === 'event' ? 'wsp_event_h' : `wsp_${k}_h`, n))}</b>${last}<p>${esc(text)}</p>${who}${table}<div class="aims">${worldgamesActs(s).map(btn).join('')}</div><p class="hint">${esc(t(k === 'event' ? 'wsp_event_n' : 'wsp_until', n))}</p></div>`;
}
