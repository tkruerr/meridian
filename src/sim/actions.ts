// Alle Eingriffe in den Spielstand laufen über Befehle (Commands). So bleibt die Simulation
// nachvollziehbar und lässt sich später für Mehrspieler (Befehle verteilen statt Zustand) nutzen.

import {
  ARMY_SIZE,
  RALLY_AMOUNT,
  RALLY_COOLDOWN_DAYS,
  RALLY_COST_DAYS,
  REPARATION_DAYS,
  THREAT_GROWTH,
  CAPITAL_WAR_SCORE,
  IMPROVE_COOLDOWN_DAYS,
  IMPROVE_COST_DAYS,
  INVEST_COOLDOWN_DAYS,
  INVEST_COST_DAYS,
  INVEST_PRICE_STEP,
  INVEST_GAIN,
  MIN_ARMY,
  MIN_RECRUIT,
  RECRUIT_COST_PER_1000,
  REL_BREAK_ALLIANCE,
  REL_IMPROVE,
  THREAT_VASSAL,
  TRUCE_DAYS,
  UPKEEP_PER_1000_PER_DAY,
  VASSAL_DEMAND_SCORE,
  WAR_GOAL,
  WAR_TIRED_DAYS,
  GUARD_RADIUS,
  MERC_POOL,
  MERC_REGEN_DAYS,
  MERC_SIZE,
  MERC_COST_FACTOR,
  MERC_UPKEEP_FACTOR,
  ANNEX_DAYS,
  ANNEX_COST_DAYS,
  LOOT_DAYS,
} from './balance';
import {
  addRelation,
  addThreat,
  aiAcceptsAlliance,
  alliesOf,
  breakAlliance,
  leaveLeague,
  formAlliance,
  guarantee,
  linked,
  revokeGuarantee,
  onWarDeclared,
  openWar,
  vassalsOf,
  relation,
} from './diplomacy';
import { cellDistance, neighbor } from './grid';
import { navalOf, PathFinder } from './path';
import { atWar, enemiesOf, findWar, coldWar, hasTruce, isCore, rebuildAccessMatrix, rebuildWarMatrix, updateGeography, updateStats } from './state';
import type { PlacardTheme, SkyId, ChatAct, CoupAct, CoupNight, UpsetAct, GoldenId, FinalePath, AffairAct, Army, BuildingId, CaughtAct, CityRole, ClashAct, CourseId, ExileAct, FleetJob, GameState, GeneralTrait, LeagueFocus, MinisterId, MotionKind, OccId, OpId, PostId, ProjectId, Res, SpyOp, SpyTurn, Stance, StrikeKind, TitleId, UnitKind, War } from './types';
import { startProject } from './projects';
import { sue, type SueKind } from './ways';
import { meetCall, setMuster } from './muster';
import { acceptDeal, disarmed, proposeTreaty, type Clause } from './treaty';
import { answerUltimatum, sendUltimatum } from './ultimatum';
import { answerTribute, demandTribute } from './tribute';
import { incite } from './revolt';
import { subsidize } from './subsidy';
import { resolveDilemma } from './dilemma';
import { setEraFocus } from './era';
import { exileAct } from './exile';
import { chatDemand, answerDemand } from './faction';
import { dropRole, setRole } from './role';
import { buildQuarter } from './quarter';
import type { QuarterId } from './types';
import { buildInCity, citiesOf, harborCell, supplyRatio } from './cities';
import { hireCrew } from './crew';
import { nameCity } from './christen';
import { nightShift } from './nightshift';
import { givePrize } from './prize';
import { bidExpo, buildPavilion } from './expo';
import { bulkSend } from './bulk';
import { patentGift } from './patent';
import { sisterJoin, sisterLeave } from './sister';
import { advertise } from './tourism';
import { buyClaim, defaultLoan, forgive, lend, loanWar, repay } from './loan';
import { showdownAct, showdownStare, type ShowdownAct } from './showdown';
import { setOmen, setMotto, skyShow } from './year';
import { promote } from './career';
import { placardVote, answerLost, campaign } from './election';
import { meetFirm } from './firm';
import { countHit, meetSpace } from './space';
import { askMate, mateHolds, MATE_LOSS, settleMate } from './mate';
import { guideDeputy, setDeputy } from './deputy';
import { leaveBase, rentBase } from './base';
import { pickFrost } from './frost';
import { bridgeStep, polarAct } from './polar';
import { ringAct, type RingAct } from './ring';
import { charter, foundCity, moveSeat } from './found';
import { book, cashKey, cashTag } from './cashbook';
import { growMine } from './mine';
import { moveBeach, steer, type BeachMove } from './beach';
import { moveRoad, planRoad, type RoadMove } from './road';
import { buildWall, dropWall } from './wall';
import { barStrait, gateAt, gateOpen, setStrait, straitOwner } from './strait';
import { dropScheme, prepGo, startScheme } from './warplan';
import { meetTalks, startTalks } from './mediate';
import { giveLore, meetFallen } from './legend';
import { answerEvent } from './answer';
import { setWarAim } from './waraim';
import { noteEnd, noteLand, setAftermath } from './aftermath';
import { startDrill } from './drill';
import { actCold, meetCrisis } from './cold';
import { meetLoom } from './loom';
import { meetProxy } from './proxy';
import { meetFeud } from './feud';
import { doHearts } from './hearts';
import { answerMail } from './post';
import { buyPass, meetFerry } from './ferry';
import { setGolden } from './golden';
import { doUpset } from './upset';
import { meetCoup, tuneCoup } from './coup';
import { setJoint } from './joint';
import { answerCourt } from './courted';
import { meetPeril } from './peril';
import { meetDry } from './dry';
import { meetGavel } from './gavel';
import { meetGiant } from './giant';
import { meetFall } from './fall';
import { meetJab } from './jab';
import { meetYoke } from './yoke';
import { meetWarbond } from './warbond';
import { meetLiege } from './liege';
import { meetLadder } from './ladder';
import { meetWorldgames } from './worldgames';
import { meetFini } from './fini';
import { meetVoyage } from './voyage';
import { meetThief } from './thief';
import { meetGazette } from './gazette';
import { playTrick } from './tricks';
import { gearPeace, pullGear } from './gears';
import { answerBid, buyBazaar, fussBazaar, sneakBazaar, type BidAct } from './bazaar';
import { stormAct, type StormAct } from './storm';
import { meteorAct, type MeteorAct } from './meteor';
import { kesselAct, type KesselAct } from './kessel';
import { endPirate, haltPirate, hirePirate, huntPirate, skipPirate, trapPirate } from './pirate';
import { helpGrum, lureGrum, pushGrum, skipGrum } from './grum';
import { tipOracle, wishOracle, type OracleWho } from './oracle';
import { closeMix, pickStar, playIdea } from './ideas';
import { meetJudge } from './judge';
import { meetBaron } from './baron';
import { meetClock } from './clock';
import { tinker } from './tinker';
import { meetBroker } from './broker';
import { meetAlien } from './alien';
import { buildRoom, moveRoom } from './house';
import { meetDragon } from './dragon';
import { joustMove } from './joust';
import { endLead, fightLead, startLead } from './lead';
import { noteLuck, pickLuck } from './luck';
import { meetCabal } from './cabal';
import { meetPinch } from './pinch';
import { forgeFx, meetForge, startForge } from './forge';
import { rouse, setRest } from './rest';
import { setFill } from './fill';
import { huntShoot, meetConvoy } from './convoy';
import { meetBubble } from './bubble';
import { meetCaptive, sneakMove } from './captive';
import { meetWedge } from './wedge';
import { answerSqueeze, squeezeAct, startSqueeze } from './tradewar';
import type { DeputyLean, GrandId, StoreAct, SpoilsAct, GivebackAct, RegainAct, AmassAct, TideAct, NapAct, PhoenixPlan, NextAct, HandsAct, LastAct, RefillMode, FiniJob, LeadLane, JoustAct, DragonAct, RoomId, AlienAct, BrokerAct, BaronAct, JudgeAct, TrickId, GearId, BazaarId, GrumNeed, OracleTip, IdeaId, StarId, GazetteAct, ThiefAct, VoyageAct, WorldgamesAct, LadderAct, LiegeAct, WarbondAct, JabTone, YokeAct, LuckId, CabalAct, FallAct, DryAct, GavelAct, GiantAct, CallAct, OmenId, MailAnswer, FerryAct, MoleClue, SneakAct, SlipAct, TripId, MateAct, MateDeal, StandingId, PolarAct, FrostPick, CityCharter, SiteKind, WallWork, DeputyArea, StraitId, StraitMode, PrepId, SpaceAct, FirmAct, CampaignAct, FactionId, LostAct, MediateMove, MediateTerms, FallenAct, LoreId, AfterId, CaptureId, DrillKind, FeudAct, ProxyAct, HeartsAct, CourtAct, LoomAct, PerilAct, PinchAct, WedgeAct, CaptiveAct, FibId, BubbleAct, ConvoyAct, ForgeKind, SqueezeAim, SqueezeAnswer, ColdAct, CrisisAct, NeedId, MottoId, SummitAsk, SummitTone, VassalRule, WarAimId, SpeechTone } from './types';
import { bump, counter } from './counters';
import { mods } from './mods';
import { hasTech, setResearch } from './tech';
import { answerWoo, type WooAnswer } from './woo';
import { foundLeague, answerLeague, fundLeague, joinLeague, quitLeague, setFocus, unite } from './league';
import { buyShield, endShield, isNeutral, setNeutral } from './shield';
import { appoint, attackFactorBase, isFleet, UNITS } from './units';
import { setCourse, setDraft, setTax } from './realm';
import { storeAct } from './store';
import { dropWork, planWork } from './worklist';
import { setDuty, type Duty } from './duty';
import { buildGrand } from './grand';
import { sellPrint } from './blueprint';
import { scholarJoin, scholarLeave } from './scholar';
import { renew, tradeUp, cancelTrade, makeDeal, makePact } from './trade';
import { buyWeapon, strike } from './strikes';
import { startSpy } from './spy';
import { lobby, propose, vote } from './council';
import { setRule } from './vassal';
import { takeChance } from './chance';
import { guestSay } from './audience';
import { takeFind } from './finds';
import { feastSeat } from './feast';
import { outageTurn } from './outage';
import { blazeDrop } from './blaze';
import { bandPlay } from './band';
import { fakeLook } from './fake';
import { ratStepOn } from './rat';
import { landGo } from './lander';
import { duelSay } from './tvduel';
import { lionBar } from './lion';
import { townPut } from './town';
import { noteKeeps } from './vitrine';
import { cupAsk, noteCup } from './cup';
import { noteAlbum } from './album';
import { coonPick } from './coon';
import { shredSwap } from './shred';
import { salvoShot } from './salvo';
import { museumPack } from './museum';
import { crestPick } from './crest';
import { photoCall, photoSnap } from './photo';
import { airGo } from './balloon';
import { craneDrop } from './crane';
import { trainMove } from './train';
import { boatGo } from './boat';
import { dogGo } from './dog';
import { sockGo } from './sock';
import { lampGo } from './lamp';
import { questGo } from './quest';
import { sweepGo } from './sweep';
import { coinGo } from './coin';
import { veilGo } from './veil';
import { glyphGo } from './glyph';
import { raftGo } from './raft';
import { quizGo } from './quiz';
import { fourGo } from './four';
import { floeGo } from './floe';
import { stillGo } from './still';
import { spanGo } from './span';
import { curlGo } from './curl';
import { eggGo } from './egg';
import { gourdGo } from './gourd';
import { sodaGo } from './soda';
import { cargoGo } from './cargo';
import { caveGo } from './cave';
import { fairGo } from './fair';
import { junctionGo } from './junction';
import { congaGo } from './conga';
import { mazeGo } from './maze';
import { pongGo } from './pong';
import { mosaicGo } from './mosaic';
import { gridlockGo } from './gridlock';
import { paddockGo } from './paddock';
import { orchardGo } from './orchard';
import { anagramGo } from './anagram';
import { roofGo } from './roof';
import { golfGo } from './golf';
import { ropeGo } from './rope';
import { canteenGo } from './canteen';
import { geeseGo } from './geese';
import { soapboxGo } from './soapbox';
import { fireworksGo } from './fireworks';
import { suitcaseGo } from './suitcase';
import { marblesGo } from './marbles';
import { atlasGo } from './atlas';
import { passesGo } from './passes';
import { anglingGo } from './angling';
import { tugGo } from './tug';
import { parcelGo } from './parcel';
import { towerGo } from './tower';
import { shadowGo } from './shadow';
import { zodiacGo } from './zodiac';
import { cakeGo } from './cake';
import { magicGo } from './magic';
import { capsuleGo } from './capsule';
import { diveGo } from './dive';
import { movieGo } from './movie';
import { incogGo } from './incog';
import { prankAsk, prankLook, prankNo, prankSay } from './prank';
import { petDo, petName, petStroke, petTake } from './pet';
import { darkGo } from './dark';
import { barterGo } from './barter';
import { loafGo } from './loaf';
import { circusGo } from './circus';
import { sheepGo } from './sheep';
import { bikeGo } from './bike';
import { morseGo } from './morse';
import { seekGo } from './seek';
import { dudGo } from './dud';
import { snowballGo } from './snowball';
import { pralineGo } from './praline';
import { pancakeGo } from './pancake';
import { heistGo } from './heist';
import { penpalGo } from './penpal';
import { fleeGo, type FleeAct } from './flee';
import { radioGo } from './radio';
import { cogPut } from './cogs';
import { kickAt } from './kick';
import { cipherSkip, cipherTry } from './cipher';
import { moleAsk, moleBlame, moleSkip } from './mole';
import { speechAide, speechCalm, speechPause, speechSay, speechSkip } from './speech';
import { summitAsk, summitHello, summitDoor, summitGrip, summitTrip, summitInvite, summitLeave, summitSay, summitSlip } from './summit';
import { scoutClash, settleClash } from './clash';
import { setTurn, settleCaught, turnSafe } from './agent';
import { fire, hire, settleAffair } from './cabinet';
import { setStance, startOp } from './front';
import { chooseAmbition } from './ambition';
import { startNation } from './nation';
import { answerSaga } from './saga';
import { answerPlea, plea } from './plea';
import { askCover } from './cover';
import { answerYield, surrender } from './surrender';
import { setOcc } from './occupation';
import { setAid } from './crisis';
import { swapMission } from './missions';
import { deedOf, noteDeed } from './fame';
import { answerTwist, laterFinale, pushFinale, startFinale } from './finale';
import { plotAct, plotHear, type PlotAct } from './plot';
import { setNeed } from './need';
import { lastAct } from './last';
import { setHands } from './hands';
import { setPhoenix } from './phoenix';
import { napAct } from './nap';
import { tideAct } from './tide';
import { amassAct, startAmass } from './amass';
import { regainAct } from './regain';
import { givebackAct } from './giveback';
import { noteDeal, spoilsAct } from './spoils';
import { nextAct } from './nextdoor';
import { setCapture } from './capture';
import { dedicate, race, type OpeningId, type RaceAct } from './race';
import { inheritWonders, startWonder } from './wonders';

