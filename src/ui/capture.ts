// Karte nach dem Einmarsch in eine große Stadt: Stadtansicht und die Wahl, wie die Truppen auftreten.

import { ARMS_SHARE, armsFor, harborCell, mercyCost, PLUNDER_REL, PLUNDER_THREAT, plunderGold, type CaptureId } from '../sim';
import { cityView } from './cityview';
import { snowy } from './season';
import { DEAL_FILM } from './dealart';
import { t } from './i18n';
import { signed, type WinCtx } from './windows';

const ICON: Record<CaptureId, string> = { plunder: 'Coins', mercy: 'Heart', arms: 'Swords' };
export function captureCard(c: WinCtx): string {
  const { s, esc, fmt } = c, x = s.capture!, city = s.cities![x.city], name = city[c.lang], n = armsFor(s).length;
  const btn = (id: CaptureId, sub: string, off = false) => `<button data-cmd="${esc(JSON.stringify({ t: 'capture', id }))}" ${off ? 'disabled' : ''}>${c.icon(ICON[id])}<span>${esc(t('cp_' + id))}<small>${esc(sub)}</small></span></button>`;
  const aims = btn('plunder', `${t('awGain', { v: fmt(plunderGold(s)) })} · ${signed(PLUNDER_THREAT)} ${t('awThreat')} · ${signed(-PLUNDER_REL)} ${t('awRel')} · ${t('cpDamage')}`)
    + btn('mercy', `${t('cpMercySub', { c: c.name(x.foe) })} · ${t('awCost', { v: fmt(mercyCost(s)) })}`, s.countries[s.player].treasury < mercyCost(s))
    + btn('arms', n ? t('cpArmsSub', { n, v: Math.round(ARMS_SHARE * 100) }) : t('cpArmsNone'), !n);
  return `<div class="offer dilemma waraim capture" role="dialog">${cityView(city, harborCell(s, x.city) >= 0, esc(name), { snow: snowy(s, city.cell), fire: true }).replace('cityview', 'topic')}<b>${esc(t('cpTitle', { city: name }))}</b><p>${esc(t(x.capital ? 'cpCapital' : 'cpText', { c: c.name(x.foe) }))}</p><div class="aims"><button data-a="film" data-v="${DEAL_FILM.capture}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_capture'))}</small></span></button>${aims}</div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'capture', id: 'none' }))}">${esc(t('cpNone'))}</button></div>`;
}
