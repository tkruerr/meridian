// Staatenbund im Fenster „Weltrat“ und als Zeile im Länderpanel.

import { FUND_DAYS, LEAGUE_FOCUS, LEAGUE_FX, LEAGUE_REL, UNION_COH, UNION_REL, UNION_YEARS, allianceAnswer, allied, atWar, cohesionTrend, foundBlock, founders, fundBlock, fundGain, joinBlock, leagueCost, leagueOf, leagueTier, relation, unionBlock, unionCost, type Command, type Fx, type GameState } from '../sim';
import { t } from './i18n';
import { planHtml } from './art';
import { flagHtml } from './flags';
import { capitalPic, type WinCtx } from './windows';

const SHOWN = 5;
export function leagueName(s: GameState, c: number, name: (id: number) => string): string {
  const l = leagueOf(s, c);
  return l ? t('lgName', { c: name(l.members[0]) }) : '';
}
/** Länder, die einem Bund mit c am nächsten sind: Verbündete zuerst, dann wer ein Bündnis annähme, dann nach Beziehung. */
export function partners(s: GameState, c: number): number[] {
  const done = founders(s, c), key = (id: number) => (allied(s, c, id) ? 1000 : allianceAnswer(s, id, c).ok ? 500 : 0) + relation(s, c, id);
  return s.countries.filter((k) => k.id !== c && k.alive && k.overlord < 0 && k.neutral === undefined && !leagueOf(s, k.id) && !atWar(s, c, k.id) && !done.includes(k.id))
    .map((k) => k.id).sort((a, b) => key(b) - key(a)).slice(0, 3);
}
export function leagueHtml(c: WinCtx, fxText: (fx: Fx) => string): string {
  const { s, esc, fmt } = c, p = s.player, l = leagueOf(s, p);
  const btn = (label: string, cmd: Command, why = '', pressed?: boolean) => `<button data-cmd="${esc(JSON.stringify(cmd))}" ${why ? 'disabled' : ''} ${pressed === undefined ? '' : `aria-pressed="${pressed}"`} title="${esc(why)}">${label}</button>`;
  const hint = (x: string) => `<p class="hint">${esc(x)}</p>`;
  const flag = (id: number) => flagHtml(s.countries[id], 'big');
  // Fahnenreihe des Bundes, die Führungsmacht zuerst.
  const flags = (ids: number[]) => `<span class="lgflags">${ids.map((m) => `<span title="${esc(c.name(m))}">${flag(m)}</span>`).join('')}</span>`;
  const row = (id: number, small: string, right = '') => `<li>${capitalPic(s, id)}<span class="grow"><b class="with">${flag(id)}${esc(c.name(id))}</b><small>${esc(small)}</small></span>${right}</li>`;
  const why = (b: string) => (b ? t('lb_' + b, { rel: b === 'relation' ? LEAGUE_REL : '', y: UNION_YEARS }) : '');
  const fx = (f: (typeof LEAGUE_FOCUS)[number], n: number) => fxText(Object.fromEntries(Object.entries(LEAGUE_FX[f]).map(([k, v]) => [k, v! * n])) as Fx);
  let out = `<h3>${esc(t('league'))}</h3>`;
  if (!l) {
    const b = foundBlock(s, p), who = founders(s, p);
    out += hint(t('lgHint')) + (b === 'in' ? '' : `${hint(who.length ? t('lgWith', { list: who.map(c.name).join(', ') }) : t('lgNobody', { rel: LEAGUE_REL }))}<div class="row">${LEAGUE_FOCUS.map((f) => `<button class="opt" data-cmd="${esc(JSON.stringify({ t: 'league', focus: f }))}" ${b ? 'disabled' : ''} title="${esc(why(b))}">${planHtml('lf_' + f)}<span><b>${esc(t('lgFound', { f: t('lf_' + f) }))}</b><small>${esc(fx(f, 1))}</small></span></button>`).join('')}</div>${hint((b ? why(b) + '. ' : '') + t('lgCost', { v: fmt(leagueCost(s, p, 'found')) }))}`);
    // Fehlen Partner, zeigen, wen man am schnellsten gewinnt
    const near = b === 'allies' ? partners(s, p) : [];
    if (near.length) out += `<h3>${esc(t('lgNear'))}</h3><ul class="rows">${near.map((id) => row(id, [t(allied(s, p, id) ? 'lgAlly' : allianceAnswer(s, id, p).ok ? 'lgYes' : 'lgNoAlly'), relation(s, p, id) >= LEAGUE_REL ? `${t('relations')} ${relation(s, p, id)}` : t('lgRelOf', { n: relation(s, p, id), rel: LEAGUE_REL })].join(', '), `<button data-a="pick" data-v="${id}">${esc(t('lgVisit'))}</button>`)).join('')}</ul>`;
  } else {
    const lead = l.members[0], mine = lead === p, tier = leagueTier(l), trend = cohesionTrend(s, l), fb = fundBlock(s, p), wait = (l.nextFocus ?? 0) > s.day ? t('policyWait', { date: c.fdate(l.nextFocus) }) : '';
    out += `<div class="now pic">${planHtml('lf_' + l.focus)}<b>${esc(t('lgName', { c: c.name(lead) }))}</b>${flags(l.members)}<span class="hint">${esc(t('lgState', { n: Math.round(l.coh), t: tier, d: (trend >= 0 ? '+' : '−') + fmt(Math.abs(trend)) }))}</span><span class="bar"><i style="width:${Math.round(l.coh)}%"></i></span><span>${esc(t('lf_' + l.focus))}: ${esc(fx(l.focus, tier))}</span></div>
      <div class="row">${btn(esc(t('lgFund', { v: fmt(leagueCost(s, p, 'fund')), n: Math.round(fundGain(l)) })), { t: 'leagueFund' }, fb === 'wait' ? t('policyWait', { date: c.fdate(l.nextFund?.[p]) }) : why(fb))}${btn(esc(t('lgQuit')), { t: 'leagueQuit' })}</div>${hint(t('lgFundHint', { d: FUND_DAYS }))}`;
    if (mine) out += `<div class="row">${LEAGUE_FOCUS.map((f) => btn(esc(t('lf_' + f)), { t: 'leagueFocus', focus: f }, l.focus === f ? '' : wait, l.focus === f)).join('')}</div>`;
    out += `<ul class="rows">${l.members.filter((m) => m !== p).map((m) => {
      const u = unionBlock(s, p, m);
      return row(m, `${m === lead ? t('lgLead') + ' · ' : ''}${t('relations')} ${relation(s, p, m)}${mine && u ? ' · ' + why(u) : ''}`, mine ? btn(esc(t('lgUnite', { v: fmt(unionCost(s, m)) })), { t: 'unite', target: m }, why(u)) : '');
    }).join('')}</ul>${mine ? hint(t('lgUniteHint', { coh: UNION_COH, rel: UNION_REL, y: UNION_YEARS })) : ''}`;
    if (mine) {
      const cand = s.countries.filter((k) => k.id !== p && k.alive && relation(s, p, k.id) >= LEAGUE_REL && !['in', 'free'].includes(joinBlock(s, p, k.id))).sort((a, b) => s.stats[b.id].income - s.stats[a.id].income).slice(0, SHOWN);
      out += `<h3>${esc(t('lgInvite'))}</h3>${cand.length ? `<ul class="rows">${cand.map((k) => { const j = joinBlock(s, p, k.id); return row(k.id, `${t('relations')} ${relation(s, p, k.id)}${j ? ' · ' + why(j) : ''}`, btn(esc(t('lgInviteGo', { v: fmt(leagueCost(s, p, 'invite')) })), { t: 'leagueInvite', target: k.id }, why(j))); }).join('')}</ul>` : hint(t('lgNoCand', { rel: LEAGUE_REL }))}`;
    }
  }
  const other = (s.leagues ?? []).filter((x) => x !== l);
  if (other.length) out += `<h3>${esc(t('lgOther'))}</h3><ul class="rows">${other.map((x) => { const j = joinBlock(s, x.members[0], p); return `<li>${planHtml('lf_' + x.focus)}<span class="grow"><b>${esc(t('lgName', { c: c.name(x.members[0]) }))}</b>${flags(x.members)}<small>${esc(`${x.members.map(c.name).join(', ')} · ${t('lf_' + x.focus)} · ${t('lgCoh')} ${Math.round(x.coh)}${!l && j ? ' · ' + why(j) : ''}`)}</small></span>${l ? '' : btn(esc(t('lgJoin')), { t: 'leagueJoin', target: x.members[0] }, why(j))}</li>`; }).join('')}</ul>`;
  return out;
}