export type PeaceTerms = 'status' | 'vassal' | 'gold';

export type Command =
  | { t: 'declareWar'; target: number }
  | { t: 'offerPeace'; target: number; terms?: PeaceTerms }
  | { t: 'acceptPeace'; target: number; terms?: PeaceTerms }
  | { t: 'rejectPeace'; target: number }
  | { t: 'treaty'; target: number; list: Clause[] }
  | { t: 'ultimatum'; target: number; what: Clause }
  | { t: 'answerUltimatum'; target: number; yes: boolean }
  | { t: 'proposeAlliance'; target: number }
  | { t: 'breakAlliance'; target: number }
  | { t: 'improveRelations'; target: number }
  | { t: 'independence' }
  | { t: 'dilemma'; opt: number }
  | { t: 'sue'; target: number; kind: SueKind }
  | { t: 'hush'; key: string }
  | { t: 'muster'; on: boolean }
  | { t: 'standing'; mode: StandingId }
  | { t: 'guarantee'; target: number }
  | { t: 'revokeGuarantee'; target: number }
  | { t: 'recruit'; mercs?: boolean; kind?: UnitKind }
  | { t: 'research'; id: string; after?: boolean }
  | { t: 'resBudget'; level: number }
  | { t: 'tax'; v: number }
  | { t: 'draft'; v: number }
  | { t: 'course'; id: CourseId }
  | { t: 'city'; city: number; b: BuildingId }
  | { t: 'general'; id: number; trait?: GeneralTrait }
  | { t: 'pact'; target: number }
  | { t: 'deal'; target: number; r: Res; sell: boolean }
  | { t: 'cancelTrade'; target: number; r: number }
  | { t: 'renew'; target: number; r: number } // Rohstoffvertrag zum Tagespreis neu abschließen
  | { t: 'weapon'; kind: StrikeKind }
  | { t: 'strike'; kind: StrikeKind; cell: number }
  | { t: 'spy'; target: number; op: SpyOp }
  | { t: 'vote'; yes: boolean }
  | { t: 'lobby' }
  | { t: 'motion'; kind: MotionKind; target: number }
  | { t: 'wonder'; id: string }
  | { t: 'capture'; id: CaptureId | 'none' }
  | { t: 'plot'; act: PlotAct }
  | { t: 'plot'; act: 'hear'; c: number }
  | { t: 'finale'; act: FinalePath | 'later' | 'push' | 'pay' | 'refuse' }
  | { t: 'need'; id: NeedId }
  | { t: 'last'; act: LastAct }
  | { t: 'phoenix'; plan: PhoenixPlan }
  | { t: 'nap'; act: NapAct }
  | { t: 'tide'; act: TideAct }
  | { t: 'spoils'; act: SpoilsAct; target?: number; foe?: number }
  | { t: 'giveback'; act: GivebackAct }
  | { t: 'regain'; act: RegainAct }
  | { t: 'amass'; foe: number }
  | { t: 'amassAct'; act: AmassAct }
  | { t: 'nextdoor'; act: NextAct }
  | { t: 'hands'; act: HandsAct | 'later' | 'feast' }
  | { t: 'race'; act: RaceAct }
  | { t: 'opening'; id: OpeningId }
  | { t: 'swapMission'; i: number }
  | { t: 'ambition'; id: string }
  | { t: 'nation'; id: string }
  | { t: 'saga'; opt: number }
  | { t: 'aid'; level: number }
  | { t: 'occ'; id: OccId }
  | { t: 'neutral'; on: boolean }
  | { t: 'league' | 'leagueFocus'; focus: LeagueFocus }
  | { t: 'leagueInvite' | 'leagueJoin' | 'unite'; target: number }
  | { t: 'leagueFund' | 'leagueQuit' }
  | { t: 'eraFocus'; id: TitleId }
  | { t: 'exile'; act: ExileAct | 'rise' | 'quit' }
  | { t: 'demand'; yes: boolean; advance?: boolean }
  | { t: 'chat'; act: ChatAct } // Plauderei vor einer Forderung
  | { t: 'role'; city: number; role: CityRole | '' }
  | { t: 'protect' | 'unprotect'; target: number }
  | { t: 'hire'; id: MinisterId | '' }
  | { t: 'fire'; post: PostId }
  | { t: 'affair'; act: AffairAct }
  | { t: 'clash'; act: ClashAct }
  | { t: 'clash'; act: 'path'; n: number } // Schleichweg zur Flanke, -1 sucht nicht
  | { t: 'summit'; act: 'invite'; target: number }
  | { t: 'summit'; act: 'say'; id: SummitTone }
  | { t: 'summit'; act: 'ask'; id: SummitAsk }
  | { t: 'summit'; act: 'slip'; id: SlipAct }
  | { t: 'summit'; act: 'hello'; id: SlipAct }
  | { t: 'summit'; act: 'door'; id: SlipAct } // zweiter Anlauf an der Tür
  | { t: 'summit'; act: 'grip'; v: number } // Händedruck, 0 sanft bis 1 fest, -1 nur nicken
  | { t: 'summit'; act: 'trip'; id: TripId | 'home' }
  | { t: 'summit'; act: 'leave' }
  | { t: 'speech'; act: 'say'; id: SpeechTone }
  | { t: 'speech'; act: 'calm'; id: SlipAct }
  | { t: 'speech'; act: 'pause'; v: number } // Pause im Beifall, 0 still bis 1 tosend, -1 redet weiter
  | { t: 'speech'; act: 'skip' | 'aide' }
  | { t: 'guest'; pick: 0 | 1 | 2 }
  | { t: 'find' }
  | { t: 'tvduel'; pick: number } // Nummer der Antwort, -1 gehen
  | { t: 'lander'; at: number } // Zug 0 bis 8, -1 Bordcomputer
  | { t: 'cogs'; at: number } // Zahnrad 0 bis 5, -1 Werkstatt
  | { t: 'radio'; picks: number[] | null } // Radio Heimat: das Haus jeder Sendung, null abgesagt
  | { t: 'flee'; act: FleeAct | -1 } // Schritt auf der Flucht, -1 gleich in den Heuwagen
  | { t: 'penpal'; pick: number } // Antwort auf den Brief von der Front
  | { t: 'heist'; at: number } // Versteck oder Person, -1 abgesagt
  | { t: 'pancake'; at: number } // unter diesem Platz wenden, -1 abgesagt
  | { t: 'praline'; take: number } // eins bis drei Pralinen, -1 abgelehnt
  | { t: 'snowball'; at: number } // Wurf auf Mauer 0 bis 3, -1 abgelehnt
  | { t: 'dud'; at: number } // Draht von links, -1 abgelehnt
  | { t: 'seek'; at: number } // Frage, danach Person, -1 abgelehnt
  | { t: 'morse'; at: number } // Zeichen der Tabelle, -1 abgelehnt
  | { t: 'bike'; pace: number } // Tempo im nächsten Abschnitt, -1 abgelehnt
  | { t: 'sheep'; dir: number } // Laufrichtung 0 bis 3, -1 abgelehnt
  | { t: 'circus'; beast: number } // Tier, das als nächstes hinaufspringt, -1 abgelehnt
  | { t: 'loaf'; cell: number } // Feld, zu dem der Wagen fährt, -1 abgelehnt
  | { t: 'cup'; foe: number } // Nachbarn zum Freundschaftsspiel herausfordern
  | { t: 'barter'; stall: number } // Stand zum Tauschen, -1 abgelehnt
  | { t: 'dark'; house: number } // Haus, an das geklopft wird, -1 abgelehnt
  | { t: 'pet'; act: 'take' | 'name' | 'do' | 'stroke'; i?: number } // Tier (-1: keins), Name, Antwort, streicheln
  | { t: 'prank'; act: 'ask' | 'book' | 'real' | 'fake' | 'no'; i?: number } // i: Frage 0 bis 2
  | { t: 'incog'; pick: number } // Verkleidung, dann Antworten 0 bis 2, -1 abgelehnt
  | { t: 'movie'; pick: number } // Art der nächsten Szene 0 bis 2, -1 kein Film
  | { t: 'dive'; pick: number } // 1 einpacken oder tiefer, 0 liegen lassen oder auftauchen, -1 abgelehnt
  | { t: 'capsule'; v: number } // Versprechen, Ding, Dauer oder öffnen (0), -1 abgesagt
  | { t: 'magic'; pick: number } // Nummer der Antwort, -1 abgesagt
  | { t: 'cake'; pick: number } // Platz der beschuldigten Person, -1 abgesagt
  | { t: 'zodiac'; pick: number } // Nummer des Sterns, -1 abgesagt
  | { t: 'shadow'; pick: number } // Nummer des Dings, -1 abgesagt
  | { t: 'tower'; pick: number } // Nummer des Flugzeugs, -1 abgesagt
  | { t: 'parcel'; at: number } // Lage des Flugzeugs beim Abwurf, -1 abgesagt
  | { t: 'tug'; off: number | null } // Abstand vom Trommelschlag, null abgesagt
  | { t: 'angling'; ms: number | null } // Zeit seit dem Auswerfen, null abgesagt
  | { t: 'passes'; ok: boolean | null } // durchgelassen, null abgesagt
  | { t: 'atlas'; at: number | null; ink: number } // Land und Farbe, null abgesagt
  | { t: 'marbles'; hole: number | null } // Loch 0 bis 4, null abgesagt
  | { t: 'suitcase'; part: number | null; at: number } // Teil und Feld, null abgesagt
  | { t: 'fireworks'; at: number | null } // Laterne, null abgesagt
  | { t: 'soapbox'; lane: number | null; slow?: boolean } // Spur, null abgesagt
  | { t: 'geese'; got: number | null; oops: number } // verscheuchte Gänse und erschreckter Gärtner, null abgesagt
  | { t: 'canteen'; served: number | null; spilt: number } // satte Gäste und Fehlgriffe, null abgesagt
  | { t: 'rope'; falls: number | null } // Stürze ins Netz, null abgesagt
  | { t: 'golf'; hits: number | null } // Schläge, null abgesagt
  | { t: 'roof'; trips: number | null } // Stolperer, null abgesagt
  | { t: 'anagram'; miss: number | null } // Fehlgriffe, null abgesagt
  | { t: 'orchard'; left: number | null } // übrige Stücke, null abgesagt
  | { t: 'paddock'; mine: number | null } // eigene Felder, null abgesagt
  | { t: 'gridlock'; over: number | null; jam?: number } // Züge zu viel, null abgesagt; jam: so oft half der Schupo
  | { t: 'mosaic'; oops: number | null } // Fehlgriffe, null abgesagt
  | { t: 'pong'; a: number | null; b: number; slow?: boolean } // Endstand, null abgesagt
  | { t: 'maze'; home: number | null } // Gäste am Teetisch, null abgesagt
  | { t: 'conga'; guests: number | null } // Leute in der Schlange, null abgesagt
  | { t: 'junction'; at: number | 'go' | 'no' } // Weiche umstellen, Abfahrt, abgesagt
  | { t: 'fair'; off: number | null } // Abstand vom besten Augenblick, null abgesagt
  | { t: 'cave'; act: number } // 1 tiefer, 0 umkehren, -1 abgesagt
  | { t: 'cargo'; a: number; b?: number } // Kisten a und b tauschen, -1 der Ladetrupp allein
  | { t: 'soda'; a: number; b?: number } // von Glas a nach b, -1 abgesagt, -2 von vorn, -3 die Kinder machen den Rest
  | { t: 'gourd'; act: 'weigh' | 'prize' | 'no'; a?: number; b?: number } // Kürbisse 0 bis 5
  | { t: 'egg'; cell: number } // Versteck 0 bis 29, -1 abgesagt
  | { t: 'curl'; aim: number } // Feld 0 bis 24, -1 abgesagt
  | { t: 'span'; pick: number } // Brückenteil 0 bis 4, -1 die Pioniere allein
  | { t: 'still'; pick: number } // Geschenk 0 bis 3, -1 in den Gräben bleiben
  | { t: 'floe'; dir: number } // 0 rechts, 1 runter, 2 links, 3 hoch, -1 abgesagt
  | { t: 'four'; x: number } // Spalte 0 bis 6, -1 abgesagt
  | { t: 'quiz'; pick: number } // Nummer der Antwort, -1 nur eine Führung
  | { t: 'raft'; pick: number } // Fracht 0 bis 2, 3 allein fahren, -1 den Pflegern überlassen
  | { t: 'glyph'; pick: number } // Nummer der Antwort, -1 den Fachleuten überlassen
  | { t: 'veil'; pick: number } // Nummer des Netzes, -1 den Trupp allein machen lassen
  | { t: 'coin'; l?: number[]; r?: number[]; pick?: number } // wiegen oder eine Münze nennen, -1 der Bank überlassen
  | { t: 'sweep'; dir: number } // 0 oben, 1 rechts, 2 unten, 3 links, -1 Stadtreinigung
  | { t: 'quest'; pick: number } // Land, -1 weglegen, -2 Hinweis
  | { t: 'lamp'; at: number } // Feld eines Spiegels, -1 Küstenwache
  | { t: 'sock'; at: number } // Tür 0 bis 11, -1 Zeugwart
  | { t: 'dog'; at: number } // Feld 0 bis 31, -1 Bergwacht
  | { t: 'boat'; at: number } // Haus 0 bis 4, -1 Feuerwehr
  | { t: 'train'; from: number; to: number } // Gleise 0 bis 2, from -1: Bahnhofsteam
  | { t: 'crane'; at: number | null } // Lage beim Loslassen, null: Kranführer
  | { t: 'balloon'; row: number } // Höhe 0 bis 2, -1 absagen
  | { t: 'photo'; at: number } // Zeitpunkt des Auslösens, -1 ohne Foto
  | { t: 'crest'; v: number } // gewählter Entwurf, -1 ohne Flagge
  | { t: 'museum'; pack: number } // ein Bit je Stück, -1 anderen überlassen
  | { t: 'town'; at: number } // Feld 0 bis 8, -1 überlassen, -2 von vorn
  | { t: 'salvo'; at: number } // Viertel 0 bis 5, -1 der Automatik überlassen
  | { t: 'shred'; a: number; b: number } // Plätze tauschen, a = -1: liegen lassen
  | { t: 'coon'; at: number } // Platz 0 bis 9, -1 nicht so wichtig
  | { t: 'lion'; at: number } // Feld für das Gitter, -1 aufhören, -2 Tipp
  | { t: 'rat'; at: number } // Feld 0 bis 23, -1 gehen, -2 Tipp
  | { t: 'fake'; at: number } // Feld 0 bis 11, -1 gehen, -2 Hilfe holen
  | { t: 'band'; at: number } // Instrument 0 bis 3, -1 aufhören
  | { t: 'blaze'; at: number[] } // Felder mit Wasser, [-1] der Feuerwehr überlassen
  | { t: 'outage'; at: number } // Kabelstück drehen, -1 so lassen, -2 Firma bezahlen
  | { t: 'feast'; seats: number[] } // Gäste reihum, leer: absagen
  | { t: 'kick'; at: number } // 0 links, 1 Mitte, 2 rechts, -1 absagen
  | { t: 'cipher'; g: number[] } // leer: liegen lassen
  | { t: 'mole'; act: 'ask'; id: MoleClue }
  | { t: 'mole'; act: 'blame'; i: number }
  | { t: 'mole'; act: 'skip' }
  | { t: 'cold'; act: ColdAct }
  | { t: 'brink'; act: CrisisAct }
  | { t: 'loom'; act: LoomAct }
  | { t: 'proxy'; act: ProxyAct | 'none' }
  | { t: 'feud'; act: FeudAct | 'none' }
  | { t: 'stray'; act: CourtAct | 'none' }
  | { t: 'ferry'; act: FerryAct }
  | { t: 'golden'; id: GoldenId | 'later' }
  | { t: 'coup'; act: CoupAct | CoupNight | 'later' }
  | { t: 'coup'; act: 'tune'; n: number } // Sender in der Putschnacht, -1 sucht nicht
  | { t: 'upset'; act: UpsetAct; foe?: number }
  | { t: 'joint'; city: number }
  | { t: 'pass'; id: StraitId }
  | { t: 'mail'; id: number; ans: MailAnswer }
  | { t: 'hearts'; act: HeartsAct; foe?: number; city?: number }
  | { t: 'peril'; act: PerilAct }
  | { t: 'dry'; act: DryAct }
  | { t: 'gavel'; act: GavelAct }
  | { t: 'giant'; act: GiantAct }
  | { t: 'fall'; act: FallAct }
  | { t: 'jab'; tone: JabTone }
  | { t: 'yoke'; act: YokeAct }
  | { t: 'warbond'; act: WarbondAct }
  | { t: 'liege'; act: LiegeAct }
  | { t: 'ladder'; act: LadderAct }
  | { t: 'worldgames'; act: WorldgamesAct; got?: number } // got: Medaille beim Selberspielen, 0 bis 3
  | { t: 'fini'; act: FiniJob | 'yes' | 'no' }
  | { t: 'voyage'; act: VoyageAct; at?: number }
  | { t: 'thief'; act: ThiefAct; at?: number }
  | { t: 'gazette'; act: GazetteAct; at?: number }
  | { t: 'trick'; id: TrickId }
  | { t: 'idea'; id: IdeaId; swap?: true }
  | { t: 'star'; id: StarId }
  | { t: 'mix' }
  | { t: 'gears'; id: GearId }
  | { t: 'oracle'; tip: OracleTip; joker?: true }
  | { t: 'oracleWish'; who: OracleWho }
  | { t: 'grum'; act: GrumNeed | 'army' | 'skip' }
  | { t: 'grum'; act: 'lure'; to: number }
  | { t: 'pirate'; act: 'hunt' | 'halt' | 'skip' | 'keep' | 'back' | 'join' }
  | { t: 'pirate'; act: 'trap' | 'hire'; to: number }
  | { t: 'storm'; act: StormAct }
  | { t: 'meteor'; act: MeteorAct }
  | { t: 'kessel'; act: KesselAct }
  | { t: 'bazaar' }
  | { t: 'bazaarFuss'; i: number }
  | { t: 'bazaarSneak'; id: BazaarId }
  | { t: 'bazaarBid'; act: BidAct }
  | { t: 'judge'; act: JudgeAct; at?: number }
  | { t: 'baron'; act: BaronAct; at?: number }
  | { t: 'tinker'; a: string; b: string }
  | { t: 'broker'; act: BrokerAct; at?: number }
  | { t: 'alien'; act: AlienAct }
  | { t: 'lead'; act: 'start' | 'end' }
  | { t: 'lead'; act: 'fight'; lanes: LeadLane[] }
  | { t: 'dragon'; act: DragonAct }
  | { t: 'joust'; act: JoustAct }
  | { t: 'house'; act: 'build'; id: RoomId; at: number }
  | { t: 'house'; act: 'move'; at: number; to: number }
  | { t: 'clock'; act: 'yes' | 'no' | 'ok' }
  | { t: 'luck'; id: LuckId }
  | { t: 'cabal'; act: CabalAct }
  | { t: 'call'; act: CallAct }
  | { t: 'pinch'; act: PinchAct }
  | { t: 'bubble'; act: BubbleAct }
  | { t: 'refill'; mode: RefillMode }
  | { t: 'rest'; on: boolean; ids?: number[] }
  | { t: 'rouse' }
  | { t: 'forge'; kind: ForgeKind; pts: number[]; name: number }
  | { t: 'forgeTest'; act: 'take' | 'fix' | 'drop' | 'lap' }
  | { t: 'convoy'; act: ConvoyAct | 'none' }
  | { t: 'captive'; act: CaptiveAct; item?: FibId }
  | { t: 'sneak'; act: SneakAct }
  | { t: 'wedge'; act: WedgeAct | 'none' }
  | { t: 'squeeze'; target: number; aim: SqueezeAim }
  | { t: 'squeezeAct'; act: 'join' | 'stop' }
  | { t: 'squeezeAnswer'; id: SqueezeAnswer }
  | { t: 'drill'; id: DrillKind }
  | { t: 'rule'; target: number; id: VassalRule }
  | { t: 'chance'; opt: 0 | 1 | -1 }
  | { t: 'spyTurn'; turn: SpyTurn }
  | { t: 'safe'; n: number }
  | { t: 'hunt'; at: number }
  | { t: 'bridge'; lane: number }
  | { t: 'caught'; act: CaughtAct }
  | { t: 'fleetJob'; ids: number[]; job: FleetJob | '' }
  | { t: 'stance'; ids: number[]; stance: Stance | '' }
  | { t: 'op'; op: OpId; ids?: number[]; target?: number }
  | { t: 'move'; ids: number[]; cell: number }
  | { t: 'auto'; ids: number[]; on: boolean; focus?: number }
  | { t: 'stop'; ids: number[] }
  | { t: 'invest' }
  | { t: 'rally' }
  | { t: 'build'; project: ProjectId }
  | { t: 'demandTribute'; target: number }
  | { t: 'incite'; target: number }
  | { t: 'subsidize'; target: number }
  | { t: 'answerPlea'; help: boolean }
  | { t: 'cover'; target: number }
  | { t: 'answerLeague'; yes: boolean }
  | { t: 'answerWoo'; answer: WooAnswer }
  | { t: 'surrender'; target: number }
  | { t: 'answerYield'; yes: boolean }
  | { t: 'plea'; target: number; foe: number }
  | { t: 'motto'; id: MottoId | 'none' }
  | { t: 'omen'; id: OmenId }
  | { t: 'sky'; ids: SkyId[] } // Silvesterraketen, leer schaut nur zu
  | { t: 'placard'; bg: PlacardTheme | null; say?: PlacardTheme } // Wahlplakat, null ohne
  | { t: 'campaign'; act: CampaignAct | 'promise' | 'shut' | 'open' | 'delay'; f?: FactionId }
  | { t: 'lostVote'; act: LostAct }
  | { t: 'wall'; foe: number; id: WallWork | 'drop' }
  | { t: 'road'; act: 'plan'; to: number }
  | { t: 'road'; act: RoadMove }
  | ({ t: 'beach' } & BeachMove)
  | { t: 'ring'; act: RingAct; id?: number }
  | { t: 'polar'; act: PolarAct }
  | { t: 'frost'; id: FrostPick }
  | { t: 'found'; kind: SiteKind }
  | { t: 'mine'; r: Res }
  | { t: 'grand'; city: number; id: GrandId }
  | { t: 'duty'; v: Duty }
  | { t: 'tradeUp'; out: number; by: number }
  | { t: 'crew' }
  | { t: 'advert' }
  | { t: 'patent'; id: string } // eigenes Patent der Welt schenken
  | { t: 'sister'; mine: number; theirs: number } // theirs -1: beenden
  | { t: 'plan'; city: number; b: BuildingId }
  | { t: 'unplan'; at: number }
  | { t: 'claim'; from: number; of: number }
  | { t: 'expo'; act: 'bid'; tier: number } // Bewerbung um die Weltausstellung
  | { t: 'expo'; act: 'pavilion' }
  | { t: 'bulk'; gift: boolean } // Großauftrag ausliefern, für Gold oder als Geschenk
  | { t: 'store'; act: StoreAct; r?: Res }
  | { t: 'print'; target: number; id: string; sell: boolean } // Bauplan kaufen oder verkaufen
  | { t: 'scholar'; target: number } // -1: austreten
  | { t: 'charter'; city: number; id: CityCharter }
  | { t: 'quarter'; id: QuarterId }
  | { t: 'seat'; city: number }
  | { t: 'prize' } // Forschungspreis für das laufende Fach
  | { t: 'night'; city: number } // Nachtschicht: übrige Bauzeit halbieren
  | { t: 'cityName'; city: number; name: string } // eigene Stadt umbenennen, leer: alter Name
  | { t: 'base'; city: number; on: boolean }
  | { t: 'strait'; id: StraitId; mode: StraitMode }
  | { t: 'bar'; id: StraitId; on: number; yes: boolean }
  | { t: 'scheme'; foe: number }
  | { t: 'mate'; act: 'ask'; target: number; deal: MateDeal }
  | { t: 'mate'; act: MateAct }
  | { t: 'prep'; id: PrepId | 'drop'; who?: number }
  | { t: 'deputy'; area: DeputyArea; on: boolean }
  | { t: 'guide'; keep: number; lean: DeputyLean } // Vorgabe für die Minister
  | { t: 'space'; act: SpaceAct }
  | { t: 'count'; v: number }
  | { t: 'steer'; lane: number }
  | { t: 'firm'; act: FirmAct; v?: number }
  | { t: 'mediate'; a: number; b: number }
  | { t: 'talks'; act: 'terms' | 'sign' | 'leave' | MediateMove; id?: number | MediateTerms }
  | { t: 'lore'; id: number; pick: LoreId | 'cadre' }
  | { t: 'fallen'; act: FallenAct }
  | { t: 'promote'; id: number; pick: GeneralTrait | 'honour' }
  | { t: 'answer'; id: string }
  | { t: 'aftermath'; id: AfterId | 'none' }
  | { t: 'warAim'; foe: number; id: WarAimId | 'none' }
  | { t: 'showdown'; act: ShowdownAct }
  | { t: 'showdown'; act: 'stare'; v: number } // Blickduell, 0 Augen offen bis 1 zu, -1 sieht weg
  | { t: 'borrow' | 'lend'; target: number; size: number }
  | { t: 'repay' | 'default' | 'forgive'; target: number }
  | { t: 'answerTribute'; target: number; pay: boolean }
  | { t: 'annex'; target: number }
  | { t: 'merge'; ids: number[] }
  | { t: 'split'; id: number }
  | { t: 'disband'; id: number };

