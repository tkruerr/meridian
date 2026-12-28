// Aufgaben abgeben (nur Spieler): Für fünf Bereiche kann er seine Minister entscheiden lassen. Sie handeln vorsichtig, geben
// nie die letzte Reserve aus und schreiben auf, was sie getan haben. Sie beantworten Fragen ihres Bereichs und erledigen den
// Alltag: bauen, handeln, forschen, beruhigen, aufstellen,
// Freunde suchen. Kriegserklärungen und Forderungen der Kräfte bleiben beim Spieler.

import { power } from './ai-diplomacy';
import { aideOpen } from './speech';
import { crewCounsel } from './crew';
import { adCounsel } from './tourism';
import { sisterCost, sisterCounsel } from './sister';
import { bulkBlock, bulkPay } from './bulk';
import { fillCost, storeBlock, storeCost, storeCounsel, storeHas, storeRoom, storeUse, STORE_WARN } from './store';
import { handsFeast, handsOpen } from './hands';
import { phoenixBlock, phoenixOpen } from './phoenix';
import { napBlock, napOpen } from './nap';
import { doorBlock, nextCost, nextOpen } from './nextdoor';
import { courtCost, courtOpen } from './courted';
import { bestLab, labOpen } from './lab';
import { DEFAULT_PARAMS, MASTER } from './ai-params';
import { deputyOps } from './ai-front';
import { applyCommand, canRally, rallyCost, type Command } from './actions';
import { bestGrowth, bestPact, GROW_STUDY, neighborRisk, type Growth } from './advice';
import { spoilsCut } from './spoils';
import { givebackBlock, givebackOpen } from './giveback';
import { regainOpen, ripeBlock, ripeOpen } from './regain';
import { afterBlock, afterCost, afterOpen } from './aftermath';
import { answerGold, answerOpen, answersFor } from './answer';
import { ferryOpen } from './ferry';
import { MAIL_TASTE, mailOpen } from './post';
import { styleOf } from './ai-style';
import { bubbleOpen, guardCost } from './bubble';
import { affairOpen, CAB_FIRST, candidates, openPost } from './cabinet';
import { GOLDEN_ASK, goldenBlock, goldenOpen } from './golden';
import { CHANCE_DAYS, chanceBlock, chanceCost, chanceOpen } from './chance';
import { CLASH_DAYS, clashOpen, flankChance, reserveCost } from './clash';
import { PERIL_DAYS, perilOpen, watchCost } from './peril';
import { NEED_DAYS, needOpen } from './need';
import { LAST_DAYS, lastFoe, lastOpen } from './last';
import { FROST_WARN, frostOpen, gearCost } from './frost';
import { CONVOY_ASK, convoyBlock, convoyOpen, convoyPay, convoyRisk, laneOdds } from './convoy';
import { rumorChance, WEDGE_ASK, wedgeCost, wedgeOpen } from './wedge';
import { proxyCost, proxyOpen } from './proxy';
import { foeRatio } from './ways';
import { aimAsk, aimOf, aimOptions } from './waraim';
import { PINCH_ASK, pinchCost, pinchOpen } from './pinch';
import { feudCost, feudOpen } from './feud';
import { GUEST_DAYS, guestEffect, guestGood, guestOpen } from './audience';
import { costPay } from './dilemma-more';
import { captiveBlock, captiveOpen, payCost } from './captive';
import { captureOpen, mercyCost } from './capture';
import { promotion, talentChoices } from './career';
import { canChoose, dilemmaCost } from './dilemma';
import { printBuyers, printOffers } from './blueprint';
import { expoCounsel, pavilionBlock, pavilionCost } from './expo';
import { charterDue, foundCounsel } from './found';
import { nightCounsel } from './nightshift';
import { prizeCounsel } from './prize';
import { detour, giftPay, nextBlock, roadAsk, roadCounsel, roadPay } from './road';
import { sparkCounsel } from './spark';
import { scholarCost } from './scholar';

const PRINT_LONG = 30; // für weniger gesparte Tage kauft der Minister keinen Bauplan
const PRINT_SALE = 4; // Tage Einkommen: für weniger gibt er keinen Bauplan her
import { dutyCounsel, dutyOf } from './duty';
import { roleCounsel } from './role';
import { quarterCounsel } from './quarter';
import { taxCounsel } from './taxtip';
import { repayCounsel } from './thrift';
import { pactUpgrade, renewCounsel } from './trade';
import { grandCounsel, lobbyCounsel, scholarCounsel, techCounsel, voteCounsel } from './counsel';
import { campaignCost, campaignOn, lostOpen } from './election';
import { firmCost, firmOpen, markets } from './firm';
import { armCounsel } from './arm';
import { friendSteps, peaceSteps } from './friends';
import { ASK_DAYS } from './plea';
import { YIELD_ASK } from './surrender';
import { demandPower } from './tribute';
import { ULT_DAYS_PLAYER } from './ultimatum';
import { TRIBUTE_ANSWER_DAYS } from './balance';
import { defensePower } from './ai-diplomacy';
import { heldCells } from './state';
import { isGive, offeredDeal } from './treaty';
import { lostShare } from './ways';
import { SD_COST, SD_DAYS, SD_ROUNDS, sdSeen } from './showdown';
import { fallenBlock, fallenOpen, loreChoices, loreDue, raiseCost } from './legend';
import { nationCounsel } from './nation';
import { openingDue, pushCost, raceRival } from './race';
import { bestSpend, buyRemedy, calmRemedy, mineRemedy, purseRemedy, sellRemedy } from './remedy';
import { launchRisk, spaceCost, spaceOpen } from './space';
import { cabalBlock, cabalCost, cabalOpen } from './cabal';
import { fallBlock, fallCost, fallOpen } from './fall';
import { jabGuess, jabOpen } from './jab';
import { voyageAdvice, voyageOpen } from './voyage';
import { thiefAdvice, thiefOpen } from './thief';
import { gazetteAdvice, gazetteOpen } from './gazette';
import { trickAdvice } from './tricks';
import { gearAdvice } from './gears';
import { grumAdvice, grumOpen } from './grum';
import { stormAdvice, stormHelp, stormWarn } from './storm';
import { kesselAdvice, kesselOpen } from './kessel';
import { meteorAdvice, meteorFell, meteorMeet, meteorWon } from './meteor';
import { pirateAdvice, pirateOpen, pirateWon } from './pirate';
import { bazaarAdvice, bidOpen } from './bazaar';
import { ideaAdvice, starsOpen } from './ideas';
import { baronAdvice, baronOpen } from './baron';
import { joustAdvice, joustOpen } from './joust';
import { dragonAdvice, dragonOpen } from './dragon';
import { houseAdvice, houseCost, houseOpen } from './house';
import { alienAdvice, alienOpen } from './alien';
import { brokerAdvice, brokerOpen } from './broker';
import { clockOpen, clockPrice } from './clock';
import { judgeAdvice, judgeOpen } from './judge';
import { finiAdvice, finiOpen } from './fini';
import { worldgamesActs, worldgamesBlock, worldgamesCost, worldgamesOpen } from './worldgames';
import { ladderBlock, ladderOpen } from './ladder';
import { liegeActs, liegeBlock, liegeCost, liegeOpen } from './liege';
import { warbondBlock, warbondCost, warbondOpen } from './warbond';
import { yokeActs, yokeBlock, yokeCost, yokeOpen } from './yoke';
import { giantBlock, giantCost, giantOpen, giantRatio } from './giant';
import { gavelCost, gavelOpen } from './gavel';
import { DRY_ACTS, dryBlock, dryOpen } from './dry';
import { mateDue } from './mate';
import { shortArmies } from './muster';
import { coupBlock, coupChance, coupCost, coupNight } from './coup';
import { callCost, loomBlock, loomFoe, loomHolds } from './loom';
import { leagueOf } from './diplomacy';
import { findWar, enemiesOf } from './state';
import { bestStrike, strikeVictim, weaponBlock, weaponCost } from './strikes';
import { ambitionStride, STRIDE_AREA } from './stride';
import { forgetAsk } from './pace';
import type { ConvoyAct, ChanceId, MinisterId, PostId, LadderAct, WorldgamesAct, LiegeAct, WarbondAct, YokeAct, FallAct, CabalAct, DeputyArea, DeputyLean, GameEvent, GameState, GiantAct } from './types';
import { promiseStep } from './promise';
import { mottoOpen } from './year';

