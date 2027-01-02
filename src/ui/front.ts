// Oberfläche der Fronttaktik: Haltung, Stellung, Nachschub und Operationen im Armee- und Länderpanel.
// Nur HTML aus dem Spielstand; Knöpfe tragen ihren Befehl als data-cmd (siehe main.ts).

import { byTrain, fullSteam, LINER_SPEED, TRAIN_FAST, TRAIN_SPEED, CP_MAX, OPS, OP_IDS, POCKET_DAYS, STANCE_IDS, atWar, cpOf, cpRate, digCover, enemiesOf, escort, isFleet, opArmies, opBlock, type Army, type Command, type FleetJob, type GameState, type OpId } from '../sim';
import { artHtml } from './art';
import { t } from './i18n';
import { touchUI } from './touchwords';
import type { WinCtx } from './windows';

const OP_ART: Record<OpId, string> = { blitz: 'tank', barrage: 'art', laststand: 'fort', regroup: 'camp', airlift: 'air', partisans: 'trek', feint: 'spy', ambush: 'bush' };
const STANCE_ICON: Record<string, string> = { '': 'Scale', assault: 'Swords', hold: 'Shield', mobile: 'FastForward' };
const btn = (c: WinCtx, label: string, cmd: Command, why: string, tip: string, pressed?: boolean) =>
  `<button data-cmd="${c.esc(JSON.stringify(cmd))}" ${why ? 'disabled' : ''} ${pressed === undefined ? '' : `aria-pressed="${pressed}"`} title="${c.esc([why, tip].filter(Boolean).join(' · '))}">${label}</button>`;
const pct = (v: number) => Math.round(v * 100);

function opButton(c: WinCtx, op: OpId, ids: number[], target = -1): string {
  const why = opBlock(c.s, c.s.player, op, ids, target);
  if (why === 'tech') return ''; // erst zeigen, wenn es sie gibt
  const n = opArmies(c.s, c.s.player, op, ids, target).length;
  return btn(c, `${artHtml(OP_ART[op])}<b>${c.esc(t('o_' + op))}</b><small>${c.icon('Star')}${OPS[op].cost}</small>`, { t: 'op', op, ids, target }, why ? t(why === 'none' ? 'on_' + op : 'ob_' + why, { n: OPS[op].cost }) : '', t('od_' + op) + (n ? ' · ' + t('oCount', { n }) : ''));
}
const cpLine = (c: WinCtx) => {
  const n = Math.floor(cpOf(c.s, c.s.player)), v = cpRate(c.s, c.s.player).toFixed(1).replace('.', c.lang === 'de' ? ',' : '.');
  return `<div class="cp" title="${c.esc(t('cpHint'))}"><span>${c.icon('Star')} ${c.esc(t('cp', { n, max: CP_MAX, v }))}</span><i><u style="width:${Math.min(100, (n / CP_MAX) * 100)}%"></u></i>${touchUI() ? `<small>${c.esc(t('holdHint'))}</small>` : ''}</div>`;
};

/** Haltung, Zustand und Operationen der gewählten Armeen. */
export function frontPanel(c: WinCtx, list: Army[]): string {
  const { s, esc } = c;
  const land = list.filter((a) => a.owner === s.player && !isFleet(a));
  if (!s.cities) return '';
  const sea = list.filter((a) => a.owner === s.player && isFleet(a));
  if (!land.length) return sea.length ? seaPanel(c, sea) : '';
  const ids = land.map((a) => a.id);
  const cur = (['', ...STANCE_IDS] as const).find((x) => land.every((a) => (a.ownStance ? 'own' : a.stance ?? '') === x)), own = land.length > 0 && land.every((a) => a.ownStance && a.stance === land[0].stance) ? land[0].stance : undefined;
  const stance = `<h3>${esc(t('stance'))}</h3><div class="row acts four">${(['', ...STANCE_IDS] as const).map((x) => btn(c, `${c.icon(STANCE_ICON[x])}<span>${esc(t('s_' + (x || 'normal')))}</span>`, { t: 'stance', ids, stance: x }, '', t('sd_' + (x || 'normal')), cur === x)).join('')}</div>${own ? `<p class="hint">${esc(t('ownst', { v: t('s_' + own) }))}</p>` : cur === undefined ? '' : `<p class="hint">${esc(t('sd_' + (cur || 'normal')))}</p>`}`;
  const state = land.length === 1 ? armyState(c, land[0], false) : land.filter((a) => a.cut).length ? [`<span class="bad">${esc(t('cutMany', { n: land.filter((a) => a.cut).length }))}</span>`] : [];
  const ops = enemiesOf(s, s.player).length ? cpLine(c) + `<div class="raise ops">${OP_IDS.filter((o) => !OPS[o].target).map((o) => opButton(c, o, ids)).join('')}</div>` : '';
  return `${sea.length ? seaPanel(c, sea) : ''}${stance}${state.length ? `<div class="armynow">${state.map((x) => `<span>${x}</span>`).join('')}</div>` : ''}${land.some((a) => a.cut && !a.retreating) ? `<button class="wide" data-a="breakOut" title="${esc(t('brk_out_t'))}">${c.icon('Flag')}${esc(t('brk_out'))}</button>` : ''}${ops}`;
}