let pathFinder: PathFinder | null = null;
export function getPathFinder(s: GameState): PathFinder {
  if (!pathFinder || pathFinder.size !== s.W * s.H) pathFinder = new PathFinder(s.W * s.H);
  return pathFinder;
}

/** Führt einen Befehl im Namen von Land `who` aus. Gibt false zurück, wenn er nicht zulässig war. */
export function applyCommand(s: GameState, who: number, cmd: Command): boolean {
  const deed = who >= 0 && who === s.player ? deedOf(s, cmd) : null, from = s.events.length, ok = who >= 0 && who === s.player ? book(s, cashKey(cmd.t), () => run(s, who, cmd), cashTag(s, cmd.t)) : run(s, who, cmd);
  if (ok && deed) noteDeed(s, deed);
  if (ok && who >= 0 && who === s.player) { noteCup(s, from); noteKeeps(s, from); noteAlbum(s, from); noteLuck(s, from); }
  return ok;
}
function run(s: GameState, who: number, cmd: Command): boolean {
  switch (cmd.t) {
    case 'research':
      return setResearch(s, who, cmd.id, cmd.after);
    case 'resBudget':
      if (![0, 1, 2].includes(cmd.level)) return false;
      s.countries[who].resBudget = cmd.level;
      updateStats(s);
      return true;
    case 'tax':
      return setTax(s, who, cmd.v);
    case 'draft':
      return setDraft(s, who, cmd.v);
    case 'course':
      return setCourse(s, who, cmd.id);
    case 'city':
      return !!s.cities?.[cmd.city] && buildInCity(s, who, cmd.city, cmd.b);
    case 'eraFocus':
      return setEraFocus(s, who, cmd.id);
    case 'find':
      return who === s.player && takeFind(s);
    case 'tvduel': return who === s.player && duelSay(s, cmd.pick);
    case 'lander': return who === s.player && landGo(s, cmd.at);
    case 'cogs': return who === s.player && cogPut(s, cmd.at);
    case 'radio': return who === s.player && radioGo(s, cmd.picks);
    case 'flee': return who === s.player && fleeGo(s, cmd.act);
    case 'penpal': return who === s.player && penpalGo(s, cmd.pick);
    case 'heist': return who === s.player && heistGo(s, cmd.at);
    case 'pancake': return who === s.player && pancakeGo(s, cmd.at);
    case 'praline': return who === s.player && pralineGo(s, cmd.take);
    case 'snowball': return who === s.player && snowballGo(s, cmd.at);
    case 'dud': return who === s.player && dudGo(s, cmd.at);
    case 'seek': return who === s.player && seekGo(s, cmd.at);
    case 'morse': return who === s.player && morseGo(s, cmd.at);
    case 'bike': return who === s.player && bikeGo(s, cmd.pace);
    case 'sheep': return who === s.player && sheepGo(s, cmd.dir);
    case 'circus': return who === s.player && circusGo(s, cmd.beast);
    case 'loaf': return who === s.player && loafGo(s, cmd.cell);
    case 'cup': return who === s.player && cupAsk(s, cmd.foe);
    case 'barter': return who === s.player && barterGo(s, cmd.stall);
    case 'dark': return who === s.player && darkGo(s, cmd.house);
    case 'pet': return who === s.player && (cmd.act === 'stroke' ? petStroke(s) : cmd.act === 'take' ? petTake(s, cmd.i ?? -2) : cmd.act === 'name' ? petName(s, cmd.i ?? -1) : cmd.act === 'do' && petDo(s, cmd.i as 0 | 1 | 2));
    case 'prank': return who === s.player && (cmd.act === 'ask' ? prankAsk(s, cmd.i ?? -1) : cmd.act === 'book' ? prankLook(s) : cmd.act === 'no' ? prankNo(s) : prankSay(s, cmd.act === 'real'));
    case 'incog': return who === s.player && incogGo(s, cmd.pick);
    case 'movie': return who === s.player && movieGo(s, cmd.pick);
    case 'dive': return who === s.player && diveGo(s, cmd.pick);
    case 'capsule': return who === s.player && capsuleGo(s, cmd.v);
    case 'magic': return who === s.player && magicGo(s, cmd.pick);
    case 'cake': return who === s.player && cakeGo(s, cmd.pick);
    case 'zodiac': return who === s.player && zodiacGo(s, cmd.pick);
    case 'shadow': return who === s.player && shadowGo(s, cmd.pick);
    case 'tower': return who === s.player && towerGo(s, cmd.pick);
    case 'parcel': return who === s.player && parcelGo(s, cmd.at);
    case 'tug': return who === s.player && tugGo(s, cmd.off);
    case 'angling': return who === s.player && anglingGo(s, cmd.ms);
    case 'passes': return who === s.player && passesGo(s, cmd.ok);
    case 'atlas': return who === s.player && atlasGo(s, cmd.at, cmd.ink);
    case 'marbles': return who === s.player && marblesGo(s, cmd.hole);
    case 'suitcase': return who === s.player && suitcaseGo(s, cmd.part, cmd.at);
    case 'fireworks': return who === s.player && fireworksGo(s, cmd.at);
    case 'soapbox': return who === s.player && soapboxGo(s, cmd.lane, cmd.slow);
    case 'geese': return who === s.player && geeseGo(s, cmd.got, cmd.oops);
    case 'canteen': return who === s.player && canteenGo(s, cmd.served, cmd.spilt);
    case 'rope': return who === s.player && ropeGo(s, cmd.falls);
    case 'golf': return who === s.player && golfGo(s, cmd.hits);
    case 'roof': return who === s.player && roofGo(s, cmd.trips);
    case 'anagram': return who === s.player && anagramGo(s, cmd.miss);
    case 'orchard': return who === s.player && orchardGo(s, cmd.left);
    case 'paddock': return who === s.player && paddockGo(s, cmd.mine);
    case 'gridlock': return who === s.player && gridlockGo(s, cmd.over, cmd.jam);
    case 'mosaic': return who === s.player && mosaicGo(s, cmd.oops);
    case 'pong': return who === s.player && pongGo(s, cmd.a, cmd.b, cmd.slow);
    case 'maze': return who === s.player && mazeGo(s, cmd.home);
    case 'conga': return who === s.player && congaGo(s, cmd.guests);
    case 'junction': return who === s.player && junctionGo(s, cmd.at);
    case 'fair': return who === s.player && fairGo(s, cmd.off);
    case 'cave': return who === s.player && caveGo(s, cmd.act);
    case 'cargo': return who === s.player && cargoGo(s, cmd.a, cmd.b);
    case 'soda': return who === s.player && sodaGo(s, cmd.a, cmd.b);
    case 'gourd': return who === s.player && gourdGo(s, cmd.act, cmd.a, cmd.b);
    case 'egg': return who === s.player && eggGo(s, cmd.cell);
    case 'curl': return who === s.player && curlGo(s, cmd.aim);
    case 'span': return who === s.player && spanGo(s, cmd.pick);
    case 'still': return who === s.player && stillGo(s, cmd.pick);
    case 'floe': return who === s.player && floeGo(s, cmd.dir);
    case 'four': return who === s.player && fourGo(s, cmd.x);
    case 'quiz': return who === s.player && quizGo(s, cmd.pick);
    case 'raft': return who === s.player && raftGo(s, cmd.pick);
    case 'glyph': return who === s.player && glyphGo(s, cmd.pick);
    case 'veil': return who === s.player && veilGo(s, cmd.pick);
    case 'coin': return who === s.player && coinGo(s, cmd);
    case 'sweep': return who === s.player && sweepGo(s, cmd.dir);
    case 'quest': return who === s.player && questGo(s, cmd.pick);
    case 'lamp': return who === s.player && lampGo(s, cmd.at);
    case 'sock': return who === s.player && sockGo(s, cmd.at);
    case 'dog': return who === s.player && dogGo(s, cmd.at);
    case 'boat': return who === s.player && boatGo(s, cmd.at);
    case 'train': return who === s.player && trainMove(s, cmd.from, cmd.to);
    case 'crane': return who === s.player && craneDrop(s, cmd.at);
    case 'balloon': return who === s.player && airGo(s, cmd.row);
    case 'photo': return who === s.player && photoSnap(s, cmd.at);
    case 'crest': return who === s.player && crestPick(s, cmd.v);
    case 'museum': return who === s.player && museumPack(s, cmd.pack);
    case 'town': return who === s.player && townPut(s, cmd.at);
    case 'salvo': return who === s.player && salvoShot(s, cmd.at);
    case 'shred': return who === s.player && shredSwap(s, cmd.a, cmd.b);
    case 'coon': return who === s.player && coonPick(s, cmd.at);
    case 'lion': return who === s.player && lionBar(s, cmd.at);
    case 'rat': return who === s.player && ratStepOn(s, cmd.at);
    case 'fake': return who === s.player && fakeLook(s, cmd.at);
    case 'band': return who === s.player && bandPlay(s, cmd.at);
    case 'blaze': return who === s.player && blazeDrop(s, cmd.at);
    case 'outage': return who === s.player && outageTurn(s, cmd.at);
    case 'feast': return who === s.player && feastSeat(s, cmd.seats);
    case 'kick': return who === s.player && kickAt(s, cmd.at);
    case 'cipher': return who === s.player && (cmd.g.length ? cipherTry(s, cmd.g) : cipherSkip(s));
    case 'mole':
      return who === s.player && (cmd.act === 'ask' ? moleAsk(s, cmd.id) : cmd.act === 'blame' ? moleBlame(s, cmd.i) : moleSkip(s));
    case 'exile':
      return exileAct(s, who, cmd.act);
    case 'chat': return chatDemand(s, who, cmd.act);
    case 'demand':
      return answerDemand(s, who, cmd.yes, !!cmd.advance);
    case 'role':
      return cmd.role ? setRole(s, who, cmd.city, cmd.role) : dropRole(s, who, cmd.city);
    case 'general': {
      const ok = appoint(s, who, cmd.id, cmd.trait);
      if (ok && who === s.player) bump(s, 'generals');
      return ok;
    }
    case 'pact':
      return !!s.countries[cmd.target] && makePact(s, who, cmd.target);
    case 'tradeUp':
      return !!s.countries[cmd.out] && !!s.countries[cmd.by] && tradeUp(s, who, cmd.out, cmd.by);
    case 'deal':
      return !!s.countries[cmd.target] && makeDeal(s, who, cmd.target, cmd.r, cmd.sell);
    case 'renew':
      return !!s.countries[cmd.target] && renew(s, who, cmd.target, cmd.r);
    case 'cancelTrade':
      return cancelTrade(s, who, cmd.target, cmd.r);
    case 'weapon':
      return buyWeapon(s, who, cmd.kind);
    case 'strike':
      return cmd.cell >= 0 && cmd.cell < s.W * s.H && strike(s, who, cmd.kind, cmd.cell);
    case 'spy':
      return startSpy(s, who, cmd.target, cmd.op);
    case 'vote':
      return who === s.player && vote(s, cmd.yes);
    case 'lobby':
      return who === s.player && lobby(s);
    case 'motion':
      return propose(s, who, cmd.kind, cmd.target);
    case 'hire': return who === s.player && hire(s, cmd.id);
    case 'fire': return who === s.player && fire(s, cmd.post);
    case 'affair': return who === s.player && settleAffair(s, cmd.act);
    case 'clash': return who === s.player && (cmd.act === 'path' ? scoutClash(s, cmd.n) : settleClash(s, cmd.act));
    case 'guest': return who === s.player && guestSay(s, cmd.pick);
    case 'speech': return who === s.player && (cmd.act === 'say' ? speechSay(s, cmd.id) : cmd.act === 'calm' ? speechCalm(s, cmd.id) : cmd.act === 'pause' ? speechPause(s, cmd.v) : cmd.act === 'aide' ? speechAide(s) : speechSkip(s));
    case 'summit': return who === s.player && (cmd.act === 'invite' ? summitInvite(s, cmd.target) : cmd.act === 'say' ? summitSay(s, cmd.id) : cmd.act === 'ask' ? summitAsk(s, cmd.id) : cmd.act === 'slip' ? summitSlip(s, cmd.id) : cmd.act === 'hello' ? summitHello(s, cmd.id) : cmd.act === 'door' ? summitDoor(s, cmd.id) : cmd.act === 'grip' ? summitGrip(s, cmd.v) : cmd.act === 'trip' ? summitTrip(s, cmd.id) : summitLeave(s));
    case 'brink': return who === s.player && meetCrisis(s, cmd.act);
    case 'cold': return who === s.player && actCold(s, cmd.act);
    case 'squeeze': return who === s.player && startSqueeze(s, cmd.target, cmd.aim);
    case 'squeezeAct': return who === s.player && squeezeAct(s, cmd.act);
    case 'squeezeAnswer': return who === s.player && answerSqueeze(s, cmd.id);
    case 'refill': return who === s.player && setFill(s, cmd.mode);
    case 'rest': return who === s.player && !!s.cities && setRest(s, who, cmd.on, cmd.ids);
    case 'forge': return who === s.player && startForge(s, cmd.kind, cmd.pts, cmd.name);
    case 'forgeTest': return who === s.player && meetForge(s, cmd.act);
    case 'rouse': return who === s.player && rouse(s);
    case 'convoy': return who === s.player && meetConvoy(s, cmd.act);
    case 'bubble': return who === s.player && meetBubble(s, cmd.act);
    case 'placard': return who === s.player && placardVote(s, cmd.bg, cmd.say);
    case 'campaign': return who === s.player && campaign(s, cmd.act, cmd.f);
    case 'wall': return who === s.player && (cmd.id === 'drop' ? dropWall(s, cmd.foe) : buildWall(s, cmd.foe, cmd.id));
    case 'road': return who === s.player && (cmd.act === 'plan' ? planRoad(s, cmd.to) : moveRoad(s, cmd.act));
    case 'beach': return who === s.player && moveBeach(s, cmd);
    case 'ring': return who === s.player && ringAct(s, cmd.act, cmd.id);
    case 'polar': return who === s.player && polarAct(s, cmd.act);
    case 'frost': return who === s.player && pickFrost(s, cmd.id);
    case 'mine': return who === s.player && growMine(s, who, cmd.r);
    case 'print': return who === s.player && (cmd.sell ? sellPrint(s, who, cmd.target, cmd.id) : sellPrint(s, cmd.target, who, cmd.id));
    case 'scholar': return who === s.player && (cmd.target < 0 ? scholarLeave(s) : scholarJoin(s, cmd.target));
    case 'grand': return buildGrand(s, who, cmd.city, cmd.id);
    case 'duty': {
      const ok = setDuty(s, who, cmd.v);
      if (ok) updateStats(s); // für die Anzeige sofort, sonst rechnet der nächste Tag damit
      return ok;
    }
    case 'expo': return who === s.player && (cmd.act === 'bid' ? bidExpo(s, cmd.tier) : buildPavilion(s));
    case 'bulk': return who === s.player && bulkSend(s, cmd.gift);
    case 'store': return who === s.player && storeAct(s, cmd.act, cmd.r);
    case 'found': return who === s.player && foundCity(s, cmd.kind);
    case 'quarter': return who === s.player && buildQuarter(s, cmd.id);
    case 'charter': return who === s.player && charter(s, cmd.city, cmd.id);
    case 'prize': return who === s.player && givePrize(s, who);
    case 'night': return who === s.player && nightShift(s, who, cmd.city);
    case 'cityName': return who === s.player && nameCity(s, who, cmd.city, cmd.name);
    case 'seat': return who === s.player && moveSeat(s, cmd.city);
    case 'base': return who === s.player && (cmd.on ? rentBase(s, cmd.city) : leaveBase(s, cmd.city));
    case 'strait': return who === s.player && setStrait(s, cmd.id, cmd.mode);
    case 'bar': return who === s.player && barStrait(s, cmd.id, cmd.on, cmd.yes);
    case 'mate': return who === s.player && (cmd.act === 'ask' ? askMate(s, cmd.target, cmd.deal) : settleMate(s, cmd.act));
    case 'scheme': return who === s.player && startScheme(s, cmd.foe);
    case 'prep': return who === s.player && (cmd.id === 'drop' ? dropScheme(s) : prepGo(s, cmd.id, cmd.who));
    case 'guide': return who === s.player && guideDeputy(s, cmd.keep, cmd.lean);
    case 'deputy': return who === s.player && setDeputy(s, cmd.area, cmd.on);
    case 'steer': return who === s.player && steer(s, cmd.lane);
    case 'count': return who === s.player && countHit(s, cmd.v);
    case 'space': return who === s.player && meetSpace(s, cmd.act);
    case 'firm': return who === s.player && meetFirm(s, cmd.act, cmd.v);
    case 'lostVote': return who === s.player && answerLost(s, cmd.act);
    case 'mediate': return who === s.player && startTalks(s, cmd.a, cmd.b);
    case 'talks': return who === s.player && meetTalks(s, cmd.act, cmd.id);
    case 'lore': return who === s.player && giveLore(s, cmd.id, cmd.pick);
    case 'fallen': return who === s.player && meetFallen(s, cmd.act);
    case 'captive': return who === s.player && meetCaptive(s, cmd.act, cmd.item);
    case 'sneak': return who === s.player && sneakMove(s, cmd.act);
    case 'wedge': return who === s.player && meetWedge(s, cmd.act);
    case 'pinch': return who === s.player && meetPinch(s, cmd.act);
    case 'sue': return who === s.player && sue(s, cmd.target, cmd.kind);
    case 'cabal': return who === s.player && meetCabal(s, cmd.act);
    case 'luck': return who === s.player && pickLuck(s, cmd.id);
    case 'lead': return who === s.player && (cmd.act === 'fight' ? fightLead(s, cmd.lanes) : cmd.act === 'start' ? startLead(s) : endLead(s));
    case 'joust': return who === s.player && joustMove(s, cmd.act);
    case 'dragon': return who === s.player && meetDragon(s, cmd.act);
    case 'house': return who === s.player && (cmd.act === 'build' ? buildRoom(s, cmd.id, cmd.at) : moveRoom(s, cmd.at, cmd.to));
    case 'alien': return who === s.player && meetAlien(s, cmd.act);
    case 'broker': return who === s.player && meetBroker(s, cmd.act, cmd.at);
    case 'tinker': return who === s.player && tinker(s, cmd.a, cmd.b);
    case 'clock': return who === s.player && meetClock(s, cmd.act);
    case 'baron': return who === s.player && meetBaron(s, cmd.act, cmd.at);
    case 'judge': return who === s.player && meetJudge(s, cmd.act, cmd.at);
    case 'bazaar': return who === s.player && buyBazaar(s);
    case 'bazaarSneak': return who === s.player && sneakBazaar(s, cmd.id);
    case 'bazaarBid': return who === s.player && answerBid(s, cmd.act);
    case 'bazaarFuss': return who === s.player && fussBazaar(s, cmd.i);
    case 'kessel': return who === s.player && kesselAct(s, cmd.act);
    case 'meteor': return who === s.player && meteorAct(s, cmd.act);
    case 'storm': return who === s.player && stormAct(s, cmd.act);
    case 'pirate': return who === s.player && (cmd.act === 'trap' ? trapPirate(s, cmd.to) : cmd.act === 'hire' ? hirePirate(s, cmd.to) : cmd.act === 'hunt' ? huntPirate(s) : cmd.act === 'halt' ? haltPirate(s) : cmd.act === 'skip' ? skipPirate(s) : endPirate(s, cmd.act));
    case 'grum': return who === s.player && (cmd.act === 'lure' ? lureGrum(s, cmd.to) : cmd.act === 'army' ? pushGrum(s) : cmd.act === 'skip' ? skipGrum(s) : helpGrum(s, cmd.act));
    case 'oracle': return who === s.player && tipOracle(s, cmd.tip, cmd.joker);
    case 'oracleWish': return who === s.player && wishOracle(s, cmd.who);
    case 'gears': return who === s.player && pullGear(s, cmd.id);
    case 'mix': return who === s.player && closeMix(s);
    case 'star': return who === s.player && pickStar(s, cmd.id);
    case 'idea': return who === s.player && playIdea(s, cmd.id, cmd.swap);
    case 'trick': return who === s.player && playTrick(s, cmd.id);
    case 'gazette': return who === s.player && meetGazette(s, cmd.act, cmd.at);
    case 'thief': return who === s.player && meetThief(s, cmd.act, cmd.at);
    case 'voyage': return who === s.player && meetVoyage(s, cmd.act, cmd.at);
    case 'fini': return who === s.player && meetFini(s, cmd.act);
    case 'worldgames': return who === s.player && meetWorldgames(s, cmd.act, cmd.got);
    case 'ladder': return who === s.player && meetLadder(s, cmd.act);
    case 'liege': return who === s.player && meetLiege(s, cmd.act);
    case 'warbond': return who === s.player && meetWarbond(s, cmd.act);
    case 'yoke': return who === s.player && meetYoke(s, cmd.act);
    case 'jab': return who === s.player && meetJab(s, cmd.tone);
    case 'fall': return who === s.player && meetFall(s, cmd.act);
    case 'giant': return who === s.player && meetGiant(s, cmd.act);
    case 'gavel': return who === s.player && meetGavel(s, cmd.act);
    case 'dry': return who === s.player && meetDry(s, cmd.act);
    case 'call': return who === s.player && meetCall(s, cmd.act);
    case 'peril': return who === s.player && meetPeril(s, cmd.act);
    case 'proxy': return who === s.player && meetProxy(s, cmd.act);
    case 'stray': return who === s.player && answerCourt(s, cmd.act);
    case 'coup': return who === s.player && (cmd.act === 'tune' ? tuneCoup(s, cmd.n) : meetCoup(s, cmd.act));
    case 'upset': return who === s.player && doUpset(s, cmd.act, cmd.foe);
    case 'golden': return who === s.player && setGolden(s, cmd.id);
    case 'joint': return who === s.player && setJoint(s, cmd.city);
    case 'ferry': return who === s.player && meetFerry(s, cmd.act);
    case 'pass': return who === s.player && buyPass(s, cmd.id);
    case 'mail': return who === s.player && answerMail(s, cmd.id, cmd.ans);
    case 'hearts': return who === s.player && doHearts(s, cmd.act, cmd.foe, cmd.city);
    case 'feud': return who === s.player && meetFeud(s, cmd.act);
    case 'loom': return who === s.player && meetLoom(s, cmd.act);
    case 'drill': return who === s.player && startDrill(s, cmd.id);
    case 'rule': return who === s.player && setRule(s, cmd.target, cmd.id);
    case 'chance': return who === s.player && takeChance(s, cmd.opt);
    case 'bridge': return who === s.player && bridgeStep(s, cmd.lane);
    case 'hunt': return who === s.player && huntShoot(s, cmd.at);
    case 'safe': return who === s.player && turnSafe(s, cmd.n);
    case 'spyTurn': return who === s.player && setTurn(s, cmd.turn);
    case 'caught': return who === s.player && settleCaught(s, cmd.act);
    case 'fleetJob': {
      let ok = false;
      if (cmd.job && cmd.job !== 'raid' && cmd.job !== 'guard') return false;
      for (const a of s.armies) {
        if (a.owner !== who || !isFleet(a) || !cmd.ids.includes(a.id)) continue;
        if (cmd.job) a.job = cmd.job; else delete a.job;
        a.auto = true; // die Flotte sucht sich den Weg selbst
        delete a.wait;
        if (!a.retreating) a.path = [];
        ok = true;
      }
      return ok;
    }
    case 'stance':
      return !!s.cities && setStance(s, who, cmd.ids, cmd.stance);
    case 'op':
      return startOp(s, who, cmd.op, cmd.ids, cmd.target);
    case 'swapMission':
      return who === s.player && swapMission(s, cmd.i);
    case 'saga': return who === s.player && answerSaga(s, cmd.opt);
    case 'nation':
      return who === s.player && startNation(s, cmd.id);
    case 'ambition':
      return who === s.player && chooseAmbition(s, cmd.id);
    case 'league': return foundLeague(s, who, cmd.focus);
    case 'leagueFocus': return setFocus(s, who, cmd.focus);
    case 'leagueInvite': return joinLeague(s, who, cmd.target);
    case 'leagueJoin': return joinLeague(s, cmd.target, who);
    case 'unite': return unite(s, who, cmd.target);
    case 'leagueFund': return fundLeague(s, who);
    case 'leagueQuit': return quitLeague(s, who);
    case 'neutral': return setNeutral(s, who, cmd.on);
    case 'protect': return buyShield(s, who, cmd.target);
    case 'unprotect': return endShield(s, who, cmd.target);
    case 'occ': {
      const ok = setOcc(s, who, cmd.id);
      if (ok) updateStats(s);
      return ok;
    }
    case 'aid':
      return setAid(s, who, cmd.level);
    case 'capture':
      return who === s.player && setCapture(s, cmd.id);
    case 'finale':
      if (who !== s.player) return false;
      return cmd.act === 'later' ? laterFinale(s) : cmd.act === 'push' ? pushFinale(s) : cmd.act === 'pay' || cmd.act === 'refuse' ? answerTwist(s, cmd.act === 'pay') : startFinale(s, cmd.act);
    case 'plot':
      return who === s.player && (cmd.act === 'hear' ? plotHear(s, cmd.c) : plotAct(s, cmd.act));
    case 'hands': return who === s.player && setHands(s, cmd.act);
    case 'nextdoor': return who === s.player && nextAct(s, cmd.act);
    case 'spoils': return who === s.player && spoilsAct(s, cmd.act, cmd.target, cmd.foe);
    case 'giveback': return who === s.player && givebackAct(s, cmd.act);
    case 'regain': return who === s.player && regainAct(s, cmd.act);
    case 'amass': return who === s.player && startAmass(s, cmd.foe);
    case 'amassAct': return who === s.player && amassAct(s, cmd.act);
    case 'tide': return who === s.player && tideAct(s, cmd.act);
    case 'nap': return who === s.player && napAct(s, cmd.act);
    case 'phoenix': return who === s.player && setPhoenix(s, cmd.plan);
    case 'last': return who === s.player && lastAct(s, cmd.act);
    case 'need':
      return who === s.player && setNeed(s, cmd.id);
    case 'race':
      return who === s.player && race(s, cmd.act);
    case 'opening':
      return who === s.player && dedicate(s, cmd.id);
    case 'wonder':
      return startWonder(s, who, cmd.id);
    case 'declareWar':
      return declareWar(s, who, cmd.target);
    case 'offerPeace':
      return offerPeace(s, who, cmd.target, cmd.terms ?? 'status');
    case 'acceptPeace':
      if (!findWar(s, who, cmd.target) || cmd.terms === 'gold') return false;
      if (cmd.terms === 'vassal') {
        // `who` nimmt die Unterwerfung durch `target` an
        if (!canVassalize(s, cmd.target, who)) return false;
        makePeace(s, who, cmd.target);
        vassalize(s, who, cmd.target);
        return true;
      }
      if (who === s.player) acceptDeal(s, cmd.target);
      else { makePeace(s, who, cmd.target); photoCall(s, who, cmd.target); }
      return true;
    case 'treaty':
      return proposeTreaty(s, who, cmd.target, cmd.list);
    case 'ultimatum':
      return sendUltimatum(s, who, cmd.target, cmd.what);
    case 'answerUltimatum':
      return answerUltimatum(s, who, cmd.target, cmd.yes);
    case 'proposeAlliance':
      return proposeAlliance(s, who, cmd.target);
    case 'breakAlliance':
      return breakAlliance(s, who, cmd.target, who, REL_BREAK_ALLIANCE);
    case 'improveRelations':
      return improveRelations(s, who, cmd.target);
    case 'muster': return who === s.player && setMuster(s, !!cmd.on);
    case 'hush': // leerer Schlüssel: alles wieder zeigen
      if (who !== s.player || typeof cmd.key !== 'string' || cmd.key.length > HUSH_KEY) return false;
      if (!cmd.key) { delete s.hush; return true; }
      s.hush = Object.fromEntries([...Object.entries(s.hush ?? {}).filter(([, d]) => d > s.day).slice(1 - HUSH_MAX), [cmd.key, s.day + HUSH_DAYS]]);
      return true;
    case 'standing':
      if (who !== s.player || !['near', 'guard', 'attack'].includes(cmd.mode) || s.standing === cmd.mode) return false;
      s.standing = cmd.mode;
      for (const a of s.armies) if (a.owner === who && a.led) { a.path = []; delete a.led; } // mit dem neuen Auftrag neu planen
      return true;
    case 'dilemma':
      return who === s.player && resolveDilemma(s, cmd.opt);
    case 'independence':
      return declareIndependence(s, who);
    case 'guarantee':
      return guarantee(s, who, cmd.target);
    case 'revokeGuarantee':
      return revokeGuarantee(s, who, cmd.target);
    case 'rejectPeace':
      delete findWar(s, who, cmd.target)?.deal;
      s.events.push({ type: 'peaceRejected', from: who, to: cmd.target });
      return true;
    case 'recruit':
      return recruit(s, who, cmd.mercs, cmd.kind) !== null;
    case 'move':
      return moveArmies(s, who, cmd.ids, cmd.cell);
    case 'auto': {
      let ok = false;
      for (const a of s.armies) {
        if (a.owner !== who || !cmd.ids.includes(a.id)) continue;
        if (cmd.on) {
          a.auto = true;
          delete a.led;
          delete a.wait;
          const f = cmd.focus !== undefined && cmd.focus >= 0 && cmd.focus !== who && s.countries[cmd.focus]?.alive ? cmd.focus : undefined;
          // Neues Ziel: laufenden Marsch nach dem nächsten Feld abbrechen, damit sie umschwenken
          if (f !== a.focus && !a.retreating) a.path = [];
          if (f === undefined) delete a.focus; else a.focus = f;
        } else { delete a.auto; delete a.focus; }
        ok = true;
      }
      return ok;
    }
    case 'stop': {
      let ok = false;
      for (const a of s.armies) {
        if (a.owner !== who || !cmd.ids.includes(a.id) || a.retreating) continue;
        a.path = [];
        delete a.auto;
        delete a.focus;
        ok = true;
      }
      return ok;
    }
    case 'invest':
      return invest(s, who);
    case 'rally':
      return rally(s, who);
    case 'incite':
      return incite(s, who, cmd.target);
    case 'answerPlea':
      return who === s.player && answerPlea(s, cmd.help);
    case 'cover':
      return askCover(s, who, cmd.target);
    case 'answerWoo':
      return who === s.player && answerWoo(s, cmd.answer);
    case 'answerLeague':
      return who === s.player && answerLeague(s, cmd.yes);
    case 'surrender':
      return surrender(s, who, cmd.target);
    case 'answerYield':
      return who === s.player && answerYield(s, cmd.yes);
    case 'plea':
      if (!(plea(s, who, cmd.target, cmd.foe))) return false;
      if (who === s.player) noteDeal(s, cmd.target, cmd.foe, 'half');
      return true;
    case 'promote':
      return who === s.player && promote(s, cmd.id, cmd.pick);
    case 'answer':
      return who === s.player && answerEvent(s, cmd.id);
    case 'aftermath':
      return who === s.player && setAftermath(s, cmd.id);
    case 'warAim':
      return who === s.player && setWarAim(s, cmd.foe, cmd.id);
    case 'motto':
      return who === s.player && setMotto(s, cmd.id);
    case 'sky': return who === s.player && skyShow(s, cmd.ids);
    case 'omen':
      return who === s.player && setOmen(s, cmd.id);
    case 'showdown':
      return who === s.player && (cmd.act === 'stare' ? showdownStare(s, cmd.v) : showdownAct(s, cmd.act));
    case 'borrow':
      return who === s.player && lend(s, cmd.target, who, cmd.size);
    case 'lend':
      return who === s.player && lend(s, who, cmd.target, cmd.size);
    case 'crew': return hireCrew(s, who);
    case 'patent': return who === s.player && patentGift(s, who, cmd.id);
    case 'sister': return who === s.player && (cmd.theirs < 0 ? sisterLeave(s, cmd.mine) : sisterJoin(s, cmd.mine, cmd.theirs));
    case 'advert': return advertise(s, who);
    case 'plan': return who === s.player && planWork(s, cmd.city, cmd.b);
    case 'unplan': return who === s.player && dropWork(s, cmd.at);
    case 'claim':
      return who === s.player && buyClaim(s, cmd.from, cmd.of);
    case 'repay':
      return repay(s, who, cmd.target);
    case 'default':
      return who === s.player && defaultLoan(s, who, cmd.target);
    case 'forgive':
      return forgive(s, who, cmd.target);
    case 'subsidize':
      return subsidize(s, who, cmd.target);
    case 'demandTribute':
      return demandTribute(s, who, cmd.target);
    case 'answerTribute':
      return answerTribute(s, who, cmd.target, cmd.pay);
    case 'build':
      return startProject(s, who, cmd.project);
    case 'annex':
      return annex(s, who, cmd.target);
    case 'merge':
      return mergeArmies(s, who, cmd.ids);
    case 'split':
      return splitArmy(s, who, cmd.id);
    case 'disband':
      return disbandArmy(s, who, cmd.id);
  }
}