export const SD_WAIT = 14; // so lange ist in jeder Runde einer Machtprobe erst der Spieler am Zug
export const GUEST_WAIT = 20; // so lange wartet ein Gast auf den Spieler, bevor Mara ihn empfängt
export const LAST_STAND = 0.25; // so viel eigenes Land verloren, bevor der General selbst Frieden sucht
export const AREAS: readonly DeputyArea[] = ['eco', 'science', 'home', 'army', 'abroad'];
export const DEPUTY_LOG = 40, DEPUTY_EVERY = 5, DEPUTY_RESERVE = 10, DEPUTY_RISK = 0.2, MAIL_WAIT = 20, LOOM_WAIT = 8, OFFER_WAIT = 8, OFFER_KEEP = 25, CARD_WAIT = 12, WAR_WAIT = 4, BOW_POWER = 2, FEUD_RISK = 1.6;
export const WING_WAR = 1.5, WING_PEACE = 3; // so viele Preise eines Geschwaders müssen in der Kasse liegen
type Pick = [act: string, cmd: Command | null];

export const DEPUTY_KEEP: readonly number[] = [DEPUTY_RESERVE, 60, 250]; // Rücklage in Tagen Einkommen, zur Auswahl
export const deputyKeep = (s: GameState): number => DEPUTY_KEEP[s.deputy?.keep ?? 0] * Math.max(0.05, s.stats[s.player].income);
const LEAN: Record<DeputyLean, number> = { even: GROW_STUDY, gold: 0, mind: 1 }; // so viel zählt eine Universität gegenüber einer Fabrik
const when = (ok: boolean, act: string, cmd: Command): Pick[] => (ok ? [[act, cmd]] : []);
const has = (s: GameState, cost: number): boolean => cost <= 0 || s.countries[s.player].treasury - cost >= deputyKeep(s);
/** Wen Mara ins Kabinett holt, das Nützlichste zuerst: Ein leeres Amt bringt nichts, und die Karte wartet sonst jahrelang. */
const POST_PICK: Record<PostId, { calm: readonly MinisterId[]; war: readonly MinisterId[] }> = {
  eco: { calm: ['banker', 'scholar', 'merchant', 'planner', 'farmer'], war: ['banker', 'merchant', 'farmer', 'scholar', 'planner'] },
  war: { calm: ['miser', 'mason', 'drill', 'admiral', 'hawk'], war: ['hawk', 'mason', 'drill', 'admiral', 'miser'] },
  dip: { calm: ['tribune', 'trader', 'mediator', 'shadow', 'victor'], war: ['tribune', 'mediator', 'trader', 'shadow', 'victor'] },
};
function* palace(s: GameState): Generator<[topic: string, picks: Pick[], what?: string, c?: number]> {
  const post = openPost(s);
  if (post && s.day >= (s.cabinet?.next ?? CAB_FIRST) + CARD_WAIT) {
    const l = POST_PICK[post][enemiesOf(s, s.player).length ? 'war' : 'calm'], pick = candidates(s, post).map((x) => x.id).sort((a, b) => l.indexOf(a) - l.indexOf(b))[0];
    yield ['cabinet', [['in', { t: 'hire', id: pick }]], 'mi_' + pick];
  }
  if (aideOpen(s)) yield ['speech', [['aide', { t: 'speech', act: 'aide' }]]];
  if (goldenOpen(s) && s.day >= s.golden!.ask! - GOLDEN_ASK + CARD_WAIT) yield ['golden', (['trade', 'mind', 'build', 'pride'] as const).filter((id) => goldenBlock(s, id) === '').map((id): Pick => ['on', { t: 'golden', id }])];
}
/** Welcher Weg bei einer Gelegenheit ohne Streit nützt; reicht das Geld nicht, kommt der zweite an die Reihe. */
const CHANCE_PICK: Record<ChanceId, readonly (0 | 1)[]> = { land: [0], weak: [1], brain: [0, 1], arms: [1], vassal: [0, 1], invite: [1], asylum: [1], flood: [0, 1], sale: [1], games: [0, 1] };
/** Freikaufen nur für Einsteiger oder wenn der Widersacher klar überlegen ist. Sonst sichert der Minister die Grenze: Wer jeden Streit bezahlt, erlebt nie einen. */
const feudPay = (s: GameState): boolean => s.settings.aiSkill === 0 || power(s, s.feud!.foe) > FEUD_RISK * power(s, s.player);
function* desk(s: GameState): Generator<[topic: string, picks: Pick[], what?: string, c?: number]> {
  if (chanceOpen(s) && s.day >= s.chance!.until - CHANCE_DAYS + CARD_WAIT) yield ['chance', [...CHANCE_PICK[s.chance!.id].filter((opt) => has(s, chanceCost(s, opt)) && chanceBlock(s, opt) === '').map((opt): Pick => ['yes', { t: 'chance', opt }]), ['no', { t: 'chance', opt: -1 }]], undefined, s.chance!.on];
  if (pinchOpen(s) && s.day >= s.pinch!.ask! - PINCH_ASK + CARD_WAIT) yield ['pinch', (['route', 'wait'] as const).filter((act) => has(s, pinchCost(s, act))).map((act): Pick => [act, { t: 'pinch', act }]), undefined, s.pinch!.by];
  if (wedgeOpen(s) && s.day >= s.wedge!.until - WEDGE_ASK + OFFER_WAIT) yield ['wedge', [...when(has(s, wedgeCost(s, 'buy')), 'buy', { t: 'wedge', act: 'buy' }), ...when(has(s, wedgeCost(s, 'rumor')) && rumorChance(s) >= 0.5, 'rumor', { t: 'wedge', act: 'rumor' }), ['none', { t: 'wedge', act: 'none' }]], undefined, s.wedge!.foe];
  if (proxyOpen(s) && s.day >= s.proxy!.since + CARD_WAIT) yield ['proxy', s.proxy!.side === 'us' ? [['take', { t: 'proxy', act: 'take' }]] : [['counter', { t: 'proxy', act: 'counter' }], ...when(has(s, proxyCost(s)), 'cut', { t: 'proxy', act: 'cut' }), ['none', { t: 'proxy', act: 'none' }]], undefined, s.proxy!.by];
  if (feudOpen(s) && s.day >= s.feud!.since + CARD_WAIT) yield ['feud', [...(feudPay(s) ? (['calm', 'arm'] as const) : (['arm'] as const)).filter((act) => has(s, feudCost(s, act))).map((act): Pick => [act, { t: 'feud', act }]), ['none', { t: 'feud', act: 'none' }]], undefined, s.feud!.foe];
}
/** Lagezimmer: was im Krieg schnell entschieden sein will. Otto wartet nur ein paar Tage, wählt den sicheren Weg und gibt nur aus, was über die Rücklage hinaus da ist. */
function* warRoom(s: GameState): Generator<[topic: string, picks: Pick[], what?: string, c?: number]> {
  const p = s.player;
  if (clashOpen(s) && s.day >= s.clash!.until - CLASH_DAYS + WAR_WAIT) {
    const flank = flankChance(s) >= 0.55;
    yield ['clash', [...when(has(s, reserveCost(s)), 'reserve', { t: 'clash', act: 'reserve' }), ...when(flank, 'flank', { t: 'clash', act: 'flank' }), ['go', { t: 'clash', act: 'go' }]], undefined, s.clash!.foe];
  }
  if (perilOpen(s) && s.day >= s.peril!.until - PERIL_DAYS + WAR_WAIT) yield ['peril', [...when(has(s, watchCost(s)), 'watch', { t: 'peril', act: 'watch' }), ['relief', { t: 'peril', act: 'relief' }], ['none', { t: 'peril', act: 'none' }]], undefined, s.peril!.foe];
  if (needOpen(s) && s.day >= s.need!.until - NEED_DAYS + WAR_WAIT) { const id = (s.countries[p].stab ?? 60) > 25 ? 'levy' : 'world'; yield ['need', [[id, { t: 'need', id }]], undefined, s.need!.foe]; }
  if (lastOpen(s) && s.day >= s.last!.until! - LAST_DAYS + CARD_WAIT) { const act = foeRatio(s) < 1.5 ? 'hills' : 'deal'; yield ['last', [[act, { t: 'last', act }]], undefined, lastFoe(s)]; }
  if (frostOpen(s) && s.day >= s.frost!.start - FROST_WARN + CARD_WAIT) yield ['frost', [...when(has(s, gearCost(s)), 'gear', { t: 'frost', id: 'gear' }), ['camp', { t: 'frost', id: 'camp' }]]];
  if (convoyOpen(s) && s.day >= s.convoy!.until - CONVOY_ASK + OFFER_WAIT) {
    const own = s.convoy!.side === 'own', odds = own ? [] : laneOdds(s), lane = `lane${odds.indexOf(Math.max(...odds))}` as ConvoyAct;
    const best = (['home', 'detour', 'escort', 'direct'] as const).filter((x) => !convoyBlock(s, x)).sort((a, b) => convoyPay(s, b) * (1 - convoyRisk(s, b)) - convoyPay(s, a) * (1 - convoyRisk(s, a)))[0];
    yield ['convoy', own ? [['own', { t: 'convoy', act: best }]] : [['hunt', { t: 'convoy', act: lane }], ['none', { t: 'convoy', act: 'none' }]], undefined, s.convoy!.foe];
  }
}
/** Angebote und Forderungen fremder Länder. Erst ist der Spieler am Zug, danach antwortet das Amt: Früher blieb alles liegen und galt am Ende als
 *  abgelehnt, auch ein geschenkter Frieden. In fremde Kriege zieht das Amt nie, und Forderungen erfüllt es nur gegen eine erdrückende Übermacht. */
