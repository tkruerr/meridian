// Fenster der Erweiterung: Forschung, Städte, Handel, Staat, Militär, Geheimdienst, Weltrat, Weltwunder, Aufträge.
// Reine Darstellung aus dem Spielstand. Knöpfe tragen ihren Befehl als data-cmd (siehe main.ts).

import { dayNet } from '../sim';
import { handsHtml } from './hands';
import { phoenixHtml } from './phoenix';
import { moodHtml } from './mood';
import { gift, gifts } from './career';
import { goalHtml } from './goal';
import { traitsHtml, traitsKey } from './traits';
import { COST_FLOOR, GAIN_FLOOR } from '../sim/dilemma-more';
import { guestsHtml } from './guest';
import { petHtml } from './pet';
import { reelsHtml } from './reels';
import { mailOpen, labOffer, treeDone } from '../sim';
import { tinkerHtml } from './tinker';
import { houseHtml } from './house';
import { dragonHtml } from './dragon';
import { gearsHtml } from './gears';
import { bazaarHtml } from './bazaar';
import { pirateHtml } from './pirate';
import { meteorHtml } from './meteor';
import { grumHtml } from './grum';
import { oracleHtml } from './oracle';
import { ideasFull, ideasHtml } from './ideas';
import { labHtml } from './lab';
import { prizeHtml } from './prize';
import { orderCities, orderHtml, type CityOrder } from './cityorder';
import { dutyHtml, dutyTag } from './duty';
import { grandPick, grandSummary, grandTag } from './grand';
import { bloomHtml, bloomSum } from './bloom';
import { tourismHtml } from './tourism';
import { printHtml } from './print';
import { scholarHtml } from './scholar';
import { patentHtml, patentTag, raceHtml } from './patent';
import { sparksHtml } from './spark';
import { electionHtml } from './election';
import { firmHtml } from './firm';
import { spaceHtml } from './space';
import { guideHtml } from './guide';
import { deputyHtml } from './deputy';
import { schemeHtml } from './warplan';
import { straitHtml } from './strait';
import { baseHtml } from './base';
import { wallHtml } from './wall';
import { ringHtml } from './ring';
import { polarHtml } from './polar';
import { cityExtra, foundHtml } from './found';
import { heartsHtml } from './hearts';
import { mailHtml } from './post';
import { beachHtml } from './beach';
import { roadHtml } from './road';
import { loreHtml } from './legend';
import { rolePick, roleSummary, roleTag } from './role';
import { helpIndex, winInfo } from './help';
import { stabAid } from './stabaid';
import { artHtml, headArt, missionHtml, planHtml, techHtml } from './art';
import { plenaryHtml } from './plenary';
import { cityThumb, cityView } from './cityview';
import { seatOf } from './seat';
import { snowy } from './season';
import { flagHtml } from './flags';
import {
  ACHIEVEMENTS, BUILDINGS, BUILD_DAYS, buildSlots, crewBlock, crewCost, crewsOf, CREW_MAX, SLOT_CITIES, COURSE_IDS, COURSES, DRAFT, MAX_LEVEL, MISSILE_MAX, MOTIONS, NUKE_MAX, RES_BUDGET, SPY_OPS, TAX, TECHS, TECH_BY_ID, TRAITS, UNITS, UNIT_KINDS, WONDERS, ARMY_SIZE, NONE,
  airCap, atWar, buildBlock, buildCost, buildJobs, canAppoint, canCourse, canPropose, canRecruitKind, canSpy, stepGain, stepGold, lawShift, citiesOf, courseCost, enemiesOf, generalCost, generalCount, generalLevel, generalSlots, goodsBlock, hasTech, harborCell,
  lobbyCost, canPlan, planned, WORK_MAX, debtsOf, loanLeft, mineBlock, mineCost, sellRemedy, pactEarn, pactUpgrade, shortages, missionDef, missionGold, missionProgress, motionCost, needsTarget, hasInsight, insightProgress, INSIGHT_SHARE, headStart, pactBlock, pactSwap, SWAP_FRIEND, SWAP_HATE, SWAP_REL, pactSlots, pactsOf, ranking, recruitCost, relation, researchRate, scholarMate, resPrice, spyChance, spyLoot, spyCost, stabTarget, surplus, tally, techCost, votesOf, weaponBlock, weaponCost, wonderBlock, wonderCost, WONDER_DAYS, wonderOwner,
  type Branch, type BuildingId, type Command, type Fx, type GameState, type ModKey, type Res, type StrikeKind, type Trade, type UnitKind, lobbyCounsel, strideFor, voteCounsel,
  techCounsel, nightBlock, nightCost, nightLeft, MIN_RECRUIT, bareLand, MERC_POOL, mercCost, mercsAvailable, nextMercDay, unitPay, MERC_SIZE } from '../sim';
import { PACT_REL } from '../sim/trade';
import { forgeHtml } from './forge';
import { standingHtml } from './standing';
import { holdPics } from './lazypic';
import { PAGE_ICON, pickPage, type Paged, type PageId } from './pages';
import { fillHtml, restHtml } from './rest';
import { bubbleHtml } from './bubble';
import { bulkHtml, cash, dealNote, leaveTip, renewBtn, marketHtml, storeHtml } from './market';
import { goldenHtml } from './golden';
import { lotsHtml } from './gavel';
import { upsetHtml } from './upset';
import { coupHtml } from './putsch';
import { captiveRows } from './captive';
import { single, lang, t, percent, span } from './i18n';
import { fitting, targetRow } from './targets';
import { portraitHtml } from './portrait';
import { medalHtml } from './medal';
import { leagueHtml } from './league';
import { agentHtml } from './agent';
import { cabinetHtml } from './cabinet';
import { fameHtml } from './fame';
import { factionHtml } from './faction';
import { coldHtml } from './cold';
import { budgetHtml } from './budget';
import { staffHtml } from './staffview';
import { spyMap } from './spymap';
import { tradeNetHtml } from './tradeview';
import { concertHtml } from './concert';
import { drillHtml } from './drill';
import { squeezeHtml } from './tradewar';
import { shieldHtml } from './shield';
import { occupationHtml } from './occupation';
import { ambitionHtml } from './goals';
import { nationHtml } from './nation';
import { sagaHtml } from './saga';
import { finaleHtml } from './finale';
import { strideHtml } from './stride';
import { findBook } from './finds';
import { albumPage, practiceHtml } from './practice';
import { eraHtml } from './era';
import { loanHtml } from './loan';

export const WINDOWS = ['research', 'cities', 'trade', 'state', 'military', 'spy', 'council', 'wonders', 'missions'] as const;
export type WindowId = (typeof WINDOWS)[number];
export const STRIKES: StrikeKind[] = ['air', 'missile', 'nuke'];
const BRANCHES: Branch[] = ['military', 'economy', 'society', 'space'];
const RES: Res[] = [0, 1, 2, 3];

export interface WinCtx {
  s: GameState;
  sel: number; // auf der Karte gewähltes Land
  armies: Set<number>; // gewählte Armeen
  city: number; // geöffnete Stadt oder -1
  allCities: boolean;
  cityOrder: CityOrder;
  achieved: Set<string>;
  icon: (n: string) => string;
  esc: (v: unknown) => string;
  fmt: (v: number) => string;
  fdate: (day?: number) => string;
  name: (id: number) => string;
  lang: 'de' | 'en';
}

// ---------- gemeinsame Bausteine ----------

