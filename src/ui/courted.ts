// Fremdes Werben: Karte zu Beginn und auf halbem Weg, dazu eine Zeile in der Lage.

import { COURT_ACTS, COURT_BAN_REL, COURT_BAN_SLOW, COURT_BAN_STAB, COURT_FEAST_CUT, COURT_FEAST_STAB, COURT_HAPPY, COURT_PAY_REL, courtBlock, courtCost, courtLand, courtPace, type CourtAct } from '../sim';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { t } from './i18n';
import { cityName, flag, signed, type WinCtx } from './windows';

const ICON: Record<CourtAct, string> = { feast: 'Users', ban: 'Shield', pay: 'Coins' };
export function courtCard(c: WinCtx): string {
  const { s, esc } = c, x = s.stray!, v = Math.round(x.v), n = { c: c.name(x.by), city: cityName(s, x.city, c.lang), v, k: courtLand(s).length, h: COURT_HAPPY };
  const btn = (act: CourtAct) => {
    const no = courtBlock(s, act), m = { ...n, v: c.fmt(courtCost(s, act)), g: COURT_FEAST_CUT, st: signed(act === 'ban' ? COURT_BAN_STAB : COURT_FEAST_STAB), r: signed(act === 'ban' ? COURT_BAN_REL : COURT_PAY_REL), p: Math.round((1 - COURT_BAN_SLOW) * 100) };
    return `<button data-cmd="${esc(JSON.stringify({ t: 'stray', act }))}" ${no ? 'disabled' : ''}>${c.icon(ICON[act])}<span>${esc(t('cw_' + act, m))}<small>${esc(t(no ? 'hw_gold' : `cw_${act}_s`, m))}</small></span></button>`;
  };
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml('festival', 'stray:ask', x.by)}<b>${esc(t('cw', n))}</b><p>${esc(t(x.again ? 'cw_t2' : 'cw_t', n))} ${esc(t('cw_way', n))}</p><button class="link" data-a="pick" data-v="${x.by}">${flag(c, x.by)}${esc(c.name(x.by))}</button><div class="aims"><button data-a="film" data-v="${DEAL_FILM.stray}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_stray'))}</small></span></button>${COURT_ACTS.filter((a) => a !== 'ban' || !x.ban).map(btn).join('')}</div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'stray', act: 'none' }))}">${esc(t('fe_none'))}</button></div>`;
}
export function courtSituation(c: WinCtx): { cls: string; text: string; c: number }[] {
  const x = c.s.stray, up = x && courtPace(c.s) > 0;
  return x ? [{ cls: up ? 'bad' : 'good', text: t(up ? 'sit_cw' : 'sit_cw_ok', { city: cityName(c.s, x.city, c.lang), v: Math.round(x.v), h: COURT_HAPPY, c: c.name(x.by) }), c: x.by }] : [];
}