function* envoys(s: GameState): Generator<[topic: string, picks: Pick[], what?: string, c?: number]> {
  const p = s.player, late = (until: number, days: number): boolean => s.day >= until - days + OFFER_WAIT;
  const crushed = (c: number): boolean => demandPower(s, c) > BOW_POWER * defensePower(s, p);
  const y = s.yieldAsk;
  if (y && late(y.until, YIELD_ASK)) yield ['yieldAsk', [['yes', { t: 'answerYield', yes: true }]], undefined, y.from];
  const q = s.pleaAsk;
  if (q && late(q.until, ASK_DAYS)) yield ['pleaAsk', [['no', { t: 'answerPlea', help: false }]], undefined, q.from];
  for (const u of s.ultimata ?? []) if (u.to === p && late(u.until, ULT_DAYS_PLAYER)) { const yes = crushed(u.from); yield ['ultimatum', [[yes ? 'yes' : 'no', { t: 'answerUltimatum', target: u.from, yes }]], undefined, u.from]; }
  for (const d of s.tributeDemands ?? []) if (d.to === p && late(d.until, TRIBUTE_ANSWER_DAYS)) { const pay = crushed(d.from); yield ['tribute', [[pay ? 'yes' : 'no', { t: 'answerTribute', target: d.from, pay }]], undefined, d.from]; }
  // Frieden, den der Gegner anbietet: Das Amt nimmt ihn, wenn wir nichts hergeben und kein Stück Heimat beim Gegner bleibt. Den eigenen Feldzug des Spielers beendet es so nicht
  for (const w of s.wars) {
    const foe = w.a === p ? w.b : w.b === p ? w.a : -1, age = s.day - w.lastOffer;
    if (foe < 0 || !w.deal || w.deal.from !== foe || age < OFFER_WAIT || age > OFFER_KEEP || (w.a === p && w.help === undefined)) continue;
    const d = offeredDeal(s, foe), lost = heldCells(s)[p * s.countries.length + foe] > 0;
    if (d.by === p && !d.list.some(isGive) && (!lost || d.list.includes('back'))) yield ['offer', [['yes', { t: 'acceptPeace', target: foe }]], undefined, foe];
  }
}
/** Offene Fragen eines Bereichs mit den Antworten in der Reihenfolge, in der ein Minister sie versucht. */
function* asked(s: GameState, area: DeputyArea): Generator<[topic: string, picks: Pick[], what?: string, c?: number]> {
  if (area === 'eco') {
    if (firmOpen(s)) {
      const q = s.firmAsk!, f = s.firms?.[q.i], m = f ? markets(s, f) : [], go = (act: 'found' | 'skip' | 'home' | 'lab' | 'branch' | 'cash' | 'no' | 'bail' | 'merge' | 'cut', v?: number) => when(has(s, firmCost(s, act)), act, { t: 'firm', act, ...(v === undefined ? {} : { v }) });
      yield ['firm', q.how === 'found' ? [...go('found', 0), ...go('skip')] : q.how === 'bid' ? go('no') : q.how === 'slump' ? [...go('bail'), ...go('merge'), ...go('cut')]
        : [...(f!.edge < 2 ? go('lab') : []), ...(m.length ? go('branch', m[0]) : []), ...go('home'), ...go('cash')]];
    }
    if (bubbleOpen(s)) yield ['bubble', s.bubble!.parts > 0 ? [['sell', { t: 'bubble', act: 'sell' }]] : [...when(!s.bubble!.guard && has(s, guardCost(s)), 'guard', { t: 'bubble', act: 'guard' }), ['wait', { t: 'bubble', act: 'wait' }]]];
    if (gavelOpen(s)) yield ['gavel', [...when(s.countries[s.player].treasury > 2.5 * gavelCost(s, 'bid'), 'bid', { t: 'gavel', act: 'bid' }), ['pass', { t: 'gavel', act: 'pass' }]]];
    // Kriegsanleihe: zahlen, wenn es passt, sonst um Geduld bitten
    if (warbondOpen(s)) yield ['warbond', (['full', 'late', 'half', 'none'] as WarbondAct[]).filter((act) => !warbondBlock(s, act) && has(s, warbondCost(s, act))).map((act): Pick => [act, { t: 'warbond', act }])];
    if (dryOpen(s)) yield ['dry', DRY_ACTS.filter((act) => act !== 'wait' && !dryBlock(s, act)).map((act): Pick => [act, { t: 'dry', act }])];
    if (roadAsk(s) >= 0) yield ['road', [...when(has(s, giftPay(s)), 'gift', { t: 'road', act: 'gift' }), ['share', { t: 'road', act: 'share' }]], undefined, roadAsk(s)];
    if (answerOpen(s)) yield ['answer', answersFor(s).filter((a) => has(s, answerGold(s, a))).map((a): Pick => ['done', { t: 'answer', id: a.id }])];
  } else if (area === 'science') {
    if (spaceOpen(s)) {
      const x = s.space!, go = (act: 'go' | 'test' | 'launch' | 'mourn') => when(has(s, spaceCost(s, act)), act, { t: 'space', act });
      yield ['space', x.phase === 'wreck' ? go('mourn') : x.phase === 'pad' ? [...(launchRisk(s) > DEPUTY_RISK && x.tests < 3 ? go('test') : []), ['launch', { t: 'space', act: 'launch' }]] : [...go('go'), ...when(!x.shut, '', { t: 'space', act: 'shut' })]];
    }
    const idea = ideaAdvice(s);
    if (starsOpen(s)) yield ['idea', [['star', { t: 'star', id: s.ideas!.offer!.ids[0] }]]];
    if (idea) yield ['idea', [['done', { t: 'idea', id: idea }]]];
    if (raceRival(s) >= 0) yield ['race', [...when(has(s, pushCost(s, s.player)), 'push', { t: 'race', act: 'push' }), ['none', { t: 'race', act: 'none' }]]];
    if (openingDue(s)) yield ['opening', [['people', { t: 'opening', id: 'people' }]]];
  } else if (area === 'home') {
    yield* palace(s);
    if (s.coup) yield ['coup', coupNight(s) ? [[coupChance(s, 'radio') >= coupChance(s, 'guard') ? 'radio' : 'guard', { t: 'coup', act: coupChance(s, 'radio') >= coupChance(s, 'guard') ? 'radio' : 'guard' }]]
      : (['pay', 'medal', 'watch'] as const).filter((act) => coupBlock(s, act) === '' && has(s, coupCost(s, act))).map((act): Pick => [act, { t: 'coup', act }])];
    if (s.dilemma) yield ['dilemma', [...when(s.dilemma.kind !== 'incident' && canChoose(s, 0) && has(s, Math.max(0, dilemmaCost(s, s.dilemma))), 'done', { t: 'dilemma', opt: 0 }), ['done', { t: 'dilemma', opt: 1 }]], 'dl_' + s.dilemma.kind, s.dilemma.other];
    if (campaignOn(s) && !s.vote!.shut) yield ['vote', [...(['tour', 'gifts'] as const).flatMap((act) => when(!s.vote!.used.includes(act) && has(s, campaignCost(s, act)), act, { t: 'campaign', act })), ['', { t: 'campaign', act: 'shut' }]]];
    if (lostOpen(s)) yield ['vote', [['coal', { t: 'lostVote', act: 'coal' }]]];
    // Forderungen: nur zusagen, was sich gleich erledigen lässt. Den Rest entscheidet der Spieler
    const vow = s.factions?.demand && !s.factions.demand.yes ? promiseStep(s) : null;
    if (vow && has(s, vow.cost)) yield ['demand', [['yes', { t: 'demand', yes: true }]], 'fd_' + vow.id];
    // Gäste: Erst hat der Spieler Zeit. Danach empfängt Mara sie und nimmt die Antwort, die gut ausgeht; niemand geht mehr ungehört
    const g = guestOpen(s) ? s.guest! : null;
    if (g && s.day >= g.until - GUEST_DAYS + GUEST_WAIT) yield ['guest', (g.back === undefined ? ([0, 1] as const).filter((i) => guestGood(g.id, i) && has(s, -(guestEffect(s, i).gold ?? 0) * costPay(s))) : ([0] as const)).map((pick): Pick => [g.back === undefined ? 'said' : 'done', { t: 'guest', pick }])];
    if (affairOpen(s)) yield ['affair', [['back', { t: 'affair', act: 'back' }]]];
    if (mottoOpen(s)) { const low = (s.countries[s.player].stab ?? 60) < 55; yield ['motto', (low ? (['unity', 'work'] as const) : (['work', 'mind'] as const)).map((id): Pick => [id, { t: 'motto', id }])]; }
    // Fini: ihre größte Stärke weiter fördern
    if (finiOpen(s)) { const act = finiAdvice(s); yield ['fini', [[s.fini!.card === 'job' ? 'job' : s.fini!.card!, { t: 'fini', act }]]]; }
    if (houseOpen(s) && s.house!.plans.length && s.countries[s.player].treasury > houseCost(s) * 3) { const x = houseAdvice(s); if (x) yield ['house', [['build', { t: 'house', act: 'build', ...x }]]]; }
    if (joustOpen(s)) { const act = joustAdvice(s); yield ['joust', [[act === 'yes' || act === 'ok' ? act : 'move', { t: 'joust', act }]]]; }
    if (dragonOpen(s)) { const act = dragonAdvice(s); yield ['dragon', [[act, { t: 'dragon', act }]]]; }
    if (alienOpen(s)) { const act = alienAdvice(s); yield ['alien', [[act, { t: 'alien', act }]]]; }
    if (bidOpen(s)) yield ['bazaar', [['keep', { t: 'bazaarBid', act: 'no' }]]];
    if (bazaarAdvice(s)) yield ['bazaar', [['buy', { t: 'bazaar' }]]];
    if (stormWarn(s) || stormHelp(s)) { const act = stormAdvice(s); yield ['storm', [[act, { t: 'storm', act }]]]; }
    if (kesselOpen(s)) { const act = kesselAdvice(s); yield ['kessel', [[act, { t: 'kessel', act }]]]; }
    if (meteorFell(s) || meteorMeet(s) || meteorWon(s)) { const act = meteorAdvice(s); yield ['meteor', [[act, { t: 'meteor', act }]]]; }
    if (pirateWon(s)) yield ['pirate', [['keep', { t: 'pirate', act: 'keep' }]]];
    else if (pirateOpen(s)) { const to = pirateAdvice(s); yield ['pirate', [to >= 0 ? ['trap', { t: 'pirate', act: 'trap', to }] : ['skip', { t: 'pirate', act: 'skip' }]]]; }
    if (grumOpen(s)) { const act = grumAdvice(s); yield ['grum', [act ? ['help', { t: 'grum', act }] : ['skip', { t: 'grum', act: 'skip' }]]]; }
    if (brokerOpen(s)) { const [act, at] = brokerAdvice(s); yield ['broker', [[act, { t: 'broker', act, at }]]]; }
    // Zeitmaschine: bauen lassen, springen bleibt dem Spieler
    if (clockOpen(s)) yield ['clock', s.clock!.card === 'back' ? [['ok', { t: 'clock', act: 'ok' }]] : when(has(s, clockPrice(s)), 'yes', { t: 'clock', act: 'yes' })];
    // Weltrichter: verlässliche Zeugen hören, kein Umschlag
    if (judgeOpen(s)) { const [act, at] = judgeAdvice(s); yield ['judge', [[act, { t: 'judge', act, at }]]]; }
    // Palastkurier: Abwechslung und nur die Wahrheit
    if (gazetteOpen(s)) { const [act, at] = gazetteAdvice(s); yield ['gazette', [[act, { t: 'gazette', act, at }]]]; }
    // Meisterdiebin: Zeugen fragen, solange der Vorsprung reicht
    if (thiefOpen(s)) { const [act, at] = thiefAdvice(s); yield ['thief', [[act, { t: 'thief', act, at }]]]; }
    // Tante Trude: weiter, solange die Heimreise sicher noch passt
    if (voyageOpen(s)) { const [act, at] = voyageAdvice(s); yield ['voyage', [[act, { t: 'voyage', act, at }]]]; }
    // Weltspiele: nicht bewerben, ordentlich trainieren und auf Nummer sicher gehen
    if (worldgamesOpen(s)) yield ['worldgames', (['back', 'coach', 'steady', 'safe', 'done'] as WorldgamesAct[]).filter((act) => worldgamesActs(s).includes(act) && !worldgamesBlock(s, act) && has(s, worldgamesCost(s, act))).map((act): Pick => [act, { t: 'worldgames', act }])];
    // Rangliste: feiern oder forschen, nicht wetten, und Wettschulden nur zahlen, wenn Gold übrig ist
    if (ladderOpen(s)) yield ['ladder', (s.ladder!.card === 'top' ? (['brains', 'fund'] as LadderAct[]) : s.ladder!.card === 'ask' ? (['no'] as LadderAct[]) : [...(has(s, s.ladder!.bet?.lose ?? 0) ? (['pay'] as LadderAct[]) : []), 'silly' as LadderAct]).filter((act) => !ladderBlock(s, act)).map((act): Pick => [act, { t: 'ladder', act }])];
    if (ripeOpen(s)) yield ['regain', [...when(!ripeBlock(s, 'buy'), 'buy', { t: 'regain', act: 'buy' }), ['later', { t: 'regain', act: 'later' }]]];
    if (regainOpen(s)) yield ['regain', [...when(!s.regain!.grown, 'grow', { t: 'regain', act: 'grow' }), ['peace', { t: 'regain', act: 'peace' }]]];
    if (afterOpen(s)) yield ['after', [...when(!afterBlock(s, 'memorial') && has(s, afterCost(s, 'memorial')), 'memorial', { t: 'aftermath', id: 'memorial' }), ['home', { t: 'aftermath', id: 'home' }]]];
  } else if (area === 'abroad') {
    if (spoilsCut(s)) yield ['spoils', [['take', { t: 'spoils', act: 'take' }]]];
    // Fremde Heimat lieber gegen ein Bündnis zurückgeben oder verkaufen als auf Dauer einen Feind behalten
    if (givebackOpen(s)) yield ['giveback', (['ally', 'sell', 'no'] as const).filter((act) => !givebackBlock(s, act)).map((act): Pick => [act, { t: 'giveback', act }])];
    const gear = gearAdvice(s);
    if (gear) yield ['gears', [['pull', { t: 'gears', id: gear }]]];
    if (cabalOpen(s)) yield ['cabal', (['gold', 'pass'] as CabalAct[]).filter((act) => !cabalBlock(s, act) && has(s, cabalCost(s, act))).map((act): Pick => [act, { t: 'cabal', act }])];
    if (fallOpen(s)) yield ['fall', (['free', 'pass'] as FallAct[]).filter((act) => !fallBlock(s, act) && has(s, fallCost(s, act))).map((act): Pick => [act, { t: 'fall', act }])];
    // Lehnsherr: brav bleiben, bis er loslässt; einen Aufstand überlässt das Amt dem Spieler
    if (liegeOpen(s)) yield ['liege', (['friend', 'talk', 'wait', 'bow'] as LiegeAct[]).filter((act) => liegeActs(s).includes(act) && !liegeBlock(s, act) && has(s, liegeCost(s, act))).map((act): Pick => [act, { t: 'liege', act }]), undefined, s.liege!.lord];
    // Abrüstungsvertrag: freikaufen, wenn das Geld reicht, sonst Wort halten. Heimlichkeiten überlässt das Amt dem Spieler
    if (yokeOpen(s)) yield ['yoke', (['buy', 'keep', 'low', 'pay', 'stand'] as YokeAct[]).filter((act) => yokeActs(s).includes(act) && !yokeBlock(s, act) && has(s, yokeCost(s, act))).map((act): Pick => [act, { t: 'yoke', act }]), undefined, s.yoke!.foe];
    if (jabOpen(s)) { const tone = jabGuess(s); yield ['jab', [[tone, { t: 'jab', tone }]], undefined, s.feud!.foe]; }
    if (giantOpen(s)) yield ['giant', ((s.giant!.last ? (giantRatio(s) > 1.1 ? ['yield', 'stand'] : ['stand']) : ['woo', 'awe', 'wait']) as GiantAct[]).filter((act) => !giantBlock(s, act) && has(s, giantCost(s, act))).map((act): Pick => [act, { t: 'giant', act }])];
    const v = s.council && !s.council.vote ? voteCounsel(s) : null;
    if (v) yield ['council', [[v.yes ? 'yes' : 'no', { t: 'vote', yes: v.yes }]], 'm_' + s.council!.kind, s.council!.target];
    if (courtOpen(s)) yield ['stray', [...when(has(s, courtCost(s, 'feast')), 'feast', { t: 'stray', act: 'feast' }), ['ban', { t: 'stray', act: 'ban' }]]];
    // Aufmarsch: Erst ist der Spieler am Zug. Schweigt er, versucht das Amt, was den Angreifer nach Schätzung der Generäle abhält. Schutzgeld zahlt es nie
    const foe = loomFoe(s);
    if (foe >= 0 && s.day - s.countries[foe].plan!.seen! >= LOOM_WAIT) yield ['loom', (['show', 'call'] as const).filter((act) => loomBlock(s, act) === '' && (act === 'show' || has(s, callCost(s))) && loomHolds(s, act)).map((act): Pick => [act, { t: 'loom', act }]), undefined, foe];
    // Machtprobe: Das Amt hält einmal dagegen und sucht dann den Kompromiss. Bis zum Äußersten treibt es den Streit nie
    const d = s.showdown;
    if (d && s.day >= d.until - SD_DAYS + SD_WAIT) {
      const [lo, hi] = sdSeen(s, d), odds = (lo + hi) / 2, raise = d.round < SD_ROUNDS - 1 && (d.round === 0 || odds > 0.45) && has(s, SD_COST[d.round] * Math.max(0.05, s.stats[s.player].income));
      yield ['showdown', [...when(d.round > 0 && !d.noDeal, 'deal', { t: 'showdown', act: 'deal' }), ...when(raise, 'raise', { t: 'showdown', act: 'raise' }), ['yield', { t: 'showdown', act: 'yield' }]], undefined, d.foe];
    }
    yield* envoys(s);
    yield* desk(s);
    if (ferryOpen(s)) yield ['ferry', [['fee', { t: 'ferry', act: 'fee' }]], undefined, s.ferry!.who];
    // Post beantwortet das Amt erst, wenn sie eine Weile liegt: Die frechen Antworten bleiben dem Spieler
    const l = mailOpen(s).find((x) => s.day - x.day >= MAIL_WAIT);
    if (l) yield ['mail', [['done', { t: 'mail', id: l.id, ans: MAIL_TASTE[styleOf(s, l.c)].warm >= MAIL_TASTE[styleOf(s, l.c)].cool ? 'warm' : 'cool' }]], undefined, l.c];
    // Angebote, die nichts kosten: Bündnis, Schutz einer Großmacht und Staatenbund. In 18 Vergleichspartien schadete das Annehmen nie dem Überleben, und die Karten fallen weg.
    // Mit wem du etwas vorhast, der bleibt deine Sache; eine laufende Zusage bricht das Amt nicht
    const mine = (c: number): boolean => s.scheme?.foe !== c && s.countries[s.player].rival !== c && !(s.claims ?? []).some((x) => x.a === s.player && x.b === c);
    for (const e of s.events) if (e.type === 'allianceOffer' && e.to === s.player && mine(e.from)) yield ['ally', [['yes', { t: 'proposeAlliance', target: e.from }]], undefined, e.from];
    if (s.woo && mine(s.woo.from)) { const act = s.side && s.side.to !== s.woo.from ? 'no' : 'yes'; yield ['woo', [[act, { t: 'answerWoo', answer: act }]], undefined, s.woo.from]; }
    if (s.leagueAsk && leagueOf(s, s.leagueAsk.from)?.members.every(mine)) yield ['league', [['yes', { t: 'answerLeague', yes: true }]], undefined, s.leagueAsk.from];
    if (mateDue(s)) yield ['mate', when(has(s, s.mate!.due!.gold), 'pay', { t: 'mate', act: 'pay' })];
  } else if (area === 'army') {
    const a = promotion(s), l = loreDue(s), c = captiveOpen(s), trick = trickAdvice(s);
    yield* warRoom(s);
    const bluff = baronOpen(s) ? baronAdvice(s) : null, aim = aimAsk(s);
    // Land erobern ist das sicherste Ziel: In 44 gemessenen Kriegen 24 Mal erreicht, nie verfehlt. Danach nicht nachsetzen, sonst steht das Gewonnene auf dem Spiel
    if (aim >= 0 && s.day >= (aimOf(s, aim)?.since ?? findWar(s, s.player, aim)!.start) + OFFER_WAIT) yield ['warAim', [...when(!aimOf(s, aim) && aimOptions(s, aim).includes('land'), 'land', { t: 'warAim', foe: aim, id: 'land' }), ['none', { t: 'warAim', foe: aim, id: 'none' }]], undefined, aim];
    if (bluff) yield ['baron', [[bluff[0], { t: 'baron', act: bluff[0], at: bluff[1] }]]];
    if (napOpen(s)) { const act = napBlock(s, 'card') === '' ? 'card' : 'no'; yield ['nap', [[act, { t: 'nap', act }]], undefined, s.nap!.foe]; }
    if (phoenixOpen(s)) { const plan = (['sleeves', 'friends', 'home'] as const).find((q) => phoenixBlock(s, q) === ''); if (plan) yield ['phoenix', [[plan, { t: 'phoenix', plan }]]]; }
    if (nextOpen(s)) { const a = doorBlock(s, 'home') === '' && s.countries[s.player].treasury > nextCost(s) * 3 ? 'home' : 'no'; yield ['nextdoor', [[a, { t: 'nextdoor', act: a }]], undefined, s.nextdoor!.v]; }
    if (handsOpen(s)) yield ['hands', [['later', { t: 'hands', act: 'later' }]]];
    if (s.hands?.wish === 'feast' && s.countries[s.player].treasury > handsFeast(s) * 2) yield ['hands', [['feast', { t: 'hands', act: 'feast' }]]];
    if (trick) yield ['trick', [['done', { t: 'trick', id: trick }]]];
    if (a) yield ['promote', talentChoices(a).slice(0, 1).map((pick): Pick => ['done', { t: 'promote', id: a.id, pick }])];
    if (l) yield ['lore', loreChoices(l).slice(0, 1).map((pick): Pick => ['done', { t: 'lore', id: l.id, pick }])];
    if (c) yield ['captive', (c === 'own' ? (['pay', 'raid', 'hero'] as const) : (['sell', 'quiz', 'free'] as const)).filter((act) => !captiveBlock(s, act) && (act !== 'pay' || has(s, payCost(s)))).map((act): Pick => [act, { t: 'captive', act }])];
    if (fallenOpen(s)) yield ['fallen', [...when(!fallenBlock(s, 'raise') && has(s, raiseCost(s)), 'raise', { t: 'fallen', act: 'raise' }), ['mourn', { t: 'fallen', act: 'mourn' }]]];
    if (captureOpen(s)) yield ['capture', [...when(has(s, mercyCost(s)), 'mercy', { t: 'capture', id: 'mercy' }), ['none', { t: 'capture', id: 'none' }]]];
  }
}
/** Worauf der Wirtschaftsminister hinarbeitet; im Krieg geht alles Gold ans Heer. */
const growPlan = (s: GameState): Growth | null => enemiesOf(s, s.player).length ? null : bestGrowth(s, s.player, deputyKeep(s), LEAN[s.deputy?.lean ?? 'even']);
type Job = [act: string, cmds: Command[], cost: number, what?: string, c?: number];
/** Was die Ware wert ist, die für den Großauftrag noch fehlt. Aufgefüllt wird immer das ganze Lager, der Rest bleibt als Vorrat. */
const bulkGap = (s: GameState): number => { const { r, n } = s.bulk!, has = storeHas(s, r); return (fillCost(s, r) * Math.max(0, n - has)) / Math.max(1, storeRoom(s) - has); };
/** Der Alltag eines Bereichs: Was ein Minister von sich aus anpackt, das Dringende zuerst. */
function* chores(s: GameState, area: DeputyArea): Generator<Job> {
  const p = s.player, k = s.countries[p], st = s.stats[p], loss = k.treasury < 0 || st.upkeep >= 0.85 * st.income, peace = !enemiesOf(s, p).length;
  if (area === 'eco') {
    const buy = buyRemedy(s, p), purse = loss ? purseRemedy(s, p) : null, pact = bestPact(s, p), grow = growPlan(s), loan = grow ? null : bestSpend(s, p, ['loan']);
    if (buy) yield ['buy', buy.cmds, 0];
    else { const mine = mineRemedy(s, p); if (mine) yield ['mine', mine.cmds, mine.cost]; }
    const sell = sellRemedy(s, p, 1); // eine Einheit bleibt als Reserve, falls der Bedarf wächst
    if (sell) yield ['sell', sell.cmds, 0];
    // Braucht das Land den Rohstoff gerade selbst, muss nach der Lieferung ein Monat Vorrat bleiben
    if (bulkBlock(s) === '' && storeHas(s, s.bulk!.r) - s.bulk!.n >= STORE_WARN * storeUse(s, s.bulk!.r)) yield ['bulk', [{ t: 'bulk', gift: false }], 0, undefined, s.bulk!.c];
    // Fehlt für den Auftrag Ware und ist sie billig, kauft er sie dazu
    else if (bulkBlock(s) === 'short' && storeBlock(s, 'fill', s.bulk!.r) === '' && bulkGap(s) <= bulkPay(s) / 2) yield ['shed_fill', [{ t: 'store', act: 'fill', r: s.bulk!.r }], fillCost(s, s.bulk!.r), 'res_' + s.bulk!.r];
    const shift = nightCounsel(s); // im Krieg wird an Festungen auch nachts gebaut
    if (shift) yield ['night', [{ t: 'night', city: shift.city }], shift.cost];
    const shed = storeCounsel(s);
    if (shed && !(loss && shed.act === 'fill')) yield ['shed_' + shed.act, [{ t: 'store', act: shed.act, r: shed.r }], shed.act === 'fill' ? shed.gold : 0, 'res_' + shed.r];
    if (purse?.id === 'raise') yield ['tax', purse.cmds, 0];
    const levy = loss ? null : taxCounsel(s); // das Volk ist so zufrieden, dass eine Stufe mehr kaum auffällt
    if (levy) yield ['levy', [{ t: 'tax', v: levy.v }], 0];
    if (pact >= 0) yield ['pact', [{ t: 'pact', target: pact }], 0];
    const up = pactUpgrade(s, p, true); // Dritte verdrängt er nicht
    if (up && up.gain > 0.02 * st.income) yield ['tradeUp', [{ t: 'tradeUp', out: up.out, by: up.by }], 0, undefined, up.by];
    const deal = renewCounsel(s); // ein Vertrag, der längst am Markt vorbeigeht
    if (deal && deal.gain > 0.01 * st.income) yield ['renew', [{ t: 'renew', target: deal.c, r: deal.r }], 0, 'res_' + deal.r, deal.c];
    // Zölle senkt er, wenn es sich klar lohnt; Schutzzölle verärgern Partner und bleiben deine Sache
    const duty = dutyCounsel(s, p, 0.03);
    if (duty !== null && duty < dutyOf(s, p)) yield ['duty', [{ t: 'duty', v: duty }], 0, 'du_' + duty];
    const ad = peace ? adCounsel(s, p) : null;
    const expo = loss ? null : expoCounsel(s);
    if (expo) yield ['expo', [{ t: 'expo', act: 'bid', tier: expo.tier }], expo.cost];
    if (!loss && pavilionBlock(s) === '') yield ['pavilion', [{ t: 'expo', act: 'pavilion' }], pavilionCost(s), undefined, s.expo!.host];
    if (ad) yield ['advert', [{ t: 'advert' }], ad.cost];
    // Das Lohnendste zuerst: Reicht das Gold noch nicht, wird darauf gespart statt es für Kleines auszugeben
    // Die Handelsroute bringt je Goldstück mehr als jeder Ausbau
    if (!loss) {
      const r = s.road, why = nextBlock(s), far = peace && !r ? roadCounsel(s) : null;
      if (far && has(s, roadPay(s))) yield ['road_plan', [{ t: 'road', act: 'plan', to: far.to }], 0, undefined, far.to];
      // Für einen offenen Großauftrag bleibt das Gold für die fehlende Ware liegen
      const save = s.bulk && bulkBlock(s) === 'short' && bulkGap(s) <= bulkPay(s) / 2 ? fillCost(s, s.bulk.r) : 0;
      if (r && why === '' && has(s, roadPay(s) + save)) yield ['road_build', [{ t: 'road', act: 'build' }], roadPay(s), undefined, r.path[r.built]];
      if (r && detour(s)) yield ['road_detour', [{ t: 'road', act: 'detour' }], 0, undefined, r.path[r.path.length - 1]];
    }
    const part = loss ? null : roleCounsel(s); // eine freie Stadtrolle macht sich schnell bezahlt
    if (part) yield ['role', [{ t: 'role', city: part.city, role: part.role }], part.cost, 'ro_' + part.role];
    const town = charterDue(s), site = peace && !loss ? foundCounsel(s) : null;
    if (town >= 0) yield ['charter', [{ t: 'charter', city: town, id: s.deputy?.lean === 'mind' ? 'science' : 'trade' }], 0, s.deputy?.lean === 'mind' ? 'nc_c_science' : 'nc_c_trade'];
    if (grow && !grow.days) yield [grow.id, grow.cmds, grow.cost, grow.id === 'build' ? 'b_' + grow.what : grow.id === 'project' ? 'proj_' + grow.what : undefined];
    // Eine neue Stadt zahlt sich erst nach Jahren aus: nur, wenn Gold übrig ist und nichts Schnelleres ansteht
    const block = peace && !loss && !grow?.days ? quarterCounsel(s) : null; // Zwergstaaten bauen ihre Hauptstadt um
    if (block) yield ['quarter', [{ t: 'quarter', id: block.id }], block.cost, 'qu_' + block.id];
    if (site) yield ['town_new', [{ t: 'found', kind: site.kind }], site.cost, 'nc_' + site.kind];
    // Ein erstes Vorratslager macht sich durch Großaufträge schneller bezahlt als eine Fabrik
    if (peace && !loss && !s.store && storeBlock(s, 'build') === '') yield ['shed_build', [{ t: 'store', act: 'build' }], storeCost(s)];
    // Nichts Besseres in Sicht, alle Baustellen belegt und viel Gold übrig: ein Bautrupp mehr
    const debt = grow || site ? null : repayCounsel(s); // Zinsen sparen, wenn sonst nichts ansteht
    if (debt) yield ['repay', [{ t: 'repay', target: debt.to }], debt.cost, undefined, debt.to];
    const crew = peace && !grow ? crewCounsel(s, p) : null;
    if (crew) yield ['crew', [{ t: 'crew' }], crew];
    const grand = peace ? grandCounsel(s) : null;
    if (grand) yield ['build', [{ t: 'grand', city: grand.city, id: grand.id }], grand.cost, 'gr_' + grand.id];
    if (loan) yield ['loan', loan.cmds, loan.cost];
  } else if (area === 'science') {
    const id = techCounsel(s)?.id, x = bestSpend(s, p, deputyOn(s, 'eco') && growPlan(s) ? ['research'] : ['research', 'project', 'wonder']);
    const lab = labOpen(s) ? bestLab(s, p, DEFAULT_PARAMS, 0.4) : undefined;
    if (lab) yield ['study', [{ t: 'research', id: lab }], 0, 'tech_' + lab];
    if (id) yield ['study', [{ t: 'research', id, after: true }], 0, 'tech_' + id];
    const mate = scholarCounsel(s);
    if (mate >= 0) yield ['scholar', [{ t: 'scholar', target: mate }], scholarCost(s), undefined, mate];
    const plan = printOffers(s, 1)[0];
    if (plan && plan.id === k.research?.id && plan.days >= PRINT_LONG) yield ['print', [{ t: 'print', target: plan.from, id: plan.id, sell: false }], plan.gold, 'tech_' + plan.id, plan.from];
    const sale = s.day >= (s.printNext ?? 0) ? printBuyers(s, 1)[0] : undefined;
    if (sale && sale.gold >= PRINT_SALE * st.income) yield ['print_sell', [{ t: 'print', target: sale.to, id: sale.id, sell: true }], 0, 'tech_' + sale.id, sale.to];
    const flash = loss ? null : sparkCounsel(s); // ein Bau, der über einen Geistesblitz viel Zeit spart
    if (flash) yield ['spark', [flash.cmd], flash.cost, 'tech_' + flash.id];
    const prize = loss ? null : prizeCounsel(s);
    if (prize) yield ['prize', [{ t: 'prize' }], prize.cost, 'tech_' + prize.id];
    if (x) yield [x.id, x.cmds, x.id === 'research' ? 0 : x.cost, x.id === 'project' ? 'proj_' + x.what : x.id === 'wonder' ? 'wo_' + x.what : undefined];
  } else if (area === 'home') {
    const vow = !loss && s.factions?.demand?.yes ? promiseStep(s) : null;
    if (vow) yield ['vow', vow.cmds, vow.cost, 'fd_' + vow.id];
    const calm = (k.stab ?? 60) < 45 ? calmRemedy(s, p) : null;
    if (calm) yield ['calm', calm.cmds, calm.cost];
    // Die Richtung gibt der Spieler vor; erst danach führt der Minister den nationalen Weg weiter
    const next = s.nation?.done.length && !s.nation.cur ? nationCounsel(s) : null;
    if (next) yield ['path', [{ t: 'nation', id: next }], 0, 'nw_' + next];
    if ((k.weary ?? 0) >= 0.4 && canRally(s, p)) yield ['calm', [{ t: 'rally' }], rallyCost(s, p)];
  } else if (area === 'abroad') {
    const win = lobbyCounsel(s);
    if (win) yield ['lobby', Array.from({ length: win.n }, (): Command => ({ t: 'lobby' })), win.cost];
    for (const x of peaceSteps(s)) yield [x.act, x.cmds, 0, undefined, x.c];
    const pair = loss ? null : sisterCounsel(s);
    if (pair) yield ['sister', [{ t: 'sister', mine: pair.mine, theirs: pair.theirs }], sisterCost(s), undefined, s.owner[s.cities![pair.theirs].cell]];
    if (!loss) for (const x of friendSteps(s, p)) yield [x.act, x.cmds, x.cost, undefined, x.c];
  } else {
    // Höchste Not und niemand im Außenamt: Dann handelt der General den Frieden aus, statt das Land untergehen zu lassen
    if (!deputyOn(s, 'abroad') && lostShare(s) >= LAST_STAND) for (const x of peaceSteps(s)) if (x.act !== 'plea') yield [x.act, x.cmds, 0, undefined, x.c];
    // Flugzeuge und Raketen nutzt der General wie jedes andere Land. Atomwaffen rührt er nie an
    const hit = peace ? null : bestStrike(s, p, enemiesOf(s, p));
    if (hit) yield [hit.kind, [{ t: 'strike', kind: hit.kind, cell: hit.cell }], 0, undefined, strikeVictim(s, p, hit.cell)];
    const n = shortArmies(s) || (neighborRisk(s, p)?.armies ?? 0), purse = loss ? purseRemedy(s, p) : null, arm = armCounsel(s);
    if (n) yield ['raise', Array.from({ length: n }, (): Command => ({ t: 'recruit' })), 0];
    else if (arm) yield ['raise', arm.cmds, arm.cost];
    else if (purse?.id === 'rest') yield ['rest', purse.cmds, 0];
    // Ist das Heer versorgt und die Kasse voll, kauft er Geschwader und für den Krieg Raketen
    else if (!loss) for (const kind of ['air', 'missile'] as const) if ((kind === 'air' || !peace) && k.treasury > (peace ? WING_PEACE : WING_WAR) * weaponCost(s, p, kind) && weaponBlock(s, p, kind) === '') yield ['wing_' + kind, [{ t: 'weapon', kind }], weaponCost(s, p, kind)];
  }
  // Ist der Alltag erledigt, arbeitet jeder Bereich am Reichsziel mit
  const goal = peace && !loss ? ambitionStride(s) : null;
  if (goal?.cmds.length && !goal.days && STRIDE_AREA[goal.act] === area) yield ['goal', goal.cmds, goal.cost, 'an_' + goal.id];
}
function work(s: GameState, area: DeputyArea): void {
  const d = s.deputy!;
  for (const [act, cmds, cost, what, c] of chores(s, area)) {
    if (!has(s, cost) || !cmds.filter((c) => applyCommand(s, s.player, c)).length) continue;
    // Alltag steht nur im Protokoll und unterbricht nicht; Gleiches hintereinander zählt als ein Eintrag
    const last = d.log[0], same = last && last.topic === 'work' && last.act === act && last.what === what && last.c === c;
    d.log = [{ day: s.day, area, topic: 'work', act, ...(what ? { what } : {}), ...(c === undefined ? {} : { c }) }, ...(same ? d.log.slice(1) : d.log)].slice(0, DEPUTY_LOG);
    return; // eins nach dem anderen
  }
}
/** Vorgabe für alle Minister: wie viel liegen bleibt, und was der Wirtschaftsminister in den Städten zuerst baut. */
export function guideDeputy(s: GameState, keep: number, lean: DeputyLean): boolean {
  if (!s.deputy || DEPUTY_KEEP[keep] === undefined || LEAN[lean] === undefined) return false;
  if ((s.deputy.keep ?? 0) === keep && (s.deputy.lean ?? 'even') === lean) return false;
  if (keep) s.deputy.keep = keep; else delete s.deputy.keep;
  if (lean !== 'even') s.deputy.lean = lean; else delete s.deputy.lean;
  return true;
}
export const deputyOn = (s: GameState, a: DeputyArea): boolean => !!s.deputy?.on.includes(a);
export function setDeputy(s: GameState, area: DeputyArea, on: boolean): boolean {
  if (!AREAS.includes(area) || deputyOn(s, area) === on) return false;
  const d = (s.deputy ??= { on: [], log: [] });
  d.on = on ? [...d.on, area] : d.on.filter((x) => x !== area);
  return true;
}
/** Wo die Frage im Spiel anders heißt als beim Minister. */
const ASKED_BY: Record<string, GameEvent['type']> = { council: 'motion', affair: 'cabinet', loom: 'massing', ally: 'allianceOffer', league: 'leagueAsk', tribute: 'tributeDemand', offer: 'peaceOffer' };
/** Der ganze Rundgang der Minister am Stück. */
export function deputyStep(s: GameState): void { for (const _ of deputyParts(s)) { /* ohne Pause weiter */ } }
/** Derselbe Rundgang in Teilstücken: Alle fünf Tage prüft jeder Minister sein ganzes Ressort, zusammen wäre das ein spürbarer Ruck. */
export function* deputyParts(s: GameState): Generator<void, void> {
  const p = s.player, d = s.deputy;
  if (!d?.on.length || p < 0 || !s.countries[p]?.alive || s.exile) return;
  if (s.cities && s.day % DEPUTY_EVERY === 0) {
    for (const area of d.on) { work(s, area); yield; }
    const foes = d.on.includes('army') ? enemiesOf(s, p) : [];
    if (foes.length) { deputyOps(s, p, foes, MASTER); yield; }
  }
  const done: GameEvent['type'][] = [];
  for (const area of d.on) for (const [topic, picks, what, c] of asked(s, area)) {
    const hit = picks.find(([, cmd]) => cmd && applyCommand(s, p, cmd));
    if (!hit?.[0]) continue;
    d.log = [{ day: s.day, area, topic, act: hit[0], ...(what ? { what } : {}), ...(c !== undefined && c >= 0 ? { c } : {}) }, ...d.log].slice(0, DEPUTY_LOG);
    done.push(ASKED_BY[topic] ?? (topic as GameEvent['type']));
    if (topic === 'dilemma') s.events = s.events.filter((e) => e.type !== 'dilemma'); // sonst hielte das Spiel für eine erledigte Frage an
    // Beantwortete Angebote: Sonst hielte das Spiel an und zeigte eine Karte ohne Frage
    if (topic === 'ally' || topic === 'woo' || topic === 'league') s.events = s.events.filter((e) => !((e.type === 'allianceOffer' && e.from === c) || (e.type === 'woo' && e.phase !== 'gone') || e.type === 'leagueAsk'));
    s.events.push({ type: 'deputy', area, topic, act: hit[0], what, ...(c !== undefined && c >= 0 ? { c } : {}) });
  }
  if (done.length) forgetAsk(s, done);
}