export { hasTruce };

/** Vasallen erklären keine Kriege (außer der Unabhängigkeit); Verbündete und Lehnspartner sind tabu. */
export const SPARE_DAYS = 3 * 365;
/** Schonzeit auf der Stufe „Einsteiger“: Drei Jahre lang greift niemand den Spieler an, solange er selbst keinen Krieg erklärt.
 * In der Kampagne gilt das außer auf „Meister“ bis zum Ende der Geschichte, damit kein fremder Krieg die Geschichte abbricht. */
export const spared = (s: GameState, c: number): boolean =>
  c === s.player && !counter(s, 'declared') && ((s.settings.aiSkill === 0 && s.day < SPARE_DAYS && s.settings.victory.type !== 'challenge') || (!!s.saga && !s.saga.end && s.settings.aiSkill !== 2));
export function canDeclareWar(s: GameState, a: number, b: number): boolean {
  const ca = s.countries[a], cb = s.countries[b];
  return !!ca && !!cb && a !== b && ca.alive && cb.alive && ca.overlord < 0 && !isNeutral(s, a) && !atWar(s, a, b) &&
    !hasTruce(s, a, b) && !linked(s, a, b) && !spared(s, b) && !gearPeace(s);
}

export function declareWar(s: GameState, a: number, b: number): boolean {
  if (!canDeclareWar(s, a, b)) return false;
  openWar(s, a, b, relation(s, a, b));
  onWarDeclared(s, a, b);
  loanWar(s, a, b);
  if (a === s.player) bump(s, 'declared');
  return true;
}

