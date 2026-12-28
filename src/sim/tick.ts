// Ein Spieltag. Reihenfolge: Bewegung → Kampf → Belagerung → Front → Wirtschaft → Diplomatie → Ausscheiden → Siegziele → KI.

import { shiftStep } from './shift';
import { bloomStep } from './bloom';
import { sisterStep } from './sister';
import { book, closeDay, openDay } from './cashbook';
import { workStep } from './worklist';
import { leagueStep } from './league';
import { nationStep } from './nation';
import { sagaStep } from './saga';
import { wooStep } from './woo';
import { shieldStep } from './shield';
import { insightStep } from './insight';
import { COLD_WEARY, WEARY_DECAY_PER_DAY, WEARY_OCCUPIED_PER_DAY, WEARY_PER_DAY } from './balance';
import { ARMY_SIZE, DEFEND_INTERVAL, FLIP_INTERVAL, LABEL_INTERVAL, MANPOWER_REGEN_YEARS, RECRUIT_COST_PER_1000, REINFORCE_PER_DAY } from './balance';
import { aiParts, autoStep } from './ai';
import { diplomacyStep, onEliminated } from './diplomacy';
import { checkVictory } from './victory';
import { defendStep, flipStep, battleStep, moveStep, siegeStep } from './war';
import { followStep, teleportHome } from './actions';
import { guestMen, volunteerStep } from './volunteers';
import { projectStep } from './projects';
import { yearStep } from './year';
import { showdownStep } from './showdown';
import { proxyStep } from './proxy';
import { feudStep } from './feud';
import { giantStep } from './giant';
import { fallStep } from './fall';
import { yokeStep } from './yoke';
import { warbondStep } from './warbond';
import { liegeStep } from './liege';
import { ladderStep } from './ladder';
import { worldgamesStep } from './worldgames';
import { finiStep } from './fini';
import { voyageStep } from './voyage';
import { thiefStep } from './thief';
import { gazetteNews, gazetteStep } from './gazette';
import { tricksNews, tricksStep } from './tricks';
import { gearsStep } from './gears';
import { bazaarStep } from './bazaar';
import { pirateStep } from './pirate';
import { stormStep } from './storm';
import { meteorStep } from './meteor';
import { kesselStep } from './kessel';
import { grumStep } from './grum';
import { oracleNews, oracleStep } from './oracle';
import { ideasNews, ideasStep } from './ideas';
import { judgeStep } from './judge';
import { baronStep } from './baron';
import { clockStep } from './clock';
import { tinkerStep } from './tinker';
import { brokerStep } from './broker';
import { alienStep } from './alien';
import { houseStep } from './house';
import { dragonStep } from './dragon';
import { joustStep } from './joust';
import { cabalStep } from './cabal';
import { heartsStep } from './hearts';
import { postStep } from './post';
import { ferryStep } from './ferry';
import { goldenStep } from './golden';
import { upsetTick } from './upset';
import { coupStep } from './coup';
import { jointStep } from './joint';
import { courtStep } from './courted';
import { loanStep } from './loan';
import { tributeStep } from './tribute';
import { disarmed, treatyStep } from './treaty';
import { ultimatumStep } from './ultimatum';
import { marketStep } from './market';
import { expoStep } from './expo';
import { bulkStep } from './bulk';
import { storeStep } from './store';
import { plagueActive, worldEventStep } from './worldevents';
import { REVOLT_INTERVAL, revoltStep } from './revolt';
import { dilemmaStep } from './dilemma';
import { recordReplay } from './replay';
import { atWar, coldWar, coreCount, enemiesOf, hasAccess, isCore } from './state';
import { NONE as NO_ONE } from './types';
import { rebuildWarMatrix, geographyParts, updateStats } from './state';
import type { Army, GameState } from './types';
import { frontStep } from './front';
import { DIRS8, neighbor } from './grid';
import { cityStep, recordSupply, supplyRatio } from './cities';
import { mods, refreshMods } from './mods';
import { depotFactor, roleStep } from './role';
import { researchStep } from './tech';
import { STAB_INTERVAL, stabStep } from './realm';
import { tradeStep } from './trade';
import { spyStep } from './spy';
import { councilStep } from './council';
import { needStep } from './need';
import { lastStep } from './last';
import { handsStep } from './hands';
import { phoenixStep } from './phoenix';
import { napStep } from './nap';
import { tideStep } from './tide';
import { amassStep } from './amass';
import { regainStep } from './regain';
import { givebackStep } from './giveback';
import { spoilsStep } from './spoils';
import { nextStep } from './nextdoor';
import { paceStep } from './pace';
import { agentStep } from './agent';
import { squeezeStep } from './tradewar';
import { pinchStep } from './pinch';
import { bubbleStep } from './bubble';
import { voteStep } from './election';
import { firmStep } from './firm';
import { spaceStep } from './space';
import { deputyParts } from './deputy';
import { baseStep, nearBase } from './base';
import { wallStep } from './wall';
import { foundStep } from './found';
import { quarterStep } from './quarter';
import { mineStep } from './mine';
import { frostStep } from './frost';
import { ringStep } from './ring';
import { polarStep } from './polar';
import { beachStep } from './beach';
import { roadStep } from './road';
import { gateAt, gateOpen, straitStep } from './strait';
import { mateStep } from './mate';
import { schemeStep } from './warplan';
import { remnantStep } from './remnant';
import { corridorStep } from './corridor';
import { coalitionStep } from './coalition';
import { finaleStep } from './finale';
import { talksStep } from './mediate';
import { legendStep } from './legend';
import { captiveStep } from './captive';
import { forgeStep } from './forge';
import { restStep } from './rest';
import { fillRoom } from './fill';
import { convoyStep } from './convoy';
import { wedgeStep } from './wedge';
import { perilStep } from './peril';
import { dryStep } from './dry';
import { gavelStep } from './gavel';
import { callStep, musterStep } from './muster';
import { chanceStep } from './chance';
import { vassalStep } from './vassal';
import { guestStep } from './audience';
import { petStep } from './pet';
import { capsuleStep } from './capsule';
import { findStep } from './finds';
import { moleStep } from './mole';
import { cipherStep } from './cipher';
import { kickStep } from './kick';
import { feastStep } from './feast';
import { outageStep } from './outage';
import { blazeStep } from './blaze';
import { bandStep } from './band';
import { fakeStep } from './fake';
import { ratStep } from './rat';
import { lionStep } from './lion';
import { townStep } from './town';
import { coonStep } from './coon';
import { shredStep } from './shred';
import { salvoStep } from './salvo';
import { museumStep } from './museum';
import { crestStep } from './crest';
import { photoStep } from './photo';
import { airStep } from './balloon';
import { craneStep } from './crane';
import { trainStep } from './train';
import { boatStep } from './boat';
import { dogStep } from './dog';
import { sockStep } from './sock';
import { lampStep } from './lamp';
import { questStep } from './quest';
import { sweepStep } from './sweep';
import { coinStep } from './coin';
import { veilStep } from './veil';
import { glyphStep } from './glyph';
import { raftStep } from './raft';
import { quizStep } from './quiz';
import { fourStep } from './four';
import { floeStep } from './floe';
import { stillStep } from './still';
import { spanStep } from './span';
import { curlStep } from './curl';
import { eggStep } from './egg';
import { gourdStep } from './gourd';
import { sodaStep } from './soda';
import { cargoStep } from './cargo';
import { caveStep } from './cave';
import { fairStep } from './fair';
import { junctionStep } from './junction';
import { congaStep } from './conga';
import { mazeStep } from './maze';
import { pongStep } from './pong';
import { mosaicStep } from './mosaic';
import { gridlockStep } from './gridlock';
import { paddockStep } from './paddock';
import { orchardStep } from './orchard';
import { anagramStep } from './anagram';
import { roofStep } from './roof';
import { golfStep } from './golf';
import { ropeStep } from './rope';
import { canteenStep } from './canteen';
import { geeseStep } from './geese';
import { soapboxStep } from './soapbox';
import { fireworksStep } from './fireworks';
import { suitcaseStep } from './suitcase';
import { marblesStep } from './marbles';
import { atlasStep } from './atlas';
import { passesStep } from './passes';
import { anglingStep } from './angling';
import { tugStep } from './tug';
import { parcelStep } from './parcel';
import { towerStep } from './tower';
import { shadowStep } from './shadow';
import { zodiacStep } from './zodiac';
import { cakeStep } from './cake';
import { magicStep } from './magic';
import { diveStep } from './dive';
import { movieStep } from './movie';
import { incogStep } from './incog';
import { prankStep } from './prank';
import { darkStep } from './dark';
import { barterStep } from './barter';
import { loafStep } from './loaf';
import { circusStep } from './circus';
import { sheepStep } from './sheep';
import { bikeStep } from './bike';
import { morseStep } from './morse';
import { seekStep } from './seek';
import { dudStep } from './dud';
import { snowballStep } from './snowball';
import { pralineStep } from './praline';
import { pancakeStep } from './pancake';
import { heistStep } from './heist';
import { penpalStep } from './penpal';
import { fleeStep } from './flee';
import { radioStep } from './radio';
import { cogStep } from './cogs';
import { borderStep } from './border';
import { landStep } from './lander';
import { duelStep } from './tvduel';
import { speechStep } from './speech';
import { summitStep } from './summit';
import { coldStep } from './cold';
import { drillStep } from './drill';
import { clashStep } from './clash';
import { cabinetStep } from './cabinet';
import { fameStep } from './fame';
import { inheritWonders, wonderStep } from './wonders';
import { ambitionStep } from './ambition';
import { afterStep, dozeStep, noteEnd } from './aftermath';
import { warAimStep } from './waraim';
import { pleaStep } from './plea';
import { yieldStep } from './surrender';
import { settleStep } from './occupation';
import { crisisStep } from './crisis';
import { exileStep, startExile } from './exile';
import { eraStep } from './era';
import { factionStep } from './faction';
import { missionStep } from './missions';
import { BLOCKADE_INTERVAL, blockadeStep, fleetStep } from './navy';
import { isFleet, unit } from './units';

