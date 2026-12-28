// Große Handelsroute: Abschnitt im Handelsfenster, Karte für die Forderung eines Landes und Zeile in der Lage.

import { detour, giftPay, nextBlock, planBlock, roadAsk, roadCounsel, roadGold, roadOpen, roadPath, roadPay, roadShare, roadWilling, sectionState, relation, ROUTE_CLOSED, ROUTE_DAYS, ROUTE_GOAL, ROUTE_MAX, ROUTE_MIN, ROUTE_REFUSE, ROUTE_SHARE, ROUTE_YIELD, type Command, type RoadMove } from '../sim';
import { topicHtml } from './art';
import { DEAL_FILM } from './dealart';
import { lang, t } from './i18n';
import { fitting, targetRow } from './targets';
import { flag, signed, type WinCtx } from './windows';

const ICON: Record<string, string> = { build: 'Truck', detour: 'Split', share: 'Scale', gift: 'Coins', refuse: 'Hand' };
const move = (c: WinCtx, act: RoadMove, text: string, sub: string, off = false): string =>
  `<button data-cmd="${c.esc(JSON.stringify({ t: 'road', act }))}" ${off ? 'disabled' : ''}>${c.icon(ICON[act])}<span>${c.esc(text)}<small>${c.esc(sub)}</small></span></button>`;
const link = (c: WinCtx, x: number): string => `<button class="link" data-a="pick" data-v="${x}">${c.esc(c.name(x))}</button>`;
const pct = (v: number): string => (Math.round(v * 1000) / 10).toLocaleString(lang());

