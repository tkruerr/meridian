// Der eigene Drache: Karten für Ei, Füttern und den großen Tag, dazu die Seite unter Militär mit Aufträgen.

import { DGN_COST, DGN_FLY, DGN_GUARD, DGN_HATCH, DGN_KINDS, DGN_LOVE, DGN_MEALS, DGN_SNACK, dragonBest, dragonBlock, dragonEggGold, dragonFx, dragonGrown, dragonGuard, dragonHere, dragonHungry, dragonHurt, dragonLean, dragonMuseumGold, dragonPrey, dragonRest, dragonShow, dragonSnackGold, type DragonAct, type DragonJob, type DragonKind } from '../sim';
import { drake, DRAKE_COLORS } from '../render/drake';
import { make, topicHtml } from './art';
import { DRAKE_FILM } from './drakeden';
import { t } from './i18n';
import { box, glow, oval } from './slips';
import { fxText, type WinCtx } from './windows';

const FOOD: Record<DragonKind, (c: CanvasRenderingContext2D) => void> = {
  fire: (c) => { c.strokeStyle = '#3f8a56'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(29, 11); c.lineTo(32, 5); c.stroke(); c.fillStyle = '#e0402f'; c.beginPath(); c.moveTo(22, 12); c.quadraticCurveTo(36, 8, 34, 20); c.quadraticCurveTo(30, 34, 6, 35); c.quadraticCurveTo(21, 27, 22, 12); c.fill(); oval(c, 'rgba(255,255,255,.5)', 28, 17, 1.8, 4, 0.3); },
  water: (c) => { c.fillStyle = '#5aaede'; c.beginPath(); c.moveTo(27, 20); c.lineTo(38, 11); c.lineTo(38, 29); c.fill(); oval(c, '#5aaede', 18, 20, 14, 8.4); oval(c, '#d9f3f6', 16, 23, 9, 4); oval(c, '#fff', 10, 17.6, 2.6); oval(c, '#1c2436', 9.6, 17.8, 1.4); },
  stone: (c) => { for (const [x, y, a, b, f] of [[14, 27, 10, 7, '#8b8299'], [28, 28, 8, 6, '#a59db2'], [21, 17, 9, 7, '#b9b1c4']] as const) { oval(c, f, x, y, a, b); oval(c, 'rgba(255,255,255,.35)', x - 3, y - 2.5, 3, 1.6); } },
};
const food = (k: DragonKind): string => `<img class="dgnfood" alt="" src="${make('dgn-f-' + k, 42, 40, 3, FOOD[k])}">`;
const JOB_ICON: Record<DragonJob, string> = { raid: 'Flame', guard: 'Shield', show: 'Star' };
const hearts = (n: number, c: WinCtx): string => `<span class="dgnlove" title="${n}">${Array.from({ length: DGN_LOVE / 2 }, (_, i) => `<i class="${n >= i * 2 + 2 ? 'on' : n === i * 2 + 1 ? 'half' : ''}">${c.icon('Heart')}</i>`).join('')}</span>`;
/** Futterbalken: So weit ist er schon Feuer, Wasser oder Stein */
const bars = (c: WinCtx): string => `<div class="dgnbars">${DGN_KINDS.map((k, i) => `<div>${food(k)}<span>${Array.from({ length: DGN_MEALS }, (_, n) => `<i style="${n < c.s.dragon!.food![i] ? `background:${DRAKE_COLORS[k][0]}` : ''}"></i>`).join('')}</span><small>${c.esc(t('dgn_k_' + k))}</small></div>`).join('')}</div>`;