const NONE = NO_ONE; // lokal: in den Schleifen über alle Zellen ist ein importierter Wert im Testlauf spürbar langsamer

/** Ein ganzer Spieltag am Stück. */
export function tick(s: GameState): void {
  for (const _ of tickParts(s)) { /* ohne Pause weiter */ }
}

/**
 * Derselbe Spieltag in kleinen Teilen: Nach jedem yield darf die Oberfläche ein Bild zeichnen (siehe ui/dayloop.ts).
 * Dazwischen darf niemand den Spielstand ändern oder speichern; erst am Ende ist der Tag vollständig.
 */
export function* tickParts(s: GameState): Generator<void, void> {
  s.events = [];
  s.day++;
  const cash = openDay(s);
  refreshMods(s); yield;
  moveStep(s); yield;
  battleStep(s); yield;
  frostStep(s); yield;
  clashStep(s); yield;
  siegeStep(s); yield;
  if (s.cities) frontStep(s); yield;
  if (s.day % DEFEND_INTERVAL === 0) defendStep(s); yield;
  if (s.day % FLIP_INTERVAL === 0) flipStep(s); yield;
  if (s.cities) corridorStep(s); yield;
  borderStep(s); yield;
  expelStep(s); yield;
  remnantStep(s); yield;
  updateStats(s); yield;
  if (cash && s.countries[cash.p].alive) cash.daily = s.stats[cash.p].income - s.stats[cash.p].upkeep;
  economyStep(s); yield;
  if (s.day % WEARY_INTERVAL === 0) wearyStep(s); yield;
  projectStep(s); yield;
  if (s.cities) yield* worldParts(s);
  tributeStep(s); yield;
  pleaStep(s); yield;
  yieldStep(s); yield;
  if (s.cities) { treatyStep(s); ultimatumStep(s); }
  worldEventStep(s); yield;
  if (s.cities) paceStep(s); yield;
  dilemmaStep(s); yield;
  if (s.day % REVOLT_INTERVAL === 0) revoltStep(s); yield;
  reinforceStep(s); yield;
  diplomacyStep(s); yield;
  const gone = eliminationStep(s);
  checkVictory(s);
  recordHistory(s); shiftStep(s);
  recordReplay(s);
  // Nach dem Ausscheiden eines Landes sofort neu: sonst stünde sein Name noch bis zu 10 Tage auf der Karte.
  if (s.day % LABEL_INTERVAL === 0 || gone) { yield; yield* geographyParts(s); yield; }
  s.truces = s.truces.filter((t) => t.until > s.day);
  yield* aiParts(s);
  autoStep(s); yield;
  if (s.cities) { fleetStep(s); yield; paceStep(s); yield* deputyParts(s); yield; postStep(s); gazetteNews(s); yield; tricksNews(s); ideasNews(s); oracleNews(s); yield; clockStep(s); tinkerStep(s); }
  closeDay(s, cash);
}