/** Streckenbild: Nachtlandschaft mit Gleis, Bahnhöfe mit Flaggen, der Zug steht am letzten offenen Bahnhof. */
function trackHtml(c: WinCtx, path: readonly number[], built: number, open: number): string {
  const { s } = c, stops = [s.player, ...path], n = stops.length - 1, X = (i: number) => 40 + (i / n) * 560, Y = (x: number) => 84 + Math.sin(x / 62) * 9;
  const line = (a: number, b: number) => { let d = ''; for (let x = X(a); x <= X(b) + 0.1; x += (X(b) - X(a)) / 24) d += `${d ? 'L' : 'M'}${x.toFixed(1)} ${Y(x).toFixed(1)}`; return d; };
  const rails = path.map((_, i) => { const cls = i < open ? 'open' : i < built ? 'cut' : 'plan', d = line(i, i + 1); return `<path class="bed" d="${d}"/><path class="${cls}" d="${d}"/>`; }).join('');
  const hill = (y: number, a: number, f: number) => { let d = 'M0 130'; for (let x = 0; x <= 640; x += 16) d += `L${x} ${(y - a * (Math.sin(x / f) * 0.6 + Math.sin(x / (f * 0.43) + 2) * 0.4)).toFixed(1)}`; return d + 'L640 130Z'; };
  const tx = X(open), train = built ? `<g transform="translate(${(open ? tx - 16 : tx + 14).toFixed(1)} ${(Y(tx) - 4).toFixed(1)})" class="train"><path d="M-52 0v-11h15V0zM-35 0v-11h15V0zM-18 0v-11h20q9 1 12 7l1 4z"/><path class="glass" d="M1-9.5h2.4q4.6.6 6.8 4H1z"/><path class="lamp" d="M14-3l34-7v16z"/></g>` : '';
  const seats = stops.map((x, i) => `<i style="left:${(X(i) / 6.4).toFixed(2)}%;top:${((Y(X(i)) / 130) * 100).toFixed(1)}%" class="${i === 0 || i <= open ? 'on' : i <= built ? 'cut' : ''}" title="${c.esc(c.name(x))}">${flag(c, x)}</i>`).join('');
  return `<div class="track"><svg viewBox="0 0 640 130" preserveAspectRatio="none" aria-hidden="true"><circle cx="500" cy="40" r="34" class="orb"/><path d="M500 0V96" class="mer"/><path class="far" d="${hill(62, 16, 74)}"/><path class="mid" d="${hill(84, 11, 51)}"/><path class="near" d="${hill(104, 6, 90)}"/>${rails}${train}</svg>${seats}</div>`;
}
export function roadHtml(c: WinCtx): string {
  const { s, esc } = c, r = s.road, p = s.player;
  if (!s.cities || p < 0) return '';
  if (!r) {
    const to = c.sel, why = to >= 0 && to !== p ? planBlock(s, to) : 'none', path = why === '' ? roadPath(s, p, to)! : [];
    const n = { c: to >= 0 ? c.name(to) : '', n: path.length, min: ROUTE_MIN, max: ROUTE_MAX, v: pct(path.length * ROUTE_YIELD + ROUTE_GOAL), g: c.fmt(roadPay(s)), d: ROUTE_DAYS };
    const rows = path.map((x, i) => `<li>${flag(c, x)}<span class="grow"><b>${i + 1}.</b> ${link(c, x)}</span><b class="${roadWilling(s, x) ? 'good' : 'bad'}">${esc(signed(Math.round(relation(s, p, x))))}</b></li>`).join('');
    const plan = why === '' ? `${trackHtml(c, path, 0, 0)}<p>${esc(t('rd_way', n))}</p><ul class="rows">${rows}</ul><div class="aims"><button data-cmd="${esc(JSON.stringify({ t: 'road', act: 'plan', to }))}">${c.icon('Flag')}<span>${esc(t('rd_plan', n))}<small>${esc(t('rd_plan_s', n))}</small></span></button></div>` : `<p class="hint">${esc(t(why === 'none' ? 'rd_pick' : 'rd_no_' + why, n))}</p>`;
    // Ohne Auswahl gleich ein Vorschlag mit einem Klick
    const tip = why === '' ? null : roadCounsel(s), m = tip ? { ...n, c: c.name(tip.to), n: tip.n, v: pct(tip.share) } : n;
    const best = tip ? `<p>${esc(t('rd_best'))}</p><div class="aims"><button data-cmd="${esc(JSON.stringify({ t: 'road', act: 'plan', to: tip.to }))}">${c.icon('Flag')}<span>${esc(t('rd_plan', m))}<small>${esc(t('rd_plan_s', m))}</small></span></button></div>` : '';
    return `<section class="cold waraim">${topicHtml('road')}<h3>${esc(t('rd'))}</h3><p class="hint">${esc(t('rd_t', { ...n, y: pct(ROUTE_YIELD), z: pct(ROUTE_GOAL) }))}</p>${best}${targetRow(c, fitting(c, false, (x) => planBlock(s, x) === ''))}${plan}</section>`;
  }
  const open = roadOpen(s), to = r.path[r.path.length - 1], why = nextBlock(s), next = r.path[r.built], alt = detour(s);
  const rows = r.path.map((x, i) => {
    const st = sectionState(s, i), cls = st === 'open' ? (i < open ? 'good' : '') : st === 'plan' ? '' : 'bad';
    const text = r.doing && i === r.built ? t('rd_wait', { date: c.fdate(r.doing) }) : st === 'open' ? t(i < open ? (r.share.includes(x) ? 'rd_s_less' : 'rd_s_open') : 'rd_s_cut') : t('rd_s_' + st);
    return `<li>${flag(c, x)}<span class="grow"><b>${i + 1}.</b> ${link(c, x)}<small>${esc(text)}</small></span><b class="${cls}">${esc(signed(Math.round(relation(s, p, x))))}</b></li>`;
  }).join('');
  const n = { c: next === undefined ? '' : c.name(next), g: c.fmt(roadPay(s)), d: ROUTE_DAYS, v: pct(roadShare(s, Math.min(r.path.length, r.built + 1)) - roadShare(s, r.built)) };
  const build = why === '' || why === 'gold' || why === 'unwilling' ? move(c, 'build', t('rd_build', n), why ? t('rd_n_' + why, n) : t('rd_build_s', n), !!why) : '';
  const round = alt ? move(c, 'detour', t('rd_detour'), t('rd_detour_s', { list: alt.slice(open).map((x) => c.name(x)).join(', ') })) : '';
  return `<section class="cold waraim">${topicHtml('road')}<h3>${esc(t('rd'))}</h3>${trackHtml(c, r.path, r.built, open)}<p><b>${esc(t('rd_to', { c: c.name(to) }))}</b><br>${esc(t('rd_now', { n: open, m: r.path.length, v: c.fmt(roadGold(s)) }))}</p><ul class="rows">${rows}</ul>${why === 'gap' ? `<p class="hint">${esc(t('rd_n_gap'))}</p>` : ''}${build || round ? `<div class="aims">${build}${round}</div>` : ''}${roadAsk(s) >= 0 ? askRow(c) : ''}<button class="link" data-cmd="${esc(JSON.stringify({ t: 'road', act: 'drop' }))}">${esc(t('rd_drop'))}</button></section>`;
}
function askRow(c: WinCtx): string {
  const { s } = c, x = roadAsk(s), n = { c: c.name(x), v: c.fmt(giftPay(s)), n: Math.round(ROUTE_SHARE * 100), r: signed(ROUTE_REFUSE), d: ROUTE_CLOSED };
  return `<div class="aims">${move(c, 'share', t('rd_share'), t('rd_share_s', n))}${move(c, 'gift', t('rd_gift'), t('rd_gift_s', n), s.countries[s.player].treasury < giftPay(s))}${move(c, 'refuse', t('rd_refuse'), t('rd_refuse_s', n))}</div>`;
}
/** Ein Land an der Strecke verlangt mehr. */
export function roadCard(c: WinCtx): string {
  const { s, esc } = c, x = roadAsk(s);
  return `<div class="offer dilemma waraim cabinet" role="dialog">${topicHtml('road', 'road:ask', x)}<b>${esc(t('rd_ask'))}</b><p>${esc(t('rd_ask_t', { c: c.name(x), date: c.fdate(s.road!.ask!.until) }))}</p><button class="link" data-a="pick" data-v="${x}">${flag(c, x)}${esc(c.name(x))}</button><div class="aims"><button data-a="film" data-v="${DEAL_FILM.road}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_road'))}</small></span></button></div>${askRow(c)}</div>`;
}
export function roadSituation(c: WinCtx): { cls: string; text: string; w: 'trade'; pg: 'firms'; fix?: Command[]; k?: string }[] {
  const { s } = c, r = s.road;
  if (!r) return [];
  const n = roadOpen(s), to = c.name(r.path[r.path.length - 1]);
  if (n < r.built) return [{ cls: 'bad', text: t('sit_rd_cut', { c: c.name(r.path[n]) }), w: 'trade', pg: 'firms' }];
  const left = r.path.length - r.built;
  return nextBlock(s) === '' ? [{ cls: 'good', text: t(left === 1 ? 'sit_rd_go1' : 'sit_rd_go', { c: to, n: left, v: c.fmt(roadPay(s)) }), w: 'trade', pg: 'firms', fix: [{ t: 'road', act: 'build' }], k: 'road' }] : [];
}
