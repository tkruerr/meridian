// Oberfläche der Verträge: Friedensverhandlung im Krieg, Ultimatum im Frieden, laufende Vertragspflichten.
// Die Auswahl der Klauseln lebt nur hier; erst „Vertrag vorlegen“ macht daraus einen Befehl.

import { ladderLine } from './ladder';
import { voyageLine } from './voyage';
import { thiefLine } from './thief';
import { CLAIM_DAYS, DISARM_SHARE, REPAR_SHARE, TREATY_YEARS, ULT_DAYS, atWar, borderLand, cityLand, clauseCost, clauseGold, clauseOptions, clauseTech, isGive, aiAcceptsPeace, EAGER_DAYS, stillConfident, stillEager, enemiesOf, findWar, coldWar, massed, offeredDeal, rumpLand, treatyBudget, treatyRest, ultimatumAnswer, ultimatumBlock, ultimatumOptions, type Clause, type Command, type GameState } from '../sim';
import { topicHtml } from './art';
import { alliesOf } from '../sim/diplomacy';
import { MAX_ALLIANCES } from '../sim/balance';
import { flagHtml } from './flags';
import { bestTerms } from './harvest';
import { t } from './i18n';
import { landMap } from './planmap';
import type { WinCtx } from './windows';

let draftFor = -1, draft: Clause[] = [], open = false;
const pct = (v: number) => Math.round(v * 100);
const plus = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
const cmd = (c: WinCtx, label: string, x: Command, off: boolean, tip: string, cls = '') => `<button class="${cls}" data-cmd="${c.esc(JSON.stringify(x))}" ${off ? 'disabled' : ''} title="${c.esc(tip)}">${label}</button>`;

/** Klausel als Text. `full` nennt auch Beträge, die sich täglich ändern (nicht im Protokoll). */
export function clauseText(c: Pick<WinCtx, 's' | 'name' | 'fmt' | 'lang'>, by: number, on: number, x: Clause, full = true): string {
  const { s } = c, [k, a] = x.split(':'), i = Number(a);
  if (k === 'city') return t('cl_city', { city: s.cities?.[i]?.[c.lang] ?? '?' });
  if (k === 'free') return t('cl_free', { c: c.name(i) });
  if (full && (k === 'gold' || k === 'pay')) return `${t('cl_' + k)} (${c.fmt(clauseGold(s, k === 'gold' ? on : by, on))} ${c.lang === 'de' ? 'Gold' : 'gold'})`;
  if (full && k === 'tech') { const id = clauseTech(s, by, on); if (id) return `${t('cl_tech')}: ${t('tech_' + id)}`; }
  if (k === 'back' && by !== s.player) return t('cl_backOf'); // „eigenes“ wäre hier das des Gegners
  return t('cl_' + k);
}
const clauseTip = (c: WinCtx, by: number, on: number, x: Clause) => t('cld_' + x.split(':')[0], { n: x === 'border' ? borderLand(c.s, by, on).length : x.startsWith('city') ? cityLand(c.s, by, on, Number(x.split(':')[1])).length : pct(REPAR_SHARE), y: TREATY_YEARS, m: pct(DISARM_SHARE) });

/** Aufgeklappt steht die Verhandlung vor den übrigen Knöpfen, damit man nicht scrollen muss. */
export const treatyFirst = (html: string, buttons: string): string[] => (open ? [html, buttons] : [buttons, html]);
export function toggleTreaty(): void { open = !open; }
/** Verhandlungstisch mit dem besten Paket öffnen; vorgelegt wird es erst mit „Vertrag vorlegen“. */
export function fillBest(s: GameState, on: number): void { open = true; draftFor = on; draft = bestTerms(s, on) ?? buyTerms(s, on) ?? []; }
/** Mit welchem Zugeständnis unterschreibt der Gegner jetzt? Das kleinste, das reicht, sonst alles; `null`, wenn auch das zu wenig ist oder nichts nötig ist. */
export function buyTerms(s: GameState, on: number): Clause[] | null {
  const p = s.player, gives = clauseOptions(s, p, on).filter(isGive);
  if (treatyBudget(s, p, on) >= 0 || !gives.length) return null;
  const one = gives.filter((x) => treatyRest(s, p, on, [x]) >= 0).sort((a, b) => clauseCost(s, p, on, a) - clauseCost(s, p, on, b))[0];
  return one ? [one] : treatyRest(s, p, on, gives) >= 0 ? gives : null;
}
/** Klausel an- oder abwählen; v ist ihr Platz in der Liste der möglichen Klauseln. */
export function toggleClause(s: GameState, on: number, v: number): void {
  if (on < 0 || !findWar(s, s.player, on)) return; // Tipp auf einen Vertrag, der gerade verschwunden ist
  if (draftFor !== on) { draftFor = on; draft = []; }
  const x = clauseOptions(s, s.player, on)[v];
  if (x) draft = draft.includes(x) ? draft.filter((y) => y !== x) : [...draft, x];
}