// ---------- Bündnisse, Beziehungen, Lehnsverhältnisse ----------

/** Bündnisangebot. Die KI entscheidet sofort; ein KI-Angebot an den Spieler nimmt dieser mit demselben Befehl an. */
export function proposeAlliance(s: GameState, from: number, to: number): boolean {
  if (aiAcceptsAlliance(s, to, from)) return formAlliance(s, from, to);
  s.events.push({ type: 'allianceRejected', from, to });
  return false;
}

export function improveCost(s: GameState, c: number): number {
  return Math.max(1, s.stats[c].income * IMPROVE_COST_DAYS);
}

export function canImproveRelations(s: GameState, a: number, b: number): boolean {
  const ca = s.countries[a], cb = s.countries[b];
  return !!ca && !!cb && a !== b && ca.alive && cb.alive && !atWar(s, a, b) && ca.nextImprove <= s.day &&
    ca.treasury >= improveCost(s, a);
}

export function improveRelations(s: GameState, a: number, b: number): boolean {
  if (!canImproveRelations(s, a, b)) return false;
  const ca = s.countries[a];
  ca.treasury -= improveCost(s, a);
  ca.nextImprove = s.day + IMPROVE_COOLDOWN_DAYS;
  addRelation(s, a, b, REL_IMPROVE);
  s.events.push({ type: 'relationsImproved', a, b });
  return true;
}

