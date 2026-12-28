// Heimische Firmen: Karte mit der anstehenden Entscheidung und Abschnitt im Handelsfenster.

import { branchGold, BRANCH_GAIN, CUT_STAB, EDGE_MAX, FIRM_FX, FIRM_OUT, FIRM_SHARE, FIRM_TOP, FIRMS_MAX, firmBlock, firmCost, firmGold, firmPay, firmPlan, firmRisk, LAB_GIFT, markets, REFUSE_REL, SOLD_REL, type Firm, type FirmAct, type FirmKind } from '../sim';
import { topicHtml } from './art';
import { brandHtml } from './brand';
import { DEAL_FILM } from './dealart';
import { t, percent } from './i18n';
import { portraitHtml } from './portrait';
import { cityName, flag, fxText, signed, type WinCtx } from './windows';

const ICON: Record<Exclude<FirmAct, 'found' | 'skip'>, string> = { home: 'Factory', lab: 'FlaskConical', branch: 'Earth', cash: 'Coins', sell: 'Coins', half: 'Handshake', no: 'Hand', bail: 'Coins', cut: 'Split', merge: 'Handshake' };
export const firmName = (f: { kind: FirmKind; name: string }): string => t('fi_n_' + f.kind, { n: f.name });
const more = (k: FirmKind, n = 1): string => fxText(Object.fromEntries(Object.entries(FIRM_FX[k]).map(([a, v]) => [a, v! * n])));
const pct = (v: number): string => String(Math.round(v * 100));
const btn = (c: WinCtx, act: FirmAct, v: number | undefined, icon: string, label: string, sub: string, no: string) => `<button data-cmd="${c.esc(JSON.stringify({ t: 'firm', act, ...(v === undefined ? {} : { v }) }))}" ${no ? 'disabled' : ''}>${icon}<span>${c.esc(label)}<small>${c.esc(no === 'gold' ? t('pe_no_gold', { v: c.fmt(firmCost(c.s, act)) }) : no === 'top' ? t('fi_x_' + act) : sub)}</small></span></button>`;
/** Größe, Vorsprung, Einnahmen und Filialen einer Firma. */
function line(c: WinCtx, f: Firm): string {
  const { s, esc } = c, risk = firmRisk(f);
  const out = f.out.map((o) => `<span class="fx good">${flag(c, o)} ${esc(c.name(o))} ${esc('+' + c.fmt(branchGold(s, o, f)))}</span>`).join(' ');
  const pips = (n: number, max: number, label: string) => `<span class="pips" role="img" aria-label="${esc(label)}">${Array.from({ length: max }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</span>`;
  return `<div class="firmline">${brandHtml(f)}<span><b>${esc(firmName(f))}</b><small>${esc(cityName(s, f.city, c.lang))}${f.half === undefined ? '' : `. ${esc(t('fi_with', { c: c.name(f.half) }))}`}</small></span><b class="good">${esc(t('fi_gold', { v: c.fmt(firmGold(s, f)) }))}</b></div>
    <div class="firmfacts"><span>${pips(f.level, FIRM_TOP, `${f.level}/${FIRM_TOP}`)}<small>${esc(t('fi_size'))}</small></span><span>${pips(f.edge, EDGE_MAX, `${f.edge}/${EDGE_MAX}`)}<small>${esc(t('fi_edge'))}</small></span><span class="${risk > 0.25 ? 'bad' : ''}"><b>${esc(pct(risk))}${percent()}</b><small>${esc(t('fi_risky'))}</small></span></div>${out ? `<p class="why">${out}</p>` : ''}`;
}
export function firmCard(c: WinCtx): string {
  const { s, esc, fmt } = c, q = s.firmAsk!, go = `<button data-a="film" data-v="${DEAL_FILM.firm}">${c.icon('Play')}<span>${esc(t('spr_go'))}<small>${esc(t('dls_go_firm'))}</small></span></button>`, f = s.firms?.[q.i], open = (body: string, topic: string, title: string, text: string) => `<div class="offer dilemma waraim summit talks" role="dialog">${topicHtml(topic, 'firm:' + q.how, q.by)}<b>${esc(title)}</b><p>${esc(text)} ${esc(t('dl_until', { date: c.fdate(q.until) }))}</p>${body}</div>`;
  if (q.how === 'found') {
    const cost = fmt(firmCost(s, 'found'));
    const btns = q.opts!.map((o, v) => btn(c, 'found', v, portraitHtml('firma' + o.name + o.kind, 'trade', 0) + brandHtml(o), firmName(o), t('fi_found_s', { city: cityName(s, o.city, c.lang), v: pct(FIRM_SHARE[1]), fx: more(o.kind, FIRM_TOP), max: FIRM_TOP }), firmBlock(s, 'found', v))).join('');
    return open(`<div class="aims">${go}${btns}</div><button class="link" data-cmd="${esc(JSON.stringify({ t: 'firm', act: 'skip' }))}">${esc(t('fi_skip'))}</button>`, 'firm', t(s.firms?.length ? 'fi_found2' : 'fi_found'), t('fi_found_t', { v: cost }));
  }
  if (!f) return '';
  const by = q.by === undefined ? '' : c.name(q.by), n = { f: firmName(f), c: by, r: signed(SOLD_REL), x: signed(REFUSE_REL), st: signed(CUT_STAB) };
  const b = (a: Exclude<FirmAct, 'found' | 'skip'>, extra: Record<string, string | number> = {}, v?: number, label?: string) => btn(c, a, v, c.icon(ICON[a]), label ?? t('fi_' + a, n), t(a === 'cut' && f.level < 2 ? 'fi_cut_last' : `fi_${a}_s`, { ...n, v: fmt(firmCost(s, a)), g: fmt(firmPay(s, a)), ...extra }), firmBlock(s, a, v));
  if (q.how === 'grow') {
    const m = markets(s, f);
    const branch = m.map((o) => b('branch', { g: fmt(branchGold(s, o, f)), r: signed(BRANCH_GAIN) }, o, t('fi_branch', { c: c.name(o) }))).join('');
    const none = m.length ? '' : `<small class="hint">${esc(t(f.out.length >= FIRM_OUT ? 'fi_out_full' : 'fi_out_none'))}</small>`;
    return open(`${line(c, f)}<div class="aims">${go}${b('home', { p: pct((FIRM_SHARE[f.level + 1] ?? 0) - FIRM_SHARE[f.level]), fx: more(f.kind) })}${b('lab', { p: pct(LAB_GIFT) })}${branch}${b('cash')}</div>${none}`, 'firm', t('fi_grow', n), t('fi_grow_t'));
  }
  if (q.how === 'bid') return open(`${line(c, f)}<div class="aims">${go}${b('sell')}${b('half')}${b('no')}</div>`, 'firmBid', t('fi_bid', n), t('fi_bid_t', n));
  return open(`${line(c, f)}<div class="aims">${go}${b('bail')}${b('cut')}${firmBlock(s, 'merge') ? '' : b('merge')}</div>`, 'firmSlump', t('fi_slump', n), t(f.edge ? 'fi_slump_t' : 'fi_slump_t0'));
}
/** Abschnitt im Handelsfenster. */
export function firmHtml(c: WinCtx): string {
  const { s, esc } = c, l = s.firms ?? [];
  const x = firmPlan(s), f = x && l[x.i];
  const next = !x ? '' : `<p class="firmnext">${c.icon(x.war ? 'Swords' : 'Hourglass')}<span>${esc(x.war ? t('fi_next_war') : f ? t('fi_next', { date: c.fdate(x.day), f: firmName(f), n: pct(firmRisk(f)) }) : t('fi_next_none', { date: c.fdate(x.day) }))}</span></p>`;
  if (!l.length) return `<h3>${esc(t('fi_head', { n: 0, max: FIRMS_MAX }))}</h3><p class="hint">${esc(t('fi_empty'))}</p>${next}`;
  return `<h3>${esc(t('fi_head', { n: l.length, max: FIRMS_MAX }))}</h3><div class="firmlist">${l.map((f) => `<section>${line(c, f)}</section>`).join('')}</div>${next}<p class="hint">${esc(t('fi_hint'))}</p>`;
}