/** Zellen, die eine Klausel an `by` bringt. */
const landOf = (s: GameState, by: number, on: number, x: Clause): number[] => (x === 'border' ? borderLand(s, by, on) : x.startsWith('city:') ? cityLand(s, by, on, Number(x.split(':')[1])) : []);
function treatyHtml(c: WinCtx, on: number): string {
  const { s, esc } = c, p = s.player;
  if (draftFor !== on) { draftFor = on; draft = []; }
  const opt = clauseOptions(s, p, on);
  draft = draft.filter((x) => opt.includes(x));
  const budget = treatyBudget(s, p, on), rest = treatyRest(s, p, on, draft), best = bestTerms(s, on) ?? buyTerms(s, on), lost = budget < 0;
  const chip = (x: Clause) => {
    const v = clauseCost(s, p, on, x), had = draft.includes(x);
    return `<button data-a="clause" data-v="${opt.indexOf(x)}" aria-pressed="${had}" title="${esc(clauseTip(c, p, on, x))}"><span>${esc(clauseText(c, p, on, x))}</span><b class="${isGive(x) ? 'good' : !had && v > rest ? 'bad' : ''}">${isGive(x) ? '+' : '−'}${v}</b></button>`;
  };
  const gives = opt.filter(isGive), given = draft.filter(isGive).reduce((x, y) => x + clauseCost(s, p, on, y), 0), all = Math.max(1, budget + given), used = all - rest;
  // Will der Gegner noch keinen Frieden, steht oben, was ihn überzeugt, und erst darunter, was man fordern könnte
  const want = `<h4>${esc(t('trWant'))}</h4><div class="clauses">${opt.filter((x) => !isGive(x)).map(chip).join('')}</div>`, offer = gives.length ? `<h4>${esc(t('trGive'))}</h4><div class="clauses">${gives.map(chip).join('')}</div>` : '';
  return `<div class="paper"><div class="signers">${flagHtml(s.countries[p], 'big')}<b>${esc(t('trDoc'))}</b>${flagHtml(s.countries[on], 'big')}</div>
    <img class="landmap" alt="" src="${landMap(s, on, draft.flatMap((x) => landOf(s, p, on, x)), [], c.lang)}">
    <p>${esc(t('trBudget', { v: plus(budget) || '0' }))}</p><i class="purse ${rest < 0 ? 'over' : ''}"><i style="width:${Math.round(Math.max(0, Math.min(1, used / all)) * 100)}%"></i></i>
    ${lost ? `${offer || `<p>${esc(t('trNothing'))}</p>`}${want}` : want + offer}<span class="seal">${c.icon('Star')}</span></div>
    ${stillEager(s, findWar(s, p, on)!, on) ? `<p class="hint">${esc(t('trEager', { c: c.name(on), d: EAGER_DAYS }))}</p>` : stillConfident(s, findWar(s, p, on)!, on) ? `<p class="hint">${esc(t('trSure', { c: c.name(on) }))}</p>` : ''}
    <div class="sign"><div class="row">${cmd(c, `${c.icon('Handshake')}${esc(t('trSend'))}`, { t: 'treaty', target: on, list: draft }, rest < 0, rest < 0 ? t('trNo', { v: -rest }) : t('trYes'))}${best && best.length && (best.length !== draft.length || best.some((x) => !draft.includes(x))) ? `<button data-a="harvest" data-v="${on}">${c.icon('Star')}${esc(t(lost ? 'trBuy' : 'trBest'))}</button>` : ''}</div>
    <p class="hint ${rest < 0 ? 'bad' : 'good'}">${esc(rest < 0 ? t('trNo', { v: -rest }) : t(draft.length ? 'trYes' : 'trPlain'))}${lost && !best ? `. ${esc(t('trFar'))}` : ''}</p></div>`;
}

