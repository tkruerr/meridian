// Kriegsziel: Auswahlkarte zu Kriegsbeginn, Stand im Panel des Gegners und Zeile in der Lage.

import { AIM_CREDIT, AIM_DAYS, AIM_FX, aimNeed, aimOf, aimOpen, aimOptions, aimProgress, enemiesOf, type Fx, type WarAim, type WarAimId } from '../sim';
import { artHtml, topicHtml } from './art';
import { flagHtml } from './flags';
import { DEAL_FILM } from './dealart';
import { t } from './i18n';
import { bar, fxText, type WinCtx } from './windows';

const ICON: Record<WarAimId, string> = { land: 'Flag', capital: 'Crown', army: 'Swords', hold: 'Shield' };
const ART: Record<WarAimId, string> = { land: 'warplan', capital: 'crown', army: 'boom', hold: 'fort' };
const what = (c: WinCtx, foe: number, id: WarAimId, need: number) => t('wa_' + id, { c: c.name(foe), n: c.fmt(need) });
/** Wer sich wehrt, sieht zuerst das Ziel, das dazu passt. */
const order = (l: WarAimId[]): WarAimId[] => (l.includes('hold') ? ['hold', ...l.filter((x) => x !== 'hold')] : l);
const choices = (c: WinCtx, foe: number): string => order(aimOptions(c.s, foe)).map((id) =>
  `<button data-cmd="${c.esc(JSON.stringify({ t: 'warAim', foe, id }))}">${artHtml(ART[id])}<span>${c.esc(what(c, foe, id, aimNeed(c.s, foe, id)))}<small>${c.esc(`${id === 'hold' ? '' : t('waBy', { date: c.fdate(c.s.day + AIM_DAYS[id]) }) + ', '}${fxText(AIM_FX[id] as Fx)}, ${t('waPoints', { n: AIM_CREDIT[id] })}`)}</small></span></button>`).join('');
const none = (c: WinCtx, foe: number, again: boolean) => `<button class="link" data-cmd="${c.esc(JSON.stringify({ t: 'warAim', foe, id: 'none' }))}">${c.esc(t(again ? 'waEnough' : 'waNone'))}</button>`;

export function warAimCard(c: WinCtx, foe: number): string {
  const old = aimOf(c.s, foe), more = !old && enemiesOf(c.s, c.s.player).some((x) => x !== foe && aimOpen(c.s, x) && !aimOf(c.s, x));
  return `<div class="offer envoy waraim pics" role="dialog">${topicHtml('of_ultimatum', 'warAim:ask', foe)}<b class="from">${flagHtml(c.s.countries[foe], 'huge')}${c.esc(t('waHead', { c: c.name(foe) }))}</b><p><strong>${c.esc(t(old ? 'waMore' : 'waTitle'))}</strong> ${c.esc(t(old ? 'waMoreText' : 'waText', { n: old?.credit ?? 0 }))}</p><div class="aims"><button data-a="film" data-v="${DEAL_FILM.warAim}">${c.icon('Play')}<span>${c.esc(t('spr_go'))}<small>${c.esc(t('dls_go_warAim'))}</small></span></button>${choices(c, foe)}</div>${more ? `<p class="hint">${c.esc(t('waOthers'))}</p>` : ''}${none(c, foe, !!old)}</div>`;
}
const status = (c: WinCtx, x: WarAim): string => {
  const g = aimProgress(c.s, x);
  return x.id === 'capital' ? '' : x.id === 'army' ? t('waLeft', { n: c.fmt(g.have) }) : `${c.fmt(g.have)} / ${c.fmt(g.need)}`;
};
/** Im Panel des Gegners: Auswahl, laufendes Ziel oder das Guthaben aus erreichten Zielen. */
export function warAimPanel(c: WinCtx, foe: number): string {
  const { s, esc } = c, x = aimOf(s, foe);
  if (x?.state === 'run' && x.id) {
    const g = aimProgress(s, x), v = x.id === 'army' ? g.need / Math.max(1, g.have) : g.have / g.need;
    return `<div class="waraim now"><b>${c.icon(ICON[x.id])}${esc(what(c, foe, x.id, x.need ?? 1))}</b>${x.id === 'capital' ? '' : bar(v)}<small>${esc([status(c, x), t('waBy', { date: c.fdate(x.until!) }), fxText(AIM_FX[x.id] as Fx)].filter(Boolean).join(', '))}</small></div>`;
  }
  const open = aimOpen(s, foe);
  const credit = x?.credit ? `<p class="hint good">${esc(t('waCredit', { n: x.credit }))}</p>` : '';
  return open ? `${credit}<div class="waraim pics"><h3>${esc(t('waHead', { c: c.name(foe) }))}</h3><p class="hint">${esc(t(x ? 'waMoreText' : 'waText', { n: x?.credit ?? 0 }))}</p><div class="aims">${choices(c, foe)}</div></div>` : credit;
}
export function warAimSituation(c: WinCtx): { cls: string; text: string; c: number }[] {
  const { s } = c;
  return (s.waraims ?? []).filter((x) => x.state === 'run' && x.id).map((x) => ({ cls: x.until! - s.day < 60 && x.id !== 'hold' ? 'bad' : '', text: t('sit_waraim', { w: what(c, x.foe, x.id!, x.need ?? 1), s: status(c, x) ? ` (${status(c, x)})` : '', date: c.fdate(x.until!) }), c: x.foe }));
}