/** Kosten für „Wirtschaft ausbauen“: Tage Einkommen, mit jedem früheren Ausbau teurer. */
export function investCost(s: GameState, c: number): number {
  const k = s.countries[c];
  return Math.max(0.01, s.stats[c].income) * INVEST_COST_DAYS * (1 + INVEST_PRICE_STEP * (k.invested ?? 0));
}

export const HUSH_DAYS = 365;
const HUSH_MAX = 30, HUSH_KEY = 200;

/** „Moral stärken“: senkt die Kriegsmüdigkeit gegen Gold. */
export function rallyCost(s: GameState, c: number): number {
  return Math.max(0.01, s.stats[c].income) * RALLY_COST_DAYS;
}
export function canRally(s: GameState, c: number): boolean {
  const k = s.countries[c];
  return !!k && k.alive && (k.weary ?? 0) >= 0.05 && (k.nextRally ?? 0) <= s.day && k.treasury >= rallyCost(s, c);
}
export function rally(s: GameState, c: number): boolean {
  if (!canRally(s, c)) return false;
  const k = s.countries[c];
  k.treasury -= rallyCost(s, c);
  k.weary = Math.max(0, (k.weary ?? 0) - RALLY_AMOUNT);
  k.nextRally = s.day + RALLY_COOLDOWN_DAYS;
  if (c === s.player) updateStats(s);
  return true;
}

export function canInvest(s: GameState, c: number): boolean {
  const k = s.countries[c];
  return !!k && k.alive && (k.nextInvest ?? 0) <= s.day && k.treasury >= investCost(s, c);
}

/** Baut die Wirtschaft aus: Kerngebiete bringen dauerhaft mehr Einkommen, auch wenn sie später erobert werden. */
export function invest(s: GameState, c: number): boolean {
  if (!canInvest(s, c)) return false;
  const k = s.countries[c];
  k.treasury -= investCost(s, c);
  k.invested = (k.invested ?? 0) + 1;
  k.nextInvest = s.day + INVEST_COOLDOWN_DAYS;
  const cells = s.landCells, core = s.core, owner = s.owner, gain = 1 + INVEST_GAIN;
  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    if (core[cell] === c || (owner[cell] === c && isCore(s, cell, c))) s.cellIncome[cell] *= gain;
  }
  s.events.push({ type: 'invested', country: c });
  return true;
}

/** Kann `overlord` das Land `v` unterwerfen? Nur kleinere, freie Länder; Vasallen halten keine eigenen Vasallen. */
export function canVassalize(s: GameState, overlord: number, v: number): boolean {
  if (mateHolds(s, overlord, v)) return false; // ein Mitstreiter nimmt dem Spieler die Beute nicht weg
  const o = s.countries[overlord], c = s.countries[v];
  return !!o && !!c && o.alive && c.alive && overlord !== v && o.overlord < 0 && c.overlord < 0 &&
    s.stats[v].pop < s.stats[overlord].pop; // Einwohner statt Fläche: Grönland macht Dänemark nicht größer als Deutschland
}

/** Nimmt die KI `c` die Unterwerfung durch `demander` an? Nur bei klar verlorenem Krieg. */
export function aiAcceptsVassal(s: GameState, c: number, demander: number): boolean {
  const war = findWar(s, c, demander);
  if (!war || !canVassalize(s, demander, c)) return false;
  return warScore(s, war, c) <= -VASSAL_DEMAND_SCORE;
}

/** Macht `v` zum Vasallen von `overlord`. Bündnisse von `v` enden, eigene Vasallen werden frei. */
export function vassalize(s: GameState, v: number, overlord: number): void {
  for (const al of alliesOf(s, v)) breakAlliance(s, v, al, overlord, 0);
  for (const sub of vassalsOf(s, v)) s.countries[sub].overlord = -1;
  s.countries[v].overlord = overlord;
  s.countries[v].vassalSince = s.day;
  delete s.countries[v].rule; delete s.countries[v].nextRule;
  // Kriege des Vasallen gegen Partner des Lehnsherrn enden
  for (const e of enemiesOf(s, v)) if (e === overlord || linked(s, overlord, e)) makePeace(s, v, e);
  const k = s.countries[overlord];
  k.threat = Math.min(100, k.threat + THREAT_VASSAL);
  rebuildAccessMatrix(s);
  s.events.push({ type: 'vassalized', vassal: v, overlord });
}

export function annexCost(s: GameState, v: number): number {
  return Math.max(0.05, s.stats[v].income) * ANNEX_COST_DAYS;
}

/** Ab wann darf `o` seinen Vasallen `v` eingliedern? (-1: gar nicht, weil kein Vasall) */
export function annexDay(s: GameState, o: number, v: number): number {
  const c = s.countries[v];
  if (!c || !c.alive || c.overlord !== o) return -1;
  return (c.vassalSince ?? 0) + ANNEX_DAYS;
}

export function canAnnex(s: GameState, o: number, v: number): boolean {
  const day = annexDay(s, o, v);
  // Kriege des Vasallen sind meist die des Lehnsherrn (er kämpft an seiner Seite); eigene Kriege verhindern es.
  return day >= 0 && day <= s.day && enemiesOf(s, v).every((e) => atWar(s, o, e)) && s.countries[o].treasury >= annexCost(s, v);
}

/**
 * Eingliederung eines langjährigen Vasallen gegen Gold: Land und Armeen gehen an den Lehnsherrn,
 * der Vasall scheidet aus. Sein Gebiet zählt danach als Kerngebiet (siehe isCore).
 */
export function annex(s: GameState, o: number, v: number): boolean {
  if (!canAnnex(s, o, v)) return false;
  const k = s.countries[o];
  k.treasury -= annexCost(s, v);
  absorb(s, o, v);
  k.threat = Math.min(100, k.threat + THREAT_VASSAL);
  s.events.push({ type: 'annexed', vassal: v, overlord: o });
  return true;
}

/** Land, Armeen, Kasse und Wunder von v gehen an o; v scheidet aus. */
export function absorb(s: GameState, o: number, v: number): void {
  const k = s.countries[o], c = s.countries[v];
  k.treasury += Math.max(0, Math.min(c.treasury, s.cities ? LOOT_DAYS * Math.max(0.05, s.stats[o].income) : Infinity)); // wie bei der Hauptstadt: ein Zwerg erbt keinen Staatsschatz
  for (let i = 0; i < s.landCells.length; i++) {
    const cell = s.landCells[i];
    if (s.owner[cell] === v) s.owner[cell] = o;
  }
  s.ownerVersion++;
  for (const a of s.armies) if (a.owner === v) { a.owner = o; delete a.auto; delete a.focus; }
  for (const sub of s.countries) if (sub.overlord === v) { sub.overlord = o; sub.vassalSince = s.day; }
  inheritWonders(s, v, o);
  c.alive = false;
  c.overlord = -1;
  c.treasury = 0;
  s.alliances = s.alliances.filter((x) => x.a !== v && x.b !== v);
  leaveLeague(s, v);
  s.wars = s.wars.filter((w) => w.a !== v && w.b !== v);
  rebuildWarMatrix(s);
  rebuildAccessMatrix(s);
  updateStats(s);
  updateGeography(s);
}

/** Mit `alone` halten sich die Verbündeten des Lehnsherrn heraus: Gegen ein ganzes Volk mag niemand kämpfen (liege.ts). */
export function declareIndependence(s: GameState, v: number, alone = false): boolean {
  const c = s.countries[v];
  if (!c || !c.alive || c.overlord < 0) return false;
  const o = c.overlord;
  c.overlord = -1;
  rebuildAccessMatrix(s);
  s.events.push({ type: 'independence', vassal: v, overlord: o });
  if (!atWar(s, v, o)) {
    openWar(s, v, o);
    onWarDeclared(s, v, o, true, alone);
  }
  return true;
}

/** Kampfkraft je Soldat: Ausbildungsstand und Kampfboni (für Kräftevergleiche). */
export const combatTech = (s: GameState, c: number): number => s.countries[c].tech * attackFactorBase(s, c);

/** Kriegsbilanz aus Sicht von `side`: >0 gewinnt, <0 verliert. */
export function warScore(s: GameState, war: War, side: number): number {
  const terr = territoryScore(war, side) + capitalScore(s, war, side);
  const enemy = side === war.a ? war.b : war.a;
  const ms = s.stats[side].armyStrength * combatTech(s, side);
  const es = s.stats[enemy].armyStrength * combatTech(s, enemy);
  const mil = (ms - es) / Math.max(1, ms + es); // -1 … 1
  return terr + 0.3 * mil;
}