function ultimatumHtml(c: WinCtx, to: number): string {
  const { s, esc } = c, p = s.player;
  const block = ultimatumBlock(s, p, to), opt = ultimatumOptions(s, p, to);
  const rows = opt.map((x) => {
    const a = ultimatumAnswer(s, p, to, x);
    const say = t(a.ok ? 'ulYes' : a.ratio < a.need * 1.4 ? 'ulMaybe' : 'ulNo', { pct: pct(a.ratio), need: pct(a.need) });
    return cmd(c, `<span>${esc(clauseText(c, p, to, x))}</span><b class="${a.ok ? 'good' : 'bad'}">${a.ok ? '✓' : '✗'}</b>`, { t: 'ultimatum', target: to, what: x }, block !== '', `${say} · ${clauseTip(c, p, to, x)}`);
  }).join('');
  const why = block === 'wait' ? t('ulWait', { date: c.fdate(s.countries[p].nextUlt) }) : block === 'open' ? t('ulOpen') : '';
  return `<div class="paper threat"><div class="signers">${flagHtml(s.countries[p], 'big')}<b>${esc(t('ulTitle'))}</b>${flagHtml(s.countries[to], 'big')}</div>
    <p>${esc(t('ulHint', { d: ULT_DAYS, claim: CLAIM_DAYS }))}</p><p>${esc(t('ulMass', { n: pct(massed(s, p, to)) }))}</p><div class="clauses">${rows || `<p>${esc(t('ulNone'))}</p>`}</div><span class="seal">${c.icon('Swords')}</span></div>${why ? `<p class="hint warn">${esc(why)}</p>` : ''}`;
}

/** Knopf für Vertrag oder Ultimatum in der passenden Gruppe, solange das Schriftstück zugeklappt ist. */
/** Gibt der Gegner jetzt mehr her als bloßen Frieden? */
export const moreToGet = (s: GameState, foe: number): boolean => !!s.cities && !!bestTerms(s, foe)?.length;
export function treatyButton(c: WinCtx, target: number, more = false): string {
  const { s, esc } = c, p = s.player;
  if (open || !s.cities || p < 0 || target === p) return '';
  if (atWar(s, p, target)) return `<button data-g="war" data-a="treatyFold" aria-expanded="false">${c.icon('Feather')}${more ? `<span>${esc(t('trOpen'))}<small>${esc(t('trMore'))}</small></span>` : esc(t('trOpen'))}</button>`;
  if (ultimatumBlock(s, p, target) === 'no') return '';
  return `<button data-g="press" data-a="treatyFold" aria-expanded="false" title="${esc(t('ulHint', { d: ULT_DAYS, claim: CLAIM_DAYS }))}">${c.icon('Flag')}${esc(t('ulTitle'))}</button>`;
}
/** Aufklappbarer Teil im Länderpanel: Verhandlung im Krieg, Ultimatum im Frieden. */
export function peacePanel(c: WinCtx, target: number): string {
  const { s, esc } = c, p = s.player;
  if (!s.cities || p < 0 || target === p) return '';
  const war = atWar(s, p, target);
  if (!open || (!war && ultimatumBlock(s, p, target) === 'no')) return ''; // zugeklappt steht nur der Knopf bei den anderen: treatyButton
  return `<div class="row"><button class="fold" data-a="treatyFold" aria-expanded="true">${c.icon(war ? 'Handshake' : 'Flag')}${esc(t(war ? 'trOpen' : 'ulTitle'))}</button></div>${war ? treatyHtml(c, target) : ultimatumHtml(c, target)}`;
}