/** Alles, was Städte, Rohstoffe und Forschung braucht (nur in Welten mit Kartenzusätzen). */
function* worldParts(s: GameState): Generator<void, void> {
  cityStep(s); book(s, 'build', () => workStep(s), 'city'); yield;
  sisterStep(s); expoStep(s); bloomStep(s); insightStep(s); yield;
  researchStep(s); yield;
  if (s.day % STAB_INTERVAL === 0) stabStep(s); yield;
  marketStep(s); storeStep(s); bulkStep(s); if (s.day % 10 === 5) tradeStep(s); yield;
  loanStep(s); yield;
  showdownStep(s); yield;
  feudStep(s); giantStep(s); cabalStep(s); fallStep(s); yokeStep(s); warbondStep(s); liegeStep(s); ladderStep(s); worldgamesStep(s); finiStep(s); voyageStep(s); thiefStep(s); gazetteStep(s); tricksStep(s); book(s, 'event', () => ideasStep(s), 'idea'); gearsStep(s); oracleStep(s); grumStep(s); bazaarStep(s); pirateStep(s); stormStep(s); meteorStep(s); kesselStep(s); judgeStep(s); baronStep(s); brokerStep(s); alienStep(s); houseStep(s); dragonStep(s); joustStep(s); yield;
  proxyStep(s); yield;
  heartsStep(s); yield;
  courtStep(s); yield;
  yearStep(s); yield;
  fameStep(s); yield;
  cabinetStep(s); yield;
  agentStep(s); yield;
  needStep(s); lastStep(s); tideStep(s); amassStep(s); regainStep(s); givebackStep(s); spoilsStep(s); phoenixStep(s); napStep(s); handsStep(s); nextStep(s); yield;
  coalitionStep(s); yield;
  finaleStep(s); yield;
  warAimStep(s); yield;
  dozeStep(s); followStep(s); volunteerStep(s); afterStep(s); yield;
  if (s.day % BLOCKADE_INTERVAL === 0) blockadeStep(s); yield;
  spyStep(s); yield;
  councilStep(s); yield;
  wonderStep(s); yield;
  book(s, 'mission', () => missionStep(s), 'done'); yield;
  paceStep(s); yield;
  book(s, 'home', () => factionStep(s), 'faction'); yield;
  voteStep(s); duelStep(s); yield;
  eraStep(s); yield;
  exileStep(s); fleeStep(s); radioStep(s); yield;
  ambitionStep(s); yield;
  nationStep(s); yield;
  crisisStep(s); yield;
  settleStep(s); yield;
  shieldStep(s); yield;
  leagueStep(s); yield;
  wooStep(s); yield;
  roleStep(s); yield;
  paceStep(s); yield;
  vassalStep(s); yield;
  summitStep(s); yield;
  speechStep(s); yield;
  guestStep(s); petStep(s); capsuleStep(s); findStep(s); moleStep(s); yield;
  drillStep(s); yield;
  restStep(s); yield;
  forgeStep(s); yield;
  coldStep(s); yield;
  squeezeStep(s); yield;
  pinchStep(s); yield;
  perilStep(s); yield;
  ferryStep(s); yield;
  jointStep(s); goldenStep(s); upsetTick(s); coupStep(s); yield;
  musterStep(s); callStep(s); dryStep(s); gavelStep(s); yield;
  wedgeStep(s); yield;
  cogStep(s); convoyStep(s); cipherStep(s); kickStep(s); feastStep(s); outageStep(s); blazeStep(s); bandStep(s); fakeStep(s); ratStep(s); lionStep(s); shredStep(s); coonStep(s); boatStep(s); dogStep(s); sockStep(s); lampStep(s); questStep(s); sweepStep(s); coinStep(s); veilStep(s); glyphStep(s); raftStep(s); quizStep(s); fourStep(s); floeStep(s); stillStep(s); spanStep(s); eggStep(s); gourdStep(s); sodaStep(s); cargoStep(s); caveStep(s); fairStep(s); junctionStep(s); congaStep(s); mazeStep(s); pongStep(s); mosaicStep(s); gridlockStep(s); paddockStep(s); orchardStep(s); anagramStep(s); roofStep(s); golfStep(s); ropeStep(s); canteenStep(s); geeseStep(s); soapboxStep(s); fireworksStep(s); suitcaseStep(s); marblesStep(s); atlasStep(s); passesStep(s); anglingStep(s); tugStep(s); parcelStep(s); towerStep(s); shadowStep(s); zodiacStep(s); cakeStep(s); magicStep(s); diveStep(s); movieStep(s); incogStep(s); prankStep(s); darkStep(s); barterStep(s); loafStep(s); circusStep(s); sheepStep(s); bikeStep(s); morseStep(s); seekStep(s); dudStep(s); snowballStep(s); pralineStep(s); pancakeStep(s); heistStep(s); penpalStep(s); curlStep(s); airStep(s); craneStep(s); trainStep(s); photoStep(s); crestStep(s); museumStep(s); townStep(s); salvoStep(s); landStep(s); yield;
  captiveStep(s); yield;
  legendStep(s); yield;
  talksStep(s); yield;
  bubbleStep(s); yield;
  firmStep(s); yield;
  spaceStep(s); yield;
  mateStep(s); yield;
  schemeStep(s); yield;
  straitStep(s); yield;
  baseStep(s); yield;
  foundStep(s); quarterStep(s); yield;
  mineStep(s); yield;
  ringStep(s); yield;
  polarStep(s); yield;
  beachStep(s); yield;
  roadStep(s); yield;
  wallStep(s); yield;
  sagaStep(s); yield;
  chanceStep(s); yield;
}