/**
 * Die Hauptstadt (zu Kriegsbeginn) entscheidet mit: wer die des Gegners hält, ist klar im Vorteil,
 * auch wenn dessen Fläche größtenteils woanders liegt (Dänemark und Grönland).
 */
export function capitalScore(s: GameState, war: War, side: number): number {
  if (war.capA0 === undefined || war.capB0 === undefined) return 0;
  const enemy = side === war.a ? war.b : war.a;
  const myCap = side === war.a ? war.capA0 : war.capB0;
  const theirCap = side === war.a ? war.capB0 : war.capA0;
  return (s.owner[theirCap] === side ? CAPITAL_WAR_SCORE : 0) - (s.owner[myCap] === enemy ? CAPITAL_WAR_SCORE : 0);
}

export const SURE_PRICE = 8; // so viele Punkte kostet es mindestens, ein überlegenes Land loszuwerden: Gold allein reicht selten
const SURE_DAYS = 300, SURE_ODDS = 2, SURE_LOSS = 0.1, SURE_WEARY = 0.4;
/**
 * Ein weit überlegenes Land gibt nicht gleich auf, nur weil es zu Beginn etwas Randgebiet verliert: Das zählt gemessen am
 * kleinen Gegner viel (`territoryScore`), für das große Land aber wenig. Es kämpft weiter, bis der Krieg lang wird oder ermüdet.
 */
export function stillConfident(s: GameState, war: War, c: number): boolean {
  const mine = c === war.a, lost = mine ? war.takenB - war.takenA : war.takenA - war.takenB, k = s.countries[c];
  if (s.day - war.start >= SURE_DAYS || (k.weary ?? 0) > SURE_WEARY || lost > SURE_LOSS * (mine ? war.cellsA0 : war.cellsB0) || capitalScore(s, war, c) < 0) return false;
  let foes = 0;
  for (const e of enemiesOf(s, c)) foes += s.stats[e].armyStrength * combatTech(s, e);
  return s.stats[c].armyStrength * combatTech(s, c) >= SURE_ODDS * foes;
}

const LOYAL_DAYS = 300, LOYAL_LOSS = -0.3, LOYAL_WEARY = 0.5;
/**
 * Wer einem Freund beisteht, macht keinen Sonderfrieden, solange dieser noch gegen denselben Feind kämpft. Ausnahmen:
 * Er verliert selbst schwer, ist kriegsmüde, oder der Krieg dauert schon zu lange.
 */
export function standsBy(s: GameState, war: War, c: number): boolean {
  if (mateHolds(s, c, war.a === c ? war.b : war.a)) return warScore(s, war, c) > MATE_LOSS;
  if (war.help === undefined || war.a !== c || s.day - war.start >= LOYAL_DAYS || (s.countries[c].weary ?? 0) > LOYAL_WEARY) return false;
  return !!findWar(s, war.help, war.b) && warScore(s, war, c) > LOYAL_LOSS;
}

export const EAGER_DAYS = 75, EAGER_LOSS = -0.15, EAGER_PRICE = 12;
/**
 * Wer dem Spieler gerade den Krieg erklärt hat (auch als Verbündeter seines Gegners), lässt sich nicht am nächsten Tag
 * wieder heimschicken, solange der Krieg für ihn nicht schlecht läuft.
 */
export function stillEager(s: GameState, war: War, c: number): boolean {
  return s.cities !== undefined && war.a === c && war.b === s.player && s.day - war.start < EAGER_DAYS && (s.countries[c].weary ?? 0) < 0.5 && warScore(s, war, c) > EAGER_LOSS;
}

export function aiAcceptsPeace(s: GameState, c: number, enemy: number): boolean {
  const war = findWar(s, c, enemy);
  if (!war || stillConfident(s, war, c) || stillEager(s, war, c) || (enemy !== s.player && standsBy(s, war, c))) return false;
  const score = warScore(s, war, c);
  const duration = s.day - war.start;
  if (score < 0.05 || coldWar(s, war)) return true;
  // Kriegsmüde Länder geben eher nach
  const w = s.countries[c].weary ?? 0;
  if (w > 0.5 && score < 0.3 + 0.4 * (w - 0.5)) return true;
  if (duration > 900 && score < 0.4) return true;
  if (duration > 1500) return true;
  return false;
}

/** Gebietsgewinn aus Sicht von `side`, als Anteil an der Startgröße des kleineren Landes. */
export function territoryScore(war: War, side: number): number {
  const mine = side === war.a ? war.takenA : war.takenB;
  const theirs = side === war.a ? war.takenB : war.takenA;
  return (mine - theirs) / Math.max(20, Math.min(war.cellsA0, war.cellsB0));
}

/**
 * Hat die KI genug erreicht, um selbst Frieden anzubieten? Wie Kriegsziele in anderen Strategiespielen:
 * Ein Krieg nimmt ein Stück Land, nicht das ganze Land. Nach langer Dauer reicht auch ein kleiner Gewinn.
 */
export function aiWarGoalReached(s: GameState, c: number, enemy: number): boolean {
  const war = findWar(s, c, enemy);
  if (!war) return false;
  const terr = territoryScore(war, c);
  const duration = s.day - war.start;
  return terr >= WAR_GOAL || (duration > WAR_TIRED_DAYS && terr > 0.05);
}

export function offerPeace(s: GameState, from: number, to: number, terms: PeaceTerms = 'status'): boolean {
  const war = findWar(s, from, to);
  if (!war) return false;
  if (terms === 'vassal' && !canVassalize(s, from, to)) return false;
  if (terms === 'gold' && heldCoreOf(s, from, to) === 0) return false;
  if (to === s.player) {
    s.events.push(terms === 'vassal' ? { type: 'vassalDemand', from, to } : { type: 'peaceOffer', from, to });
    war.lastOffer = s.day;
    return true;
  }
  if (terms === 'vassal') {
    if (aiAcceptsVassal(s, to, from)) {
      makePeace(s, from, to);
      vassalize(s, to, from);
      return true;
    }
  } else if (aiAcceptsPeace(s, to, from)) {
    // Erst Land zurückgeben, dann Frieden: so kehren Armeen, die jetzt in fremdem Land stehen, heim
    if (terms === 'gold') payReparations(s, to, from);
    makePeace(s, from, to);
    photoCall(s, from, to);
    return true;
  }
  s.events.push({ type: 'peaceRejected', from, to });
  return false;
}

/** Wie viele Kerngebiete von `of` hält `holder` gerade besetzt? */
export function heldCoreOf(s: GameState, holder: number, of: number): number {
  let n = 0;
  for (let k = 0; k < s.landCells.length; k++) { const i = s.landCells[k]; if (s.owner[i] === holder && s.core[i] === of) n++; }
  return n;
}

/** „Land gegen Gold“: so viel zahlt `payer`, um sein besetztes Land zurückzubekommen. */
export function reparations(s: GameState, payer: number): number {
  return Math.floor(Math.min(s.countries[payer].treasury, Math.max(0.05, s.stats[payer].income) * REPARATION_DAYS));
}

/**
 * Frieden mit Reparationen: `receiver` gibt alles besetzte Kerngebiet von `payer` zurück und bekommt dafür Gold.
 * Die Bedrohung sinkt, als hätte es die Eroberung nie gegeben.
 */
function payReparations(s: GameState, payer: number, receiver: number): void {
  const gold = reparations(s, payer);
  s.countries[payer].treasury -= gold;
  s.countries[receiver].treasury += gold;
  const cells = returnLand(s, payer, receiver);
  updateStats(s);
  updateGeography(s);
  s.events.push({ type: 'reparations', from: payer, to: receiver, gold, cells });
}

/** `receiver` gibt alles besetzte Kerngebiet von `payer` zurück; seine Bedrohung sinkt entsprechend. */
export function returnLand(s: GameState, payer: number, receiver: number, share = 1): number {
  let back: number[] = [];
  for (let k = 0; k < s.landCells.length; k++) { const i = s.landCells[k]; if (s.owner[i] === receiver && s.core[i] === payer) back.push(i); }
  if (share < 1) { // nur der Teil, der der Hauptstadt des Empfängers am nächsten liegt
    const cap = s.countries[payer].capital, d = new Map(back.map((i) => [i, cellDistance(i, cap, s.W)]));
    back = back.sort((x, y) => d.get(x)! - d.get(y)! || x - y).slice(0, Math.ceil(back.length * share));
  }
  const cells = back.length;
  for (const i of back) s.owner[i] = payer;
  if (cells) s.ownerVersion++;
  noteLand(s, payer, receiver, cells);
  addThreat(s, receiver, -(THREAT_GROWTH * cells) / Math.max(50, s.stats[receiver].cells - cells));
  s.countries[receiver].foreignCells = Math.max(0, s.countries[receiver].foreignCells - cells);
  const rc = s.countries[receiver];
  if (rc.heldForeign !== undefined) rc.heldForeign = Math.max(0, rc.heldForeign - cells); // Bedrohung oben schon gesenkt
  return cells;
}

export function makePeace(s: GameState, a: number, b: number): void {
  // Schon eben mit dem Krieg des Lehnsherrn beendet: kein zweiter Waffenstillstand, keine zweite Meldung
  if (s.cities && !findWar(s, a, b) && s.truces.some((t) => t.until === s.day + TRUCE_DAYS && ((t.a === a && t.b === b) || (t.a === b && t.b === a)))) return;
  noteEnd(s, a, b);
  const more = s.cities && findWar(s, a, b) ? followers(s, a, b) : [];
  endWar(s, a, b);
  s.events.push({ type: 'peace', a, b });
  // Wer dem Spieler folgt oder dem Gegner, mit dem er sich einigt, steht in einer Meldung zusammen
  const mine = more.filter((w) => w.a === s.player || w.b === s.player).map((w) => (w.a === s.player ? w.b : w.a));
  for (const w of more) {
    endWar(s, w.a, w.b);
    if (w.a !== s.player && w.b !== s.player) s.events.push({ type: 'peace', a: w.a, b: w.b });
  }
  if (mine.length) s.events.push({ type: 'follow', foes: mine });
}

/** Über Krieg und Frieden entscheidet der Lehnsherr: Schließen a und b Frieden, schweigen auch die Waffen ihrer Vasallen. */
function followers(s: GameState, a: number, b: number): War[] {
  const side = (x: number): Set<number> => new Set([x, ...vassalsOf(s, x)]), sa = side(a), sb = side(b);
  return s.wars.filter((w) => !(w.a === a && w.b === b) && !(w.a === b && w.b === a) && ((sa.has(w.a) && sb.has(w.b)) || (sa.has(w.b) && sb.has(w.a))));
}

const ORPHAN_DAYS = 120;
/** Monatlich: Vasallen kämpfen nicht allein weiter. Wer nur für seinen Herrn (oder nur für seinen Vasallen) kämpft, hört auf, sobald
 * dessen Krieg vorbei ist. Hat ein Bot-Vasall einen alten Krieg mitgebracht, an dem kein Lehnsherr teilnimmt, handelt sein Herr nach einer Weile Frieden aus. */
export function followStep(s: GameState): void {
  if (!s.cities || s.day % 30 !== 11) return;
  const lord = (x: number) => (s.countries[x].overlord >= 0 ? s.countries[x].overlord : x);
  for (const w of [...s.wars]) {
    if (!s.wars.includes(w)) continue;
    const { a, b, help: h } = w, mine = a === s.player || b === s.player;
    // Zieht der Spieler für seinen Vasallen in den Krieg, beendet er ihn auch selbst
    const served = h !== undefined && (s.countries[a].overlord === h || (s.countries[h].overlord === a && a !== s.player)) && s.countries[h].alive && !findWar(s, h, b);
    const la = lord(a), lb = lord(b);
    const orphan = !mine && (la !== a || lb !== b) && s.day - w.start >= ORPHAN_DAYS && ![[la, b], [a, lb], [la, lb]].some(([x, y]) => (x !== a || y !== b) && findWar(s, x, y));
    if (served || orphan) makePeace(s, a, b);
  }
}

function endWar(s: GameState, a: number, b: number): void {
  s.wars = s.wars.filter((w) => !((w.a === a && w.b === b) || (w.a === b && w.b === a)));
  s.truces.push({ a, b, until: s.day + TRUCE_DAYS });
  rebuildWarMatrix(s);
  // Armeen, die jetzt in neutralem Gebiet stehen, kehren in die Hauptstadt zurück.
  for (const army of s.armies) {
    if (army.owner !== a && army.owner !== b) continue;
    const other = army.owner === a ? b : a;
    const inside = s.owner[army.cell] === other || (army.next >= 0 && s.owner[army.next] === other);
    const pathCrosses = army.path.some((c) => s.owner[c] === other);
    if (inside) teleportHome(s, army);
    else if (pathCrosses) stopArmy(army);
  }
}

export function stopArmy(a: Army): void {
  a.path = [];
  if (a.progress < 0.5) {
    a.next = -1;
    a.progress = 0;
  }
}

/** Heimathafen einer Flotte: die Küstenstadt, die ihr am nächsten liegt (-1: keine). */
export function homePort(s: GameState, c: number, near: number): number {
  let best = -1, bestD = Infinity;
  for (const i of citiesOf(s, c)) {
    const h = harborCell(s, i);
    if (h < 0) continue;
    const d = cellDistance(h, near, s.W) - 40 * (s.cities![i].b.port ?? 0);
    if (d < bestD) { bestD = d; best = h; }
  }
  return best;
}

export function teleportHome(s: GameState, a: Army): void {
  if (isFleet(a)) {
    const h = homePort(s, a.owner, a.cell);
    if (h >= 0) a.cell = h;
  } else a.cell = s.countries[a.owner].capital;
  a.next = -1;
  a.path = [];
  a.progress = 0;
  a.retreating = false;
}

