// Eingeweiht: Karte zur Verschwörung gegen einen Dritten und Zeile in der Lage bis zum Losschlagen.

import { CABAL_ACTS, CABAL_ANGRY, CABAL_DAYS, CABAL_GOLD, CABAL_JOIN, CABAL_LEAK, CABAL_WARN, cabalBlock, cabalCost, cabalIds, cabalRatio, type CabalAct } from '../sim';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { percent, t } from './i18n';
import { flag, signed, type WinCtx } from './windows';

const ICON: Record<CabalAct, string> = { join: 'Swords', gold: 'Coins', warn: 'Megaphone', pass: 'Hourglass' };
const pct = (v: number): string => Math.round(v * 100) + percent();
export function cabalCard(c: WinCtx): string {
  const { s, esc, fmt } = c, b = s.cabal!, ids = cabalIds(s), date = c.fdate(b.until), foe = c.name(b.foe);
  const btn = (a: CabalAct) => {
    const no = cabalBlock(s, a), v = fmt(cabalCost(s, a)), n = { c: foe, v, date, d: CABAL_DAYS, p: pct(CABAL_LEAK), r: signed(a === 'join' ? CABAL_JOIN : a === 'gold' ? CABAL_GOLD : CABAL_WARN), m: signed(CABAL_ANGRY) };
    return `<button data-cmd="${esc(JSON.stringify({ t: 'cabal', act: a }))}" ${no ? 'disabled' : ''}>${c.icon(ICON[a])}<span>${esc(t('cb_' + a, n))}<small>${esc(no === 'gold' ? t('pe_no_gold', { v }) : no ? t('cb_tied', n) : t(`cb_${a}_s`, n))}</small></span></button>`;
  };
  const who = ids.map((m) => `<button class="link" data-a="pick" data-v="${m}">${flag(c, m)}${esc(c.name(m))}</button>`).join('');
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('cabal', 'cabal:ask', s.cabal!.foe)}<b>${esc(t('cb', { c: foe }))}</b><p>${esc(t(ids.length === 1 ? 'cb_t1' : 'cb_t', { c: foe, n: ids.length }))}</p><div class="plotters">${who}</div><p>${esc(t('cb_v', { v: pct(cabalRatio(s, false)), w: pct(cabalRatio(s, true)), c: foe }))}</p><div class="aims"><button data-a="film" data-v="${DEAL_FILM.cabal}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_cabal'))}</small></span></button>${CABAL_ACTS.map(btn).join('')}</div><p class="hint">${esc(t('cb_h', { date }))}</p></div>`;
}
export function cabalSituation(c: WinCtx): { cls: string; text: string; c: number; k?: string }[] {
  const b = c.s.cabal;
  if (!b || !c.s.countries[c.s.player]?.alive) return [];
  return [{ cls: b.join ? 'bad' : '', text: t(b.join ? 'sit_cb_me' : 'sit_kp', { c: c.name(b.foe), date: c.fdate(b.until) }), c: b.foe, ...(b.ask ? { k: 'cabal' } : {}) }];
}