export const HISTORY_INTERVAL = 30;
const WEARY_INTERVAL = 5;
let lostCore = new Int32Array(0);

/**
 * Kriegsmüdigkeit: steigt mit jedem Kriegstag, schneller, wenn der Feind Kernland besetzt hält,
 * und klingt im Frieden ab. Sie kostet einen Teil des Einkommens und macht Frieden attraktiver.
 */
export function wearyStep(s: GameState): void {
  const n = s.countries.length;
  if (lostCore.length !== n) lostCore = new Int32Array(n);
  lostCore.fill(0);
  const cells = s.landCells, core = s.core, owner = s.owner, fight = atWar, count = s.wars.length ? cells.length : 0;
  for (let k = 0; k < count; k++) {
    const i = cells[k], c = core[i], o = owner[i];
    if (o !== c && c >= 0 && c < n && o !== NONE && fight(s, c, o)) lostCore[c]++;
  }
  for (const c of s.countries) {
    if (!c.alive) continue;
    const w = c.weary ?? 0;
    if (enemiesOf(s, c.id).length > 0) {
      const occ = lostCore[c.id] / Math.max(1, coreCount(s, c.id));
      c.weary = Math.min(1, w + WEARY_INTERVAL * (WEARY_PER_DAY + WEARY_OCCUPIED_PER_DAY * occ) * Math.max(0.2, 1 + mods(s, c.id).weary) * (s.wars.every((x) => (x.a !== c.id && x.b !== c.id) || coldWar(s, x)) ? COLD_WEARY : 1));
    } else if (w > 0) {
      c.weary = Math.max(0, w - WEARY_INTERVAL * WEARY_DECAY_PER_DAY);
      if (c.weary === 0) delete c.weary;
    }
  }
}

