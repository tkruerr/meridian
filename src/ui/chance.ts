// Karte zu einer Gelegenheit in der Nachbarschaft: zwei Wege oder nichts tun.

import { AID_REL, ASYLUM_REL, FAMILY_REL, familyMen, GAMES_REL, HAND_REL, CALM_REL, SALE_REL, saleFoe, saleGold, TEAM_REL, ARMS_XP, BRAIN_GAIN, chanceBlock, chanceCost, CLAIM_DAYS, HELP_REL, HOME_REL, LAND_GIFT_REL, LAND_REL, LAND_TRUCE, GUNS_REL, INVITE_MOOD, INVITE_REL, ROAD_BIND, ROAD_REL, SEND_REL, type ChanceId } from '../sim';
import { borderLand } from '../sim/treaty';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { t } from './i18n';
import { flag, signed, type WinCtx } from './windows';

const PIC: Record<ChanceId, string> = { land: 'harvest', weak: 'border', brain: 'laureate', arms: 'deserters', vassal: 'patron', invite: 'invite', asylum: 'exile', flood: 'dam', sale: 'smugglers', games: 'olympics' };
const ICON: Record<ChanceId, [string, string]> = { land: ['Flag', 'HeartHandshake'], weak: ['Swords', 'HeartHandshake'], brain: ['FlaskConical', 'Handshake'], arms: ['Shield', 'Handshake'], vassal: ['Building2', 'Shield'], invite: ['Users', 'Handshake'], asylum: ['Shield', 'Handshake'], flood: ['HeartHandshake', 'Users'], sale: ['Coins', 'HeartHandshake'], games: ['Flag', 'Users'] };
const REL: Record<ChanceId, [number, number]> = { land: [LAND_REL, LAND_GIFT_REL], weak: [0, HELP_REL], brain: [-6, SEND_REL], arms: [0, HOME_REL], vassal: [ROAD_REL, GUNS_REL], invite: [0, INVITE_REL], asylum: [ASYLUM_REL, HAND_REL], flood: [AID_REL, FAMILY_REL], sale: [SALE_REL, CALM_REL], games: [GAMES_REL, TEAM_REL] };
export function chanceCard(c: WinCtx): string {
  const { s, esc } = c, { id, on, until } = s.chance!, who = { c: c.name(on), e: id === 'sale' && saleFoe(s, on) >= 0 ? c.name(saleFoe(s, on)) : '', v: id === 'sale' ? c.fmt(saleGold(s, on)) : id === 'flood' ? c.fmt(familyMen(s)) : '' };
  const n = { ...who, n: id === 'land' ? borderLand(s, s.player, on).length : id === 'weak' ? Math.round(CLAIM_DAYS / 30) : id === 'brain' ? Math.round(BRAIN_GAIN * 100) : id === 'vassal' ? Math.round(ROAD_BIND / 30) : id === 'invite' ? INVITE_MOOD : Math.round(ARMS_XP * 100), y: Math.round(LAND_TRUCE / 365) };
  const btn = (opt: 0 | 1) => {
    const why = chanceBlock(s, opt), cost = chanceCost(s, opt), rel = REL[id][opt];
    const sub = why ? t(why === 'gold' ? 'ch_gold' : 'ch_no_' + why, { v: c.fmt(cost) }) : [t(`ch_${id}_${opt}s`, n), rel ? t('ch_relto', { ...n, v: signed(rel) }) : '', cost ? t('awCost', { v: c.fmt(cost) }) : ''].filter(Boolean).join(', ');
    return `<button data-cmd="${esc(JSON.stringify({ t: 'chance', opt }))}" ${why ? 'disabled' : ''}>${c.icon(ICON[id][opt])}<span>${esc(t(`ch_${id}_${opt}`, n))}<small>${esc(sub)}</small></span></button>`;
  };
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml(PIC[id], 'chance:' + id, on)}<b>${esc(t('ch_' + id))}</b><p>${esc(t(`ch_${id}_t${(until + on) % 4 || ''}`, n))}</p><button class="link" data-a="pick" data-v="${on}">${flag(c, on)}${esc(c.name(on))}</button><div class="aims"><button data-a="film" data-v="${DEAL_FILM.chance}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_chance'))}</small></span></button>${btn(0)}${btn(1)}</div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'chance', opt: -1 }))}">${esc(t('ch_no'))}</button><small class="hint">${esc(t('ch_until', { date: c.fdate(until) }))}</small></div>`;
}
