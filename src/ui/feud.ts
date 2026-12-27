// Widersacher: Karte zu Beginn des Streits und Zeile in der Lage.

import { FEUD_CALM_REL, FEUD_CALM_STAB, FEUD_CLAIM, FEUD_CLAIM_REL, FEUD_GUARD, FEUD_LOYAL, FEUD_LURES, lureTarget, FEUD_TRUCE, FEUD_ACTS, feudBlock, feudCost, power, type FeudAct } from '../sim';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { t } from './i18n';
import { flag, signed, type WinCtx } from './windows';

const ICON: Record<FeudAct, string> = { calm: 'HeartHandshake', arm: 'Shield', claim: 'Swords' };
export function feudCard(c: WinCtx): string {
  const { s, esc } = c, x = s.feud!, who = { c: c.name(x.foe), date: c.fdate(x.until) }, ratio = power(s, x.foe) / Math.max(1, power(s, s.player));
  const btn = (act: FeudAct) => {
    const no = feudBlock(s, act), n = { ...who, v: c.fmt(feudCost(s, act)), d: act === 'calm' ? FEUD_TRUCE : FEUD_CLAIM, r: signed(act === 'calm' ? FEUD_CALM_REL : FEUD_CLAIM_REL), st: signed(FEUD_CALM_STAB), p: Math.round((FEUD_GUARD.def ?? 0) * 100) };
    return `<button data-cmd="${esc(JSON.stringify({ t: 'feud', act }))}" ${no ? 'disabled' : ''}>${c.icon(ICON[act])}<span>${esc(t('fe_' + act, n))}<small>${esc(t(no ? 'fe_gold' : `fe_${act}_s`, n))}</small></span></button>`;
  };
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml('loom', 'feud:ask', x.foe)}<b>${esc(t('fe', who))}</b><p>${esc(t('fe_t', who))} ${esc(t('fe_w_' + x.why, who))} ${esc(t('fe_str', { ...who, v: (Math.round(ratio * 10) / 10).toLocaleString(c.lang) }))}</p><button class="link" data-a="pick" data-v="${x.foe}">${flag(c, x.foe)}${esc(c.name(x.foe))}</button><div class="aims"><button data-a="film" data-v="${DEAL_FILM.feud}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_feud'))}</small></span></button>${FEUD_ACTS.map(btn).join('')}</div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'feud', act: 'none' }))}">${esc(t('fe_none'))}</button></div>`;
}
export function feudSituation(c: WinCtx): { cls: string; text: string; c: number }[] {
  const x = c.s.feud;
  if (!x || c.s.countries[x.foe].plan?.seen !== undefined) return [];
  // Solange er noch einen Helfer herauskaufen kann, zeigt die Zeile, wen: Bessere Beziehungen verhindern es
  const h = c.s.day < x.since + FEUD_LURES[FEUD_LURES.length - 1] ? lureTarget(c.s) : -1;
  return [{ cls: 'bad', text: t(h < 0 ? 'sit_feud' : 'sit_feud_h', { c: c.name(x.foe), date: c.fdate(x.until), h: h < 0 ? '' : c.name(h), n: FEUD_LOYAL }), c: h < 0 ? x.foe : h }];
}