/** Auftrag der gewählten Flotten und was sie gerade bewirken. */
function seaPanel(c: WinCtx, sea: Army[]): string {
  const { s, esc } = c, k = s.countries[s.player], ids = sea.map((a) => a.id);
  const now: string[] = [];
  if (k.prey) now.push(`<span class="good">${esc(t('fj_prey', { v: c.fmt(k.prey) }))}</span>`);
  if (k.blockade) now.push(`<span class="bad">${esc(t('fj_hurt', { n: pct(k.blockade) }))}</span>`);
  const cover = escort(s, s.player);
  if (cover > 0.005) now.push(esc(t('fj_cover', { n: pct(cover) })));
  const all = (x: '' | FleetJob) => sea.every((a) => (a.job ?? '') === x);
  const cur = (['', 'raid', 'guard'] as const).find(all);
  return `<h3>${esc(t('fj'))}</h3><div class="row seg">${(['', 'raid', 'guard'] as const).map((x) => btn(c, esc(t('fj_' + (x || 'block'))), { t: 'fleetJob', ids, job: x }, '', t('fjd_' + (x || 'block')), all(x))).join('')}</div>${cur !== undefined ? `<p class="hint">${esc(t('fjd_' + (cur || 'block')))}</p>` : ''}${now.length ? `<p class="hint">${now.join(' · ')}</p>` : ''}`;
}

/** Stellung, Nachschub und laufende Operation einer Armee als kurze Textteile. stance: false, wo die Haltung schon daneben steht. */
export function armyState(c: WinCtx, a: Army, stance = true): string[] {
  const { s, esc } = c, out: string[] = [];
  if (!s.cities || isFleet(a)) return out;
  if (byTrain(s, a)) out.push(`<span class="good">${esc(t('byTrain', { n: c.fmt(s.countries[a.owner].techs?.includes('rail') ? TRAIN_FAST : TRAIN_SPEED) }))}</span>`);
  if (fullSteam(s, a)) out.push(`<span class="good">${esc(t('fullSteam', { n: c.fmt(LINER_SPEED) }))}</span>`);
  if (stance && a.stance) out.push(esc(t('s_' + a.stance)));
  if (digCover(a) >= 0.02) out.push(esc(t('dug', { n: pct(digCover(a)) })));
  if (a.cut) out.push(`<span class="${a.owner === s.player ? 'bad' : 'good'}">${esc(t('cut', { n: a.cut, max: POCKET_DAYS, sup: pct(a.sup ?? 1) }))}</span>`);
  else if (a.thin) out.push(`<span class="${a.owner === s.player ? 'bad' : 'good'}">${esc(t('supThin', { n: pct(a.sup ?? 1) }))}</span>`);
  else if (a.sup !== undefined) out.push(esc(t('sup', { n: pct(a.sup) })));
  if (a.op) out.push(`${esc(t('o_' + a.op.id))} ${esc(t('until', { date: c.fdate(a.op.until) }))}`);
  return out;
}

/** Operationen gegen ein ganzes Land, im Panel des Kriegsgegners. */
export function frontAgainst(c: WinCtx, target: number): string {
  const { s } = c, p = s.player;
  if (!s.cities || p < 0 || !atWar(s, p, target)) return '';
  return `<div class="raise ops">${OP_IDS.filter((o) => OPS[o].target).map((o) => opButton(c, o, [], target)).join('')}</div>${cpLine(c)}`;
}

/** Hinweise für die „Lage“: eigene und feindliche Kessel. a: Armee, zu der der Klick springt. */
export function frontSituation(s: GameState): { cls: string; text: string; a?: number }[] {
  const p = s.player, out: { cls: string; text: string; a?: number }[] = [];
  if (!s.cities || p < 0) return out;
  const mine = s.armies.filter((a) => a.owner === p && a.cut), foe = s.armies.filter((a) => a.cut && atWar(s, p, a.owner));
  if (mine.length) out.push({ cls: 'bad', text: t(mine.length === 1 ? 'sit_cut1' : 'sit_cut', { n: mine.length }), a: mine[0].id });
  if (foe.length) out.push({ cls: 'good', text: t(foe.length === 1 ? 'sit_foeCut1' : 'sit_foeCut', { n: foe.length }), a: foe[0].id });
  return out;
}