export function recruitCost(s: GameState, c: number, size = ARMY_SIZE, kind: UnitKind = 'inf'): number {
  const u = UNITS[kind];
  const iron = kind === 'tank' || kind === 'art' || kind === 'fleet' ? 1 + 0.5 * (1 - supplyRatio(s, c, 2)) : 1; // Eisenmangel verteuert schweres Gerät
  return (size / 1000) * RECRUIT_COST_PER_1000 * s.countries[c].costFactor * u.cost * iron * forgeFx(s, c, kind, 3);
}

/**
 * Steht eine feindliche Armee an der Hauptstadt? Dann lassen sich dort keine Truppen ausheben.
 * Sonst würde jeder neue Trupp sofort in die Schlacht ziehen und die Belagerung endlos aufhalten.
 * Neue Truppen entstehen dann woanders (recruitCell).
 */
export function capitalBesieged(s: GameState, c: number): boolean {
  const cap = s.countries[c].capital, W = s.W;
  const cx = cap % W, cy = (cap / W) | 0;
  for (const a of s.armies) {
    if (a.owner === c || a.retreating || a.kind === 'fleet' || !atWar(s, a.owner, c)) continue;
    const dx = Math.abs((a.cell % W) - cx), dy = Math.abs(((a.cell / W) | 0) - cy);
    if (Math.min(dx, W - dx) <= 1 && dy <= 1) return true;
  }
  return false;
}

const CAMP_FAR = 30, CAMP_SAFE = 5;
/** Bots: Steht der Feind weit weg von der Hauptstadt im eigenen Land, sammeln sich neue Truppen in der nächsten sicheren Stadt dort. Sonst fiele Sibirien, bevor aus Moskau jemand ankommt. -1: nicht nötig. */
export function frontCamp(s: GameState, c: number): number {
  if (!s.cities || c === s.player) return -1;
  const cap = s.countries[c].capital, foes = s.armies.filter((a) => a.owner !== c && a.kind !== 'fleet' && s.terrain[a.cell] === 1 && (s.owner[a.cell] === c || s.core[a.cell] === c) && atWar(s, a.owner, c));
  if (!foes.length || foes.some((a) => cellDistance(a.cell, cap, s.W) <= CAMP_FAR)) return -1;
  const big = foes.reduce((x, y) => (y.strength > x.strength ? y : x));
  let best = -1, bd = cellDistance(cap, big.cell, s.W) / 2;
  for (const i of citiesOf(s, c)) {
    const at = s.cities[i].cell, d = cellDistance(at, big.cell, s.W);
    if (d < bd && isCore(s, at, c) && foes.every((a) => cellDistance(a.cell, at, s.W) >= CAMP_SAFE)) { bd = d; best = at; }
  }
  return best;
}
/**
 * Wo entstehen neue Truppen? In der Hauptstadt, außer sie wird belagert: dann in der nächstgelegenen
 * eigenen Kernprovinz, in deren Umkreis (3 Zellen) keine feindliche Armee steht und die weit genug von der
 * Hauptstadt liegt, um die Belagerung nicht sofort zu sperren (Kontrollzone). -1: nirgends.
 */
export function recruitCell(s: GameState, c: number): number {
  const cap = s.countries[c].capital;
  if (!capitalBesieged(s, c)) return cap;
  const W = s.W, H = s.H;
  const danger = new Set<number>();
  for (const a of s.armies) {
    if (a.owner === c || a.kind === 'fleet' || !atWar(s, a.owner, c)) continue;
    const ax = a.cell % W, ay = (a.cell / W) | 0;
    for (let dy = -3; dy <= 3; dy++) {
      const y = ay + dy;
      if (y < 0 || y >= H) continue;
      for (let dx = -3; dx <= 3; dx++) danger.add(y * W + ((ax + dx + W) % W));
    }
  }
  const cx = cap % W, cy = (cap / W) | 0;
  let best = -1, bestD = Infinity;
  for (let k = 0; k < s.landCells.length; k++) {
    const i = s.landCells[k];
    if (s.owner[i] !== c) continue;
    let dx = Math.abs((i % W) - cx);
    if (dx > W / 2) dx = W - dx;
    const dy = ((i / W) | 0) - cy;
    if (Math.max(dx, Math.abs(dy)) <= GUARD_RADIUS + 1) continue;
    const d = dx * dx + dy * dy;
    if (d < bestD && isCore(s, i, c) && !danger.has(i)) { bestD = d; best = i; } // teure Prüfungen zuletzt
  }
  return best;
}

/** Wie viele Söldnertrupps gerade anzuwerben sind (der Markt füllt sich langsam wieder auf). */
export function mercsAvailable(s: GameState, c: number): number {
  const wait = Math.max(0, (s.countries[c]?.mercRefill ?? 0) - s.day);
  return Math.max(0, MERC_POOL - Math.ceil(wait / MERC_REGEN_DAYS));
}

/** Spieltag, ab dem der nächste Söldnertrupp verfügbar ist. */
export function nextMercDay(s: GameState, c: number): number {
  const wait = Math.max(0, (s.countries[c]?.mercRefill ?? 0) - s.day);
  return s.day + (wait % MERC_REGEN_DAYS || MERC_REGEN_DAYS);
}

/** Söldner: kosten keine Rekruten, aber ein Vielfaches an Gold. */
export function mercCost(s: GameState, c: number): number {
  return recruitCost(s, c, MERC_SIZE) * MERC_COST_FACTOR;
}

/** Darf das Land diese Gattung aufstellen? (Technologie; Flotten brauchen eine Hafenstadt) */
export function canRecruitKind(s: GameState, c: number, kind: UnitKind): boolean {
  const u = UNITS[kind];
  return !!u && (!u.tech || hasTech(s, c, u.tech)) && (!u.port || homePort(s, c, s.countries[c].capital) >= 0);
}

export function recruit(s: GameState, c: number, mercs = false, kind: UnitKind = 'inf'): Army | null {
  const country = s.countries[c];
  if (!country || !country.alive) return null;
  if (mercs) kind = 'inf';
  if (kind !== 'inf' && !canRecruitKind(s, c, kind)) return null;
  if (kind !== 'fleet' && disarmed(s, c)) {
    if (c === s.player) s.events.push({ type: 'recruitFailed', country: c, reason: 'treaty' });
    return null;
  }
  const size = mercs ? MERC_SIZE : Math.min(ARMY_SIZE, Math.floor(country.manpower));
  if (size < MIN_RECRUIT) {
    if (c === s.player) s.events.push({ type: 'recruitFailed', country: c, reason: 'manpower' });
    return null;
  }
  if (mercs && mercsAvailable(s, c) < 1) {
    if (c === s.player) s.events.push({ type: 'recruitFailed', country: c, reason: 'mercs' });
    return null;
  }
  const cost = mercs ? mercCost(s, c) : recruitCost(s, c, size, kind);
  if (country.treasury < cost) {
    if (c === s.player) s.events.push({ type: 'recruitFailed', country: c, reason: 'money' });
    return null;
  }
  const camp = kind === 'fleet' || mercs ? -1 : frontCamp(s, c);
  const cell = kind === 'fleet' ? homePort(s, c, country.capital) : camp >= 0 ? camp : recruitCell(s, c);
  if (cell < 0) {
    if (c === s.player) s.events.push({ type: 'recruitFailed', country: c, reason: 'besieged' });
    return null;
  }
  country.treasury -= cost;
  if (!mercs) country.manpower -= size;
  else country.mercRefill = Math.max(country.mercRefill ?? 0, s.day) + MERC_REGEN_DAYS;
  const army: Army = {
    id: s.nextArmyId++,
    owner: c,
    cell,
    next: -1,
    progress: 0,
    path: [],
    strength: size,
    morale: 1,
    battle: false,
    retreating: false,
  };
  if (mercs) army.merc = true;
  if (kind !== 'inf') army.kind = kind;
  if (c === s.player) bump(s, 'recruits');
  s.armies.push(army);
  s.stats[c].armies++;
  if (kind !== 'inf') (s.stats[c].kinds ??= {})[kind] = (s.stats[c].kinds![kind] ?? 0) + 1;
  if (kind !== 'fleet') s.stats[c].armyStrength += size;
  s.stats[c].upkeep += (size / 1000) * UPKEEP_PER_1000_PER_DAY * country.costFactor * (mercs ? MERC_UPKEEP_FACTOR : 1) * UNITS[kind].upkeep * Math.max(0.3, 1 + mods(s, c).upkeep); // sofort sichtbar, auch in der Pause
  return army;
}

/** Nächste Meereszelle im Umkreis von zwei Zellen (Flotten, die auf eine Küste geschickt werden). */
export function nearSea(s: GameState, cell: number): number {
  for (let r = 1; r <= 2; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const c = neighbor(cell, dx, dy, s.W, s.H);
    if (c >= 0 && s.terrain[c] === 0) return c;
  }
  return -1;
}

export function orderMove(s: GameState, army: Army, cell: number, maxExpand?: number): boolean {
  const from = army.next >= 0 ? army.next : army.cell;
  const naval = isFleet(army);
  if (naval && s.terrain[cell] !== 0) { cell = nearSea(s, cell); if (cell < 0) return false; }
  if (cell === army.cell && army.next < 0) {
    army.path = [];
    return true;
  }
  const path = getPathFinder(s).find(s, from, cell, naval ? navalOf(army.owner) : army.owner, maxExpand);
  if (!path) return false;
  army.path = path;
  if (army.next < 0) {
    army.next = army.path.shift() ?? -1;
    army.progress = 0;
  }
  return true;
}

/** Käme die Armee ans Ziel, wenn alle Meerengen offen wären? Dann die erste gesperrte auf dem Weg. */
const DETOUR = 100; // ab so vielen Zellen lohnt die Frage, ob eine gesperrte Meerenge den Weg verlängert
function shutGate(s: GameState, who: number, ids: number[], cell: number, most = Infinity): StraitId | undefined {
  const a = s.armies.find((x) => x.owner === who && ids.includes(x.id)), naval = !!a && isFleet(a), to = naval && s.terrain[cell] !== 0 ? nearSea(s, cell) : cell;
  if (!a || to < 0) return undefined;
  const way = getPathFinder(s).find(s, a.next >= 0 ? a.next : a.cell, to, naval ? navalOf(who) : who, undefined, true);
  if (way && way.length <= most) for (const c of way) { const g = gateAt(s, c); if (g && !gateOpen(s, g, who)) return g; }
  return undefined;
}
export function moveArmies(s: GameState, who: number, ids: number[], cell: number): boolean {
  let ok = false;
  for (const army of s.armies) {
    if (army.owner !== who || !ids.includes(army.id)) continue;
    delete army.auto;
    delete army.led;
    delete army.focus; // ein eigener Marschbefehl beendet das selbstständige Vorrücken
    if (orderMove(s, army, cell)) {
      ok = true;
      army.retreating = false;
    }
  }
  const far = ok && who === s.player ? s.armies.find((a) => a.owner === who && ids.includes(a.id) && a.path.length > DETOUR) : undefined;
  if (far) {
    const g = shutGate(s, who, [far.id], cell, far.path.length / 2);
    if (g) s.events.push({ type: 'noPath', owner: who, gate: g, by: straitOwner(s, g), long: true });
  }
  if (!ok) { const gate = shutGate(s, who, ids, cell); s.events.push({ type: 'noPath', owner: who, ...(gate ? { gate, by: straitOwner(s, gate) } : {}) }); }
  return ok;
}

export function mergeArmies(s: GameState, who: number, ids: number[]): boolean {
  const list = s.armies.filter((a) => a.owner === who && ids.includes(a.id));
  if (list.length < 2) return false;
  const host = list[0];
  let merged = false;
  for (const other of list.slice(1)) {
    if (cellDistance(host.cell, other.cell, s.W) > 2.5 || (host.kind ?? 'inf') !== (other.kind ?? 'inf')) continue;
    const total = host.strength + other.strength;
    host.morale = (host.morale * host.strength + other.morale * other.strength) / total;
    if (host.xp || other.xp) host.xp = ((host.xp ?? 0) * host.strength + (other.xp ?? 0) * other.strength) / total;
    if (other.gen && (!host.gen || other.gen.xp > host.gen.xp)) host.gen = other.gen; // der erfahrenere General führt
    if (other.lore && !host.lore) host.lore = other.lore;
    if (host.lore) delete host.hon; else if ((other.hon?.n ?? 0) > (host.hon?.n ?? 0)) host.hon = other.hon;
    host.strength = total;
    if (other.rest) host.rest = host.rest && host.rest !== other.rest ? Math.max(host.rest, other.rest, s.day + 1) : other.rest; // wer schläft, hält alle auf
    if (other.merc) host.merc = true; // Söldner im Verband: ganzer Verband zahlt Söldnerunterhalt
    s.armies.splice(s.armies.indexOf(other), 1);
    merged = true;
  }
  return merged;
}

export function splitArmy(s: GameState, who: number, id: number): boolean {
  const a = s.armies.find((x) => x.id === id && x.owner === who);
  if (!a || a.strength < 2 * MIN_RECRUIT) return false;
  const half = Math.floor(a.strength / 2);
  a.strength -= half;
  const twin: Army = { ...a, ...(a.op ? { op: { ...a.op } } : {}), id: s.nextArmyId++, strength: half, path: [], next: -1, progress: 0 };
  delete twin.lore; delete twin.hon;
  delete twin.gen; // General und Name bleiben bei seiner Armee
  s.armies.push(twin);
  return true;
}

export function disbandArmy(s: GameState, who: number, id: number): boolean {
  const idx = s.armies.findIndex((x) => x.id === id && x.owner === who);
  if (idx < 0) return false;
  const a = s.armies[idx];
  s.countries[who].manpower += a.strength * 0.5;
  s.armies.splice(idx, 1);
  return true;
}

export function isArmyAlive(a: Army): boolean {
  return a.strength >= MIN_ARMY;
}

export { enemiesOf };

/** Zusätzliche Armeen, ohne Gold zu kosten (Herausforderungen und Kampagne). */
/** men: neue Rekruten je Armee. Die Vorgabe reicht nur für halbe Heere; daran ist die Stärke von Bündnissen und Rivalen bemessen. */
export function recruitFree(s: GameState, c: number, n: number, men = 10000): void {
  const k = s.countries[c], gold = k.treasury;
  k.manpower += men * n;
  for (let i = 0; i < n; i++) { k.treasury = 1e6; recruit(s, c); }
  k.treasury = gold;
}