/** Zeilen für das Länderpanel: laufende Pflichten, offene Ultimaten und Kriegsgründe. */
export function treatyRows(c: WinCtx, id: number): string {
  const { s, esc } = c, p = s.player, out: string[] = [];
  const row = (k: string, v: string, cls = '') => out.push(`<dt>${esc(k)}</dt><dd class="${cls}">${esc(v)}</dd>`);
  for (const x of s.treaties ?? []) if (x.on === id || (x.by === id && (id === p || x.on === p))) {
    row(t('ty_' + x.kind), t(x.on === id ? 'tyTo' : 'tyFrom', { c: c.name(x.on === id ? x.by : x.on), date: c.fdate(x.until) }), id === p ? (x.by === p ? 'good' : 'bad') : '');
  }
  if (id === p && s.liege) row(t('lh_row'), t('lh_row_s', { a: Math.round(s.liege.trust), b: Math.round(s.liege.nerve) }), '');
  if (id === p && s.warbond) row(t('anl_row'), t('anl_row_s', { v: c.fmt(s.warbond.sum) }), '');
  if (id === p && s.yoke?.hide !== undefined) row(t('yk_hide'), t('yk_heat', { c: c.name(s.yoke.foe), n: Math.round(s.yoke.heat ?? 0) }), 'bad');
  for (const u of s.ultimata ?? []) if ((u.from === p && u.to === id) || (id === p && u.from === p)) row(t('ulTitle'), `${clauseText(c, u.from, u.to, u.what, false)}, ${t('until', { date: c.fdate(u.until) })}`);
  for (const x of s.claims ?? []) if (x.a === p && x.b === id) row(t('claim'), t('until', { date: c.fdate(x.until) }), 'good');
  return out.join('');
}

/** Was die KI mit ihrem Friedensangebot verlangt oder bietet, als Zusatz zum Angebotstext. */
export function offerTerms(c: WinCtx, from: number): string {
  const d = offeredDeal(c.s, from);
  const n = rumpLand(c.s, from).length, back = n ? ' ' + t('ofRump', { n }) : '';
  if (!d.list.length) return ' ' + (back ? '' : t('ofPlain')) + back;
  return ' ' + t(d.by === c.s.player ? 'ofGives' : 'ofWants', { list: d.list.map((x) => clauseText(c, d.by, d.on, x)).join(', ') }) + back;
}

/** Wie der Krieg steht und was eine Absage bedeutet. */
export function offerStand(c: WinCtx, from: number): string {
  const { s, esc, fmt } = c, w = findWar(s, s.player, from);
  if (!w) return '';
  const d = s.stats[s.player].cells - (w.a === s.player ? w.cellsA0 : w.cellsB0);
  // Bei mehreren Kriegen zugleich zählt für dieses Angebot, was gegen dieses Land gewonnen oder verloren ist
  const one = (w.a === s.player ? 1 : -1) * (w.takenA - w.takenB), here = enemiesOf(s, s.player).length > 1 && one !== d ? t(one ? (one > 0 ? 'ofHereUp' : 'ofHereDown') : 'ofHere0', { c: c.name(from), n: fmt(Math.abs(one)) }) + ' ' : '';
  return `<p class="hint">${esc(here)}${esc(`${d ? t((d > 0 ? 'ofUp' : 'ofDown') + (Math.abs(d) === 1 ? '1' : ''), { n: fmt(Math.abs(d)) }) : t('ofEven')} ${t('ofNo')}`)}</p>`;
}
/** Warum ein Land ein Bündnis anbietet und was es bedeutet. */
export function allyFear(c: WinCtx): string {
  const { s, esc, fmt } = c, x = s.allyAsk!, n = alliesOf(s, s.player).length;
  return `<p>${esc(t('allyw_foe', { c: c.name(x.foe), n: fmt(Math.round(s.stats[x.by].armyStrength)) }))}</p><p class="hint">${esc(t('allyw_deal'))} ${esc(t('allyw_room', { k: n, m: MAX_ALLIANCES }))}</p>`;
}
/** Karte zu einem Angebot oder Ultimatum, wenn Land den Besitzer wechselt. */
function dealMap(c: WinCtx, by: number, on: number, list: readonly Clause[], back: number[] = []): string {
  const { s } = c, p = s.player, land = list.flatMap((x) => landOf(s, by, on, x));
  if (!land.length && !back.length) return '';
  return `<img class="landmap" alt="" src="${by === p ? landMap(s, on, [...land, ...back], [], c.lang) : landMap(s, by, back, land, c.lang)}">`;
}
export function offerMap(c: WinCtx, from: number): string { const d = offeredDeal(c.s, from); return dealMap(c, d.by, d.on, d.list, rumpLand(c.s, from)); }