/** Bei diesen Werten ist weniger besser. */
const LESS_IS_GOOD = new Set<ModKey>(['upkeep', 'admin', 'build', 'oil', 'weary', 'threat']);
/** Gold in der Kasse, wie es in der Kopfzeile steht: Angebrochene Stücke zählen erst, wenn sie voll sind. */
export const wholeGold = (v: number): number => (v >= 10 ? Math.floor(v) : v);
export const signed = (v: number, digits = 0) => (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(v).toFixed(digits);

/** Wirkungen als Text, z. B. „+5 % Kampfkraft, −10 % Unterhalt“. */
export function fxText(fx: Fx): string {
  return Object.entries(fx).filter(([, v]) => v).map(([k, v]) => (k === 'slots' || k === 'stab' ? signed(v!) : signed(Math.round(v! * 100)) + percent()) + ' ' + t('fx_' + k)).map(single).join(', ');
}
export function fxHtml(fx: Fx, c: WinCtx): string {
  const list = Object.entries(fx).filter(([, v]) => v) as [ModKey, number][];
  if (!list.length) return `<span class="hint">${c.esc(t('fxNone'))}</span>`;
  return list.map(([k, v]) => `<span class="fx ${(v > 0) !== LESS_IS_GOOD.has(k) ? 'good' : 'bad'}">${c.esc(fxText({ [k]: v }))}</span>`).join(' ');
}
export const cmdBtn = (c: WinCtx, label: string, cmd: Command, why = '', title = '', cls = '', pressed?: boolean): string =>
  `<button data-cmd="${c.esc(JSON.stringify(cmd))}" ${why ? `disabled data-why="${c.esc(why)}"` : ''} class="${cls}" ${pressed === undefined ? '' : `aria-pressed="${pressed}"`} title="${c.esc([why, title].filter(Boolean).join(', '))}">${label}</button>`;
export const bar = (v: number, cls = '') => `<span class="bar ${cls}"><i style="width:${Math.round(Math.max(0, Math.min(1, v)) * 100)}%"></i></span>`;
export const hint = (c: WinCtx, text: string, cls = '') => `<p class="hint ${cls}">${c.esc(text)}</p>`;
export const flag = (c: WinCtx, id: number) => flagHtml(c.s.countries[id]);
export const cityName = (s: GameState, i: number, lang: 'de' | 'en') => s.cities?.[i]?.[lang] ?? '?';
export const motionName = (kind: string, target: number, name: (id: number) => string) => t('m_' + kind, { c: target >= 0 ? name(target) : '…' });

// ---------- Forschung ----------

function research(c: WinCtx): Paged {
  const { s, esc } = c, p = s.player, k = s.countries[p];
  const rate = Math.max(0.01, researchRate(s, p));
  const cur = k.research;
  const queue = new Set(k.resQueue ?? []);
  const head = cur
    ? `<div class="now pic">${techHtml(cur.id)}<b>${c.icon('FlaskConical')}${esc(t('resNow', { tech: t('tech_' + cur.id) }))}</b><span class="hint">${esc(t('resLeft', { n: span(cur.left / rate, true) }))}</span>${bar(1 - cur.left / cur.total)}</div>${raceHtml(c, cur.id)}`
    : treeDone(s, p) ? '' : hint(c, t('resNone'), 'warn');
  // Empfehlung mit einem Klick: Wer neu ist, muss nicht erst alle Technologien lesen
  const best = techCounsel(s);
  const advice = best ? `<div class="now pic advice">${techHtml(best.id)}<small>${esc(t(cur ? 'resThen' : 'resBest'))}</small><b>${esc(t('tech_' + best.id))}</b><span class="hint">${esc(`${fxText(best.fx)}, ${t(best.steps > 1 ? 'resPath' : 'resLeft', { n: span(best.days, true), k: best.steps })}`)}</span>${cmdBtn(c, `${c.icon('FlaskConical')}${esc(t(cur ? 'resAdd' : 'resGo'))}`, { t: 'research', id: best.id, after: true })}</div>` : '';
  const next = (k.resQueue ?? []).filter((x) => x !== cur?.id);
  const budget = `<div class="row budget"><span class="lbl">${esc(t('resBudget'))}</span>${RES_BUDGET.map((x, i) => cmdBtn(c, `<b>${esc(t('rb_' + i))}</b><small>${esc(x.cost ? t('rbg_cost', { v: c.fmt(Math.max(0, s.stats[p].income) * x.cost) }) : t('rbg_free'))}</small>${cur ? `<small>${esc(t('rbg_done', { n: span((cur.left / rate) * (RES_BUDGET[k.resBudget ?? 0].f / x.f), true) }))}</small>` : `<small>${esc(x.f > 1 ? t('rbg_more', { n: Math.round((x.f - 1) * 100) }) : '')}</small>`}`, { t: 'resBudget', level: i }, '', '', '', (k.resBudget ?? 0) === i)).join('')}</div>`;
  const ins = insightProgress(s, p), mate = scholarMate(s);
  const cols = BRANCHES.map((b) => `<section><h3>${esc(t('br_' + b))}</h3>${TECHS.filter((x) => x.branch === b).map((x) => {
    const done = hasTech(s, p, x.id), now = cur?.id === x.id, open = x.need.every((n) => hasTech(s, p, n));
    const state = done ? 'done' : now ? 'cur' : queue.has(x.id) ? 'queued' : open ? 'open' : 'locked';
    const lit = hasInsight(s, p, x.id), cost = techCost(s, x.id) * (1 - headStart(s, p, x.id)), days = Math.max(1, Math.ceil((now ? cur!.left : cost) / Math.max(0.01, researchRate(s, p, x.id))));
    const unlock = t('tu_' + x.id) !== 'tu_' + x.id ? t('tu_' + x.id) : '';
    const what = [unlock, fxText(x.fx)].filter(Boolean).join('. ');
    const known = s.countries.reduce((n, q) => n + (q.alive && q.techs?.includes(x.id) ? 1 : 0), 0);
    const tip = [x.need.length && !open ? t('wb_tech', { tech: x.need.filter((n) => !hasTech(s, p, n)).map((n) => t('tech_' + n)).join(', ') }) : '', t('resKnown', { n: known }), !done && mate >= 0 && hasTech(s, mate, x.id) ? t('sch_tip', { c: c.name(mate) }) : ''].filter(Boolean).join(', ');
    return `<button class="tech ${state}" ${done ? 'disabled' : ''} data-cmd="${esc(JSON.stringify({ t: 'research', id: x.id }))}" title="${esc(tip)}">${techHtml(x.id)}${done ? '<i class="ok">✓</i>' : ''}<b>${esc(t('tech_' + x.id))}</b><span>${esc(what)}</span><em>${esc(done ? t('resDone') : t('resDays', { n: span(days) }))}</em>${done ? '' : `<i class="spark ${lit ? 'lit' : ''}">${c.icon('Lightbulb')}${esc(lit ? t('inLit') : `${t('in_' + x.id, { n: ins[x.id].goal })} (${ins[x.id].have}/${ins[x.id].goal})`)}</i>${open ? patentTag(c, x.id) : ''}`}</button>`;
  }).join('')}</section>`).join('');
  return { top: '', pages: { tree: `${head}${prizeHtml(c)}${labHtml(c)}${advice}${next.length ? hint(c, t('resQueue', { list: next.map((x) => t('tech_' + x)).join(', ') })) : ''}<p class="hint">${esc(t('resRate', { v: c.fmt(rate) }))}</p>${budget}${sparksHtml(c)}${treeDone(s, p) ? `<details class="alltech"><summary>${esc(t('lab_all', { n: TECHS.length }))}</summary><div class="tree">${cols}</div></details>` : `${hint(c, t('inHint', { n: Math.round(INSIGHT_SHARE * 100) }))}<div class="tree">${cols}</div>${hint(c, t('resHint'))}`}`, swap: scholarHtml(c) + patentHtml(c) + printHtml(c), knall: tinkerHtml(c), feats: spaceHtml(c) + polarHtml(c) } };
}

// ---------- Städte ----------

export const B_ICON: Record<BuildingId, string> = { factory: 'Factory', barracks: 'Tent', fort: 'Castle', university: 'GraduationCap', port: 'Anchor', airbase: 'Plane' };
const CITY_SHOW = 10;

/** Was die nächste Stufe einer Fabrik oder eines Hafens an Gold bringt und wann sie bezahlt ist. Leer bei anderen Gebäuden. */
function stepPays(c: WinCtx, i: number, b: BuildingId): string {
  const { s } = c, p = s.player, g = s.cities![i] && buildBlock(s, p, i, b) !== 'max' ? stepGold(s, p, i, b) : 0;
  return g > 0 ? t('stp_pays', { g: g.toLocaleString(c.lang, { maximumFractionDigits: g < 0.1 ? 3 : 2 }), p: span(buildCost(s, p, i, b) / g, true) }) : '';
}
function cityBuildings(c: WinCtx, i: number, wide: boolean): string {
  const { s, esc, fmt } = c, p = s.player, x = s.cities![i];
  return BUILDINGS.map((b) => {
    if (b === 'port' && harborCell(s, i) < 0) return '';
    const why = buildBlock(s, p, i, b), lvl = x.b[b] ?? 0;
    const cost = fmt(buildCost(s, p, i, b));
    const dots = `<span class="dots">${'●'.repeat(lvl)}${'○'.repeat(MAX_LEVEL - lvl)}</span>`;
    const tip = `${t('b_' + b)}: ${t('bd_' + b)}${why === 'max' ? '' : ', ' + t('cost', { v: cost })}`;
    // Was genau diese Stufe bringt: Gold, sonst Rekruten oder Forschung in Prozent
    const gain = wide && why !== 'max' ? stepGain(s, p, b) * 100 : 0, pays = !gain ? '' : stepPays(c, i, b) || t('stp_step', { v: t('bg_' + b, { v: gain.toLocaleString(c.lang, { maximumFractionDigits: 1 }) }) });
    const label = wide ? `${artHtml(b)}<span class="grow"><b>${esc(t('b_' + b))}</b><small>${esc(t('bd_' + b))}</small>${pays ? `<small class="pays">${esc(pays)}</small>` : ''}</span>${dots}<em>${why === 'max' ? '✓' : c.icon('Coins') + esc(cost)}</em>` : `${c.icon(B_ICON[b])}${dots}<small>${esc(t('b_' + b))}</small><em>${why === 'max' ? '✓' : why === 'tech' ? esc(t('bb_needs')) : `${c.icon('Coins')}${esc(cost)}`}</em>`; // Name und Preis nur am Handy, dort gibt es keinen Hinweis beim Darüberfahren
    // Geht es gerade nicht, aber bald: auf die Bauliste statt eines toten Knopfs
    const soon = why && canPlan(s, i, b), n = planned(s, i, b), mark = n ? `<i class="plan">${c.icon('Hourglass')}${n}</i>` : '';
    if (soon) return cmdBtn(c, label + mark, { t: 'plan', city: i, b }, '', `${t('bq_tip', { why: t('bb_' + why) })} ${tip}`, (wide ? 'bwide' : 'bchip') + ' later' + (x.job?.b === b ? ' busy' : ''));
    return cmdBtn(c, label + mark, { t: 'city', city: i, b }, why ? t('bb_' + why) : '', tip, (wide ? 'bwide' : 'bchip') + (x.job?.b === b ? ' busy' : ''));
  }).join('');
}

/** Eigene Kernstädte in fremder Hand, die größten zuerst. */
export const lostCities = (s: GameState, p: number): number[] =>
  (s.cities ?? []).map((_, i) => i).filter((i) => { const x = s.cities![i].cell; return s.core[x] === p && s.owner[x] !== p && s.owner[x] < s.countries.length; }).sort((a, b) => s.cities![b].pop - s.cities![a].pop);
const LOST_SHOW = 6;
function lostHtml(c: WinCtx): string {
  const { s, esc } = c, all = lostCities(s, s.player);
  if (!all.length) return '';
  return `<h3>${esc(t('cityLost', { n: all.length }))}</h3><ul class="rows lostcities">${all.slice(0, LOST_SHOW).map((i) => {
    const x = s.cities![i], o = s.owner[x.cell];
    return `<li>${flag(c, o)}<span class="grow"><b>${esc(x[c.lang])}</b><small${atWar(s, s.player, o) ? ' class="bad"' : ''}>${esc(t(atWar(s, s.player, o) ? 'cityLostWar' : 'cityLostBy', { c: c.name(o) }))}</small></span><button data-a="goCell" data-v="${x.cell}">${c.icon('MapPin')}${esc(t('cityLostGo'))}</button></li>`;
  }).join('')}</ul>${all.length > LOST_SHOW ? `<p class="hint">${esc(t('cityLostMore', { n: all.length - LOST_SHOW }))}</p>` : ''}`;
}

/** Nachtschicht neben einer laufenden Baustelle: kleiner Knopf mit Preis. */
function nightHtml(c: WinCtx, i: number): string {
  const { s, esc, fmt } = c, why = nightBlock(s, s.player, i);
  if (why !== '' && why !== 'gold') return '';
  return cmdBtn(c, `${c.icon('Moon')}<small>${esc(fmt(nightCost(s, s.player, i)))}</small>`, { t: 'night', city: i }, why ? t('bb_gold') : '', t('nsh_tip', { n: Math.floor(nightLeft(s, i) / 2), v: fmt(nightCost(s, s.player, i)) }), 'night');
}
function cities(c: WinCtx): Paged {
  const { s, esc, fmt } = c, p = s.player;
  const own = citiesOf(s, p).sort((a, b) => s.cities![b].pop - s.cities![a].pop);
  if (!own.length) return { top: '', pages: { towns: hint(c, t('cityNone')) + lostHtml(c) + foundHtml(c), hearts: heartsHtml(c) } };
  const jobs = buildJobs(s, p);
  const row = (i: number) => {
    const x = s.cities![i];
    const cap = s.countries[p].capital === x.cell;
    return `<li class="${i === c.city ? 'open' : ''}">${c.allCities && sorted.indexOf(i) >= CITY_SHOW ? '<span class="art none"></span>' : cityThumb(x, harborCell(s, i) >= 0, { snow: snowy(s, x.cell) })}<button class="link" data-a="openCity" data-v="${i}">${cap ? c.icon('Star') : ''}<b>${esc(x[c.lang])}</b><span class="hint">${esc(t('cityPop', { pop: fmt(x.pop * 1000) }))}${cap ? ', ' + esc(t('cityCapital')) : ''}</span></button>
      ${x.job ? `<span class="job">${esc(t('cityBuild', { b: t('b_' + x.job.b), until: t('until', { date: c.fdate(x.job.done) }) }))}</span>` : ''}${roleTag(c, i)}${grandTag(c, i)}<div class="chips">${cityBuildings(c, i, i === c.city)}</div>${i === c.city ? grandPick(c, i) + rolePick(c, i) + cityExtra(c, i) : ''}</li>`;
  };
  const sorted = own.length > CITY_SHOW ? orderCities(s, own, c.cityOrder) : own, list = c.allCities ? sorted : sorted.slice(0, CITY_SHOW);
  for (const i of own) if (s.cities![i].grow !== undefined && !s.cities![i].charter && !list.includes(i)) list.push(i); // eigene Gründungen immer zeigen
  if (own.includes(c.city) && !list.includes(c.city)) list.unshift(c.city);
  // Schnellbau für große Reiche: größte Stadt, die noch Platz hat
  const quick = BUILDINGS.map((b) => {
    const i = own.find((x) => buildBlock(s, p, x, b) === '');
    const next = i === undefined ? own.find((x) => !s.cities![x].job && !planned(s, x, b) && canPlan(s, x, b)) ?? own.find((x) => canPlan(s, x, b)) : undefined; // sonst vormerken
    const any = i ?? next ?? own.find((x) => !['max', 'coast', 'busy', 'young'].includes(buildBlock(s, p, x, b))) ?? own[0];
    const why = i === undefined && next === undefined ? t('bb_' + (buildBlock(s, p, any, b) || 'gold')) : '';
    return cmdBtn(c, `${artHtml(b)}<b>${esc(t('b_' + b))}</b><i class="gain">${esc(t('bg_' + b, { v: (stepGain(s, p, b) * 100).toLocaleString(c.lang, { maximumFractionDigits: 1 }) }))}</i><small>${any < 0 ? '' : `${c.icon('Coins')}${esc(fmt(buildCost(s, p, any, b)))}<span>${esc(cityName(s, any, c.lang))}</span>`}</small>`, { t: next === undefined ? 'city' : 'plan', city: any, b }, why, `${next === undefined ? '' : t('bq_tip', { why: t('bb_' + buildBlock(s, p, any, b)) }) + ' '}${t('cityAutoB', { b: t('b_' + b) })}: ${cityName(s, any, c.lang)}, ${[t('cost', { v: fmt(buildCost(s, p, any, b)) }), stepPays(c, any, b)].filter(Boolean).join('. ')}`, next === undefined ? '' : 'later');
  }).join('');
  const plans = (s.works ?? []).map((x, at) => `<li>${cmdBtn(c, `${c.icon(B_ICON[x.b])}<span><b>${esc(t('cityWork', { b: t('b_' + x.b), city: cityName(s, x.city, c.lang) }))}</b><small>${c.icon('Coins')}${esc(fmt(buildCost(s, p, x.city, x.b)))}</small></span>${c.icon('X')}`, { t: 'unplan', at }, '', t('bq_drop'))}</li>`).join('');
  // Oben die Ansicht der gewählten Stadt, sonst der Hauptstadt
  const at = own.includes(c.city) ? c.city : own.find((i) => s.cities![i].cell === s.countries[p].capital) ?? own[0], v = s.cities![at];
  const view = `<figure class="cityhead">${cityView(v, harborCell(s, at) >= 0, esc(v[c.lang]), { snow: snowy(s, v.cell) })}<figcaption><b>${esc(v[c.lang])}</b><span>${esc(t('cityPop', { pop: fmt(v.pop * 1000) }))}</span></figcaption><button class="christ" data-a="nameCity" data-v="${at}" title="${esc(t('ctn_t'))}">${c.icon('Feather')}<span>${esc(t('ctn_go'))}</span></button></figure>${bloomHtml(c, at)}`;
  // Was gerade gebaut wird, wo und wie weit es ist
  const works = own.filter((i) => s.cities![i].job).sort((x, y) => s.cities![x].job!.done - s.cities![y].job!.done).map((i) => {
    const x = s.cities![i], b = x.job!.b, left = Math.max(0, x.job!.done - s.day), all = BUILD_DAYS + 60 * (x.b[b] ?? 0);
    return `<li><button class="link" data-a="openCity" data-v="${i}">${c.icon(B_ICON[b])}<span><b>${esc(t('cityWork', { b: t('b_' + b), city: x[c.lang] }))}</b><i class="bar"><i style="width:${Math.round(Math.min(1, Math.max(0.02, 1 - left / all)) * 100)}%"></i></i></span><small>${x.job!.night ? c.icon('Moon') : ''}${esc(t('cityWorkLeft', { n: Math.max(1, left) }))}</small></button>${nightHtml(c, i)}</li>`;
  }).join('');
  const towns = `${view}<p>${esc(t('cityCount', { n: own.length, jobs, max: buildSlots(s, p) }))}${(s.stats[p].cityIncome ?? 0) > 0.005 ? ', ' + esc(t('cityBonus', { v: fmt(s.stats[p].cityIncome!) })) : ''}${bloomSum(c)}</p>${works ? `<ul class="works sites">${works}</ul>${works.includes('class="night') ? hint(c, t('nsh_hint')) : ''}` : ''}${plans ? `<h3>${esc(t('bq', { n: s.works!.length, max: WORK_MAX }))}</h3><ul class="works plans">${plans}</ul>${hint(c, t('bq_hint'))}` : ''}${crewHtml(c)}
    <h3>${esc(t('cityAuto'))}</h3><div class="raise builds">${quick}</div>
    ${grandSummary(c)}${roleSummary(c)}${own.length > CITY_SHOW ? orderHtml(c) : ''}<ul class="cities">${list.map(row).join('')}</ul>${own.length > CITY_SHOW ? `<div class="row"><button data-a="allCities" aria-pressed="${c.allCities}">${esc(t('cityMore', { n: own.length }))}</button></div>` : ''}${lostHtml(c)}${hint(c, t('cityHint', { n: SLOT_CITIES }))}`;
  return { top: '', pages: { towns, guests: tourismHtml(c), hearts: heartsHtml(c), found: foundHtml(c) } };
}

/** Bautrupps anwerben: je Trupp eine Baustelle mehr. */
function crewHtml(c: WinCtx): string {
  const { s, esc, fmt } = c, p = s.player, n = crewsOf(s, p), why = crewBlock(s, p);
  if (why === 'towns' && !n) return ''; // für jede Stadt gibt es schon eine Baustelle
  const btn = why === 'full' ? '' : `<ul class="works plans"><li>${cmdBtn(c, `${c.icon('Hammer')}<span><b>${esc(t('crw_hire'))}</b><small>${c.icon('Coins')}${esc(fmt(crewCost(s, p)))}, ${esc(t('crw_gain'))}</small></span>`, { t: 'crew' }, why && t(why === 'gold' ? 'bb_gold' : 'crw_towns'), t('crw_tip'))}</li></ul>`;
  return `<h3>${esc(t('crw', { n, max: CREW_MAX }))}</h3>${btn}${hint(c, t('crw_hint'))}`;
}

// ---------- Rohstoffe und Handel ----------

/** Alles auf einmal verkaufen, was übrig ist und jemand braucht. */
function spareHtml(c: WinCtx): string {
  const x = sellRemedy(c.s, c.s.player);
  if (!x) return '';
  return `<div class="row"><button data-cmd="${c.esc(JSON.stringify(x.cmds))}" title="${c.esc(t('spareTip'))}">${c.icon('Coins')}${c.esc(t(x.n === 1 ? 'spareAll1' : 'spareAll', { n: x.n, v: c.fmt(-x.cost) }))}</button></div>`;
}

function trade(c: WinCtx): Paged {
  const { s, esc, fmt } = c, p = s.player, st = s.stats[p];
  const others = s.countries.filter((k) => k.alive && k.id !== p).map((k) => k.id).sort((a, b) => relation(s, p, b) - relation(s, p, a) || a - b);
  const rows = RES.map((r) => {
    const have = Math.floor(st.sup?.[r] ?? 0), need = st.dem?.[r] ?? 0, d = surplus(s, p, r);
    const seller = others.find((o) => goodsBlock(s, o, p, r, false) === '');
    const buyer = others.find((o) => goodsBlock(s, p, o, r, true) === '');
    const price = cash(resPrice(s, r));
    const rn = t('res_' + r);
    // Partner und Preis stehen auf dem Knopf, am Handy gibt es keinen Hinweis beim Zeigen
    const deal = (k: string, o?: number) => `<span>${esc(t(k))}</span>${o === undefined ? '' : `<small>${flag(c, o)}${esc(t('tradeDay', { v: price }))}</small>`}`;
    const buy = cmdBtn(c, deal('tradeBuy', seller), { t: 'deal', target: seller ?? 0, r, sell: false }, seller === undefined ? t('tradeNoSeller') : '', seller === undefined ? '' : t('tradeBuyFrom', { r: rn, c: c.name(seller), v: price }));
    const sell = cmdBtn(c, deal('tradeSell', d < 1 ? undefined : buyer), { t: 'deal', target: buyer ?? 0, r, sell: true }, d < 1 ? t('tb_supply') : buyer === undefined ? t('tradeNoBuyer') : '', buyer === undefined ? '' : t('tradeSellTo', { r: rn, c: c.name(buyer), v: price }));
    // Verkaufen geht im Mangel ohnehin nicht: Dort steht dann der Ausbau eigener Vorkommen
    const block = d < 0 && r !== 3 ? mineBlock(s, p, r) : 'enough', pay = fmt(mineCost(s, p));
    const grow = cmdBtn(c, `<span>${esc(t('mineGrow'))}</span><small>${c.icon('Coins')}${esc(pay)}</small>`, { t: 'mine', r }, block === 'gold' ? t('bb_gold') : block === 'none' ? t('mineNone', { r: rn }) : '', t('mineGrowTip', { r: rn, v: pay }));
    const status = r === 3 ? '' : d < 0 ? `<b class="bad">${esc(t('tradeShort', { n: Math.ceil(-d) }))}</b>` : d > 0 ? `<b class="good">${esc(t('tradeSpare', { n: d }))}</b>` : `<b>${esc(t(have || need > 0 ? 'tradeOk' : 'tradeIdle'))}</b>`;
    return `<li>${planHtml('r_' + r)}<span class="grow"><b><span class="res r${r}"></span>${esc(rn)}</b> <span class="hint">${esc(t('tradeHave'))} ${have}${r === 3 ? '' : `, ${esc(t('tradeNeed'))} ${Math.ceil(need)}`}</span><small>${esc(t('resHint_' + r))}</small>${d < 0 && r !== 3 && seller === undefined ? `<small class="bad">${esc([t('tradeNoSeller'), block === 'none' ? t('mineNone', { r: rn }) : ''].filter(Boolean).join(' '))}</small>` : ''}</span>${status}<span class="duo">${buy}${block === 'enough' ? sell : grow}</span></li>`;
  }).join('');
  const pacts = pactsOf(s, p), max = pactSlots(s, p);
  const mine = pacts.map((x) => { const o = x.a === p ? x.b : x.a; return `<li>${capitalPic(s, o)}<span class="grow with">${flag(c, o)}<span class="two"><button class="link" data-a="pick" data-v="${o}">${esc(c.name(o))}</button>${dutyTag(c, o)}</span></span>${pactEarn(s, p, o) < 0.005 ? '' : `<b class="good">+${fmt(pactEarn(s, p, o))}</b>`}${cmdBtn(c, esc(t('pactEnd')), { t: 'cancelTrade', target: o, r: -1 })}</li>`; }).join('');
  const up = pactUpgrade(s, p), better = up ? `<div class="raise pick lands">${cmdBtn(c, `${capitalPic(s, up.by)}${flag(c, up.by)}<b>${esc(c.name(up.by))}</b><small class="gain">+${fmt(up.gain)}</small><small class="out">${esc(t('pactUpFor', { c: c.name(up.out) }))}</small>`, { t: 'tradeUp', out: up.out, by: up.by }, '', t('pactUpTip', { c: c.name(up.by), o: c.name(up.out), v: fmt(up.gain) }) + (pactSwap(s, up.by) < 0 ? '' : '. ' + t('pactOutTip', { c: c.name(up.by), h: c.name(pactSwap(s, up.by)), v: -SWAP_HATE })))}</div>` : '';
  const open = pacts.length >= max ? [] : others.filter((o) => pactBlock(s, p, o) === '').sort((a, b) => s.stats[b].income - s.stats[a].income);
  // Freie Partner zuerst, dazu die besten, die für uns einem anderen kündigen würden
  const free = open.filter((o) => pactSwap(s, o) < 0), taken = open.filter((o) => pactSwap(s, o) >= 0), offers = [...free.slice(0, taken.length ? Math.max(3, 6 - taken.length) : 6), ...taken].slice(0, 6);
  const swap = (o: number) => { const x = pactSwap(s, o); return x < 0 ? '' : `<small class="out">${esc(t('pactOut', { c: c.name(x) }))}</small>`; };
  // gleiche Verträge zusammenfassen
  const deals = new Map<string, { o: number; r: Res; sell: boolean; list: Trade[] }>();
  for (const x of s.trades ?? []) {
    if (x.r < 0 || (x.a !== p && x.b !== p)) continue;
    const sell = x.a === p, o = sell ? x.b : x.a, key = `${o}|${x.r}|${sell}`;
    const e = deals.get(key) ?? { o, r: x.r as Res, sell, list: [] };
    e.list.push(x);
    deals.set(key, e);
  }
  const contracts = [...deals.values()].map((d) => `<li>${planHtml('r_' + d.r)}<span class="grow with">${flag(c, d.o)}<span>${esc(t(d.sell ? 'contractSell' : 'contractBuy', { n: d.list.length, r: t('res_' + d.r), c: c.name(d.o) }))}${dealNote(c, d.list, d.sell)}</span></span>${renewBtn(c, d.o, d.r, cmdBtn(c, esc(t('pactEnd')), { t: 'cancelTrade', target: d.o, r: d.r }, '', leaveTip()))}</li>`).join('');
  const goods = `${bulkHtml(c)}<h3>${esc(t('tradeRes'))}</h3><ul class="rows">${rows}</ul>${spareHtml(c)}${contracts ? `<h3>${esc(t('contracts'))}</h3><ul class="rows">${contracts}</ul>` : ''}${marketHtml(c)}${storeHtml(c)}${hint(c, t('tradeSum', { a: fmt(st.tradeIncome ?? 0), b: fmt(st.tradeCost ?? 0) }))}`;
  const deal = `${tradeNetHtml(c, offers)}<h3>${esc(t('pacts', { n: pacts.length, max }))}</h3>${pacts.length > max ? hint(c, t('pactOver', { max })) : ''}${mine ? `<ul class="rows">${mine}</ul>` : ''}${better ? hint(c, t('pactUp') + (up && pactSwap(s, up.by) >= 0 ? ' ' + t('pactOutTip', { c: c.name(up.by), h: c.name(pactSwap(s, up.by)), v: -SWAP_HATE }) : '')) + better : ''}
    ${offers.length ? `<p class="hint">${esc(t('pactNew'))}</p><div class="raise pick lands">${offers.map((o) => cmdBtn(c, `${capitalPic(s, o)}${flag(c, o)}<b>${esc(c.name(o))}</b>${pactEarn(s, p, o) < 0.005 ? '' : `<small class="gain">+${fmt(pactEarn(s, p, o))}</small>`}${swap(o)}`, { t: 'pact', target: o }, '', pactSwap(s, o) < 0 ? t('pactOffer', { c: c.name(o), v: fmt(pactEarn(s, p, o)) }) : t('pactOutTip', { c: c.name(o), h: c.name(pactSwap(s, o)), v: -SWAP_HATE }))).join('')}</div>` : pacts.length < max ? hint(c, t('pactNone')) : ''}${!taken.length && pacts.length < max ? hint(c, t('pactSwapHint', { a: SWAP_REL, b: SWAP_FRIEND })) : ''}${hint(c, t('pactHint'))}
    ${dutyHtml(c)}`;
  return { top: '', pages: { goods, deals: deal, firms: firmHtml(c) + roadHtml(c), power: squeezeHtml(c) + straitHtml(c), money: bubbleHtml(c) + loanHtml(c) } };
}

// ---------- Staat ----------

/** Zweite Zeile einer Wahl: was sie gegenüber heute am Tag ausmacht. Leer, wenn sich weder Gold noch Rekruten ändern. */
function shiftHtml(c: WinCtx, from: Fx, to: Fx): string {
  const x = lawShift(c.s, c.s.player, from, to), sign = (v: number) => (v > 0 ? '+' : '−'), out: string[] = [];
  if (Math.abs(x.gold) >= 0.005) out.push(t('lsh_gold', { v: sign(x.gold) + c.fmt(Math.abs(x.gold)) }));
  if (Math.abs(x.men) >= 100) out.push(t('lsh_men', { v: sign(x.men) + c.fmt(Math.abs(x.men)) }));
  if (!out.length) return '';
  if (from.stab && x.stab) out.push(t('lsh_stab', { v: signed(x.stab) })); // sonst steht die Zahl schon in der Zeile darüber
  const all = [x.gold, x.men, from.stab ? x.stab : 0], up = all.some((v) => v > 0), down = all.some((v) => v < 0); // gemischt: weder grün noch rot
  return `<small class="shift ${up && down ? '' : up ? 'good' : 'bad'}">${c.esc(t('lsh', { x: out.join(', ') }))}</small>`;
}
function state(c: WinCtx): Paged {
  const { s, esc, fmt } = c, p = s.player, k = s.countries[p];
  const now = Math.round(k.stab ?? 60), tg = stabTarget(s, p);
  const wait = (k.nextPolicy ?? 0) > s.day ? t('policyWait', { date: c.fdate(k.nextPolicy) }) : '';
  const parts = tg.parts.length < 2 ? '' : tg.parts.map((x) => `<span class="fx ${x.v > 0 ? 'good' : 'bad'}">${esc(t('sp_' + x.key))} ${signed(x.v)}</span>`).join(' ');
  const policy = (key: 'tax' | 'draft', table: Record<string, Fx>) => `<h3>${esc(t(key))}</h3><div class="row">${[-1, 0, 1].map((v) => cmdBtn(c, `${planHtml(`${key}_${v}`)}<span><b>${esc(t(`${key}_${v}`))}</b><small>${esc(fxText(table[String(v)]) || t('fxNone'))}</small>${shiftHtml(c, table[String(k[key] ?? 0)], table[String(v)])}</span>`, { t: key, v } as Command, (k[key] ?? 0) === v ? '' : wait, '', 'opt', (k[key] ?? 0) === v)).join('')}</div>`;
  const cwait = (k.nextCourse ?? 0) > s.day ? t('policyWait', { date: c.fdate(k.nextCourse) }) : '';
  const cost = courseCost(s, p);
  const course = COURSE_IDS.map((id) => {
    const on = (k.course ?? 'balance') === id;
    return cmdBtn(c, `${planHtml('c_' + id)}<span><b>${esc(t('c_' + id))}</b><small>${esc(fxText(COURSES[id]) || t('fxNone'))}</small>${on ? '' : shiftHtml(c, COURSES[k.course ?? 'balance'], COURSES[id])}</span>`, { t: 'course', id }, on || canCourse(s, p, id) ? '' : cwait || t('bb_gold'), '', 'opt', on);
  }).join('');
  const top = `<div class="now"><b>${c.icon('Heart')}${esc(t(now === Math.round(tg.value) ? 'stabHold' : 'stabNow', { v: now, t: tg.value }))}</b>${bar(now / 100, now < 40 ? 'low' : now >= 60 ? 'ok' : '')}</div><p>${parts}</p>`;
  const aid = stabAid(s, p), help = aid ? `<div class="stabaid">${c.icon('Lightbulb')}<p><b>${esc(t('sth', { x: t('sp_' + aid.part) }))}</b> ${esc(t(aid.key))} <button class="link" data-a="help" data-v="${helpIndex(aid.topic)}">${esc(t('sth_more'))}</button></p></div>` : '';
  const laws = `${policy('tax', TAX)}${policy('draft', DRAFT)}${wait ? hint(c, wait) : ''}
    <h3>${esc(t('course'))}</h3><div class="row">${course}</div>${hint(c, t('courseCost', { v: fmt(cost) }) + (cwait ? ' ' + cwait : ''))}${occupationHtml(c)}`;
  return { top, pages: { rule: help + coupHtml(c) + moodHtml(c, now) + (s.cities ? hint(c, t('trustHint') + ' ' + t('habitHint')) : '') + phoenixHtml(c) + handsHtml(c) + goldenHtml(c) + lotsHtml(c) + electionHtml(c) + factionHtml(c, fxText) + cabinetHtml(c) + deputyHtml(c, guideHtml(c)), purse: budgetHtml(c), laws, house: houseHtml(c), name: fameHtml(c) + shieldHtml(c) + petHtml(c) + reelsHtml(c) + guestsHtml(c) } };
}

// ---------- Militär ----------

export const U_ICON: Record<UnitKind, string> = { inf: 'Users', mtn: 'Mountain', art: 'Crosshair', tank: 'Truck', fleet: 'Ship' };
export const K_ICON: Record<StrikeKind, string> = { air: 'Plane', missile: 'Rocket', nuke: 'Radiation' };

/** Warum sich eine Gattung nicht aufstellen lässt ('' = geht). */
export function unitWhy(s: GameState, kind: UnitKind): string {
  const p = s.player, u = UNITS[kind];
  if (u.tech && !hasTech(s, p, u.tech)) return t('uNeedTech', { tech: t('tech_' + u.tech) });
  if (!canRecruitKind(s, p, kind)) return t('uNeedPort');
  return '';
}

const GEN_ART: Record<(typeof TRAITS)[number], string> = { attack: 'tank', defence: 'fort', march: 'trek', siege: 'art', morale: 'triumph' };
/** Knöpfe zum Aufstellen eines Generals, wenn genau eine eigene Armee ohne General gewählt ist. */
export function generalPicker(c: Pick<WinCtx, 's' | 'esc' | 'fmt' | 'icon'>, id: number): string {
  const { s, esc, fmt } = c, p = s.player;
  const ok = canAppoint(s, p, id), full = generalCount(s, p) >= generalSlots(s, p);
  const why = ok ? '' : full ? t('generals', { n: generalCount(s, p), max: generalSlots(s, p) }) : t('bb_gold');
  return `<h3>${esc(t('genAppoint', { v: fmt(generalCost(s, p)) }))}</h3><div class="raise gens">${TRAITS.map((x) => `<button ${ok ? '' : 'disabled'} title="${esc([why, gift(x)].filter(Boolean).join(' · '))}" data-cmd="${esc(JSON.stringify({ t: 'general', id, trait: x }))}">${artHtml(GEN_ART[x])}<b>${esc(t('gt_' + x))}</b><small>${esc(gift(x))}</small></button>`).join('')}</div>`;
}

/** Fehlt nur die Technologie, startet ein Tipp gleich ihre Forschung (samt Vorstufen). */
function teach(c: WinCtx, tech: string | undefined, i: number): string | null {
  const { s, esc } = c, k = s.countries[s.player];
  if (!tech || hasTech(s, s.player, tech)) return null;
  const on = k.research?.id === tech || k.resQueue?.includes(tech);
  return on ? `<button disabled data-v="${i}">${esc(t(k.research?.id === tech ? 'uResOn' : 'uResNext'))}</button>` : cmdBtn(c, `${c.icon('FlaskConical')}<span>${esc(t('resGo'))}<small>${esc(t('tech_' + tech))}</small></span>`, { t: 'research', id: tech, after: true }, '', t('uNeedTech', { tech: t('tech_' + tech) }), 'teach');
}
function military(c: WinCtx): Paged {
  const { s, esc, fmt } = c, p = s.player, k = s.countries[p];
  const size = Math.min(ARMY_SIZE, Math.max(0, Math.floor(k.manpower))) || ARMY_SIZE;
  const units = UNIT_KINDS.map((u, i) => {
    const why = unitWhy(s, u) || (k.manpower < MIN_RECRUIT ? t('bb_men') : ''), cost = recruitCost(s, p, size, u);
    return `<li>${artHtml(u)}<span class="grow"><b>${esc(t('u_' + u))}</b> <span class="hint">${esc(t('uHave', { n: s.armies.reduce((n, a) => n + (a.owner === p && (a.kind ?? 'inf') === u ? 1 : 0), 0) }))}</span><small>${esc(t('ud_' + u))}</small><small class="paytag">${esc(t('unit_pay', { v: fmt(unitPay(s, p, u, size)) }))}</small>${traitsHtml(c, u)}</span>${teach(c, UNITS[u].tech, i) ?? `<button data-a="recruitKind" data-v="${i}" ${why || k.treasury < cost ? 'disabled' : ''} title="${esc(why || (k.treasury < cost ? t('bb_gold') : ''))}">${why ? esc(why) : `<span>${esc(t('raise'))}<small class="price">${esc(t('cost', { v: fmt(cost) }))}</small></span>`}</button>`}</li>`;
  }).join('');
  const gens = s.armies.filter((a) => a.owner === p && a.gen).map((a) => `<li>${portraitHtml(a.gen!.name, a.gen!.trait, generalLevel(a.gen!.xp))}<button class="link grow" data-a="selArmy" data-v="${a.id}"><b>${esc(a.gen!.name)}</b> <span class="hint">${esc(gifts(a.gen!).join(', '))}</span></button><span>${esc(t('genLevel', { n: generalLevel(a.gen!.xp) }))}</span></li>`).join('') + captiveRows(c);
  const picked = [...c.armies].map((id) => s.armies.find((a) => a.id === id)).filter((a) => a && a.owner === p);
  const count: Record<StrikeKind, string> = { air: `${k.air ?? 0} / ${airCap(s, p)}`, missile: `${k.missiles ?? 0} / ${MISSILE_MAX}`, nuke: `${k.nukes ?? 0} / ${NUKE_MAX}` };
  const need: Record<StrikeKind, string> = { air: 'flight', missile: 'missiles', nuke: 'nuclear' };
  const war = enemiesOf(s, p).length > 0;
  const arms = STRIKES.map((w, i) => {
    const b = weaponBlock(s, p, w), why = b ? t('wb_' + b, { tech: t('tech_' + need[w]) }) : '';
    const n = w === 'air' ? k.air ?? 0 : w === 'missile' ? k.missiles ?? 0 : k.nukes ?? 0;
    const ready = w === 'air' ? k.airReady ?? 0 : k.msReady ?? 0;
    const no = !n ? t('sb_none') : !war ? t('sb_peace') : ready > s.day ? t('sb_wait', { date: c.fdate(ready) }) : '';
    return `<li>${artHtml(w)}<span class="grow"><b>${esc(t('k_' + w))}</b> <span class="hint">${count[w]}</span><small>${esc(t('kd_' + w))}</small></span>${(b === 'tech' ? teach(c, need[w], i) : null) ?? cmdBtn(c, `<span>${esc(t('tradeBuy'))}<small class="price">${esc(t('cost', { v: fmt(weaponCost(s, p, w)) }))}</small></span>`, { t: 'weapon', kind: w }, why)}${n ? `<button class="war" data-a="aim" data-v="${i}" ${no ? 'disabled' : ''} title="${esc(no)}">${c.icon('Crosshair')}${esc(t(w === 'air' ? 'aimAir' : w === 'missile' ? 'aimMissile' : 'aimNuke'))}</button>` : ''}</li>`;
  }).join('');
  const top = (k.blockade ?? 0) > 0.005 ? hint(c, t('blockaded', { v: Math.round(k.blockade! * 100) }), 'bad') : '';
  // Söldner sind keine eigene Gattung, stehen aber dort, wo man Truppen sucht
  const pay = mercCost(s, p), free = mercsAvailable(s, p), poor = k.treasury < pay;
  const mercs = `<li>${artHtml('merc')}<span class="grow"><b>${esc(t('u_merc'))}</b> <span class="hint">${esc(t('mercsFree', { n: free, max: MERC_POOL }))}</span><small>${esc(t('mercHint'))}</small><small class="paytag">${esc(t('unit_pay', { v: fmt(unitPay(s, p, 'inf', MERC_SIZE, true)) }))}</small></span><button data-a="mercs" ${free < 1 || poor ? 'disabled' : ''} title="${esc(free > 0 && poor ? t('bb_gold') : '')}">${free < 1 ? esc(t('raiseFrom', { date: c.fdate(nextMercDay(s, p)) })) : `<span>${esc(t('mercHire'))}<small class="price">${esc(t('cost', { v: fmt(pay) }))}</small></span>`}</button></li>`;
  // Ohne eigene Armee gibt es nichts zu befehligen: Dann steht das Aufstellen vor den Befehlen
  const bare = bareLand(s), raise = `<h3>${esc(t('st_raise'))}</h3>${bare ? `<p class="hint bad">${esc(t(bare === 'raise' ? 'mil_bare' : 'sit_noArmy_' + bare))}</p>` : ''}${traitsKey(c)}<ul class="rows">${bare === 'men' ? mercs + units : units + mercs}</ul>`;
  const forces = `${bare ? raise : ''}${staffHtml(c)}${standingHtml(c)}${bare ? '' : raise}${hint(c, t('combined'))}
    <h3>${esc(t('generals', { n: generalCount(s, p), max: generalSlots(s, p) }))}</h3>${gens ? `<ul class="rows">${gens}</ul>` : hint(c, t('genNone'))}${picked.length === 1 && !picked[0]!.gen ? generalPicker(c, picked[0]!.id) : ''}${hint(c, t('genHint'))}${fillHtml(c)}${restHtml(c)}${loreHtml(c)}`;
  return { top, pages: { forces, dragon: dragonHtml(c), plans: schemeHtml(c) + beachHtml(c) + ringHtml(c) + drillHtml(c), works: wallHtml(c) + baseHtml(c) + forgeHtml(c), arms: `<h3>${esc(t('weapons'))}</h3><ul class="rows">${arms}</ul>` } };
}

// ---------- Geheimdienst ----------

/** Kleines Bild der Hauptstadt eines Landes, ohne Stadt ein Dorf. */
export function capitalPic(s: GameState, x: number): string {
  const i = seatOf(s, x);
  return i < 0 ? artHtml('farm') : cityThumb(s.cities![i], harborCell(s, i) >= 0, { snow: snowy(s, s.cities![i].cell) });
}

/** Was ein Auftrag in genau diesem Land bringt. */
function lootText(c: WinCtx, target: number, op: (typeof SPY_OPS)[number]): string {
  const { s } = c, x = spyLoot(s, s.player, target);
  if (op === 'steal') return x.techs.length ? t(x.techs.length === 1 ? 'agx_tech1' : 'agx_tech', { n: x.techs.length, x: t('tech_' + x.techs[0]) }) : t('agx_gold', { v: c.fmt(x.gold) });
  if (op === 'sabotage') { const r = s.countries[target].research; return [t(x.works ? 'agx_works' : 'agx_works0', { n: x.works }), r ? t('agx_lab', { x: t('tech_' + r.id) }) : ''].filter(Boolean).join(' '); }
  return op === 'unrest' ? t('agx_stab', { a: Math.round(x.stab[0]), b: Math.round(x.stab[1]) }) : t(x.near ? 'agx_near' : 'agx_near0', { n: x.near });
}
function spy(c: WinCtx): Paged {
  const { s, esc, fmt } = c, p = s.player, k = s.countries[p];
  const cost = spyCost(s, p);
  const target = c.sel >= 0 && c.sel !== p && s.countries[c.sel].alive ? c.sel : -1;
  const near = [...new Set([...enemiesOf(s, p), ...ranking(s).slice(0, 5).map((r) => r.id), ...s.stats[p].neighbors])].filter((x) => x !== p && x !== NONE && s.countries[x]?.alive).slice(0, 12);
  const booty = (x: number) => spyLoot(s, p, x).techs.length;
  const tile = (x: number, loot: boolean) => `<button data-a="spyPick" data-v="${x}" aria-pressed="${x === target}">${capitalPic(s, x)}${flag(c, x)}<b>${esc(c.name(x))}</b>${loot && booty(x) ? `<small class="gain">${c.icon('FlaskConical')}${booty(x)}</small>` : ''}</button>`;
  const pick = (loot: boolean) => `<h3>${esc(t('spyPick'))}</h3><div class="raise pick lands">${(target >= 0 && !near.includes(target) ? [...near.slice(0, 11), target] : near).map((x) => tile(x, loot)).join('')}</div>${loot && near.some(booty) ? hint(c, t('agx_key')) : ''}`;
  let body = '';
  if (k.spy) body = `<div class="now"><b>${c.icon('Eye')}${esc(t('spyRun', { op: t('op_' + k.spy.op), c: c.name(k.spy.target), date: c.fdate(k.spy.done) }))}</b>${bar(1 - (k.spy.done - s.day) / 45)}</div>${spyMap(c, k.spy.target, 1 - (k.spy.done - s.day) / 45)}`;
  else if ((k.spyNext ?? 0) > s.day) body = hint(c, t('spyWait', { date: c.fdate(k.spyNext) }), 'warn');
  const chance = target < 0 ? 0 : spyChance(s, p, target);
  // Ohne Ziel trotzdem zeigen, welche Aufträge es gibt
  const ops = target < 0 ? `${hint(c, t('spyNoTarget'))}<ul class="rows">${SPY_OPS.map((op) => `<li>${planHtml('op_' + op)}<span class="grow"><b>${esc(t('op_' + op))}</b><small>${esc(t('opd_' + op))}</small></span></li>`).join('')}</ul>` : `<div class="dossier">${capitalPic(s, target)}${flagHtml(s.countries[target], 'huge')}<div><b>${esc(c.name(target))}</b><span>${esc(t('spyChance', { v: Math.round(chance * 100) }))}</span>${bar(chance, chance >= 0.6 ? 'ok' : chance < 0.4 ? 'low' : '')}<small>${esc(t('techCount'))}: ${s.countries[target].techs?.length ?? 0}, ${esc(t('stab'))}: ${Math.round(s.countries[target].stab ?? 60)}</small></div></div><ul class="rows">${SPY_OPS.map((op) => `<li>${planHtml('op_' + op)}<span class="grow"><b>${esc(t('op_' + op))}</b><small>${esc(t('opd_' + op))}</small><small class="paytag">${esc(lootText(c, target, op))}</small></span>${cmdBtn(c, esc(t('spyGo')), { t: 'spy', target, op }, canSpy(s, p, target) ? '' : k.spy ? t('spyRun', { op: t('op_' + k.spy.op), c: c.name(k.spy.target), date: c.fdate(k.spy.done) }) : (k.spyNext ?? 0) > s.day ? t('spyWait', { date: c.fdate(k.spyNext) }) : t('bb_gold'))}</li>`).join('')}</ul>`;
  return { top: '', pages: { tasks: `${body}${agentHtml(c)}${hint(c, t('spyIntro', { v: fmt(cost) }))}${pick(true)}${ops}`, upset: `${s.upset ? '' : pick(false)}${upsetHtml(c)}` } };
}

// ---------- Weltrat ----------

function council(c: WinCtx): Paged {
  const { s, esc, fmt } = c, p = s.player, k = s.countries[p], m = s.council;
  let now: string;
  if (m) {
    const v = tally(s), sum = Math.max(1, v.yes + v.no);
    const no = !m.vote ? t('sit_council') : Math.abs(m.lobby ?? 0) >= 3 ? '3 / 3' : k.treasury < lobbyCost(s, p) ? t('bb_gold') : '';
    const tip = voteCounsel(s), push = lobbyCounsel(s);
    now = `<div class="now"><b>${c.icon('Vote')}${esc(motionName(m.kind, m.target, c.name))}</b><span class="hint">${esc(t('md_' + m.kind))}. ${esc(t('councilNow', { date: c.fdate(m.until) }))}.</span>${bar(v.yes / sum, v.yes > v.no ? 'ok' : 'low')}<span>${esc(t('votes', { yes: v.yes, no: v.no }))}. ${esc(t('yourVotes', { n: votesOf(s, p) }))}</span></div>
      ${tip ? `<p class="hint">${esc(t(tip.yes ? 'gv_yes' : 'gv_no'))} ${esc(t(`gv_${m.kind}_${tip.why}`))}${push ? ` ${esc(t('gv_push', { n: push.n, g: fmt(push.cost) }))}` : ''}</p>` : ''}
      <div class="row">${cmdBtn(c, esc(t('voteYes')), { t: 'vote', yes: true }, '', '', '', m.vote === 1)}${cmdBtn(c, esc(t('voteNo')), { t: 'vote', yes: false }, '', '', '', m.vote === -1)}${cmdBtn(c, `${c.icon('Coins')}${esc(t('lobby', { v: fmt(lobbyCost(s, p)) }))}`, { t: 'lobby' }, no, t('lobbyHint'))}</div>${hint(c, t('lobbyHint'))}`;
  } else now = hint(c, t('councilNext', { date: c.fdate(Math.max(s.day, s.nextMotion ?? 300)) }) + '. ' + t('yourVotes', { n: votesOf(s, p) }));
  const act = (s.resolutions ?? []).map((r) => `<li>${planHtml('mo_' + r.kind)}<span class="grow"><b>${esc(motionName(r.kind, r.target, c.name))}</b><small>${esc(t('md_' + r.kind))}</small></span><span class="hint">${esc(t('until', { date: c.fdate(r.until) }))}</span></li>`).join('');
  const from = Math.max(150, (s.nextMotion ?? 300) - 300);
  const sel = c.sel >= 0 && s.countries[c.sel].alive ? c.sel : -1;
  const poor = k.treasury < motionCost(s, p); // fehlt das Gold, hilft auch kein Ziel
  const list = MOTIONS.map((kind) => {
    const tg = needsTarget(kind) ? (kind === 'sanction' && sel === p ? -1 : sel) : -1;
    const ok = canPropose(s, p, kind, tg);
    const why = ok ? '' : m ? t('councilNow', { date: c.fdate(m.until) }) : s.day < from ? t('proposeWait', { date: c.fdate(from) }) : poor ? t('bb_gold') : needsTarget(kind) && tg < 0 ? t('proposeHint') : (s.resolutions ?? []).some((r) => r.kind === kind && r.target === tg) ? t('tb_have') : t('bb_gold');
    return `<li>${planHtml('mo_' + kind)}<span class="grow"><b>${esc(motionName(kind, tg, c.name))}</b><small>${esc(t('md_' + kind))}</small></span>${cmdBtn(c, esc(t('mo_go')), { t: 'motion', kind, target: tg }, why)}</li>`;
  }).join('');
  // Ziel gleich hier wählen: Am Handy verdeckt das Fenster die Karte
  const near = m ? '' : targetRow(c, fitting(c, true, (x) => canPropose(s, p, 'sanction', x)));
  const v = tally(s), all = s.countries.reduce((n, x) => n + (x.alive ? votesOf(s, x.id) : 0), 0);
  const hall = `${plenaryHtml(all, votesOf(s, p), m ? { yes: v.yes, no: v.no, mine: m.vote ?? 0 } : undefined)}${coldHtml(c)}${now}${gearsHtml(c)}<h3>${esc(t('councilActive'))}</h3>${act ? `<ul class="rows">${act}</ul>` : hint(c, t('councilNone'))}
    <h3>${esc(t('propose', { v: fmt(motionCost(s, p)) }))}</h3>${m ? hint(c, t('propose_busy', { date: c.fdate(m.until) })) : s.day < from ? hint(c, t('proposeWait', { date: c.fdate(from) })) : poor ? hint(c, t('propose_poor', { v: fmt(motionCost(s, p)), h: fmt(Math.max(0, k.treasury)) })) : near ? hint(c, t('proposePick')) + near : hint(c, t('proposeHint'))}<ul class="rows">${list}</ul>`;
  return { top: '', pages: { hall, mail: mailHtml(c), powers: concertHtml(c), union: leagueHtml(c, fxText) } };
}

// ---------- Weltwunder ----------

function wonders(c: WinCtx): string {
  const { s, esc, fmt } = c, p = s.player, k = s.countries[p];
  const cost = fmt(wonderCost(s, p));
  // Oben steht, was gebaut wird oder zu haben ist, unten, was schon vergeben ist
  const place = (id: (typeof WONDERS)[number]['id']): number => { const o = wonderOwner(s, id); return k.wonder?.id === id ? 0 : o === p ? 3 : o >= 0 ? 4 : wonderBlock(s, p, id) === 'tech' ? 2 : 1; };
  const rows = [...WONDERS].sort((a, b) => place(a.id) - place(b.id)).map((w) => {
    const o = wonderOwner(s, w.id), mine = k.wonder?.id === w.id, b = wonderBlock(s, p, w.id);
    const rival = s.countries.filter((x) => x.id !== p && x.alive && x.wonder?.id === w.id).sort((x, y) => x.wonder!.done - y.wonder!.done)[0];
    const right = o >= 0 ? `<b class="${o === p ? 'good' : ''}">${esc(o === p ? t('wonderYou') : t('wonderBy', { c: c.name(o) }))}</b>`
      : mine ? `<b>${esc(t('wonderUntil', { date: c.fdate(k.wonder!.done) }))}</b>`
      : b === 'tech' ? teach(c, w.tech, 0) ?? '' : cmdBtn(c, esc(t('wonderBuild', { v: cost })), { t: 'wonder', id: w.id }, b ? t('wob_' + b, { tech: t('tech_' + w.tech), v: cost }) : '');
    // Wer zu spät dran ist, soll es sehen, bevor das Gold weg ist
    const late = o < 0 && rival && rival.wonder!.done <= (mine ? k.wonder!.done : s.day + WONDER_DAYS) ? t(mine ? 'wonderBehind' : 'wonderLate', { c: c.name(rival.id), date: c.fdate(rival.wonder!.done) }) : '';
    const note = o < 0 ? [b === 'tech' && !mine ? t('wob_tech', { tech: t('tech_' + w.tech) }) : '', rival && !late ? t('wonderRivalAt', { c: c.name(rival.id), date: c.fdate(rival.wonder!.done) }) : ''].filter(Boolean).join(', ') : '';
    const left = mine ? Math.max(0, Math.min(1, 1 - (k.wonder!.done - s.day) / WONDER_DAYS)) : 0;
    return `<li class="${o === p ? 'mine' : mine ? 'now' : ''}">${artHtml(w.id)}${o >= 0 ? flagHtml(s.countries[o]) : ''}<span class="grow"><b>${esc(t('wo_' + w.id))}</b><small>${fxHtml(w.fx, c)}</small>${note ? `<small>${esc(note)}</small>` : ''}${late ? `<small class="bad">${esc(late)}</small>` : ''}</span>${mine ? bar(left) : ''}${right}</li>`;
  }).join('');
  // Warum sind alle Knöpfe grau? Der Sparstand steht oben, mit der Zeit, die es beim jetzigen Überschuss noch dauert
  const goal = wonderCost(s, p), left = dayNet(s, p), days = left > 0 ? Math.ceil((goal - k.treasury) / left) : 0;
  const save = !k.wonder && k.treasury < goal && WONDERS.some((w) => wonderOwner(s, w.id) < 0)
    ? `<div class="now pic">${artHtml('goldport')}<b>${esc(fmt(wholeGold(k.treasury)) === cost ? t('wonderAlmost', { v: fmt(Math.max(1, goal - k.treasury)) }) : t('wonderSave', { v: cost, have: fmt(wholeGold(Math.max(0, k.treasury))) }))}</b>${bar(Math.max(0, k.treasury) / goal)}<span class="hint">${esc(days > 0 ? t(days > 3650 ? 'wonderSaveLong' : left <= (s.fillPay ?? 0) ? 'wonderSaveFill' : 'wonderSaveDays', { n: span(days, true) }) : t('wonderSaveNo'))}</span></div>` : '';
  return `${s.bazaar?.lot ? bazaarHtml(c) : ''}${save}${hint(c, t('wonderHint'))}<ul class="rows gallery">${rows}</ul>${s.bazaar?.lot ? '' : bazaarHtml(c)}`;
}

// ---------- Aufträge und Erfolge ----------

/** Themen der Erfolge und die Symbole, die dazugehören. */
const ACH_GROUPS: [string, string[]][] = [['war', ['swords', 'medal', 'flag', 'shield', 'tank', 'plane', 'ship', 'anchor', 'inf']], ['build', ['building', 'trade', 'coins', 'gear']], ['mind', ['flask', 'rocket']], ['state', ['star', 'crown', 'heart', 'handshake', 'globe', 'eye']]];
/** Erfolge, deren Symbol nicht zum Thema passt. */
const ACH_OTHER: Record<string, string> = { southpole: 'flask', cityTaker: 'swords', missions: 'star' };
export const A_ICON: Record<string, string> = { swords: 'Swords', flag: 'Flag', building: 'Building2', flask: 'FlaskConical', star: 'Star', rocket: 'Rocket', trade: 'ArrowLeftRight', handshake: 'Handshake', crown: 'Crown', heart: 'Heart', ship: 'Ship', tank: 'Truck', plane: 'Plane', eye: 'Eye', globe: 'Earth', medal: 'Medal', coins: 'Coins', anchor: 'Anchor', gear: 'Settings', shield: 'Shield', inf: 'Users' };

export const missionName = (id: string, goal: string) => t('mi_' + id, { n: goal });
/** Stand vor dem Ziel: Rundet er auf denselben Wert, stünde „1,1 / 1,1“ bei einer Aufgabe, die noch offen ist. */
export const almost = (have: number, goal: number, fmt: (v: number) => string): string =>
  have < goal && fmt(have) === fmt(goal) && goal < 1e4 ? (Math.floor(have * 100) / 100).toLocaleString(lang() === 'de' ? 'de-DE' : 'en-US', { maximumFractionDigits: 2 }) : fmt(have);
/** Erfolge je Thema: so viele sind zu sehen, bevor man das Thema aufklappt */
const ACH_PEEK = 6, achOpen = new Set<number>();
export const openAch = (g: number): void => { if (!achOpen.delete(g)) achOpen.add(g); };
function missions(c: WinCtx): Paged {
  const { s, esc, fmt } = c;
  const wait = (s.missionSwap ?? 0) > s.day ? t('swapWait', { date: c.fdate(s.missionSwap) }) : '';
  const list = (s.missions ?? []).map((m, i) => {
    const { have, goal } = missionProgress(s, m), r = missionDef(m.id).reward;
    return `<li>${missionHtml(m.id) || c.icon('Target')}<span class="grow"><b>${esc(missionName(m.id, fmt(goal)))}</b><small>${esc(almost(have, goal, fmt))} / ${esc(fmt(goal))}, ${esc(t('rw_' + r, { v: fmt(missionGold(s)) }))}</small>${bar(have / Math.max(1e-9, goal), 'ok')}${strideHtml(c, strideFor(s, m.id))}</span>${cmdBtn(c, esc(t('swap')), { t: 'swapMission', i }, wait)}</li>`;
  }).join('');
  const got = ACHIEVEMENTS.filter((a) => c.achieved.has(a.id)).length;
  const way = (a: (typeof ACHIEVEMENTS)[number]): number => (a.goal && a.have && !c.achieved.has(a.id) ? Math.min(1, a.have(s, s.player) / a.goal) : 0);
  const card = (a: (typeof ACHIEVEMENTS)[number]) => {
    const on = c.achieved.has(a.id), w = way(a);
    return `<li class="${on ? 'on' : ''}" title="${esc(t('ad_' + a.id))}">${medalHtml(a.id, a.icon, c.icon(A_ICON[a.icon]), on)}<span><b>${esc(t('a_' + a.id))}</b><small>${esc(t('ad_' + a.id))}</small>${w ? `<span class="toward">${bar(w)}<small>${esc(fmt(Math.min(a.goal!, a.have!(s, s.player))))} / ${esc(fmt(a.goal!))}</small></span>` : ''}</span></li>`;
  };
  const near = ACHIEVEMENTS.filter((a) => way(a) >= 0.3).sort((a, b) => way(b) - way(a)).slice(0, 3);
  // Nach Themen geordnet, Erreichtes steht vorn
  const ach = ACH_GROUPS.map(([id, icons], g) => {
    const all = ACHIEVEMENTS.filter((a) => icons.includes(ACH_OTHER[a.id] ?? a.icon)), have = all.filter((a) => c.achieved.has(a.id));
    const line = [...have, ...all.filter((a) => !c.achieved.has(a.id)).sort((a, b) => way(b) - way(a))], few = line.length > ACH_PEEK + 2;
    const cards = (few && !achOpen.has(g) ? line.slice(0, ACH_PEEK) : line).map(card).join('');
    return `<h4 class="achhead"><span>${esc(t('ag_' + id))}</span>${bar(have.length / Math.max(1, all.length), 'ok')}<small>${have.length} / ${all.length}</small></h4><ul class="ach">${cards}</ul>${few ? `<button class="wide" data-a="achAll" data-v="${g}" aria-expanded="${achOpen.has(g)}">${esc(achOpen.has(g) ? t('sit_less') : t('prc_all', { n: line.length }))}</button>` : ''}`;
  }).join('');
  const aims = `${goalHtml(c)}${finaleHtml(c)}${ambitionHtml(c)}<h3>${esc(t('missions'))} · ${esc(t('missionsDone', { n: s.missionsDone ?? 0 }))}</h3>${list ? `<ul class="rows">${list}</ul>` : `<div class="now pic">${artHtml('warplan')}<b>${esc(t('miSoon'))}</b><span class="hint">${esc(t('miSoonText'))}</span></div>`}${eraHtml(c, fxText)}`; // laufende Aufträge vor der Epoche: Hier gibt es gleich etwas zu tun
  const medals = `${findBook(c)}<h3>${esc(t('achievements', { n: got, max: ACHIEVEMENTS.length }))}</h3>${near.length ? `<h4 class="achhead"><span>${esc(t('achNear'))}</span></h4><ul class="ach">${near.map(card).join('')}</ul>` : ''}${ach}${hint(c, t('achHint'))}`;
  return { top: '', pages: { saga: sagaHtml(c, (id) => WINDOWS.indexOf(id as WindowId)), aims: (s.cities ? meteorHtml(c) + pirateHtml(c) + grumHtml(c) : '') + aims + (s.cities ? oracleHtml(c) : ''), ideas: s.cities ? ideasHtml(c, true) : '', path: nationHtml(c), play: practiceHtml(c), medals: albumPage(c) + medals } };
}

const BODY: Record<WindowId, (c: WinCtx) => string | Paged> = { research, cities, trade, state, military, spy, council, wonders, missions };
export const W_ICON: Record<WindowId, string> = { research: 'FlaskConical', cities: 'Building2', trade: 'ArrowLeftRight', state: 'Scale', military: 'Swords', spy: 'Eye', council: 'Vote', wonders: 'Star', missions: 'ListChecks' };

export const W_ART: Record<WindowId, string> = { research: 'lab', cities: 'factory', trade: 'port', state: 'university', military: 'tank', spy: 'spy', council: 'summit', wonders: 'expo', missions: 'mtn' };

/** Sprungleiste für lange Fenster: ein Knopf je Überschrift, ohne Zähler und Zusätze. */
function jumpBar(body: string): string {
  const heads = [...body.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map((m) => m[1].replace(/<[^>]*>/g, '').replace(/\s*(\(|, |:).*$/, '').trim());
  return heads.length < 5 ? '' : `<nav class="jump">${heads.map((h, i) => `<button data-a="jump" data-v="${i}">${h}</button>`).join('')}</nav>`;
}
/** Steht auf dieser Seite etwas, das nicht warten sollte? */
const urgent = (html: string): boolean => /class="(demand|hint (bad|warn))[ "]/.test(html);
export function windowHtml(id: WindowId, c: WinCtx, want?: PageId): string {
  const { made: raw, show } = holdPics(() => BODY[id](c));
  let body: string, nav: string, first = true, lead: WindowId | 'saga' = id;
  if (typeof raw === 'string') { body = raw; nav = jumpBar(raw); }
  else {
    const list = (Object.keys(raw.pages) as PageId[]).filter((x) => raw.pages[x]), on = pickPage(list, want);
    first = on === list[0] || (list[0] === 'saga' && on === 'aims'); lead = on === 'saga' ? on : id; // der Einführungssatz gilt dem ganzen Fenster und steht nur vorn
    body = raw.top + (raw.pages[on] ?? '');
    nav = list.length < 2 ? '' : `<nav class="pages">${list.map((x) => `<button data-a="page" data-p="${x}" title="${c.esc(t('pg_' + x))}" aria-label="${c.esc(t('pg_' + x))}" aria-current="${x === on}">${c.icon(PAGE_ICON[x])}<span>${c.esc(t('pg_' + x))}${x !== on && urgent(raw.pages[x]!) ? '<i class="dot"></i>' : ''}</span></button>`).join('')}</nav>`;
  }
  return `<h2>${headArt(W_ART[id])}${c.icon(W_ICON[id])}${c.esc(t('w_' + id))}<span class="grow"></span><button data-a="win" data-v="-1" aria-label="${c.esc(t('close'))}">${c.icon('X')}</button></h2>${nav}<div class="winbody w-${id}">${first ? winInfo(lead, c.esc, c.icon) : ''}${show(body)}</div>`;
}

/** Wo wartet etwas auf den Spieler? (Punkt an der Leiste) */
export function windowAlert(id: WindowId, s: GameState): boolean {
  const p = s.player, k = s.countries[p];
  if (!k?.alive) return false;
  switch (id) {
    case 'research': return !k.research && (!treeDone(s, p) || labOffer(s, p).length > 0);
    case 'trade': return shortages(s, p).length > 0;
    case 'state': return (k.stab ?? 60) < 40 || (!!s.factions?.demand && !s.factions.demand.yes);
    case 'council': return (!!s.council && !s.council.vote) || mailOpen(s).length > 0;
    case 'missions': return (!s.ambition && !!s.ambitionOffer?.length) || ideasFull({ s });
    default: return false;
  }
}

/** Wirkungen einer Wahl bei den neuen Entscheidungen als Text. */
export function effectText(e: Partial<Record<string, number>>, income: number, cap: number, fmt: (v: number) => string): string {
  const num = (v: number, show: string) => (v > 0 ? '+' : '−') + show;
  return Object.entries(e).filter(([, v]) => v).map(([k, v0]) => {
    const v = v0!, a = Math.abs(v);
    const show = k === 'gold' ? fmt(a * Math.max(v < 0 ? COST_FLOOR : GAIN_FLOOR, income)) : k === 'men' ? fmt(a * cap) : k === 'weary' || k === 'research' || k === 'dev' ? String(Math.round(a * 100)) : String(a);
    return t('ex_' + k, { v: num(v, show) });
  }).join(', ');
}

/** Kurzdaten der Erweiterung für das Seitenpanel eines Landes. */
export function countryRows(c: WinCtx, id: number): string {
  const { s, esc, fmt } = c, k = s.countries[id];
  if (!s.cities || !k.alive) return '';
  const st = Math.round(k.stab ?? 60);
  const rows = [
    `<dt title="${esc(t('stabHint'))}">${esc(t('stab'))}</dt><dd class="${st < 40 ? 'bad' : st >= 60 ? 'good' : ''}" title="${esc(t('stabHint'))}">${st}</dd>`,
    `<dt>${esc(t('techCount'))}</dt><dd>${k.techs?.length ?? 0} / ${TECHS.length}</dd>`,
    `<dt>${esc(t('course'))}</dt><dd>${esc(t('c_' + (k.course ?? 'balance')))}</dd>`,
  ];
  const owes = debtsOf(s, id);
  if (owes.length) rows.push(`<dt>${esc(t('loOwes'))}</dt><dd>${esc(`${fmt(owes.reduce((n, l) => n + loanLeft(l), 0))} ${t('loOwesTo', { c: owes.map((l) => c.name(l.a)).join(', ') })}`)}</dd>`);
  if ((k.air ?? 0) + (k.missiles ?? 0) + (k.nukes ?? 0) > 0) rows.push(`<dt>${esc(t('weaponsRow'))}</dt><dd class="${(k.nukes ?? 0) > 0 && id !== s.player ? 'bad' : ''}">${k.air ?? 0} / ${k.missiles ?? 0} / ${k.nukes ?? 0}</dd>`);
  if (k.wonders?.length) rows.push(`<dt>${esc(t('w_wonders'))}</dt><dd>${esc(k.wonders.map((w) => t('wo_' + w)).join(', '))}</dd>`);
  return rows.join('');
}

/** Knöpfe der Erweiterung im Panel eines fremden Landes. */
export function foreignButtons(c: WinCtx, id: number): string {
  const { s, esc, fmt } = c, p = s.player;
  if (!s.cities || p < 0) return '';
  const b = pactBlock(s, p, id);
  // In Klammern: was es bringt oder woran es hängt. Auch ohne Maus zu sehen
  const gain = b ? 0 : pactEarn(s, p, id), short = b ? ` (${t('pw_' + b, { n: b !== 'slotsOther' ? PACT_REL : relation(s, p, id) < SWAP_REL ? SWAP_REL : SWAP_FRIEND })})` : gain < 0.005 ? '' : ` (${t('pw_gain', { v: fmt(gain) })})`;
  const out: string[] = [];
  if (b === 'have') out.push(cmdBtn(c, `${c.icon('ArrowLeftRight')}${esc(t('ev_pact'))}: ${esc(t('pactEnd'))}`, { t: 'cancelTrade', target: id, r: -1 }));
  else if (!atWar(s, p, id)) out.push(cmdBtn(c, `${c.icon('ArrowLeftRight')}${esc(`${t('openTrade')}${short}`)}`, { t: 'pact', target: id }, b === 'slotsOther' ? t('pactFull', { c: c.name(id), n: pactSlots(s, id) }) : b ? t('tb_' + b) : '', pactSwap(s, id) < 0 ? t('pactHint') : t('pactOutTip', { c: c.name(id), h: c.name(pactSwap(s, id)), v: -SWAP_HATE })));
  out.push(`<button data-a="win" data-v="${WINDOWS.indexOf('spy')}" title="${esc(t('spyIntro', { v: fmt(spyCost(s, p)) }))}">${c.icon('Eye')}${esc(t('openSpy'))}</button>`);
  return out.join('');
}
export { TECH_BY_ID };