/** Verlauf des Spielerlandes für die Kurven im Panel und im Ergebnisfenster. */
export function recordHistory(s: GameState): void {
  const p = s.player;
  if (p < 0 || s.day % HISTORY_INTERVAL !== 0 || !s.countries[p].alive) return;
  const st = s.stats[p];
  (s.history ??= []).push(s.day, st.cells, Math.round(st.income * 100), Math.round(st.armyStrength / 1000));
}

/** Armeen auf dem Land eines Landes, mit dem kein Krieg (mehr) herrscht, kehren heim. */
export function expelStep(s: GameState): void {
  for (const a of s.armies) {
    if (s.terrain[a.cell] === 0) continue;
    const o = s.owner[a.cell];
    if (o === a.owner || o === NONE || atWar(s, a.owner, o) || hasAccess(s, a.owner, o)) continue;
    // Auf der Durchfahrt durch eine offene Meerenge: Wer dort nur kurz ist und weiterfährt, wird nicht heimgeschickt
    const gate = a.next >= 0 || a.path.length ? gateAt(s, a.cell) : undefined;
    if (gate && gateOpen(s, gate, a.owner)) continue;
    teleportHome(s, a);
  }
}

export function economyStep(s: GameState): void {
  const plague = plagueActive(s);
  recordSupply(s);
  for (const c of s.countries) {
    if (!c.alive) continue;
    const st = s.stats[c.id];
    c.treasury += st.income - st.upkeep;
    c.manpower = Math.min(st.manpowerCap + guestMen(c, st.manpowerCap), c.manpower + (st.manpowerCap / (365 * MANPOWER_REGEN_YEARS)) * (plague ? 0.5 : 1) * Math.max(0.2, 1 + mods(s, c.id).regen) * (0.6 + 0.4 * supplyRatio(s, c.id, 0)));
    if (c.treasury < 0) {
      // Pleite: Truppen desertieren
      for (const a of s.armies) if (a.owner === c.id) { a.strength *= 0.99; a.morale = Math.max(0, a.morale - 0.01); }
      if (c.air && s.day % 30 === 0) c.air--; // unbezahlte Geschwader werden aufgelöst
    }
  }
}