/** Offenes Ultimatum an den Spieler. */
export function ultimatumCard(c: WinCtx): string {
  const { s, esc } = c, p = s.player, u = (s.ultimata ?? []).find((x) => x.to === p);
  if (!u) return '';
  return `<div class="offer envoy threat" role="dialog">${topicHtml('of_ultimatum', 'dare:last', u.from)}<b class="from">${flagHtml(s.countries[u.from], 'huge')}Ultimatum: ${esc(c.name(u.from))}</b><p>${esc(t('ulCard', { c: c.name(u.from), what: clauseText(c, u.from, p, u.what), date: c.fdate(u.until) }))}</p>${dealMap(c, u.from, p, [u.what])}${cmd(c, esc(t('ulGive')), { t: 'answerUltimatum', target: u.from, yes: true }, false, clauseTip(c, u.from, p, u.what))}${cmd(c, esc(t('ulRefuse')), { t: 'answerUltimatum', target: u.from, yes: false }, false, t('ulRefuseTip'))}</div>`;
}

/** Liste aus dem Protokoll („treaty:<by>:<on>:klausel|klausel“) in der aktuellen Sprache. */
export function treatyLog(c: Pick<WinCtx, 's' | 'name' | 'fmt' | 'lang'>, key: string): string {
  const [, by, on, ...rest] = key.split(':');
  return rest.join(':').split('|').filter(Boolean).map((x) => clauseText(c, Number(by), Number(on), x, false)).join(', ');
}
export function treatySituation(c: WinCtx): { cls: string; text: string; c?: number; deal?: number }[] {
  const { s } = c, p = s.player, out: { cls: string; text: string; c?: number; deal?: number }[] = [];
  const bet = ladderLine(c);
  if (bet) out.push(bet);
  const trip = voyageLine(c);
  if (trip) out.push(trip);
  const dog = thiefLine(c);
  if (dog) out.push(dog);
  for (const x of s.claims ?? []) {
    if (x.a === p) out.push({ cls: x.vow ? 'bad' : 'good', text: t(x.vow ? 'sit_claim' : 'sit_cause', { c: c.name(x.b), date: c.fdate(x.until) }), c: x.b });
    else if (x.b === p) out.push({ cls: 'bad', text: t('sit_caused', { c: c.name(x.a), date: c.fdate(x.until) }), c: x.a });
  }
  // Lange Kriege ohne Ergebnis machen nur müde: sagen, wer zum Frieden bereit ist
  if (p >= 0) for (const e of enemiesOf(s, p)) {
    const w = findWar(s, p, e)!;
    if (s.day - w.start > 90 && s.countries[e].overlord !== p && aiAcceptsPeace(s, e, p)) {
      // Gibt der Gegner etwas her, führt der Hinweis an den Verhandlungstisch, statt den Sieg zu verschenken
      const best = s.cities && !coldWar(s, w) ? bestTerms(s, e) ?? [] : [];
      if (best.length) out.push({ cls: 'good', text: t('sit_peaceBest', { c: c.name(e), list: best.map((x) => clauseText(c, p, e, x)).join(', ') }), c: e, deal: e });
      else out.push({ cls: 'good', text: t(coldWar(s, w) ? 'sit_cold' : 'sit_peace', { c: c.name(e) }), c: e });
    }
  }
  return out;
}