export function dragonCard(c: WinCtx): string {
  const { s, esc, fmt } = c, d = s.dragon!, gold = s.countries[s.player].treasury;
  const btn = (act: DragonAct, pic: string, title: string, sub: string, off = false) => `<button data-cmd="${esc(JSON.stringify({ t: 'dragon', act }))}" ${off ? 'disabled' : ''}>${pic}<span>${esc(title)}<small>${esc(sub)}</small></span></button>`;
  const wrap = (topic: string, head: string, body: string, btns: string, hint = '') => `<div class="offer dilemma waraim" role="dialog">${topicHtml(topic, `film:${DRAKE_FILM}`)}<b>${esc(head)}</b>${body}<div class="aims"><button data-a="film" data-v="${DRAKE_FILM}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dkn_go_' + d.card))}</small></span></button>${btns}</div>${hint ? `<p class="hint">${esc(hint)}</p>` : ''}</div>`;
  if (d.card === 'egg') { const g = dragonEggGold(s); return wrap('dgn_egg', t('dgn_egg_h'), `<p>${esc(t('dgn_egg_t'))}</p>`, btn('hatch', c.icon('Flame'), t('dgn_hatch'), t(gold < g ? 'dgn_poor' : 'dgn_hatch_s', { v: fmt(g), n: DGN_HATCH }), gold < g) + btn('museum', c.icon('Landmark'), t('dgn_museum'), t('dgn_museum_s', { v: fmt(dragonMuseumGold(s)) })), t('dgn_egg_n')); }
  if (d.card === 'feed') {
    const say = `dgn_w${d.want}${d.n! % 2 ? 'b' : ''}`, first = !d.n;
    return wrap('dgn_feed' + d.want, t(first ? 'dgn_first_h' : 'dgn_feed_h', { n: d.n! + 1, m: DGN_MEALS }), `<p>${esc(first ? t('dgn_first_t') + ' ' + t(say) : t(d.liked ? 'dgn_yum' : 'dgn_meh') + ' ' + t(say))}</p>${hearts(d.love!, c)}${bars(c)}`,
      DGN_KINDS.map((k) => btn(k, food(k), t('dgn_f_' + k), t('dgn_f_' + k + '_s'))).join(''), t('dgn_feed_n'));
  }
  const k = d.kind!;
  return wrap('dgn_' + k, t('dgn_grown_h', { x: t('dgn_n_' + k) }), `<p>${esc(t('dgn_grown_' + k))}</p>${hearts(d.love!, c)}`, btn('ok', c.icon('Heart'), t('dgn_ok'), t('dgn_ok_s', { fx: fxText(dragonFx(s)!) })), t('dgn_grown_n'));
}
export function dragonHtml(c: WinCtx): string {
  const { s, esc, fmt } = c; if (!dragonHere(s)) return '';
  const d = s.dragon!, k = d.kind ?? null;
  const pic = `<img class="dgnpic" alt="" src="${make(`dgn-big-${k ?? 'baby'}`, 240, 130, 2.5, (g) => {
    box(g, k === 'fire' ? '#4a2030' : k === 'water' ? '#1c4a6e' : k === 'stone' ? '#3a3450' : '#2f5a6a', 0, 0, 240, 130, 0); glow(g, k === 'fire' ? 'rgba(255,170,80,.7)' : 'rgba(255,240,190,.45)', 120, 60, 95);
    g.fillStyle = 'rgba(12,20,38,.75)'; g.beginPath(); g.moveTo(0, 130); g.lineTo(0, 100); for (const [x, y] of [[30, 84], [54, 102], [84, 90], [130, 106], [170, 92], [204, 104], [240, 82]]) g.lineTo(x, y); g.lineTo(240, 130); g.fill();
    g.save(); g.translate(112, 118); g.scale(k ? 1.6 : 1.5, k ? 1.6 : 1.5); drake(g, k); g.restore();
  })}">`;
  if (!dragonGrown(s)) return `<div class="dgnbox">${pic}<h3>${esc(t('dgn_baby'))}</h3>${hearts(d.love!, c)}${bars(c)}<p class="hint">${esc(t('dgn_baby_s', { x: t('dgn_n_' + dragonLean(d.food!, d.last)), n: d.n!, m: DGN_MEALS }))}</p></div>`;
  const cmd = (act: DragonAct): string => `data-cmd="${esc(JSON.stringify({ t: 'dragon', act }))}"`, prey = dragonPrey(s), hurt = dragonHurt(s), show = dragonShow(s), g = dragonSnackGold(s), poor = s.countries[s.player].treasury < g;
  const what: Record<DragonJob, string> = { raid: prey ? t('dgn_raid_s', { c: c.name(prey.owner), n: Math.round(hurt.men * 100), m: Math.round(hurt.morale * 100) }) : t('dgn_raid_no'), guard: t('dgn_guard_s', { n: Math.round(dragonGuard(s) * 100), d: DGN_GUARD }), show: t('dgn_show_s', { n: show.stab, v: fmt(show.gold) }) };
  const jobs = (['raid', 'guard', 'show'] as const).map((a) => { const b = dragonBlock(s, a); return `<button class="${dragonBest(d.kind!) === a ? 'best' : ''}" ${cmd(a)} ${b ? 'disabled' : ''}>${c.icon(JOB_ICON[a])}<span><b>${esc(t('dgn_' + a))}</b><small>${esc(what[a])}</small><small>${esc(b === 'love' ? t('dgn_b_love') : t('dgn_price', { n: DGN_COST[a] / 2 }))}${dragonBest(d.kind!) === a ? ' · ' + esc(t('dgn_best')) : ''}</small></span></button>`; }).join('');
  const now = d.job ? t('dgn_now_' + d.job.act, { n: Math.max(1, d.job.until - s.day) }) : (d.rest ?? 0) > s.day ? t('dgn_rest', { n: d.rest! - s.day }) : t('dgn_ready');
  return `<div class="dgnbox">${pic}<h3>${esc(t('dgn_n_' + d.kind))}</h3><p><b>${esc(now)}</b> ${esc(t('dgn_fx', { fx: fxText(dragonFx(s)!) }))}</p>`
    + `<div class="dgnfeed">${hearts(d.love!, c)}<button ${cmd('snack')} ${poor || !dragonHungry(s) ? 'disabled' : ''}>${c.icon('CookingPot')}<span>${esc(t('dgn_snack'))}<small>${esc(d.love! >= DGN_LOVE ? t('dgn_full') : (d.snack ?? 0) > s.day ? t('dgn_later', { n: d.snack! - s.day }) : t('dgn_snack_s', { n: DGN_SNACK / 2, v: fmt(g) }))}</small></span></button></div>`
    + `<div class="dgnjobs">${jobs}</div><p class="hint">${esc(t('dgn_note', { n: dragonRest(s), f: DGN_FLY }))}${d.fights ? ' ' + esc(t('jst_tally', { n: d.wins ?? 0, m: d.fights })) : ''}${d.hits ? ' ' + esc(t('dgn_hits', { n: fmt(d.hits) })) : ''}</p></div>`;
}
