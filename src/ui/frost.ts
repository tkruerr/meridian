// Karte vor dem Winterkrieg: Wie kommt das Heer durch den Schnee?

import { CAMP_COVER, CAMP_HIT, FROST_DAYS, FROST_HIT, FROST_MEN, FROST_SPEED, frostBlock, frostOn, gearCost, hardy, RUSH_FROST, RUSH_HIT, RUSH_SPEED, type FrostPick } from '../sim';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { t } from './i18n';
import type { WinCtx } from './windows';

const ICON: Record<string, string> = { gear: 'Shield', camp: 'Tent', rush: 'Swords' };
const pc = (v: number): number => Math.round(Math.abs(1 - v) * 100);
export function frostCard(c: WinCtx): string {
  const { s, esc } = c, f = s.frost!, on = frostOn(s);
  const n = { d: on ? f.start + FROST_DAYS - s.day : f.start - s.day, v: c.fmt(gearCost(s)), sp: pc(FROST_SPEED), hit: pc(FROST_HIT), men: Math.round(FROST_MEN * 30000), ch: pc(CAMP_HIT), cc: pc(CAMP_COVER), rh: pc(RUSH_HIT), rs: pc(RUSH_SPEED), rf: pc(RUSH_FROST) };
  const btn = (id: FrostPick) => {
    const why = frostBlock(s, id);
    return why === 'late' ? '' : `<button data-cmd="${esc(JSON.stringify({ t: 'frost', id }))}" ${why ? 'disabled' : ''}>${c.icon(ICON[id])}<span>${esc(t('fr_' + id))}<small>${esc(t(why ? 'fr_no_gold' : `fr_${id}_s`, n))}</small></span></button>`;
  };
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml('frost', 'frost:ask')}<b>${esc(t(on ? 'fr_now' : 'fr', n))}</b><p>${esc(t('fr_t', n))}${hardy(s, s.player) ? ' ' + esc(t('fr_hardy')) : ''}</p><div class="aims"><button data-a="film" data-v="${DEAL_FILM.frost}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_frost'))}</small></span></button>${btn('gear')}${btn('camp')}${btn('rush')}</div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'frost', id: 'none' }))}">${esc(t('fr_none'))}</button></div>`;
}
export function frostSituation(c: WinCtx): { cls: string; text: string; w: 'military' }[] {
  const { s } = c, f = s.frost;
  if (!f?.pick) return [];
  return [{ cls: f.own > f.foe && frostOn(s) ? 'bad' : '', text: frostOn(s) ? t('sit_fr', { d: f.start + FROST_DAYS - s.day, own: c.fmt(f.own), foe: c.fmt(f.foe) }) : t('sit_fr0', { d: f.start - s.day, id: t('fr_' + f.pick) }), w: 'military' }];
}
