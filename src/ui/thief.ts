// Jagd auf Mimi Mitternacht: Karten für Diebstahl, Spur und Ausgang. Die vier Verstecke stehen auch mit Nummern auf der Weltkarte.

import { TH_ASK, TH_CONSOLE, TH_FX, TH_GO, TH_HIRE, TH_HOPS, TH_LEAD, TH_LOOT, TH_MISS, TH_REL, TH_STAB, thiefActs, thiefBlock, thiefCost, thiefPay, type ThiefAct, type ThiefClue } from '../sim';
import { topicHtml } from './art';
import { castHtml } from './cast';
import { SCENT_FILM } from './scent';
import { t } from './i18n';
import { cityName, fxText, signed, type WinCtx } from './windows';

const ICON: Record<ThiefAct, string> = { hunt: 'PawPrint', no: 'Hourglass', ask: 'Search', go: 'MapPin', jail: 'Scale', hire: 'Eye', pay: 'Coins', bye: 'PawPrint' };
type Words = Pick<WinCtx, 's' | 'name' | 'lang' | 'fmt' | 'fdate'>;
const clue = (c: Words, x: ThiefClue, at: string): string => t('th_c_' + x.k, { city: at, c: x.k === 'near' ? c.name(x.v!) : '', v: x.v ?? 0, l: x.k === 'land' ? t('vy_l_' + c.s.countries[x.v!].continent) : '', a: x.k === 'letter' ? cityName(c.s, x.v!, c.lang).charAt(0) : '' });
/** Überschrift, Geschichte, Hinweise und Knöpfe, für Karte und Film */
export function thiefWords(c: Words) {
  const { s, fmt } = c, v = s.thief!, k = v.card!, at = v.at === undefined ? '' : cityName(s, v.at, c.lang), loot = t(`th_loot${((v.path?.length ?? 1) * 3 + v.n * 5 + (s.relSeed ?? 0)) % TH_LOOT}`);
  const n = { d: TH_LEAD, city: at, x: loot, left: Math.max(0, v.left ?? 0), h: (v.hop ?? 0) + 1, m: TH_HOPS, date: c.fdate(v.until!), go: TH_GO, miss: TH_MISS, ask: TH_ASK };
  const sub = (a: ThiefAct) => (thiefBlock(s, a) === 'gold' ? t('pe_no_gold', { v: fmt(thiefCost(s)) }) : a === 'hire' ? t('th_hire_s', { d: TH_HIRE / 365, fx: fxText(TH_FX) }) : t(`th_${a}_s`, { v: fmt(a === 'pay' ? thiefPay(s) : thiefCost(s)), st: signed(a === 'bye' ? TH_CONSOLE : TH_STAB), r: signed(TH_REL) }));
  const text = k === 'offer' ? t('th_offer_t', n) : k === 'end' ? t(v.gone ? 'th_gone_t' : 'th_end_t', n) : v.miss !== undefined ? t('th_miss', n) : v.hop ? t(`th_t${(v.hop + v.n) % 4}`, n) : t('th_first', n);
  const head = k === 'trail' ? t(v.miss !== undefined ? 'th_miss_h' : 'th_trail_h', n) : t(k === 'end' && v.gone ? 'th_gone_h' : `th_${k}_h`);
  return { n, sub, text, head, clues: k === 'trail' ? v.clues!.map((x) => clue(c, x, at)) : [], ask: t(thiefBlock(s, 'ask') ? 'th_ask_no' : 'th_ask_s', n) };
}
export function thiefCard(c: WinCtx): string {
  const { s, esc } = c, v = s.thief!, k = v.card!, { n, sub, text, head, clues, ask } = thiefWords(c);
  const btn = (a: ThiefAct, i: number, icon: string, title: string, sub: string) => `<button data-cmd="${esc(JSON.stringify({ t: 'thief', act: a, at: i }))}" ${thiefBlock(s, a, i) ? 'disabled' : ''}>${icon}<span>${esc(title)}<small>${esc(sub)}</small></span></button>`;
  const btns = k === 'trail' ? [...v.opts!.map((o, i) => btn('go', i, `<i class="thnum">${i + 1}</i>`, cityName(s, o, c.lang), c.name(s.owner[s.cities![o].cell]))), btn('ask', 0, c.icon(ICON.ask), t('th_ask'), ask)]
    : thiefActs(s).map((a) => btn(a, 0, c.icon(ICON[a]), t('th_' + a), sub(a)));
  const lead = k === 'trail' ? `<div class="thlead"><span>${esc(t('th_lead', n))}</span><i><u style="width:${Math.round((n.left / TH_LEAD) * 100)}%"></u></i><b>${esc(t('th_hop', n))}</b></div><ul class="thclues">${clues.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  return `<div class="offer dilemma waraim" role="dialog">${topicHtml(k === 'end' ? (v.gone ? 'th_gone' : 'th_end') : 'th_' + k, `film:${SCENT_FILM}`)}<div class="whois">${castHtml(k === 'trail' ? 'waldi' : 'mimi')}<b>${esc(head)}</b></div><p>${esc(text)}</p>${lead}<div class="aims"><button data-a="film" data-v="${SCENT_FILM}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('spr_go_' + k))}</small></span></button></div><div class="aims${k === 'trail' ? ' thspots' : ''}">${btns.join('')}</div><p class="hint">${esc(t(k === 'trail' ? 'th_note' : 'th_until', n))}</p></div>`;
}
/** Waldi unterwegs, für die Lage. */
export function thiefLine(c: WinCtx): { cls: string; text: string; c?: number } | null {
  const v = c.s.thief;
  return !v || v.to === undefined ? null : { cls: '', text: t('sit_thief', { city: cityName(c.s, v.to, c.lang), date: c.fdate(v.next), n: Math.max(0, v.left!) }) };
}
