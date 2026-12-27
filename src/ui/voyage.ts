// In 80 Tagen um die Welt: Karten für Angebot, Halt und Heimkehr mit Stempelheft und Koffer.

import { VOY_LIMIT, VOY_MODES, VOY_PLANE, VOY_REL, VOY_RIDE, VOY_SELL, VOY_SHOW, voyageActs, voyageBags, voyageBlock, voyageCost, voyageDays, voyageHome, type Continent, type VoyageAct, type VoyageMode } from '../sim';
import { topicHtml } from './art';
import { castHtml } from './cast';
import { TRIP_FILM } from './trip';
import { percent, t } from './i18n';
import { cityName, flag, signed, type WinCtx } from './windows';

const ICON: Record<VoyageAct, string> = { pack: 'PawPrint', grand: 'Coins', no: 'Hourglass', go: 'MapPin', home: 'House', show: 'Heart', sell: 'Coins' };
const RIDE: Record<VoyageMode, string> = { plane: 'Plane', train: 'TrainFront', camel: 'PawPrint' };
export const LANDS: readonly Continent[] = ['EU', 'AF', 'AS', 'OC', 'NA', 'SA'];
const BAG = { fest: 'Heart', market: 'Coins', brain: 'FlaskConical' } as const;
const span = ([a, b]: [number, number]): string => (a === b ? String(a) : t('vy_span', { a, b }));
type Words = Pick<WinCtx, 's' | 'name' | 'lang' | 'fmt' | 'fdate'>;
/** Texte und Knöpfe, für Karte und Film */
export function voyageWords(c: Words) {
  const { s, fmt } = c, v = s.voyage!, k = v.card!, pc = (x: number) => `${Math.round(x * 100)}${percent()}`;
  const n = { d: VOY_LIMIT, city: v.at === undefined ? '' : cityName(s, v.at, c.lang), left: Math.max(0, v.left ?? 0), n: v.lands?.length ?? 0, date: c.fdate(v.until!) };
  const btns: { act: VoyageAct; at: number; land?: number; icon: string; title: string; sub: string }[] = k === 'stop' ? [...v.opts!.map((x, i) => {
    const o = s.owner[s.cities![x.city].cell], land = s.countries[o].continent, bags = VOY_RIDE[x.mode].bags;
    const gain = `${t('vy_w_' + x.kind)}${bags > 1 ? ' ×' + bags : ''}`, fresh = v.lands!.includes(land) ? '' : ` · ${t('vy_fresh', { x: t('vy_l_' + land) })}`;
    return { act: 'go' as const, at: i, land: o, icon: RIDE[x.mode], title: t('vy_go_' + x.mode, { city: cityName(s, x.city, c.lang) }), sub: voyageBlock(s, 'go', i) ? t('pe_no_gold', { v: fmt(voyageCost(s, 'go', i)) }) : `${t('vy_days', { d: span(voyageDays(s, v.at!, x.city, x.mode)) })}${x.mode === 'plane' ? ` · ${t('vy_pay', { v: fmt(voyageCost(s, 'go', i)) })}` : ''} · ${gain}${fresh}` };
  }), v.at === v.home ? { act: 'home', at: 0, icon: 'Hourglass', title: t('vy_stay'), sub: t('vy_stay_s') } : { act: 'home', at: 0, icon: 'House', title: t('vy_home'), sub: t('vy_days', { d: span(voyageHome(s)) }) }]
    : voyageActs(s).map((a) => ({ act: a, at: 0, icon: ICON[a], title: t('vy_' + a), sub: voyageBlock(s, a) ? t('pe_no_gold', { v: fmt(voyageCost(s, a)) }) : t(`vy_${a}_s`, { v: fmt(a === 'sell' ? Math.max(0.05, s.stats[s.player].income) * VOY_SELL : voyageCost(s, a)), st: signed(VOY_SHOW) }) }));
  const got = k === 'end' ? (() => { const b = voyageBags(s), v = b.days * Math.max(0.05, s.stats[s.player].income), parts = [b.stab ? t('vy_got_st', { st: signed(b.stab) }) : '', v ? t('vy_got_v', { v: fmt(v) }) : '', b.brain ? t('vy_got_r', { r: pc(b.brain) }) : ''].filter(Boolean); return parts.length ? t('vy_got', { x: parts.join(', ') }) : ''; })() : '';
  const text = k === 'offer' ? t('vy_offer_t', n) : k === 'end' ? t(v.late ? 'vy_end_late' : n.n >= 6 ? 'vy_end_6' : 'vy_end_t', n) : v.at === v.home ? t('vy_first', n) : t(`vy_at${(v.path!.length * 5 + v.n * 3 + (s.relSeed ?? 0)) % 9}`, n);
  return { n, btns, got, text, head: t(k === 'stop' ? (v.at === v.home ? 'vy_start_h' : 'vy_stop_h') : `vy_${k}_h`, n) };
}
export function voyageCard(c: WinCtx): string {
  const { s, esc } = c, v = s.voyage!, k = v.card!, { n, btns, got, text, head } = voyageWords(c);
  const stamps = v.lands ? `<div class="vystamps">${LANDS.map((x) => `<span class="${v.lands!.includes(x) ? 'on' : ''}">${esc(t('vy_l_' + x))}</span>`).join('')}</div>` : '';
  const bags = v.bags && k === 'stop' ? `<div class="vybags"><b>${esc(t('vy_left', n))}</b>${(['fest', 'market', 'brain'] as const).map((b) => `<span title="${esc(t('vy_w_' + b))}">${c.icon(BAG[b])}${v.bags![b]}</span>`).join('')}</div>` : '';
  const note = k === 'offer' ? t('vy_until', n) : k === 'stop' ? t('vy_note', { r: signed(VOY_REL), k: VOY_MODES.length, v: VOY_PLANE }) : t('vy_until', n);
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml('voy_' + (k === 'stop' && v.at !== v.home ? v.kind ?? 'fest' : k), `film:${TRIP_FILM}`)}<div class="whois">${castHtml('trude')}<b>${esc(head)}</b></div><p>${esc(text)}</p>${got ? `<p><strong>${esc(got)}</strong></p>` : ''}${stamps}${bags}<div class="aims"><button data-a="film" data-v="${TRIP_FILM}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('rsw_go_' + k))}</small></span></button>${btns.map((b) => `<button data-cmd="${esc(JSON.stringify({ t: 'voyage', act: b.act, at: b.at }))}" ${voyageBlock(s, b.act, b.at) ? 'disabled' : ''}>${b.land === undefined ? c.icon(b.icon) : `<i class="vyride">${flag(c, b.land)}${c.icon(b.icon)}</i>`}<span>${esc(b.title)}<small>${esc(b.sub)}</small></span></button>`).join('')}</div><p class="hint">${esc(note)}</p></div>`;
}
/** Trude unterwegs, für die Lage. */
export function voyageLine(c: WinCtx): { cls: string; text: string; c?: number } | null {
  const v = c.s.voyage;
  if (!v || v.to === undefined) return null;
  return { cls: '', text: t(v.to === v.home ? 'sit_voyage_home' : 'sit_voyage', { city: cityName(c.s, v.to, c.lang), date: c.fdate(v.next), n: Math.max(0, v.left!) }) };
}
