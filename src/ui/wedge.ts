// Karte „Krieg an mehreren Fronten“: wer am ehesten aufgibt und drei Wege, ihn aus dem Krieg zu holen; Stand in der Lage.

import { BLOW_DAYS, BLOW_FAIL, BLOW_STAB, blowNeed, enemiesOf, RUMOR_DAYS, RUMOR_REL, rumorChance, WEDGE_ACTS, wedgeBlock, wedgeCost, wedgeWins, type WedgeAct } from '../sim';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { t } from './i18n';
import { flag, signed, type WinCtx } from './windows';

const ICON: Record<WedgeAct, string> = { buy: 'Coins', rumor: 'Megaphone', blow: 'Swords' };
export function wedgeCard(c: WinCtx): string {
  const { s, esc } = c, w = s.wedge!, men = (id: number) => (Math.round(s.stats[id].armyStrength / 1000) * 1000).toLocaleString(c.lang), need = blowNeed(s);
  const n = { c: c.name(w.foe), h: c.name(w.lead), n: enemiesOf(s, s.player).length, m: men(w.foe), o: men(s.player), p: Math.round(rumorChance(s) * 100), r: signed(RUMOR_REL), d: RUMOR_DAYS, b: BLOW_DAYS, k: need, g: signed(BLOW_STAB), f: signed(BLOW_FAIL) };
  const btns = WEDGE_ACTS.map((a) => {
    const no = wedgeBlock(s, a), v = c.fmt(wedgeCost(s, a));
    return `<button data-cmd="${esc(JSON.stringify({ t: 'wedge', act: a }))}" ${no ? 'disabled' : ''}>${c.icon(ICON[a])}<span>${esc(t('wd_' + a, n))}<small>${esc(no ? t('pe_no_gold', { v }) : t(a === 'blow' && need === 1 ? 'wd_blow_1' : `wd_${a}_s`, { ...n, v }))}</small></span></button>`;
  }).join('');
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml('wedge', 'wedge:ask', w.foe)}<b>${esc(t('wd', n))}</b><p>${esc(t('wd_t', n))}</p><button class="link" data-a="pick" data-v="${w.foe}">${flag(c, w.foe)}${esc(c.name(w.foe))}</button><div class="aims"><button data-a="film" data-v="${DEAL_FILM.wedge}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_wedge'))}</small></span></button>${btns}</div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'wedge', act: 'none' }))}">${esc(t('wd_none'))}</button></div>`;
}
export function wedgeSituation(c: WinCtx): { cls: string; text: string; c: number }[] {
  const { s } = c, w = s.wedge;
  if (!w?.act) return [];
  return [{ cls: '', text: t('sit_wd_' + w.act, { c: c.name(w.foe), date: c.fdate(w.until), a: wedgeWins(s), b: w.need ?? 0 }), c: w.foe }];
}