/**
 * Verstärkung: Armeen, die ruhig im eigenen Kerngebiet stehen, füllen sich langsam bis zur Sollstärke auf.
 * Kostet Rekruten und Gold wie das Aufstellen; reicht beides nicht, passiert nichts.
 */
export function reinforceStep(s: GameState): void {
  const step = ARMY_SIZE * REINFORCE_PER_DAY, limit = fillRoom(s);
  let paid = 0;
  for (const a of s.armies) {
    if (a.strength >= ARMY_SIZE || a.battle || a.retreating || a.siege || a.cut) continue;
    const depot = isFleet(a) ? 1 : depotFactor(s, a), out = nearBase(s, a.owner, a.cell); // am Stützpunkt wie daheim
    if (isFleet(a) ? !nearHome(s, a) && !out : depot === 1 && !out && !isCore(s, a.cell, a.owner)) continue;
    if (s.treaties && disarmed(s, a.owner)) continue;
    const c = s.countries[a.owner];
    const each = (RECRUIT_COST_PER_1000 * c.costFactor * unit(a).cost) / 1000, mine = a.owner === s.player;
    const men = Math.min(step * depot, ARMY_SIZE - a.strength, c.manpower, mine ? (limit - paid) / each : Infinity);
    if (men < 1) continue;
    const cost = men * each;
    if (c.treasury < cost) continue;
    if (mine) paid += cost;
    c.treasury -= cost;
    c.manpower -= men;
    a.strength += men;
  }
  if (s.player >= 0 && s.cities) { if (paid > 0) s.fillPay = paid; else delete s.fillPay; }
}

/** Liegt die Flotte vor der eigenen Küste? */
function nearHome(s: GameState, a: Army): boolean {
  for (const [dx, dy] of DIRS8) { const c = neighbor(a.cell, dx, dy, s.W, s.H); if (c >= 0 && isCore(s, c, a.owner) && s.owner[c] === a.owner) return true; }
  return false;
}

export function eliminationStep(s: GameState): boolean {
  let any = false;
  for (const c of s.countries) {
    if (!c.alive || s.stats[c.id].cells > 0) continue;
    any = true;
    c.alive = false;
    c.fellOn = s.day; // erobertes Land wird erst nach und nach eingegliedert
    const killer = s.wars.find((w) => w.a === c.id || w.b === c.id);
    const by = killer ? (killer.a === c.id ? killer.b : killer.a) : -1;
    inheritWonders(s, c.id, by);
    s.events.push({ type: 'eliminated', country: c.id, by });
    s.armies = s.armies.filter((a) => a.owner !== c.id);
    if (c.id !== s.player && s.player >= 0) noteEnd(s, s.player, c.id);
    s.wars = s.wars.filter((w) => w.a !== c.id && w.b !== c.id);
    rebuildWarMatrix(s);
    onEliminated(s, c.id);
    if (c.id === s.player) startExile(s);
  }
  return any;
}

/** Datum eines Spieltags als ISO-String (JJJJ-MM-TT). */
export function dateOf(s: GameState, day = s.day): string {
  const d = new Date(s.startDate + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + day);
  return d.toISOString().slice(0, 10);
}
