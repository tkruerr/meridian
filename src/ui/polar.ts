// Expedition zum Südpol: Karte mit beiden Spuren über das Eis und Abschnitt im Forschungsfenster.

import { BRIDGE_ODDS, DEPOT_ODDS, PACE, POLAR_ANGER, POLAR_BIG, POLAR_CARDS, POLAR_FX, POLAR_HALF, POLAR_LEG, POLAR_NEWS, POLAR_PICKS, POLAR_SAVED, POLAR_SMALL, POLAR_STAB, POLAR_WORLD, polarBlock, polarFx, polarOpen, polarPay, type PolarAct, type PolarCard } from '../sim';
import { topicHtml } from './art';
import { t } from './i18n';
import { flag, fxText, signed, type WinCtx } from './windows';

const ICON: Record<string, string> = { big: 'Truck', small: 'Tent', steady: 'Shield', fast: 'FastForward', station: 'FlaskConical', mine: 'Factory', treaty: 'Handshake' };
const CARD_ICON: Record<PolarCard, [string, string]> = { storm: ['Tent', 'Swords'], gap: ['Split', 'Crosshair'], camp: ['Handshake', 'FastForward'], depot: ['Eye', 'Truck'], sick: ['Tent', 'FastForward'], radio: ['Megaphone', 'Users'] };
const btn = (c: WinCtx, act: PolarAct, icon: string, text: string, sub: string): string => `<button data-cmd="${c.esc(JSON.stringify({ t: 'polar', act }))}" ${polarBlock(c.s, act) === 'gold' ? 'disabled' : ''}>${c.icon(icon)}<span>${c.esc(text)}<small>${c.esc(sub)}</small></span></button>`;
const pct = (v: number): number => Math.round(v);
/** Zwei Spuren zum Pol, darunter Vorräte und Kräfte. */
function track(c: WinCtx): string {
  const { s, esc } = c, x = s.polar!;
  const lane = (id: number, v: number, who: string) => `<div class="lane ${who}" role="img" aria-label="${esc(t('pl_lane', { c: c.name(id), v: pct(v) }))}"><i style="width:${v}%"></i><span style="left:${v}%">${flag(c, id)}</span></div>`;
  const meter = (k: 'food' | 'team', v: number, max: number) => `<div class="mood ${v < 25 ? 'low' : ''}"><span>${esc(t('pl_' + k))}</span><i><u style="width:${Math.min(100, (v / max) * 100)}%"></u></i><b>${pct(v)}</b></div>`;
  return `<div class="polar">${lane(s.player, x.at, 'me')}${lane(x.foe, x.foeAt, 'foe')}<small>${esc(t('pl_pole'))}</small></div>${x.phase === 'way' ? `<div class="polarm">${meter('food', x.food, POLAR_BIG.food)}${meter('team', x.team, 100)}</div>` : ''}`;
}
function gain(id: PolarCard, i: 0 | 1): string {
  const g = POLAR_CARDS[id].opt[i], out = (['at', 'food', 'team'] as const).filter((k) => g[k]).map((k) => t('pl_g_' + k, { v: signed(g[k]!) }));
  const extra = id === 'camp' && !i ? t('pl_x_camp', { v: signed(POLAR_SAVED) }) : id === 'radio' && !i ? t('pl_x_radio', { d: POLAR_NEWS }) : POLAR_CARDS[id].odds && i ? t('pl_x_risk', { v: pct((id === 'gap' ? 1 - BRIDGE_ODDS : 1 - DEPOT_ODDS) * 100) }) : '';
  return [...out, ...(extra ? [extra] : [])].join(' · ');
}
const paces = (c: WinCtx): string => (['steady', 'fast'] as const).map((a) => `<button data-cmd="${c.esc(JSON.stringify({ t: 'polar', act: a }))}" aria-pressed="${c.s.polar!.pace === a}">${c.icon(ICON[a])}<span>${c.esc(t('pl_' + a))}<small>${c.esc((['at', 'food', 'team'] as const).filter((k) => PACE[a][k]).map((k) => t('pl_g_' + k, { v: signed(PACE[a][k]) })).join(' · '))}</small></span></button>`).join('');
export function polarCard(c: WinCtx): string {
  const { s, esc } = c, x = s.polar!, foe = { foe: c.name(x.foe) };
  let title = '', text = '', btns = '', foot = '', art = 'polar';
  if (x.phase === 'offer') {
    title = t('pl_offer'); text = t('pl_offer_t', foe);
    btns = (['big', 'small'] as const).map((a) => btn(c, a, ICON[a], t('pl_' + a), t(polarBlock(s, a) ? 'pl_no_gold' : 'pl_' + a + '_s', { v: c.fmt(polarPay(s, a === 'big')), f: (a === 'big' ? POLAR_BIG : POLAR_SMALL).food }))).join('');
    foot = `<button class="link" data-cmd="${esc(JSON.stringify({ t: 'polar', act: 'no' }))}">${esc(t('pl_no'))}</button>`;
  } else if (x.phase === 'pole') {
    title = t(x.first ? 'pl_first' : 'pl_second'); text = t(x.first ? 'pl_first_t' : 'pl_second_t', { ...foe, v: signed(POLAR_STAB) }); art = 'polarFlag';
    btns = POLAR_PICKS.map((a) => { const fx = Object.fromEntries(Object.entries(POLAR_FX[a]).map(([k, v]) => [k, v! * (x.first ? 1 : POLAR_HALF)])); return btn(c, a, ICON[a], t('pl_p_' + a), `${fxText(fx)}${a === 'mine' ? ' · ' + t('pl_x_mine', { v: signed(POLAR_ANGER) }) : a === 'treaty' ? ' · ' + t('pl_x_treaty', { v: signed(x.first ? POLAR_WORLD : POLAR_WORLD / 2) }) : ''}`); }).join('');
  } else {
    const id = x.card!;
    title = t('pl_c_' + id); text = t(`pl_c_${id}_t`, foe);
    btns = ([0, 1] as const).map((i) => btn(c, i, CARD_ICON[id][i], t(`pl_c_${id}_${i}`), gain(id, i))).join('');
  }
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml(art)}<b>${esc(title)}</b><p>${esc(text)}</p>${x.phase === 'offer' ? '' : track(c)}<div class="aims">${btns}</div>${foot}</div>`;
}
export const polarCardOpen = (c: WinCtx): boolean => polarOpen(c.s);
export function polarHtml(c: WinCtx): string {
  const { s, esc } = c, x = s.polar;
  if (!x || x.phase === 'offer') return '';
  const now = x.phase === 'way' ? t('pl_way', { d: POLAR_LEG }) : x.pick ? `${t('pl_p_' + x.pick)}: ${fxText(polarFx(s))}` : '';
  return `<section class="cold waraim">${topicHtml(x.phase === 'way' ? 'polar' : 'polarFlag')}<h3>${esc(t('pl'))}</h3>${track(c)}<p class="hint">${esc(now)}</p>${x.phase === 'way' ? `<div class="aims">${paces(c)}</div>` : ''}</section>`;
}
export function polarSituation(c: WinCtx): { cls: string; text: string; w: 'research' }[] {
  const x = c.s.polar;
  return x?.phase === 'way' ? [{ cls: Math.min(x.food, x.team) < 25 ? 'bad' : '', text: t('sit_pl', { v: pct(x.at), foe: c.name(x.foe), w: pct(x.foeAt), f: pct(x.food), m: pct(x.team) }), w: 'research' }] : [];
}
