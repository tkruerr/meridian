// Stellvertreter: Karte, wenn eine Großmacht den Krieg des Spielers bezahlt, und Zeile in der Lage, solange Gold fließt.

import { counterGold, PROXY_ACTS, PROXY_ARMS, PROXY_ARMS_DAYS, PROXY_COUNTER_REL, PROXY_CUT_REL, PROXY_EVERY, PROXY_NO_REL, PROXY_PAYS, PROXY_PROUD, PROXY_TAKE_STAB, PROXY_VOW, PROXY_VOW_REL, proxyBlock, proxyCost, proxyCounter, proxyGold, type ProxyAct } from '../sim';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { t } from './i18n';
import { flag, signed, type WinCtx } from './windows';

const ICON: Record<ProxyAct, string> = { counter: 'Coins', cut: 'Eye', vow: 'HeartHandshake', take: 'Coins', arms: 'Swords', proud: 'Shield' };
const pct = (v?: number) => Math.round((v ?? 0) * 100);
export function proxyCard(c: WinCtx): string {
  const { s, esc } = c, x = s.proxy!, p = s.player, h = proxyCounter(s), who = { c: c.name(x.foe), b: c.name(x.by), h: h < 0 ? '' : c.name(h), d: PROXY_EVERY, n: PROXY_PAYS };
  const btn = (act: ProxyAct) => {
    const no = proxyBlock(s, act), n = {
      ...who, v: c.fmt(act === 'counter' && h >= 0 ? counterGold(s, h) : act === 'take' ? proxyGold(s, x.by, p) : proxyCost(s)), date: c.fdate(s.day + PROXY_VOW), a: pct(PROXY_ARMS.dmg), e: pct(PROXY_ARMS.def), k: PROXY_ARMS_DAYS,
      r: signed(act === 'counter' || act === 'take' || act === 'arms' ? PROXY_COUNTER_REL : act === 'cut' ? PROXY_CUT_REL : act === 'vow' ? PROXY_VOW_REL : PROXY_NO_REL), st: signed(act === 'take' ? PROXY_TAKE_STAB : PROXY_PROUD),
    };
    return `<button data-cmd="${esc(JSON.stringify({ t: 'proxy', act }))}" ${no ? 'disabled' : ''}>${c.icon(ICON[act])}<span>${esc(t(no === 'none' ? 'px_counter_no' : 'px_' + act, n))}<small>${esc(t(no === 'none' ? 'px_none_s' : no ? 'px_gold' : `px_${act}_s`, n))}</small></span></button>`;
  };
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml('order_gold', 'proxy:' + x.side, x.foe)}<b>${esc(t('px_' + x.side, who))}</b><p>${esc(t(`px_${x.side}_t`, { ...who, v: c.fmt(proxyGold(s, x.by, x.side === 'foe' ? x.foe : p)) }))}</p><button class="link" data-a="pick" data-v="${x.by}">${flag(c, x.by)}${esc(c.name(x.by))}</button><div class="aims"><button data-a="film" data-v="${DEAL_FILM.proxy}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_proxy'))}</small></span></button>${PROXY_ACTS[x.side].map(btn).join('')}</div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'proxy', act: 'none' }))}">${esc(t('px_' + x.side + '_none'))}</button></div>`;
}
export function proxySituation(c: WinCtx): { cls: string; text: string; c: number }[] {
  const x = c.s.proxy;
  if (!x) return [];
  const n = { c: c.name(x.foe), b: c.name(x.by), n: x.left };
  if (x.vow !== undefined) return [{ cls: '', text: t('sit_proxy_vow', { ...n, date: c.fdate(x.vow) }), c: x.foe }];
  return x.next !== undefined && x.left > 0 ? [{ cls: x.side === 'foe' ? 'bad' : 'good', text: t('sit_proxy_' + x.side, n), c: x.by }] : [];
}
