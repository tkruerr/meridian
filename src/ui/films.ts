// Drehbücher der Zwischensequenzen. Jedes ist ein Generator: Nach einer Frage läuft es mit dem Stand weiter, den die Antwort
// geschaffen hat. Die Regeln stehen in sim/summit.ts, sim/showdown.ts und sim/speech.ts, hier wird nur erzählt.

import { SPEECH_SITES } from './stages';
import { warland } from './warland';
import { cellLat } from '../sim/grid';
import { VENUES } from './venues';
import { type AshoreId, LANDINGS, UPROARS } from './ashore';
import { type PollId, POLLS } from './poll';
import { FLOPS, type LiftId } from './liftoff';
import { type StashId, STASHES } from './stash';
import { type NabbedId, NABBED } from './nabbed';
import { type MoveInId, MOVEINS } from './movein';
import { type TipoffId, TIPOFFS } from './tipoff';
import { type EntranceId, ENTRANCES } from './entrance';
import { type AccordId, ACCORDS } from './accord';
import { viewFrom } from './vista';
import { pulse, shiftOf, upshotSet, type UpshotShot, type UpshotId } from './upshot';
import {
  ADVANCE_BACK, advanceGold, BREAK_STAB, demandDef, demandGold, FACTIONS, REFUSE, RIVAL, type FactionId,
  guestBlock, guestEffect, guestGood, guestOpen, leagueOf, sagaOpen, sagaProgress, sagaScene, mottoOpen, OMEN_STAB, omenGold, omenOpen, omenPicks, type OmenId, MOTTOS, MOTTO_FX, type MottoId,
  canChoose, dilemmaCost, dilemmaEffects, dilemmaGain, hasSequel, storyDef, thirdOf, thirdOpen, type Dilemma,
  captiveBlock, captiveOpen, fibOf, FIB_CP, FIB_XP, type FibId, canSwap, FOE_ACTS, FREE_REL, FREE_THREAT, generalLevel, HERO_FAIL, HERO_STAB, homeShare, LEVY_MEN, NEED_FX, needGold, needOpen, OWN_ACTS, payCost, QUIZ_CP, QUIZ_REL, QUIZ_XP, raidOdds, sellGold,
  ASKS, askChance, askFund, askOk, cityAt, clashOpen, clashSides, flankChance, PLOT_BUY_TRUCE, PLOT_CALM_STAB, PLOT_CALM_THREAT, PLOT_FORT_FX, plotBlock, plotCard, plotCost, plotHead, reserveCost, reserveMen, reserveMorale, THREAT_COALITION, FIRE_THREAT, FIRM_THREAT, fireMen, FLAT_STAB, FRIEND_REL, GOOD_STAB, GREAT_STAB, HOPE_STAB, PEACE_YEARS, ranking, SD_COST, SD_GOLD, SD_ROUNDS, SD_SCOUT, sdTell, tellCalm, type TellId, sdBlock, sdFights, sdSeen, SECRET_REL,
  type SlipAct, PLACARD_GAIN, placardOffers, placardOpen, placardWish, type PlacardTheme, type SkyId, SKY_IDS, SKY_SHOTS, SKY_STAB, skyOpen, skyWish, type ChatAct, CHAT_ACTS, CHAT_GOLD, chatForm, chatOpen, chatWish, trailFree, trailOpen, TRAILS, trailSeed, TRAIL_BAD, TRAIL_GOOD, tuneFree, tuneOpen, TUNES, TUNE_BAD, TUNE_GOOD, STARE_NERVE, stareHit, stareOpen, clapHit, CLAP_GAIN, pauseOpen, heckleOpen, HECKLES, HECKLE_BEST, speechBlock, speechTones, speechWish, SPEECH_PARTS, styleOf, SUMMIT_TALKS, summitName, slipOpen, SLIP_ACTS, gripAim, gripHit, GRIP_GAIN, gripOpen, helloOpen, doorId, doorOpen, tripOpen, tripPlan, TRIP_GOOD, summitThird, summitTones, summitWish, toneBlock, toneCost, TRUTH_STAB, UNITY_MOOD, unityCost, YIELD_STAB,
  type GuestId, type GuestPick, type CaptiveAct, type NeedId, type ClashAct, type Command, type GameEvent, type GameState, type PlotAct, type ShowdownAct, type SpeechTone, type SummitTone,
} from '../sim';
import { WEST } from '../sim/cold';
import { CAPTURE_POP } from '../sim/capture';
import { voicesOf } from '../sim/units';
import type { SceneKind } from '../render/scenes';
import type { Beat, Film, Pick } from './cinema';
import { castHtml } from './cast';
import type { Face, Home, Land, Shot } from './filmset';
import type { TripId } from '../sim/types';
import { firmName } from './firm';
import { giftsOf } from './gifts';
import { flagHtml } from './flags';
import { beachName } from './beach';
import { battlePlace } from './clash';
import { lang, percent, t } from './i18n';
import { loreName } from './legend';
import { turnOf } from './turns';
import { needText } from './third';
import { effectText, fxText, motionName, signed, type WinCtx } from './windows';
import { POSTER_ART } from './posterart';
import { sagaAfter, sagaChoices, sagaFates, sagaLines, sagaTitle, sagaMate, sagaResult, sagaTold, sagaWho, taskText } from './saga';
import { OMEN_ICON, omenGoal } from './year';
import { photoOf, snapOf } from './snaps';
import { lineupOf, MOLE_ICON, personSpot, moleSaid, moleStakes, suspectName, suspectText, type Lineup } from './mole';
import { BRIDGE_BEST, BRIDGE_ROWS, bridgeOpen, bridgePath, polarOpen } from '../sim/polar';
import { badGap, gain, polarCard } from './polar';
import { spaceCard } from './space';
import { FEAST_GUESTS, FEAST_STAB, FEAST_THREAT, feastCost, feastHits, feastOpen, wishOk } from '../sim/feast';
import { wishText, type FeastShot } from './feast';
import { GRID_H, OUT_STAB, gridLit, outageCost, outageMax, outageOpen } from '../sim/outage';
import { gridSpot, type OutageShot } from './outage';
import { BLAZE_DROPS, BLAZE_HOMES, BLAZE_ROUNDS, BLAZE_STAB, BLAZE_W, blazeCost, blazeHomes, blazeNext, blazeOpen, blazeWind } from '../sim/blaze';
import { woodSpot, type BlazeShot } from './blaze';
import { BAND_LENS, BAND_MISS, BAND_ROUNDS, BAND_STAB, bandOpen, bandPart } from '../sim/band';
import { bandSpot, type BandShot } from './band';
import { FAKE_CELLS, FAKE_MISS, FAKE_N, FAKE_STAB, FAKE_W, fakeOpen } from '../sim/fake';
import { fakeSpot, type FakeShot } from './fake';
import { RAT_CELLS, RAT_HITS, RAT_STAB, ratNum, ratOpen, ratTip } from '../sim/rat';
import { ratSpot, type RatShot } from './rat';
import { LION_CELLS, LION_STAB, lionBest, lionEdge, lionOpen, lionStars } from '../sim/lion';
import { leoKey, lionSpot, type LionShot } from './lion';
import { AIRINGS } from './airing';
import { TRAIN_LIKE, TRAIN_SPARE, TRAIN_STAB, trainOpen, trainStars, yardTip } from '../sim/train';
import { trainSpot, type TrainShot } from './train';
import { BOAT_N, BOAT_STAB, boatOpen, boatStars, boatWay } from '../sim/boat';
import { boatSpot, type BoatShot } from './boat';
import { DOG_CELLS, DOG_STAB, DOG_W, dogFar, dogMaybe, dogOpen, dogStars } from '../sim/dog';
import { dogCell, type DogShot } from './dog';
import { SOCK_DOORS, SOCK_MAX, SOCK_PAIRS, SOCK_STAB, sockOpen, sockStars } from '../sim/sock';
import { sockDoor, type SockShot } from './sock';
import { LAMP_ROUNDS, LAMP_SPARE, LAMP_STAB, LAMP_W, lampFix, lampOpen, lampRay, lampStars, lampTurn } from '../sim/lamp';
import { lampCell, type LampShot } from './lamp';
import { QUEST_HINTS, QUEST_STAB, QUEST_STOPS, questGold, questOpen, questShape, questStars } from '../sim/quest';
import { questWide, type QuestShot } from './quest';
import { SWEEP_CELLS, SWEEP_ROUNDS, SWEEP_STAB, SWEEP_TRIES, sweepLeft, sweepOpen, sweepRun, sweepStars, sweepWay } from '../sim/sweep';
import { sweepSpot, type SweepShot } from './sweep';
import { COIN_BAGS, COIN_STAB, COIN_WEIGHS, coinFake, coinLeft, coinOpen } from '../sim/coin';
import { coinSpot, type CoinShot } from './coin';
import { VEIL_ROUNDS, VEIL_STAB, veilLand, veilNets, veilOpen } from '../sim/veil';
import { veilSpot } from './veil';
import { GLYPH_ROUNDS, GLYPH_STAB, glyphOpen, glyphRound } from '../sim/glyph';
import { glyphSpot } from './glyph';
import { RAFT_BEST, RAFT_STAB, raftEat, raftHome, raftMove, raftOpen, raftPicks, raftScore, raftTip } from '../sim/raft';
import { raftSpot } from './raft';
import { QUIZ_ASKS, QUIZ_STAB, quizOpen, quizShape } from '../sim/quiz';
import { quizSpot, type QuizShot } from './quiz';
import { FOUR_STAB, fourBoard, fourFree, fourOpen, fourOver, fourWon } from '../sim/four';
import { fourSpot, type FourShot } from './four';
import { FLOE_STAB, floeMap, floeOpen, floePath, floeScore, floeTip } from '../sim/floe';
import { floeSpot, type FloeShot } from './floe';
import { STILL_GIFTS, STILL_ROUNDS, STILL_STAB, stillNeeds, stillOpen } from '../sim/still';
import { stillSpot, type StillShot } from './still';
import { SPAN_ROUNDS, SPAN_STAB, spanFill, spanOpen, spanRiver, spanScore } from '../sim/span';
import { spanSpot, type SpanShot } from './span';
import { CURL_N, CURL_ROUNDS, CURL_STAB, CURL_STONES, curlOpen, curlPull, curlRound, curlScore, curlSum, curlTurn } from '../sim/curl';
import { EGG_H, EGG_MISS, EGG_N, EGG_STAB, EGG_W, eggGrade, eggLeft, eggMiss, eggNear, eggOpen } from '../sim/egg';
import { eggSpot, type EggShot } from './egg';
import { GOURD_N, GOURD_STAB, GOURD_TRIES, gourdGrade, gourdHeavy, gourdOpen, gourdTop } from '../sim/gourd';
import { gourdSpot, type GourdShot } from './gourd';
import { SODA_FILL, SODA_GLASS, SODA_STAB, sodaDone, sodaFlow, sodaGrade, sodaNow, sodaOpen, sodaStart, sodaTip } from '../sim/soda';
import { sodaSpot, type SodaShot } from './soda';
import { CARGO_BEST, CARGO_ROUNDS, CARGO_STAB, cargoOpen, cargoScore, cargoSwap, cargoTilt } from '../sim/cargo';
import { cargoSpot, type CargoShot } from './cargo';
import { CAVE_ALL, CAVE_ROUNDS, CAVE_STAB, CAVE_TOP, caveOpen, caveScore, caveState, caveSum, caveWay } from '../sim/cave';
import type { CaveShot } from './cave';
import { FAIR_ROUNDS, FAIR_STAB, fairBooths, fairOpen, fairScore, fairSum } from '../sim/fair';
import type { FairShot } from './fair';
import { PANCAKE_BEST, PANCAKE_ROUNDS, PANCAKE_STAB, pancakeDone, pancakeFlip, pancakeOpen, pancakePar, pancakeScore, pancakeTip } from '../sim/pancake';
import { pancakeSpot, type PancakeShot } from './pancake';
import { HEIST_CROWD, HEIST_LOOKS, HEIST_PLACES, HEIST_SPOTS, HEIST_STAB, HEIST_TRIES, heistCrowd, heistFits, heistHeat, heistOpen, heistSpot, heistThief } from '../sim/heist';
import { heistCell, heistMan, type HeistShot } from './heist';
import { PENPAL_STAB, penpalCost, penpalOpen, penpalScore } from '../sim/penpal';
import type { PenpalShot } from './penpal';
import { PRALINE_PLAN, PRALINE_STAB, pralineOpen, pralineTurn } from '../sim/praline';
import type { PralineShot } from './praline';
import { SNOWBALL_CLUES, SNOWBALL_STAB, snowballOpen, snowballScore, snowballSpot } from '../sim/snowball';
import { snowballAim, type SnowballShot } from './snowball';
import { DUD_PLAN, DUD_STAB, dudFuse, dudOpen, dudScore } from '../sim/dud';
import { dudSpot, type DudShot } from './dud';
import { SEEK_PLAN, SEEK_STAB, SEEK_TRAITS, seekAsks, seekCrowd, seekHas, seekLeft, seekOpen, seekScore } from '../sim/seek';
import { seekSpot, seekTrait, type SeekShot } from './seek';
import { MORSE_STAB, MORSE_TABLE, MORSE_WORDS, morseOpen, morseScore, morseSheet } from '../sim/morse';
import { morseSpot, type MorseShot } from './morse';
import { BIKE_LEN, BIKE_MAX, BIKE_RULES, BIKE_STAB, bikeOpen, bikeRival, bikeRoute, bikeRun, bikeScore, bikeLeg } from '../sim/bike';
import type { BikeShot } from './bike';
import { SHEEP_ROUNDS, SHEEP_STAB, sheepAt, sheepField, sheepIn, sheepLeft, sheepOpen, sheepRun, sheepScore, sheepSolve } from '../sim/sheep';
import { sheepSpot, type SheepShot } from './sheep';
import { CIRCUS_FALLS, CIRCUS_ROUNDS, CIRCUS_STAB, circusCast, circusHolds, circusOpen, circusScore, circusWays } from '../sim/circus';
import { circusSpot, type CircusShot } from './circus';
import { LOAF_BACKS, LOAF_ROUNDS, LOAF_STAB, loafAll, loafDrive, loafNext, loafOpen, loafScore, loafStuck, loafTown, loafTip, loafUndo, LOAF_FINE } from '../sim/loaf';
import { loafSpot, type LoafShot } from './loaf';
import { CUP_STAB, CUP_WINS, cupScore, type CupId } from '../sim/cup';
import { BARTER_FAILS, BARTER_ROUNDS, BARTER_STAB, barterHeld, barterMarket, barterOpen, barterScore, barterStuck, barterWays } from '../sim/barter';
import { barterSpot, type BarterShot } from './barter';
import { DARK_FAILS, DARK_ROUNDS, DARK_STAB, darkDone, darkLit, darkOpen, darkScore, darkTown, darkLeft } from '../sim/dark';
import { darkSpot, type DarkShot } from './dark';
import { PET_KINDS, PET_TALES, petBlock, petOpen, type PetPick } from '../sim/pet';
import { PET_AT, PET_STEP, petCalled, petSub } from './pet';
import { PRANK_ASKS, PRANK_CALLS, PRANK_FACTS, PRANK_STAB, prankBook, prankOpen, prankScore } from '../sim/prank';
import { type PrankNote, type PrankShot } from './prank';
import { PREMIERES } from './premiere';
import type { RibbonShot } from './ribbon';
import { INCOG_FULL, INCOG_MEETS, INCOG_STAB, INCOG_STOPS, incogDay, incogGain, incogGoal, incogOpen } from '../sim/incog';
import type { IncogShot } from './incog';
import { MOVIE_CASH, MOVIE_CUTS, MOVIE_SCENES, MOVIE_STAB, movieBook, movieCrowd, movieGoal, movieKind, movieOpen, movieSum, movieTake } from '../sim/movie';
import type { MovieShot } from './movie';
import { DIVE_AIR, DIVE_DEEP, DIVE_FINDS, DIVE_STAB, diveAir, diveGoal, diveHome, diveMap, diveOpen, divePts } from '../sim/dive';
import type { DiveShot } from './dive';
import { AFIELDS } from './afield';
import { freshMoment } from './moments';
import { CAPSULE_GROW, CAPSULE_PAY, CAPSULE_RICH, CAPSULE_SORRY, CAPSULE_STAB, CAPSULE_YEARS, capsuleKept, capsuleNow, capsuleOpen } from '../sim/capsule';
import type { CapsuleShot } from './capsule';
import { goneTrick, hatTrick, MAGIC_ROUNDS, MAGIC_STAB, MAGIC_THINGS, magicOpen } from '../sim/magic';
import { hatSpot, MAGIC_WAIT, type MagicShot } from './magic';
import { CAKE_FOLK, CAKE_SIZES, CAKE_STAB, cakeCase, cakeClash, cakeOpen } from '../sim/cake';
import { cakeSpot, type CakeShot } from './cake';
import { ZODIAC, ZODIAC_SLIPS, ZODIAC_STAB, zodiacOpen, zodiacSky } from '../sim/zodiac';
import { zodiacSpot, type ZodiacShot } from './zodiac';
import { SHADOW_KINDS, SHADOW_STAB, shadowOpen, shadowRound } from '../sim/shadow';
import { shadowSpot, type ShadowShot } from './shadow';
import { planeTime, TOWER_ALL, TOWER_N, TOWER_STAB, towerOpen, towerPlanes, towerSky } from '../sim/tower';
import { towerSpot, type TowerShot } from './tower';
import { PARCEL_N, PARCEL_STAB, parcelOff, parcelOpen, parcelSum } from '../sim/parcel';
import type { ParcelShot } from './parcel';
import { TUG_PULLS, TUG_STAB, tugAt, tugBreath, tugOpen } from '../sim/tug';
import { tugMeter, type TugShot } from './tug';
import { ANGLING_N, ANGLING_STAB, ANGLING_TOP, anglingOpen, anglingPlan, anglingSum } from '../sim/angling';
import type { AnglingShot } from './angling';
import { PASSES_N, PASSES_STAB, passesCase, passesOpen, passesSum } from '../sim/passes';
import type { PassesShot } from './passes';
import { ATLAS_ROUNDS, ATLAS_STAB, atlasBegun, atlasClash, atlasMap, atlasOpen, atlasTip } from '../sim/atlas';
import { type AtlasShot, atlasSpot, potHtml, potSpot } from './atlas';
import { marbleBoard, MARBLES_COLS, MARBLES_N, MARBLES_ROWS, MARBLES_STAB, marblesOpen, marblesSum } from '../sim/marbles';
import { holeSpot, marbleTime, type MarblesShot } from './marbles';
import { SUITCASE_ROUNDS, SUITCASE_STAB, suitcaseBegun, suitcaseFits, suitcaseGrid, suitcaseOpen, suitcaseSet, suitcaseTip } from '../sim/suitcase';
import { partHtml, partSpot, slotSpot, type SuitcaseShot } from './suitcase';
import { FIREWORKS_ROUNDS, FIREWORKS_SIZE, FIREWORKS_STAB, fireworksBegun, fireworksChain, fireworksLit, fireworksOpen, fireworksSky } from '../sim/fireworks';
import { burnTime, type FireworksShot, fireworksSpot } from './fireworks';
import { SOAPBOX_ROWS, SOAPBOX_STAB, soapboxBegun, soapboxHill, soapboxOpen, soapboxTime } from '../sim/soapbox';
import { GEESE_STAB, geeseAt, geeseOpen, geeseShow } from '../sim/geese';
import { geeseSpot } from './geese';
import { CANTEEN_N, CANTEEN_SPILL, CANTEEN_STAB, canteenLeft, canteenOpen, canteenQueue } from '../sim/canteen';
import { type CanteenShot, foodSpot } from './canteen';
import { EXILE_ACTS } from '../sim/exile';
import { FAILS, PARTINGS, type PartingId } from './farewells';
import { MIDNIGHTS } from './midnight';
import { ECHO_ID, ECHOES, type Echo } from './ovation';
import { podiumOf } from './podia';
import { TALES } from './citytale';
import { SIGNINGS } from './signing';
import { type ConquestId, EXITS, HALLS, MAPS } from './conquest';
import { FIRST_DAYS, type FirstDayId } from './firstday';
import { type LongNightId, NIGHTS } from './longnight';
import { type DaybreakId, DAWNS } from './daybreak';
import { DECREES } from './decrees';
import { RUNGS, type RungId } from './rungs';
import { CHEERS, type RedlineId, RINGS, SPLITS, SULKS } from './redline';
import { type CarpetId, WAITS, WALKS } from './carpet';
import { TALK_OWN, TALK_SAYS } from './talkart';
import { RALLIES } from './rally';
import { NOES, type VerdictId } from './verdict';
import type { TidingId } from './tidings';
import { RADIO_AID, RADIO_HOUSES, RADIO_ROUNDS, RADIO_SENDS, radioBest, radioHeard, radioJam, radioOpen, radioPlan } from '../sim/radio';
import { homeSpot, RADIO_HOP, radioIntro } from './radio';
import { type Lean, ROPE_GUST, ROPE_GUSTS, ROPE_KICK, ROPE_NETS, ROPE_STAB, ropeAt, ropeFall, ropeOpen, ropeWind } from '../sim/rope';
import { GOLF_HOLES, GOLF_MAX, GOLF_STAB, golfAim, golfForce, golfGreens, golfMid, golfOpen, golfRoll, type Spot } from '../sim/golf';
import { GAVEL_SHARE, gavelBlock, gavelCost, gavelHeir, gavelMood, gavelOpen, gavelShare, LOTS } from '../sim/gavel';
import { JDG_HEAR, JDG_REL, JDG_SHAME, judgeActs, judgeFalse, judgeGold, judgeOpen, judgeSays } from '../sim/judge';
import { COURT_TALK } from './court';
import { judgeWord } from './judge';
import { TH_GO, thiefActs, thiefBlock, thiefOpen, thiefView, cityView } from '../sim/thief';
import { plotSpot, type Postcard, scentSpot, sceneSpot, wallSpot } from './scent';
import { thiefWords } from './thief';
import { BRK_CELLS, BRK_MOOD, BRK_WALK, brokerBids, brokerOpen, brokerWorth } from '../sim/broker';
import { brokerPlot } from './broker';
import { BAR_IDS, BAR_STRIKE, baronClues, baronOpen } from '../sim/baron';
import { BAR_WINS } from '../sim/tricks';
import { baronNews, traits } from './baron';
import { FINI_LEARN, finiLesson, finiOpen, finiOrder, finiRound, finiWins } from '../sim/fini';
import { finiWords } from './fini';
import { cabalIds, cabalOpen } from '../sim/cabal';
import { fallOpen } from '../sim/fall';
import { ferryOpen } from '../sim/ferry';
import { warbondOpen } from '../sim/warbond';
import { yokeOpen } from '../sim/yoke';
import { cabalCard } from './cabal';
import type { DEAL_FILM, DealShot } from './dealart';
import { fallCard } from './fall';
import { ferryCard } from './ferry';
import { warbondCard } from './warbond';
import { yokeCard } from './yoke';
import { enemiesOf } from '../sim/state';
import { courtOpen } from '../sim/courted';
import { dryOpen } from '../sim/dry';
import { feudOpen } from '../sim/feud';
import { frostOpen } from '../sim/frost';
import { callOpen } from '../sim/muster';
import { perilOpen } from '../sim/peril';
import { proxyOpen } from '../sim/proxy';
import { wedgeOpen } from '../sim/wedge';
import { callCard } from './call';
import { courtCard } from './courted';
import { dryCard } from './dry';
import { feudCard } from './feud';
import { frostCard } from './frost';
import { perilCard } from './peril';
import { proxyCard } from './proxy';
import { wedgeCard } from './wedge';
import { bubbleOpen } from '../sim/bubble';
import { captureOpen } from '../sim/capture';
import { coupAsk } from '../sim/coup';
import { heartsOpen } from '../sim/hearts';
import { raceRival } from '../sim/race';
import { bubbleCard } from './bubble';
import { captureCard } from './capture';
import { heartsCard } from './hearts';
import { coupCard } from './putsch';
import { raceCard } from './race';
import { answerOpen } from '../sim/answer';
import { affairOpen, openPost } from '../sim/cabinet';
import { crisisOpen, patron } from '../sim/cold';
import { loomFoe } from '../sim/loom';
import { roadAsk } from '../sim/road';
import { upsetAsk } from '../sim/upset';
import { answerCard } from './answer';
import { affairCard, cabinetCard } from './cabinet';
import { chanceCard } from './chance';
import { crisisCard } from './cold';
import { loomCard } from './loom';
import { roadCard } from './road';
import { upsetOutCard, upsetWonCard } from './upset';
import { caughtOpen } from '../sim/agent';
import { chanceOpen, saleFoe } from '../sim/chance';
import { campaignBlock, campaignCost, campaignOn, canDelay, CAMPAIGN, CAMPAIGN_MOVES, DELAY_STAB, FLAG_GAIN, FLAG_THREAT, GIFT_GAIN, lostOpen, poll, promiseFor, SMEAR_GAIN, SMEAR_ODDS, support, TOUR_GAIN } from '../sim/election';
import { firmOpen, markets } from '../sim/firm';
import { labOpen } from '../sim/lab';
import { fallenOpen, loreDue } from '../sim/legend';
import { promotion } from '../sim/career';
import { finaleOpen, finaleTwist, twistWho } from '../sim/finale';
import { aimAsk } from '../sim/waraim';
import { pinchOpen } from '../sim/pinch';
import { openingDue } from '../sim/race';
import { squeezeAsk } from '../sim/tradewar';
import { caughtCard } from './agent';
import { A_ICON, F_ICON, lostCard, range } from './election';
import { demandText } from './faction';
import type { CampaignAct } from '../sim/types';
import { firmCard } from './firm';
import { labCard } from './lab';
import { careerCard } from './career';
import { finaleCard } from './finale';
import { fallenCard, loreCard } from './legend';
import { warAimCard } from './waraim';
import { openingCard } from './race';
import { pinchCard, squeezeCard } from './tradewar';
import { DGN_HATCH, DGN_KINDS, DGN_LOVE, DGN_MEALS, dragonEggGold, dragonFx, dragonLean, dragonMuseumGold, dragonOpen } from '../sim/dragon';
import { JOUST_BEATS, JOUST_BEST, JOUST_HP, JOUST_MOVES, JOUST_REL, JOUST_STAB, joustGold, joustOpen } from '../sim/joust';
import type { ArenaShot, DrakeShot } from './drakeden';
import { JOUST_ICON } from './joust';
import type { DragonAct, DragonKind, JoustMove } from '../sim/types';
import { CLK_DINO, CLK_NEED, clockOpen, clockPrice } from '../sim/clock';
import { DONE_STAB, DONE_THREAT, moveBlock, PAY_WILL, payCostTalk, PRESS_REL, PRESS_THREAT, pressWill, TALK_MOVES, TALK_NEED, talkHolder, talkReady, talksOpen, talkWill, TERMS, TROOP_WILL, TROOP_YEARS, troopMen } from '../sim/mediate';
import { clockLine } from './clock';
import type { TickPic, TickShot } from './ticktock';
import { talkGain } from './mediate';
import type { SalonPic, SalonShot } from './salon';
import type { MediateMove, MediateTerms } from '../sim/types';
import { alienNight, alienOpen, UFO_FIX, UFO_LOVE, UFO_NIGHTS } from '../sim/alien';
import { ALIEN_ICON, alienActs, alienSay } from './alien';
import type { VisitorShot } from './visitor';
import type { AlienAct } from '../sim/types';
import { GIANT_ACTS, giantBlock, giantDare, giantHead, giantOpen, giantRatio, giantSoft, LAST_ACTS } from '../sim/giant';
import { GOLDEN_AT, GOLDEN_BREAK, GOLDEN_COST, GOLDEN_DAYS, GOLDEN_FX, GOLDEN_IDS, goldenBlock, goldenOpen, HEIR_FX } from '../sim/golden';
import { MATE_LIE_REL, MATE_THANKS, mateDue } from '../sim/mate';
import { GIANT_ICON, giantSay } from './giant';
import { GOLDEN_ICON } from './golden';
import type { EpochPic, EpochShot } from './epoch';
import type { GiantAct, GoldenId, MateAct } from '../sim/types';
import { BET_DAYS, DEBT_FUN, ladderActs, ladderBlock, ladderGold, ladderNext, ladderOpen, rankOf } from '../sim/ladder';
import { luckOpen } from '../sim/luck';
import { LADDER_ICON, ladderSay } from './ladder';
import { LUCK_ICON, luckGain } from './luck';
import type { ClimbPic, ClimbShot } from './climb';
import type { LadderAct, LuckId } from '../sim/types';
import { LIEGE_MOVE, liegeActs, liegeBlock, liegeCaught, liegeOpen } from '../sim/liege';
import { LIEGE_ICON, liegeSub } from './liege';
import type { OverlordShot } from './overlord';
import type { LiegeAct } from '../sim/types';
import { JAB_AT, JAB_BOND, JAB_HIT, JAB_MISS, JAB_TONES, jabOpen, jabRumour, jabTaste } from '../sim/jab';
import { JAB_ICON } from './jab';
import type { CheekShot } from './cheek';
import type { JabTone } from '../sim/types';
import { gazetteOpen, gazetteSides, gazetteTones } from '../sim/gazette';
import { gazetteWords, headline } from './gazette';
import type { NewsroomShot, Story } from './newsroom';
import type { GazetteAct, GazetteTale } from '../sim/types';
import type { FiniJob, FiniTrait } from '../sim/types';
import type { BrokerAct } from '../sim/types';
import { VOY_LIMIT, voyageBlock, voyageOpen } from '../sim/voyage';
import { LANDS, voyageWords } from './voyage';
import { WG_EVENTS, worldgamesOpen } from '../sim/worldgames';
import { bootAngle, bootFar, bootForce, RACE_MAX, RACE_THROWS, raceAt, raceEnd, raceFoes, raceForm, raceMedal, racePlace, raceStart, raceTap } from '../sim/worldrace';
import { type Paws, ROOF_FLOP, ROOF_JUMP, ROOF_LIVES, ROOF_STAB, ROOF_TIME, roofBars, roofFree, roofOpen, roofTrip } from '../sim/roof';
import { CONGA_GOAL, CONGA_LOSE, CONGA_STAB, CONGA_STEPS, congaDone, congaHall, congaMove, congaOpen, congaPace, type Way } from '../sim/conga';
import { congaSpot } from './conga';
import { MAZE_GUESTS, MAZE_STAB, MAZE_W, mazeField, mazeOpen, mazeRun, mazeWays } from '../sim/maze';
import { PONG_LATE, PONG_STAB, PONG_WIN, pongBall, pongHit, pongOpen, pongReach } from '../sim/pong';
import { SIGN_STAB, signDeal, signFits, signOn, signTowns, signWords } from '../sim/anagram';
import { signSpot, type AnagramShot } from './anagram';
import { FRUIT_ALL, FRUIT_FINE, FRUIT_STAB, fruitGroup, fruitLeft, fruitMoves, fruitOn, fruitScore, fruitStart, fruitTake, fruitTip, type FruitWall } from '../sim/orchard';
import { orchardSpot, type OrchardShot } from './orchard';
import { FENCE_ALL, FENCE_STAB, fenceAt, fenceMove, fenceOn, fenceOpen, fenceStart, fenceWins } from '../sim/paddock';
import { paddockSpot, type PaddockShot } from './paddock';
import { GRID_ROUNDS, GRID_STAB, gridBlock, gridBoard, gridFree, gridGo, gridLevel, gridMax, gridOpen, gridTip } from '../sim/gridlock';
import { gridCarSpot, gridNose, gridCell } from './gridlock';
import { MOSAIC_N, MOSAIC_PICS, MOSAIC_STAB, mosaicCells, mosaicOpen, mosaicPics } from '../sim/mosaic';
import { mosaicSpot } from './mosaic';
import { HIDEAWAYS } from './hideaway';
import { PONG_PRE, pongSpot } from './pong';
import { MAZE_LIGHT, MAZE_PACE, mazeSpot, type MazeShot } from './maze';
import { JUNCTION_MISS, JUNCTION_PLAN, JUNCTION_ROUNDS, JUNCTION_STAB, junctionHits, junctionOpen, junctionScore } from '../sim/junction';
import { junctionMs, junctionSpot, type JunctionShot } from './junction';
import { ALBUM_DAYS, ALBUM_IDS, ALBUM_STAB, albumFull, albumHave, type AlbumId } from '../sim/album';
import { CURL_SLIDE, curlSpot, type CurlShot } from './curl';
import { FLEE_AID, FLEE_CAUGHT, FLEE_STAGES, FLEE_W, fleeCell, fleeLevel, fleeMoves, fleeOpen, fleeScore, fleeSeen, fleeTo, fleeWay, type FleeAct } from '../sim/flee';
import { fleeSpot } from './flee';
import { coupChance, coupDeal, coupGuard, coupNight, DEAL_STAB, JUNTA_FX } from '../sim/coup';
import type { PalaceShot } from './palace';
import type { CoupNight } from '../sim/types';
import { COG_N, COG_R, COG_STAB, cogOpen, cogOrder, cogPay, cogStars } from '../sim/cogs';
import { cogSpot, type CogShot } from './cogs';
import { KEEP_IDS, KEEP_STAB } from '../sim/vitrine';
import { keepName } from './vitrine';
import { COON_N, COON_SPOTS, COON_STAB, coonDesk, coonHits, coonOpen, coonPay } from '../sim/coon';
import { coonSpot, type CoonShot } from './coon';
import { SHRED_JUMP, SHRED_N, SHRED_SPARE, shredOpen, shredStars } from '../sim/shred';
import { shredSpot, type ShredShot } from './shred';
import { SALVO_LANES, SALVO_N, SALVO_STAB, salvoHits, salvoOpen, salvoPath } from '../sim/salvo';
import { mods } from '../sim/mods';
import { salvoSpot, type SalvoShot } from './salvo';
import { TOWN_GROW, TOWN_POND, TOWN_STAB, TOWN_EDGES, townFeel, townLeft, townOpen, townStars } from '../sim/town';
import { townSpot, type TownShot } from './town';
import { MUSEUM_N, MUSEUM_REL, MUSEUM_ROOM, MUSEUM_SIZE, MUSEUM_STAB, museumBest, museumHearts, museumOpen, museumRoom, museumStars, museumWorth } from '../sim/museum';
import { museumSpot, type MuseumShot } from './museum';
import { CREST_PARTS, CREST_REL, CREST_STAB, crestHits, crestOpen, crestWish } from '../sim/crest';
import { crestSpot, type CrestShot } from './crest';
import { PHOTO_REL, PHOTO_SHOTS, PHOTO_STAB, photoBest, photoFaces, photoOpen, photoStars } from '../sim/photo';
import { type PhotoShot } from './photo';
import { AIR_STAB, airDone, airMoves, airOpen, airStars } from '../sim/balloon';
import { airSpot, type BalloonShot } from './balloon';
import { CRANE_ROWS, CRANE_STAB, CRANE_WIDE, craneOpen, craneStars, craneTop } from '../sim/crane';
import { type CraneShot } from './crane';
import { LAND_STAB, landMoves, landOpen } from '../sim/lander';
import { landSpot, type LandShot } from './lander';
import { DUEL_GAIN, DUEL_ROUNDS, duelOpen, duelPicks } from '../sim/tvduel';
import { type DuelShot } from './tvduel';
import { cellSpot } from './hunt';
import { plateSpot, POLAR_FILM } from './bridge';
import { laneSpot } from './lanes';
import { dialSpot } from './safe';
import { goalSpot } from './kick';
import { KICK_MOOD, KICK_STAB, kickMine, kickOpen, kickOver, kickPlan, kickScore } from '../sim/kick';
import type { KickShot } from './kick';
import { CIPHER_FIGHT, CIPHER_FX, CIPHER_LEN, CIPHER_TRIES, cipherMarks, cipherOpen } from '../sim/cipher';
import { SIGN_ICON, type CipherShot } from './cipher';
import { convoyBlock, convoyPay, HUNT_COLS, HUNT_SHIPS, HUNT_SHOTS, huntFrom, huntHit, huntOpen } from '../sim/convoy';
import { missionOdds, SAFE_NUM, SAFE_TRIES, safeGain, safeOpen, safeState, turnOpen } from '../sim/agent';
import { spyChance } from '../sim/spy';
import { FIX_DAYS, forgeCost, forgeOpen, forgePts, lapOpen, LAP_MAX, LAP_RISK } from '../sim';
import { forgeName, lapText, plainFx, testText } from './forge';
import { turnChance, TURN_ICON } from './agent';
import { portraitHtml } from './portrait';
import { MOLE_ASKS, MOLE_CLUES, moleLeft, moleOpen, moleSays } from '../sim/mole';
import { canHear, HEAR_SOON, hearSeats, plotDoubter, plotLine } from '../sim/plot';
import { COUNT_SPEED, COUNT_STEPS, countOpen, countZone, launchRisk, manned, partner, spaceOpen, spaceTrack, STAGES } from '../sim/space';
import type { MoleClue, SneakAct, SneakId } from '../sim/types';
import { BEACH_SUPPLY, STEER_DAYS, STEER_STEPS, steerDays, steerFree, steerOpen } from '../sim/beach';
import { SNEAK_ACTS, SNEAK_BEST, SNEAK_STEPS, sneakNow, SNEAKS } from '../sim/captive';
import { BLINK_WAYS } from './blink';
import { placardSpot, type PlacardLook, type PlacardShot } from './placard';
import { skySpot } from './skyshow';
import { clueOf, trailSpot, type ScoutState } from './scout';
import { tuneSpot } from './tune';
import { CLAP_WAYS } from './clap';
import { pocketSpot } from './pockets';
import { tripSpot, type EveningShot } from './evening';
import { ASK_ICON, LOOK, SLIP_ICON, TONE_ICON } from './summit';

export interface Studio { again?: boolean; /* noch einmal aus dem Album: keine Sperre für Wiederholungen */ press?: (a: string, v: number) => void; /* Knopf einer Karte, der kein Befehl ist */ win?: () => WinCtx; past?: (from: number) => string[]; /* wichtigste eigene Ereignisse seit diesem Tag */ heard?: (c: Command) => string; /* führt den Befehl aus und nennt die Meldung, die daraus wurde */ s: () => GameState; name: (c: number) => string; run: (c: Command) => void; fmt: (v: number) => string; date: () => string; warScene: (by: number, on: number) => SceneKind }
type Script = Generator<Beat, void>;
const reel = (g: Script, playable = false): Film => ({ next: () => g.next().value ?? null, playable });
export const SP_ICON: Record<SpeechTone, string> = { fire: 'Flame', truth: 'Scale', hope: 'Star', unity: 'Users' };
const tail = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '±0');

/** Freundschaftsspiele zählen für den Nachbarschaftspokal: vorher der Stand, hinterher Tafel oder Pokalübergabe */
function* cupped(o: Studio, id: CupId, g: Script): Script {
  const s = o.s(), foe = s[id]?.foe, was = s.cupLast; if (foe === undefined || s.cupOff) { yield* g; return; }
  const c = o.name(foe), { w, l } = cupScore(s, foe); let first = true;
  for (const b of g) { yield first && !b.hint ? { ...b, hint: { face: '', text: t(w + l ? 'cup_now' : 'cup_new', { c, w, l, n: CUP_WINS }) } } : b; first = false; }
  const x = s.cupLast; if (!x || x === was || x.id !== id) return;
  yield { shot: { k: 'cup', own: land(s, s.player), foe: land(s, foe), w: x.w, l: x.l, how: x.how, end: x.end }, chap: t('cup_t'), title: x.end ? t('cup_e_' + x.end) : undefined, text: t(x.end ? 'cup_r_' + x.end : x.w > x.l ? 'cup_s_lead' : x.w < x.l ? 'cup_s_back' : 'cup_s_even', { c, w: x.w, l: x.l, a: CUP_STAB }), sound: x.end === 'won' ? 'triumph' : x.end ? 'cheer' : 'ring' };
}
const land = (s: GameState, c: number) => ({ tag: s.countries[c].tag, color: s.countries[c].color });
export const face = (s: GameState, c: number): Face => ({ name: summitName(s, c), trait: LOOK[styleOf(s, c)], level: 4 });
const guest = (o: Studio, c: number): Beat['who'] => ({ name: summitName(o.s(), c), sub: `${o.name(c)}, ${t('style_' + styleOf(o.s(), c))}`, flag: flagHtml(o.s().countries[c], 'big') });
/** Standzeit eines Satzes: Tippen und in Ruhe zu Ende lesen. */
const long = (text: string): number => 2600 + Math.round((text.length / 52) * 1000);
const you = (o: Studio): Beat['who'] => ({ name: t('fm_you'), sub: o.name(o.s().player), flag: flagHtml(o.s().countries[o.s().player], 'big') });
const capital = (o: Studio, c: number, cell?: number): string => { const s = o.s(), i = s.cities ? cityAt(s, cell ?? s.countries[c].capital) : -1; // cell: die gefallene, inzwischen ist sie verlegt
  return i >= 0 ? s.cities![i][lang()] : o.name(c); };
const globe = (s: GameState, from: number, to: number, spin = false): Shot => ({ k: 'globe', map: { W: s.W, H: s.H, owner: s.owner, colors: s.countries.map((c) => c.color) }, hi: from === to ? [from] : [from, to], from: s.countries[from].capital, to: s.countries[to].capital, spin });

// ---------- Spielstart ----------
export const openingFilm = (o: Studio): Film => reel((function* (): Script {
  const s = o.s(), p = s.player, st = s.stats[p], list = ranking(s), r = list.findIndex((x) => x.id === p) + 1, foe = s.countries.find((c) => c.alive && c.rival === p)?.id ?? -1;
  const v = { c: o.name(p), date: o.date(), pop: st.pop >= 1e7 ? Math.round(st.pop / 1e6) : (Math.max(0.1, Math.round(st.pop / 1e5) / 10)).toLocaleString(lang()), r, n: list.length };
  const spin = globe(s, p, p, true), start = `${s.relSeed ?? 0}|${p}`, way = turnAt('fo_4', MOVEINS, start), own = land(s, p), me: Face = { name: summitName(s, p), trait: 'trade', level: 3 }; // Jede Partie beginnt mit einem anderen ersten Morgen (movein.ts)
  yield { shot: spin, text: t(inTurn('fo_1', 3, start), v), ms: 3000 };
  yield { shot: spin, title: o.name(p), text: t(inTurn('fo_2', 3, start), v), ms: 4200 };
  yield { shot: foe >= 0 ? grand(s, 'border', foe) : grand(s, 'quiet'), text: foe >= 0 ? t(inTurn('fo_3', 3, start), { foe: o.name(foe) }) : t(inTurn('fo_3n', 3, start)), ms: 4200 };
  const say = t('fo_4' + (way || '')); yield { shot: way ? { k: 'movein', id: `m${way}` as MoveInId, own, face: me, tint: `rgb(${own.color.map((q) => Math.round(q * 0.62)).join()})` } : { k: 'podium', host: own, crowd: 60, war: false }, text: say, ms: Math.max(4600, long(say)), sound: 'cheer' };
})());

/** Vorspann der Kampagne: die Nacht, mit der alles beginnt. Die erste Szene folgt drei Tage später */
export const sagaIntro = (o: Studio): Film => reel((function* (): Script {
  const s = o.s(), own = land(s, s.player), v = { city: capital(o, s.player) };
  for (let i = 1; i <= 4; i++) { const text = t('sg_pro_' + i, v); yield { shot: { k: 'question', what: 'one', id: 'scene:pro' + i, own }, chap: i < 4 ? t('sg_proNight') : o.date(), title: i === 1 ? t('saga') : undefined, text, ms: Math.max(4600, long(text)), sound: i === 1 ? 'jet' : i === 2 ? 'alarm' : i === 4 ? 'cheer' : undefined }; }
})());

// ---------- Gipfel ----------
const TRIP_ICON: Record<TripId, string> = { lake: 'Fish', cook: 'CookingPot', bowl: 'Target', opera: 'Drama', stars: 'Star', train: 'TrainFront', karaoke: 'Music', wheel: 'FerrisWheel', clay: 'Palette', sled: 'Snowflake', sauna: 'Flame', cinema: 'Play', camp: 'Tent', maze: 'Footprints' };
export const summitFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  if (!o.s().summit) return;
  const s = o.s(), p = s.player, c = s.summit!.with, host = land(s, p), gu = land(s, c), f = face(s, c), who = guest(o, c), style = styleOf(s, c), spot = turnAt('su_venue', VENUES, `${s.summit!.until}|${c}`), chap = t(spot ? 'vn_' + spot : 'fs_hall', { date: o.date() });
  const table = (mood: number): Shot => ({ k: 'table', at: spot, host, guest: gu, face: f, mood: Math.max(-1, Math.min(1, (mood - 5) / 45)) });
  const meter = (m: number, d?: number) => ({ label: t('su_mood'), v: m + 15, text: d === undefined ? tail(m) : `${tail(m)} (${tail(d)})`, delta: d });
  const me: Face = { name: summitName(s, p), trait: 'trade', level: 3 }, tint = (l: Land): string => `rgb(${l.color.map((q) => Math.round(q * 0.62)).join()})`, tints = [tint(host), tint(gu)] as const;
  let mood = s.summit!.mood; const spice = `${s.day}|${c}`, vary = (key: string, n = 3): string => t(inTurn(key, n, spice)); // jede Antwort hat mehrere Sätze
  if (fresh) {
    const away = !!s.summit!.away, come = turnAt('ent_', ENTRANCES, spice), field: Shot = come ? { k: 'entrance', id: `e${come}` as EntranceId, tint: tints[away ? 0 : 1], guest: away ? me : f, host: away ? f : me, lands: away ? [host, gu] : [gu, host] } : away ? { k: 'arrival', host: gu, guest: host } : { k: 'arrival', host, guest: gu }, place = t(come ? 'ent_place' : 'fs_place', { city: capital(o, away ? c : p), date: o.date() });
    yield { shot: field, chap: place, text: t(come ? `ent_${away ? 'me' : 'you'}${come}` : inTurn(away ? 'hlo_land' : 'fs_land', 3, spice), { c: o.name(c), city: capital(o, c), who: f.name }), sound: come ? 'cheer' : 'jet', ms: 6000 };
    const way = turnAt('fs_walk', WALKS, spice), walk = t('fs_walk' + (way || ''));
    yield { shot: way ? { k: 'carpet', id: `w${way}` as CarpetId, host: away ? gu : host, guest: away ? host : gu } : field, chap: place, text: walk, sound: 'flash', ms: Math.max(5400, long(walk)) };
    if (gripOpen(s)) { // Der Händedruck vor den Kameras
      const clock = { v: 0 }, way = turnAt('grp_way', 2, spice), g = way ? '_' + way : '', hand = (what: EveningShot['what'], hit?: number): Shot => ({ k: 'evening', what, own: me, guest: f, tints, style, way, clock, hit }); let v = -2;
      yield { shot: hand('grip'), chap: place, tap: true, grip: true, text: t('grp_ask' + g, { who: f.name }), hint: { face: castHtml('emil'), text: t('grp_tip_' + style + g) }, picks: [{ icon: 'Hand', label: t('grp_now' + g), sub: t('grp_now_s', { n: GRIP_GAIN[2] }), go: () => { v = clock.v; o.run({ t: 'summit', act: 'grip', v }); } }, { icon: 'X', cls: 'quiet', label: t('grp_no'), go: () => { v = -1; o.run({ t: 'summit', act: 'grip', v }); } }] };
      if (v === -2 || !s.summit) return;
      if (v >= 0) { const hit = gripHit(style, v); mood = s.summit.mood; yield { shot: hand('shake', hit), chap: place, grip: true, title: t('grp_t' + hit + g), text: t((hit ? 'grp_r' + hit : v > gripAim(style) ? 'grp_hard' : 'grp_soft') + g, { who: f.name }), meter: meter(mood, GRIP_GAIN[hit]), sound: hit > 1 ? 'cheer' : hit ? 'flash' : 'loss' }; }
    }
    if (helloOpen(s)) { // Staatsbesuch: Der Gastgeber hat sich etwas ausgedacht
      const id = s.summit!.hello!, yard = (good?: boolean): Shot => ({ k: 'evening', what: 'hello', hello: id, own: me, guest: f, tints, good }), where = t('hlo_place', { city: capital(o, c) }); let act = '';
      yield { shot: yard(), chap: where, title: t(`hlo_${id}_t`), text: t(`hlo_${id}_1`, { who: f.name }), sound: 'cheer' };
      if (helloOpen(s)) {
        yield { chap: where, text: t(`hlo_${id}_1`, { who: f.name }), hint: { face: castHtml('emil'), text: t('hlo_tip') }, ...pinWall(SLIP_ACTS.map((x) => `hello:${id}_${x}`), SLIP_ACTS.map((x): Pick => ({ icon: SLIP_ICON[x], label: t(`hlo_${id}_${x}`), go: () => { act = x; o.run({ t: 'summit', act: 'hello', id: x }); } })), land(s, s.player), land(s, c)) };
        if (!act || !s.summit) return;
        const got = s.summit.last ?? 0; mood = s.summit.mood;
        yield { shot: yard(got > 3), chap: where, text: t(inTurn(`hlo_${act}_${got > 3 ? 'good' : 'bad'}`, 2, spice), { who: f.name }), meter: meter(mood, got), sound: got > 3 ? 'triumph' : 'loss' };
      }
    }
    yield { shot: table(mood), chap, who, talk: true, text: vary((s.summit?.away ? 'hlo_hi_' : 'fs_hi_') + style), hint: { face: castHtml('emil'), text: vary('fs_tip_' + style, 2) } };
  }
  const close = function* (asked: string, ok: boolean): Script {
    if (ok) {
      const way = turnAt('fs_sign', ACCORDS, spice), end = `${t('fs_ok_' + asked)}${way ? ` ${t('fs_sign' + way)}` : ''}`; // Immer eine andere Art zu unterschreiben
      yield { shot: way ? { k: 'accord', id: `a${way}` as AccordId, own: me, guest: f, lands: [host, gu], tints } : { k: 'deal', host, guest: gu }, title: t('fs_t_ok'), text: end, sound: 'flash', ms: way ? Math.max(5600, long(end)) : undefined };
      const then = inTurn('fs_after_' + asked, 2, spice); yield { shot: { k: 'parting', id: then.slice(9) as PartingId, own: host, guest: gu }, chap, text: t(then), sound: 'cheer' };
    } else { const n = Number(inTurn1('fs_fail', FAILS, `${s.day}|${c}`).slice(7)); yield { shot: { k: 'parting', id: `no${n}` as PartingId, own: host, guest: gu }, title: t('fs_t_no'), text: t('fs_fail' + n), sound: 'loss' }; }
  };
  while (s.summit) {
    if (doorOpen(s)) { // Der Gast geht schon, da hält ihn an der Tür etwas auf: eine Geste, und aus dem Nein kann noch ein Ja werden
      const id = doorId(s), want = s.summit.door!, at = (good?: boolean): Shot => ({ k: 'evening', what: 'door', door: id, own: me, guest: f, tints, good }), where = t('dor_place', { city: capital(o, s.summit.away ? c : p) }), what = t(`dor_${id}_1`, { who: f.name }); let act = '';
      yield { shot: at(), chap: where, title: t(`dor_${id}_t`), text: what, sound: 'notify', ms: Math.max(5200, long(what)) };
      if (!doorOpen(s)) return;
      yield { shot: at(), chap: where, grip: true, text: t('dor_ask', { who: f.name }), hint: { face: castHtml('emil'), text: t('dor_tip_' + style) }, picks: SLIP_ACTS.map((x): Pick => ({ icon: SLIP_ICON[x], label: t(`dor_${id}_${x}`), go: () => { act = x; outcome = ''; o.run({ t: 'summit', act: 'door', id: x }); } })) };
      if (!act) return;
      const ok = outcome === want, line = inTurn(ok ? 'dor_good' : 'dor_bad', 3, spice);
      yield { shot: at(ok), chap: where, grip: true, title: t(ok ? 'dor_yes' : 'dor_no'), text: t(line, { who: f.name }), sound: ok ? 'triumph' : 'loss', ms: 4200 };
      yield* close(want, ok); return;
    }
    // Die Panne des Treffens: Sie platzt mitten hinein, und es zählt, wie du reagierst
    if (slipOpen(s)) {
      const id = s.summit.slip!, oops = (v: number): Shot => ({ k: 'table', at: spot, host, guest: gu, face: f, mood: v, slip: id }), what = t(`sl_${id}_1`, { who: f.name }); let act = '';
      yield { shot: oops(-0.2), chap, title: t(`sl_${id}_t`), text: what, sound: 'alarm' };
      if (!slipOpen(s)) continue;
      yield { chap, text: what, hint: { face: castHtml('emil'), text: t('sl_tip') }, ...pinWall(SLIP_ACTS.map((x) => `slip:${id}_${x}`), SLIP_ACTS.map((x): Pick => ({ icon: SLIP_ICON[x], label: t(`sl_${id}_${x}`), go: () => { act = x; o.run({ t: 'summit', act: 'slip', id: x }); } })), land(s, s.player), land(s, c)) };
      if (!act || !s.summit) return;
      const got = s.summit.last ?? 0; mood = s.summit.mood;
      yield { shot: oops(got > 3 ? 0.8 : -0.5), chap, who: got > 3 && act === 'laugh' ? undefined : who, talk: act !== 'laugh', text: vary(`sl_${act}_${got > 3 ? 'good' : 'bad'}`, 2), meter: meter(mood, got), sound: got > 3 ? 'cheer' : 'loss' };
      continue;
    }
    if (tripOpen(s)) { // Der gemeinsame Abend: Der Gast verrät, wovon er träumt
      const { want, ids } = tripPlan(s), place = t('trp_place', { city: capital(o, s.summit!.away ? c : p) }), eve = (what: EveningShot['what'], more: Partial<EveningShot> = {}): Shot => ({ k: 'evening', what, own: me, guest: f, tints, ...more }); let to = '';
      yield { shot: eve('cards', { ids }), chap: place, who, text: t('trp_' + want + '_c'), hint: { face: castHtml('mara'), text: t('trp_tip') }, picks: [...ids.map((id, i): Pick => ({ icon: TRIP_ICON[id], spot: tripSpot(i), label: t(`trp_${id}`), go: () => { to = id; o.run({ t: 'summit', act: 'trip', id }); } })), { icon: 'X', cls: 'quiet', label: t('trp_no'), go: () => { to = 'home'; o.run({ t: 'summit', act: 'trip', id: 'home' }); } }] };
      if (!to || !s.summit) return; if (to === 'home') continue;
      const got = s.summit.last ?? 0, good = got >= TRIP_GOOD; mood = s.summit.mood;
      yield { shot: eve('trip', { id: to as TripId, good }), chap: place, title: t(good ? 'trp_t_good' : 'trp_t_bad'), text: t(`trp_${to}_${good ? 'good' : 'bad'}`, { who: f.name }), meter: meter(mood, got), sound: good ? 'triumph' : 'select' };
      continue;
    }
    const m = s.summit, talk = m.said.length < SUMMIT_TALKS, third = summitThird(s, c), d = third >= 0 ? o.name(third) : '';
    let said: SummitTone | '' = '', asked = '', left = false;
    const tones: Pick[] = !talk ? [] : summitTones(s).map((x) => {
      const no = toneBlock(s, x), v = o.fmt(toneCost(s, x));
      return { icon: TONE_ICON[x], label: t('su_t_' + x), sub: no === 'gold' ? t('su_no_gold', { v }) : no ? t('su_nobody') : t('sud_' + x, { v, n: x === 'firm' ? FIRM_THREAT : x === 'yield' ? YIELD_STAB : SECRET_REL, c: d }), off: !!no, go: () => { said = x; o.run({ t: 'summit', act: 'say', id: x }); } };
    });
    const asks: Pick[] = ASKS.filter((a) => askOk(s, a)).map((a) => ({ icon: ASK_ICON[a], cls: 'ask', label: t('su_a_' + a), sub: `${t('sua_' + a, { n: a === 'friend' ? FRIEND_REL : PEACE_YEARS, v: o.fmt(askFund(s)) })} · ${t('su_odds', { v: Math.round(askChance(s, a) * 100) })}`, go: () => { asked = a; outcome = ''; o.run({ t: 'summit', act: 'ask', id: a }); } }));
    // Solange geredet wird, hängt der Ton als Bild an der Wand, danach die Bitten
    const pics = talk ? summitTones(s).map((x) => 'talk:' + x) : ASKS.filter((a) => askOk(s, a)).map((a) => 'ask:' + a), acts: Pick[] = [...tones, ...asks, { icon: 'X', cls: 'quiet', label: t('su_leave'), go: () => { left = true; o.run({ t: 'summit', act: 'leave' }); } }];
    const seen = (id: string): Shot => ({ k: 'question', what: 'one', id, own: host, foe: gu });
    yield { chap: talk ? `${chap} · ${t('su_round', { n: m.said.length + 1, m: SUMMIT_TALKS })}` : chap, who, talk: true, text: talk ? t(inTurn('su_w_' + summitWish(s), 6, `${spice}|${m.said.length}`)) : t('su_done'), meter: meter(m.mood), ...(pics.length ? pinWall(acts.map((_, i) => pics[i] ?? null), acts, host, gu) : { shot: table(m.mood), picks: acts }) };
    if (said) {
      const last = s.summit?.last ?? 0;
      const nth = turnAt('fs_say_' + said, TALK_SAYS - 1, `${spice}|${m.said.length}`), words = t(`fs_say_${said}${nth || ''}`, { d }); // ab TALK_OWN gehört zum Satz ein eigenes Bild
      yield { shot: seen(`talk:${said}${nth >= TALK_OWN ? nth : ''}`), chap, who: you(o), text: words, ms: Math.max(3600, long(words)) };
      mood = s.summit?.mood ?? mood;
      yield { shot: table(mood), chap, who, talk: true, text: t(inTurn(`fs_re_${said}_${last >= 15 ? 'good' : last > 0 ? 'ok' : 'bad'}`, TALK_SAYS, `${spice}|${m.said.length}`)), meter: meter(mood, last), sound: last >= 15 ? 'peace' : last > 0 ? undefined : 'loss' };
    } else if (asked) {
      // Das Ergebnis steht in den Beziehungen; der Ausgang kommt als Ereignis und wird hier gemerkt
      const ok = outcome === asked;
      const nth = turnAt('fs_ask_' + asked, 2, spice); yield { shot: seen(`ask:${asked}${nth > 1 ? nth : ''}`), chap, who: you(o), text: t(`fs_ask_${asked}${nth || ''}`), ms: 3200 }; // Satz 2 hat ein eigenes Bild
      const lull = turnAt('fs_wait', WAITS, spice), hush = t('fs_wait' + (lull || ''), { who: f.name });
      yield { shot: lull ? { k: 'carpet', id: `q${lull}` as CarpetId, host, guest: gu } : table(mood), chap, text: hush, ms: Math.max(3000, long(hush)) };
      yield { shot: table(ok ? 60 : -40), chap, who, talk: true, text: vary(ok ? 'fs_yes' : 'fs_no'), ms: 2800 };
      if (doorOpen(s)) continue;
      yield* close(asked, ok); return;
    } else if (left) { const n = Number(inTurn1('fs_bye', PARTINGS, `${s.day}|${c}`).slice(6)); yield { shot: { k: 'parting', id: `bye${n}` as PartingId, own: host, guest: gu }, text: t('fs_bye' + n), ms: 5200 }; return; }
    else return;
  }
})(), true);
let outcome = '';
/** Vor dem Drehbuch gemeldet: wie Gipfel, Machtprobe oder Rede ausgegangen ist. */
export function noteOutcome(e: GameEvent): void { if (e.type === 'summit' || e.type === 'showdown' || e.type === 'speech' || e.type === 'clash' || e.type === 'captive') outcome = e.how; }

// ---------- Machtprobe am roten Telefon ----------
let rang = 0; // wo dich der letzte Anruf erwischt hat: Dort wird auch verhandelt
export const phoneFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  if (!o.s().showdown) return;
  const s = o.s(), p = s.player, d0 = s.showdown!, c = d0.foe, foe = land(s, c), f = face(s, c), who = guest(o, c), hour = `${s.day}|${c}`, at = fresh ? (rang = turnAt('ft_ring', RINGS, hour)) : rang, chap = t(at ? 'ft_place' + at : 'ft_place', { date: o.date() }), inc = s.stats[p].income, third = d0.third >= 0 ? o.name(d0.third) : '';
  const room = (heat: number, tell?: TellId | null): Shot => ({ k: 'phone', at, foe, face: f, heat, tell: tell ?? undefined });
  const line = (id: 'r' | 'w' | 'l' | 'd', n: number): Shot => ({ k: 'redline', id: `${id}${n}` as RedlineId, own: land(s, p), other: foe }), spice = `${s.day}|${c}`; // redline.ts
  if (fresh) { const n = at, say = t('ft_ring' + (n || '')); yield { shot: n ? line('r', n) : room(0), chap, text: say, sound: 'ring', ms: n ? Math.max(3400, long(say)) : 2600 }; yield { shot: room(0), chap, who, talk: true, text: t(inTurn('ft_' + d0.stake, 3, spice), { d: third }) }; }
  while (s.showdown) {
    if (stareOpen(s)) { // Wer zuerst blinzelt: Zwinkern und Zusammenkneifen zählen nicht, erst wenn beide Augen zufallen
      const way = turnAt('stz_way', BLINK_WAYS, spice), clock = { v: 0 }, gaze = (hit?: number): Shot => ({ ...room(1), blink: { clock, way, hit } }) as Shot; let v = -2;
      yield { shot: gaze(), chap: t('stz_t'), tap: true, grip: true, text: t(inTurn('stz_ask', 3, spice), { who: f.name }), hint: { face: castHtml('mara'), text: t(inTurn('stz_tip', 2, spice)) }, picks: [{ icon: 'Eye', label: t('stz_now'), sub: t('stz_now_s', { n: -STARE_NERVE[2] }), go: () => { v = clock.v; o.run({ t: 'showdown', act: 'stare', v }); } }, { icon: 'X', cls: 'quiet', label: t('stz_no'), go: () => { v = -1; o.run({ t: 'showdown', act: 'stare', v }); } }] };
      if (v === -2 || !s.showdown) return;
      if (v >= 0) { const hit = stareHit(v); yield { shot: gaze(hit), chap, grip: true, title: t('stz_t' + hit), text: t(inTurn('stz_r' + hit, 2, spice), { who: f.name }), hint: { face: '', text: t('stz_e' + hit, { n: Math.abs(STARE_NERVE[hit]) }) }, sound: hit > 1 ? 'triumph' : hit ? 'cheer' : 'boo', ms: 4200 }; }
    }
    const d = s.showdown, round = d.round, last = round === SD_ROUNDS - 1, [lo, hi] = sdSeen(s, d).map((x) => Math.round(x * 100)), tell = sdTell(s, d); let act: ShowdownAct | '' = '';
    const pick = (a: ShowdownAct, icon: string, label: string, sub: string, cls = ''): Pick => { const b = sdBlock(s, a); return { icon, label, cls, off: !!b, sub: b === 'gold' ? t('bb_gold') : b === 'early' ? t('sdEarly') : sub, go: () => { act = a; outcome = ''; o.run({ t: 'showdown', act: a }); } }; };
    const odds = lo === hi ? t('sdOdds', { v: lo }) : t('sdGuess', { lo, hi });
    yield {
      shot: room(round, tell), chap: `${chap} · ${t('sdRound', { n: round + 1, max: SD_ROUNDS })}`, who, text: `${t('sd_' + d.stake, { c: o.name(c), d: third })}. ${t('sdt_' + d.stake, { gold: o.fmt(SD_GOLD * inc), d: third })}`,
      hint: { face: castHtml('mara'), text: t('ft_mara', { x: d.scouted ? `${odds}. ${t(sdFights(s, d) ? 'sdFight' : 'sdBluff', { c: o.name(c) })}` : `${odds}.${tell ? ` ${t(tellCalm(tell) ? 'tl_calm' : 'tl_shaky')}` : ''}` }) },
      picks: [
        pick('raise', 'Swords', t(last ? 'sdLast' : 'sdRaise', { v: o.fmt(SD_COST[round] * inc) }), t(last ? 'sdLastSub' : 'sdRaiseSub'), 'war'),
        pick('deal', 'Handshake', t('sdDeal'), t(d.stake === 'market' ? 'sdDealGold' : 'sdDealSub', { v: o.fmt(0.3 * SD_GOLD * inc) })),
        ...(d.scouted ? [] : [pick('scout', 'Eye', t('sdScout', { v: o.fmt(SD_SCOUT * inc) }), t('sdScoutSub'))]),
        pick('yield', 'Flag', t('sdYield'), t('sdYieldSub', { stab: 4 + 2 * round }), 'quiet'),
      ],
    };
    if (!act) return;
    yield { shot: { k: 'question', what: 'one', id: 'dare:' + (act === 'raise' && last ? 'last' : act), own: land(s, p), foe }, chap, who: you(o), text: t(act === 'raise' && last ? 'ft_say_last' : act === 'yield' ? inTurn('ft_say_yield', 3, spice) : oneOf('ft_say_' + act, act === 'scout' ? 3 : 5, s.day + round)), ms: 3200 };
    if (outcome === 'won') { yield { shot: room(round), chap, who, talk: true, text: t(inTurn('ft_won', 3, spice)), ms: 3200 }; const n = turnAt('ft_won_s', CHEERS, spice); yield { shot: n ? line('w', n) : rally(s, p, 96), title: t('ft_won_t'), text: t('ft_won_s' + (n || '')), sound: 'cheer' }; return; }
    if (outcome === 'lost') { const n = turnAt('ft_lost_s', SULKS, spice); yield { shot: n ? line('l', n) : { k: 'leave', guest: foe }, title: t('ft_lost_t'), text: t('ft_lost_s' + (n || '')), sound: 'loss' }; return; }
    if (outcome === 'deal') { yield { shot: room(0), chap, who, talk: true, text: t(inTurn('ft_deal', 3, spice)), ms: 3200 }; const n = turnAt('ft_deal_s', SPLITS, spice); yield { shot: n ? line('d', n) : { k: 'deal', host: land(s, p), guest: foe }, title: t('ft_deal_t'), text: t('ft_deal_s' + (n || '')), sound: 'flash' }; return; }
    if (outcome === 'war') { yield { shot: room(3), chap, who, talk: true, title: t('ft_war_t'), text: t(inTurn('ft_war', 3, spice)), sound: 'alarm', ms: 4200 }; return; }
    if (outcome === 'noDeal') yield { shot: room(round), chap, who, talk: true, text: t(oneOf('ft_re_no', 5, s.day + round)) };
    else if (act === 'raise') yield { shot: room(round + 1), chap, who, talk: true, text: t(inTurn('ft_re_' + Math.min(2, round + 1), 3, spice)), sound: 'alarm' };
    const next = act === 'raise' && s.showdown ? sdTell(s, s.showdown) : null;
    if (next) yield { shot: room(round + 1, next), chap, title: t('tl_title'), text: t('tl_' + next, { who: f.name }), ms: 5600 };
  }
})(), true);

// ---------- Rede an die Nation ----------
/** Reden gibt es viele: Die Anfänge wechseln sich ab, Karte und Szene zeigen denselben */
export const speechIntro = (q: { why: string; until: number }): string => (q.why === 'first' ? 'sp_i_first' : inTurn('sp_i_' + q.why, q.why === 'war' ? 4 : 3, q.until));
export const speechFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  if (!o.s().speech) return;
  const s = o.s(), p = s.player, q = s.speech!, why = q.why, host = land(s, p), chap = t('sp_place', { city: capital(o, p), date: o.date() }), foe = q.foe >= 0 ? o.name(q.foe) : '';
  const site = turnAt('sp_site', SPEECH_SITES, `${q.until}|${why}`), square = (crowd: number): Shot => ({ k: 'podium', at: site, host, crowd, war: why !== 'holiday' && why !== 'first' }), meter = (v: number, d?: number) => ({ label: t('sp_crowd'), v, text: d === undefined ? String(v) : `${v} (${tail(d)})`, delta: d });
  const pic = (what: 'one' | 'cards', ids: string[]): Shot => ({ k: 'question', what, id: 'speech:' + ids[0], ids: ids.map((x) => 'speech:' + x), own: host }); // was jede Antwort auf dem Platz bewirkt
  const spot = (key: string, crowd: number): Shot => { const id = podiumOf(key); return id ? { k: 'plaza', id, own: host } : square(crowd); }; // mitten auf dem Platz oder am Pult
  if (fresh) { const key = speechIntro(q); yield { shot: spot(key, q.crowd), chap, title: t('sp_t_' + why), text: t(key, { c: foe }) }; }
  while (s.speech) {
    if (heckleOpen(s)) {
      const v = s.speech.crowd, id = s.speech.heckle!, oops: Shot = { ...square(v), heckle: id } as Shot; let act: SlipAct | '' = '';
      yield { shot: oops, chap, title: t(`hk_${id}_t`), text: t(`hk_${id}_1`), ms: 5200, sound: id === 'liar' || id === 'tomato' ? 'boo' : undefined };
      if (!heckleOpen(s)) continue;
      yield { shot: pic('cards', SLIP_ACTS.map((x) => `${id}_${x}`)), chap, grip: true, hold: true, text: t(`hk_${id}_1`), meter: meter(v), picks: SLIP_ACTS.map((x, i): Pick => ({ spot: wallSpot(i, SLIP_ACTS.length), icon: SLIP_ICON[x], label: t(`hk_${id}_${x}`), go: () => { act = x; o.run({ t: 'speech', act: 'calm', id: x }); } })) };
      if (!act || !s.speech) return;
      const d = HECKLES[id][act];
      yield { shot: pic('one', [`${id}_${act}`]), chap, text: t(d >= HECKLE_BEST ? `hk_${id}_good` : inTurn(d > 0 ? 'hk_ok' : 'hk_bad', d > 0 ? 4 : 3, `${s.day}|${id}`)), meter: meter(s.speech.crowd, s.speech.crowd - v), sound: d > 0 ? 'cheer' : 'boo', ms: 4200 };
      continue;
    }
    if (pauseOpen(s)) { // Der Beifall schwillt an: Wer im lautesten Augenblick die Hände hebt, hat den Platz in der Tasche
      const way = turnAt('spp_way', CLAP_WAYS, `${q.until}|${why}`), clock = { v: 0 }, was = s.speech.crowd; let v = -2;
      yield { shot: { ...square(was), clap: { clock, way } } as Shot, chap, tap: true, grip: true, text: t(inTurn('spp_ask', 3, q.until)), hint: { face: castHtml('emil'), text: t(inTurn('spp_tip', 2, q.until)) }, picks: [{ icon: 'Hand', label: t('spp_now'), sub: t('spp_now_s', { n: CLAP_GAIN[2] }), go: () => { v = clock.v; o.run({ t: 'speech', act: 'pause', v }); } }, { icon: 'X', cls: 'quiet', label: t('spp_no'), go: () => { v = -1; o.run({ t: 'speech', act: 'pause', v }); } }] };
      if (v === -2 || !s.speech) return;
      if (v >= 0) { const hit = clapHit(v), now = s.speech.crowd, line = inTurn('spp_r' + hit, 2, q.until); yield { shot: { ...square(hit > 1 ? 100 : hit ? 60 : 12), clap: { clock, way, hit } } as Shot, chap, grip: true, title: t('spp_t' + hit), text: t(line), meter: meter(now, now - was), sound: hit > 1 ? 'triumph' : hit ? 'cheer' : 'boo', ms: 3600 }; }
      continue;
    }
    const m = s.speech, was = m.crowd, tones = speechTones(s), all = tones.length + (m.said.length ? 0 : 1), turn = Math.floor(s.day / 3) + m.said.length; let said: SpeechTone | '' = '';
    yield {
      shot: pic('cards', m.said.length ? tones : [...tones, 'quiet']), grip: true, hold: true, chap: `${chap} · ${t('sp_part', { n: m.said.length + 1, m: SPEECH_PARTS })}`, text: t(oneOf('sp_w_' + speechWish(s), 5, turn)), meter: meter(m.crowd),
      picks: [...tones.map((x, i): Pick => ({ spot: wallSpot(i, all), icon: SP_ICON[x], label: t('sp_' + x), off: !!speechBlock(s, x), sub: toneText(o, x), go: () => { said = x; outcome = ''; o.run({ t: 'speech', act: 'say', id: x }); } })),
        ...(m.said.length ? [] : [{ spot: wallSpot(all - 1, all), icon: 'X', cls: 'quiet', label: t('sp_no'), sub: t('sp_no_s'), go: () => o.run({ t: 'speech', act: 'skip' }) }])],
    };
    if (!said) return;
    const now = m.crowd, d = now - was;
    yield { shot: pic('one', [said]), chap, who: you(o), text: t(inTurn('sp_q_' + said, 8, s.day * 8 + m.said.length)), ms: 2800 };
    const heard = inTurn(d >= 10 || now >= 100 && d <= 0 ? 'sp_r_good' : d > 0 ? 'sp_r_ok' : 'sp_r_bad', 7, s.day * 8 + m.said.length);
    yield { shot: spot(heard, now), chap, text: t(heard), meter: meter(now, d), sound: d > 0 || now >= 100 ? 'cheer' : 'boo', ms: 3000 };
    if (outcome === 'great' || outcome === 'good' || outcome === 'flat') { // wie die Rede nachwirkt: jedes Mal ein anderes Bild
      const n = Number(inTurn1(`sp_x_${outcome}_`, ECHOES[outcome] + 1, s.day).slice(`sp_x_${outcome}_`.length)), v = { n: outcome === 'great' ? GREAT_STAB : outcome === 'good' ? GOOD_STAB : FLAT_STAB }, told = n > ECHOES[outcome];
      yield { shot: told ? square(outcome === 'great' ? 100 : now) : { k: 'echo', id: (ECHO_ID[outcome] + n) as Echo, own: host }, chap, title: t('sp_e_' + outcome), text: told ? t(`sp_e_${outcome}_s`, v) : `${t(`sp_x_${outcome}_${n}`)} ${t(outcome === 'flat' ? 'sp_x_down' : 'sp_x_up', v)}`, sound: outcome === 'flat' ? undefined : 'cheer' };
    }
  }
})(), true);
export function toneText(o: { s: () => GameState; fmt: (v: number) => string }, x: SpeechTone): string {
  const s = o.s();
  if (speechBlock(s, x)) return t('sp_gold', { v: o.fmt(unityCost(s)) });
  return t(`sp_${x}_s`, x === 'fire' ? { n: o.fmt(fireMen(s)), v: FIRE_THREAT } : x === 'truth' ? { v: TRUTH_STAB } : x === 'hope' ? { v: HOPE_STAB } : { n: UNITY_MOOD, v: o.fmt(unityCost(s)) });
}

// ---------- Große Schlacht vom Feldherrnhügel ----------
/** Landschaft der Schlacht nach dem Ort auf der Karte; Zwischenfälle mit eigenem Boden (Mais, Schnee, Schlamm) bleiben auf dem alten Feld */
const EARTHY = new Set(['corn', 'snow', 'mud', 'bees', 'cows', 'hare', 'bridge', 'fog']);
const siteOf = (s: GameState, cell: number): number => { const x = cell % s.W, y = Math.floor(cell / s.W), sea = [[2, 0], [-2, 0], [0, 2], [0, -2]].some(([a, b]) => y + b >= 0 && y + b < s.H && s.terrain[(y + b) * s.W + ((x + a + s.W) % s.W)] === 0); return warland(cellLat(y, s.H), (360 * (x + 0.5)) / s.W - 180, sea); };
const CLASH_PICS = ['clash:lead', 'clash:reserve', 'clash:flank', 'clash:pull', 'clash:go'];
export const battleFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(); if (!clashOpen(s)) return;
  const p = s.player, { cell, foe, field: twist } = s.clash!, x = clashSides(s, cell, foe), own = land(s, p), en = land(s, foe), share = x.own / Math.max(1, x.own + x.their), chap = t('fb_place', { city: battlePlace({ s, lang: lang() }, cell), date: o.date() });
  const site = twist && EARTHY.has(twist) ? 0 : siteOf(s, cell), field = (act?: Extract<Shot, { k: 'battle' }>['act']): Shot => ({ k: 'battle', at: site, own, foe: en, share, act, field: twist }), otto = castHtml('otto');
  yield { shot: field(), chap, title: fresh ? t('fb_title') : undefined, text: t(inTurn('fb_open', 4, s.day), { c: o.name(foe) }), sound: fresh ? 'battle' : undefined, meter: { label: t('fb_force'), v: Math.round(share * 100), text: `${o.fmt(x.own)} : ${o.fmt(x.their)}` } };
  if (fresh && twist) yield { shot: field(), chap, title: t(`bf_${twist}_t`), text: t(`bf_${twist}_1`) };
  if (!clashOpen(s)) return;
  const men = reserveMen(s), cost = reserveCost(s), odds = Math.round(flankChance(s) * 100); let act: ClashAct | '' = '';
  const pick = (a: ClashAct, icon: string, sub = '', off = false, cls = ''): Pick => ({ icon, cls, off, label: t('cl_' + a), sub, go: () => { act = a; outcome = ''; o.run({ t: 'clash', act: a }); } });
  yield {
    chap, text: t(inTurn('fb_ask', 3, s.day)), hint: { face: otto, text: twist ? t(`bf_${twist}_s`) : t(share > 0.55 ? 'fb_tip_more' : share < 0.45 ? 'fb_tip_less' : 'fb_tip_even') },
    ...pinWall(CLASH_PICS, [
      { icon: 'Flag', label: t('ld_lead'), sub: t('ld_lead_s'), go: () => { o.run({ t: 'lead', act: 'start' }); } },
      pick('reserve', 'Users', men < 1000 ? t('cl_noMen') : s.countries[p].treasury < cost ? t('bb_gold') : t('cld_reserve', { n: o.fmt(men), m: Math.round(reserveMorale(s) * 100), v: o.fmt(cost) }), men < 1000 || s.countries[p].treasury < cost),
      { ...pick('flank', 'Swords', t('cld_flank', { v: odds }), false, 'war'), go: () => { act = 'flank'; } }, pick('pull', 'ArrowLeft', t('cld_pull')), pick('go', 'Shield', t('fb_go_s'), false, 'quiet'),
    ], own, en),
  };
  if (!act) return; let trail = -1; // der gewählte Schleichweg
  if ((act as ClashAct) === 'flank') { // Drei Schleichwege, zwei Blicke durchs Fernglas: Wo liegt niemand auf der Lauer?
    if (trailOpen(s)) {
      const free = trailFree(s), seed = Math.floor(trailSeed(s) / TRAILS), look = (q: ScoutState): Shot => ({ ...field(), scout: q }) as Shot, where = t('swg_place'), seen: number[] = [], first = t(inTurn('swg_in', 2, s.day)); let to = -2;
      while (seen.length < 2 && to === -2) {
        let at = -1;
        yield { shot: look({ what: 'map', seen }), chap: where, grip: true, text: seen.length ? t('swg_more') : first, hint: { face: otto, text: t(seen.length ? 'swg_tip1' : 'swg_tip') }, picks: [...[0, 1, 2].filter((i) => !seen.includes(i)).map((i): Pick => ({ spot: trailSpot(i), icon: 'Eye', label: t('swg_look' + i), go: () => { at = i; } })), { icon: 'X', cls: 'quiet', label: t(seen.length ? 'swg_done' : 'swg_no'), go: () => { to = seen.length ? -3 : -1; } }] };
        if (at < 0) { if (to === -2) return; break; }
        seen.push(at); const clue = clueOf(free, at, seed); let ok = false;
        yield { shot: look({ what: 'look', at, clue }), chap: where, grip: true, text: t('swg_see' + at), hint: { face: otto, text: t('swg_h_' + clue) }, picks: [{ icon: 'ArrowRight', label: t('swg_ok'), go: () => { ok = true; } }] };
        if (!ok) return;
      }
      if (to !== -1) {
        let n = -1; yield { shot: look({ what: 'map', seen }), chap: where, grip: true, text: t('swg_ask'), hint: { face: otto, text: t('swg_tip2') }, picks: [0, 1, 2].map((i): Pick => ({ spot: trailSpot(i), icon: 'Swords', cls: 'war', label: t('swg_go' + i), go: () => { n = i; } })) };
        if (n < 0) return; to = n;
      }
      if (clashOpen(s)) { trail = to; o.run({ t: 'clash', act: 'path', n: to }); if (to >= 0) { const good = to === free; yield { shot: look({ what: 'go', at: to, good }), chap: where, grip: true, title: t(good ? 'swg_good_t' : 'swg_bad_t'), text: t(inTurn(good ? 'swg_good' : 'swg_bad', 2, s.day)), hint: { face: '', text: t(good ? 'swg_good_s' : 'swg_bad_s', { n: Math.round(100 * (good ? TRAIL_GOOD : TRAIL_BAD)) }) }, sound: good ? 'triumph' : 'alarm', ms: 4600 }; } }
    }
    outcome = ''; if (clashOpen(s)) o.run({ t: 'clash', act: 'flank' });
  }
  // Der Befehl kam zu spät: Die Schlacht war schon vorbei, während die Szene lief
  if (act !== 'go' && !outcome) { yield { shot: field(), chap, text: t('fb_gone') }; return; }
  const how = (act === 'go' ? 'go' : outcome) as 'reserve' | 'flankWin' | 'flankLose' | 'pull' | 'go';
  if (act !== 'flank' || trail < 0) yield { shot: field(how), chap, who: you(o), text: t(inTurn('fb_say_' + act, 3, s.day)), ms: 3000, sound: how === 'pull' ? undefined : 'battle' };
  const n = turnAt('fb_x_' + how, AFIELDS, `${s.day}|${cell}`), end = n ? t(`fb_x_${how}${n}`) : t(inTurn('fb_end_' + how, 3, s.day)); // Totale oder eine Szene mittendrin (afield.ts)
  yield { shot: n ? { k: 'afield', how, n, own, other: en } : field(how), chap, title: how === 'go' ? undefined : t(`fb_t_${how}`), text: end, sound: how === 'flankWin' ? 'cheer' : how === 'flankLose' ? 'loss' : 'war' };
})(), true);

/** Bilderwand: je Antwort ein Bild an der Wand, angeklickt wird Bild oder Knopf. Knöpfe ohne Bild (`null`) bleiben Knöpfe. */
function pinWall(ids: (string | null)[], picks: Pick[], own: Land, foe?: Land): Omit<Beat, 'text'> {
  const have = ids.filter((x): x is string => !!x);
  return { shot: { k: 'question', what: 'cards', id: have[0], ids: have, own, foe }, grip: true, hold: true, picks: picks.map((q, i) => (ids[i] ? { ...q, spot: wallSpot(have.indexOf(ids[i]!), have.length) } : q)) };
}

/** Bilderwand aus fertigen Kulissen: je Antwort eine Szene, die es im Film ohnehin gibt */
const sceneWall = (of: Shot[], picks: Pick[]): Omit<Beat, 'text'> => ({ shot: { k: 'wall', of }, grip: true, hold: true, picks: picks.map((q, i) => ({ ...q, spot: sceneSpot(i, of.length) })) });

// ---------- Verschwörung im Keller ----------
let den = 0; // Treffpunkt der Verschwörer, passt zur Spur, durch die sie aufgeflogen sind (hideouts.ts)
export const plotFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(); if (!plotCard(s)) return;
  const kind = s.plot!.kind && s.plot!.kind !== 'war' ? '_' + s.plot!.kind : ''; // Handelssperre oder bezahlte Aufstände statt Krieg
  const p = s.player, own = land(s, p), at = fresh ? (den = turnAt('fv_open', TIPOFFS, `${s.plot!.day}|${p}`)) : den, chap = t('fv_place' + (at || ''), { date: o.date() }), mara = castHtml('mara'), tag = `${s.plot!.day}|${p}`;
  const room = (gone?: number): Shot => ({ k: 'plot', at, own, foes: (s.plot?.members ?? []).slice(0, 6).map((m) => land(s, m)), gone: gone === undefined ? undefined : land(s, gone) });
  if (fresh) {
    const clue = at, found = t('fv_open' + (clue || '')); // Jede Runde fliegt durch eine andere Spur auf (tipoff.ts)
    yield { shot: clue ? { k: 'tipoff', id: `t${clue}` as TipoffId } : room(), chap: clue ? t('fv_clue', { date: o.date() }) : chap, text: found, sound: 'alarm', ms: Math.max(4600, long(found)) };
    const head = plotHead(s); yield { shot: room(), chap, who: guest(o, head), text: t(inTurn('fv_say' + kind, 3, tag), { c: o.name(p) }) };
  }
  let ear = false;
  while (plotCard(s)) {
    const x = s.plot!, head = plotHead(s), army = x.members.reduce((n, m) => n + s.stats[m].armyStrength, 0); let act: PlotAct | '' = '';
    const pick = (a: PlotAct, icon: string, sub: string, cls = ''): Pick => { const b = plotBlock(s, a); return { icon, cls, off: !!b, label: t(a === 'wait' ? 'plWait' : 'pl_' + a), sub: b === 'used' ? t('plUsed') : a === 'wait' ? sub : `${sub} · ${t('awCost', { v: o.fmt(plotCost(s, a)) })}`, go: () => { act = a; o.run({ t: 'plot', act: a }); } }; };
    const list: Pick[] = [pick('calm', 'Handshake', `−${PLOT_CALM_THREAT} ${t('awThreat')}, −${PLOT_CALM_STAB} ${t('awStab')}`), pick('buy', 'Coins', head >= 0 ? t('plBuySub', { c: o.name(head), n: Math.round(PLOT_BUY_TRUCE / 365) }) : ''), ...(kind ? [] : [pick('fort', 'Shield', t('fv_fort_s', { n: Math.round((PLOT_FORT_FX.def ?? 0) * 100) }))]), ...(canHear(s) ? [{ icon: 'Search', label: t('pz_go'), sub: t('pz_go_s'), go: () => { ear = true; } }] : []), pick('wait', 'Hourglass', t('fv_wait_s'), 'quiet')], ids = ['calm', 'buy', ...(kind ? [] : ['fort']), ...(canHear(s) ? ['hear'] : []), 'wait'].map((a) => 'plot:' + a);
    yield {
      ...pinWall(ids, list, own, head >= 0 ? land(s, head) : undefined), chap: `${chap} · ${t('plTitle' + kind, { n: x.day - s.day })}`, text: t('fv_ask', { n: Math.round(s.countries[p].threat), max: THREAT_COALITION }), hint: { face: mara, text: t('fv_tip', { a: o.fmt(army), b: o.fmt(s.stats[p].armyStrength) }) },
    };
    if (ear) { // Lauschen: Jeder am Tisch murmelt etwas, und einer Stimme fehlt die Überzeugung
      ear = false; let to = -1; const seats = hearSeats(s), odd = plotDoubter(s);
      yield { shot: room(), chap, text: t(inTurn('pz_in', 2, tag)), ms: 4600 };
      yield { shot: { ...room(), ear: true } as Shot, chap, grip: true, text: t('pz_ask'), hint: { face: mara, text: t('pz_tip', { d: HEAR_SOON }) }, picks: [...seats.map((m, i): Pick => ({ spot: plotSpot(i, Math.min(6, s.plot!.members.length)), icon: '', svg: flagHtml(s.countries[m], 'big'), label: o.name(m), sub: t('pz_' + plotLine(s, m)), go: () => { to = m; o.run({ t: 'plot', act: 'hear', c: m }); } })), { icon: 'ArrowLeft', cls: 'quiet', label: t('pz_back'), go: () => {} }] };
      if (to < 0) continue;
      if (to === odd) { yield { shot: room(to), chap, who: guest(o, to), talk: true, title: t('pz_yes_t'), text: t(inTurn('pz_yes', 2, tag)), sound: 'peace' }; if (!s.plot?.members.length) { yield { shot: room(), chap, title: t('fv_t_over'), text: t(inTurn('fv_over', 2, tag)) }; return; } }
      else yield { shot: room(), chap, who: guest(o, to), talk: true, title: t('pz_no_t'), text: t(inTurn('pz_no', 2, tag), { d: HEAR_SOON }), sound: 'alarm' };
      continue;
    }
    if (!act || act === 'wait') return;
    if (act === 'buy') { yield { shot: room(head), chap, text: t(inTurn('fv_do_buy', 2, tag), { c: o.name(head) }), ms: 4400 }; if (!s.plot?.members.length) { yield { shot: room(), chap, title: t('fv_t_over'), text: t(inTurn('fv_over', 2, tag)) }; return; } } else yield { shot: act === 'calm' ? rally(s, s.player, 30) : grand(s, 'bunker'), text: t(inTurn('fv_do_' + act, 2, tag)), ms: 4200 };
  }
})(), true);

// ---------- Stunde der Not ----------
/** Karte der Heimat mit Rand, verkleinert; Randlagen über See bleiben außen vor, wenn sie den Ausschnitt sprengen. */
export function homeMap(s: GameState): Home {
  const p = s.player, cx = s.countries[p].capital % s.W, xs: number[] = [], ys: number[] = [];
  for (const i of s.landCells) if (s.core[i] === p) { xs.push(((i % s.W) - cx + s.W * 1.5) % s.W); ys.push((i / s.W) | 0); }
  xs.sort((a, b) => a - b); ys.sort((a, b) => a - b);
  const q = (l: number[], v: number) => l[Math.min(l.length - 1, Math.floor(l.length * v))] ?? 0;
  let x0 = q(xs, 0.03) - 4, x1 = q(xs, 0.97) + 4, y0 = Math.max(0, q(ys, 0.03) - 4), y1 = Math.min(s.H - 1, q(ys, 0.97) + 4);
  const lat = Math.max(0.35, Math.cos((0.5 - (y0 + y1) / 2 / s.H) * Math.PI)), want = 1.5, r = ((x1 - x0) * lat) / Math.max(1, y1 - y0);
  if (r < want) { const add = ((y1 - y0) * want / lat - (x1 - x0)) / 2; x0 -= add; x1 += add; } else { const add = ((x1 - x0) * lat / want - (y1 - y0)) / 2; y0 = Math.max(0, y0 - add); y1 = Math.min(s.H - 1, y1 + add); }
  const step = Math.max(0.34, (x1 - x0) / 150), w = Math.max(2, Math.round((x1 - x0) / step)), h = Math.max(2, Math.round((y1 - y0) / step)), px = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const gx = (((Math.floor(x0 + x * step) + cx - s.W / 2) % s.W) + s.W) % s.W, i = Math.min(s.H - 1, Math.floor(y0 + y * step)) * s.W + Math.floor(gx), o = s.owner[i];
    px[y * w + x] = !s.countries[o] ? 0 : s.core[i] === p ? (o === p ? 2 : 3) : o === p ? 4 : 1;
  }
  return { w, h, ratio: ((x1 - x0) * lat) / Math.max(1, y1 - y0), px };
}
export const needFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(); if (!needOpen(s)) return;
  const p = s.player, foe = s.need!.foe, own = land(s, p), en = land(s, foe), at = turnAt('fn_place', HIDEAWAYS, `${s.need!.foe}|${s.relSeed ?? 0}`), chap = t('fn_place' + (at || ''), { date: o.date() }), room: Shot = { k: 'crisis', own, foe: en, map: homeMap(s), at }, v = { c: o.name(foe), n: Math.round(homeShare(s) * 100) };
  if (fresh) {
    yield { shot: room, chap, title: t('neTitle'), text: t(inTurn('fn_open_', 4, s.day).replace(/_$/, ''), v), ms: 5200, sound: 'alarm' };
    yield { shot: room, chap, text: t(inTurn('fn_open2', 2, s.day), v), hint: { face: castHtml('otto'), text: t(inTurn('fn_otto', 2, s.day)) } };
  }
  if (!needOpen(s)) return; // der Krieg kann während des Films enden
  let id: NeedId | '' = '';
  const ids = ['levy', 'world', 'gamble'], pic = (what: 'one' | 'cards', x: string): Shot => ({ k: 'question', what, id: 'need:' + x, ids: ids.map((y) => 'need:' + y), own, foe: en });
  const pick = (n: NeedId, icon: string, sub: string, cls = ''): Pick => ({ spot: wallSpot(ids.indexOf(n), 3), icon, cls, label: t('ne_' + n), sub, go: () => { id = n; o.run({ t: 'need', id: n }); } });
  yield {
    shot: pic('cards', 'levy'), chap, grip: true, hold: true, text: t(inTurn('fn_ask', 2, s.day)), meter: { label: t('fn_left'), v: v.n, text: `${v.n} %` },
    picks: [
      pick('levy', 'Shield', t('fn_levy_s', { v: o.fmt(needGold(s, 'levy')), m: o.fmt(s.stats[p].manpowerCap * LEVY_MEN), d: Math.round((NEED_FX.levy.fx.def ?? 0) * 100) })),
      pick('world', 'Megaphone', t('fn_world_s', { v: o.fmt(needGold(s, 'world')), c: v.c })),
      pick('gamble', 'Swords', t('fn_gamble_s', { d: Math.round((NEED_FX.gamble.fx.dmg ?? 0) * 100), n: NEED_FX.gamble.days }), 'war'),
    ],
  };
  if (!id) return;
  const way = id as NeedId, shot: Shot = way === 'levy' ? { k: 'podium', host: own, crowd: 100, war: true } : way === 'world' ? globe(s, p, foe) : { k: 'battle', own, foe: en, share: 0.4, act: 'reserve' };
  yield { shot: pic('one', way), chap, who: you(o), text: t(inTurn('fn_say_' + way, 2, s.day), { c: o.name(p) }), sound: way === 'levy' ? 'cheer' : way === 'world' ? 'flash' : 'war' };
  yield { shot, chap, title: t('fn_t_' + way), text: t(inTurn('fn_end_' + way, 2, s.day), v), sound: way === 'gamble' ? 'battle' : undefined };
})(), true);

// ---------- General in Gefangenschaft ----------
export const captiveFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), side = captiveOpen(s); if (!side) return;
  const p = s.player, x = s.captives![side]!, g = x.gen, own = land(s, p), foe = land(s, x.land), mine = side === 'own', chap = t(mine ? 'fc_place_own' : 'fc_place_foe', { c: o.name(x.land), date: o.date() });
  const n = { name: g.name, c: o.name(x.land), v: o.fmt(mine ? payCost(s) : sellGold(s)), p: mine ? Math.round(raidOdds(s) * 100) : 0, h: tail(HERO_STAB), f: tail(HERO_FAIL), cp: tail(QUIZ_CP), x: Math.round(QUIZ_XP * 100), qr: tail(QUIZ_REL), r: tail(FREE_REL), th: tail(FREE_THREAT), other: s.captives?.[mine ? 'foe' : 'own']?.gen.name ?? '' };
  const room = (open = false): Shot => ({ k: 'cell', own, foe, side, open, face: { name: g.name, trait: g.trait, level: generalLevel(g.xp) } }), who: Beat['who'] = { name: g.name, sub: o.name(mine ? p : x.land), flag: flagHtml(s.countries[mine ? p : x.land], 'big') };
  const tag = `${s.day}|${g.name}`, by = mine ? foe : own;
  if (fresh && !x.sneak) {
    const slip = turnAt('fc_open_' + side, NABBED, tag), say = t(`fc_open_${side}${slip || ''}`, n); // Jede Gefangennahme hat ihre eigene Geschichte (nabbed.ts)
    yield { shot: slip ? { k: 'nabbed', id: `n${slip}` as NabbedId, by: `rgb(${by.color.map((q) => Math.round(q * 0.7)).join()})`, land: by, face: { name: g.name, trait: g.trait, level: generalLevel(g.xp) } } : room(), chap: slip ? o.date() : chap, title: t('gf_' + side, n), text: say, ms: Math.max(5200, long(say)), sound: mine ? 'loss' : 'war' };
    yield { shot: room(), chap, who, talk: true, text: t(`fc_hi_${side}${1 + (hashName(g.name) % 3)}`, n) };
  }
  if (captiveOpen(s) !== side) return;
  let act: CaptiveAct | '' = '', miss = false; outcome = '';
  const icon: Record<string, string> = { pay: 'Coins', raid: 'Eye', hero: 'Medal', sell: 'Coins', quiz: 'Target', free: 'HeartHandshake', swap: 'ArrowLeftRight', wait: 'Eye' };
  const acts = [...(canSwap(s) ? ['swap' as const] : []), ...(mine ? OWN_ACTS : FOE_ACTS)];
  if (!x.sneak) yield {
    chap, text: t(inTurn('fc_ask_' + side, 2, tag), n), hint: { face: castHtml(mine ? 'mara' : 'otto'), text: t(inTurn('fc_tip_' + side, 2, tag)) },
    ...pinWall(acts.map((a) => 'cell:' + a), acts.map((a): Pick => { const no = captiveBlock(s, a); return { icon: icon[a], label: t('gf_' + a, n), sub: t(no === 'gold' ? 'pe_no_gold' : no === 'poor' ? 'gf_poor' : `gf_${a}_s`, n), off: !!no, cls: a === 'raid' ? 'war' : '', go: () => { act = a; outcome = ''; if (a !== 'quiz') o.run({ t: 'captive', act: a === 'raid' ? 'sneak' : a }); } }; }), own, foe),
  };
  if ((act as CaptiveAct | '') === 'quiz') { // Der General flunkert, und die Taschen verraten es
    if (captiveOpen(s) !== 'foe') return;
    const { id, ids } = fibOf(s), pockets = (hit?: FibId): Shot => ({ k: 'pockets', face: { name: g.name, trait: g.trait, level: generalLevel(g.xp) }, ids, hit, ok: hit && hit === id }); let item: FibId | '' = '';
    yield { shot: pockets(), chap, who, talk: true, grip: true, hold: true, text: t('fib_' + id), hint: { face: castHtml('otto'), text: t(inTurn('fib_tip', 2, tag)) }, picks: ids.map((q, i): Pick => ({ icon: '', bare: true, spot: pocketSpot(i), label: t(`fib_${q}_n`), go: () => { item = q; o.run({ t: 'captive', act: 'quiz', item: q }); } })) };
    if (!item) return;
    yield { shot: pockets(item), chap, title: t(item === id ? 'fib_yes' : 'fib_no'), text: t(item === id ? `fib_${id}_ok` : inTurn('fib_bad', 3, tag), n), hint: item === id ? { face: '', text: t('fib_more', { v: FIB_CP, x: Math.round(FIB_XP * 100) }) } : undefined, sound: item === id ? 'triumph' : 'deny', ms: 5200 }; miss = item !== id;
  }
  if (!act && !x.sneak) return;
  // Der Trupp schleicht an drei Hindernissen vorbei; jede gute Wahl hebt die Aussicht, am Ende entscheidet die Nacht
  if (x.sneak) {
    if (act) yield { shot: grand(s, 'jump'), chap, text: t(inTurn('fc_raid', 2, tag), n), ms: 3600, sound: 'jet' };
    act = 'raid';
    const odds = (d?: number) => { const v = Math.round((s.captives?.own === x ? raidOdds(s) : last) * 100); return { label: t('snk_odds'), v, text: d === undefined ? `${v} %` : `${v} % (${tail(d)})`, delta: d }; };
    let last = raidOdds(s);
    for (let id = sneakNow(s); id; id = sneakNow(s)) {
      const spot: SneakId = id, step = x.sneak.at + 1; let go: SneakAct | '' = '';
      yield { chap: t('snk_step', { n: step, m: SNEAK_STEPS }), text: t(`snk_${spot}`), meter: odds(), ...sceneWall(SNEAK_ACTS.map((way): Shot => ({ k: 'sneak', id: spot, way })), SNEAK_ACTS.map((a): Pick => ({ icon: SNEAK_ICON[a], label: t(`snk_${spot}_${a}`), sub: t('snk_' + a), go: () => { go = a; last = Math.min(0.97, Math.max(0.05, raidOdds(s) + SNEAKS[spot][a] / 100)); outcome = ''; o.run({ t: 'sneak', act: a }); } }))) };
      if (!go) return;
      const d = SNEAKS[spot][go], done = d >= SNEAK_BEST ? 'good' : d > 0 ? 'ok' : 'bad';
      yield { shot: { k: 'sneak', id: spot, done }, chap: t('snk_step', { n: step, m: SNEAK_STEPS }), text: t(done === 'ok' ? 'snk_ok' : `snk_${spot}_${done}`), meter: odds(d), sound: done === 'bad' ? 'alarm' : undefined, ms: 4600 };
    }
    if (!outcome) return;
  }
  const how = outcome || act;
  if (['pay', 'raid', 'swap'].includes(how)) { yield { shot: room(true), chap, title: t('fc_t_home'), text: t(inTurn('fc_end_home', 3, tag), n), sound: 'cheer' }; return; }
  if (how === 'quiz' && !miss) yield { shot: room(), chap, who, talk: true, text: t(inTurn('fc_quiz', 3, tag), n), ms: 3600 };
  yield { shot: how === 'dead' ? grand(s, 'fewer') : how === 'hero' ? { k: 'podium', host: own, crowd: 80, war: true } : how === 'quiz' ? room() : { k: 'leave', guest: foe }, chap, title: t('fc_t_' + how), text: t(inTurn('fc_end_' + how, 2, tag), n), sound: how === 'dead' ? 'loss' : how === 'hero' ? 'cheer' : undefined };
})(), true);
export const SNEAK_ICON: Record<SneakAct, string> = { soft: 'Feather', lure: 'Bell', dash: 'FastForward' };
// ---------- Jahreswechsel ----------
/** Die letzten drei großen Augenblicke des Jahres, jeder mit Bild und Beschriftung aus dem Album */
function yearPhotos(o: Studio, from: number): { pic: DealShot; title: string }[] {
  const all: { pic: DealShot; title: string }[] = [];
  for (const x of o.s().reels ?? []) {
    if (x.day <= from) continue;
    const f = shortFilm(o, x.e);
    for (let b = f?.next(); b; b = f!.next()) { const v = photoOf(b.shot); if (v && !all.some((y) => y.pic.id === v.id)) all.push({ pic: v, title: t('sn_' + snapOf(v.id.slice(5))) }); }
  }
  return all.slice(-3);
}
/** Dieselben Bilder als Fotowand, mit ihren Beschriftungen als Text */
function photoBeat(o: Studio, from: number, key: string): { shot: Shot; text: string } | null {
  const best = yearPhotos(o, from), own = land(o.s(), o.s().player); if (!best.length) return null;
  const text = `${t(key + best.length)} ${best.map((x) => x.title).join(', ')}.`, foes = best.map((x) => x.pic.foe);
  return { shot: best.length > 1 ? { k: 'question', what: 'cards', id: '', ids: best.map((x) => x.pic.id), foes, own } : { k: 'question', what: 'one', id: best[0].pic.id, foe: foes[0], own }, text };
}
export const yearFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), y = s.year; if (!mottoOpen(s) || !y?.prev) return;
  const p = s.player, own = land(s, p), night: Shot = { k: 'newyear', own }, chap = t('fj_place', { date: o.date() }), a = y.prev, b = y.now, up = a.rank - b.rank;
  const pct = (x: number, z: number) => { const v = z > 0 ? Math.round((x / z - 1) * 100) : 0; return `${tail(v)} %`; };
  if (fresh) {
    const year = Math.round(y.start / 365), n = (year - 1) % (MIDNIGHTS + 1), said = t(n > 0 ? 'fj_open' + n : 'fj_open'); // jedes Jahr ein anderer Brauch, im ersten das Feuerwerk
    yield { shot: n > 0 ? { k: 'midnight', n, own } : night, chap, title: t('fj_title', { n: year + 1 }), text: said, sound: 'cheer', ms: Math.max(5600, long(said)) };
    if (skyOpen(s)) { // Dein Feuerwerk: drei Raketen, und jede malt ihr Bild in den Himmel
      const wish = skyWish(s), fired: SkyId[] = []; let stop = false;
      while (fired.length < SKY_SHOTS && !stop) {
        let id: SkyId | '' = ''; const last = fired.at(-1);
        yield { shot: { k: 'sky', fired: [...fired], wish }, chap, grip: true, hold: true, text: last ? `${t('fw_l_' + last)} ${t('fw_next' + fired.length)}` : t(oneOf('fw_ask', 3, year - 1), { x: t('fw_w_' + wish) }), sound: last ? 'cheer' : 'notify', picks: [...SKY_IDS.map((x, i): Pick => ({ icon: '', bare: true, off: fired.includes(x), spot: skySpot(i), label: t('fw_' + x), go: () => { id = x; } })), ...(fired.length ? [] : [{ icon: 'X', cls: 'quiet', label: t('fw_no'), go: () => { stop = true; } }])] };
        if (id) fired.push(id); else if (!stop) return;
      }
      if (skyOpen(s)) o.run({ t: 'sky', ids: stop ? [] : fired });
      if (!stop && y.sky) yield { shot: { k: 'sky', fired, wish, all: true }, chap, text: t(oneOf('fw_t', 3, year - 1)) + ' ' + t(y.sky > 1 ? 'fw_yes_' + wish : oneOf('fw_else', 2, year - 1), { x: t('fw_w_' + wish) }), hint: { face: '', text: t('fw_pay', { n: SKY_STAB[y.sky] }) }, sound: 'triumph', ms: 5600 };
    }
    const way = up > 0 ? 'fj_up' : up < 0 ? 'fj_down' : 'fj_same', step = turnAt(way, RUNGS, `y${s.day}`); // rungs.ts, 0 ist der Globus
    yield { shot: step ? { k: 'rung', id: `${way[3]}${step}` as RungId, own, rank: b.rank } : globe(s, p, p, true), chap, title: `${t('yr_rank')} ${b.rank}`, text: t(way + (step || ''), { n: Math.abs(up), c: o.name(p) }), hint: { face: '', text: `${t('yr_income')} ${pct(b.income, a.income)}, ${t('yr_land')} ${pct(b.cells, a.cells)}, ${t('yr_army')} ${pct(b.army, a.army)}` } };
    const best = photoBeat(o, y.start - 365, 'fj_photo'), told = o.past?.(y.start - 365) ?? [];
    if (best) yield { ...best, chap }; else if (told.length) yield { shot: poster(s, 'yearend'), chap, text: `${t('fj_past')} ${told.map((x) => (/[.!?…][“”]?$/.test(x) ? x : x + '.')).join(' ')}` };
    const won = KEEP_IDS.filter((id) => (s.keeps?.[id] ?? -1) >= y.start - 365).sort((i, j) => s.keeps![j]! - s.keeps![i]!), names = won.slice(0, 3).map(keepName), last = names.pop();
    if (last) yield { shot: { k: 'vitrine', have: won, color: own.color }, chap, text: t(won.length > 3 ? 'fj_keep3' : names.length ? 'fj_keep2' : 'fj_keep1', { x: names.join(', '), y: last, n: won.length - 3 }) };
  }
  if (!mottoOpen(s)) return;
  const lead = (x?: OmenId): Shot => ({ k: 'lead', id: x });
  if (fresh && y.told) yield { shot: lead(y.told.id), chap, title: t(inTurn(y.told.won ? 'om_true' : 'om_false', 3, s.day)), text: t(oneOf(`om_${y.told.id}_${y.told.won ? 'won' : 'lost'}`, 2, Math.round(y.start / 365))), hint: y.told.won ? { face: '', text: t('om_pay', { v: o.fmt(omenGold(s)), n: OMEN_STAB }) } : undefined, sound: y.told.won ? 'cheer' : undefined };
  if (omenOpen(s)) {
    let see: OmenId | '' = '';
    if (fresh) yield { shot: lead(), chap, title: t('om_title'), text: t(oneOf('om_open', 8, Math.round(y.start / 365) - 1)) };
    if (omenOpen(s)) {
      yield { chap, text: t('om_ask'), hint: { face: castHtml('emil'), text: t('om_tip', { v: o.fmt(omenGold(s)), n: OMEN_STAB }) }, ...pinWall(omenPicks(s).map((x) => 'lead:' + x), omenPicks(s).map((x): Pick => ({ icon: OMEN_ICON[x], label: t('om_' + x), sub: omenGoal(o, x), go: () => { see = x; o.run({ t: 'omen', id: x }); } })), own) };
      if (!see) return;
      yield { shot: lead(see), chap, title: t('om_' + see), text: t(oneOf(`om_${see}_say`, see === 'sword' ? 2 : 4, Math.round(y.start / 365) - 1)), ms: 5200 };
    }
  }
  if (!mottoOpen(s)) return;
  let id: MottoId | '' = '';
  const icon: Record<MottoId, string> = { work: 'Coins', unity: 'Heart', guard: 'Shield', mind: 'FlaskConical' };
  yield { chap, text: t('yrPick'), ...pinWall(MOTTOS.map((m) => 'motto:' + m), MOTTOS.map((m): Pick => ({ icon: icon[m], label: t('yrm_' + m), sub: m === y.last ? t('yrLast') : fxText(MOTTO_FX[m]), off: m === y.last, go: () => { id = m; o.run({ t: 'motto', id: m }); } })), own) };
  if (id) yield { shot: rally(s, s.player, 88), chap, who: you(o), title: t('yrm_' + id), text: t(oneOf('fj_say_' + id, 5, Math.round(y.start / 365) - 1)), sound: 'cheer' };
})(), true);

// ---------- Kampagne „Der Nullmeridian“ ----------
/** Schluss der Geschichte: das Ende, dann was aus den Figuren wurde. */
/** Zum Schluss der Partie: Festumzug mit allen Erinnerungsstücken und ein Blick zurück. */
/** fates: Was aus den Beratern wurde (bows.ts). Die lange Geschichte erzählt das selbst, dort fällt nur noch der Vorhang. */
function* farewell(o: Studio, fates = true): Script {
  const s = o.s(), have = KEEP_IDS.filter((id) => s.keeps?.[id] !== undefined), n = have.length, late = [...have].sort((a, b) => s.keeps![b]! - s.keeps![a]!), chap = t('kp_fest', { date: o.date() });
  const ms = (x: string): number => Math.max(5200, x.length * 62);
  if (n) { const text = t(n > 2 ? 'kp_fest_3' : 'kp_fest_1', { x: keepName(late[0]), y: n > 2 ? keepName(late[1]) : '', z: n > 2 ? keepName(late[2]) : '' }); yield { shot: { k: 'floats', have: late, color: land(s, s.player).color }, chap, title: t('kp_fest_t'), text, ms: ms(text), sound: 'triumph' }; }
  const best = photoBeat(o, -1, 'kp_photo'); if (best) yield { ...best, chap, ms: ms(best.text), sound: 'cheer' };
  const bye = t('kp_bye', { d: Math.round(s.day), c: s.cities?.filter((x) => s.owner[x.cell] === s.player).length ?? 0, n, m: KEEP_IDS.length });
  yield { shot: { k: 'vitrine', have, color: land(s, s.player).color }, chap, title: t('kp_bye_t'), text: bye, ms: ms(bye), sound: 'cheer' };
  for (const page of fates ? ([1, 2, 3, 4] as const) : ([4] as const)) { const text = t('bow_' + page), title = page === 1 ? t('bow_t') : page === 4 ? t('bow_end') : undefined; yield { shot: { k: 'bows', page, own: land(s, s.player) }, chap: t('bow_place'), title, text, ms: ms(text), sound: page === 1 ? 'curtain' : page === 4 ? 'triumph' : undefined }; }
}
function* sagaEnding(o: Studio): Script {
  const s = o.s(), c = o.win?.(), x = s.saga; if (!c || !x?.end) return;
  const end = x.end, chap = t('fe_end', { date: o.date() }), bad = end === 'zero';
  const lines = sagaLines(t(`sg_e_${end}_t`));
  for (let i = 0; i < lines.length; i++) yield { shot: grand(s, `${end}${i * 2 < lines.length ? 1 : 2}`, x.foe), score: bad ? 'lost' : 'end', chap, title: i ? undefined : t('sg_e_' + end), text: lines[i], ms: Math.max(4200, lines[i].length * 48), sound: i ? undefined : bad ? 'loss' : 'triumph' };
  const later: Shot = poster(s, 'newyear');
  for (const [id, text] of sagaFates(c)) yield { shot: later, chap: t('fe_later'), who: sagaWho(c, id), text, ms: Math.max(4200, text.length * 48) };
  if (!bad && s.countries[s.player]?.alive) yield* farewell(o, false);
}
export const sagaFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), c = o.win?.(); if (!c || !sagaOpen(s)) return;
  const x = s.saga!, q = sagaTold(c), look = (id: string): Shot => ({ k: 'question', what: 'one', id: 'scene:' + id, own: land(s, s.player), foe: land(s, q.foe) }), shot = look(q.id === 'judge' ? `judge_${x.mole}` : q.id === 'pal' ? `pal_${x.pal ?? 'mara'}` : q.id === 'eve' ? `eve_${sagaMate(x)}` : q.id), chap = `${t('sg_chapter', { n: q.ch })}: ${t('sg_ch' + q.ch)}, ${o.date()}`, who: Beat['who'] = { name: q.name, sub: q.role, face: q.face };
  if (fresh && q.first) yield { shot: q.ch === 2 ? globe(s, q.foe, s.player) : look('ch' + q.ch), chap: t('sg_menu'), title: `${t('sg_chapter', { n: q.ch })}: ${t('sg_ch' + q.ch)}`, text: t(`sg_ch${q.ch}_t`, { foe: o.name(q.foe) }), ms: 5200, sound: 'alarm' };
  const was = fresh ? sagaResult(c, x) : undefined; if (was) yield { shot, chap, title: was.head, text: was.text, sound: was.won ? 'cheer' : 'loss' };
  if (fresh) for (let i = 0; i < q.lines.length; i++) yield { shot, chap, who, talk: true, title: i ? undefined : t('sg_' + q.id), text: q.lines[i] };
  if (!sagaOpen(s) || x.at !== q.id) return;
  let done = -1; const list = sagaChoices(c);
  const own = land(s, s.player), pic = (what: 'one' | 'cards', ids: number[]): Shot => ({ k: 'question', what, id: `saga:${q.id}_${ids[0]}`, ids: ids.map((i) => `saga:${q.id}_${i}`), own }); // wohin jede Antwort führt
  yield { shot: pic('cards', list.map((_, i) => i)), chap, grip: true, hold: true, text: fresh ? q.lines.at(-1)! : q.lines.join(' '), picks: list.map((b, i) => ({ spot: wallSpot(i, list.length), icon: '', svg: b.svg, label: b.label, sub: b.sub, off: b.off, go: () => { done = i; o.run({ t: 'saga', opt: i }); } })) };
  if (done < 0) return;
  if (x.end) { yield* sagaEnding(o); return; }
  const next = sagaProgress(s), side = !!sagaScene(q.id)?.during; // ein Zwischenspiel stellt keine neue Aufgabe
  yield { shot: pic('one', [done]), chap, title: list[done].label, text: next && !side ? taskText(c, next.id, next.goal) : sagaAfter(s.saga!, q.id, done), hint: next && side ? { face: '', text: `${t('fe_goes')}: ${sagaTitle(next.id)}, ${t('sg_left', { n: next.left })}` } : next ? { face: '', text: `${t('fe_task')}: ${sagaTitle(next.id)}, ${t('sg_left', { n: next.left })}` } : undefined, sound: next && !side ? 'war' : undefined };
})(), true);

// ---------- Jede andere Karte mit Bild ----------
/** Großes Bild aus grandart.ts */
function grand(s: GameState, id: string, foe = -1): Shot { return { k: 'question', what: 'one', id: 'grand:' + id, own: land(s, s.player), foe: foe >= 0 ? land(s, foe) : undefined }; }
/** Nachrichtenbild aus posterart.ts */
function poster(s: GameState, kind: string): Shot { return { k: 'question', what: 'one', id: 'poster:' + kind, own: land(s, s.player) }; }
/** Einer von n gleichwertigen Sätzen: der erste heißt wie der Schlüssel, die weiteren tragen eine Zahl */
export const oneOf = (key: string, n: number, turn: number): string => key + (Math.abs(Math.floor(turn)) % n || '');
const spoken = new Map<string, { stamp: string; i: number }>();
/** Wie oneOf, aber der Reihe nach: Erst wenn alle anderen dran waren, kommt derselbe Satz wieder. stamp: der Anlass, derselbe Anlass behält seinen Satz */
export function inTurn(key: string, n: number, stamp: string | number): string {
  const at = String(stamp), old = spoken.get(key), i = !old ? (typeof stamp === 'number' ? Math.abs(Math.floor(stamp)) : hashName(at)) % n : old.stamp === at ? old.i : (old.i + 1) % n;
  spoken.set(key, { stamp: at, i }); return oneOf(key, n, i);
}
/** Der Text eines Knopfs steht im ersten span mit Worten. Davor kann eine Flagge stehen, die selbst ein leeres span ist */
const wordsOf = (b: Element): Element => [...b.querySelectorAll('span')].find((x) => x.textContent!.trim()) ?? b;
/** Dasselbe für Sätze, die von 1 an gezählt sind */
export const inTurn1 = (key: string, n: number, stamp: string | number): string => key + (1 + Number(inTurn(key, n, stamp).slice(key.length) || 0));
/** Satz zu einer Wirkung im Land. Die Reihenfolge wechselt zwischen dem ersten Bild (1, 2) und den eigenen zu 3 und 4 */
const upsaid = (id: string, stamp: string): number => [1, 3, 2, 4][Number(inTurn1('ups_' + id, 4, stamp).slice(4 + id.length)) - 1];
/** 0 bis n im Wechsel, 0 ist das alte Bild */
const turnAt = (key: string, n: number, stamp: string): number => Number(inTurn(key, n + 1, stamp).slice(key.length) || 0);
/** Wendungen, die in einer Partie öfter kommen: Der erste Satz hat drei Fassungen */
const OPENERS: ReadonlySet<string> = new Set(['pocketUs', 'pocket', 'aim', 'cvLost', 'sqWon', 'agFree', 'agFail', 'wedge', 'gone', 'free']);
const conquest = (s: GameState, id: ConquestId, other: number, photo?: Shot): Shot => ({ k: 'conquest', photo, id, own: land(s, s.player), other: land(s, other) });
/** Rede vor vielen Leuten: Balkon und sechs andere Orte wechseln sich ab */
function rally(s: GameState, host: number, crowd: number, war = false): Shot {
  const n = turnAt('rally', RALLIES, `${s.day}|${host}|${crowd}`);
  return n ? { k: 'rally', n: n - 1, host: land(s, host), crowd, war } : { k: 'podium', host: land(s, host), crowd, war };
}
/** Wo dich ein Berater abpasst: alle paar Tage ein anderer von zehn Orten je Stimme, ohne Wiederholung hintereinander, auch bei zwei Treffen in einer Woche. Zufall brächte dreimal dieselbe Tiefgarage. */
export const placeKey = (voice: string, day: number, seed = 0): string => `fq_at_${voice}${1 + ((hashName(voice) + (seed >>> 0) + Math.floor(day / 9) * 3 + (day % 9 > 4 ? 5 : 0)) % 10)}`;
const placeOf = (o: Studio, voice: string): string => t(placeKey(voice, o.s().day, o.s().relSeed), { date: o.date() });

/** Liest eine Entscheidungskarte und spielt sie als Szene: Bild, Bericht, dieselben Knöpfe, dann die Antwort. Ohne Bild oder Knöpfe null. */
export function cardFilm(o: Studio, html: string, voice: 'emil' | 'otto' | 'mara', pic?: Shot, after?: (cmd: Command) => Beat | null, wallOf?: (cmds: Command[]) => Shot): Film | null {
  const box = new DOMParser().parseFromString(html, 'text/html'), img = box.querySelector<HTMLElement>('img.topic'), art = img?.dataset.art, title = box.querySelector('.offer b')?.textContent ?? '', text = box.querySelector('.offer p')?.textContent?.trim() ?? '';
  const list = [...box.querySelectorAll<HTMLButtonElement>('button[data-cmd]')].slice(0, 5);
  if ((!art && !pic) || !text || list.length < 2) return null;
  const drawn = img?.dataset.pic, side = o.s().countries.findIndex((c) => c.tag === img?.dataset.foe); // die Karte zeigt schon eine Zeichnung: dieselbe im Film
  const shot: Shot = drawn ? { k: 'question', what: 'one', id: drawn, own: land(o.s(), o.s().player), foe: side >= 0 ? land(o.s(), side) : undefined } : pic ?? { k: 'topic', kind: art! }, chap = placeOf(o, voice), who: Beat['who'] = { name: voice[0].toUpperCase() + voice.slice(1), sub: t('fq_' + voice), face: castHtml(voice, 'big') };
  const wall = wallOf?.(list.filter((b) => !b.classList.contains('link')).map((b) => JSON.parse(b.dataset.cmd!) as Command)); // je Antwort ein Bild
  let then: UpshotShot | null = null; // was die Wahl im Land bewegt, als Bild
  return reel((function* (): Script {
    yield { shot, chap, who, talk: true, title, text };
    let said: { label: string; sub: string; quiet: boolean; face?: string; fx?: string } | null = null, end: Beat | null = null;
    yield { shot: wall ?? shot, chap, text, ...(wall ? { grip: true, hold: true } : {}), picks: list.map((b, i) => {
      const small = b.querySelector('small'), fx = [...(small?.querySelectorAll('.fx') ?? [])], sub = (fx.length ? fx.map((n) => n.textContent).join(', ') : small?.textContent ?? '').trim(), span = wordsOf(b), quiet = b.classList.contains('link');
      const label = [...span.childNodes].filter((n) => n.nodeName !== 'SMALL' && n.nodeName !== 'EM').map((n) => n.textContent).join('').trim() || (b.textContent ?? '').trim();
      return { icon: quiet ? 'Hourglass' : 'ArrowRight', svg: b.querySelector('img, svg')?.outerHTML, cls: quiet ? 'quiet' : '', label, sub, off: b.disabled, spot: wall && !quiet ? wallSpot(i, list.filter((q) => !q.classList.contains('link')).length) : undefined, go: () => { const cmd = JSON.parse(b.dataset.cmd!) as Command, was = pulse(o.s()); end = after?.(cmd) ?? null; const news = o.heard ? o.heard(cmd) : (o.run(cmd), ''); said = { label, sub: news || (sub.includes('%') ? '' : sub), quiet, face: b.querySelector('img.portrait')?.outerHTML, fx: sub }; const q = end ? null : shiftOf(o.s(), was); then = q && { id: q.id, own: land(o.s(), o.s().player), other: q.other >= 0 ? land(o.s(), q.other) : undefined }; } };
    }) };
    const x = said as { label: string; sub: string; quiet: boolean; face?: string; fx?: string } | null;
    if (end) yield { ...(end as Beat), hint: x?.fx ? { face: '', text: x.fx } : undefined };
    else if (x?.face && !x.quiet) { const [n, job] = x.label.split(', '); yield { shot, chap, who: { name: n, sub: job, face: x.face }, talk: true, title: x.label, text: t(`fe_hired${1 + (hashName(n) % 3)}`), hint: x.sub ? { face: '', text: x.sub } : undefined, sound: 'cheer' }; } // die gewählte Person meldet sich selbst
    else if (x && !x.quiet) { const n = then ? upsaid((then as UpshotShot).id, `${o.s().day}|${title}|${x.label}`) : 0; yield { shot: then ? { k: 'upshot', ...(then as UpshotShot), say: n } : shot, chap: then ? t('ups_at', { date: o.date() }) : chap, who, talk: true, title: x.label, text: [then ? t('ups_' + (then as UpshotShot).id + n) : '', t(inTurn1('fq_ok_' + voice, 18, `${o.s().day}|${title}|${x.label}`))].filter(Boolean).join(' '), hint: x.sub ? { face: '', text: x.sub } : undefined }; }
  })(), true);
}
/** Was aus einer Gelegenheit wird: je Weg ein eigenes Bild und ein Wort des Staatschefs. Vor der Antwort gerufen, danach ist sie weg. */
export function chanceEnd(o: Studio, cmd: Command): Beat | null {
  const c = o.s().chance; if (cmd.t !== 'chance' || cmd.opt === -1 || !c || (c.id === 'invite' && !cmd.opt)) return null; // zugesagt: Der Gipfel spielt selbst
  const w = cmd.opt ? 'b' : 'a', n = { c: o.name(c.on) };
  return { shot: { k: 'question', what: 'one', id: `chance:${c.id}_${cmd.opt}`, own: land(o.s(), o.s().player), foe: land(o.s(), c.on) }, chap: t('fl_place', { c: n.c, date: o.date() }), who: guest(o, c.on), talk: true, title: t(`ev_ch_${c.id}_${w}`, n), text: t(`ch_f_${c.id}_${w}`, n), sound: c.id === 'weak' && w === 'a' ? 'alarm' : 'cheer' };
}
/** Was das Land aus dem Krieg macht, spielt als eigene Szene. Auch vor der Antwort gerufen. */
export function afterEnd(o: Studio, cmd: Command): Beat | null {
  const s = o.s(), x = s.aftermath, cap = s.capture;
  if (cmd.t === 'capture' && cmd.id !== 'none' && cap) { const id = cmd.id === 'mercy' ? 'bread' : cmd.id === 'plunder' ? 'loot' : 'guns', city = s.cities![cap.city][lang() === 'de' ? 'de' : 'en']; return { shot: { k: 'upshot', id, own: land(s, s.player) }, chap: t('ups_in', { city, date: o.date() }), who: { name: 'Otto', sub: t('fq_otto'), face: castHtml('otto', 'big') }, talk: true, title: t('cp_' + cmd.id), text: t(`ups_${id}${1 + (hashName(city) % 2)}`), sound: id === 'loot' ? 'loss' : 'cheer' }; }
  if (cmd.t !== 'aftermath' || cmd.id === 'none' || !x) return null;
  return { shot: { k: 'homeward', id: cmd.id, own: land(s, s.player) }, chap: t('hmw_p_' + cmd.id, { city: capital(o, s.player), date: o.date() }), title: t('af_' + cmd.id), text: t('hmw_' + cmd.id, { n: x.days, c: o.name(x.foe) }), sound: cmd.id === 'parade' || cmd.id === 'home' ? 'cheer' : cmd.id === 'memorial' ? 'peace' : 'select' };
}
/** Nach dem Krieg: alle vier Wege als Bild an der Wand, in der Reihenfolge der Knöpfe */
export const afterWall = (o: Studio) => (cmds: Command[]): Shot => ({ k: 'homeward', id: 'parade', own: land(o.s(), o.s().player), cards: cmds.flatMap((c) => (c.t === 'aftermath' && c.id !== 'none' ? [c.id] : [])) });
// ---------- Anruf aus dem Ausland ----------
export type CallTone = 'peace' | 'ally' | 'threat' | 'help' | 'deal' | 'yield';
/** Angebote, Bitten und Drohungen anderer Länder: Der Staatschef ruft selbst an. Erste Antwort heißt Ja, letzte Nein, dazwischen wird gefeilscht. */
export function callFilm(o: Studio, html: string, from: number, tone: CallTone): Film | null {
  const box = new DOMParser().parseFromString(html, 'text/html'), text = box.querySelector('.offer p')?.textContent?.trim() ?? '', s = o.s();
  const list = [...box.querySelectorAll<HTMLButtonElement>('.offer button')].filter((b) => b.dataset.cmd || (b.dataset.a && b.dataset.a !== 'harvest'));
  if (!text || list.length < 2 || !s.countries[from]?.alive) return null;
  const shot: Shot = { k: 'phone', foe: land(s, from), face: face(s, from), heat: tone === 'threat' ? 0.8 : tone === 'help' || tone === 'yield' ? 0.45 : 0, calm: tone === 'ally' || tone === 'deal' || tone === 'peace' }, who = guest(o, from), chap = t('fl_place', { c: o.name(from), date: o.date() });
  return reel((function* (): Script {
    yield { shot, chap, who, talk: true, title: t('fl_title', { c: o.name(from) }), text: t('fl_hi_' + tone), sound: 'alarm' };
    let done = -1; const lands = { own: land(s, s.player), foe: land(s, from) }, pic = (i: number): string => `call:${i === 0 ? tone + '_yes' : i === list.length - 1 ? tone + '_no' : 'more'}`, wall = list.length < 5; // was jede Antwort bringt, als Bild an der Wand
    yield { shot: wall ? { k: 'question', what: 'cards', id: 'call:more', ids: list.map((_, i) => pic(i)), ...lands } : shot, chap, ...(wall ? { grip: true, hold: true } : {}), text, picks: list.map((b, i) => ({ spot: wall ? wallSpot(i, list.length) : undefined, icon: !i ? 'Check' : i === list.length - 1 ? 'X' : 'Scale', svg: b.querySelector('svg')?.outerHTML, label: b.textContent!.trim(), sub: b.title, off: b.disabled, cls: tone === 'help' && !i ? 'war' : '', go: () => { done = i; if (b.dataset.cmd) o.run(JSON.parse(b.dataset.cmd) as Command); else o.press?.(b.dataset.a!, Number(b.dataset.v)); } })) };
    if (done >= 0) yield { shot: { k: 'question', what: 'one', id: pic(done), ...lands }, chap, who, talk: true, text: t(done === 0 ? 'fl_yes_' + tone : done === list.length - 1 ? 'fl_no_' + tone : 'fl_more') };
  })(), true);
}
const hashName = (v: string): number => { let h = 7; for (const x of v) h = (h * 31 + x.charCodeAt(0)) >>> 0; return h; };

// ---------- Entscheidung im Kabinett ----------
/** Wer berichtet: Emil von anderen Ländern, Otto von Heer und Krieg, sonst Mara. */
export function dilemmaVoice(d: Dilemma): 'emil' | 'otto' | 'mara' {
  const e = [0, 1].map((i) => dilemmaEffects(d, i)), has = (k: 'men' | 'morale' | 'weary' | 'rel') => e.some((x) => x?.[k]);
  return d.other >= 0 || has('rel') ? 'emil' : has('morale') || has('weary') || has('men') ? 'otto' : 'mara';
}
const big = (id: string): string => id[0].toUpperCase() + id.slice(1);
type Voice = 'emil' | 'otto' | 'mara';
const VOICES: readonly Voice[] = ['mara', 'emil', 'otto'];
/** Bei etwa jeder zweiten Entscheidung sind sich zwei Berater uneinig: Wer widerspricht, und wer für welchen der ersten beiden Wege ist. */
export function cabinetRow(d: Dilemma, story: boolean): { rival: Voice; side: Voice[] } | null {
  const h = hashName(d.kind + d.until); if (story || h % 2) return null;
  const voice = dilemmaVoice(d), rival = VOICES.filter((x) => x !== voice)[(h >>> 3) % 2]; return { rival, side: (h >>> 5) % 2 ? [voice, rival] : [rival, voice] };
}
export const cabinetFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), d = s.dilemma; if (!d) return;
  const g = dilemmaGain(s, d), v = { c: d.other >= 0 ? o.name(d.other) : '', gold: o.fmt(g.gold), men: o.fmt(g.men), cost: o.fmt(dilemmaCost(s, d)) }, voice = dilemmaVoice(d), story = storyDef(d.kind);
  const lands = { own: land(s, s.player), other: d.other >= 0 ? land(s, d.other) : undefined }, shot: Shot = { k: 'question', what: 'one', id: 'case:' + d.kind, own: lands.own, foe: lands.other }, chap = story ? `${t(story.start ? 'storyNew' : 'storyGoesOn')}, ${o.date()}` : placeOf(o, voice);
  const head = (id: Voice): NonNullable<Beat['who']> => ({ name: big(id), sub: t('fq_' + id), face: castHtml(id, 'big') }), who = head(voice), row = cabinetRow(d, !!story);
  const advice = (i: number): string => t(`dl${i}_${d.kind}`, v).split(': ')[0];
  const fx = (i: number, more = true) => { const e = dilemmaEffects(d, i); return e ? [effectText(e, s.stats[s.player].income, s.stats[s.player].manpowerCap, o.fmt), more && hasSequel(d.kind, i) ? t('storyMore') : ''].filter(Boolean).join(', ') : ''; };
  if (fresh) yield { shot, chap, who, talk: true, title: t('dl_' + d.kind, v), text: [t('dlt_' + d.kind, v), row ? t('fq_me', { x: advice(row.side.indexOf(voice)) }) : ''].filter(Boolean).join(' ') };
  if (fresh && row) yield { shot, chap, who: head(row.rival), talk: true, title: t('fq_row', { x: big(row.rival) }), text: t(inTurn1('fq_vs_' + row.rival, 3, `${s.day}|${d.kind}`), { x: advice(row.side.indexOf(row.rival)) }), sound: 'move' };
  if (s.dilemma !== d) return;
  let done = -1; const third = thirdOf(d.kind), effect = [0, 1, 2].map((i) => fx(i, false));
  const pick = (i: number, icon: string, sub: string, cls = ''): Pick => ({ icon, svg: row && i < 2 ? castHtml(row.side[i]) : undefined, cls, label: t(`dl${i}_${d.kind}`, v), sub: row && i < 2 ? [t('fq_for', { x: big(row.side[i]) }), sub].filter(Boolean).join(' ') : sub, off: !canChoose(s, i), go: () => { done = i; o.run({ t: 'dilemma', opt: i }); } });
  const ways = third && s.cities ? 3 : 2, pics = upshotSet(d.kind, [0, 1, 2].slice(0, ways).map((i) => dilemmaEffects(d, i)), d.other >= 0), wall = pics.every((x) => x) && new Set(pics).size === ways;
  const picks = [pick(0, 'Check', fx(0)), pick(1, 'ArrowRight', fx(1)), ...(ways > 2 ? [pick(2, 'Star', [needText(third!.need, thirdOpen(s, d.kind)), fx(2)].filter(Boolean).join(', '), 'third')] : [])];
  yield { shot: wall ? { k: 'upshot', id: pics[0]!, cards: pics as UpshotId[], shut: picks.map((p) => !!p.off), ...lands } : shot, chap, ...(wall ? { grip: true, hold: true } : {}), text: t('dlt_' + d.kind, v), picks: wall ? picks.map((p, i) => ({ ...p, spot: wallSpot(i, ways) })) : picks };
  if (done < 0) return;
  const how = done as 0 | 1 | 2; // die Wahl gilt schon, hier folgt nur die Antwort
  const mine = (how < 2 && row?.side[how]) || voice, seen = pics[how];
  const said = seen ? upsaid(seen, `${s.day}|${d.kind}`) : 0, gain = effect[how] || t(`dl${how}_${d.kind}`, v).split(': ').slice(1).join(': '); // die Zahlen stehen im Kasten, nicht in der Überschrift
  yield { shot: seen ? { k: 'upshot', id: seen, say: said, ...lands } : shot, chap: seen ? t('ups_at', { date: o.date() }) : chap, who: head(mine), talk: true, title: advice(how), text: [seen ? t('ups_' + seen + said) : '', t(how === 2 ? inTurn('fq_third', 5, `${s.day}|${d.kind}`) : row ? inTurn1('fq_won_' + mine, 3, `${s.day}|${d.kind}`) : inTurn1('fq_ok_' + voice, 18, `${s.day}|${d.kind}`)), hasSequel(d.kind, how) ? t('fq_more') : ''].filter(Boolean).join(' '), hint: gain ? { face: '', text: gain } : undefined, sound: how === 2 ? 'cheer' : undefined };
})(), true);

// ---------- Sprechstunde ----------
/** Bild und Auftreten je Gast; ohne Auftreten kommt nur Post. */
export const GUEST_LOOK: Record<GuestId, [string, string]> = { baker: ['bread', 'people'], inventor: ['exo', 'science'], child: ['letters', ''], veteran: ['medal', 'attack'], farmer: ['farm', 'people'], teacher: ['school', 'science'], youth: ['youth', 'people'], doctor: ['health', 'science'], rich: ['bribe', 'trade'], bridge: ['bridge', 'people'], front: ['march', 'people'], mayor: ['crowd', 'trade'], strike: ['picket', 'people'], fisher: ['trawler', 'people'], ruins: ['relic', 'science'], club: ['stadium', 'people'], stars: ['telescope', 'science'], hacker: ['hacker', 'science'], granny: ['chess', 'people'], zoo: ['bathtub', 'science'], clown: ['circus', 'people'], postman: ['letters', 'people'], tram: ['tram', 'people'], lotto: ['lotto', 'people'], bees: ['beehive', 'people'], ghost: ['haunted', 'people'], snail: ['snailrace', 'people'], twins: ['ballot', 'people'], clock: ['clocktower', 'science'], rooster: ['rooster', 'people'], river: ['truce', 'people'], nurse: ['health', 'science'], cook: ['truck', 'people'], reporter: ['headline', 'trade'], sister: ['letters', 'people'], helmets: ['factory', 'trade'], runaway: ['trek', 'attack'], courier: ['letters', 'people'], radio: ['mast', 'science'], turncoat: ['spy', 'attack'], driver: ['truck', 'trade'], lessons: ['school', 'people'] };
export const guestText = (o: { s: () => GameState; fmt: (v: number) => string }, i: GuestPick): string => { const s = o.s(), p = s.stats[s.player]; return effectText(guestEffect(s, i), s.exile?.base ?? p.income, p.manpowerCap, o.fmt) || t('gu_none'); };
export const guestFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), g = s.guest; if (!g || !guestOpen(s)) return;
  const seed = hashName(g.name + g.id) + Math.floor(g.until), view = viewFrom(s, seed);
  const [kind, trait] = GUEST_LOOK[g.id], back = g.back, chap = t(s.exile ? 'gu_place_x' : 'gu_place', { date: o.date() }), good = back === undefined || guestGood(g.id, back), who: Beat['who'] = { name: g.name, sub: t('gu_w_' + g.id) };
  const shot = (mood: number): Shot => (trait ? { k: 'visit', own: land(s, s.player), face: { name: g.name, trait, level: 3 }, kind, mood, gifts: giftsOf(s), pet: petCalled(s) ? s.pet!.kind : undefined, view } : poster(s, 'letters'));
  const pic = (i: number): string => `guest:${g.id}_${'abc'[i]}`, seen = (i: number): Shot => ({ k: 'question', what: 'one', id: pic(i), own: land(s, s.player) }); // was eine Antwort bewirkt, als Bild
  if (fresh) yield { shot: shot(0), chap, title: trait ? t(back === undefined ? 'gu_t' : 'gu_t2', { n: g.name }) : t('gu_w_' + g.id), text: t(!trait ? 'gu_post' : back === undefined ? (s.exile ? 'gu_in_x' : 'gu_in' + (seed % 8 || '')) : 'gu_again' + (seed % 4 || '')) };
  if (s.guest !== g) return;
  if (back !== undefined) {
    const text = t(`gu_b${'abc'[back]}_${g.id}`), sub = guestText(o, 0);
    yield { shot: shot(good ? 0.7 : -0.5), chap, who, talk: true, text, sound: good ? 'cheer' : undefined };
    yield { shot: seen(back), chap, text, picks: [{ icon: 'Check', label: t('gu_ok'), sub, go: () => o.run({ t: 'guest', pick: 0 }) }] };
    // Zum Dank bleibt etwas auf dem Schreibtisch stehen
    if (good && s.guest !== g) yield { shot: { k: 'visit', own: land(s, s.player), face: trait ? { name: g.name, trait, level: 3 } : undefined, kind, mood: 0.9, gifts: giftsOf(s).slice(1), put: g.id, pet: petCalled(s) ? s.pet!.kind : undefined, view }, chap, title: t('gu_gift'), text: t('gu_g_' + g.id), sound: 'flash' };
    return;
  }
  const say = t('gu_q_' + g.id), subs = ([0, 1, 2] as const).map((i) => guestText(o, i)); let done = -1;
  yield { shot: shot(-0.2), chap, who, talk: true, text: say };
  yield { shot: { k: 'question', what: 'cards', id: pic(0), ids: [0, 1, 2].map(pic), own: land(s, s.player) }, chap, grip: true, hold: true, text: say, picks: ([0, 1, 2] as const).map((i): Pick => ({ spot: wallSpot(i, 3), icon: GUEST_ICON[i], cls: i === 2 ? 'quiet' : '', label: t(`gu_${'abc'[i]}_${g.id}`), sub: subs[i], off: !!guestBlock(s, i), go: () => { done = i; o.run({ t: 'guest', pick: i }); } })) };
  if (done >= 0) yield { shot: seen(done), chap, who: trait ? who : undefined, talk: true, text: t(`gu_r${'abc'[done]}_${g.id}`), hint: { face: '', text: `${subs[done]}. ${t('gu_later')}.` } };
})(), true);
export const GUEST_ICON = ['Check', 'Handshake', 'X'] as const;

// ---------- Forderung einer Kraft im Land ----------
/** Auftreten und Dienstgrad der vier Sprecher; dasselbe Gesicht wie im Fenster „Staat“. */
export const speaker = (s: GameState, f: FactionId): { name: string; trait: string; level: number } => { return { name: voicesOf(s.countries[s.player])[FACTIONS.indexOf(f)], trait: f === 'army' ? 'attack' : f, level: f === 'army' ? 4 : 0 }; };
export const DEMAND_PIC: Record<string, string> = { armies: 'inf', barracks: 'barracks', general: 'marshal', pact: 'shake', factory: 'factory', lowtax: 'tariff', peace: 'homecoming', nowar: 'homecoming', stab: 'crowd', tech: 'telescope', university: 'university', budget: 'lab', fort: 'fort', wins: 'medal', port: 'port', reserve: 'vault', ally: 'allies', wonder: 'skycity' };
/** Was der Vorschuss bringt und was ein gebrochenes Wort dann kostet. */
export const advanceSub = (s: GameState, fmt: (v: number) => string): string => t('dq_adv_s', { v: fmt(advanceGold(s)), b: fmt(advanceGold(s) * ADVANCE_BACK) });
/** Was Ja und Nein bedeuten, für Szene und Karte. */
export const demandSubs = (s: GameState): [string, string] => { const d = s.factions!.demand!; return [t('dq_yes_s', { days: demandDef(d.id).days, rival: t('fa_' + RIVAL[d.f]) }), t('dq_no_s', { n: `−${-REFUSE}` })]; };
export const demandFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), d = s.factions?.demand; if (!d || d.yes) return;
  const CHAT_ICON: Record<ChatAct, string> = { joke: 'Star', quick: 'ArrowRight', tea: 'Heart' }, face = speaker(s, d.f), view = viewFrom(s, hashName(d.id + d.f) + Math.floor(d.goal)), chap = t('dq_place', { date: o.date() }), who: Beat['who'] = { name: face.name, sub: t('dq_w_' + d.f) }, say = t('dq_q_' + d.id), want = t('fd_' + d.id, { n: d.goal }), deal = (): string => t('dq_deal', { v: o.fmt(demandGold(s)), stab: BREAK_STAB });
  const shot = (mood: number): Shot => ({ k: 'visit', own: land(s, s.player), face, kind: DEMAND_PIC[d.id], mood, gifts: giftsOf(s), pet: petCalled(s) ? s.pet!.kind : undefined, view });
  if (fresh && !chatOpen(s)) yield { shot: shot(0), chap, title: t('dq_t', { n: face.name }), text: t(inTurn('dq_in', 4, s.day)) };
  if (s.factions?.demand !== d) return;
  if (chatOpen(s)) { // Erst ein bisschen plaudern: Am Besuch selbst sieht man, was gerade guttut
    const form = chatForm(s), wish = chatWish(form), pal = (hit?: boolean): Shot => ({ ...shot(hit === undefined ? (wish === 'joke' ? 0.5 : -0.2) : hit ? 0.9 : -0.6), chat: { form, hit } }) as Shot, stamp = `${s.day}|${d.id}`; let act: ChatAct | '' = '';
    yield { shot: pal(), chap, text: `${fresh ? t(inTurn('dq_in', 4, s.day)) + ' ' : ''}${t(inTurn('pld_ask', 3, stamp), { n: face.name })}`, hint: { face: castHtml('emil'), text: t(inTurn('pld_tip', 2, stamp)) }, picks: CHAT_ACTS.map((x): Pick => ({ icon: CHAT_ICON[x], label: t('pld_' + x), go: () => { act = x; o.run({ t: 'chat', act: x }); } })) };
    if (!act || s.factions?.demand !== d) return;
    const hit = act === wish; yield { shot: pal(hit), chap, who, talk: true, title: t(hit ? 'pld_yes' : 'pld_no'), text: t(hit ? 'pld_r_' + form : 'pld_x_' + act), hint: { face: '', text: hit ? t('pld_good', { v: o.fmt(demandGold(s)), n: Math.round(CHAT_GOLD * 100) }) : t('pld_bad') }, sound: hit ? 'cheer' : 'loss' };
    if (s.factions?.demand !== d) return;
  }
  yield { shot: shot(-0.2), chap, who, talk: true, text: say };
  if (s.factions?.demand !== d) return;
  const [yes, no] = demandSubs(s); let done = -1;
  const ids = [`demand:${d.id}_yes`, `demand:${d.id === 'reserve' ? 'pact' : 'reserve'}_yes`, `demand:${d.f}_no`], pic = (what: 'one' | 'cards', id: string): Shot => ({ k: 'question', what, id, ids, own: land(s, s.player) }); // was Ja und Nein bringen, als Bild
  yield { shot: pic('cards', ids[0]), chap, grip: true, hold: true, text: `${want} ${deal()}`, picks: [{ spot: wallSpot(0, 3), icon: 'Handshake', label: t('dq_yes'), sub: yes, go: () => { done = 0; o.run({ t: 'demand', yes: true }); } }, { spot: wallSpot(1, 3), icon: 'Coins', label: t('dq_adv'), sub: advanceSub(s, o.fmt), go: () => { done = 1; o.run({ t: 'demand', yes: true, advance: true }); } }, { spot: wallSpot(2, 3), icon: 'X', cls: 'quiet', label: t('dq_no'), sub: no, go: () => { done = 2; o.run({ t: 'demand', yes: false }); } }] };
  if (done >= 0) yield { shot: pic('one', ids[done]), chap, who, talk: true, text: t(done === 1 ? 'dq_adv_say' : `dq_${done ? 'n' : 'y'}_${d.f}`), hint: done === 2 ? undefined : { face: '', text: want } };
})(), true);

// ---------- Countdown zum Raketenstart ----------
export const countFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.space; if (!x || !countOpen(s)) return;
  const i = Math.min(3, x.at), id = STAGES[i], color = s.countries[s.player].color, chap = t('cdn_place', { date: o.date() }), at = x.at, odds = (d?: number) => { const v = Math.round((1 - launchRisk(s)) * 100); return { label: t('snk_odds'), v, text: d === undefined ? `${v} %` : `${v} % (${tail(d)})`, delta: d }; };
  const pad = (y: Partial<Extract<Shot, { k: 'countdown' }>> = {}): Shot => ({ k: 'countdown', color, what: 'ready', ...y });
  if (!x.count?.length) yield { shot: pad(), chap, title: t('rf_s_' + id), text: t(inTurn(manned(i) ? 'cdn_in_crew' : 'cdn_in', 3, `${s.day}|${id}`)), meter: odds(), sound: fresh ? 'alarm' : undefined };
  while (s.space === x && countOpen(s) && (x.count?.length ?? 0) < COUNT_STEPS) {
    const n = x.count?.length ?? 0, zone = countZone(s), clock = { v: 0 }, digit = ['9', '6', '3'][n]; let done = false, was = launchRisk(s);
    yield { shot: pad({ what: 'dial', zone, clock, digit, speed: COUNT_SPEED[n] }), chap, tap: true, text: t(inTurn(`cdn_${n}_`, 2, `${s.day}|${id}`)), meter: odds(), picks: [{ icon: 'Hand', cls: 'war', label: t('cdn_now'), sub: t('cdn_now_s'), go: () => { done = true; was = launchRisk(s); o.run({ t: 'count', v: clock.v }); } }] };
    if (!done) return;
    const hit = (x.count?.[n] ?? 0) as 0 | 1 | 2;
    yield { shot: pad({ what: 'dial', zone, clock, digit, hit }), chap, text: t(inTurn(`cdn_hit${hit}_`, 3, `${s.day}|${id}|${n}`)), meter: odds(Math.round((was - launchRisk(s)) * 100)), sound: hit === 2 ? 'flash' : hit ? undefined : 'alarm', ms: 3200 };
  }
  if (s.space !== x || !countOpen(s)) return;
  let go = false;
  yield { chap, text: t(inTurn('cdn_ask', 3, `${s.day}|${id}`)), meter: odds(), ...pinWall(['yard:go', 'yard:stop'], [{ icon: 'Rocket', cls: 'war', label: t('cdn_go'), sub: t(manned(i) ? 'rf_crew' : 'rf_empty'), go: () => { go = true; o.run({ t: 'space', act: 'launch' }); } }, { icon: 'Hourglass', cls: 'quiet', label: t('cdn_stop'), sub: t('cdn_stop_s'), go: () => {} }], land(s, s.player)) };
  if (!go) return;
  yield { shot: pad({ what: 'go' }), chap, text: t('fr_1'), sound: 'jet', ms: 4400 };
  if (x.at > at) { yield { shot: i === 3 ? grand(s, 'moon') : { k: 'liftoff', id: `o_${id}` as LiftId, color }, title: t('bl_rf_' + id), text: (i === 3 ? '' : t(`cdn_o_${id}`) + ' ') + t('bl_rf_' + (x.foeAt <= at ? 'first' : 'second')), sound: 'cheer' }; return; }
  const flop = x.phase === 'wreck' ? 0 : turnAt('cdn_f', FLOPS, `${s.day}|${id}`); // Ohne Besatzung darf es komisch schiefgehen (liftoff.ts)
  yield { shot: flop ? { k: 'liftoff', id: `f${flop}` as LiftId, color } : pad({ what: 'boom' }), chap, title: t('cdn_bad_t'), text: t(x.phase === 'wreck' ? 'cdn_wreck' : flop ? 'cdn_f' + flop : 'cdn_burst'), sound: 'loss' };
})(), true);

// ---------- Fahrt durchs Minenfeld ----------
export const laneFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.beach; if (!x || !steerOpen(s)) return;
  const own = land(s, s.player), tag = `${s.day}|${x.spots[x.at].cell}`, chap = t('ln_place', { city: beachName({ s, lang: lang() }, x.spots[x.at].cell), date: o.date() }), days = (d?: number) => { const v = steerDays(s); return { label: t('ln_supply'), v: Math.round((v / (BEACH_SUPPLY + STEER_DAYS * STEER_STEPS)) * 100), text: `${t('ln_days', { d: v })}${d ? ` (+${d})` : ''}`, delta: d }; };
  if (!x.steer?.length) yield { shot: { k: 'lanes', own, free: -1, step: 0 }, chap, title: t('ln_t'), text: t(inTurn('ln_in', 3, tag)), meter: days(), sound: fresh ? 'alarm' : undefined };
  while (s.beach === x && steerOpen(s)) {
    const step = x.steer?.length ?? 0, free = steerFree(s); let to = -1;
    yield { shot: { k: 'lanes', own, free, step }, chap: `${chap}, ${t('ln_row', { n: step + 1, m: STEER_STEPS })}`, text: t('ln_' + step), meter: days(), hint: step ? undefined : { face: castHtml('otto'), text: t(inTurn('ln_tip', 2, tag)) }, picks: (['ArrowLeft', 'ArrowUp', 'ArrowRight'] as const).map((icon, i): Pick => ({ icon, label: t('ln_go' + i), spot: laneSpot(i), go: () => { to = i; o.run({ t: 'steer', lane: i }); } })) };
    if (to < 0) return;
    const ok = !!x.steer?.[step];
    yield { shot: { k: 'lanes', own, free, step, to }, chap, text: t(ok ? inTurn(`ln_ok${step}_`, 2, tag) : inTurn('ln_hit', 3, `${tag}|${step}`)), meter: days(ok ? STEER_DAYS : undefined), sound: ok ? undefined : 'battle', ms: 4600 };
  }
  if (s.beach !== x) return;
  const n = (x.steer ?? []).reduce((a, b) => a + b, 0);
  yield { shot: { k: 'lanes', own, free: -1, step: 0, clear: true }, chap, title: t('ln_end' + n), text: t('ln_end_s', { d: steerDays(s) }), sound: n > 1 ? 'triumph' : undefined };
})(), true);

// ---------- Der Tresor ----------
export const agentFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), a = s.agent, m = s.countries[s.player].spy; if (!a || !m || !turnOpen(s)) return;
  const chap = t('sf_place', { c: o.name(m.target), date: o.date() }), tag = `${a.name}|${m.target}|${m.op}|${s.day}`, who: Beat['who'] = { name: a.name, sub: t('ag_line'), face: portraitHtml(a.name, 'science', 1) }, on = () => s.agent === a && turnOpen(s);
  const odds = (d?: number) => { const v = Math.round(Math.max(0, Math.min(1, spyChance(s, s.player, m.target) + missionOdds(s))) * 100); return { label: t('snk_odds'), v, text: d ? `${v} % (${tail(d)})` : `${v} %`, delta: d }; };
  const shot = (x: Partial<Extract<Shot, { k: 'safe' }>> = {}): Shot => { const q = safeState(s); return { k: 'safe', lo: q.lo, hi: q.hi, at: q.tries.at(-1), from: q.tries.at(-1), ...x }; };
  let skip = !safeOpen(s);
  if (!skip && !a.safe?.length) {
    let go = false; const at = turnAt('sf_in', STASHES, tag); // Jeder Tresor steckt in einem anderen Versteck (stash.ts)
    yield { shot: shot(), chap, text: t('ag_' + m.op, { name: a.name }), meter: odds(), sound: fresh ? 'alarm' : undefined };
    yield { shot: at ? { k: 'stash', id: `h${at}` as StashId } : shot(), chap, who, text: t(at ? 'sf_in_h' + at : 'sf_in'), meter: odds(), picks: [{ icon: 'Lock', label: t('sf_go'), sub: t('sf_go_s', { n: SAFE_TRIES }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('sf_no'), sub: t('sf_no_s'), go: () => { skip = true; } }] };
    if (!go && !skip) return;
  }
  while (!skip && on() && safeOpen(s)) {
    const q = safeState(s), left = SAFE_TRIES - q.tries.length, from = q.tries.at(-1) ?? 0; let n = 0;
    yield { shot: shot({ say: from ? (from < q.lo ? 'up' : 'down') : undefined }), chap, text: from ? t(from < q.lo ? 'sf_up' : 'sf_down', { n: from }) + ' ' + t(left === 1 ? 'sf_last' : 'sf_left', { n: left }) : t(inTurn('sf_first', 2, tag)), meter: odds(), hint: from ? undefined : { face: castHtml('mara'), text: t(inTurn('sf_tip', 2, tag)) }, picks: Array.from({ length: SAFE_NUM }, (_, i): Pick => ({ icon: '', svg: '', cls: 'num', label: String(i + 1), spot: dialSpot(i + 1, from), off: i + 1 < q.lo || i + 1 > q.hi, go: () => { n = i + 1; o.run({ t: 'safe', n }); } })) };
    if (!n) return;
    const done = safeState(s).done, d = Math.round(safeGain(s) * 100);
    if (done) yield { shot: shot({ from, end: done === 'open' ? 'open' : 'alarm' }), chap, title: t('sf_' + done), text: t(inTurn(done === 'open' ? 'sf_open_' + m.op : 'sf_loud_s', done === 'open' ? 2 : 3, tag)), meter: odds(d), sound: done === 'open' ? 'triumph' : 'alarm' };
    else yield { shot: shot({ from }), chap, text: t(inTurn('sf_turn', 3, `${tag}|${safeState(s).tries.length}`)), ms: 1500 };
  }
  if (!on()) return;
  yield { chap, who, text: t(inTurn('sf_ask', 3, tag)), ...pinWall(['agent:safe', 'agent:stay', 'agent:deep'], (['safe', 'stay', 'deep'] as const).map((x): Pick => ({ icon: TURN_ICON[x], label: t('ag_' + x), sub: t('agd_' + x, { v: turnChance(s, x) }), go: () => { o.run({ t: 'spyTurn', turn: x }); } })), land(s, s.player)) };
})(), true);

// ---------- Auf dem Testgelände ----------
export const forgeFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), f = s.forge; if (!f || !forgeOpen(s)) return;
  const x = forgeName(f.kind, f.name), chap = t('tgl_place', { date: o.date() }), on = () => s.forge === f && forgeOpen(s), shot = (what: 'idle' | 'run' | 'boom' = 'idle', lap = f.laps ?? 0): Shot => ({ k: 'proving', unit: f.kind, what, lap });
  const risk = () => { const v = Math.round((LAP_RISK[f.laps ?? 0] ?? 1) * 100); return { label: t('tgl_risk'), v, text: `${v} %` }; };
  if (!f.laps && !f.broke) yield { shot: shot('run', 0), chap, title: t('fg_test', { x }), text: testText(s), sound: fresh ? 'jet' : undefined };
  while (on() && lapOpen(s)) {
    const n = f.laps ?? 0; let more = false, stop = false;
    yield { shot: shot(), chap, text: t(inTurn(n ? 'tgl_ask' : 'tgl_ask0', 3, `${x}|${n}`)), meter: risk(), hint: n ? undefined : { face: castHtml('emil'), text: t(inTurn('tgl_tip', 2, x)) }, picks: [{ icon: 'RefreshCw', cls: 'war', label: t('tgl_more' + (f.kind === 'art' ? '_art' : '')), sub: t('tgl_more_s', { fx: lapText(s), p: Math.round(LAP_RISK[n] * 100) }), go: () => { more = true; o.run({ t: 'forgeTest', act: 'lap' }); } }, { icon: 'Check', cls: 'quiet', label: t('tgl_stop'), sub: t(n ? 'tgl_stop_s' : 'tgl_stop0_s', { n }), go: () => { stop = true; } }] };
    if (stop) break;
    if (!more) return;
    if (f.broke) yield { shot: shot('boom', n), chap, title: t('tgl_boom_t'), text: t(inTurn(`tgl_boom_${f.kind}`, 2, x)) + ' ' + t('tgl_boom_s', { fx: lapText(s, true) }), sound: 'loss' };
    else yield { shot: shot('run', n + 1), chap, text: t(inTurn('tgl_ok' + n + '_', 2, x)), sound: n + 1 >= LAP_MAX ? 'cheer' : 'jet', ms: 5200 };
  }
  if (!on()) return;
  const bad = f.test && 'v' in f.test && f.test.v < 0, v = o.fmt(forgeCost(s, true)), poor = s.countries[s.player].treasury < forgeCost(s, true);
  yield { chap, text: t(inTurn('tgl_end', 3, x), { x }), ...pinWall(['yard:take', ...(bad ? ['yard:fix'] : []), 'yard:drop'], [
    { icon: 'Factory', label: t('fg_take'), sub: plainFx(forgePts(f)), go: () => o.run({ t: 'forgeTest', act: 'take' }) },
    ...(bad ? [{ icon: 'RefreshCw', label: t('fg_fix'), sub: poor ? t('pe_no_gold', { v }) : t('fg_fix_s', { d: FIX_DAYS, v }), off: poor, go: () => o.run({ t: 'forgeTest', act: 'fix' }) }] : []),
    { icon: 'X', cls: 'quiet', label: t('fg_drop'), go: () => o.run({ t: 'forgeTest', act: 'drop' }) },
  ], land(s, s.player)) };
})(), true);

// ---------- Die Schneebrücke ----------
export const bridgeFilm = (o: Studio, fresh: boolean, sure = false): Film => reel((function* (): Script {
  const s = o.s(), x = s.polar; if (!x || !bridgeOpen(s)) return;
  const path = bridgePath(s), steps = [...(x.bridge ?? [])], chap = t('brg_place', { date: o.date() }), on = () => s.polar === x && bridgeOpen(s), shot = (what: Extract<Shot, { k: 'bridge' }>['what']): Shot => ({ k: 'bridge', path, steps: [...steps], what }), miss = () => steps.filter((l, i) => l !== path[i]).length;
  if (!steps.length && !sure) {
    let go = false;
    yield { shot: shot('ask'), chap, title: t('pl_c_gap'), text: t('brg_in'), sound: fresh ? 'alarm' : undefined, picks: [{ icon: 'Footprints', cls: 'war', label: t('pl_c_gap_1'), sub: t('brg_go_s', { fx: gain('gap', 1).split(' · ')[0] }), go: () => { go = true; } }, { icon: 'Split', cls: 'quiet', label: t('pl_c_gap_0'), sub: gain('gap', 0), go: () => o.run({ t: 'polar', act: 0 }) }] };
    if (!go) return;
  }
  yield { shot: shot('look'), chap, text: t('brg_look'), ms: 5000 };
  while (on() && steps.length < BRIDGE_ROWS) {
    const n = steps.length; let to = -1;
    yield { shot: shot('ask'), chap: `${chap}, ${t('brg_row', { n: n + 1, m: BRIDGE_ROWS })}`, text: t(miss() ? 'brg_ask_bad' : 'brg_ask' + n), picks: (['ArrowLeft', 'ArrowUp', 'ArrowRight'] as const).map((icon, i): Pick => ({ icon, label: t('brg_to' + i), spot: plateSpot(n, i), go: () => { to = i; steps.push(i); o.run({ t: 'bridge', lane: i }); } })) };
    if (to < 0) return;
    const ok = to === path[n], fall = miss() > 1;
    if (fall) { yield { shot: shot('fall'), chap, title: t('brg_fall_t'), text: t('brg_fall', { fx: badGap() }), sound: 'loss' }; return; }
    yield { shot: shot('step'), chap, text: t(ok ? 'brg_ok' : 'brg_crack'), sound: ok ? undefined : 'alarm', ms: ok ? 1700 : 2900 };
  }
  if (steps.length < BRIDGE_ROWS) return;
  yield { shot: shot('over'), chap, title: t(miss() ? 'brg_over_t' : 'brg_best_t'), text: t(miss() ? 'brg_over' : 'brg_best', { v: BRIDGE_BEST }), sound: 'cheer' };
})(), true);

// ---------- Jagd auf den Geleitzug ----------
export const huntFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.convoy; if (!x || !huntOpen(s)) return;
  const c = o.name(x.foe), chap = t('hnt_place', { date: o.date() }), tag = `${x.foe}|${s.day}`, from = huntFrom(s), gold = x.gold, shots = [...(x.shots ?? [])], sea = Array.from({ length: 3 * HUNT_COLS }, (_, i) => huntHit(s, i)), hits = () => shots.filter((i) => sea[i]).length, on = () => s.convoy === x && huntOpen(s);
  const shot = (what: 'aim' | 'fire' | 'end'): Shot => ({ k: 'hunt', lane: x.lane!, from, storm: x.storm!, radio: x.radio!, boat: x.boat!, shots: [...shots], what, flagOf: land(s, x.foe) }), loot = (d?: number) => { const v = (gold * hits()) / HUNT_SHIPS; return { label: t('hnt_loot'), v: Math.round((hits() / HUNT_SHIPS) * 100), text: t('hnt_gold', { v: o.fmt(v) }), delta: d }; };
  if (!shots.length) {
    let go = false;
    yield { chap, text: t(inTurn('hnt_in', 3, tag), { c, g: o.fmt(gold) }), sound: fresh ? 'alarm' : undefined, ...pinWall(['yard:hunt', ...(convoyBlock(s, 'split') ? [] : ['yard:split']), 'yard:none'], [
      { icon: 'Crosshair', cls: 'war', label: t('hnt_go'), sub: t('hnt_go_s', { n: HUNT_SHOTS, v: o.fmt(gold / HUNT_SHIPS) }), go: () => { go = true; } },
      ...(convoyBlock(s, 'split') ? [] : [{ icon: 'Split', label: t('cv_split'), sub: t('cv_split_s', { v: o.fmt(convoyPay(s, 'split')) }), go: () => o.run({ t: 'convoy', act: 'split' }) }]),
      { icon: 'X', cls: 'quiet', label: t('cv_none'), go: () => o.run({ t: 'convoy', act: 'none' }) },
    ], land(s, s.player), land(s, x.foe)) };
    if (!go) return;
  }
  while (on() && shots.length < HUNT_SHOTS) {
    const left = HUNT_SHOTS - shots.length, n = hits(); let at = -1;
    yield { shot: shot('aim'), chap: `${chap}, ${t(left === 1 ? 'hnt_left1' : 'hnt_left', { n: left })}`, text: shots.length ? t(inTurn(n ? 'hnt_near' : 'hnt_cold', 3, `${tag}|${shots.length}`)) : t(inTurn('hnt_first', 3, tag)), meter: loot(), hint: shots.length ? undefined : { face: castHtml('otto'), text: t(inTurn('hnt_tip', 2, tag), { a: 'ABC'[x.radio!], b: 'ABC'[x.boat!] }) }, picks: sea.map((ship, i): Pick => { const was = shots.includes(i); return { icon: was ? (ship ? 'Flame' : 'X') : '', svg: was ? undefined : '', spot: cellSpot(i), cls: `num${was ? (ship ? ' hit' : ' miss') : ''}`, label: was ? '' : 'ABC'[Math.floor(i / HUNT_COLS)] + ((i % HUNT_COLS) + 1), off: was || Math.floor(i / HUNT_COLS) === x.storm, go: () => { at = i; shots.push(i); o.run({ t: 'hunt', at: i }); } }; }) };
    if (at < 0) return;
    const ok = sea[at];
    yield { shot: shot('fire'), chap, text: t(ok ? inTurn(`hnt_hit${hits()}_`, 2, tag) : inTurn1('hnt_miss_', 6, `${tag}|${shots.length}`)), meter: loot(), sound: ok ? 'battle' : undefined, ms: ok ? 3000 : 2500 };
  }
  if (s.convoy === x) return;
  const n = hits();
  yield { shot: shot('end'), chap, title: t('hnt_end' + n), text: t(inTurn(n ? 'hnt_won' : 'hnt_lost', 2, tag), { c, v: o.fmt((gold * n) / HUNT_SHIPS) }), sound: n === HUNT_SHIPS ? 'triumph' : n ? 'cheer' : 'loss' };
})(), true);

// ---------- TV-Duell ----------
export const duelFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.vote?.tv; if (!x || !duelOpen(s)) return;
  const foe = s.vote!.foe.name, chap = t('tvd_place', { date: o.date() }), color = land(s, s.player).color, on = () => s.vote?.tv === x && duelOpen(s);
  const shot = (what: DuelShot['what']): Shot => ({ k: 'tvduel', what, color, good: [...x.good] }), host = { name: t('tvd_host') }, them = { name: foe, sub: t('tvd_foe') }, me = { name: t('tvd_you') };
  if (!x.at) {
    let go = false;
    yield { shot: shot('open'), chap, who: host, text: t('tvd_in', { name: foe }), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Megaphone', label: t('tvd_go'), sub: t('tvd_go_s', { a: signed(DUEL_GAIN[DUEL_ROUNDS]) }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('tvd_no'), sub: t('tvd_no_s'), go: () => o.run({ t: 'tvduel', pick: -1 }) }] };
    if (!go) return;
  }
  while (on()) {
    const jab = x.jabs[x.at], n = x.at, all = duelPicks(x); let said = -1;
    yield { chap, who: them, talk: true, text: t('tvd_j' + jab), sound: 'voice', hint: n ? undefined : { face: castHtml('otto'), text: t('tvd_tip') }, ...pinWall(all.map((i) => 'quip:' + i), all.map((i): Pick => ({ icon: '', label: t('tvd_b' + i), go: () => { said = i; } })), land(s, s.player)) };
    if (said < 0) return;
    yield { shot: { k: 'question', what: 'one', id: 'quip:' + said, own: land(s, s.player) }, chap, who: me, talk: true, text: t('tvd_a' + said), sound: 'voice', ms: 2600 };
    if (!on()) return;
    o.run({ t: 'tvduel', pick: said });
    const good = said === jab;
    yield { shot: shot(good ? 'hit' : 'miss'), chap, who: good ? host : them, text: t((good ? 'tvd_hit' : 'tvd_miss') + (n % 3)), sound: good ? 'cheer' : 'boo', ms: 2400 };
  }
  if (x.at < DUEL_ROUNDS) return;
  const n = x.good.filter(Boolean).length, r = n === 5 ? 3 : n >= 3 ? 2 : n === 2 ? 1 : 0;
  yield { shot: shot('end'), chap, title: t('tvd_e' + r), text: t('tvd_r' + r, { n, a: signed(DUEL_GAIN[n]) }), sound: r > 1 ? 'triumph' : 'notify' };
})(), true);

// ---------- Mondlandung ----------
export const landFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.lander; if (!x || !landOpen(s)) return;
  const chap = t('lnd_place', { date: o.date() }), color = land(s, s.player).color, full = x.fuel, on = () => s.lander === x && landOpen(s);
  const shot = (what: LandShot['what'], y: Partial<LandShot> = {}): Shot => ({ k: 'lander', what, color, x: { rock: x.rock, pad: x.pad, x: x.x, y: x.y, vx: x.vx, vy: x.vy, way: [...x.way] }, ...y });
  const meter = () => ({ label: t('lnd_fuel'), v: (100 * x.fuel) / Math.max(1, full), text: String(x.fuel) });
  if (!x.way.length) {
    let go = false;
    yield { shot: shot('aim'), chap, text: t('lnd_in'), sound: fresh ? 'voice' : undefined, picks: [{ icon: 'Rocket', label: t('lnd_go'), sub: t('lnd_go_s', { a: LAND_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('lnd_no'), sub: t('lnd_no_s'), go: () => o.run({ t: 'lander', at: -1 }) }] };
    if (!go) return;
  }
  let quit = false, n = 0;
  while (on()) {
    const moves = landMoves(x), from = [x.x, x.y] as const; let at = -9;
    yield { shot: shot('aim', { moves }), chap, text: t(!x.fuel ? 'lnd_empty' : x.vy >= 2 ? 'lnd_fast' : 'lnd_pick'), meter: meter(), hint: x.way.length ? undefined : { face: castHtml('mara'), text: t('lnd_tip') }, picks: [...moves.map((m): Pick => ({ icon: '', bare: true, spot: landSpot(m.x, m.y), label: `${t('lnd_x' + (m.at % 3))}, ${t('lnd_y' + Math.floor(m.at / 3))}${m.down ? `, ${t('lnd_touch')}` : ''}`, go: () => { at = m.at; n = m.down; o.run({ t: 'lander', at: m.at }); } })), { icon: 'X', cls: 'quiet', label: t('lnd_stop'), sub: t('lnd_no_s'), go: () => { quit = true; o.run({ t: 'lander', at: -1 }); } }] };
    if (quit || at === -9) break;
    yield { shot: shot('fly', { from, at }), chap, text: t('lnd_f' + Math.floor(at / 3)), meter: meter(), sound: at < 6 ? 'jet' : undefined, ms: 950, hold: true };
  }
  if (on() || quit || !n) return;
  yield { shot: shot('end', { n }), chap, title: t('lnd_e' + n), text: t('lnd_r' + n, { a: LAND_STAB[n] }), sound: n === 3 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Schlussstein ----------
export const craneFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.crane; if (!x || !craneOpen(s)) return;
  const w = { w: t('wo_' + x.id) }, chap = t('crn_place', { date: o.date() }), color = land(s, s.player).color, on = () => s.crane === x && craneOpen(s);
  const shot = (what: CraneShot['what'], y: Partial<CraneShot> = {}): Shot => ({ k: 'crane', id: x.id, what, color, rows: [...x.rows], miss: x.miss, w: craneTop(x)[1], ...y });
  const meter = () => { const v = Math.round((100 * craneTop(x)[1]) / CRANE_WIDE); return { label: t('crn_wide'), v, text: `${v} %` }; };
  if (!x.rows.length && !x.miss) {
    let go = false;
    yield { shot: shot('drop', { hit: undefined }), chap, text: t('crn_in', w), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Building2', label: t('crn_go'), sub: t('crn_go_s', { a: CRANE_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('crn_no'), go: () => o.run({ t: 'crane', at: null }) }] };
    if (!go) return;
  }
  while (on()) {
    const n = x.rows.length, was = x.miss, [cx, wide] = craneTop(x), clock = { v: cx }; let at: number | null = null;
    yield { shot: shot('swing', { clock }), chap, tap: true, text: t(n === CRANE_ROWS - 1 ? 'crn_last' : 'crn_drop'), meter: meter(), hint: n || was ? undefined : { face: castHtml('otto'), text: t('crn_rule') }, picks: [{ icon: 'Hand', cls: 'say', label: t('crn_now'), sub: t('cdn_now_s'), go: () => { at = clock.v; o.run({ t: 'crane', at }); } }] };
    if (at === null) return;
    const hit = x.miss > was ? 'miss' : craneTop(x)[1] === wide ? 'perfect' : 'ok';
    yield { shot: shot('drop', { at, w: wide, hit }), chap, text: t(`crn_${hit}${(n + was) % 2}`), meter: meter(), sound: hit === 'perfect' ? 'flash' : hit === 'miss' ? 'boo' : 'click', ms: 1700 };
  }
  if (x.rows.length < CRANE_ROWS && !x.miss) return;
  const n = craneStars(x);
  yield { shot: shot('end', { n }), chap: `${t('wo_' + x.id)}, ${o.date()}`, text: `${n ? t('crn_top_' + x.id) + ' ' : ''}${t('crn_r' + n, { a: CRANE_STAB[n], ...w })}`, sound: n ? 'triumph' : 'cheer' };
})(), true);

// ---------- Friedensfoto ----------
export const photoFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.photo; if (!x || !photoOpen(s)) return;
  const c = o.name(x.foe), site = x.site || '', chap = t('pho_place' + site, { date: o.date() }), on = () => s.photo === x && photoOpen(s), faces = (i: number) => photoFaces(x.seed, i, x.at[i]);
  const shot = (what: PhotoShot['what'], pic: number, y: Partial<PhotoShot> = {}): Shot => ({ k: 'photo', what, site: x.site, own: land(s, s.player), foe: land(s, x.foe), seed: x.seed, pic, at: x.at[pic], names: [summitName(s, s.player), summitName(s, x.foe)], stars: x.at.map((_, i) => photoStars(faces(i))), ...y });
  if (!x.at.length) {
    let go = false;
    yield { shot: shot('pose', 0), chap, text: t('pho_in' + site, { c }), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Eye', label: t('pho_go'), sub: t('pho_go_s', { a: PHOTO_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('pho_no'), go: () => o.run({ t: 'photo', at: -1 }) }] };
    if (!go) return;
  }
  while (on()) {
    const i = x.at.length, clock = { v: 0 }; let done = false;
    yield { shot: shot('aim', i, { clock }), chap, tap: true, text: t(i === PHOTO_SHOTS - 1 ? 'pho_last' : i ? 'pho_more' : 'pho_wait'), hint: i ? undefined : { face: castHtml('emil'), text: t('pho_rule') }, picks: [{ icon: 'Eye', cls: 'say', label: t('pho_now'), sub: t('cdn_now_s'), go: () => { done = true; o.run({ t: 'photo', at: clock.v }); } }] };
    if (!done) return;
    const f = faces(i), off = f.flatMap((k, who) => (k ? [t(`pho_f${who}${k}${who === 3 ? site : ''}`)] : []));
    yield { shot: shot('print', i), chap, text: off.length ? `${t('pho_n', { n: faces(i).filter((k) => !k).length })} ${off.join(' ')}` : t('pho_all' + site), sound: off.length ? 'flash' : 'cheer', ms: 4200 };
  }
  if (!x.at.length) return;
  const i = photoBest(x), n = photoStars(faces(i));
  yield { shot: shot('end', i, { head: t('pho_h' + n) }), chap: t('pho_paper'), text: t('pho_r' + n, { a: PHOTO_STAB[n], b: PHOTO_REL[n], c }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Bündnisflagge ----------
export const crestFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.crest; if (!x || !crestOpen(s)) return;
  const c = o.name(x.foe), chap = t('cst_place', { date: o.date() }), who = guest(o, x.foe), on = () => s.crest === x && crestOpen(s);
  const shot = (what: CrestShot['what'], y: Partial<CrestShot> = {}): Shot => ({ k: 'crest', what, own: land(s, s.player), foe: land(s, x.foe), pick: [...x.pick], ...y });
  if (!x.pick.length) {
    let go = false;
    yield { shot: shot('plan'), chap, text: t('cst_in', { c }), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Flag', label: t('cst_go'), sub: t('cst_go_s', { b: CREST_REL[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('cst_no'), go: () => o.run({ t: 'crest', v: -1 }) }] };
    if (!go) return;
  }
  while (on()) {
    const i = x.pick.length, wish = crestWish(x.seed, i), key = 'psm'[i]; let v = -1;
    const take = (n: number) => () => { v = n; o.run({ t: 'crest', v: n }); };
    yield { shot: shot(i < 2 ? 'plan' : 'cloth'), chap: `${chap} · ${i + 1} / 3`, who, text: t(`cst_w${key}${wish}`), hint: i ? undefined : { face: castHtml('otto'), text: t('cst_rule') }, picks: Array.from({ length: CREST_PARTS[i] }, (_, n): Pick => i < 2 ? { icon: '', bare: true, spot: crestSpot(n), label: t(`cst_${key}${n}`), go: take(n) } : { icon: 'Feather', label: t(`cst_m${n}`), go: take(n) }) };
    if (v < 0) return;
    if (i < 2) yield { shot: shot('cloth'), chap, who, text: t((v === wish ? 'cst_yes' : 'cst_hm') + i), sound: v === wish ? 'cheer' : 'click', ms: 2600 };
  }
  if (x.pick.length < 3) return;
  const n = crestHits(x);
  yield { shot: shot('end', { motto: t('cst_m' + x.pick[2]), n }), chap: t('cst_day'), text: t('cst_r' + n, { a: CREST_STAB[n], b: CREST_REL[n], c }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Kunstschätze retten ----------
export const museumFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.museum; if (!x || !museumOpen(s)) return;
  const kit = x.kit ? '_1' : '', c = o.name(x.foe), city = s.cities![x.city][lang()], chap = t('mus_place' + kit, { city, date: o.date() }), hearts = museumHearts(x.seed), on = () => s.museum === x && museumOpen(s);
  let pack = 0, outs = 0, go = false, say = t('mus_look' + kit);
  const shot = (what: MuseumShot['what'], y: Partial<MuseumShot> = {}): Shot => ({ k: 'museum', kit: x.kit, what, hearts, pack, foe: land(s, x.foe), ...y });
  yield { shot: shot('look'), chap, text: t('mus_in' + kit, { city }), sound: fresh ? 'curtain' : undefined, picks: [{ icon: x.kit ? 'Ship' : 'Truck', label: t('mus_go'), sub: t('mus_go_s', { a: MUSEUM_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('mus_no'), go: () => o.run({ t: 'museum', pack: -1 }) }] };
  if (!go) return;
  go = false;
  for (let first = true; on() && !go; first = false) {
    let hit = -1; const free = MUSEUM_ROOM - museumRoom(pack), worth = museumWorth(hearts, pack);
    yield { shot: shot('look'), chap, text: say, hint: first ? { face: castHtml('mara'), text: t('mus_rule' + kit, { n: MUSEUM_ROOM }) } : undefined, picks: [...Array.from({ length: MUSEUM_N }, (_, i): Pick => ({ icon: '', bare: true, spot: museumSpot(i), label: t('mus_i', { x: t('mus_x' + i + kit), h: hearts[i], n: MUSEUM_SIZE[i] }), go: () => { hit = i; } })), { icon: x.kit ? 'Ship' : 'Truck', label: t('mus_drive' + kit), sub: t('mus_load', { h: worth, n: free }), off: !pack, go: () => { go = true; } }] };
    if (go || hit < 0) break;
    if (pack >> hit & 1) { pack &= ~(1 << hit); say = t(oneOf('mus_out', 3, outs++) + kit); } else if (MUSEUM_SIZE[hit] > free) say = t('mus_full' + kit, { x: t('mus_x' + hit + kit), n: MUSEUM_SIZE[hit] }); else { pack |= 1 << hit; say = t('mus_c' + hit + kit); }
  }
  if (!go || !on()) return;
  o.run({ t: 'museum', pack }); const n = museumStars(hearts, pack);
  yield { shot: shot('drive'), chap, text: t('mus_way' + kit), sound: x.kit ? 'curtain' : 'jet', ms: 2600 };
  yield { shot: shot('end', { n }), chap: t('mus_day' + kit, { city }), title: t('mus_sum', { h: museumWorth(hearts, pack), m: museumBest(hearts) }), text: t('mus_r' + n + kit, { a: MUSEUM_STAB[n], b: MUSEUM_REL[n], c, city }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Raketenabwehr ----------
export const salvoFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.salvo; if (!x || !salvoOpen(s)) return;
  const n = { city: s.cities![x.city][lang()], c: o.name(x.by) }, chap = t('slv_place', { ...n, date: o.date() }), on = () => s.salvo === x && salvoOpen(s), more = mods(s, s.player).shield > 0 ? 0.1 : 0;
  const state = (): number[] => Array.from({ length: SALVO_LANES }, (_, l) => +x.shots.some((v, i) => v !== l && salvoPath(x.seed, i).lane === l));
  const shot = (what: SalvoShot['what'], i: number, y: Partial<SalvoShot> = {}): Shot => ({ k: 'salvo', what, seed: x.seed, i, more, state: state(), ...y });
  if (!x.shots.length) {
    let go = false;
    yield { shot: shot('look', 0), chap, text: t('slv_in', n), sound: fresh ? 'alarm' : undefined, picks: [{ icon: 'Crosshair', label: t('slv_go'), sub: t('slv_go_s', { a: SALVO_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('slv_no'), go: () => o.run({ t: 'salvo', at: -1 }) }] };
    if (!go) return;
  }
  while (on() && x.shots.length < SALVO_N) {
    const i = x.shots.length, p = salvoPath(x.seed, i); let at = -1;
    yield { shot: shot('look', i), chap, text: t('slv_q' + i), hint: { face: castHtml('otto'), text: t('slv_h' + i) }, picks: Array.from({ length: SALVO_LANES }, (_, l): Pick => ({ icon: '', bare: true, spot: salvoSpot(l), label: t('slv_f', { x: t('slv_b' + l) }), go: () => { at = l; } })) };
    if (at < 0 || !on()) return;
    const before = state(); o.run({ t: 'salvo', at });
    yield { shot: shot('fire', i, { at, state: before }), chap, text: at === p.lane ? t('slv_hit' + i) : t(Math.abs(at - p.lane) === 1 ? 'slv_near' : 'slv_miss', { x: t('slv_b' + p.lane) }), sound: 'jet', ms: 3400 };
  }
  if (x.shots.length < SALVO_N) return;
  const k = salvoHits(x);
  yield { shot: shot('end', 2, { n: k }), chap: t('slv_day', n), text: t('slv_r' + k, { a: SALVO_STAB[k], ...n }), sound: k > 1 ? 'triumph' : 'peace' };
})(), true);

// ---------- Zerschnittener Bauplan ----------
export const shredFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.shred; if (!x || !shredOpen(s)) return;
  const kit = x.kit ? '_1' : '', chap = t('shr_place' + kit, { date: o.date() }), on = () => s.shred === x && shredOpen(s), fits = () => x.order.filter((v, i) => i > 0 && v === x.order[i - 1] + 1).length;
  const shot = (what: ShredShot['what'], y: Partial<ShredShot> = {}): Shot => ({ k: 'shred', kit: x.kit, what, plan: x.plan, order: [...x.order], held: -1, ...y });
  if (!x.n) {
    let go = false;
    yield { shot: shot('desk'), chap, text: t('shr_in' + kit), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'ArrowLeftRight', label: t('shr_go'), sub: t('shr_go_s', { a: SHRED_JUMP[3] * 100 }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('shr_no'), go: () => o.run({ t: 'shred', a: -1, b: -1 }) }] };
    if (!go) return;
  }
  let held = -1, was: number[] | undefined, say = t('shr_look'), first = true;
  while (on()) {
    let at = -1; const now = held, stuck = x.n >= x.par + SHRED_SPARE[1] + 1; // wer hängt, bekommt Hilfe
    const goal = x.n >= x.par ? x.order.findIndex((v, i) => v !== i) : -1, pair = [goal, x.order.indexOf(goal)], rat = goal >= 0 && (now < 0 || pair.includes(now)) ? t('tp_two', { a: t('shr_f', { n: (now < 0 ? goal : now) + 1 }), b: t('shr_f', { n: pair[now === pair[1] ? 0 : 1] + 1 }) }) : '';
    yield { shot: shot('desk', { held, was }), chap, text: now < 0 ? `${say} ${t('shr_n', { n: x.n })}` : t(x.n ? inTurn('shr_held1', 4, x.n) : 'shr_held'), hint: first ? { face: castHtml('mara'), text: t('shr_tip' + kit) } : advice('mara', rat), picks: [...Array.from({ length: SHRED_N }, (_, i): Pick => ({ icon: '', bare: true, spot: shredSpot(i), label: t('shr_f', { n: i + 1 }), go: () => { at = i; } })), ...(stuck ? [{ icon: 'Hand', label: t('shr_help'), go: () => { at = SHRED_N; } }] : [])] };
    if (at < 0 || !on()) return;
    first = false; was = undefined;
    if (at === SHRED_N) { was = [...x.order]; for (let i = 0; i < SHRED_N && on(); i++) if (x.order[i] !== i) o.run({ t: 'shred', a: i, b: x.order.indexOf(i) }); break; }
    if (now < 0) held = at; else if (now === at) held = -1; else { const old = fits(); was = [...x.order]; o.run({ t: 'shred', a: now, b: at }); held = -1; say = t(fits() > old + 1 ? 'shr_two' : inTurn(fits() > old ? 'shr_yes' : fits() < old ? 'shr_bad' : 'shr_hm', 4, x.n)); }
  }
  if (x.order.some((v, i) => v !== i)) return;
  const k = shredStars(x), n = { x: t('shr_p' + x.plan + kit), a: SHRED_JUMP[k] * 100, n: x.n, p: x.par };
  yield { shot: shot('desk', { was }), chap, text: t('shr_done'), sound: 'note3', ms: 2200 };
  yield { shot: shot('end', { n: k }), chap: t('shr_day' + kit), text: t('shr_r' + k + kit, n), sound: k > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Wer war am Schreibtisch? ----------
export const coonFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.coon; if (!x || !coonOpen(s)) return;
  const w = x.who ? '_' + x.who : '', chap = (k: string) => t('coo_' + k, { n: Math.min(COON_N, x.picks.length + 1) }), on = () => s.coon === x && coonOpen(s), shot = (what: CoonShot['what'], desk: readonly number[], y: Partial<CoonShot> = {}): Shot => ({ k: 'coon', what, desk, who: x.who, ...y });
  if (!x.picks.length) {
    let go = false;
    yield { shot: shot('eve', coonDesk(x.seed, 0).was), chap: t('coo_place', { date: o.date() }), text: t('coo_in'), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Eye', label: t('coo_go'), sub: t('coo_go_s', { a: COON_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('coo_no'), go: () => o.run({ t: 'coon', at: -1 }) }] };
    if (!go) return;
  }
  while (on() && x.picks.length < COON_N) {
    const i = x.picks.length, d = coonDesk(x.seed, i); let at = -1;
    yield { shot: shot('eve', d.was), chap: chap('eve'), text: t('coo_look' + i), ms: 8000 };
    yield { shot: shot('night', d.was), chap: chap('night'), text: t('coo_dark' + i + w), ms: 3200, sound: 'move' };
    yield { shot: shot('morning', d.now), chap: chap('day'), text: t('coo_q' + i), hint: i ? undefined : { face: castHtml('emil'), text: t('coo_tip') }, picks: Array.from({ length: COON_SPOTS }, (_, l): Pick => ({ icon: '', bare: true, spot: coonSpot(l), label: t('coo_f', { r: Math.floor(l / 5) + 1, n: (l % 5) + 1 }), go: () => { at = l; } })) };
    if (at < 0 || !on()) return;
    const last = i === COON_N - 1; o.run({ t: 'coon', at }); const good = d.ok.includes(at), what = { x: t('coo_x' + d.was[d.ok[0]]), y: t('coo_x' + d.now[d.ok[0]]) };
    yield { shot: shot('show', i ? d.now : d.was, { ok: d.ok, at }), chap: t('coo_day', { n: i + 1 }), text: `${t(good ? 'coo_yes' : 'coo_nope')} ${t('coo_a' + i, what)}`, sound: good ? 'note3' : 'deny', ms: 4600 };
    if (last) { const n = coonHits(x); yield { shot: shot('end', [], { n }), chap: t('coo_roof' + w), title: t('coo_sum' + w), text: t('coo_r' + n + w, { a: COON_STAB[n], g: o.fmt(coonPay(s, n)) }), sound: n > 1 ? 'triumph' : 'cheer' }; }
  }
})(), true);

// ---------- Jungfernfahrt ----------
export const trainFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.train; if (!x || !trainOpen(s)) return;
  const w = { c: o.name(x.c) }, chap = t('trn_place', { date: o.date() }), on = () => s.train === x && trainOpen(s), color = land(s, s.player).color, goal = land(s, x.c).color;
  const shot = (what: TrainShot['what'], y: Partial<TrainShot> = {}): Shot => ({ k: 'train', what, yard: x.yard, color, goal, ...y });
  if (!x.n) {
    let go = false;
    yield { shot: shot('yard'), chap, title: t('trn_t'), text: t('trn_in', w), sound: fresh ? 'triumph' : undefined, picks: [{ icon: 'TrainFront', label: t('trn_go'), sub: t('trn_go_s', { a: TRAIN_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('trn_no'), go: () => o.run({ t: 'train', from: -1, to: 0 }) }] };
    if (!go) return;
  }
  let held = -1, moved: [number, number] | undefined, say = t('trn_look'), first = true, team = false; const fit = () => { const l = x.yard[0], i = l.findIndex((v, k) => v !== k); return i < 0 ? l.length : i; };
  while (on()) {
    let at = -1; const now = held, best = x.n >= x.par ? yardTip(x.yard) : null, rat = best && (now < 0 || now === best[0]) ? best : null;
    yield { shot: shot('yard', { held, moved }), chap, text: now < 0 ? `${say} ${t('trn_n', { n: x.n })}` : t('trn_held', { v: x.yard[now].at(-1)! + 1 }), hint: first ? { face: castHtml('otto'), text: t('trn_tip') } : advice('otto', rat ? t('tp_two', { a: t('trn_f' + rat[0]), b: t('trn_f' + rat[1]) }) : ''), sound: moved ? 'move' : undefined, picks: [...[0, 1, 2].map((i): Pick => ({ icon: '', bare: true, spot: trainSpot(i), label: t('trn_f' + i), go: () => { at = i; } })), ...(x.n > x.par + TRAIN_SPARE[1] ? [{ icon: 'Hand', label: t('trn_help'), go: () => { at = 3; } }] : [])] };
    if (at < 0 || !on()) return;
    first = false; moved = undefined;
    if (at === 3) { team = true; o.run({ t: 'train', from: -1, to: 0 }); break; }
    if (now < 0) { if (x.yard[at].length) held = at; else say = t('trn_empty'); }
    else if (now === at) { held = -1; say = t('trn_back'); }
    else { const old = fit(); moved = [now, at]; o.run({ t: 'train', from: now, to: at }); held = -1; say = t(fit() > old ? 'trn_yes' : fit() < old ? 'trn_off' : at ? 'trn_park' : 'trn_bad'); }
  }
  const n = team ? 1 : trainStars(x); if (!team && x.yard[0].length < 5) return;
  yield { shot: shot('yard', { yard: [[0, 1, 2, 3, 4], [], []], moved, done: true }), chap, text: t('trn_done'), sound: 'note3', ms: 2600 };
  yield { shot: shot('end', { n }), chap: t('trn_off_t', w), title: t('trn_bye'), text: t('trn_r' + n, { ...w, a: TRAIN_STAB[n], b: n * TRAIN_LIKE, n: x.n }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Hochwasser ----------
export const boatFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.boat; if (!x || !boatOpen(s)) return;
  const kit = x.kit ? '_1' : '', chap = t('bot_place' + kit, { date: o.date() }), on = () => s.boat === x && boatOpen(s), shot = (what: BoatShot['what'], y: Partial<BoatShot> = {}): Shot => ({ k: 'boat', kit: x.kit, what, x: { ...x, got: [...x.got], gone: [...x.gone] }, ...y });
  if (!x.clock) {
    let go = false;
    yield { shot: shot('town'), chap, text: t('bot_in' + kit), sound: fresh ? (kit ? 'curtain' : 'alarm') : undefined, picks: [{ icon: 'LifeBuoy', label: t('bot_go' + kit), sub: t('bot_go_s' + kit, { a: BOAT_STAB[3], n: BOAT_N }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('bot_no' + kit), go: () => o.run({ t: 'boat', at: -1 }) }] };
    if (!go) return;
  }
  let first = true, say = t('bot_look' + kit);
  while (on()) {
    let at = -1;
    yield { shot: shot('town', { ask: true }), chap, text: say, hint: first ? { face: castHtml('mara'), text: t('bot_tip' + kit) } : undefined, picks: x.at.flatMap((k, i): Pick[] => (x.got.includes(i) || x.gone.includes(i) ? [] : [{ icon: '', bare: true, spot: boatSpot(k), label: t('bot_f' + kit, { n: x.left[i] - x.clock, m: boatWay(x.pos, k) }), go: () => { at = i; } }])) };
    if (at < 0 || !on()) return;
    first = false; const from = x.pos, lost = x.gone.length; o.run({ t: 'boat', at }); const ok = x.got.includes(at), late = x.gone.length - lost - (ok ? 0 : 1);
    yield { shot: shot('town', { from, ok }), chap, text: `${t((ok ? 'bot_yes' + (at % 3) : 'bot_late') + kit)}${late ? ' ' + t('bot_fish' + kit) : ''}`, sound: ok ? 'note3' : 'deny', ms: ok && !late ? 2600 : 3800 };
    say = t(ok ? (kit ? 'bot_ice' : 'bot_next') + (x.got.length % 4 || '') : 'bot_hurry');
  }
  if (x.got.length + x.gone.length < BOAT_N) return;
  const n = boatStars(x.got.length);
  yield { shot: shot('end', { n }), chap: t('bot_after' + kit), title: t('bot_sum' + kit), text: t('bot_r' + n + kit, { a: BOAT_STAB[n], n: x.got.length }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Erfinderwerkstatt ----------
export const cogsFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.cogs; if (!x || !cogOpen(s)) return;
  const l = cogOrder(x.seed), kit = x.kit ? '_1' : '', chap = t('cog_place' + kit, { date: o.date() }), on = () => s.cogs === x && cogOpen(s), shot = (what: CogShot['what'], y: Partial<CogShot> = {}): Shot => ({ k: 'cogs', kit: x.kit, what, seed: x.seed, step: x.step, ...y }), pay = [0, 1, 2, 3].map((n) => o.fmt(cogPay(s, n)));
  if (!x.step && !x.miss) {
    let go = false;
    yield { shot: shot('bench'), chap, text: t('cog_in' + kit, { x: t('tech_' + x.tech) }), sound: fresh ? 'curtain' : undefined, picks: [{ icon: x.kit ? 'Flame' : 'Cog', label: t('cog_go' + kit), sub: t('cog_go_s' + kit, { g: pay[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('cog_no' + kit), go: () => o.run({ t: 'cogs', at: -1 }) }] };
    if (!go) return;
  }
  let first = true;
  while (on()) {
    let at = -1; const i = x.step, gone = l.slice(0, i);
    yield { shot: shot('bench', { bad: [...x.bad] }), chap, text: t((i === COG_N - 1 ? 'cog_last' : first ? 'cog_look' : 'cog_next') + kit, { n: COG_N - i }), hint: first ? { face: castHtml('emil'), text: t('cog_tip' + kit) } : undefined, picks: COG_R.flatMap((_, k): Pick[] => (gone.includes(k) || x.bad.includes(k) ? [] : [{ icon: '', bare: true, spot: cogSpot(k), label: t('cog_f' + kit, { n: k + 1 }), go: () => { at = k; } }])) };
    if (at < 0 || !on()) return;
    first = false; o.run({ t: 'cogs', at }); const ok = x.step > i;
    yield { shot: shot('bench', { put: at, ok }), chap, text: t((ok ? (x.step === COG_N ? 'cog_run' : 'cog_yes' + (i % 3)) : oneOf(COG_R[at] > COG_R[l[i]] ? 'cog_big' : 'cog_small', 2, x.miss + 1)) + kit), sound: ok ? 'note3' : 'deny', ms: x.step === COG_N ? 3000 : ok ? 1700 : 2600 };
  }
  if (x.step < COG_N) return;
  const n = cogStars(x.miss);
  yield { shot: shot('end', { n }), chap: t('cog_show' + kit), title: t('cog_sum' + kit), text: t('cog_r' + n + kit, { a: COG_STAB[n], g: pay[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Spürhund Bello ----------
export const dogFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.dog; if (!x || !dogOpen(s)) return;
  const kit = x.kit ? '_1' : '', chap = t('dog_place' + kit, { date: o.date() }), on = () => s.dog === x && dogOpen(s), shot = (what: DogShot['what'], y: Partial<DogShot> = {}): Shot => ({ k: 'dog', kit: x.kit, what, at: x.at, seen: [...x.seen], ...y });
  if (!x.seen.length) {
    let go = false;
    yield { shot: shot('wood'), chap, text: t('dog_in' + kit), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'PawPrint', label: t('dog_go'), sub: t('dog_go_s', { a: DOG_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('dog_no'), go: () => o.run({ t: 'dog', at: -1 }) }] };
    if (!go) return;
  }
  let first = true;
  while (on()) {
    let at = -1; const help = x.seen.length > 3, was = x.seen.at(-1) ?? -1; // ab dem fünften Versuch zeichnet Emil ein, was noch infrage kommt
    yield { shot: shot('wood', help ? { maybe: dogMaybe(x) } : {}), chap, text: t(help ? 'dog_map' : first ? 'dog_look' + kit : 'dog_next', { n: x.seen.length + 1 }), hint: first ? { face: castHtml('mara'), text: t('dog_tip') } : undefined, picks: Array.from({ length: DOG_CELLS }, (_, k) => k).filter((k) => !x.seen.includes(k)).map((k): Pick => ({ icon: '', bare: true, spot: dogCell(k), label: t('dog_f', { r: Math.floor(k / DOG_W) + 1, n: (k % DOG_W) + 1 }), go: () => { at = k; } })) };
    if (at < 0 || !on()) return;
    first = false; o.run({ t: 'dog', at }); const found = at === x.at, n = dogFar(at, x.at), old = was < 0 ? 99 : dogFar(was, x.at);
    yield { shot: shot('wood', { from: was, found }), chap, text: found ? t('dog_found' + kit) : `${t(n === 1 ? 'dog_one' : 'dog_far', { n })} ${t(n < 3 ? 'dog_hot' : was < 0 ? 'dog_nose' : n < old ? 'dog_warm' : 'dog_cold')}`, sound: found ? 'cheer' : n < old ? 'note2' : 'note1', ms: found ? 3200 : 2500 };
  }
  const hit = x.seen.at(-1) === x.at; if (!hit && x.seen.length < 9) return;
  if (!hit) yield { shot: shot('wood', { seen: [...x.seen, x.at], from: x.seen.at(-1), found: true }), chap, text: t('dog_self'), sound: 'cheer', ms: 3600 };
  const n = hit ? dogStars(x.seen.length) : 1;
  yield { shot: shot('end', { n }), chap: t('dog_camp' + kit), title: t('dog_sum'), text: t('dog_r' + n + kit, { a: DOG_STAB[n], n: x.seen.length }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Sockensalat ----------
export const sockFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.sock; if (!x || !sockOpen(s)) return;
  const kit = x.kit ? '_1' : '', chap = t('sck_place', { date: o.date() }), on = () => s.sock === x && sockOpen(s), shot = (y: Partial<SockShot> = {}): Shot => ({ k: 'sock', kit: x.kit, what: 'room', lay: x.lay, won: [...x.won], open: x.open < 0 ? [] : [x.open], color: land(s, s.player).color, ...y });
  if (!x.tries && x.open < 0) {
    let go = false;
    yield { shot: shot(), chap, text: t('sck_in' + kit), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Footprints', label: t('sck_go'), sub: t('sck_go_s', { a: SOCK_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('sck_no'), go: () => o.run({ t: 'sock', at: -1 }) }] };
    if (!go) return;
  }
  let first = true;
  while (on()) {
    let at = -1; const half = x.open;
    yield { shot: shot(half < 0 ? {} : { fresh: half }), chap, text: half < 0 ? t(first ? 'sck_look' + kit : 'sck_next', { n: x.tries + 1, m: SOCK_PAIRS - x.won.length }) : t('sck_two', { x: t('sck_p' + x.lay[half]) }), hint: first ? { face: castHtml('mara'), text: t('sck_tip' + kit) } : undefined, picks: Array.from({ length: SOCK_DOORS }, (_, k) => k).filter((k) => k !== half && !x.won.includes(x.lay[k])).map((k): Pick => ({ icon: '', bare: true, spot: sockDoor(k), label: t('sck_d', { n: k + 1 }), go: () => { at = k; } })) };
    if (at < 0 || !on()) return;
    first = false; o.run({ t: 'sock', at }); if (half < 0) continue;
    const hit = x.lay[half] === x.lay[at];
    yield { shot: shot({ open: [half, at], fresh: at }), chap, text: hit ? t('sck_hit' + (x.won.length % 6) + (x.won.length % 6 === 1 ? kit : ''), { x: t('sck_p' + x.lay[at]) }) : t('sck_miss', { x: t('sck_p' + x.lay[half]), y: t('sck_p' + x.lay[at]) }), sound: hit ? 'note2' : 'note1', ms: hit ? 1900 : 2600 };
  }
  const all = x.won.length === SOCK_PAIRS; if (!all && x.tries < SOCK_MAX) return;
  if (!all) yield { shot: shot({ won: [...x.won, ...x.lay.filter((v, i) => x.lay.indexOf(v) === i && !x.won.includes(v))] }), chap, text: t('sck_self' + kit), sound: 'cheer', ms: 3600 };
  const n = all ? sockStars(x.tries) : 1;
  yield { shot: shot({ what: 'end', n }), chap: t('sck_pitch' + kit), title: t('sck_sum' + kit), text: t('sck_r' + n + kit, { a: SOCK_STAB[n], n: x.tries }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Leuchtturm im Sturm ----------
export const lampFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.lamp; if (!x || !lampOpen(s)) return;
  const kit = x.kit ? '_1' : '', chap = t('lmp_place' + kit, { date: o.date() }), on = () => s.lamp === x && lampOpen(s), shot = (y: Partial<LampShot> = {}): Shot => ({ k: 'lamp', kit: x.kit, what: 'sea', sea: [...x.sea], row: x.row, saved: Math.min(x.round, LAMP_ROUNDS - 1), color: land(s, s.player).color, ...y });
  if (!x.turns && !x.round) {
    let go = false;
    yield { shot: shot(), chap, text: t('lmp_in' + kit), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Lightbulb', label: t('lmp_go'), sub: t('lmp_go_s', { a: LAMP_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('lmp_no' + kit), go: () => o.run({ t: 'lamp', at: -1 }) }] };
    if (!go) return;
  }
  let first = true, last: number | undefined;
  while (on()) {
    let at = -1; const round = x.round, left = x.best + LAMP_SPARE - x.turns, fix = x.turns > x.best ? lampFix(x)?.[0] : undefined, mirror = (k: number): string => t('lmp_f', { r: Math.floor(k / LAMP_W) + 1, n: (k % LAMP_W) + 1 });
    yield { shot: shot({ turn: last }), chap: `${chap}, ${t('lmp_ship' + kit, { n: round + 1, m: LAMP_ROUNDS })}`, text: t(last === undefined ? (first ? 'lmp_look' : 'lmp_new' + round) + kit : left < 4 ? kit ? oneOf('lmp_dim', 3, 3 - left) : oneOf('lmp_late', 6, 3 - left + (round % 2) * 3) : oneOf(kit ? 'lmp_show' : 'lmp_next', kit ? 4 : 8, x.turns + round * 3), { n: left }), hint: first ? { face: castHtml('otto'), text: t('lmp_tip' + kit) } : advice('otto', fix === undefined ? '' : mirror(fix)), picks: x.sea.flatMap((v, k): Pick[] => (v === 1 || v === 2 ? [{ icon: '', bare: true, spot: lampCell(k), label: mirror(k), go: () => { at = k; } }] : [])) };
    if (at < 0 || !on()) return;
    first = false; last = at; const sea = lampTurn(x.sea, [at]), row = x.row; o.run({ t: 'lamp', at }); if (x.round === round) continue;
    const hit = lampRay({ sea, row }).hit; last = undefined;
    if (!hit) yield { shot: shot({ sea, row, turn: at, saved: round }), chap, text: t(oneOf('lmp_help', 3, round) + kit), sound: 'note1', ms: 2800 };
    yield { shot: shot({ sea: hit ? sea : lampTurn(sea, lampFix({ sea, row }) ?? []), row, turn: at, saved: round }), chap, text: t('lmp_hit' + round + kit), sound: 'cheer', ms: 3000 };
  }
  if (x.round < LAMP_ROUNDS) return;
  const n = lampStars(x.over);
  yield { shot: shot({ what: 'end', n }), chap: t('lmp_port' + kit), title: t('lmp_sum' + kit), text: t('lmp_r' + n + kit, { a: LAMP_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Die alte Schatzkarte ----------
export function questPic(s: GameState, c: number, at: number, y: Partial<QuestShot> = {}): Shot { return { k: 'quest', what: 'map', shape: questShape(s, c), wide: questWide(Math.floor(s.countries[c].capital / s.W), s.H), at, ...y }; }
export const questFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.quest; if (!x || !questOpen(s)) return;
  const chap = t('qst_place', { date: o.date() }), on = () => s.quest === x && questOpen(s);
  if (!x.at && !x.faults) {
    let go = false;
    yield { shot: { k: 'quest', what: 'map', shape: [], wide: 1, at: 0 }, chap, text: t('qst_in'), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'MapPin', label: t('qst_go'), sub: t('qst_go_s', { a: QUEST_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('qst_no'), go: () => o.run({ t: 'quest', pick: -1 }) }] };
    if (!go) return;
  }
  let first = true, wrong = -1, from = x.at ? x.stops[x.at - 1].c : s.player;
  while (on()) {
    let act = -1; const at = x.at, { c, opts } = x.stops[at], near = s.stats[c].neighbors.filter((k) => s.countries[k].alive).slice(0, 3).map((k) => o.name(k)), city = capital(o, c);
    const clues = [t('qst_h1', { k: t('cont_' + s.countries[c].continent), l: city.slice(0, 1).toUpperCase(), n: city.length }), t(near.length ? 'qst_h2' : 'qst_h2_sea', { x: near.join(', ') })].slice(0, x.hint).join(' ');
    yield { shot: questPic(s, c, at), chap: `${chap}, ${t('qst_note', { n: at + 1, m: QUEST_STOPS })}`, text: `${wrong < 0 ? t('qst_ask' + at) : t('qst_bad', { c: o.name(wrong) })}${clues ? ' ' + clues : ''}`, hint: first ? { face: castHtml('emil'), text: t('qst_tip') } : undefined, picks: [...opts.map((k): Pick => ({ icon: '', svg: flagHtml(s.countries[k]), label: o.name(k), off: x.bad.includes(k), go: () => { act = k; } })), { icon: 'Lightbulb', cls: 'quiet', label: t('qst_hint'), sub: t('qst_hint_s', { n: QUEST_HINTS - x.hint }), off: x.hint >= QUEST_HINTS, go: () => { act = -2; } }] };
    if (act === -1 || !on()) return;
    first = false; o.run({ t: 'quest', pick: act }); wrong = act >= 0 && act !== c ? act : -1; if (act !== c) continue;
    yield { shot: questPic(s, c, at, { fill: s.countries[c].color }), chap, text: `${o.name(c)}! ${t('qst_ok' + at)}`, sound: 'cheer', ms: 2800 };
    yield { shot: globe(s, from, c), chap: t('qst_trip'), text: t('qst_fly' + at, { x: city }), ms: 4600 };
    from = c;
  }
  if (x.at < QUEST_STOPS) return;
  const n = questStars(x.faults);
  yield { shot: { k: 'quest', what: 'end', shape: [], wide: 1, at: QUEST_STOPS, n }, chap: t('qst_beach'), title: t('qst_sum'), text: t('qst_r' + n, { a: QUEST_STAB[n], g: o.fmt(questGold(s, n)) }), sound: 'triumph' };
})(), true);

// ---------- Putschnacht ----------
/** Ausgang der Nacht, auch für alle, die über die Karte entschieden haben */
function* coupEnd(o: Studio, how: 'won' | 'lost' | 'deal'): Script {
  const color = land(o.s(), o.s().player).color, what: PalaceShot['what'] = how === 'won' ? 'flowers' : how === 'lost' ? 'junta' : 'leave', text = t('pun_' + how);
  yield { shot: { k: 'palace', what, color }, chap: t('pun_dawn', { date: o.date() }), title: t(`pun_${how}_t`), text, ms: long(text) + 600, sound: how === 'won' ? 'triumph' : how === 'lost' ? 'loss' : 'note1' };
}
export const coupFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), p = s.player; if (!coupNight(s)) return;
  const x = s.coup, chap = t('pun_place', { date: o.date() }), color = land(s, p).color, pic = (what: PalaceShot['what']): Shot => ({ k: 'palace', what, color }), pct = (v: number) => Math.round(v * 100);
  if (fresh) yield { shot: grand(s, 'putschnight'), chap, title: t('pu_night'), text: t('pun_1'), ms: long(t('pun_1')), sound: 'alarm' };
  let act: CoupNight | '' = ''; const pick = (id: CoupNight, icon: string, sub: string): Pick => ({ icon, label: t('pu_' + id), sub, go: () => { act = id; } });
  yield { chap, text: t('pun_2'), hint: { face: castHtml('otto'), text: t('pu_lose', { fx: fxText(JUNTA_FX) }) }, ...pinWall(['night:radio', 'night:guard', 'night:deal'], [
    pick('radio', 'Megaphone', t('pu_s_radio', { n: pct(coupChance(s, 'radio')) })), pick('guard', 'Shield', t('pu_s_guard', { n: pct(coupChance(s, 'guard')), v: pct(coupGuard(s)) })), pick('deal', 'Handshake', t('pu_s_deal', { v: o.fmt(coupDeal(s)), n: -DEAL_STAB }))], land(s, p)) };
  const how = act as CoupNight | ''; if (!how || s.coup !== x || !coupNight(s)) return;
  if (how === 'radio' && tuneOpen(s)) { // Erst den Sender finden, den der Oberst nicht stört
    const free = tuneFree(s), set = (n?: number): Shot => ({ k: 'palace', what: 'radio', color, tune: { free, pick: n } }); let to = -2;
    yield { shot: set(), chap: t('ptu_t'), grip: true, text: t('ptu_ask'), hint: { face: castHtml('mara'), text: t('ptu_tip') }, picks: [...Array.from({ length: TUNES }, (_, i): Pick => ({ spot: tuneSpot(i), bare: true, icon: '', label: t('ptu_n', { n: i + 1 }), go: () => { to = i; o.run({ t: 'coup', act: 'tune', n: i }); } })), { icon: 'X', cls: 'quiet', label: t('ptu_no'), go: () => { to = -1; o.run({ t: 'coup', act: 'tune', n: -1 }); } }] };
    if (to === -2 || s.coup !== x || !coupNight(s)) return;
    if (to >= 0) { const ok = to === free; yield { shot: set(to), chap: t('ptu_t'), grip: true, title: t(ok ? 'ptu_ok_t' : 'ptu_bad_t'), text: t(ok ? 'ptu_ok' : 'ptu_bad'), hint: { face: '', text: t(ok ? 'ptu_ok_s' : 'ptu_bad_s', { n: pct(ok ? TUNE_GOOD : TUNE_BAD) }) }, sound: ok ? 'triumph' : 'loss', ms: 4600 }; }
    if (s.coup !== x || !coupNight(s)) return;
  }
  const was = s.junta; o.run({ t: 'coup', act: how }); const lost = s.junta !== undefined && s.junta !== was;
  if (how !== 'deal') { const text = t('pun_' + how); yield { shot: pic(how), chap, text, ms: long(text) + 900, sound: how === 'radio' ? 'flash' : 'jet' }; const turn = t(`pun_${how}_${lost ? 'bad' : 'ok'}`); yield { shot: how === 'guard' ? { k: 'palace', what: 'guard', color, turn: lost ? 'bad' : 'ok' } : pic(lost ? 'radio' : 'crowd'), chap, text: turn, ms: long(turn), sound: lost ? 'alarm' : 'cheer' }; }
  yield* coupEnd(o, how === 'deal' ? 'deal' : lost ? 'lost' : 'won');
})(), true);

// ---------- Jahreszeiten-Album ----------
/** Nach jedem Jahreszeitenspiel: Das neue Bild wird eingeklebt. Beim Üben fehlt `win`, dort gibt es kein Album. */
function* albumBeat(o: Studio, id: AlbumId): Script {
  const s = o.s(), full = albumFull(s), have = full ? [...ALBUM_IDS] : albumHave(s); if (!o.win || !have.includes(id)) return;
  yield { shot: { k: 'album', have, fresh: id, full, own: land(s, s.player), foe: land(s, s.stats[s.player].neighbors[0] ?? s.player) }, chap: t('ja_place', { date: o.date() }), text: full ? t('ja_full', { a: ALBUM_STAB }) : t(have.length === 1 ? 'ja_first' : have.length === 3 ? 'ja_three' : 'ja_two', { d: Math.round(ALBUM_DAYS / 30) }), sound: full ? 'triumph' : 'flash' };
}
// ---------- Briefe von der Front ----------
export const penpalFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.penpal; if (!x || !penpalOpen(s)) return;
  const own = `rgb(${land(s, s.player).color.join()})`, who: Beat['who'] = { name: x.name, sub: t('fpo_who') }, f = x.again ? 'fpo2_' : 'fpo_'; // zweiter Krieg: dieselbe Stimme, neue Geschichte
  while (s.penpal === x && x.open) {
    const kind = x.open, last = x.gave.at(-1), chap = t(kind === 'home' ? 'fpo_station' : 'fpo_place', { date: o.date() }), shot = (what: PenpalShot['what'], pick?: number): Shot => ({ k: 'penpal', what, kind, own, pick, gave: [...x.gave], n: what === 'home' ? pick : undefined, again: x.again }), say = t(f + 'q_' + kind);
    if (!last) yield { shot: shot('camp'), chap, title: t('fpo_t', { n: x.name }), text: t(f + 'in', { n: x.name }), sound: fresh ? 'notify' : undefined };
    else if (kind !== 'home') yield { shot: shot('camp'), chap, who, talk: true, text: t(`${f}re_${last.kind}${last.pick}`), sound: 'notify' };
    if (s.penpal !== x) return;
    if (kind === 'home') {
      const n = penpalScore(x.gave); let ok = false;
      yield { shot: shot('home'), chap, title: t('fpo_t_home', { n: x.name }), text: t(f + 'home', { n: x.name }), sound: 'cheer', ms: 6500 };
      yield { shot: shot('home', 1), chap, who, talk: true, text: say };
      if (s.penpal !== x) return;
      yield { shot: shot('home', 1), chap, text: t('fpo_r' + n, { n: x.name, a: PENPAL_STAB[n] }), sound: n > 1 ? 'triumph' : undefined, picks: [{ icon: 'Heart', label: t('fpo_eat'), sub: t('fpo_eat_s', { a: PENPAL_STAB[n] }), go: () => { ok = true; o.run({ t: 'penpal', pick: 0 }); } }] };
      if (!ok) return; continue;
    }
    const cost = penpalCost(s); let pick = -1;
    yield { shot: shot('camp'), chap, who, talk: true, text: say };
    if (s.penpal !== x) return;
    yield { chap, text: say, ...sceneWall([0, 1, 2].map((i): Shot => ({ k: 'penpal', what: 'gift', kind, own, pick: i, gave: [...x.gave], n: 1, again: x.again })), [{ icon: 'Gift', label: t(`${f}a_${kind}`), sub: t('fpo_a_s', { v: o.fmt(cost) }), off: s.countries[s.player].treasury < cost, go: () => { pick = 0; } }, { icon: 'Heart', label: t(`${f}b_${kind}`), sub: t('fpo_b_s'), go: () => { pick = 1; } }, { icon: 'X', cls: 'quiet', label: t('fpo_c'), sub: t('fpo_c_s'), go: () => { pick = 2; } }]) };
    if (pick < 0 || s.penpal !== x) return; const gift = shot('gift', pick); o.run({ t: 'penpal', pick });
    yield { shot: gift, chap: t('fpo_desk', { date: o.date() }), text: t(pick < 2 ? `${f}ok_${kind}${pick}` : oneOf('fpo_ok_c', 3, x.gave.length)), sound: pick < 2 ? 'cheer' : 'note0' };
  }
})(), true);

// ---------- Die gestohlene Krone ----------
export const heistFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.heist; if (!x || !heistOpen(s)) return;
  const seed = x.seed, on = () => s.heist === x && heistOpen(s), shot = (what: HeistShot['what'], more: Partial<HeistShot> = {}): Shot => ({ k: 'heist', what, seed, ...more }), look = heistCrowd(seed)[heistThief(seed)], what = (i: number) => t(`kd_c${i}${look[i]}`), chapOf = (n: number) => t('kd_place' + n, { date: o.date() });
  if (!x.step && !x.tried.length) {
    let go = false;
    yield { shot: shot('gone'), chap: chapOf(0), text: t('kd_in0'), sound: fresh ? 'alarm' : undefined, picks: [{ icon: 'Search', label: t('kd_go0'), sub: t('kd_go_s', { a: HEIST_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('kd_no'), go: () => o.run({ t: 'heist', at: -1 }) }] };
    if (!go) return;
  }
  let last: number | undefined;
  while (on() && x.step < HEIST_PLACES) {
    const step = x.step, goal = heistSpot(seed, step), chap = chapOf(step), tried = [...x.tried], left = HEIST_LOOKS - tried.length, heat = last === undefined ? 0 : heistHeat(last, goal); let at = -1;
    yield { shot: shot('place', { place: step, tried, last }), chap: `${chap}, ${t(left > 1 ? 'kd_left' : 'kd_left1', { n: left })}`, text: last !== undefined ? t(heat < 2 ? 'kd_hot' : heat < 3 ? 'kd_warm' : 'kd_cold') : step ? t('kd_in' + step) : t('kd_look'), sound: last !== undefined ? 'click' : step ? 'curtain' : undefined, hint: last === undefined && (!step || x.quick !== true) ? { face: castHtml('mara'), text: t(step ? 'kd_tip2' : 'kd_tip') } : undefined, picks: Array.from({ length: HEIST_SPOTS }, (_, i) => i).filter((i) => !tried.includes(i)).map((i): Pick => ({ icon: '', bare: true, spot: heistCell(i), label: t(`kd_o${step}${i}`), go: () => { at = i; } })) };
    if (at < 0 || !on()) return; o.run({ t: 'heist', at }); if (x.step === step) { last = at; continue; }
    last = undefined; const all = [...tried, at];
    if (at === goal) yield { shot: shot('clue', { place: step, tried: all, last: at }), chap, text: t('kd_found', { x: what(step) }), sound: 'triumph', ms: 5200 };
    else yield { shot: shot('place', { place: step, tried: all, last: at }), chap, text: t('kd_lost'), sound: 'note0', ms: 4200 };
    if (!x.quick) yield { shot: shot('place', { place: step, tried: all }), chap, text: t('kd_next' + step), ms: 4200 };
  }
  if (!on()) return;
  const chap = chapOf(3); last = undefined;
  while (on()) {
    const tried = [...x.tried], clue = [...x.clue], known = clue.flatMap((v, i) => (v ? [what(i)] : [])), left = heistFits(seed, clue).filter((i) => !tried.includes(i)).length; let at = -1;
    yield { shot: shot('line', { tried, clue }), chap, text: t(tried.length ? 'kd_wrong' : 'kd_in3'), sound: tried.length ? 'boo' : undefined, hint: { face: castHtml('mara'), text: known.length ? t(left > 1 ? 'kd_know' : 'kd_know1', { x: known.join('. '), n: left }) : t('kd_know0') }, picks: Array.from({ length: HEIST_CROWD }, (_, i) => i).filter((i) => !tried.includes(i)).map((i): Pick => ({ icon: '', bare: true, spot: heistMan(i), label: t('kd_man', { n: i + 1 }), go: () => { at = i; } })) };
    if (at < 0 || !on()) return; o.run({ t: 'heist', at });
  }
  if (s.heist === x) return; const won = x.tried.at(-1) === heistThief(seed), n = won ? (x.tried.length > 1 ? HEIST_TRIES : 3) : 1;
  if (won) yield { shot: shot('got'), chap, text: t('kd_got'), sound: 'triumph', ms: 5200 };
  yield { shot: shot('end', { n }), chap: chapOf(4), title: t('kd_sum' + n), text: t('kd_r' + n, { a: HEIST_STAB[n] }), sound: 'cheer' };
})(), true);

// ---------- Pfannkuchen-Frühstück ----------
export const pancakeFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.pancake; if (!x || !pancakeOpen(s)) return;
  const kit = x.kit ? '_1' : '', chap = t('pfk_place' + kit, { date: o.date() }), on = () => s.pancake === x && pancakeOpen(s), shot = (what: PancakeShot['what'], more: Partial<PancakeShot> = {}): Shot => ({ k: 'pancake', kit: x.kit, what, ...more });
  if (!x.n) {
    let go = false;
    yield { shot: shot('cook'), chap, text: t('pfk_in' + kit), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Check', label: t('pfk_go' + kit), sub: t('pfk_go_s', { a: PANCAKE_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('pfk_no' + kit), go: () => o.run({ t: 'pancake', at: -1 }) }] };
    if (!go) return;
  }
  let flip: number | undefined;
  while (on()) {
    const round = x.round, l = [...x.l]; let at = -1;
    yield { shot: shot('pile', { l, flip }), chap: `${chap}, ${t('pfk_part', { n: round + 1, m: PANCAKE_ROUNDS, k: x.n, b: PANCAKE_BEST })}`, text: t((flip === undefined ? 'pfk_ask' + round : oneOf('pfk_next', 5, x.n)) + kit), sound: flip === undefined ? undefined : 'move', hint: x.n ? advice('mara', x.n >= pancakePar(round) ? t('pfk_f' + kit, { n: pancakeTip(l) + 1 }) : '') : { face: castHtml('mara'), text: t('pfk_tip' + kit) }, picks: l.flatMap((_, i): Pick[] => (i ? [{ icon: '', bare: true, spot: pancakeSpot(l, i), label: t('pfk_f' + kit, { n: i + 1 }), go: () => { at = i; } }] : [])) };
    if (at < 0 || !on()) return; o.run({ t: 'pancake', at }); flip = at; const now = pancakeFlip(l, at);
    if (pancakeDone(now)) { yield { shot: shot('pile', { l: now, flip, off: true }), chap, text: t('pfk_ok' + round + kit), sound: 'cheer', ms: 4200 }; flip = undefined; }
  }
  if (s.pancake === x) return; const n = pancakeScore(x.round >= PANCAKE_ROUNDS, x.n);
  yield { shot: shot('end', { n: Math.max(1, n) }), chap, title: t((n ? 'pfk_sum' : 'pfk_sum0') + kit, { n: x.n }), text: t('pfk_r' + n + kit, { a: PANCAKE_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Das letzte Praliné ----------
export const pralineFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.praline; if (!x || !pralineOpen(s)) return;
  const c = o.name(x.foe), f = face(s, x.foe), kit = x.kit ? '_1' : '', chap = t('chp_place' + kit, { date: o.date() }), on = () => s.praline === x && pralineOpen(s), shot = (what: PralineShot['what'], more: Partial<PralineShot> = {}): Shot => ({ k: 'praline', kit: x.kit, what, own: land(s, s.player), foe: land(s, x.foe), face: f, won: x.won, ...more });
  if (!x.round && x.left === PRALINE_PLAN[0]) {
    let go = false;
    yield { shot: shot('door'), chap, text: t('chp_in' + kit, { c }), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Play', label: t('chp_go' + kit), sub: t('chp_go_s', { a: PRALINE_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('chp_no' + kit), go: () => o.run({ t: 'praline', take: -1 }) }] };
    if (!go) return;
  }
  let lost = false;
  while (on()) {
    const { round, left, seed, won } = x, of = PRALINE_PLAN[round], first = left === of, part = `${chap}, ${t('chp_part', { n: round + 1, m: PRALINE_PLAN.length })}`; let take = 0;
    const hint = first && !round ? { face: castHtml('mara'), text: t('chp_tip' + kit) } : first && lost ? { face: castHtml('otto'), text: t('chp_tip2' + kit) } : undefined;
    yield { shot: shot('play', { of, left }), chap: part, text: left === 1 ? t('chp_last' + kit) : first ? t('chp_ask' + round + kit, { n: f.name }) : t('chp_left' + kit, { n: left }), hint, picks: [1, 2, 3].filter((n) => n <= left).map((n): Pick => ({ icon: left === 1 || x.kit ? 'Flame' : 'Hand', label: t((left === 1 ? 'chp_hot' : 'chp_k' + n) + kit), go: () => { take = n; } })) };
    if (!take || !on()) return;
    const q = pralineTurn(left, take, seed, round); o.run({ t: 'praline', take });
    const me = q.end === 'lost' ? take - 1 : take, you = q.end === 'won' ? q.you - 1 : q.you;
    if (me || you) yield { shot: shot('play', { of, left, me, you, won }), chap: part, text: q.end ? t((q.end === 'won' ? 'chp_his' : 'chp_mine') + kit, { n: f.name }) : t('chp_took' + q.you + kit, { n: f.name }), sound: 'move', ms: q.end ? 2300 : 2700 };
    if (q.end) { lost = q.end === 'lost'; yield { shot: shot('hot', { end: q.end, won: won + (lost ? 0 : 1) }), chap: part, text: t((lost ? 'chp_l' + round : 'chp_w' + round) + kit, { n: f.name }), sound: lost ? 'flash' : 'cheer', ms: 5200 }; }
  }
  if (s.praline === x) return; const n = x.won;
  yield { shot: shot('end'), chap, title: t('chp_sum', { n, m: PRALINE_PLAN.length }), text: t('chp_r' + n + kit, { c, a: PRALINE_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Schneeballschlacht ----------
export const snowballFilm = (o: Studio, fresh: boolean): Film => reel(cupped(o, 'snowball', (function* (): Script {
  const s = o.s(), x = s.snowball; if (!x || !snowballOpen(s)) return;
  const c = o.name(x.foe), f = face(s, x.foe), kit = x.kit ? '_1' : '', chap = t('snb_place' + kit, { date: o.date() }), on = () => s.snowball === x && snowballOpen(s), shot = (what: SnowballShot['what'], more: Partial<SnowballShot> = {}): Shot => ({ k: 'snowball', kit: x.kit, what, own: land(s, s.player), foe: land(s, x.foe), face: f, ...more });
  if (!x.round) {
    let go = false;
    yield { shot: shot('door'), chap, text: t('snb_in' + kit, { c }), sound: fresh ? 'cheer' : undefined, picks: [{ icon: x.kit ? 'Sun' : 'Snowflake', label: t('snb_go' + kit), sub: t('snb_go_s', { a: SNOWBALL_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('snb_no' + kit), go: () => o.run({ t: 'snowball', at: -1 }) }] };
    if (!go) return;
  }
  while (on()) {
    const round = x.round, clue = SNOWBALL_CLUES[round], spot = snowballSpot(x.seed, round), part = `${chap}, ${t('snb_part', { n: round + 1, m: SNOWBALL_CLUES.length, k: x.hits })}`; let aim = -1;
    yield { shot: shot('hide', { clue, spot, round }), chap: part, text: t('snb_ask' + round + kit, { n: f.name }), sound: round ? 'move' : undefined, hint: round ? undefined : { face: castHtml('emil'), text: t('snb_tip' + kit) }, picks: [0, 1, 2, 3].map((i): Pick => ({ icon: '', bare: true, spot: snowballAim(i), label: t('snb_wall' + kit, { n: i + 1 }), go: () => { aim = i; } })) };
    if (aim < 0 || !on()) return; const hit = aim === spot.at; o.run({ t: 'snowball', at: aim });
    yield { shot: shot('throw', { clue, spot, round, aim }), chap: part, text: t((hit ? 'snb_y' : 'snb_n') + round + kit, { n: f.name }), sound: hit ? 'cheer' : 'boo', ms: 4600 };
  }
  if (s.snowball === x) return; const n = snowballScore(x.hits);
  yield { shot: shot('end'), chap, title: t('snb_sum', { n: x.hits, m: SNOWBALL_CLUES.length }), text: t('snb_r' + n + kit, { c, a: SNOWBALL_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})()), true);

// ---------- Der Blindgänger ----------
export const dudFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.dud; if (!x || !dudOpen(s)) return;
  const kit = x.kit ? '_1' : '', chap = t('bdg_place' + kit, { date: o.date() }), on = () => s.dud === x && dudOpen(s), names = [0, 1, 2, 3, 4, 5].map((i) => t('bdg_c' + i)), shot = (what: DudShot['what'], more: Partial<DudShot> = {}): Shot => ({ k: 'dud', kit: x.kit, what, names, ...more });
  if (!x.round) {
    let go = false;
    yield { shot: shot('park'), chap, text: t('bdg_in' + kit), sound: fresh ? (x.kit ? 'curtain' : 'alarm') : undefined, picks: [{ icon: 'Search', label: t('bdg_go' + kit), sub: t('bdg_go_s' + kit, { a: DUD_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('bdg_no' + kit), go: () => o.run({ t: 'dud', at: -1 }) }] };
    if (!go) return;
  }
  while (on()) {
    const round = x.round, fuse = dudFuse(x.seed, round), part = `${chap}, ${t('bdg_part' + kit, { n: round + 1, m: DUD_PLAN.length })}`; let cut = -1;
    yield { shot: shot('wires', { fuse, round }), chap: part, text: `${t('bdg_ask' + kit)} ${fuse.clues.map((q) => t('bdg_k_' + q.k + kit, { d: t('bdg_d' + q.c) })).join(' ')}`, sound: round ? 'note1' : undefined, hint: round ? undefined : { face: castHtml(x.kit ? 'emil' : 'otto'), text: t('bdg_tip' + kit) }, picks: fuse.wires.map((c, i): Pick => ({ icon: '', bare: true, spot: dudSpot(fuse.wires.length, i), label: t('bdg_wire' + kit, { n: i + 1, c: names[c] }), go: () => { cut = i; } })) };
    if (cut < 0 || !on()) return; const good = cut === fuse.at; o.run({ t: 'dud', at: cut });
    yield { shot: shot('wires', { fuse, round, cut }), chap: part, text: good ? t('bdg_y' + round + kit) : t('bdg_n' + round + kit, { c: names[fuse.wires[fuse.at]] }), sound: good ? 'cheer' : x.kit ? 'note1' : 'alarm', ms: 5000 };
  }
  if (s.dud === x) return; const n = dudScore(x.ok);
  yield { shot: shot('end'), chap, title: t('bdg_sum' + kit, { n: x.ok, m: DUD_PLAN.length }), text: t('bdg_r' + n + kit, { a: DUD_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Wo ist Oma? ----------
export const seekFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.seek; if (!x || !seekOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('sdk_place' + kit, { date: o.date() }), on = () => s.seek === x && seekOpen(s), shot = (what: SeekShot['what'], more: Partial<SeekShot> = {}): Shot => ({ k: 'seek', kit: x.kit, what, ...more });
  if (!x.round && !x.asked.length) {
    let go = false;
    yield { shot: shot('hall'), chap: place, text: t('sdk_in' + kit), sound: fresh ? 'notify' : undefined, picks: [{ icon: 'Search', label: t('sdk_go'), sub: t('sdk_go_s' + kit, { a: SEEK_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('sdk_no' + kit), go: () => o.run({ t: 'seek', at: -1 }) }] };
    if (!go) return;
  }
  while (on()) {
    const round = x.round, q = seekCrowd(x.seed, round), n = q.people.length, chap = `${place}, ${t('sdk_part' + kit, { n: round + 1, m: SEEK_PLAN.length })}`;
    while (on() && seekAsks(s)) {
      const asked = [...x.asked], left = seekLeft(q, asked), more = SEEK_PLAN[round][1] - asked.length; let ask = -1;
      yield { shot: shot('crowd', { crowd: q, round, left, asked, menu: true }), chap, text: asked.length ? t(more > 1 ? 'sdk_more' : 'sdk_last' + kit, { n: more }) : `${t('sdk_say' + round + kit)} ${t('sdk_ask', { n: more })}`, sound: asked.length ? undefined : 'note1', hint: round || asked.length ? undefined : { face: castHtml('mara'), text: t('sdk_tip' + kit) }, picks: Array.from({ length: SEEK_TRAITS }, (_, i) => i).filter((i) => !asked.includes(i)).map((i): Pick => ({ icon: '', bare: true, spot: seekTrait(i), label: t('sdk_q' + i + kit), go: () => { ask = i; } })) };
      if (ask < 0 || !on()) return; o.run({ t: 'seek', at: ask }); const now = seekLeft(q, x.asked);
      yield { shot: shot('crowd', { crowd: q, round, prev: left, left: now, asked: [...x.asked], ask }), chap, text: `${t((seekHas(q.people[q.who], ask) ? 'sdk_y' : 'sdk_n') + ask + kit)} ${now.length > 1 ? t('sdk_left', { n: now.length }) : t('sdk_one' + kit)}`, sound: 'note2', ms: 3600 };
    }
    if (!on()) return; const left = seekLeft(q, x.asked), base = { crowd: q, round, left }; let pick = -1;
    yield { shot: shot('crowd', base), chap, text: t('sdk_who' + round + kit), picks: left.map((i): Pick => ({ icon: '', bare: true, spot: seekSpot(n, i), label: t('sdk_man' + kit, { n: i + 1 }), go: () => { pick = i; } })) };
    if (pick < 0 || !on()) return; const good = pick === q.who; o.run({ t: 'seek', at: pick });
    yield { shot: shot('crowd', { ...base, pick }), chap, text: t((good ? 'sdk_ok' : 'sdk_bad') + round + kit), sound: good ? 'cheer' : 'deny', ms: 5000 };
  }
  if (s.seek === x) return; const n = seekScore(x.ok);
  yield { shot: shot('end'), chap: place, title: t('sdk_sum', { n: x.ok, m: SEEK_PLAN.length }), text: t('sdk_r' + n + kit, { a: SEEK_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Blinkzeichen ----------
export const morseFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.morse; if (!x || !morseOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('bkz_place' + kit, { date: o.date() }), on = () => s.morse === x && morseOpen(s), shot = (what: MorseShot['what'], more: Partial<MorseShot> = {}): Shot => ({ k: 'morse', kit: x.kit, what, ...more });
  if (!x.round && !x.pos && !x.miss) {
    let go = false;
    yield { shot: shot('hut'), chap: place, text: t('bkz_in' + kit), sound: fresh ? 'notify' : undefined, picks: [{ icon: 'Search', label: t('bkz_go' + kit), sub: t('bkz_go_s' + kit, { a: MORSE_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('bkz_no' + kit), go: () => o.run({ t: 'morse', at: -1 }) }] };
    if (!go) return;
  }
  let bad: number | undefined, told = '';
  while (on()) {
    const round = x.round, pos = x.pos, q = morseSheet(x.seed, round), chap = `${place}, ${t('bkz_part', { n: round + 1, m: MORSE_WORDS.length })}`, first = !round && !pos; let at = -1;
    yield { shot: shot('sheet', { sheet: q, pos, trail: !round, bad }), chap, text: told ? t('bkz_told', { l: told }) : bad !== undefined ? t(oneOf('bkz_miss', 3, bad) + kit) : pos ? t('bkz_next', { n: pos + 1, m: q.word.length }) : t('bkz_ask' + round + kit), sound: bad !== undefined ? 'deny' : pos ? 'note2' : 'note0', hint: first && bad === undefined ? { face: castHtml('otto'), text: t('bkz_tip' + kit) } : undefined, picks: Array.from({ length: MORSE_TABLE }, (_, i): Pick => ({ icon: '', bare: true, spot: morseSpot(i), label: t('bkz_letter', { l: q.table[i] }), go: () => { at = i; } })) };
    if (at < 0 || !on()) return; const good = q.table[at] === q.word[pos]; o.run({ t: 'morse', at }); const help = !good && (s.morse !== x || x.pos !== pos || x.round !== round); bad = good || help ? undefined : at; told = help ? q.word[pos] : '';
    if ((good || help) && pos === q.word.length - 1) { told = ''; yield { shot: shot('sheet', { sheet: q, pos, done: true }), chap, title: undefined, text: t('bkz_w_' + q.word + kit), sound: 'cheer', ms: 5500 }; }
  }
  if (s.morse === x) return; const n = morseScore(x.miss);
  yield { shot: shot('end'), chap: place, title: t('bkz_sum' + n + kit), text: t('bkz_r' + n + kit, { a: MORSE_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Das große Radrennen ----------
export const bikeFilm = (o: Studio, fresh: boolean): Film => reel(cupped(o, 'bike', (function* (): Script {
  const s = o.s(), x = s.bike; if (!x || !bikeOpen(s)) return;
  const c = o.name(x.foe), route = bikeRoute(x.seed), kit = x.kit ? '_1' : '', colors = { own: '#e0483a', foe: '#2f6fc0' }, place = t('rdr_place' + kit, { date: o.date() }), on = () => s.bike === x && bikeOpen(s), shot = (what: BikeShot['what'], more: Partial<BikeShot> = {}): Shot => ({ k: 'bike', kit: x.kit, what, ...colors, route, ...more });
  if (!x.paces.length) {
    let go = false;
    yield { shot: shot('start'), chap: place, text: t('rdr_in' + kit, { c }), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Play', label: t('rdr_go' + kit), sub: t('rdr_go_s', { a: BIKE_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('rdr_no' + kit), go: () => o.run({ t: 'bike', pace: -1 }) }] };
    if (!go) return;
  }
  let lead = 0;
  while (on()) {
    const at = x.paces.length, now = bikeRun(route, x.paces), rough = route[at], chap = `${place}, ${t('rdr_part', { n: at + 1, m: BIKE_LEN })}`, state = (d: number): string => t((d > 0 ? 'rdr_lead' : d < 0 ? 'rdr_back' : 'rdr_even') + kit, { n: Math.abs(d), c }), was = now.way - bikeRival(route, at); let pace = -1;
    const meter = (v: number): Beat['meter'] => ({ label: t('rdr_power'), v: Math.round((v / BIKE_MAX) * 100), text: `${v} / ${BIKE_MAX}` });
    yield { shot: shot('ride', { at, lead: was }), chap, grip: true, text: `${t('rdr_land' + rough + kit)} ${at ? state(was) : ''}`.trim(), meter: meter(now.power), hint: at ? undefined : { face: castHtml('mara'), text: t('rdr_tip' + kit) }, picks: [0, 1, 2].map((v) => { const [m, k] = BIKE_RULES[rough][v]; return { icon: ['Feather', 'Play', 'Flame'][v], label: t('rdr_p' + v + kit), sub: t('rdr_p_s', { m, k: k > 0 ? `+${k}` : `−${-k}` }), off: !bikeLeg(now, rough, v), go: () => { pace = v; } }; }) };
    if (pace < 0 || !on()) return; const then = bikeLeg(now, rough, pace)!; lead = then.way - bikeRival(route, at + 1); o.run({ t: 'bike', pace });
    yield { shot: shot('ride', { at, was, lead, pace }), chap, text: `${t(`rdr_go${rough}${pace}${kit}`)} ${state(lead)}`, meter: meter(then.power), sound: ['note0', 'note1', 'note3'][pace] as Beat['sound'], ms: 4200 };
  }
  if (s.bike === x || x.paces.length < BIKE_LEN) return; const n = bikeScore(lead);
  yield { shot: shot('end', { n }), chap: t('rdr_goal', { date: o.date() }), title: t('rdr_sum' + n), text: t('rdr_r' + n + kit, { a: BIKE_STAB[n], c }), sound: n > 1 ? 'triumph' : 'cheer' };
})()), true);

// ---------- Schafe auf der Landebahn ----------
export const sheepFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.sheep; if (!x || !sheepOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('shp_place' + kit, { date: o.date() }), on = () => s.sheep === x && sheepOpen(s), shot = (what: SheepShot['what'], more: Partial<SheepShot> = {}): Shot => ({ k: 'sheep', kit: x.kit, what, ...more });
  if (!x.round && !x.barks.length) {
    let go = false;
    yield { shot: shot('start'), chap: place, text: t('shp_in' + kit), sound: fresh ? 'notify' : undefined, picks: [{ icon: 'Play', label: t('shp_go' + kit), sub: t('shp_go_s' + kit, { a: SHEEP_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('shp_no' + kit), go: () => o.run({ t: 'sheep', dir: -1 }) }] };
    if (!go) return;
  }
  let from: number[] | undefined, last: number | undefined, n = 1;
  while (on()) {
    const r = x.round, f = sheepField(x.seed, r), at = sheepAt(f, x.barks), left = sheepLeft(f, x.barks), chap = `${place}, ${t('shp_part' + kit, { n: r + 1, m: SHEEP_ROUNDS })}`, next = [0, 1, 2, 3].map((d) => sheepRun(f, at, d)), can = next.map((q) => q.join() !== at.join()), way = x.barks.length >= f.par ? sheepSolve(f, at) : null; let dir = -1;
    yield { shot: shot('field', { field: f, at, from, dir: last, can }), chap, sound: last === undefined ? undefined : from!.some((v, i) => v >= 0 && at[i] < 0) ? 'ring' : 'move', text: `${t((last === undefined ? 'shp_ask' + r : 'shp_say' + (x.barks.length % 4)) + kit)} ${t((left === 1 ? 'shp_last' : 'shp_left') + kit, { n: left })}`, hint: last === undefined && !r ? { face: castHtml('emil'), text: t('shp_tip' + kit) } : advice('emil', way?.length ? t('shp_d' + way[0]) : ''), picks: can.map((ok, d): Pick => ({ icon: '', bare: true, off: !ok, spot: sheepSpot(d), label: t('shp_d' + d), go: () => { dir = d; } })) };
    if (dir < 0 || !on()) return;
    const to = next[dir], home = sheepIn(to), over = home || left < 2, extra = x.extra + (home ? x.barks.length + 1 - f.par : 0); n = sheepScore(x.home + (home ? 1 : 0), extra); o.run({ t: 'sheep', dir }); from = at; last = dir;
    if (over) { yield { shot: shot('field', { field: f, at: to, from: at, dir }), chap, text: t((home ? 'shp_home' : 'shp_tired') + kit), sound: home ? 'cheer' : 'deny', ms: 3200 }; from = last = undefined; }
  }
  if (s.sheep === x || x.round < SHEEP_ROUNDS) return;
  yield { shot: shot('end', { n }), chap: place, title: t('shp_sum' + n + kit), text: t('shp_r' + n + kit, { a: SHEEP_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Der Tierturm ----------
export const circusFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.circus; if (!x || !circusOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('twr_place' + kit, { date: o.date() }), on = () => s.circus === x && circusOpen(s), shot = (what: CircusShot['what'], more: Partial<CircusShot> = {}): Shot => ({ k: 'circus', kit: x.kit, what, ...more });
  if (!x.round && !x.falls && !x.order.length) {
    let go = false;
    yield { shot: shot('start'), chap: place, text: t('twr_in' + kit), sound: fresh ? (x.kit ? 'notify' : 'cheer') : undefined, picks: [{ icon: 'Play', label: t('twr_go' + kit), sub: t('twr_go_s', { a: CIRCUS_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('twr_no' + kit), go: () => o.run({ t: 'circus', beast: -1 }) }] };
    if (!go) return;
  }
  let add = false;
  while (on()) {
    const cast = circusCast(x.seed, x.round), r = x.round, was = [...x.order], chap = `${place}, ${t('twr_part', { n: r + 1, m: CIRCUS_ROUNDS })}`, name = (i: number): string => t('twr_b' + cast[i].kind + kit), tip = x.falls > (was.length ? 1 : 0) ? circusWays(cast, was)[0]?.[was.length] : undefined; let pick = -1;
    yield { shot: shot('tower', { cast, order: was, add }), chap, grip: true, sound: add ? 'move' : undefined, text: was.length ? t('twr_next', { b: name(was[was.length - 1]) }) : t((x.falls ? 'twr_again' + x.falls : 'twr_ask' + r) + kit), hint: !was.length && !r && !x.falls ? { face: castHtml('emil'), text: t('twr_tip' + kit) } : advice('emil', tip === undefined ? '' : name(tip)), picks: cast.map((q, i): Pick => ({ icon: '', bare: true, off: was.includes(i), spot: circusSpot(i, cast.length), label: t('twr_pick', { b: name(i), w: q.weight, p: q.power }), go: () => { pick = i; } })) };
    if (pick < 0 || !on()) return;
    const order = [...was, pick], ok = circusHolds(cast, order); o.run({ t: 'circus', beast: pick }); add = ok && order.length < cast.length;
    if (!ok) yield { shot: shot('tower', { cast, order, add: true, fall: true }), chap, grip: true, text: t('twr_fall' + (x.falls % 3) + kit), sound: 'boo', ms: 3800 };
    else if (order.length === cast.length) yield { shot: shot('tower', { cast, order, add: true, done: true }), chap, grip: true, text: t('twr_up' + r + kit), sound: 'cheer', ms: 4200 };
  }
  if (s.circus === x || (x.round < CIRCUS_ROUNDS && x.falls < CIRCUS_FALLS)) return; const n = circusScore(x.falls);
  yield { shot: shot('end', { n }), chap: place, title: t('twr_sum' + n + kit), text: t('twr_r' + n + kit, { a: CIRCUS_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Brot für alle ----------
export const loafFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.loaf; if (!x || !loafOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('lof_place' + kit, { date: o.date() }), on = () => s.loaf === x && loafOpen(s), shot = (what: LoafShot['what'], more: Partial<LoafShot> = {}): Shot => ({ k: 'loaf', kit: x.kit, what, ...more });
  if (!x.round && !x.backs && x.path.length < 2) {
    let go = false;
    yield { shot: shot('start'), chap: place, text: t('lof_in' + kit), sound: fresh ? 'notify' : undefined, picks: [{ icon: 'Play', label: t('lof_go' + kit), sub: t('lof_go_s' + kit, { a: LOAF_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('lof_no' + kit), go: () => o.run({ t: 'loaf', cell: -1 }) }] };
    if (!go) return;
  }
  let was: number[] | undefined, lost = false;
  while (on()) {
    const r = x.round, g = loafTown(x.seed, r), path = [...x.path], next = loafNext(g, path), back = x.backs < LOAF_BACKS ? path.slice(0, -1) : [], left = g.homes.length + 1 - path.length, chap = `${place}, ${t('lof_part' + kit, { n: r + 1, m: LOAF_ROUNDS })}`; let cell = -1;
    const tip = x.backs > LOAF_FINE ? loafTip(g, path) : -1, undo = x.backs > LOAF_FINE && tip < 0 && back.length ? loafUndo(g, path) : 0, d = tip - path[path.length - 1], rat = tip >= 0 ? t('swp_d' + (d === 1 ? 1 : d === -1 ? 3 : d > 0 ? 2 : 0)) : undo ? t((undo === 1 ? 'lof_undo1' : 'lof_undo') + kit, { n: undo }) : '';
    const turned = !!was && was.length > path.length, text = path.length < 2 && !turned ? t('lof_ask' + r + kit) : !next.length ? t('lof_dead' + kit, { n: LOAF_BACKS - x.backs }) : turned ? t((back.length || x.backs < LOAF_BACKS ? 'lof_turn' : 'lof_turn0') + kit, { n: LOAF_BACKS - x.backs }) : t((left === 1 ? 'lof_one' : 'lof_left') + kit, { n: left });
    yield { shot: shot('town', { town: g, path, was, next }), chap, grip: true, sound: was ? (turned ? 'deny' : 'move') : undefined, text, hint: path.length < 2 && !r && !turned && !rat ? { face: castHtml('mara'), text: t('lof_tip' + kit) } : advice('mara', rat), picks: [...next.map((c) => [c, 'lof_to'] as const), ...back.map((c) => [c, 'lof_back'] as const)].map(([c, l]): Pick => ({ icon: '', bare: true, spot: loafSpot(g, c), label: t(l + kit, { x: (c % g.w) + 1, y: Math.floor(c / g.w) + 1 }), go: () => { cell = c; } })) };
    if (cell < 0 || !on()) return;
    const to = loafDrive(g, path, cell)!, all = loafAll(g, to), turn = to.length < path.length ? 1 : 0; lost = loafStuck(g, to, x.backs + turn); o.run({ t: 'loaf', cell }); was = path;
    if (all || lost) { yield { shot: shot('town', { town: g, path: to, was: path }), chap, grip: true, text: t((all ? 'lof_all' + r : 'lof_lost') + kit), sound: all ? 'cheer' : 'deny', ms: 3600 }; was = undefined; }
  }
  if (s.loaf === x || (!lost && x.round < LOAF_ROUNDS)) return; const n = loafScore(x.round, x.backs);
  yield { shot: shot('end', { n }), chap: place, title: t('lof_sum' + n + kit), text: t('lof_r' + n + kit, { a: LOAF_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Der Tauschmarkt ----------
export const barterFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.barter; if (!x || !barterOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('tsm_place' + kit, { date: o.date() }), on = () => s.barter === x && barterOpen(s), shot = (what: BarterShot['what'], more: Partial<BarterShot> = {}): Shot => ({ k: 'barter', kit: x.kit, what, ...more }), it = (i: number): string => t('tsm_i' + i + kit);
  if (!x.round && !x.fails && !x.way.length) {
    let go = false;
    yield { shot: shot('start'), chap: place, text: t('tsm_in' + kit), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Play', label: t('tsm_go' + kit), sub: t('tsm_go_s' + kit, { a: BARTER_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('tsm_no' + kit), go: () => o.run({ t: 'barter', stall: -1 }) }] };
    if (!go) return;
  }
  let add = false;
  while (on()) {
    const market = barterMarket(x.seed, x.round), r = x.round, was = [...x.way], held = barterHeld(market, was), left = market.steps - was.length, chap = `${place}, ${t('tsm_part' + kit, { n: r + 1, m: BARTER_ROUNDS })}`, tip = x.fails > (was.length ? 1 : 0) ? barterWays(market, was)[0]?.[was.length] : undefined; let pick = -1;
    yield { shot: shot('market', { market, way: was, add }), chap, grip: true, sound: add ? 'recruit' : undefined, text: was.length ? t((left > 1 ? 'tsm_next' : 'tsm_last') + kit, { a: it(held), n: left }) : t((x.fails ? 'tsm_again' + x.fails : 'tsm_ask' + r) + kit, { n: left }), hint: !was.length && !r && !x.fails ? { face: castHtml('mara'), text: t('tsm_tip' + kit) } : advice('mara', tip === undefined ? '' : t('tsm_pick' + kit, { a: it(market.stalls[tip].want), b: it(market.stalls[tip].give) })), picks: market.stalls.map((q, i): Pick => ({ icon: '', bare: true, off: q.want !== held, spot: barterSpot(i, market.stalls.length), label: t('tsm_pick' + kit, { a: it(q.want), b: it(q.give) }), go: () => { pick = i; } })) };
    if (pick < 0 || !on()) return;
    const way = [...was, pick], done = barterHeld(market, way) === market.to, sad = barterStuck(market, way); o.run({ t: 'barter', stall: pick }); add = !done && !sad;
    if (sad) yield { shot: shot('market', { market, way, add: true, sad: true }), chap, grip: true, text: t((way.length >= market.steps ? 'tsm_late' : 'tsm_dead') + kit, { a: it(barterHeld(market, way)) }), sound: 'deny', ms: 4200 };
    else if (done) yield { shot: shot('market', { market, way, add: true, done: true }), chap, grip: true, text: t('tsm_up' + r + kit), sound: 'cheer', ms: 4400 };
  }
  if (s.barter === x || (x.round < BARTER_ROUNDS && x.fails < BARTER_FAILS)) return; const n = barterScore(x.fails);
  yield { shot: shot('end', { n }), chap: place, title: t('tsm_sum' + n + kit), text: t('tsm_r' + n + kit, { a: BARTER_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Licht aus! ----------
export const darkFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.dark; if (!x || !darkOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('drk_place' + kit, { date: o.date() }), on = () => s.dark === x && darkOpen(s), shot = (what: DarkShot['what'], more: Partial<DarkShot> = {}): Shot => ({ k: 'dark', kit: x.kit, what, ...more });
  if (!x.round && !x.fails && !x.taps.length) {
    let go = false;
    yield { shot: shot('start'), chap: place, text: t('drk_in' + kit), sound: fresh ? (x.kit ? 'notify' : 'alarm') : undefined, picks: [{ icon: 'Play', label: t('drk_go' + kit), sub: t('drk_go_s' + kit, { a: DARK_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('drk_no' + kit), go: () => o.run({ t: 'dark', house: -1 }) }] };
    if (!go) return;
  }
  let add = false;
  while (on()) {
    const town = darkTown(x.seed, x.round), r = x.round, was = [...x.taps], lit = darkLit(town, was), left = town.knocks - was.length, lamps = lit.filter(Boolean).length, chap = `${place}, ${t('drk_part' + kit, { n: r + 1, m: DARK_ROUNDS })}`, rest = darkLeft(town, was), label = (i: number): string => t((lit[i] ? 'drk_lit' : 'drk_off') + kit, { x: (i % town.w) + 1, y: Math.floor(i / town.w) + 1 }), tip = x.fails > (was.length ? 1 : 0) && rest.length <= left ? rest[0] : undefined; let pick = -1;
    yield { shot: shot('town', { town, taps: was, add }), chap, grip: true, sound: add ? 'select' : undefined, text: was.length ? t((left > 1 ? 'drk_next' : 'drk_last') + kit, { a: t((lamps > 1 ? 'drk_many' : 'drk_one') + kit, { n: lamps }), n: left }) : t((x.fails ? 'drk_again' + x.fails : 'drk_ask' + r) + kit, { n: left }), hint: !was.length && !r && !x.fails ? { face: castHtml('emil'), text: t('drk_tip' + kit) } : advice('emil', tip === undefined ? '' : label(tip)), picks: town.lit.map((_, i): Pick => ({ icon: '', bare: true, spot: darkSpot(town, i), label: label(i), go: () => { pick = i; } })) };
    if (pick < 0 || !on()) return;
    const taps = [...was, pick], done = darkDone(town, taps), late = !done && taps.length >= town.knocks; o.run({ t: 'dark', house: pick }); add = !done && !late;
    if (late) yield { shot: shot('town', { town, taps, add: true, late: true }), chap, grip: true, text: t((x.fails < DARK_FAILS ? 'drk_late' : 'drk_late3') + kit), sound: 'alarm', ms: 4200 };
    else if (done) yield { shot: shot('town', { town, taps, add: true, done: true }), chap, grip: true, text: t('drk_up' + r + kit), sound: 'cheer', ms: 4400 };
  }
  if (s.dark === x || (x.round < DARK_ROUNDS && x.fails < DARK_FAILS)) return; const n = darkScore(x.fails);
  yield { shot: shot('end', { n }), chap: place, title: t('drk_sum' + n + kit), text: t('drk_r' + n + kit, { a: DARK_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Das Palasttier ----------
export const petFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.pet; if (!x || !petOpen(s)) return;
  const own = land(s, s.player), chap = t('pt_place', { date: o.date() });
  if (x.kind === undefined) {
    const shot: Shot = { k: 'pet', what: 'box', own }; let got = -1;
    yield { shot, chap, title: t('pt_box_t'), text: t('pt_box'), sound: fresh ? 'cheer' : undefined };
    if (s.pet !== x) return;
    yield { shot, chap, text: t('pt_box_q'), picks: [...PET_KINDS.map((k, i): Pick => ({ icon: '', bare: true, spot: [PET_AT - 49 + i * PET_STEP, 176, 98, 212], label: t('ptk_' + k), go: () => { got = i; o.run({ t: 'pet', act: 'take', i }); } })), { icon: 'X', cls: 'quiet', label: t('pt_no'), go: () => o.run({ t: 'pet', act: 'take', i: -1 }) }] };
    if (got < 0) return;
  }
  const kind = s.pet?.kind; if (!kind) return;
  if (s.pet!.called === undefined) {
    const shot: Shot = { k: 'pet', what: 'name', kind, own };
    yield { shot, chap, text: t('pt_name'), picks: [0, 1, 2, 3].map((i): Pick => ({ icon: 'Heart', label: t(`ptn_${kind}${i}`), go: () => o.run({ t: 'pet', act: 'name', i }) })) };
    if (petCalled(s)) yield { shot: { ...shot, mood: 1 }, chap, title: petCalled(s), text: t('pt_home_' + kind, { n: petCalled(s) }), sound: 'triumph' };
    return;
  }
  const tale = x.tale; if (!tale) return;
  const n = petCalled(s), v = { n, does: t('ptd_' + kind), who: t('pta_' + kind) }, shot: Shot = { k: 'pet', what: tale, kind, own }, subs = ([0, 1, 2] as const).map((i) => petSub(s, i, o.fmt)); let done = -1;
  yield { shot, chap, title: t('pt_t_' + tale, v), text: t('pt_q_' + tale, v), sound: PET_TALES[tale].hero ? 'alarm' : fresh ? 'flash' : undefined };
  if (s.pet !== x || x.tale !== tale) return;
  const pic = (what: 'one' | 'cards', i: number): Shot => ({ k: 'question', what, id: `pet:${tale}_${'abc'[i]}`, ids: ['a', 'b', 'c'].map((x) => `pet:${tale}_${x}`), own, pet: kind }); // was jede Antwort anrichtet
  yield { shot: pic('cards', 0), chap, grip: true, hold: true, text: t('pt_ask', v), picks: ([0, 1, 2] as const).map((i): Pick => ({ spot: wallSpot(i, 3),  icon: ['Heart', 'Check', 'X'][i], cls: i === 2 ? 'quiet' : '', label: t(`pt_${'abc'[i]}_${tale}`, v), sub: subs[i], off: petBlock(s, i), go: () => { done = i; o.run({ t: 'pet', act: 'do', i }); } })) };
  if (done >= 0) { const up = PET_TALES[tale].love[done as PetPick]; yield { shot: pic('one', done), chap, text: t(`pt_r${'abc'[done]}_${tale}`, v), hint: { face: '', text: subs[done] }, sound: up > 0 ? 'cheer' : up < 0 ? 'deny' : undefined }; }
})(), true);

// ---------- Wer ist da? ----------
export const prankFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.prank; if (!x || !prankOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('prk_place' + kit, { date: o.date() }), on = () => s.prank === x && prankOpen(s), shot = (what: PrankShot['what'], more: Partial<PrankShot> = {}): Shot => ({ k: 'prank', kit: x.kit, what, ...more });
  const fact = (i: number, c: number): string => (i === 0 ? capital(o, c) : i === 1 ? o.name(c) : t('cont_' + s.countries[c].continent));
  if (!x.round && !x.calls[0].asked.length) {
    let go = false;
    yield { shot: shot('start', { own: land(s, s.player) }), chap: place, text: t('prk_in' + kit), sound: fresh ? 'notify' : undefined, picks: [{ icon: 'Play', label: t('prk_go' + kit), sub: t('prk_go_s', { a: PRANK_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('prk_no' + kit), go: () => o.run({ t: 'prank', act: 'no' }) }] };
    if (!go) return;
  }
  while (on()) {
    const r = x.round, q = x.calls[r], n = o.name(q.c), f = face(s, q.c), l = land(s, q.c), chap = `${place}, ${t('prk_part' + kit, { n: r + 1, m: PRANK_CALLS })}`, who: Beat['who'] = { name: `${f.name}?`, sub: n, flag: flagHtml(s.countries[q.c], 'big') };
    const notes = (): PrankNote[] => q.asked.map((i) => ({ i, text: fact(i, q.says[i]), ok: q.checked === i ? q.says[i] === q.truth[i] : undefined })); let text = t('prk_hi' + r + kit, { n: f.name, c: n }), fresher = -1, sound: Beat['sound'] = 'notify', real: boolean | undefined;
    while (on() && x.round === r) {
      let act: 'ask' | 'book' | undefined, i = -1; const picks: Pick[] = [];
      if (q.asked.length < PRANK_ASKS) for (let j = 0; j < PRANK_FACTS; j++) if (!q.asked.includes(j)) picks.push({ icon: ['Landmark', 'MapPin', 'Earth'][j], label: t('prk_q' + j + kit), go: () => { act = 'ask'; i = j; } });
      if (q.asked.length === PRANK_ASKS) picks.push({ icon: 'Check', label: t('prk_real' + kit), sub: t('prk_real_s'), go: () => { real = true; } }, { icon: 'X', label: t('prk_fake'), sub: t('prk_fake_s'), go: () => { real = false; } });
      if (prankBook(s) >= 0 && q.asked.length) picks.push({ icon: 'BookOpen', cls: 'quiet', label: t('prk_book'), sub: t('prk_book_s'), go: () => { act = 'book'; } });
      yield { shot: shot('call', { land: l, who: r + q.c, notes: notes(), fresh: fresher }), chap, who, talk: true, text, sound, hint: !r && !q.asked.length ? { face: castHtml('mara'), text: t('prk_tip') } : undefined, picks };
      if (!on() || (act === undefined && real === undefined)) return;
      if (act === 'ask') { o.run({ t: 'prank', act, i }); fresher = q.asked.length - 1; text = t(`prk_a${i}_${r}${kit}`, { x: fact(i, q.says[i]) }); sound = 'recruit'; }
      else if (act === 'book') { o.run({ t: 'prank', act }); fresher = -1; const k = q.checked!, ok = q.says[k] === q.truth[k]; text = t(ok ? 'prk_b_ok' : 'prk_b_bad', { x: fact(k, q.says[k]) }); sound = ok ? 'recruit' : 'deny'; }
      else o.run({ t: 'prank', act: real ? 'real' : 'fake' });
    }
    if (real === undefined) return;
    const right = real === q.real, lie = q.asked.find((i) => q.says[i] !== q.truth[i]) ?? 0, seen = q.asked.map((i): PrankNote => ({ i, text: fact(i, q.says[i]), ok: q.says[i] === q.truth[i] }));
    yield { shot: q.real ? shot('real', { land: l, who: r + q.c, face: f, notes: seen, n: right ? 1 : 0 }) : shot('fake', { land: l, notes: seen, who: r + q.c }), chap, text: q.real ? t((right ? 'prk_r_ok' : 'prk_r_bad') + kit, { n: f.name, c: n }) : `${t((right ? 'prk_f_ok' : 'prk_f_bad') + ((r + q.c) % 3) + kit)} ${t('prk_lie' + lie, { c: n, x: fact(lie, q.truth[lie]) })}`, sound: right ? 'cheer' : 'deny' };
  }
  if (s.prank === x || x.round < PRANK_CALLS) return; const n = prankScore(x.good);
  yield { shot: shot('end', { n }), chap: place, title: t('prk_sum' + n + kit), text: t('prk_e' + n + kit, { a: PRANK_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Inkognito ----------
export const incogFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.incog; if (!x || !incogOpen(s)) return;
  const place = t('icg_place', { date: o.date() }), day = incogDay(x.seed), goal = incogGoal(day), on = () => s.incog === x && incogOpen(s), shot = (what: IncogShot['what'], more: Partial<IncogShot> = {}): Shot => ({ k: 'incog', what, look: x.look, sus: x.sus, own: land(s, s.player), ...more });
  const chap = (): string => `${place}, ${t('icg_hearts', { n: x.hearts, m: goal })}`, meter = (): Beat['meter'] => ({ label: t('icg_sus'), v: Math.min(100, Math.round((x.sus / INCOG_FULL) * 100)), text: `${x.sus} / ${INCOG_FULL}` });
  if (x.look < 0) {
    let go = false;
    yield { shot: shot('dress'), chap: place, text: t('icg_in'), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Play', label: t('icg_go'), sub: t('icg_go_s', { a: INCOG_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('icg_no'), go: () => o.run({ t: 'incog', pick: -1 }) }] };
    if (!go || !on()) return; let look = -1;
    yield { chap: place, text: t('icg_ask'), hint: { face: castHtml('mara'), text: t('icg_tip', { n: goal, m: INCOG_STOPS }) }, ...sceneWall([0, 1, 2].map((i) => shot('dress', { look: i })), [0, 1, 2].map((i): Pick => ({ icon: ['Cog', 'PawPrint', 'Megaphone'][i], label: t('icg_l' + i), sub: t('icg_l' + i + '_s'), go: () => { look = i; } }))) };
    if (look < 0 || !on()) return; o.run({ t: 'incog', pick: look });
  }
  while (on()) {
    const at = x.at, meet = day[at], { id, kind, acts } = INCOG_MEETS[meet]; let act = -1;
    yield { shot: shot('meet', { meet }), chap: chap(), text: t(`icg_${id}`), sound: 'note1', meter: meter(), hint: kind === x.look ? { face: castHtml('mara'), text: t('icg_fit' + kind) } : undefined, picks: acts.map((_, i): Pick => { const [h, v] = incogGain(meet, i, x.look); return { icon: ['Heart', 'Flame', 'Footprints'][i], label: t(`icg_${id}${i}`), sub: [h ? t('icg_h', { n: h }) : '', t(v > 0 ? 'icg_v' : v < 0 ? 'icg_v_less' : 'icg_v0', { n: v })].filter(Boolean).join(' · '), go: () => { act = i; } }; }) };
    if (act < 0 || !on()) return; o.run({ t: 'incog', pick: act });
    if (x.sus >= INCOG_FULL) { yield { shot: shot('caught'), chap: place, text: t('icg_caught' + x.look), sound: 'cheer' }; break; }
    yield { shot: shot('after', { meet, act }), chap: chap(), text: t(`icg_${id}_r${act}`), sound: act === 1 ? 'cheer' : act ? undefined : 'recruit', meter: meter() };
  }
  const n = x.done; if (!n) return;
  yield { shot: shot('end', { n }), chap: chap(), title: t(x.sus >= INCOG_FULL ? 'icg_sum0' : 'icg_sum' + n), text: t(x.sus >= INCOG_FULL ? 'icg_e0' : 'icg_e' + n, { a: INCOG_STAB[n], n: x.hearts }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Film ab! ----------
export const movieFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.movie; if (!x || !movieOpen(s)) return;
  const place = t('mov_place', { date: o.date() }), book = movieBook(x.seed), crowd = movieCrowd(x.seed), goal = movieGoal(x.seed), on = () => s.movie === x && movieOpen(s), shot = (what: MovieShot['what'], more: Partial<MovieShot> = {}): Shot => ({ k: 'movie', what, crowd, own: land(s, s.player), ...more });
  const chap = (): string => t('mov_claps', { n: movieSum(x.seed, x.cuts).claps, m: goal }), meter = (): Beat['meter'] => { const { cash } = movieSum(x.seed, x.cuts); return { label: t('mov_cash'), v: Math.round((cash / MOVIE_CASH) * 100), text: `${cash} / ${MOVIE_CASH}` }; };
  if (!x.cuts.length) {
    let go = false;
    yield { shot: shot('call'), chap: place, text: t('mov_in'), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Play', label: t('mov_go'), sub: t('mov_go_s', { a: MOVIE_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('mov_no'), go: () => o.run({ t: 'movie', pick: -1 }) }] };
    if (!go || !on()) return;
  }
  while (on()) {
    const at = x.cuts.length, scene = book[at], id = MOVIE_SCENES[scene].id, last = x.cuts[at - 1] ?? -1, { cash } = movieSum(x.seed, x.cuts); let how = -1;
    yield { chap: chap(), text: `${t('mov_no_n', { n: at + 1, m: MOVIE_CUTS })} ${t('mov_' + id)}`, sound: 'click', meter: meter(), hint: at < 2 ? { face: castHtml('mara'), text: at ? t('mov_tipmix') : t('mov_tip' + crowd, { n: goal }) } : undefined,
      ...sceneWall([0, 1, 2].map((i) => shot('take', { scene, how: i })), [0, 1, 2].map((i): Pick => { const [a, k] = movieTake(scene, i, last, crowd); return { icon: ['Star', 'Flame', 'Heart'][i], label: t(`mov_${id}${i}`), sub: [t('mov_a', { n: a }), k ? t('mov_k', { n: k }) : t('mov_k0'), i === last ? t('mov_again') : i === crowd ? t('mov_love') : ''].filter(Boolean).join(' · '), off: k > cash, go: () => { how = i; } }; })) };
    if (how < 0 || !on()) return; o.run({ t: 'movie', pick: how }); if (x.cuts.length === at) return;
    yield { shot: shot('take', { scene, how }), chap: chap(), text: t(`mov_${id}_r${how}`), sound: how === 1 ? 'battle' : how ? 'note1' : 'cheer', meter: meter() };
  }
  const n = x.done; if (!n) return; const kind = movieKind(x.cuts), name = t(`mov_name${kind}${x.seed % 2}`);
  yield { shot: shot('hall', { scene: book[0], how: x.cuts[0] }), chap: place, text: t('mov_show', { name }), sound: 'curtain', ms: 3800 };
  for (let i = 1; i < MOVIE_CUTS; i++) { const how = x.cuts[i], bored = how === x.cuts[i - 1]; yield { shot: shot('hall', { scene: book[i], how }), chap: place, text: t(bored ? 'mov_yawn' : `mov_see${how}${i % 2}`), sound: bored ? undefined : how === 0 ? 'cheer' : how === 1 ? 'battle' : 'note1', ms: 2600 }; }
  yield { shot: shot('end', { n }), chap: place, title: t('mov_sum' + n), text: t('mov_e' + n, { a: MOVIE_STAB[n], n: movieSum(x.seed, x.cuts).claps, name }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Schatztauchen ----------
export const diveFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.dive; if (!x || !diveOpen(s)) return;
  const place = t('dve_place', { date: o.date() }), map = diveMap(x.seed), goal = diveGoal(x.seed), on = () => s.dive === x && diveOpen(s), shot = (what: DiveShot['what'], more: Partial<DiveShot> = {}): Shot => ({ k: 'dive', what, deep: x.deep, bag: [...x.bag], own: land(s, s.player), ...more });
  const chap = (): string => t('dve_pts', { d: x.deep, n: divePts(x.bag), m: goal }), left = (bag = x.bag): number => diveAir(x.deep) - diveHome(x.deep, bag), meter = (): Beat['meter'] => ({ label: t('dve_air'), v: Math.round((diveAir(x.deep) / DIVE_AIR) * 100), text: t('dve_need', { n: diveAir(x.deep), m: diveHome(x.deep, x.bag) }) });
  const nr = (k: number): string => t(k === 1 ? 'dve_kg1' : 'dve_kg', { n: k });
  if (!x.deep) {
    let go = false;
    yield { shot: shot('ship'), chap: place, text: t('dve_in'), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Play', label: t('dve_go'), sub: t('dve_go_s', { a: DIVE_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('dve_no'), go: () => o.run({ t: 'dive', pick: -1 }) }] };
    if (!go || !on()) return; let down = false;
    yield { shot: shot('ship'), chap: place, text: t('dve_rule'), hint: { face: castHtml('otto'), text: t('dve_tip', { n: goal }) }, picks: [{ icon: 'Play', label: t('dve_splash'), go: () => { down = true; } }] };
    if (!down || !on()) return; o.run({ t: 'dive', pick: 1 });
  }
  while (on()) {
    const deep = x.deep, i = map[deep - 1], { id, pts, kg } = DIVE_FINDS[i];
    if (!x.seen) {
      let take = -1; const over = left([...x.bag, i]) < 0;
      yield { shot: shot('find', { find: i }), chap: chap(), text: `${t('dve_l' + deep)} ${t('dve_' + id)}`, sound: 'move', meter: meter(), picks: [{ icon: 'Hand', label: t('dve_take'), sub: [t('dve_worth', { n: pts }), nr(kg), over ? t('dve_over') : ''].filter(Boolean).join(' · '), go: () => { take = 1; } }, { icon: 'X', label: t('dve_leave'), sub: t('dve_leave_s'), go: () => { take = 0; } }] };
      if (take < 0 || !on()) return; o.run({ t: 'dive', pick: take }); if (!x.seen) return;
      if (take) yield { shot: shot('net', { find: i, took: true }), chap: chap(), text: t(`dve_${id}_r`), sound: pts > 6 ? 'cheer' : 'recruit', meter: meter() };
    }
    let down = -1; const end = deep >= DIVE_DEEP, room = left() - 2, next = DIVE_FINDS[map[deep]], took = x.bag.includes(i);
    yield { shot: shot('net', { find: i, took }), chap: chap(), text: end ? t('dve_floor') : t(next.kg > 2 ? 'dve_big' : 'dve_small'), meter: meter(), hint: left() < 0 ? { face: castHtml('otto'), text: t('dve_warn') } : !end && room < 0 ? { face: castHtml('otto'), text: t('dve_warn2') } : undefined,
      picks: [...(end ? [] : [{ icon: 'Footprints', label: t('dve_down'), sub: room < 0 ? t('dve_down_bad') : t('dve_down_s', { n: room }), go: () => { down = 1; } }]), { icon: 'Star', label: t('dve_up'), sub: t('dve_up_s', { n: divePts(x.bag) }), go: () => { down = 0; } }] };
    if (down < 0 || !on()) return; o.run({ t: 'dive', pick: down });
  }
  const n = x.done; if (!n) return; const lost = x.lost ?? [];
  yield { shot: shot('up', { lost }), chap: chap(), text: lost.length ? t('dve_lost', { x: lost.map((i) => t(`dve_${DIVE_FINDS[i].id}_n`)).join(', ') }) : t('dve_rise'), sound: lost.length ? 'loss' : 'move' };
  yield { shot: shot('end', { n }), chap: chap(), title: t('dve_sum' + n), text: t(x.bag.length ? 'dve_e' + n : 'dve_e0', { a: DIVE_STAB[n], n: divePts(x.bag) }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Die Zeitkapsel ----------
export const capsuleFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.capsule; if (!x || !capsuleOpen(s)) return;
  const chap = t('cap_place', { date: o.date() }), on = () => s.capsule === x && capsuleOpen(s), shot = (what: CapsuleShot['what'], more: Partial<CapsuleShot> = {}): Shot => ({ k: 'capsule', what, thing: x.thing, years: 0, own: land(s, s.player), ...more });
  if (!x.then) {
    if (x.vow === undefined) {
      let go = false;
      yield { shot: shot('dig'), chap, title: t('cap_t'), text: t('cap_in'), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Play', label: t('cap_go'), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('cap_no'), go: () => o.run({ t: 'capsule', v: -1 }) }] };
      if (!go || !on()) return;
      yield { chap, text: t('cap_vow'), ...sceneWall(['finale:pact', 'warAim:land', 'speech:unity', 'finale:gold'].map((id): Shot => ({ k: 'question', what: 'one', id, own: land(s, s.player) })), [0, 1, 2, 3].map((v): Pick => ({ icon: ['Heart', 'Earth', 'Star', 'Landmark'][v], label: t('cap_v' + v), sub: t(`cap_v${v}_s`, { n: v === 1 ? Math.round((CAPSULE_GROW - 1) * 100) : v === 2 ? CAPSULE_STAB : Math.round((CAPSULE_RICH - 1) * 100) }), go: () => o.run({ t: 'capsule', v }) }))) };
    }
    if (x.vow === undefined || !on()) return;
    if (x.thing === undefined) yield { chap, text: t('cap_thing'), ...sceneWall([0, 1, 2].map((v) => shot('thing', { thing: v })), [0, 1, 2].map((v): Pick => ({ icon: ['Flame', 'PawPrint', 'Megaphone'][v], label: t('cap_i' + v), sub: t(`cap_i${v}_s`), go: () => o.run({ t: 'capsule', v }) }))) };
    if (x.thing === undefined || !on()) return;
    yield { chap, text: t(`cap_i${x.thing}_in`) + ' ' + t('cap_when'), ...sceneWall(CAPSULE_YEARS.map((n) => shot('tree', { years: n })), CAPSULE_YEARS.map((n, v): Pick => ({ icon: 'Check', label: t(n === 1 ? 'cap_year1' : 'cap_year', { n }), sub: t('cap_pay', { a: CAPSULE_PAY[v] }), go: () => o.run({ t: 'capsule', v }) }))) };
    if (x.years === undefined) return;
    yield { shot: shot('sunk'), chap, text: t('cap_sunk'), sound: 'triumph' }; return;
  }
  const a = x.then, n = CAPSULE_YEARS[x.years!], gone = Math.max(1, Math.round((s.day - a.day) / 365)), kept = capsuleKept(s), b = capsuleNow(s); let go = false;
  yield { shot: shot('tree', { years: gone }), chap, title: t(gone === 1 ? 'cap_back1' : 'cap_back', { n: gone }), text: t(n > 2 ? 'cap_tree4' : 'cap_tree'), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Hand', label: t('cap_open'), go: () => { go = true; } }] };
  if (!go || !on()) return;
  yield { shot: shot('thing', { years: gone }), chap, text: t(`cap_i${x.thing}_out`), sound: x.thing === 2 ? 'ring' : 'cheer' };
  yield { shot: shot('board', { years: gone, rows: [[t('cap_r0'), o.fmt(a.area), o.fmt(b.area), b.area > a.area], [t('cap_r1'), o.fmt(a.income), o.fmt(b.income), b.income > a.income], [t('cap_r2'), o.fmt(a.stab), o.fmt(b.stab), b.stab > a.stab], [t('cap_r3'), String(a.friends), String(b.friends), b.friends > a.friends]] }), chap, text: t('cap_read', { v: t('cap_w' + x.vow) }), sound: 'flash' };
  if (!on()) return; o.run({ t: 'capsule', v: 0 }); if (s.capsule === x) return;
  yield { shot: shot('end', { years: gone, kept }), chap, title: t(kept ? 'cap_kept' : 'cap_broke'), text: t(kept ? 'cap_kept_s' : 'cap_broke_s', { a: kept ? CAPSULE_PAY[x.years!] : CAPSULE_SORRY }), sound: kept ? 'triumph' : undefined };
})(), true);

// ---------- Die Zaubershow ----------
export const magicFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.magic; if (!x || !magicOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('mgc_place' + kit, { date: o.date() }), on = () => s.magic === x && magicOpen(s), shot = (what: MagicShot['what'], more: Partial<MagicShot> = {}): Shot => ({ k: 'magic', kit: x.kit, what, round: x.round, ...more }), total = MAGIC_ROUNDS.length;
  if (!x.round) {
    let go = false;
    yield { shot: shot('door'), chap: place, title: t('mgc_t' + kit), text: t('mgc_in' + kit), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Play', label: t('mgc_go' + kit), sub: t('mgc_go_s', { a: MAGIC_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('mgc_no' + kit), go: () => o.run({ t: 'magic', pick: -1 }) }] };
    if (!go || !on()) return;
  }
  while (on()) {
    const r = x.round, d = MAGIC_ROUNDS[r], chap = t('mgc_pts', { n: r + 1, m: total, h: x.hits }), had = x.hits; let pick = -1, go = false;
    yield { shot: shot('door'), chap, text: t('mgc_r' + r + kit), hint: r > 1 ? undefined : { face: castHtml('emil'), text: t('mgc_tip' + r + kit) }, picks: [{ icon: 'Play', label: t('mgc_ready'), go: () => { go = true; } }] };
    if (!go || !on()) return;
    if ('hats' in d) {
      const q = hatTrick(x.seed, r), base = { hats: q.hats, from: q.start, swaps: q.swaps, pace: d.pace, right: q.right };
      yield { shot: shot('shuffle', base), chap, grip: true, text: t(oneOf('mgc_watch', 3, r)), sound: 'move', ms: Math.round((MAGIC_WAIT + d.pace * q.swaps.length + 0.35) * 1000), hold: true };
      yield { shot: shot('hats', base), chap, grip: true, text: t('mgc_where' + kit), picks: Array.from({ length: q.hats }, (_, i): Pick => ({ icon: 'Hand', label: t(`mgc_h${q.hats}${i}`), spot: hatSpot(i, q.hats), go: () => { pick = i; } })) };
      if (pick < 0 || !on()) return; o.run({ t: 'magic', pick }); if (x.round === r) return;
      yield { shot: shot('lift', { ...base, pick, round: r }), chap, grip: true, text: x.hits > had ? t('mgc_yes' + r + kit) : t('mgc_nohat' + kit), sound: x.hits > had ? 'cheer' : 'boo' };
    } else {
      const q = goneTrick(x.seed, r), base = { items: q.items, gone: q.gone, right: q.right };
      yield { shot: shot('table', base), chap, grip: true, text: t('mgc_look' + kit), sound: 'move', ms: 2500 + q.items.length * 750, hold: true };
      yield { shot: shot('gone', base), chap, grip: true, text: t('mgc_which' + kit), sound: 'flash', picks: q.choices.map((i, v): Pick => ({ icon: 'Hand', label: t('mgc_' + MAGIC_THINGS[i]), go: () => { pick = v; } })) };
      if (pick < 0 || !on()) return; o.run({ t: 'magic', pick }); if (x.round === r) return;
      yield { shot: shot('back', { ...base, pick, round: r }), chap, grip: true, text: t((x.hits > had ? 'mgc_yes' + r : 'mgc_nogone') + kit, { x: t('mgc_' + MAGIC_THINGS[q.gone]) }), sound: x.hits > had ? 'cheer' : 'boo' };
    }
  }
  const n = x.done; if (!n) return;
  yield { shot: shot('end', { n }), chap: t('mgc_sum', { h: x.hits, m: total }), title: t('mgc_e' + n + kit), text: t(`mgc_e${n}_s${kit}`, { a: MAGIC_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Der Tortenkrimi ----------
export const cakeFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.cake; if (!x || !cakeOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('cke_place' + kit, { date: o.date() }), on = () => s.cake === x && cakeOpen(s), total = CAKE_SIZES.length, shot = (what: CakeShot['what'], more: Partial<CakeShot> = {}): Shot => ({ k: 'cake', kit: x.kit, what, loot: Math.min(x.round, total - 1), ...more });
  if (!x.round && x.tried === undefined) {
    let go = false;
    yield { shot: shot('scene'), chap: place, title: t('cke_t' + kit), text: t('cke_in' + kit), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Search', label: t('cke_go'), sub: t('cke_go_s', { a: CAKE_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('cke_no' + kit), go: () => o.run({ t: 'cake', pick: -1 }) }] };
    if (!go || !on()) return;
  }
  while (on()) {
    const r = x.round, q = cakeCase(x.seed, r), name = (i: number): string => t('cke_n_' + CAKE_FOLK[q.folk[i]].id), chap = t('cke_pts', { n: r + 1, m: total, p: x.pts }), base = { folk: q.folk, loot: r };
    const line = (i: number): string => { const y = q.says[i]; return y.k === 'self' ? t('cke_self') : y.k === 'or' ? t('cke_or', { a: name(y.a), b: name(y.b) }) : 'm' in y ? t(`cke_${y.k}_${y.m}`) : t('cke_' + y.k, { a: name(y.a) }); };
    if (r && x.tried === undefined) { let go = false; yield { shot: shot('scene'), chap, text: t('cke_r' + r + kit), sound: 'move', picks: [{ icon: 'Search', label: t('cke_ask'), go: () => { go = true; } }] }; if (!go || !on()) return; }
    let pick = -1; const was = x.tried;
    yield { shot: shot('line', { ...base, out: was }), chap, grip: true, text: t((was === undefined ? 'cke_who' : 'cke_again') + kit), hint: r && was === undefined ? undefined : { face: castHtml('emil'), text: t(was === undefined ? 'cke_tip' : 'cke_tip2') }, picks: q.folk.map((_, i): Pick => ({ icon: 'Megaphone', label: name(i), sub: line(i), off: i === was, spot: cakeSpot(i, q.folk.length), go: () => { pick = i; } })) };
    if (pick < 0 || !on()) return; o.run({ t: 'cake', pick }); if (x.round === r && x.tried === was) return;
    if (pick !== q.right) { const y = cakeClash(q, pick); yield { shot: shot('wrong', { ...base, who: pick, out: was }), chap, grip: true, text: `${t('cke_no' + ((pick + r) % 3) + kit)} ${y === pick ? t('cke_why_self' + kit, { a: name(pick), x: line(pick) }) : t('cke_why', { a: name(pick), b: name(y), x: line(y) })}`, sound: 'boo' }; }
    if (x.round > r) yield { shot: shot('caught', { ...base, who: q.right }), chap, grip: true, text: t((pick === q.right ? 'cke_yes' + r : 'cke_late') + kit, { a: name(q.right) }), sound: pick === q.right ? 'cheer' : undefined };
  }
  const n = x.done; if (!n) return;
  yield { shot: shot('end', { n }), chap: t('cke_sum', { p: x.pts, m: total * 2 }), title: t('cke_e' + n + kit), text: t(`cke_e${n}_s${kit}`, { a: CAKE_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- In der Sternwarte ----------
export const zodiacFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.zodiac; if (!x || !zodiacOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('zod_place' + kit, { date: o.date() }), on = () => s.zodiac === x && zodiacOpen(s), total = ZODIAC.length, shot = (what: ZodiacShot['what'], more: Partial<ZodiacShot> = {}): Shot => ({ k: 'zodiac', kit: x.kit, what, seed: x.seed, round: Math.min(x.round, total - 1), ...more });
  if (!x.round && x.pos === 1 && !x.slips) {
    let go = false;
    yield { shot: shot('scene'), chap: place, title: t('zod_t' + kit), text: t('zod_in' + kit), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Play', label: t('zod_go' + kit), sub: t('zod_go_s' + kit, { a: ZODIAC_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('zod_no' + kit), go: () => o.run({ t: 'zodiac', pick: -1 }) }] };
    if (!go || !on()) return;
  }
  while (on()) {
    const r = x.round, q = zodiacSky(x.seed, r), chap = t('zod_pts' + kit, { n: r + 1, m: total, p: x.pts }), was = x.pts;
    yield { shot: shot('show'), chap, text: t('zod_look' + r + kit), sound: 'move', ms: 6000, hold: true, grip: true };
    let bad: number | undefined;
    while (on() && x.round === r) {
      let pick = -1; const slips = x.slips, pos = x.pos;
      yield { shot: shot('draw', { pos, bad, hint: slips > 0 }), chap, text: bad !== undefined ? t('zod_miss' + kit, { n: ZODIAC_SLIPS - slips }) : pos === 1 ? t('zod_first' + kit) : t('zod_next' + kit, { a: pos, b: q.form.at.length }), hint: r || pos > 1 || slips ? undefined : { face: castHtml('mara'), text: t('zod_tip' + kit) }, sound: bad !== undefined ? 'boo' : pos > 1 ? 'select' : undefined, picks: q.stars.map((v, i) => ({ v, i })).filter(({ i }) => i >= pos).map(({ v, i }): Pick => ({ icon: '', bare: true, spot: zodiacSpot(v), label: t('zod_nr' + kit, { n: i + 1 }), go: () => { pick = i; } })) };
      if (pick < 0 || !on()) return; o.run({ t: 'zodiac', pick }); bad = pick === pos ? undefined : pick;
    }
    const won = x.pts - was; yield { shot: { k: 'zodiac', kit: x.kit, what: 'done', seed: x.seed, round: r, pos: won ? q.form.at.length : 1 }, chap: t('zod_pts' + kit, { n: r + 1, m: total, p: x.pts }), grip: true, text: `${t((won > 1 ? 'zod_yes' : won ? 'zod_ok' : 'zod_help') + kit)} ${t('zod_f_' + q.form.id + kit)}`, sound: won ? 'cheer' : undefined };
  }
  const n = x.done; if (!n) return;
  yield { shot: shot('end', { n }), chap: t('zod_sum', { p: x.pts, m: total * 2 }), title: t('zod_e' + n + kit), text: t(`zod_e${n}_s${kit}`, { a: ZODIAC_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Schattentheater ----------
export const shadowFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.shadow; if (!x || !shadowOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('shd_place' + kit, { date: o.date() }), on = () => s.shadow === x && shadowOpen(s), total = SHADOW_KINDS.length, shot = (what: ShadowShot['what'], more: Partial<ShadowShot> = {}): Shot => ({ k: 'shadow', kit: x.kit, what, seed: x.seed, round: Math.min(x.round, total - 1), ...more });
  if (!x.round) {
    let go = false;
    yield { shot: shot('scene'), chap: place, title: t('shd_t' + kit), text: t('shd_in' + kit), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Play', label: t('shd_go' + kit), sub: t('shd_go_s' + kit, { a: SHADOW_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('shd_no' + kit), go: () => o.run({ t: 'shadow', pick: -1 }) }] };
    if (!go || !on()) return;
  }
  while (on()) {
    const r = x.round, q = shadowRound(x.seed, r), name = (i: number): string => t('shd_n_' + q.items[i]), chap = () => t('shd_pts' + kit, { n: r + 1, m: total, p: x.hits }); let pick = -1;
    yield { shot: shot('ask'), chap: chap(), grip: true, text: t('shd_q_' + q.kind + kit), sound: 'move', hint: r ? undefined : { face: castHtml('emil'), text: t('shd_tip' + kit) }, picks: q.items.map((_, i): Pick => ({ icon: '', bare: true, spot: shadowSpot(i), label: name(i), go: () => { pick = i; } })) };
    if (pick < 0 || !on()) return; const at = shot('tell', { pick }); o.run({ t: 'shadow', pick }); const hit = pick === q.right;
    yield { shot: at, chap: chap(), grip: true, text: t((hit ? 'shd_yes' + (r % 3) : q.kind === 'pile' ? 'shd_miss' : 'shd_was') + kit, { a: name(q.right) }), sound: hit ? 'cheer' : 'boo' };
  }
  const n = x.done; if (!n) return;
  yield { shot: shot('end', { n }), chap: t('shd_sum' + kit, { p: x.hits, m: total }), title: t('shd_e' + n + kit), text: t(`shd_e${n}_s${kit}`, { a: SHADOW_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Fluglotse ----------
export const towerFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.tower; if (!x || !towerOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('atc_place' + kit, { date: o.date() }), on = () => s.tower === x && towerOpen(s), total = TOWER_N.length, shot = (what: TowerShot['what'], more: Partial<TowerShot> = {}): Shot => ({ k: 'tower', kit: x.kit, what, seed: x.seed, round: Math.min(x.round, total - 1), order: [...x.order], ...more });
  if (!x.round && !x.order.length) {
    let go = false;
    yield { shot: shot('scene'), chap: place, title: t('atc_t' + kit), text: t('atc_in' + kit), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Play', label: t('atc_go' + kit), sub: t('atc_go_s' + kit, { a: TOWER_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('atc_no' + kit), go: () => o.run({ t: 'tower', pick: -1 }) }] };
    if (!go || !on()) return;
  }
  while (on()) {
    const r = x.round, order = [...x.order], planes = towerPlanes(x.seed, r), sky = towerSky(planes, order), chap = () => t('atc_pts' + kit, { n: r + 1, m: total, p: x.hits }); let pick = -1;
    yield { shot: shot('ask'), chap: chap(), grip: true, text: t((order.length ? oneOf('atc_next', 3, r + order.length - 1) : 'atc_q' + r) + kit), sound: order.length ? undefined : 'move', hint: order.length || r > 1 ? undefined : { face: castHtml('emil'), text: t('atc_tip' + r + kit) }, picks: sky.open.map((i): Pick => ({ icon: '', bare: true, spot: towerSpot(i, planes.length), label: t((planes[i].big ? 'atc_plane_big' : 'atc_plane') + kit, { n: sky.left[i] }), go: () => { pick = i; } })) };
    if (pick < 0 || !on()) return; const done = [...order, pick], after = towerSky(planes, done), lost = after.away.filter((v, i) => v && !sky.away[i]).length; o.run({ t: 'tower', pick });
    yield { shot: shot('land', { round: r, order: done }), chap: chap(), grip: true, text: t((lost ? 'atc_lost' : planeTime(planes[pick]) > 1 ? 'atc_down_big' : oneOf('atc_down', 3, r + order.length)) + kit), sound: lost ? 'boo' : 'move', ms: lost ? 3000 : 2000, hold: true };
    if (!after.open.length) yield { shot: shot('ask', { round: r, order: done }), chap: chap(), grip: true, text: t((done.length === planes.length ? 'atc_all' : 'atc_some') + kit, { n: done.length, m: planes.length }), sound: done.length === planes.length ? 'cheer' : undefined };
  }
  const n = x.done; if (!n) return;
  yield { shot: shot('end', { n }), chap: t('atc_sum' + kit, { p: x.hits, m: TOWER_ALL }), title: t('atc_e' + n + kit), text: t(`atc_e${n}_s${kit}`, { a: TOWER_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Hilfe aus der Luft ----------
export const parcelFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.parcel; if (!x || !parcelOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('rlf_place' + kit, { date: o.date() }), on = () => s.parcel === x && parcelOpen(s), shot = (what: ParcelShot['what'], more: Partial<ParcelShot> = {}): Shot => ({ k: 'parcel', kit: x.kit, what, seed: x.seed, round: Math.min(x.got.length, PARCEL_N - 1), ...more });
  if (!x.got.length) {
    let go = false;
    yield { shot: shot('scene'), chap: place, title: t('rlf_t' + kit), text: t('rlf_in' + kit), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Play', label: t('rlf_go'), sub: t('rlf_go_s', { a: PARCEL_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('rlf_no' + kit), go: () => o.run({ t: 'parcel', at: -1 }) }] };
    if (!go || !on()) return;
  }
  while (on()) {
    const r = x.got.length, clock = { v: 500 }, chap = () => t('rlf_pts', { n: Math.min(PARCEL_N, r + 1), m: PARCEL_N, p: parcelSum(x.got) }), before = chap(); let at = -1;
    yield { shot: shot('aim', { clock }), chap: before, tap: true, grip: true, text: t('rlf_q' + r), hint: r === 1 || r === 3 ? undefined : { face: castHtml('emil'), text: t('rlf_tip' + r) }, picks: [{ icon: 'Hand', cls: 'say', label: t('rlf_now'), sub: t('cdn_now_s'), go: () => { at = clock.v; o.run({ t: 'parcel', at }); } }] };
    if (at < 0) return; const got = x.got[r], off = parcelOff(x.seed, r, at);
    yield { shot: shot('fall', { round: r, at }), chap: before, grip: true, text: t('rlf_fall'), sound: 'move', ms: 2400, hold: true };
    yield { shot: shot('hit', { round: r, at, got }), chap: chap(), grip: true, text: t(got > 1 ? 'rlf_h' + got + kit : off < 0 ? 'rlf_left' : 'rlf_right'), sound: got === 3 ? 'triumph' : got ? 'cheer' : 'boo' };
  }
  const n = x.done; if (!n) return;
  yield { shot: shot('end', { n }), chap: t('rlf_sum', { p: parcelSum(x.got), m: PARCEL_N * 3 }), title: t('rlf_e' + n + kit), text: t(`rlf_e${n}_s${kit}`, { a: PARCEL_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Tauziehen ----------
export const tugFilm = (o: Studio, fresh: boolean): Film => reel(cupped(o, 'tug', (function* (): Script {
  const s = o.s(), x = s.tug; if (!x || !tugOpen(s)) return;
  const c = o.name(x.foe), kit = x.kit ? '_1' : '', place = t('tgw_place' + kit, { date: o.date() }), on = () => s.tug === x && tugOpen(s), shot = (what: TugShot['what'], more: Partial<TugShot> = {}): Shot => ({ k: 'tug', kit: x.kit, what, own: land(s, s.player), foe: land(s, x.foe), ...more });
  if (!x.hits.length) {
    let go = false;
    yield { shot: shot('scene'), chap: place, title: t('tgw_t' + kit), text: t('tgw_in' + kit, { c }), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Play', label: t('tgw_go' + kit), sub: t('tgw_go_s', { a: TUG_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('tgw_no' + kit), go: () => o.run({ t: 'tug', off: null }) }] };
    if (!go || !on()) return;
  }
  const meter = (at: number, delta?: number): Beat['meter'] => ({ label: t('tgw_rope' + kit), v: tugMeter(at), text: t(at > 0 ? 'tgw_us' : at < 0 ? 'tgw_them' : 'tgw_even'), delta });
  while (on()) {
    const step = x.hits.length, at = tugAt(x.seed, x.hits), breath = tugBreath(x.seed, step), clock = { v: 100 }, chap = t('tgw_pts', { n: step + 1, m: TUG_PULLS }); let off: number | null = null;
    yield { shot: shot('aim', { step, at, breath, clock }), chap, tap: true, grip: true, text: t((breath ? 'tgw_puff' : step ? 'tgw_again' : 'tgw_ask') + kit), meter: meter(at), hint: step ? undefined : { face: castHtml('otto'), text: t('tgw_tip' + kit) }, picks: [{ icon: 'Hand', cls: 'say', label: t('tgw_now' + kit), sub: t('cdn_now_s'), go: () => { off = clock.v; o.run({ t: 'tug', off }); } }] };
    if (off === null) return; const hit = x.hits[step], to = tugAt(x.seed, x.hits);
    yield { shot: shot('pull', { from: at, at: to, hit, breath }), chap, grip: true, text: t('tgw_h' + hit + kit), meter: meter(to, to - at), sound: hit > 1 ? 'ring' : hit ? 'move' : 'boo', ms: 1500, hold: true };
  }
  const n = x.done; if (!n) return;
  yield { shot: shot('end', { n }), chap: place, title: t('tgw_e' + n + kit), text: t(`tgw_e${n}_s${kit}`, { a: TUG_STAB[n], c }), sound: n > 1 ? 'triumph' : 'cheer' };
})()), true);

// ---------- Wettangeln ----------
export const anglingFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.angling; if (!x || !anglingOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('agl_place' + kit, { date: o.date() }), on = () => s.angling === x && anglingOpen(s), shot = (what: AnglingShot['what'], more: Partial<AnglingShot> = {}): Shot => ({ k: 'angling', kit: x.kit, what, seed: x.seed, round: 0, ...more });
  if (!x.got.length) {
    let go = false;
    yield { shot: shot('scene'), chap: place, title: t('agl_t' + kit), text: t('agl_in' + kit), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Play', label: t('agl_go'), sub: t('agl_go_s', { a: ANGLING_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('agl_no' + kit), go: () => o.run({ t: 'angling', ms: null }) }] };
    if (!go || !on()) return;
  }
  const meter = (n: number, delta?: number): Beat['meter'] => ({ label: t('agl_pail'), v: Math.min(100, (n / ANGLING_TOP) * 100), text: t('agl_sum', { n, m: ANGLING_TOP }), delta });
  while (on()) {
    const round = x.got.length, last = round === ANGLING_N - 1, was = anglingSum(x.got), clock = { v: 0 }, chap = t('agl_pts', { n: round + 1, m: ANGLING_N }), caught = [...x.got]; let ms = -1;
    yield { shot: shot('aim', { round, clock, caught }), chap, tap: true, grip: true, text: t(last ? 'agl_big' + kit : round ? 'agl_again' : 'agl_ask'), meter: meter(was), hint: round ? undefined : { face: castHtml('otto'), text: t('agl_tip') }, picks: [{ icon: 'Hand', cls: 'say', label: t('agl_now'), sub: t('cdn_now_s'), go: () => { ms = clock.v; o.run({ t: 'angling', ms }); } }] };
    if (ms < 0) return; const hit = x.got[round], p = anglingPlan(x.seed, round), early = !hit && ms % p.lap < p.bite, sum = anglingSum(x.got);
    yield { shot: shot('pull', { round, hit, early, caught }), chap, grip: true, text: t(hit ? (last ? 'agl_pike' + kit : 'agl_h' + hit) : early ? 'agl_early' : 'agl_late'), meter: meter(sum, sum - was), sound: hit > 1 ? 'ring' : hit ? 'move' : 'boo', ms: 1700, hold: true };
  }
  const n = x.done; if (!n) return;
  yield { shot: shot('end', { n, caught: [...x.got] }), chap: place, title: t('agl_e' + n + kit), text: t(`agl_e${n}_s${kit}`, { a: ANGLING_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Passkontrolle ----------
export const passesFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.passes; if (!x || !passesOpen(s)) return;
  const place = t('pas_place', { date: o.date() }), on = () => s.passes === x && passesOpen(s), shot = (what: PassesShot['what'], more: Partial<PassesShot> = {}): Shot => ({ k: 'passes', what, seed: x.seed, round: 0, ...more });
  if (!x.got.length) {
    let go = false;
    yield { shot: shot('scene'), chap: place, title: t('pas_t'), text: t('pas_in'), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Play', label: t('pas_go'), sub: t('pas_go_s', { a: PASSES_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('pas_no'), go: () => o.run({ t: 'passes', ok: null }) }] };
    if (!go || !on()) return;
  }
  const meter = (n: number, delta?: number): Beat['meter'] => ({ label: t('pas_good'), v: (n / PASSES_N) * 100, text: t('pas_sum', { n, m: PASSES_N }), delta });
  while (on()) {
    const round = x.got.length, was = passesSum(x.got), { lie } = passesCase(x.seed, round), chap = t('pas_pts', { n: round + 1, m: PASSES_N }); let ok: boolean | undefined; const say = (v: boolean) => () => { ok = v; o.run({ t: 'passes', ok: v }); };
    yield { shot: shot('ask', { round }), chap, grip: true, text: t('pas_ask' + (round % 7)), meter: meter(was), hint: round ? undefined : { face: castHtml('mara'), text: t('pas_tip') }, picks: [{ icon: 'Check', label: t('pas_yes'), sub: t('pas_yes_s'), go: say(true) }, { icon: 'Hand', cls: 'war', label: t('pas_halt'), sub: t('pas_halt_s'), go: say(false) }] };
    if (ok === undefined) return; const right = x.got[round];
    yield { shot: shot('told', { round, ok, right }), chap, grip: true, text: t(lie ? (right ? 'pas_l_' + lie : 'pas_m_' + lie) : right ? 'pas_fine' : 'pas_sorry'), meter: meter(passesSum(x.got), right ? 1 : 0), sound: right ? 'ring' : 'boo', ms: 2600, hold: true };
  }
  const n = x.done; if (!n) return;
  yield { shot: shot('end', { n }), chap: place, title: t('pas_e' + n), text: t(`pas_e${n}_s`, { a: PASSES_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Die neue Landkarte ----------
export const atlasFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.atlas; if (!x || !atlasOpen(s)) return;
  const place = t('alt_place', { date: o.date() }), on = () => s.atlas === x && atlasOpen(s), shot = (what: AtlasShot['what'], more: Partial<AtlasShot> = {}): Shot => ({ k: 'atlas', what, seed: x.seed, round: x.round, ...more });
  if (!atlasBegun(s)) {
    let go = false;
    yield { shot: shot('scene'), chap: place, title: t('alt_t'), text: t('alt_in'), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Play', label: t('alt_go'), sub: t('alt_go_s', { a: ATLAS_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('alt_no'), go: () => o.run({ t: 'atlas', at: null, ink: 1 }) }] };
    if (!go || !on()) return;
  }
  const meter = (): Beat['meter'] => ({ label: t('alt_neat'), v: Math.max(6, 100 - 14 * x.fixes), text: t(x.fixes ? 'alt_fix' : 'alt_clean', { n: x.fixes }) });
  let pot = 1, last = -1, word = '';
  while (on()) {
    const round = x.round, m = atlasMap(x.seed, round), chap = t('alt_pts', { n: round + 1, m: ATLAS_ROUNDS }), was = [...x.ink], tip = x.fixes > 1 ? atlasTip(m, was) : null; let at = -1, dip = 0;
    const pots = [1, 2, 3].map((v): Pick => ({ icon: '', svg: potHtml(v), cls: v === pot ? 'pot third' : 'pot', spot: potSpot(v), label: t('alt_c' + v), go: () => { dip = v; } }));
    yield { shot: shot('map', { ink: was, pot, last, tip: tip?.land }), chap, grip: true, sound: last >= 0 ? 'select' : undefined, text: word || t('alt_ask' + round), meter: meter(), hint: tip ? advice('mara', t('alt_rat', { x: t('alt_c' + tip.ink) })) : round || word ? undefined : { face: castHtml('mara'), text: t('alt_tip') }, picks: [...pots, ...m.land.flatMap((l, i): Pick[] => (m.given.includes(l) ? [] : [{ icon: '', bare: true, spot: atlasSpot(m, i), label: t('alt_land', { n: l + 1, x: t('alt_c' + was[l]) }), go: () => { at = l; } }])), ...(atlasBegun(s) ? [{ icon: 'Check', cls: 'quiet', label: t('alt_stop'), sub: t('alt_stop_s'), go: () => { at = -2; o.run({ t: 'atlas', at: -1, ink: 1 }); } }] : [])] };
    if (dip) { pot = dip; last = -1; word = t('alt_pot', { x: t('alt_c' + pot) }); continue; } if (at === -2) break; if (at < 0 || !on()) return;
    if (was[at] === pot) { last = -1; word = t('alt_same'); continue; }
    const ink = was.map((v, i) => (i === at ? pot : v)), bad = atlasClash(m, ink).some((q) => q.includes(at)); o.run({ t: 'atlas', at, ink: pot }); last = at; word = t(bad ? 'alt_bad' : ink.includes(0) ? 'alt_ok' : 'alt_near');
    if (s.atlas !== x || x.round !== round) { yield { shot: { k: 'atlas', what: 'map', seed: x.seed, round, ink, last, glad: true }, chap, grip: true, text: t('alt_up' + round), meter: meter(), sound: 'cheer', ms: 2800 }; last = -1; word = ''; }
  }
  const n = x.done; if (!n) return;
  yield { shot: { k: 'atlas', what: 'end', seed: x.seed, round: 1, n }, chap: place, title: t('alt_e' + n), text: t(`alt_e${n}_s`, { a: ATLAS_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Murmelbahn ----------
export const marblesFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.marbles; if (!x || !marblesOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('mrb_place' + kit, { date: o.date() }), on = () => s.marbles === x && marblesOpen(s), shot = (what: MarblesShot['what'], more: Partial<MarblesShot> = {}): Shot => ({ k: 'marbles', kit: x.kit, what, seed: x.seed, round: 0, ...more });
  if (!x.got.length) {
    let go = false;
    yield { shot: shot('scene'), chap: place, title: t('mrb_t' + kit), text: t('mrb_in' + kit), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Play', label: t('mrb_go' + kit), sub: t('mrb_go_s' + kit, { a: MARBLES_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('mrb_no' + kit), go: () => o.run({ t: 'marbles', hole: null }) }] };
    if (!go || !on()) return;
  }
  const meter = (n: number, delta?: number): Beat['meter'] => ({ label: t('mrb_hits' + kit), v: (n / MARBLES_N) * 100, text: t('pas_sum', { n, m: MARBLES_N }), delta });
  while (on()) {
    const round = x.got.length, was = marblesSum(x.got), chap = t('mrb_pts' + kit, { n: round + 1, m: MARBLES_N }); let hole = -1;
    yield { shot: shot('ask', { round }), chap, grip: true, text: t('mrb_ask' + round + kit), meter: meter(was), hint: round ? undefined : { face: castHtml('emil'), text: t('mrb_tip' + kit) }, picks: Array.from({ length: MARBLES_COLS }, (_, i): Pick => ({ icon: '', svg: '', cls: 'num', spot: holeSpot(i), label: String(i + 1), go: () => { hole = i; } })) };
    if (hole < 0 || !on()) return; o.run({ t: 'marbles', hole }); const hit = hole === marbleBoard(x.seed, round).best, secs = marbleTime(MARBLES_ROWS[round]), roll = shot('roll', { round, hole });
    yield { shot: roll, chap, grip: true, text: t(oneOf('mrb_roll', 3, round) + kit), meter: meter(was), sound: 'move', ms: secs * 1000, hold: true };
    yield { shot: shot('roll', { round, hole, home: true }), chap, grip: true, text: t((hit ? 'mrb_yes' + round : 'mrb_miss') + kit), meter: meter(marblesSum(x.got), hit ? 1 : 0), sound: hit ? 'cheer' : 'boo', ms: hit ? 2200 : 3600 };
  }
  const n = x.done; if (!n) return;
  yield { shot: shot('end', { round: MARBLES_N - 1, n }), chap: place, title: t('mrb_e' + n + kit), text: t(`mrb_e${n}_s${kit}`, { a: MARBLES_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Kofferpacken ----------
export const suitcaseFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.suitcase; if (!x || !suitcaseOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('cse_place' + kit, { date: o.date() }), on = () => s.suitcase === x && suitcaseOpen(s), shot = (what: SuitcaseShot['what'], more: Partial<SuitcaseShot> = {}): Shot => ({ k: 'suitcase', kit: x.kit, what, seed: x.seed, round: x.round, ...more });
  if (!suitcaseBegun(s)) {
    let go = false;
    yield { shot: shot('scene'), chap: place, title: t('cse_t' + kit), text: t('cse_in' + kit), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Play', label: t('cse_go' + kit), sub: t('cse_go_s', { a: SUITCASE_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('cse_no' + kit), go: () => o.run({ t: 'suitcase', part: null, at: 0 }) }] };
    if (!go || !on()) return;
  }
  const meter = (): Beat['meter'] => ({ label: t('cse_neat' + kit), v: Math.max(6, 100 - 9 * x.outs), text: t((x.outs ? 'cse_out' : 'cse_clean') + kit, { n: x.outs }) });
  let held = Math.max(0, x.spots.indexOf(-1)), last = -1, word = '';
  while (on()) {
    const round = x.round, m = suitcaseSet(x.seed, round), chap = t('cse_pts' + kit, { n: round + 1, m: SUITCASE_ROUNDS }), was = [...x.spots], grid = suitcaseGrid(m, was); let part = -1, at = -1, shut = false;
    const tip = x.outs > 2 ? suitcaseTip(m, was, held) : null, slot = (i: number): Record<string, number> => ({ x: (i % m.w) + 1, y: Math.floor(i / m.w) + 1 }), rat = !tip ? '' : 'put' in tip ? t('cse_put' + kit, slot(tip.put)) : t('cse_rat' + kit, slot(tip.out));
    const parts = was.flatMap((v, i): Pick[] => (v >= 0 ? [] : [{ icon: '', svg: partHtml(m, i, x.kit), cls: i === held ? 'num part third' : 'num part', spot: partSpot(m, i), label: t('cse_part' + kit, { n: i + 1 }), go: () => { part = i; } }]));
    yield { shot: shot('pack', { spots: was, held, last }), chap, grip: true, sound: last >= 0 ? 'select' : undefined, text: word || t('cse_ask' + round + kit), meter: meter(), hint: round || word ? advice('mara', rat) : { face: castHtml('mara'), text: t('cse_tip' + kit) }, picks: [...parts, ...grid.map((v, i): Pick => ({ icon: '', bare: true, spot: slotSpot(m, i), label: v < 0 ? t('cse_cell', { x: (i % m.w) + 1, y: Math.floor(i / m.w) + 1 }) : t('cse_take' + kit, { n: v + 1 }), go: () => { at = i; } })), { icon: 'Check', cls: 'quiet', label: t('cse_shut' + kit), sub: t('cse_shut_s' + kit), go: () => { shut = true; o.run({ t: 'suitcase', part: -1, at: 0 }); } }] };
    if (shut) break; if (part >= 0) { held = part; last = -1; word = t('cse_held' + kit); continue; } if (at < 0 || !on()) return; last = -1;
    if (grid[at] >= 0) { held = grid[at]; o.run({ t: 'suitcase', part: held, at: -1 }); word = t('cse_back' + kit); continue; }
    if (!suitcaseFits(m, was, held, at)) { word = t('cse_big' + kit); continue; }
    const spots = was.map((v, i) => (i === held ? at : v)); o.run({ t: 'suitcase', part: held, at }); last = held; held = Math.max(0, spots.indexOf(-1)); word = t(spots.filter((v) => v < 0).length === 1 ? 'cse_near' + kit : 'cse_ok' + kit);
    if (s.suitcase !== x || x.round !== round) { yield { shot: { k: 'suitcase', kit: x.kit, what: 'pack', seed: x.seed, round, spots, last, shut: true }, chap, grip: true, text: t('cse_up' + round + kit), meter: meter(), sound: 'cheer', ms: 2600 }; last = -1; held = 0; word = ''; }
  }
  const n = x.done; if (!n) return;
  yield { shot: { k: 'suitcase', kit: x.kit, what: 'end', seed: x.seed, round: 1, n }, chap: place, title: t('cse_e' + n + kit), text: t(`cse_e${n}_s${kit}`, { a: SUITCASE_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Kettenfeuerwerk ----------
export const fireworksFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.fireworks; if (!x || !fireworksOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('fwk_place' + kit, { date: o.date() }), on = () => s.fireworks === x && fireworksOpen(s), shot = (what: FireworksShot['what'], more: Partial<FireworksShot> = {}): Shot => ({ k: 'fireworks', kit: x.kit, what, seed: x.seed, round: x.got.length, ...more });
  if (!fireworksBegun(s)) {
    let go = false;
    yield { shot: shot('scene'), chap: place, title: t('fwk_t' + kit), text: t('fwk_in' + kit), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Play', label: t('fwk_go' + kit), sub: t('fwk_go_s' + kit, { a: FIREWORKS_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('fwk_no' + kit), go: () => o.run({ t: 'fireworks', at: null }) }] };
    if (!go || !on()) return;
  }
  while (on()) {
    const round = x.got.length, m = fireworksSky(x.seed, round), lit = [...x.lit], was = fireworksChain(m.hits, lit), chap = t('fwk_pts' + kit, { n: round + 1, m: FIREWORKS_ROUNDS }), all = m.all.length, left = m.m - lit.length; let at = -1;
    const meter = (n: number): Beat['meter'] => ({ label: t('fwk_sky' + kit), v: (100 * n) / all, text: t('fwk_of', { n, m: all }) });
    yield { shot: shot('sky', { lit }), chap, grip: true, text: t((lit.length ? 'fwk_ask_last' : 'fwk_ask' + round) + kit), meter: meter(fireworksLit(m, lit)), hint: round || lit.length ? undefined : { face: castHtml('mara'), text: t('fwk_tip' + kit) }, picks: m.all.flatMap((l, i): Pick[] => (was[i] >= 0 ? [] : [{ icon: 'Flame', cls: 'num', spot: fireworksSpot(l), label: t('fwk_lamp' + l.r + kit, { n: i + 1 }), bare: true, go: () => { at = i; } }])) };
    if (at < 0 || !on()) return; const run = burnTime(x.seed, round, lit, at), now = [...lit, at], n = fireworksLit(m, now), done = n === all, over = done || left === 1; o.run({ t: 'fireworks', at });
    yield { shot: { k: 'fireworks', kit: x.kit, what: 'sky', seed: x.seed, round, lit, burn: at }, chap, grip: true, text: t('fwk_run' + kit), sound: x.kit ? 'cheer' : 'battle', ms: 1000 * (0.35 + run + 0.9) };
    if (over) yield { shot: { k: 'fireworks', kit: x.kit, what: 'sky', seed: x.seed, round, lit: now, tell: done ? undefined : m.best }, chap, grip: true, text: t((done ? 'fwk_full' + (round % 3) : 'fwk_dark') + kit, { n: all - n }), meter: meter(n), sound: done ? 'triumph' : 'alarm', ms: done ? 2600 : 3800 };
  }
  const n = x.done; if (!n) return;
  yield { shot: { k: 'fireworks', kit: x.kit, what: 'end', seed: x.seed, round: 2, n }, chap: place, title: t('fwk_e' + n + kit), text: t(`fwk_e${n}_s${kit}`, { a: FIREWORKS_STAB[n], n: x.got.reduce((a, b) => a + b, 0), m: FIREWORKS_SIZE.reduce((a, q) => a + q.n, 0) }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Seifenkistenrennen ----------
export const soapboxFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.soapbox; if (!x || !soapboxOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('spb_place' + kit, { date: o.date() }), on = () => s.soapbox === x && soapboxOpen(s), clock = { v: 0 }, m = soapboxHill(x.seed); let slow = !!x.slow;
  if (!soapboxBegun(s)) {
    let go = false;
    yield { shot: { k: 'soapbox', kit: x.kit, what: 'scene', seed: x.seed }, chap: place, title: t('spb_t' + kit), text: t('spb_in' + kit), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Play', label: t('spb_go'), sub: t('spb_go_s', { a: SOAPBOX_STAB[3] }), go: () => { go = true; } }, { icon: 'Hourglass', label: t('spb_slow'), sub: t('spb_slow_s', { a: SOAPBOX_STAB[2] }), go: () => { go = slow = true; } }, { icon: 'X', cls: 'quiet', label: t('spb_no' + kit), go: () => o.run({ t: 'soapbox', lane: null }) }] };
    if (!go || !on()) return;
  }
  let lane = x.lane, was = lane, fx = 0; const chap = t('spb_t' + kit), meter = (): Beat['meter'] => ({ label: t('spb_stars'), v: (100 * x.got) / m.stars, text: t(x.hits ? 'spb_hits' : 'spb_of', { n: x.got, m: m.stars, h: x.hits }), delta: fx === 1 ? -1 : fx === 2 ? 1 : undefined });
  yield { shot: { k: 'soapbox', kit: x.kit, what: 'ride', seed: x.seed, row: x.row, lane, was, wait: true }, chap, grip: true, hold: true, text: t('spb_set'), hint: { face: castHtml('otto'), text: t('spb_tip') }, sound: 'notify', ms: 3400 };
  while (on()) {
    const row = x.row, need = soapboxTime(row, slow), text = t((fx === 1 ? `spb_hit${(x.hits + 4) % 5}` : 'spb_ride' + (row >= SOAPBOX_ROWS - 4 ? 4 : Math.floor(row / 4) || '')) + kit); let from = 0; was = lane;
    for (let turn = 0; turn < 3 && need - from > 0.05; turn++) { // jede Lenkbewegung ist eine neue Einstellung, die dort weiterfährt, wo die letzte war
      let d = 0; clock.v = from; const steer = (e: number, icon: string, key: string): Pick => ({ icon, cls: 'third turn', key, off: lane + e < 0 || lane + e > 2, label: t(e < 0 ? 'spb_left' : 'spb_right'), spot: [e < 0 ? 200 : 500, 60, 300, 320], go: () => { d = e; } });
      yield { shot: { k: 'soapbox', kit: x.kit, what: 'ride', seed: x.seed, row, from, need, lane, was, fx, clock }, chap, grip: true, text, meter: meter(), sound: turn ? undefined : fx === 1 ? 'deny' : fx === 2 ? 'select' : undefined, ms: 1000 * (need - from), picks: [steer(-1, 'ArrowLeft', 'ArrowLeft'), steer(1, 'ArrowRight', 'ArrowRight')] };
      if (!d) break; was = lane; lane += d; from = clock.v;
    }
    if (!on()) return; fx = m.rows[row][lane]; o.run({ t: 'soapbox', lane, slow: slow || undefined });
  }
  const n = x.done; if (!n) return;
  yield { shot: { k: 'soapbox', kit: x.kit, what: 'ride', seed: x.seed, row: SOAPBOX_ROWS, need: 1.1, lane, was: lane, fx }, chap, grip: true, hold: true, text: t('spb_in_goal'), meter: meter(), sound: fx === 1 ? 'deny' : 'cheer', ms: 1500 };
  yield { shot: { k: 'soapbox', kit: x.kit, what: 'end', seed: x.seed, n }, chap: place, title: t('spb_e' + n + kit), text: t(`spb_e${n}_s${kit}`, { a: SOAPBOX_STAB[n], n: x.got, m: m.stars }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Gänsealarm ----------
export const geeseFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.geese; if (!x || !geeseOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('gee_place' + kit, { date: o.date() }), on = () => s.geese === x && geeseOpen(s), m = geeseShow(x.seed), clock = { v: 0 }, gone: [number, number][] = []; let go = false;
  yield { shot: { k: 'geese', kit: x.kit, what: 'scene', seed: x.seed }, chap: place, title: t('gee_t' + kit), text: t('gee_in' + kit), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Play', label: t('gee_go'), sub: t('gee_go_s' + kit, { a: GEESE_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('gee_no' + kit), go: () => o.run({ t: 'geese', got: null, oops: 0 }) }] };
  if (!go || !on()) return; const chap = t('gee_t' + kit);
  yield { shot: { k: 'geese', kit: x.kit, what: 'play', seed: x.seed, wait: true }, chap, grip: true, hold: true, text: t('gee_set' + kit), hint: { face: castHtml('mara'), text: t('gee_tip' + kit) }, sound: 'notify', ms: 4200 };
  let from = 0, puff: [number, number] | undefined, sound: Beat['sound'], note = '', noteAt = -9, lines = 0; const oops = () => gone.filter(([i]) => m.list[i].man).length, got = () => gone.length - oops();
  for (let taps = 0; from < m.end; ) { // jeder Tipp ist eine neue Einstellung, die Uhr läuft weiter; auch wenn eine Gans gefressen hat, wird neu gezählt
    const list = gone.map((g) => g[0]), miss = m.list.filter((p, i) => !p.man && !list.includes(i) && p.at + p.up + 0.15 < from).length, next = Math.min(m.end, ...m.list.flatMap((p, i) => (!p.man && !list.includes(i) && p.at + p.up + 0.16 > from ? [p.at + p.up + 0.16] : []))), tired = taps >= 60; let bed = -1; clock.v = from;
    yield { shot: { k: 'geese', kit: x.kit, what: 'play', seed: x.seed, from, gone: [...gone], puff, clock }, chap, grip: true, hold: true, text: t((from - noteAt < 1.4 ? note : oneOf('gee_play', 4, Math.floor(from / 6))) + kit), sound, meter: { label: t('gee_roses' + kit), v: 100 - (100 * miss) / m.geese, text: t(oops() ? 'gee_oops' + kit : 'gee_of', { n: got(), m: miss, h: oops() }), delta: sound === 'deny' ? -1 : undefined }, ms: 1000 * ((tired ? m.end : next) - from), picks: tired ? undefined : Array.from({ length: 9 }, (_, i): Pick => ({ icon: '', bare: true, key: String(i + 1), spot: geeseSpot(i), label: t('gee_bed' + kit, { n: i + 1 }), go: () => { bed = i; } })) };
    if (!on()) return; if (bed < 0) { from = tired ? m.end : next; const lost = m.list.some((p, i) => !p.man && !list.includes(i) && Math.abs(p.at + p.up + 0.16 - from) < 0.01); sound = lost ? 'deny' : undefined; if (lost) { note = `gee_lost${lines++ % 4}`; noteAt = from; } continue; }
    taps++; from = Math.max(from, clock.v); const i = geeseAt(m, bed, from, list); puff = i < 0 ? [bed, from] : undefined; if (i >= 0) gone.push([i, from]); sound = i < 0 ? 'click' : m.list[i].man ? 'deny' : 'select'; if (i >= 0 && m.list[i].man) { note = `gee_man${oops() % 2}`; noteAt = from; }
  }
  if (!on()) return; const g = got(); o.run({ t: 'geese', got: g, oops: oops() }); const n = x.done; if (!n) return;
  yield { shot: { k: 'geese', kit: x.kit, what: 'end', seed: x.seed, n }, chap: place, title: t('gee_e' + n + kit), text: t(`gee_e${n}_s${kit}`, { a: GEESE_STAB[n], n: g, m: m.geese }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Feldküche ----------
export const canteenFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.canteen; if (!x || !canteenOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('ktc_place' + kit, { date: o.date() }), on = () => s.canteen === x && canteenOpen(s), all = canteenQueue(x.seed), clock = { v: 0 }; let go = false, served = 0, spilt = 0;
  yield { shot: { k: 'canteen', kit: x.kit, what: 'scene', seed: x.seed }, chap: place, title: t('ktc_t' + kit), text: t('ktc_in' + kit), sound: fresh ? 'cheer' : undefined, hint: { face: castHtml('otto'), text: t('ktc_tip' + kit) }, picks: [{ icon: 'CookingPot', label: t('ktc_go' + kit), sub: t('ktc_go_s' + kit, { a: CANTEEN_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('ktc_no' + kit), go: () => o.run({ t: 'canteen', served: null, spilt: 0 }) }] };
  if (!go || !on()) return; const chap = t('ktc_t' + kit), meter = (bad = false): Beat['meter'] => ({ label: t('ktc_full' + kit), v: (100 * served) / CANTEEN_N, text: t('ktc_of', { n: served, m: CANTEEN_N }), delta: bad ? -1 : undefined });
  for (let i = 0; i < CANTEEN_N; i++) {
    const g = all[i], have: number[] = []; let from = 0, wrong = 0, last: CanteenShot['last'], end = 0;
    while (!end) { // jeder Griff ist eine neue Einstellung, die Geduld läuft weiter
      let f = -1; clock.v = from;
      yield { shot: { k: 'canteen', kit: x.kit, what: 'play', seed: x.seed, i, have: [...have], from, last, clock }, chap, grip: true, hold: true, text: t((last && !last[1] ? `ktc_bad${spilt % 2}` : oneOf('ktc_play', 5, i)) + kit), meter: meter(!!last && !last[1]), sound: last ? (last[1] ? 'select' : 'deny') : undefined, ms: 1000 * (g.time - from), picks: Array.from({ length: 6 }, (_, q): Pick => ({ icon: '', bare: true, key: String(q + 1), spot: foodSpot(q), label: t('ktc_f' + q + kit), go: () => { f = q; } })) };
      if (!on()) return; if (f < 0) { end = 2; break; }
      const ok = canteenLeft(g, have).includes(f); last = [f, ok]; from = Math.max(from, clock.v); if (ok) have.push(f); else { spilt++; wrong++; } if (have.length === g.want.length) end = 1; else if (wrong === CANTEEN_SPILL || from >= g.time) end = 2;
    }
    if (end === 1) served++;
    yield { shot: { k: 'canteen', kit: x.kit, what: 'play', seed: x.seed, i, have, from: Math.min(from, g.time), last, out: end }, chap, grip: true, hold: true, text: t((end === 1 ? `ktc_fed${served % 3}` : wrong === CANTEEN_SPILL ? oneOf('ktc_drop', 2, i) : 'ktc_late') + kit), meter: meter(end === 2), sound: end === 1 ? 'cheer' : 'loss', ms: end === 1 ? 1000 : 1500 };
  }
  if (!on()) return; o.run({ t: 'canteen', served, spilt }); const n = x.done; if (!n) return;
  yield { shot: { k: 'canteen', kit: x.kit, what: 'end', seed: x.seed, n }, chap: place, title: t('ktc_e' + n + kit), text: t(`ktc_e${n}_s${kit}`, { a: CANTEEN_STAB[n], n: served, m: CANTEEN_N }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Radio Heimat ----------
export const radioFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.radio; if (!x || !radioOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('rho_place' + kit, { date: o.date() }), on = () => s.radio === x && radioOpen(s), all = radioPlan(x.seed), of = all.reduce((a, r) => a + r.ears.reduce((q, _, i) => q + radioBest(r, i), 0), 0), picks: number[] = []; let go = false, heard = 0;
  yield { shot: { k: 'radio', kit: x.kit, what: 'scene', seed: x.seed }, chap: place, title: t('rho_t' + kit), text: t(radioIntro(x)), sound: fresh ? 'notify' : undefined, picks: [{ icon: 'Play', label: t('rho_go' + kit), sub: t('rho_go_s' + kit, { a: RADIO_AID[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('rho_no' + kit), go: () => o.run({ t: 'radio', picks: null }) }] };
  if (!go) return;
  for (let r = 0; r < RADIO_ROUNDS; r++) {
    const q = all[r], chap = `${t('rho_t' + kit)} · ${t('rho_song' + kit, { n: r + 1, m: RADIO_ROUNDS })}`, meter = (delta?: number): Beat['meter'] => ({ label: t('rho_ears' + kit), v: (100 * heard) / of, text: String(heard), delta }); if (!on()) return;
    yield { shot: { k: 'radio', kit: x.kit, what: 'watch', seed: x.seed, r }, chap, grip: true, hold: true, text: t('rho_see' + r + kit), hint: r ? undefined : { face: castHtml('mara'), text: t('rho_tip' + kit) }, sound: 'select', ms: 1000 * (0.7 + RADIO_HOP * (q.shown - 1) + 1.1) };
    for (let i = 0; i < RADIO_SENDS; i++) {
      let h = -1; if (!on()) return;
      yield { shot: { k: 'radio', kit: x.kit, what: 'play', seed: x.seed, r, i }, chap, grip: true, hold: true, text: t(oneOf('rho_play', 3, r + i) + kit), meter: meter(), picks: Array.from({ length: RADIO_HOUSES }, (_, k): Pick => ({ icon: '', bare: true, key: String(k + 1), spot: homeSpot(k), label: t('rho_h' + kit, { n: k + 1, e: q.ears[i][k] }), go: () => { h = k; } })) };
      if (h < 0) return; picks.push(h); const plus = radioHeard(q, i, h), jam = h === radioJam(q, i); heard += plus;
      yield { shot: { k: 'radio', kit: x.kit, what: 'air', seed: x.seed, r, i, pick: h }, chap, grip: true, hold: true, text: t((jam ? 'rho_jam' + (picks.length % 3) : plus === radioBest(q, i) ? 'rho_ok' + (picks.length % 3) : !plus ? 'rho_few1' : picks.length % 2 ? 'rho_few0' : 'rho_few2') + kit), meter: meter(jam ? -1 : plus || undefined), sound: jam ? 'deny' : 'cheer', ms: jam ? 2300 : 1800 };
    }
  }
  if (!on()) return; o.run({ t: 'radio', picks }); const n = x.done; if (!n) return;
  yield { shot: { k: 'radio', kit: x.kit, what: 'end', seed: x.seed, n }, chap: place, title: t('rho_e' + n + kit), text: t(`rho_e${n}_s${kit}`, { a: RADIO_AID[n], n: heard, m: of }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Drahtseilakt ----------
export const ropeFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.rope; if (!x || !ropeOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('rop_place' + kit, { date: o.date() }), on = () => s.rope === x && ropeOpen(s), clock = { v: 0 }, all = ROPE_GUSTS * ROPE_GUST; let go = false, falls = 0;
  yield { shot: { k: 'rope', kit: x.kit, what: 'scene' }, chap: place, title: t('rop_t' + kit), text: t('rop_in' + kit), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Play', label: t('rop_go'), sub: t('rop_go_s', { a: ROPE_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('rop_no' + kit), go: () => o.run({ t: 'rope', falls: null }) }] };
  if (!go || !on()) return; const chap = t('rop_t' + kit);
  yield { shot: { k: 'rope', kit: x.kit, what: 'walk', wait: true, wind: ropeWind(x.seed, 0) }, chap, grip: true, hold: true, text: t('rop_set'), hint: { face: castHtml('mara'), text: t('rop_tip') }, sound: 'notify', ms: 4400 };
  let from = 0, lean: Lean = { a: 0, v: 0.08 }, stuck = 0, sound: Beat['sound'];
  while (from < all - 0.01 && falls < ROPE_NETS && stuck < 12) { // jeder Tipp und jede Böe ist eine neue Einstellung mit der Neigung von eben
    const i = Math.min(ROPE_GUSTS - 1, Math.floor(from / ROPE_GUST + 1e-6)), wind = ropeWind(x.seed, i), rest = Math.min(all, (i + 1) * ROPE_GUST) - from, need = ropeFall(lean, wind, rest); let d = 0; clock.v = 0;
    const push = (e: number, icon: string): Pick => ({ icon, cls: 'third turn', key: icon, label: t(e < 0 ? 'rop_left' : 'rop_right'), spot: [e < 0 ? 200 : 500, 60, 300, 320], go: () => { d = e; } });
    yield { shot: { k: 'rope', kit: x.kit, what: 'walk', from, lean, wind, falls, clock }, chap, grip: true, hold: true, text: t(oneOf('rop_walk', 3, i / 3)), sound, meter: { label: t('rop_way'), v: (100 * from) / all, text: t(falls ? 'rop_nets' + kit : 'rop_dry', { n: falls }) }, ms: Math.max(30, 1000 * need), picks: [push(-1, 'ArrowLeft'), push(1, 'ArrowRight')] };
    if (!on()) return; const dt = d ? Math.min(clock.v, need) : need; sound = undefined; stuck = d && dt < 0.01 ? stuck + 1 : 0; from += dt; lean = ropeAt(lean, wind, dt); if (d) { lean = { a: lean.a, v: lean.v + d * ROPE_KICK }; continue; } if (need >= rest) { sound = 'move'; continue; }
    falls++; yield { shot: { k: 'rope', kit: x.kit, what: 'walk', from, lean, wind, fall: Math.sign(lean.a) || 1, falls }, chap, grip: true, hold: true, text: t((falls < ROPE_NETS ? oneOf('rop_boing', 2, falls - 1) : 'rop_enough') + kit), sound: 'deny', ms: 2300 }; lean = { a: 0, v: 0 };
  }
  if (!on()) return; o.run({ t: 'rope', falls }); const n = x.done; if (!n) return;
  yield { shot: { k: 'rope', kit: x.kit, what: 'end', n }, chap: place, title: t('rop_e' + n + kit), text: t(`rop_e${n}_s${kit}`, { a: ROPE_STAB[n], n: falls }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Minigolf ----------
export const golfFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.golf; if (!x || !golfOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('glf_place' + kit, { date: o.date() }), on = () => s.golf === x && golfOpen(s), clock = { v: 0 }, seed = x.seed, greens = golfGreens(seed); let go = false, all = 0;
  yield { shot: { k: 'golf', kit: x.kit, what: 'scene', seed }, chap: place, title: t('glf_t' + kit), text: t('glf_in' + kit), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Play', label: t('glf_go' + kit), sub: t('glf_go_s', { a: GOLF_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('glf_no' + kit), go: () => o.run({ t: 'golf', hits: null }) }] };
  for (let i = 0; go && i < GOLF_HOLES; i++) {
    const g = greens[i], chap = t('glf_hole', { n: i + 1, m: GOLF_HOLES }), tip = i ? undefined : { face: castHtml('mara'), text: t('glf_tip') }; let at: Spot = g.tee, hits = 0, home = false;
    while (!home && hits < GOLF_MAX) { // erst schwenkt der Pfeil, dann pendelt die Kraft, dann rollt der Ball
      if (!on()) return; const base = { k: 'golf', kit: x.kit, seed, i, at } as const, meter = { label: t('glf_try'), v: (100 * hits) / GOLF_MAX, text: t('glf_sum', { n: hits + 1, m: GOLF_MAX, all }) }, mid = golfMid(g, at), hint = hits ? undefined : tip; clock.v = 0;
      const tap = (label: string): Pick[] => [{ icon: 'Hand', cls: 'third', key: ' ', label: t(label), spot: [200, 60, 600, 320], go: () => {} }];
      yield { shot: { ...base, what: 'aim', clock }, chap, grip: true, hold: true, text: hits ? t(oneOf('glf_aim', 3, all + hits)) : t('glf_' + g.id + kit), hint, meter, picks: tap('glf_way') }; if (!on()) return;
      const a = golfAim(mid, clock.v); clock.v = 0;
      yield { shot: { ...base, what: 'force', a, clock }, chap, grip: true, hold: true, text: t(oneOf('glf_force', 4, all + hits)), hint, meter, sound: 'select', picks: tap('glf_hit') }; if (!on()) return;
      const roll = golfRoll(g, at, a, golfForce(clock.v)); hits++; home = roll.how === 'in';
      yield { shot: { ...base, what: 'roll', a, roll }, chap, grip: true, hold: true, text: '', sound: 'click', ms: 160 + (roll.pts.length * 1000) / 60 };
      if (roll.how !== 'wet') at = roll.pts[roll.pts.length - 1]; const last = !home && hits >= GOLF_MAX;
      if (home || last || roll.how === 'wet') yield { shot: { ...base, what: 'roll', a, roll, from: 0.16 + roll.pts.length / 60 }, chap, grip: true, hold: true, text: t(home ? (hits === 1 ? 'glf_one' : 'glf_home') : last ? 'glf_last' + kit : 'glf_wet' + kit, { n: hits }), sound: home ? 'cheer' : roll.how === 'wet' ? 'deny' : 'boo', ms: 2300 };
    }
    all += home ? hits : GOLF_MAX + 1;
  }
  if (!go || !on()) return; o.run({ t: 'golf', hits: all }); const n = x.done; if (!n) return;
  yield { shot: { k: 'golf', kit: x.kit, what: 'end', seed, n }, chap: place, title: t('glf_e' + n + kit), text: t(`glf_e${n}_s${kit}`, { a: GOLF_STAB[n], n: all }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Versteigerung ----------
const HALL_TIME = 9;
export const saleFilm = (o: Studio, _fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), g = s.gavel; if (!g || !gavelOpen(s)) return; const p = s.player, own = land(s, p), lot = t('lot_' + g.lot), chap = t('gvl', { lot }), on = () => s.gavel === g && gavelOpen(s), seat = (c: number) => (c === p ? 3 : g.bids.findIndex((b) => b.c === c));
  const shot = (more: Partial<Shot & { k: 'sale' }> = {}): Shot => ({ k: 'sale', lot: g.lot, own, seats: g.bids.map((b) => ({ land: land(s, b.c), mood: s.gavel === g ? gavelMood(s, b) : b.out ? 'out' : 'calm' })), price: o.fmt(g.price), lead: seat(g.lead), ...more });
  let first = g.turn === 0, fast = false;
  if (first) { let go = false; yield { shot: shot(), chap: t('aku_place', { date: o.date() }), title: lot, text: t('lot_' + g.lot + '_t'), hint: { face: castHtml('mara'), text: `${t('gvl_fx', { fx: fxText(LOTS[g.lot]) })}. ${t('aku_tip')}` }, sound: 'curtain', picks: [{ icon: 'Play', label: t('aku_in', { v: o.fmt(g.price) }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('wrc_no'), go: () => {} }] }; if (!go) return; }
  while (on()) {
    let act: 'bid' | 'jump' | 'pass' = 'pass'; const cost = { bid: gavelCost(s, 'bid'), jump: gavelCost(s, 'jump') }, rival = g.lead >= 0 ? o.name(g.lead) : '', was = g.bids.filter((b) => !b.out), late = !first && !fast;
    const pick = (a: 'bid' | 'jump', icon: string): Pick => ({ icon, cls: 'third', off: !!gavelBlock(s, a), label: t('gvl_do_' + a, { v: o.fmt(cost[a]) }), sub: t(gavelBlock(s, a) ? 'pe_no_gold' : `gvl_do_${a}_s`, { v: o.fmt(cost[a]) }), go: () => { act = a; } });
    yield { shot: shot({ up: seat(g.lead), ...(late ? { count: HALL_TIME } : {}) }), chap, grip: true, hold: true, text: first ? t('aku_first', { v: o.fmt(g.price) }) : t('aku_bid', { c: rival, v: o.fmt(g.price) }), hint: undefined, sound: first ? 'notify' : undefined, ms: late ? HALL_TIME * 1000 : undefined, picks: [pick('bid', 'Hand'), pick('jump', 'ArrowUp'), { icon: 'X', cls: 'quiet', label: t('gvl_do_pass'), sub: t('gvl_do_pass_s', { n: Math.round(GAVEL_SHARE * 100) + percent(), v: o.fmt(gavelShare(s)) }), go: () => { act = 'pass'; } }] };
    if (!on()) return; first = false; const heir = gavelHeir(s); o.run({ t: 'gavel', act });
    if (act !== 'pass') {
      const gone = was.filter((b) => b.out).map((b) => o.name(b.c)), won = s.gavel !== g;
      yield { shot: shot({ price: o.fmt(cost[act]), lead: 3, up: 3 }), chap, grip: true, hold: true, text: `${t(act === 'jump' ? 'aku_jump' : 'aku_me', { v: o.fmt(cost[act]) })}${gone.length ? ' ' + t('aku_out', { c: gone.join(', ') }) : ''}`, sound: act === 'jump' ? 'triumph' : 'select', ms: gone.length ? 2600 : 1700 };
      if (won) { yield { shot: shot({ price: o.fmt(cost[act]), lead: 3, sold: 3 }), chap, title: t('aku_won'), text: t('aku_won_s', { v: o.fmt(cost[act]), lot }) + ' ' + t('gvl_fx', { fx: fxText(LOTS[g.lot]) }) + '.', sound: 'triumph' }; return; }
      continue;
    }
    if (heir < 0) return; yield { shot: shot({ lead: seat(heir), sold: seat(heir) }), chap, title: t('aku_sold'), text: t('aku_sold_s', { c: o.name(heir), v: o.fmt(g.price), n: o.fmt(g.price * GAVEL_SHARE), lot }), sound: 'cheer' }; return;
  }
})(), true);

// ---------- Weltgerichtshof ----------
export const courtFilm = (o: Studio, _fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), j = s.judge; if (!j || !judgeOpen(s)) return; const ids = [j.a!, j.b!], lands = ids.map((c) => land(s, c)), names = { a: o.name(ids[0]), b: o.name(ids[1]), st: JDG_SHAME }, place = t('crt_place', { date: o.date() }), chap = t('jdg_h' + j.topic), on = () => s.judge === j && judgeOpen(s);
  const shot = (what: (Shot & { k: 'court' })['what'], more: Partial<Shot & { k: 'court' }> = {}): Shot => ({ k: 'court', what, a: lands[0], b: lands[1], topic: j.topic!, ...more }), whose = (v: string) => t('jdg_v_' + v, { c: v === 'kinA' ? names.a : names.b }), later: Pick = { icon: 'X', cls: 'quiet', label: t('crt_later'), go: () => {} };
  if (j.card === 'end') {
    yield { shot: shot('truth', { side: j.verdict as 0 | 1 | 2, glad: j.out === 'right' }), chap: place, title: t('jdg_end_h'), text: `${t('jdg_true' + j.topic, { c: o.name(ids[j.truth!]) })} ${t('jdg_out_' + j.out!, names)}${j.caught ? ' ' + t('jdg_caught', names) : ''}`, sound: j.out === 'right' ? 'triumph' : j.out === 'wrong' ? 'loss' : 'cheer', picks: [{ icon: 'Check', cls: 'third', label: t('jdg_ok'), sub: t('jdg_ok_s'), go: () => o.run({ t: 'judge', act: 'ok' }) }] }; return;
  }
  let go = false; yield { shot: shot('scene'), chap: place, title: chap, text: t('jdg_t' + j.topic), hint: { face: castHtml('mara'), text: t('crt_tip') }, sound: 'curtain', picks: [{ icon: 'Play', label: t('crt_open'), sub: `${names.a} ${t('jdg_vs')} ${names.b}`, go: () => { go = true; } }, later] }; if (!go) return;
  while (on() && j.heard!.length < JDG_HEAR) {
    const free = j.voices!.map((v, i) => ({ v, i })).filter((x) => !j.heard!.includes(x.i)), n = free.length; let at = -1, skip = false;
    yield { shot: shot('bench', { who: free.map((x) => x.v) }), chap, grip: true, hold: true, text: t('jdg_ask', { n: JDG_HEAR - j.heard!.length }), picks: [...free.map((x, i): Pick => ({ icon: 'Megaphone', cls: 'third', label: whose(x.v), spot: [500 + (i - (n - 1) / 2) * 146 - 70, 140, 140, 220], go: () => { at = x.i; } })), { icon: 'Scale', cls: 'quiet', label: t('crt_enough'), go: () => { skip = true; } }] };
    if (!on()) return; if (skip) break; if (at < 0) return; o.run({ t: 'judge', act: 'hear', at }); if (!j.heard!.includes(at)) return;
    const says = judgeSays(s, at), one = { v: j.voices![at], says, false: judgeFalse(s, at), salt: j.n * 7 + at * 3 + j.truth! };
    let again = true, times = 0; while (again) { again = false; const more = times++ < 1; yield { shot: shot('speak', { one }), chap, grip: true, hold: true, text: t(judgeWord(one.v, j.n), { c: o.name(ids[says]) }), hint: { face: castHtml('mara'), text: t('crt_watch') }, sound: 'voice', ms: COURT_TALK * 1000 }; if (!on()) return;
      yield { shot: shot('verdict', { heard: j.heard!.map((i) => ({ v: j.voices![i], says: judgeSays(s, i) })) }), chap, grip: true, hold: true, text: t('crt_what', { v: whose(one.v), c: o.name(ids[says]) }), picks: [{ icon: 'Check', cls: 'third', label: t('crt_next'), go: () => {} }, ...(more ? [{ icon: 'RefreshCw', label: t('crt_again'), sub: t('crt_again_s'), go: () => { again = true; } }] : [])] }; if (!on()) return; }
  }
  if (!on()) return; const heard = j.heard!.map((i) => ({ v: j.voices![i], says: judgeSays(s, i) })); let act: 'a' | 'b' | 'split' | 'take' | null = null;
  yield { shot: shot('verdict', { heard }), chap, grip: true, hold: true, text: `${t('jdg_heard')}${j.bribe !== undefined ? ' ' + t('jdg_bribe', { c: o.name(ids[j.bribe]) }) : ''}`, sound: 'notify', picks: judgeActs(s).map((a): Pick => a === 'a' || a === 'b' ? { icon: 'Flag', cls: 'third', label: t('jdg_for', { c: names[a] }), sub: t('jdg_for_s', { r: signed(JDG_REL.right) }), spot: a === 'a' ? [205, 200, 150, 180] : [645, 200, 150, 180], go: () => { act = a; } } : a === 'split' ? { icon: 'Scale', label: t('jdg_split'), sub: t('jdg_split_s', { r: signed(JDG_REL.split) }), go: () => { act = 'split'; } } : { icon: 'Coins', label: t('jdg_take', { v: o.fmt(judgeGold(s)) }), sub: t('jdg_take_s', { c: o.name(ids[j.bribe!]) }), go: () => { act = 'take'; } }) };
  if (!act || !on()) return; o.run({ t: 'judge', act }); if (j.verdict === undefined) return; const side = j.verdict as 0 | 1 | 2;
  yield { shot: shot('gavel', { side }), chap, grip: true, title: t('crt_done'), text: `${side === 2 ? t('crt_split') : t('crt_for', { c: o.name(ids[side]) })} ${t('crt_wait')}`, sound: 'battle' };
})(), true);

// ---------- Mimis Spur ----------
export const scentFilm = (o: Studio, _fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(); if (!thiefOpen(s)) return; const place = t('spr_place', { date: o.date() }), city = (i: number) => s.cities?.[i]?.[lang()] ?? '?', lord = (i: number) => s.owner[s.cities![i].cell], card = (i: number): Postcard => ({ land: land(s, lord(i)), city: i, ...thiefView(s, i) }), words = () => thiefWords({ s, name: o.name, lang: lang(), fmt: o.fmt, fdate: o.date });
  while (thiefOpen(s)) {
    const v = s.thief!, w = words(), kind = v.card!, open = () => s.thief === v && v.card === kind; let act: Parameters<typeof w.sub>[0] | null = null, at = 0;
    if (kind !== 'trail') { // Diebstahl oder Ausgang: Mimi und Waldi auf dem Dach
      const acts = thiefActs(s), icons: Record<string, string> = { hunt: 'PawPrint', no: 'X', jail: 'Scale', hire: 'Eye', pay: 'Coins', bye: 'PawPrint' };
      const roof: Shot = { k: 'roof', what: kind === 'offer' ? 'scene' : 'end', seed: v.n + 1, n: v.gone ? 1 : 3 };
      yield { shot: roof, chap: place, title: w.head, text: w.text, sound: kind === 'offer' ? 'alarm' : v.gone ? 'loss' : 'triumph' };
      if (!open()) return;
      yield { chap: place, text: w.text, ...pinWall(acts.map((a) => 'mimi:' + a), acts.map((a): Pick => ({ icon: icons[a], cls: a === 'no' ? 'quiet' : 'third', off: !!thiefBlock(s, a), label: t('th_' + a), sub: w.sub(a), go: () => { act = a; } })), land(s, s.player)) };
      if (!act || !open()) return; o.run({ t: 'thief', act }); if (kind !== 'offer' || act === 'no') return; continue;
    }
    const cards = v.opts!.map(card), many = (i: number) => t('spr_pop', { l: t('vy_l_' + s.countries[lord(i)].continent), n: Math.max(1, Math.round(s.stats[lord(i)].pop / 1e6)) });
    yield { shot: { k: 'scent', what: 'board', cards }, chap: t('th_hop', w.n), grip: true, hold: true, text: w.text, hint: { face: castHtml('waldi'), text: w.clues.join(' ') }, meter: { label: t('spr_fresh'), v: (100 * w.n.left) / w.n.d, text: t('spr_days', w.n) }, sound: v.clues!.length > 1 ? 'select' : 'notify',
      picks: [...v.opts!.map((c, i): Pick => ({ icon: 'MapPin', svg: `<i class="thnum">${i + 1}</i>`, cls: 'third', label: `${city(c)}, ${o.name(lord(c))}`, sub: many(c), spot: scentSpot(i, cards.length), go: () => { act = 'go'; at = i; } })), { icon: 'Search', label: t('th_ask'), sub: w.ask, off: !!thiefBlock(s, 'ask'), go: () => { act = 'ask'; } }] };
    if (!act || !open()) return; const goal = v.opts![at]; o.run({ t: 'thief', act, at }); if ((act as string) === 'ask') continue;
    yield { shot: { k: 'scent', what: 'train', cards: [cards[at]] }, chap: t('th_hop', w.n), title: t('spr_ride'), text: t('spr_ride_s', { city: city(goal), n: TH_GO }), sound: 'cheer' }; return;
  }
})(), true);

// ---------- In 80 Tagen um die Welt ----------
export const tripFilm = (o: Studio, _fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(); if (!voyageOpen(s)) return; const place = t('rsw_place', { date: o.date() }), lord = (i: number) => s.owner[s.cities![i].cell], home = s.cities!.findIndex((c) => c.cell === s.countries[s.player].capital), card = (i: number, from: number): Postcard => ({ land: land(s, lord(i)), city: i, ...cityView(s, i, from) });
  while (voyageOpen(s)) {
    const v = s.voyage!, kind = v.card!, w = voyageWords({ s, name: o.name, lang: lang(), fmt: o.fmt, fdate: o.date }), at = v.at ?? home, here = card(at, at), abroad = kind === 'stop' && at !== v.home, stamps = LANDS.map((x) => !!v.lands?.includes(x)); let pick = -1;
    const picks = w.btns.map((b, i): Pick => ({ icon: b.icon, cls: b.act === 'no' || b.act === 'home' ? 'quiet' : 'third', off: !!voyageBlock(s, b.act, b.at), label: b.title, sub: b.sub, spot: kind === 'stop' && b.act === 'go' ? scentSpot(b.at, v.opts!.length) : undefined, go: () => { pick = i; } }));
    if (kind !== 'stop') yield { shot: { k: 'trip', what: kind === 'offer' ? 'station' : 'home', here, late: v.late }, chap: place, title: w.head, text: `${w.text}${w.got ? ' ' + w.got : ''}`, sound: kind === 'offer' ? 'curtain' : v.late ? 'loss' : 'triumph', picks };
    else {
      if (abroad) yield { shot: { k: 'trip', what: 'stop', here, kind: v.kind }, chap: place, grip: true, title: w.head, text: w.text, sound: 'cheer' };
      if (s.voyage !== v || v.card !== kind) return;
      yield { shot: { k: 'trip', what: 'choose', here, stamps, cards: v.opts!.map((x) => ({ ...card(x.city, at), mode: x.mode, kind: x.kind })) }, chap: place, grip: true, hold: true, text: abroad ? t('rsw_next') : w.text, meter: { label: t('rsw_time'), v: (100 * w.n.left) / VOY_LIMIT, text: t('rsw_left', w.n) }, sound: 'select', picks };
    }
    const b = w.btns[pick]; if (!b || s.voyage !== v || v.card !== kind) return; const x = b.act === 'go' ? v.opts![b.at] : null; o.run({ t: 'voyage', act: b.act, at: b.at });
    if (b.act === 'pack' || b.act === 'grand') continue; if (!x && !(b.act === 'home' && abroad)) return;
    const goal = x ? x.city : v.home!; yield { shot: { k: 'trip', what: 'ride', here: card(goal, at), mode: x?.mode ?? 'train' }, chap: place, grip: true, title: t(x ? 'rsw_ride' : 'rsw_back'), text: t('rsw_ride_' + (x?.mode ?? 'train'), { city: s.cities![goal][lang()] }), sound: 'cheer' }; return;
  }
})(), true);

// ---------- Feilschen mit Lotte Häusle ----------
export const haggleFilm = (o: Studio, _fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(); if (!brokerOpen(s)) return; const p = s.player, own = land(s, p), place = t('fls_place', { date: o.date() }), cx = { s, name: o.name, lang: lang() as 'de' | 'en' }, gold = () => s.countries[p].treasury, pct = (v: number) => `${Math.round(v * 100)}${percent()}`; let b = s.broker!, met = false;
  if (b.card === 'list') {
    const list = b.list!, plots = list.map((n) => ({ land: land(s, n), price: t('brk_price', { v: o.fmt(brokerWorth(s, n)) }), ...brokerPlot(cx, n) })); let pick = -2;
    yield { shot: { k: 'haggle', what: 'door', own, plots }, chap: place, title: t('brk_h'), text: t('brk_t' + (b.n % 3)), sound: 'curtain' };
    if (s.broker !== b || b.card !== 'list') return;
    yield { shot: { k: 'haggle', what: 'plots', own, plots }, chap: place, grip: true, hold: true, text: t('fls_pick'), hint: { face: castHtml('lotte'), text: t('fls_tip') }, sound: 'select', picks: [...list.map((n, i): Pick => ({ icon: 'Landmark', cls: 'third', off: plots[i].cells < BRK_CELLS, label: plots[i].name, sub: t('brk_plot_s', { n: plots[i].cells, v: o.fmt(brokerWorth(s, n)) }), spot: scentSpot(i, list.length), go: () => { pick = n; } })), { icon: 'ArrowLeft', cls: 'quiet', label: t('brk_no'), sub: t('brk_no_s'), go: () => { pick = -1; } }] };
    if (pick === -2 || s.broker !== b || b.card !== 'list') return; if (pick < 0) { o.run({ t: 'broker', act: 'no' }); return; } o.run({ t: 'broker', act: 'pick', at: pick }); met = true; b = s.broker!;
  }
  const n = b.pick!, foe = land(s, n), who = n + b.n; let first = true;
  while (brokerOpen(s) && s.broker === b && b.card === 'deal') {
    const { low, mid, pay } = brokerBids(s), free = !b.tea && !b.walk; let act: BrokerAct | null = null;
    const bid = (a: 'low' | 'mid' | 'pay', icon: string, v: number): Pick => ({ icon, cls: 'third', off: gold() < v, label: t('brk_' + a, { v: o.fmt(v) }), sub: t(gold() < v ? 'brk_short' : `brk_${a}_s`), go: () => { act = a; } }), move = (a: 'tea' | 'walk', icon: string): Pick => ({ icon, label: t('brk_' + a), sub: t(`brk_${a}_s`, { p: pct(BRK_WALK) }), go: () => { act = a; } });
    yield { shot: { k: 'haggle', what: 'table', own, land: foe, who, face: b.face ?? 'start', mood: b.mood!, price: o.fmt(pay), first: b.ask! < b.first! ? o.fmt(b.first!) : undefined, tea: !!b.tea }, chap: t('brk_deal_h', { c: o.name(n) }), grip: true, hold: true, text: t('brk_f_' + (b.face ?? 'start')), meter: { label: t('fls_mood'), v: (100 * b.mood!) / BRK_MOOD, text: t('fls_left', { n: b.mood!, m: BRK_MOOD }) }, sound: first ? (met ? 'cheer' : 'curtain') : b.face === 'far' ? 'boo' : b.face === 'back' ? 'triumph' : b.face === 'cold' ? 'deny' : 'voice', picks: [bid('low', 'Laugh', low), bid('mid', 'Handshake', mid), bid('pay', 'Coins', pay), ...(free ? [move('tea', 'Heart'), move('walk', 'Footprints')] : []), { icon: 'ArrowLeft', cls: 'quiet', label: t('brk_leave'), sub: t('brk_leave_s'), go: () => { act = 'no'; } }] };
    first = false; if (!act || s.broker !== b || b.card !== 'deal') return; o.run({ t: 'broker', act });
  }
  if (!brokerOpen(s) || s.broker !== b || b.card !== 'done') return;
  yield { shot: { k: 'haggle', what: b.won ? 'won' : 'lost', own, land: foe, who }, chap: place, title: t(b.won ? 'brk_won_h' : 'brk_lost_h'), text: b.won ? t('brk_won_t', { n: b.cells ?? 0, v: o.fmt(b.ask!), p: pct(b.ask! / b.first!) }) : t('brk_lost_t', { c: o.name(n) }), sound: b.won ? 'triumph' : 'loss', picks: [{ icon: 'Check', cls: 'third', label: t(b.won ? 'brk_ok' : 'brk_ok_no'), sub: t(b.won ? 'brk_ok_s' : 'brk_ok_no_s'), go: () => { if (s.broker === b && b.card === 'done') o.run({ t: 'broker', act: 'ok' }); } }] };
})(), true);

// ---------- Baron Bluffs Streiche ----------
/** Beim ersten Mal wird er vorgestellt, danach kennt man ihn */
export const baronIntro = (b: { n: number; until?: number }): string => (b.n ? inTurn1('bar_t', 3, b.until ?? 0) : 'bar_t');
export const bluffFilm = (o: Studio, _fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), b = s.baron; if (!b || !baronOpen(s)) return; const foe = land(s, b.foe!), place = t('blf_place', { date: o.date() }), on = () => s.baron === b && b.card === 'plan';
  if (b.card === 'plan') {
    const clues = baronClues(s), said = (x: { bit: number; on: boolean }) => t(`bar_c${x.bit}${x.on ? 1 : 0}_${b.n % 2}`), last = clues[clues.length - 1], waits = b.look !== undefined; let pick = -2;
    yield { shot: { k: 'bluff', what: 'spy', foe, clue: { ...last, v: b.n % 2 }, wait: waits }, chap: place, title: clues.length > 1 ? t('blf_more') : t('bar_h'), text: `${clues.length > 1 ? '' : t(baronIntro(b), { c: o.name(b.foe!) }) + ' '}${said(last)}`, sound: 'curtain' };
    if (!on()) return;
    yield { shot: { k: 'bluff', what: 'cards', foe, cards: b.cand! }, chap: place, grip: true, hold: true, text: `${clues.map(said).join(' ')} ${t('blf_q')}`, sound: 'select', picks: [...b.cand!.map((id, i): Pick => ({ icon: id & 1 ? 'Moon' : 'Sun', cls: 'third', label: t('bar_' + BAR_IDS[id]), sub: traits(id), spot: scentSpot(i, b.cand!.length), go: () => { pick = id; } })), ...(b.known === 1 ? [{ icon: 'Hourglass', cls: 'quiet', off: waits, label: t(waits ? 'bar_waits' : 'bar_wait'), sub: t('bar_wait_s', { p: Math.round(100 * BAR_STRIKE) + percent() }), go: () => { pick = -1; } } as Pick] : [])] };
    if (pick === -2 || !on()) return;
    if (pick < 0) { o.run({ t: 'baron', act: 'wait' }); yield { shot: { k: 'bluff', what: 'spy', foe, clue: { ...last, v: b.n % 2 }, wait: true }, chap: place, title: t('bar_waits'), text: t('blf_wait'), sound: 'notify' }; return; }
    o.run({ t: 'baron', act: 'guess', at: pick });
  }
  if (s.baron !== b || !b.out) return; const hit = b.out === 'hit', won = b.card === 'hat', ok = (k: string): Pick[] => [{ icon: 'Check', cls: 'third', label: t(k), sub: t(k + '_s'), go: () => { if (s.baron === b && b.card !== 'plan') o.run({ t: 'baron', act: 'ok' }); } }];
  yield { shot: { k: 'bluff', what: 'prank', foe, id: b.id!, how: hit ? 'hit' : 'foil' }, chap: t('bar_' + BAR_IDS[b.id!]), title: t(hit ? 'bar_hit_h' : 'bar_foil_h'), text: `${t(`bar_${BAR_IDS[b.id!]}_${hit ? 'hit' : 'foil'}`)} ${baronNews(s)}`, meter: { label: t('blf_wins'), v: Math.min(100, (100 * b.wins) / BAR_WINS), text: t('bar_wins', { n: b.wins, m: BAR_WINS }) }, sound: hit ? 'boo' : 'triumph', picks: won ? undefined : ok(hit ? 'bar_ok_hit' : 'bar_ok') };
  if (won && s.baron === b) yield { shot: { k: 'bluff', what: 'hat', foe }, chap: place, title: t('bar_hat_h'), text: t('bar_hat_t'), sound: 'cheer', picks: ok('bar_ok_hat') };
})(), true);

// ---------- Finis Praktikum ----------
export const internFilm = (o: Studio, _fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), f = s.fini; if (!f || !finiOpen(s)) return; const kind = f.card!, place = t('itn_place', { date: o.date() }), w = finiWords({ s, name: o.name, fmt: o.fmt, fdate: o.date }), at = kind === 'lesson' ? finiLesson(s) : kind === 'quest' ? finiRound(s) : 0, order = kind === 'quest' ? finiOrder(s) : []; let act: FiniJob | 'yes' | 'no' | null = null;
  const picks = w.btns.map((b, i): Pick => ({ icon: b.icon, cls: b.act === 'no' ? 'quiet' : 'third', off: b.off, label: b.title, sub: b.sub, spot: kind === 'quest' ? scentSpot(i, 3) : undefined, go: () => { act = b.act; } })), trait = (x: string) => t('itn_now', { t: t('fni_' + x), n: f[x as FiniTrait], v: '+' + FINI_LEARN }), on = () => s.fini === f && f.card === kind;
  if (kind === 'quest') yield { shot: { k: 'intern', what: 'board', at, cards: order }, chap: place, grip: true, hold: true, text: w.text, hint: { face: castHtml('fini'), text: t('fni_quest_n', w.n) }, sound: 'curtain', picks };
  else yield { shot: { k: 'intern', what: kind === 'meet' ? 'meet' : kind === 'job' ? 'hats' : 'lesson', at }, chap: place, title: w.head, text: w.text, sound: kind === 'job' ? 'triumph' : 'curtain', picks };
  if (!act || !on()) return; const a: string = act;
  if (kind === 'quest') { const x = a as FiniTrait, won = finiWins(s, x), prize = w.prize(x); o.run({ t: 'fini', act: x }); yield { shot: { k: 'intern', what: won ? 'won' : 'lost', at, how: x }, chap: w.btns.find((b) => b.act === x)!.title, title: t(won ? 'itn_won' : 'itn_lost'), text: `${t(`ev_fni_${won ? 'won' : 'lost'}_${x}`)} ${won ? prize + '. ' : ''}${trait(x)}`, sound: won ? 'triumph' : 'boo' }; return; }
  o.run({ t: 'fini', act }); if (a === 'no') return;
  if (kind === 'lesson') yield { shot: { k: 'intern', what: 'lesson', at, how: a as FiniTrait }, chap: place, title: w.btns.find((b) => b.act === a)!.title, text: `${t(`itn_r${at}_${a}`)} ${trait(a)}`, sound: 'cheer' };
  else if (kind === 'job') yield { shot: { k: 'intern', what: 'job', job: a as FiniJob }, chap: place, title: t('fni_job_' + a), text: t('ev_fni_did_' + a), sound: 'triumph' };
  else yield { shot: { k: 'intern', what: 'meet' }, chap: place, title: t('fni_yes'), text: t('ev_fni_start'), sound: 'cheer' };
})(), true);

// ---------- Ritas Zeitung: Redaktion, Druckmaschine, Kiosk ----------
export const newsroomFilm = (o: Studio, _fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), c = { s, name: o.name, fmt: o.fmt, fdate: o.date, lang: lang() === 'de' ? 'de' as const : 'en' as const }, own = land(s, s.player), chap = t('nwr_place', { date: o.date() }), mast = t('gaz_mast');
  const story = (x: GazetteTale): Story => ({ id: x.k === 'fun' ? `f${Number(x.x)}` : x.k, a: x.k === 'pride' ? own : x.a === undefined ? undefined : land(s, x.a), b: x.k === 'win' ? own : x.b === undefined ? undefined : land(s, x.b), help: ['war', 'fall', 'bond'].includes(x.k) ? land(s, gazetteSides(x)[0]) : undefined });
  for (let turn = 0; turn < 30 && gazetteOpen(s); turn++) {
    const g = s.gazette!, card = g.card!, w = gazetteWords(c), spots = card === 'desk' ? g.desk!.length : card === 'tone' ? gazetteTones(g.desk![g.pick!]).length : 0; let pick = -1;
    const picks = w.btns.map((b, i): Pick => ({ icon: b.icon, cls: b.act === 'back' ? 'quiet' : 'third', label: b.title, sub: b.sub, spot: i < spots ? scentSpot(i, spots) : undefined, go: () => { pick = i; } })), hint = { face: castHtml('rita'), text: card === 'desk' ? t('gaz_hint') : w.hint };
    if (card === 'desk') yield { shot: { k: 'newsroom', what: 'desk', own, cards: g.desk!.map(story) }, chap, grip: true, hold: true, text: w.text, hint, sound: 'curtain', picks };
    else if (card === 'tone') yield { shot: { k: 'newsroom', what: 'tones', own, mast, story: story(g.desk![g.pick!]), tones: gazetteTones(g.desk![g.pick!]) }, chap, grip: true, hold: true, text: w.text, hint, sound: 'select', picks };
    else { // Die Seite ist gedruckt: zeigen, dann an den Kiosk
      const x = g.desk![g.pick!], tone = g.tone ?? 'fact', shot = (what: NewsroomShot['what']): Beat['shot'] => ({ k: 'newsroom', what, own, mast, story: story(x), tone, head: headline(c, x, tone) }), rank = w.goal, n = w.n;
      if (turn) yield { shot: shot('press'), chap, title: t('nwr_press'), text: t('nwr_press_t'), ms: 3200, sound: 'move' };
      yield { shot: shot('page'), chap, text: `${w.text}. ${t(`gaz_x_${tone}`)}`, sound: 'flash', picks }; if (pick < 0 || s.gazette !== g || g.card !== 'page') return;
      o.run({ t: 'gazette', act: 'ok', at: 0 }); yield { shot: shot('kiosk'), chap, title: t('nwr_kiosk'), text: `${t('nwr_say_' + tone)} ${t('gaz_fans', n)}. ${rank}`, sound: 'cheer' }; return;
    }
    if (pick < 0 || s.gazette !== g || g.card !== card) return; o.run({ t: 'gazette', act: w.btns[pick].act as GazetteAct, at: w.btns[pick].at });
  }
})(), true);

// ---------- Frechheiten des Rivalen ----------
export const cheekFilm = (o: Studio, _fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), f = s.feud, x = f?.jab; if (!f || !x || !jabOpen(s)) return; const id = x.card!, foe = f.foe, n = { c: o.name(foe), i: x.n + 1, m: JAB_AT.length, h: x.hits, n: JAB_BOND }, chap = t('chk_place', { date: o.date() }), shot = (what: CheekShot['what'], more: Partial<CheekShot> = {}): Beat['shot'] => ({ k: 'cheek', what, id, own: land(s, s.player), foe: land(s, foe), ...more }); let tone: JabTone | null = null;
  yield { shot: shot('prank'), chap, title: t('jb', n), text: t('jb_' + id, n), sound: 'curtain' };
  yield { shot: shot('cards', { tones: JAB_TONES }), chap, grip: true, hold: true, text: t('chk_ask', n), hint: { face: castHtml('mara'), text: t('jb_r_' + jabRumour(s)) }, sound: 'select', picks: JAB_TONES.map((a, i): Pick => ({ icon: JAB_ICON[a], cls: 'third', label: t(`jb_${id}_${a}`), sub: `${t('jb_' + a)}: ${t(x.ok === a ? 'jb_ok' : x.bad?.includes(a) ? 'jb_bad' : 'jb_new')}`, spot: scentSpot(i, 3), go: () => { tone = a; } })) };
  if (!tone || s.feud !== f || x.card !== id) return; const a: JabTone = tone, hit = a === jabTaste(s); o.run({ t: 'jab', tone: a });
  yield { shot: shot('reply', { tone: a }), chap: t('jb_' + a), text: t(`chk_${id}_${a}`, n), sound: a === 'firm' ? 'alarm' : a === 'joke' ? 'cheer' : 'move' };
  yield { shot: shot('hall', { tone: a, hit, n: x.n, hits: x.hits }), chap: n.c, title: t(hit ? 'chk_hit' : 'chk_miss'), text: `${t('ev_jb_' + (hit ? 'hit' : 'miss'), n)} ${t('chk_sum', { h: x.hits, n: JAB_BOND, st: signed(hit ? JAB_HIT : JAB_MISS) })}`, sound: hit ? 'triumph' : 'boo' };
})(), true);

// ---------- Post vom Lehnsherrn ----------
export const overlordFilm = (o: Studio, _fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), l = s.liege, me = s.countries[s.player]; if (!l || !liegeOpen(s)) return; const id = l.card!, big = id === 'free' || id === 'rise', lord = l.lord, acts = liegeActs(s), n = { c: o.name(lord), date: o.date() }, chap = t('ovl_at' + (1 + (Math.floor(s.day) % 4)), n), shot = (what: OverlordShot['what'], more: Partial<OverlordShot> = {}): Beat['shot'] => ({ k: 'overlord', what, id, own: land(s, s.player), lord: land(s, lord), ...more }); let act: LiegeAct | null = null;
  const pick = (a: LiegeAct, i: number): Pick => ({ icon: LIEGE_ICON[a], cls: acts.length === 3 ? 'third' : undefined, off: !!liegeBlock(s, a), label: t(big ? 'lh_' + a : `lh_${id}_${a}`), sub: liegeSub(s, o.fmt, a), spot: big ? undefined : scentSpot(i, 3), go: () => { act = a; } });
  if (big) yield { shot: shot('big'), chap, title: t(id === 'rise' ? 'lh_rise_h' : 'lh_free', n), text: t(`lh_${id}_t`, n), sound: id === 'rise' ? 'ring' : 'cheer' };
  else yield { shot: shot('ask'), chap, title: t('ovl_t' + (1 + (l.n % 4))), text: t('lh_' + id, n), sound: 'curtain' };
  yield { shot: big ? shot('big') : shot('cards', { acts }), chap, grip: !big || undefined, hold: true, text: t(big ? 'ovl_ask_big' : 'ovl_ask' + (1 + (l.n % 3)), n), sound: 'select', picks: acts.map(pick) };
  if (!act || s.liege !== l || l.card !== id) return; const a: LiegeAct = act, caught = a === 'trick' && liegeCaught(s), was = { trust: l.trust, nerve: l.nerve }, gold = me.treasury; o.run({ t: 'liege', act: a });
  if (big) { yield { shot: shot('end', { act: a }), chap: n.c, title: t('ovl_e_' + a), text: `${t('ev_lh_' + a, n)} ${t('ovl_' + a, n)}`, sound: a === 'rise' ? 'war' : a === 'wait' ? 'move' : a === 'talk' ? 'peace' : 'triumph' }; return; }
  const m = LIEGE_MOVE[caught ? 'caught' : a as 'bow' | 'trick' | 'refuse'], fine = was.trust + m.trust <= 0;
  yield { shot: shot('reply', { act: a }), chap: t('ovl_a_' + a), text: t(`ovl_${id}_${a}`, n), sound: a === 'bow' ? 'cheer' : a === 'trick' ? 'move' : 'jet' };
  yield { shot: shot('scales', { act: a, caught, trust: [was.trust, fine ? 0 : l.trust], nerve: [was.nerve, l.nerve] }), chap: n.c, title: t(caught ? 'ovl_caught' : 'ovl_r_' + a), text: `${t('ev_lh_' + (caught ? 'caught' : a), n)} ${fine ? t('ev_lh_fine', { ...n, v: o.fmt(gold - me.treasury) }) : t('lh_row_s', { a: Math.round(l.trust), b: Math.round(l.nerve) }) + '.'}`, sound: caught || fine ? 'boo' : 'triumph' };
})(), true);

// ---------- Rangliste und Glückssterne ----------
export const ladderFilm = (o: Studio, _fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), l = s.ladder; if (!l || !ladderOpen(s)) return; const k = l.card!, acts = ladderActs(s), next = ladderNext(s), foe = l.bet?.foe ?? l.near ?? s.player, me = rankOf(s, s.player), r = rankOf(s, foe), n = { n: l.best, m: next ?? 1, c: o.name(foe), d: BET_DAYS, me, r, date: o.date() }, chap = t('chk_at_ladder', { date: o.date() }), clumsy = foe % DEBT_FUN;
  const pic = (a: LadderAct): ClimbPic => (a === 'silly' ? `silly${clumsy}` : a), shot = (what: ClimbShot['what'], p: ClimbPic, on = foe, more: Partial<ClimbShot> = {}): Beat['shot'] => ({ k: 'climb', what, pic: p, own: land(s, s.player), foe: land(s, on), n: k === 'top' ? l.best : me, m: rankOf(s, on), ...more }); let act: LadderAct | null = null;
  yield { shot: shot('one', k), chap, title: k === 'top' ? t(l.best === 1 ? 'lad_top1' : 'lad_top', n) : t('lad_' + k + '_h', n), text: t(k === 'top' ? `lad_top_t${l.best % 4}` : k === 'ask' && r > me ? 'lad_ask_first' : `lad_${k}_t`, n), sound: k === 'top' ? 'triumph' : k === 'ask' ? 'curtain' : 'boo' };
  yield { shot: shot('cards', k, foe, { pics: acts.map(pic) }), chap, grip: true, hold: true, text: t('clm_ask_' + k, n), sound: 'select', picks: acts.map((a, i): Pick => { const x = ladderSay(s, o.fmt, o.name, a); return { icon: LADDER_ICON[a], cls: acts.length === 3 ? 'third' : undefined, off: !!ladderBlock(s, a), label: x.title, sub: x.sub, spot: scentSpot(i, acts.length), go: () => { act = a; } }; }) };
  if (!act || s.ladder !== l || l.card !== k) return; const a: LadderAct = act, on = a === 'far' ? l.far! : foe, v = o.fmt(ladderGold(s, a)), w = { ...n, c: o.name(on), v }, reply = shot('one', pic(a), on), tv = shot('tv', pic(a), on); o.run({ t: 'ladder', act: a });
  yield { shot: reply, chap: t('clm_a_' + a), text: `${t(a === 'silly' ? 'clm_silly_' + clumsy : 'clm_' + a, w)} ${a === 'silly' ? '' : t('ev_lad_' + (a === 'near' || a === 'far' ? 'bet' : a), w)}`.trim(), sound: a === 'feast' || a === 'silly' ? 'cheer' : a === 'dodge' ? 'boo' : a === 'no' ? 'move' : 'peace' };
  if (a === 'silly') yield { shot: tv, chap: w.c, text: t('ev_lad_silly', w), sound: 'triumph' };
})(), true);
export const luckFilm = (o: Studio, _fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.luck, ids = x?.pick; if (!x || !ids || !luckOpen(s)) return; const chap = t('clm_night', { date: o.date() }), shot = (what: ClimbShot['what'], p: ClimbPic, more: Partial<ClimbShot> = {}): Beat['shot'] => ({ k: 'climb', what, pic: p, own: land(s, s.player), foe: land(s, s.player), n: x.n, m: 0, night: true, ...more }); let id: LuckId | null = null;
  yield { shot: shot('one', 'stars'), chap, title: t('lk'), text: t('clm_stars', { n: x.n }), sound: 'triumph' };
  yield { shot: shot('cards', 'stars', { pics: ids }), chap, grip: true, hold: true, text: t('clm_wish'), sound: 'select', picks: ids.map((i, q): Pick => ({ icon: LUCK_ICON[i], cls: 'third', label: t('lk_' + i), sub: luckGain(s, o.fmt, i), spot: scentSpot(q, ids.length), go: () => { id = i; } })) };
  if (!id || s.luck !== x || !x.pick) return; const got: LuckId = id, gain = luckGain(s, o.fmt, got); o.run({ t: 'luck', id: got });
  yield { shot: shot('one', got), chap, title: t('lk_' + got), text: `${t('clm_l_' + got)} ${gain}.`, sound: 'cheer' };
})(), true);

// ---------- Bund der Nachbarn, Goldenes Zeitalter, Mitstreiter ----------
const epoch = (o: Studio, foes: readonly number[], what: EpochShot['what'], pic: EpochPic, more: Partial<EpochShot> = {}): Beat['shot'] => { const s = o.s(); return { k: 'epoch', what, pic, own: land(s, s.player), foes: foes.map((c) => land(s, c)), ...more }; };
export const giantFilm = (o: Studio, _fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), g = s.giant; if (!g || !giantOpen(s)) return; const last = !!g.last, round = g.round, acts = last ? LAST_ACTS : GIANT_ACTS, foes = [...g.foes], n = { n: foes.length, date: o.date() }, chap = t('epo_border', n), soft = giantSoft(s), head = giantHead(s), force = (): number => giantRatio(s) / giantDare(s), was = force(); let act: GiantAct | null = null;
  yield { shot: epoch(o, foes, 'one', last ? 'ultimatum' : round === 1 ? 'league' : 'drill'), chap, title: t(last ? 'gi_last' : 'gi', n), text: last ? t('epo_last') : t(round === 1 ? 'gi_t' : 'gi_t2'), sound: 'alarm' };
  yield { shot: epoch(o, foes, 'cards', 'league', { pics: acts }), chap, grip: true, hold: true, text: t(last ? 'epo_ask_last' : 'epo_ask_giant', { v: Math.round(was * 100) }), sound: 'select', picks: acts.map((a, i): Pick => { const x = giantSay(s, o.fmt, o.name, a); return { icon: GIANT_ICON[a], off: !!giantBlock(s, a), label: x.title, sub: x.sub, spot: scentSpot(i, acts.length), go: () => { act = a; } }; }) };
  if (!act || s.giant !== g || !g.ask || !!g.last !== last || g.round !== round) return; const a: GiantAct = act, on = a === 'woo' ? soft : head, x = { ...n, c: o.name(on) }, first = [on, ...foes.filter((c) => c !== on)], shown = epoch(o, a === 'woo' || a === 'rumor' ? first : foes, 'one', a); o.run({ t: 'giant', act: a });
  yield { shot: shown, chap: t('epo_a_' + a), text: t('epo_' + a, x), sound: a === 'stand' ? 'war' : a === 'awe' ? 'jet' : a === 'woo' ? 'peace' : 'move' };
  if (last) return; const left = s.giant?.foes ?? [], gone = !left.includes(on);
  if (a === 'rumor') yield { shot: epoch(o, first, 'one', gone ? 'quarrel' : 'caught'), chap: x.c, title: t(gone ? 'epo_left' : 'epo_caught'), text: t(gone ? 'ev_gi_left' : 'ev_gi_caught', x), sound: gone ? 'cheer' : 'boo' };
  if (!s.giant) { yield { shot: epoch(o, foes, 'one', 'broke'), chap, title: t('epo_broke'), text: t('ev_gi_broke'), sound: 'triumph' }; return; }
  const now = force(); yield { shot: epoch(o, left, 'swing', 'league', { ratio: [was, now] }), chap, title: t(now >= 1 ? 'epo_dare' : 'epo_calm'), text: t(now >= 1 ? 'epo_dare_t' : 'epo_calm_t', { v: Math.round(now * 100) }), sound: now >= 1 ? 'alarm' : 'notify' };
})(), true);
export const goldenFilm = (o: Studio, _fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(); if (!goldenOpen(s)) return; const chap = t('chk_at_golden', { date: o.date() }), rules = t('gz_rules', { n: Math.round(GOLDEN_DAYS / 30), v: GOLDEN_COST, b: GOLDEN_BREAK }); let id: GoldenId | null = null;
  yield { shot: epoch(o, [], 'one', 'gold'), chap, title: t('gz'), text: t('gz_ask', { v: GOLDEN_AT }), sound: 'triumph' };
  yield { shot: epoch(o, [], 'cards', 'gold', { pics: GOLDEN_IDS, warm: true }), chap, grip: true, hold: true, text: t('epo_ask_gold', { v: GOLDEN_COST, b: GOLDEN_BREAK }), sound: 'select', picks: GOLDEN_IDS.map((i, q): Pick => { const no = goldenBlock(s, i); return { icon: GOLDEN_ICON[i], off: !!no, label: t('gz_' + i), sub: no === 'had' ? t('gz_had') : `${fxText(GOLDEN_FX[i])}. ${t('gz_heir', { fx: fxText(HEIR_FX[i]) })}`, spot: scentSpot(q, GOLDEN_IDS.length), go: () => { id = i; } }; }) };
  if (!id || !goldenOpen(s) || goldenBlock(s, id)) return; const got: GoldenId = id; o.run({ t: 'golden', id: got });
  yield { shot: epoch(o, [], 'one', got), chap, title: t('gz_' + got), text: t('epo_g_' + got), sound: 'cheer' };
  yield { shot: epoch(o, [], 'one', 'gold'), chap, text: rules, sound: 'notify' };
})(), true);
export const mateFilm = (o: Studio, _fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), m = s.mate, due = m?.due; if (!m || !due || !mateDue(s)) return; const foe = [m.c], n = { c: o.name(m.c), h: o.name(m.c), foe: o.name(m.foe), v: o.fmt(due.gold), d: '' }, chap = t('chk_at_mate', { date: o.date() }), poor = s.countries[s.player].treasury < due.gold; let act: MateAct | null = null;
  yield { shot: epoch(o, foe, 'one', 'due'), chap, title: t('mt_due'), text: t('epo_due', n), sound: 'curtain' };
  yield { shot: epoch(o, foe, 'cards', 'due', { pics: ['pay', 'lie'] }), chap, grip: true, hold: true, text: t('epo_ask_mate', n), sound: 'select', picks: (['pay', 'lie'] as const).map((a, i): Pick => ({ icon: a === 'pay' ? 'Coins' : 'X', off: a === 'pay' && poor, label: t('mt_' + a, n), sub: a === 'pay' ? (poor ? t('pe_no_gold', n) : t('mt_pay_s', { r: signed(MATE_THANKS) })) : t('mt_lie_s', { r: signed(MATE_LIE_REL) }), spot: scentSpot(i, 2), go: () => { act = a; } })) };
  if (!act || s.mate !== m || !m.due) return; const a: MateAct = act, shown = epoch(o, foe, 'one', a); o.run({ t: 'mate', act: a });
  yield { shot: shown, chap: n.c, title: t('epo_a_' + a), text: t('epo_' + a, n), sound: a === 'pay' ? 'triumph' : 'boo' };
})(), true);

// ---------- Blip, der Besucher aus dem All ----------
const BLIP_SOUND: Partial<Record<AlienAct, Beat['sound']>> = { fix: 'select', hide: 'move', army: 'move', give: 'loss', show: 'flash', shell: 'triumph', ok: 'triumph' };
/** Eine Karte nach der anderen: Verrät eine Nacht das Geheimnis, steht sofort der Botschafter vor der Scheune */
export const visitorFilm = (o: Studio, _fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), chap = t('chk_at_visitor', { date: o.date() });
  for (let q = 0; q < 2 && alienOpen(s); q++) {
    const a = s.alien!, card = a.card!, night = card === 'night', day = a.night, id = night ? alienNight(s).id : card === 'bye' && a.late ? 'late' : card, acts = [...alienActs(s)], who = card === 'seen' ? a.who! : -1, n = { c: who < 0 ? '' : o.name(who), n: card === 'back' ? a.hit ?? 0 : (day ?? 0) + 1, m: UFO_NIGHTS, f: a.fix ?? 0, of: UFO_FIX };
    const was: [number, number] = [a.love ?? 0, a.hush ?? 0], parts = a.fix ?? 0, had = !!a.open, shot = (what: VisitorShot['what'], more: Partial<VisitorShot> = {}): Beat['shot'] => ({ k: 'visitor', what, id, own: land(s, s.player), who: who < 0 ? undefined : land(s, who), acts, fix: parts, parts, love: [was[0], was[0]], hush: [was[1], was[1]], hearts: UFO_LOVE, open: had, ...more }); let act: AlienAct | null = null;
    yield { shot: shot('scene'), chap, title: t(`ufo_${id}_h`), text: t(night ? 'ufo_' + id : `ufo_${id}_t`, n), sound: card === 'crash' || card === 'seen' ? 'alarm' : card === 'back' ? 'jet' : 'curtain' };
    if (card === 'back') act = 'ok';
    else yield { shot: shot('cards'), chap: night ? t('blp_night', n) : chap, grip: true, hold: true, text: t('blp_ask_' + card, n), sound: 'select', picks: acts.map((x, i): Pick => { const p = alienSay(s, o.fmt, o.name, x); return { icon: ALIEN_ICON[x], off: p.off, label: p.title, sub: p.sub, spot: scentSpot(i, acts.length), go: () => { act = x; } }; }) };
    if (!act || s.alien !== a || a.card !== card || a.night !== day) return; const x = act as AlienAct; o.run({ t: 'alien', act: x });
    yield { shot: shot('reply', { act: x }), chap, text: t(x === 'pal' || x === 'hide' ? `blp_${id}_${x}` : 'blp_' + x, n), sound: BLIP_SOUND[x] ?? 'cheer' };
    if (night) { const fix = a.fix ?? 0, done = fix >= UFO_FIX; yield { shot: shot('state', { fix, love: [was[0], a.love ?? 0], hush: [was[1], a.hush ?? 0] }), chap, title: done ? t('blp_done') : undefined, text: `${t('ufo_fix_n', { n: fix, m: UFO_FIX })}. ${t('ufo_love_n', { n: a.love ?? 0, m: UFO_LOVE })}. ${a.open ? t('ufo_open_n') : t('ufo_hush_n', { n: Math.max(0, a.hush ?? 0) })}.`, sound: done ? 'triumph' : (a.hush ?? 0) < 25 ? 'alarm' : 'notify' }; }
    if (s.alien?.card !== 'seen') return;
  }
})(), true);

// ---------- Zeitmaschine und Vermitteln ----------
export const tickFilm = (o: Studio, _fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), k = s.clock; if (!k || !clockOpen(s)) return; const chap = t('tkt_place', { date: o.date() }), shot = (what: TickShot['what'], pic: TickPic, more: Partial<TickShot> = {}): Beat['shot'] => ({ k: 'tick', what, pic, own: land(s, s.player), ...more });
  if (k.card === 'meet') {
    const v = o.fmt(clockPrice(s)), poor = s.countries[s.player].treasury < clockPrice(s), acts = ['yes', 'no'] as const; let act: 'yes' | 'no' | null = null;
    yield { shot: shot('one', 'meet'), chap, title: t('clk_meet_h'), text: t('clk_meet_t'), sound: 'curtain' };
    yield { shot: shot('cards', 'meet', { pics: acts }), chap, grip: true, hold: true, text: t('tkt_ask', { n: CLK_NEED }), sound: 'select', picks: acts.map((a, i): Pick => ({ icon: a === 'yes' ? 'Hourglass' : 'ArrowLeft', off: a === 'yes' && poor, label: t(`clk_${a}_b`), sub: a === 'no' ? t('clk_no_s') : poor ? t('pe_no_gold', { v }) : t('clk_yes_s', { v }), spot: scentSpot(i, 2), go: () => { act = a; } })) };
    if (!act || s.clock !== k || k.card !== 'meet') return; const a = act as 'yes' | 'no'; o.run({ t: 'clock', act: a });
    yield { shot: shot('one', a), chap, text: t('tkt_' + a, { n: CLK_NEED }), sound: a === 'yes' ? 'triumph' : 'notify' }; return;
  }
  const w = o.win?.(), here = w?.fdate(s.day) ?? o.date(), gift = k.gift!, lines = w ? (k.memo ?? []).map((n) => `${w.fdate(n.day).replace(/.?\d{4}$/, '')} ${clockLine(w, n)}`) : [];
  yield { shot: shot('one', 'land', { date: here.replace(/.?\d{4}$/, '') }), chap: here, title: t('clk_back_h'), text: t('clk_back_t', { date: here, was: w?.fdate(k.from!) ?? '' }), sound: 'flash' };
  yield { shot: shot('one', gift), chap: here, text: t('clk_g_' + gift, { n: CLK_DINO }), sound: gift === 'nap' ? 'peace' : 'cheer' };
  yield { shot: shot('one', 'book', { lines }), chap: here, grip: true, hold: true, title: undefined, text: lines.length ? `${t('clk_book')}. ${t('clk_back_n')}` : t('clk_calm'), sound: 'notify', picks: [{ icon: 'Check', label: t('clk_ok'), sub: t('clk_ok_s'), go: () => { if (s.clock === k && k.card === 'back') o.run({ t: 'clock', act: 'ok' }); } }] };
})(), true);
/** Vermitteln: am runden Tisch Bedingungen wählen, nachhelfen und unterschreiben lassen, bis beide Seiten bereit sind oder der Tisch kippt */
export const salonFilm = (o: Studio, _fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.talks; if (!x || !talksOpen(s)) return; const two = [x.a, x.b] as const, names = { a: o.name(x.a), b: o.name(x.b) }, chap = t('sln_place', { date: o.date() }), wills = (): [number, number] => [talkWill(s, x.a), talkWill(s, x.b)], holds: 0 | 1 = talkHolder(s) === x.b ? 1 : 0, flags: [ReturnType<typeof land>, ReturnType<typeof land>] = [land(s, x.a), land(s, x.b)]; let was = wills();
  const shot = (what: SalonShot['what'], pic: SalonPic, more: Partial<SalonShot> = {}): Beat['shot'] => { const n = s.talks === x ? wills() : was; return { k: 'salon', what, pic, own: land(s, s.player), two: flags, on: 0, will: [[was[0], n[0]], [was[1], n[1]]], need: TALK_NEED, holds, ...more }; };
  yield { shot: shot('one', 'table'), chap, title: t('vm_title', names), text: t('sln_hi', names), sound: 'curtain' };
  for (let q = 0; q < 24 && s.talks === x && talksOpen(s); q++) {
    let act = ''; const left = TALK_MOVES - x.moves, ready = talkReady(s), now = wills(), slow = left <= 0 && !ready ? t(talkHolder(s) < 0 ? 'sln_stuck' : 'sln_fence') : now[0] < TALK_NEED && now[1] < TALK_NEED ? t('sln_both') : ready ? t('sln_ready') : t('sln_one', { c: o.name(now[0] < TALK_NEED ? x.a : x.b) });
    const menu: Pick[] = [{ icon: 'Handshake', off: !ready, label: t('vm_sign'), sub: t(ready ? 'vm_sign_s' : 'vm_sign_no', { s: signed(DONE_STAB), h: signed(DONE_THREAT), v: TALK_NEED }), go: () => { act = 'sign'; } }];
    if (talkHolder(s) >= 0) menu.push({ icon: 'MapPin', label: t('sln_land'), sub: t('vm_' + x.terms), go: () => { act = 'land'; } });
    if (left > 0) menu.push({ icon: 'Lightbulb', label: t('sln_help'), sub: t('sln_left', { n: left }), go: () => { act = 'help'; } });
    menu.push({ icon: 'X', label: t('sln_quit'), sub: t('sln_quit_s'), go: () => { act = 'leave'; } });
    yield { shot: shot('one', 'table'), chap, grip: true, hold: true, text: slow, sound: 'select', picks: menu }; was = now;
    if (s.talks !== x) return;
    if (act === 'sign' && talkReady(s)) { const gain = talkGain(s, o.fmt, o.name, x.terms), solo = talkHolder(s) < 0, end = shot('one', 'sign'); o.run({ t: 'talks', act: 'sign' }); yield { shot: end, chap, title: t('sln_done'), text: solo ? t('sln_sign', names) : `${t('sln_sign', names)} ${gain}.`, sound: 'triumph' }; return; }
    if (act === 'leave') { const end = shot('one', 'leave'); o.run({ t: 'talks', act: 'leave' }); yield { shot: end, chap, title: t('sln_fail'), text: t('sln_leave'), sound: 'boo' }; return; }
    if (act === 'land') {
      let to: MediateTerms | null = null; yield { shot: shot('cards', 'map', { pics: TERMS.map((pic) => ({ pic, on: 0 })) }), chap, grip: true, hold: true, text: t('sln_ask_land'), sound: 'select', picks: TERMS.map((id, i): Pick => ({ icon: x.terms === id ? 'Check' : 'MapPin', label: t('vm_' + id), sub: talkGain(s, o.fmt, o.name, id), spot: scentSpot(i, TERMS.length), go: () => { to = id; } })) };
      if (!to || s.talks !== x) return; o.run({ t: 'talks', act: 'terms', id: to }); yield { shot: shot('one', to), chap, text: t('sln_t_' + to), sound: 'move' };
    } else if (act === 'help') {
      const all = ['press', 'pay', 'troops'] as const, sub = (m: MediateMove, c: number): string => { const no = moveBlock(s, m, c); return no && no !== 'done' ? t('vm_x_' + no) : m === 'press' ? t('vm_press_s', { w: signed(pressWill(s, c)), r: signed(PRESS_REL), h: signed(PRESS_THREAT) }) : m === 'pay' ? t('vm_pay_s', { w: signed(PAY_WILL), v: o.fmt(payCostTalk(s, c)) }) : t('vm_troops_s', { w: signed(TROOP_WILL), v: o.fmt(troopMen(s)), n: TROOP_YEARS }); }; let how: MediateMove | null = null, on: 0 | 1 = 0;
      yield { shot: shot('cards', 'press', { pics: all.map((pic) => ({ pic, on: 0 })) }), chap, grip: true, hold: true, text: t('sln_ask_help'), sound: 'select', picks: all.map((m, i): Pick => ({ icon: m === 'press' ? 'Swords' : m === 'pay' ? 'Coins' : 'Shield', off: m === 'troops' ? !!moveBlock(s, m, -1) : two.every((c) => moveBlock(s, m, c)), label: t('vm_' + m), sub: m === 'troops' ? (x.troops ? t('sln_sent') : sub(m, -1)) : t('sln_who'), spot: scentSpot(i, 3), go: () => { how = m; } })) };
      if (!how || s.talks !== x) return; const m = how as MediateMove;
      if (m !== 'troops') { yield { shot: shot('cards', m, { pics: ([0, 1] as const).map((i) => ({ pic: m, on: i })) }), chap, grip: true, hold: true, text: t('sln_ask_' + m), sound: 'select', picks: two.map((c, i): Pick => ({ icon: m === 'press' ? 'Swords' : 'Coins', off: !!moveBlock(s, m, c), label: o.name(c), sub: sub(m, c), spot: scentSpot(i, 2), go: () => { on = i ? 1 : 0; } })) }; if (s.talks !== x) return; }
      o.run(m === 'troops' ? { t: 'talks', act: m } : { t: 'talks', act: m, id: two[on] }); yield { shot: shot('one', m, { on }), chap, text: t('sln_' + m, { c: o.name(two[on]) }), sound: m === 'press' ? 'war' : m === 'pay' ? 'cheer' : 'peace' };
    } else return;
  }
})(), true);

// ---------- Der eigene Drache und das Drachenduell ----------
export const dragonFilm = (o: Studio, _fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), d = s.dragon; if (!d?.card || !dragonOpen(s)) return; const chap = t('dkn_place', { date: o.date() }), shot = (what: DrakeShot['what'], pic: DrakeShot['pic'], more: Partial<DrakeShot> = {}): Beat['shot'] => ({ k: 'drake', what, pic, own: land(s, s.player), full: DGN_LOVE, ...more });
  if (d.card === 'egg') {
    const v = o.fmt(dragonEggGold(s)), poor = s.countries[s.player].treasury < dragonEggGold(s), acts = ['hatch', 'museum'] as const; let act: 'hatch' | 'museum' | null = null;
    yield { shot: shot('one', 'egg'), chap: t('dkn_barn', { date: o.date() }), title: t('dgn_egg_h'), text: t('dgn_egg_t'), sound: 'curtain' };
    yield { shot: shot('cards', 'egg', { pics: acts }), chap, grip: true, hold: true, text: t('dkn_ask_egg'), sound: 'select', picks: acts.map((a, i): Pick => ({ icon: a === 'hatch' ? 'Flame' : 'Landmark', off: a === 'hatch' && poor, label: t('dgn_' + a), sub: a === 'museum' ? t('dgn_museum_s', { v: o.fmt(dragonMuseumGold(s)) }) : t(poor ? 'dgn_poor' : 'dgn_hatch_s', { v, n: DGN_HATCH }), spot: scentSpot(i, 2), go: () => { act = a; } })) };
    if (!act || s.dragon !== d || d.card !== 'egg') return; const a = act as 'hatch' | 'museum'; o.run({ t: 'dragon', act: a });
    yield { shot: shot('one', a), chap, text: t('dkn_' + a, { n: DGN_HATCH }), sound: a === 'hatch' ? 'cheer' : 'notify' }; return;
  }
  if (d.card === 'feed') {
    const n = d.n!, mood = d.want!, b = n % 2 === 1, was = d.love!; let act: DragonKind | null = null;
    yield { shot: shot('want', 'egg', { mood, b, first: !n }), chap, title: t(n ? 'dgn_feed_h' : 'dgn_first_h', { n: n + 1, m: DGN_MEALS }), text: `${t(n ? (d.liked ? 'dgn_yum' : 'dgn_meh') : 'dgn_first_t')} ${t(`dgn_w${mood}${b ? 'b' : ''}`)}`, sound: 'curtain' };
    yield { shot: shot('cards', 'egg', { mood, pics: DGN_KINDS }), chap, grip: true, hold: true, text: t(oneOf('dkn_ask_feed', 3, d.n ?? 0)), sound: 'select', picks: DGN_KINDS.map((k, i): Pick => ({ icon: k === 'fire' ? 'Flame' : k === 'water' ? 'Fish' : 'Mountain', label: t('dgn_f_' + k), sub: `${t(`dgn_f_${k}_s`)}: ${d.food![i]}`, spot: scentSpot(i, 3), go: () => { act = k; } })) };
    if (!act || s.dragon !== d || d.card !== 'feed' || d.n !== n) return; const a: DragonAct = act; o.run({ t: 'dragon', act: a }); const ok = !!d.liked;
    yield { shot: shot('meal', a, { mood, liked: ok }), chap, text: t(oneOf(ok ? 'dkn_yes_' + a : 'dkn_slow', 3, d.n ?? 0)), sound: ok ? 'cheer' : 'deny' };
    yield { shot: shot('bowls', 'egg', { food: [...d.food!], love: [was, d.love!] }), chap, text: `${t('dgn_baby_s', { x: t('dgn_n_' + dragonLean(d.food!, d.last)), n: d.n!, m: DGN_MEALS })} ${t(oneOf(ok ? 'dkn_love' : 'dkn_same', 3, d.n ?? 0))}`, sound: 'notify' }; return;
  }
  const k = d.kind!; yield { shot: shot('one', k), chap, title: t('dgn_grown_h', { x: t('dgn_n_' + k) }), text: t('dgn_grown_' + k), sound: 'triumph' };
  yield { shot: shot('one', k), chap, grip: true, hold: true, text: t('dgn_grown_n'), sound: 'select', picks: [{ icon: 'Heart', label: t('dgn_ok'), sub: t('dgn_ok_s', { fx: fxText(dragonFx(s)!) }), go: () => { if (s.dragon === d && d.card === 'grown') o.run({ t: 'dragon', act: 'ok' }); } }] };
})(), true);
/** Duell in der Arena: Hinweis lesen, Zug wählen, zuschauen, bis einem Drachen die Herzen ausgehen */
export const joustFilm = (o: Studio, _fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), d = s.dragon, j = d?.joust; if (!d?.kind || !j || !joustOpen(s) || j.end) return; const mine = d.kind, who = { c: o.name(j.foe), x: t('dgn_n_' + j.kind) }, chap = t('dkn_arena', { date: o.date() }), foe = land(s, j.foe), full = Math.max(JOUST_HP, j.hp?.[0] ?? 0), shot = (what: ArenaShot['what'], more: Partial<ArenaShot> = {}): Beat['shot'] => ({ k: 'arena', what, own: land(s, s.player), foe, mine, his: j.kind, full, ...more });
  if (j.round < 0) {
    let act: 'yes' | 'no' | null = null; yield { shot: shot('meet'), chap, title: t('jst_h'), text: t('jst_t', who), sound: 'curtain' };
    yield { shot: shot('cards'), chap, grip: true, hold: true, text: t('jst_rule'), sound: 'select', picks: (['yes', 'no'] as const).map((a, i): Pick => ({ icon: a === 'yes' ? 'Swords' : 'X', label: t('jst_' + a), sub: a === 'yes' ? t('jst_yes_s', { v: o.fmt(joustGold(s)), n: JOUST_STAB }) : t('jst_no_s'), spot: scentSpot(i, 2), go: () => { act = a; } })) };
    if (!act || d.joust !== j || j.round >= 0) return; const a = act as 'yes' | 'no'; o.run({ t: 'joust', act: a }); if (a === 'no') { yield { shot: shot('lost'), chap, text: t('dkn_no', who), sound: 'notify' }; return; }
  }
  for (let q = 0; q < 60 && d.joust === j && !j.end && joustOpen(s); q++) {
    let act: JoustMove | null = null; const was: [number, number] = [j.hp![0], j.hp![1]], round = j.round, tell = j.tell!;
    yield { shot: shot('tell', { tell, hp: was }), chap: t('jst_round', { n: round + 1 }), grip: true, hold: true, text: t('jst_tell_' + tell), hint: q === 0 ? { face: castHtml('emil'), text: t('jst_note') } : undefined, sound: 'select', picks: JOUST_MOVES.map((m): Pick => ({ icon: JOUST_ICON[m], label: t('jst_' + m), sub: t('jst_beats', { x: t('jst_' + JOUST_BEATS[m]) }) + (JOUST_BEST[mine] === m ? ' · ' + t('jst_two') : ''), go: () => { act = m; } })) };
    if (!act || d.joust !== j || j.end || j.round !== round) return; const a = act as JoustMove; o.run({ t: 'joust', act: a }); const l = j.last!;
    yield { shot: shot('clash', { a: l.mine, b: l.his, res: l.res, was, hp: [j.hp![0], j.hp![1]] }), chap, text: t('jst_r' + (l.res + 1), { a: t('jst_' + l.mine), b: t('jst_' + l.his) }), sound: l.res > 0 ? 'triumph' : l.res < 0 ? 'boo' : 'battle' };
  }
  if (d.joust !== j || !j.end) return; const won = j.end === 'won'; o.run({ t: 'joust', act: 'ok' });
  yield { shot: shot(won ? 'won' : 'lost'), chap, title: t('jst_' + j.end), text: `${t(`jst_${j.end}_t`, who)} ${t(won ? 'jst_won_s' : 'jst_lost_s', { v: o.fmt(j.gold ?? 0), n: JOUST_STAB, r: JOUST_REL })}`, sound: won ? 'triumph' : 'boo' };
})(), true);

// ---------- Entscheidungskarten mit eigenen Bildern: Meerenge, Kriegsanleihe, zerfallendes Großreich, Abrüstungsvertrag, Verschwörung ----------
type DealId = keyof typeof DEAL_FILM;
interface DealNow { on: object | number; card: string; foe?: number; more?: number[]; html: string; who?: Beat['who']; ask: string; key?: (cmd: Command) => string; icon?: string; end?: (act: string) => { who?: Beat['who']; talk?: boolean; text?: string; pic?: string } | undefined; /** Stand als Balken unter dem Bild */ meter?: Beat['meter']; /** Antworten, die ein eigenes Spiel beginnen, und der Knopf dazu, wenn er kein Befehl ist */ play?: Record<string, () => Film>; plays?: number; /** danach gleich weiter, solange noch etwas offen ist */ again?: boolean }
/** Die offene Karte mit allem, was die Szene braucht, sonst null */
function dealNow(o: Studio, id: DealId): DealNow | null {
  const s = o.s(), c = o.win?.(); if (!c) return null;
  const voice = (v: 'emil' | 'otto' | 'mara'): Beat['who'] => ({ name: v[0].toUpperCase() + v.slice(1), sub: t('fq_' + v), face: castHtml(v, 'big') });
  if (id === 'ferry') return ferryOpen(s) ? { on: s.ferry!, card: 'ask', foe: s.ferry!.who, html: ferryCard(c), who: guest(o, s.ferry!.who), ask: t('dls_ask_ferry') } : null;
  if (id === 'warbond') return warbondOpen(s) ? { on: s.warbond!, card: s.warbond!.late ? 'again' : 'ask', html: warbondCard(c), who: voice('emil'), ask: t('dls_ask_warbond') } : null;
  if (id === 'fall') return fallOpen(s) ? { on: s.fall!, card: 'ask', foe: s.fall!.holder, more: s.fall!.lands.filter((k) => s.countries[k].alive), html: fallCard(c), who: voice('mara'), ask: t('dls_ask_fall') } : null;
  if (id === 'yoke') return yokeOpen(s) ? { on: s.yoke!, card: s.yoke!.card!, foe: s.yoke!.foe, html: yokeCard(c), who: voice('otto'), ask: t('dls_ask_yoke_' + s.yoke!.card) } : null;
  const war = enemiesOf(s, s.player)[0];
  if (id === 'peril') return perilOpen(s) ? { on: s.peril!, card: 'ask', foe: s.peril!.foe, html: perilCard(c), who: voice('otto'), ask: t('dls_ask_peril') } : null;
  if (id === 'dry') return dryOpen(s) ? { on: s.dry!, card: 'ask', html: dryCard(c), who: voice('emil'), ask: t('dls_ask_dry') } : null;
  if (id === 'call') return callOpen(s) ? { on: s.call!, card: 'ask', foe: war, html: callCard(c), who: voice('otto'), ask: t('dls_ask_call') } : null;
  if (id === 'wedge') return wedgeOpen(s) ? { on: s.wedge!, card: 'ask', foe: s.wedge!.foe, more: [s.wedge!.lead], html: wedgeCard(c), who: voice('emil'), ask: t('dls_ask_wedge') } : null;
  if (id === 'feud') return feudOpen(s) ? { on: s.feud!, card: 'ask', foe: s.feud!.foe, html: feudCard(c), who: voice('emil'), ask: t('dls_ask_feud') } : null;
  if (id === 'stray') return courtOpen(s) ? { on: s.stray!, card: 'ask', foe: s.stray!.by, html: courtCard(c), who: voice('mara'), ask: t('dls_ask_stray') } : null;
  if (id === 'proxy') return proxyOpen(s) ? { on: s.proxy!, card: s.proxy!.side, foe: s.proxy!.foe, more: [s.proxy!.by], html: proxyCard(c), who: s.proxy!.side === 'us' ? guest(o, s.proxy!.by) : voice('mara'), ask: t('dls_ask_proxy_' + s.proxy!.side) } : null;
  if (id === 'answer') return answerOpen(s) ? { on: s.worldEvent!, card: s.worldEvent!.kind, html: answerCard(c), who: voice('mara'), ask: t('dls_ask_answer_' + s.worldEvent!.kind) } : null;
  if (id === 'loom') { const f = loomFoe(s); return f >= 0 ? { on: f, card: 'ask', foe: f, html: loomCard(c), who: voice('otto'), ask: t('dls_ask_loom') } : null; }
  if (id === 'road') { const f = roadAsk(s); return f >= 0 ? { on: s.road!.ask!, card: 'ask', foe: f, html: roadCard(c), who: guest(o, f), ask: t('dls_ask_road') } : null; }
  if (id === 'crisis') return crisisOpen(s) ? { on: s.cold!, card: 'ask', foe: patron(s), html: crisisCard(c), who: voice('emil'), ask: t('dls_ask_crisis') } : null;
  if (id === 'affair') return affairOpen(s) ? { on: s.cabinet!.affair!, card: 'ask', html: affairCard(c), who: voice('mara'), ask: t('dls_ask_affair') } : null;
  if (id === 'upset') { const u = upsetAsk(s); return u ? { on: s.upset!, card: u, foe: s.upset!.foe, html: (u === 'won' ? upsetWonCard : upsetOutCard)(c), who: voice('mara'), ask: t('dls_ask_upset_' + u) } : null; }
  if (id === 'opening') return openingDue(s) ? { on: s.opening!, card: 'ask', html: openingCard(c), who: voice('mara'), ask: t('dls_ask_opening') } : null;
  if (id === 'caught') return caughtOpen(s) ? { on: s.agent!.caught!, card: 'ask', foe: s.agent!.caught!.by, html: caughtCard(c), who: voice('mara'), ask: t('dls_ask_caught') } : null;
  if (id === 'pinch') return pinchOpen(s) ? { on: s.pinch!, card: 'ask', foe: s.pinch!.by, html: pinchCard(c), who: voice('emil'), ask: t('dls_ask_pinch') } : null;
  if (id === 'squeeze') { const q = s.squeeze; return squeezeAsk(s) ? { on: q!.ask!, card: q!.ask!.kind, foe: q!.foe, more: q!.leak !== undefined && q!.leak >= 0 ? [q!.leak] : undefined, html: squeezeCard(c), who: voice('emil'), ask: t('dls_ask_squeeze_' + q!.ask!.kind) } : null; }
  if (id === 'lost') return lostOpen(s) ? { on: s.vote!.lost!, card: 'ask', html: lostCard(c), who: voice('mara'), ask: t('dls_ask_lost') } : null;
  if (id === 'fallen') { const x = s.legend?.lost; return fallenOpen(s) ? { on: x!, card: 'ask', foe: x!.by >= 0 ? x!.by : undefined, html: fallenCard(c), who: voice('otto'), ask: t('dls_ask_fallen') } : null; }
  if (id === 'chance') { // die Antwort gibt das andere Land selbst
    const x = s.chance, on = x?.on ?? 0; if (!x || !chanceOpen(s)) return null; const e = x.id === 'sale' ? saleFoe(s, on) : -1;
    return { on: x, card: x.id, foe: on, more: e >= 0 ? [e] : undefined, html: chanceCard(c), who: guest(o, on), ask: t('dls_ask_chance_' + x.id), end: (a) => (a === 'none' || a === 'invite_0' ? undefined : { who: guest(o, on), talk: true, text: t(`ch_f_${x.id}_${a.endsWith('0') ? 'a' : 'b'}`, { c: o.name(on) }) }) };
  }
  if (id === 'cabinet') { const p = openPost(s); return p ? { on: s.countries[s.player], card: p, html: cabinetCard(c), who: voice('mara'), ask: t('dls_ask_cabinet_' + p) } : null; }
  if (id === 'firm') {
    const q = s.firmAsk; if (!q || !firmOpen(s)) return null; const f = s.firms?.[q.i], near = f && q.how === 'grow' ? markets(s, f)[0] : q.by;
    return { on: q, card: q.how, foe: near, html: firmCard(c), who: voice('emil'), ask: t('dls_ask_firm_' + q.how), key: (a) => (a.t !== 'firm' ? '' : a.act === 'found' ? 'found_' + q.opts![a.v!].kind : a.act) };
  }
  if (id === 'lab') return labOpen(s) ? { on: s.countries[s.player], card: 'ask', html: labCard(c), who: voice('mara'), ask: t('dls_ask_lab'), icon: 'FlaskConical' } : null;
  if (id === 'warAim') { const f = aimAsk(s); return f >= 0 ? { on: s.countries[f], card: 'ask', foe: f, html: warAimCard(c, f), who: voice('otto'), ask: t('dls_ask_warAim'), icon: 'Target' } : null; }
  if (id === 'lore') { const a = loreDue(s); return a ? { on: a, card: 'ask', html: loreCard(c), who: voice('otto'), ask: t('dls_ask_lore'), icon: 'Medal', key: (q) => (q.t === 'lore' ? q.pick : '') } : null; }
  if (id === 'career') { const a = promotion(s); return a ? { on: a, card: 'ask', html: careerCard(c), who: voice('otto'), ask: t('dls_ask_career'), key: (q) => (q.t === 'promote' ? q.pick : '') } : null; }
  if (id === 'finale') {
    const x = s.finale, open = finaleOpen(s); if (!x || (!open && !finaleTwist(s))) return null;
    const who = open ? [] : twistWho(s), card = open ? 'open' : `${x.path}${1 + (x.act ?? 0)}`;
    return { on: x, card, foe: who[0], more: who.slice(1, 2), html: finaleCard(c), who: voice(open ? 'mara' : x.path === 'war' ? 'otto' : 'emil'), ask: t('dls_ask_finale_' + card), key: (q) => (q.t !== 'finale' ? '' : open ? q.act : `${card}_${q.act}`) };
  }
  if (id === 'space') {
    const x = s.space; if (!x || !spaceOpen(s) || x.shut) return null; const i = Math.min(3, x.at), stab = s.countries[s.player].stab ?? 60, mate = partner(s), odds = Math.round((1 - launchRisk(s)) * 100);
    return { on: x, card: x.phase, foe: x.foe >= 0 ? x.foe : undefined, more: mate >= 0 ? [mate] : undefined, html: spaceCard(c), who: voice('mara'), ask: t('dls_ask_space_' + x.phase), again: x.phase === 'pad', meter: x.phase === 'pad' ? { label: t('snk_odds'), v: odds, text: `${odds} %` } : { label: t('rf_s_' + STAGES[i]), v: Math.round(100 * spaceTrack(s, 'me')), text: `${i} / 4` },
      play: { launch: () => countFilm(o, false) }, end: (a) => { const pic = a === 'steal' ? `steal_${x.stolen ?? 'yes'}` : a === 'hush' && (s.countries[s.player].stab ?? 60) < stab ? 'hush_leak' : a; return { pic, text: t('dls_space_' + pic, { c: mate >= 0 ? o.name(mate) : '' }) }; } };
  }
  if (id === 'polar') {
    const x = s.polar; if (!x || !polarOpen(s)) return null; const card = x.phase === 'way' ? x.card! : x.phase === 'pole' && !x.first ? 'second' : x.phase, team = x.team, state = x.phase === 'way' ? ` ${t('dls_polar_state', { f: Math.round(x.food), n: Math.round(x.team) })}` : '';
    return { on: x, card, foe: x.foe, html: polarCard(c), who: voice('mara'), ask: t('dls_ask_polar_' + card) + state, again: true, meter: { label: t('pl_pole'), v: Math.round(x.at), text: `${Math.round(x.at)} %` }, plays: POLAR_FILM, play: { gap_1: () => bridgeFilm(o, false, true) },
      key: (q) => (q.t !== 'polar' ? '' : x.phase === 'way' ? `${card}_${q.act}` : String(q.act)), end: (a) => (a === 'depot_1' && (s.polar?.team ?? 0) < team ? { pic: 'depot_bad' } : undefined) };
  }
  if (id === 'race') { const r = raceRival(s); return r >= 0 ? { on: s.countries[s.player].wonder!, card: 'ask', foe: r, html: raceCard(c), who: voice('mara'), ask: t('dls_ask_race') } : null; }
  if (id === 'hearts') return heartsOpen(s) ? { on: s.hearts!, card: s.hearts!.ask!, foe: s.hearts!.foe, html: heartsCard(c), who: s.hearts!.ask === 'protest' ? guest(o, s.hearts!.foe) : voice('mara'), ask: t('dls_ask_hearts_' + s.hearts!.ask) } : null;
  if (id === 'bubble') return bubbleOpen(s) ? { on: s.bubble!, card: s.bubble!.parts > 0 ? 'in' : 'ask', html: bubbleCard(c), who: voice('emil'), ask: t(s.bubble!.parts > 0 ? 'dls_ask_bubble_in' : 'dls_ask_bubble') } : null;
  if (id === 'capture') return captureOpen(s) ? { on: s.capture!, card: 'ask', foe: s.capture!.foe, html: captureCard(c), who: voice('otto'), ask: t('dls_ask_capture') } : null;
  if (id === 'coup') return coupAsk(s) ? { on: s.coup!, card: 'ask', html: coupCard(c), who: voice('mara'), ask: t('dls_ask_coup') } : null;
  if (id === 'frost') return frostOpen(s) ? { on: s.frost!, card: 'ask', html: frostCard(c), who: voice('otto'), ask: t('dls_ask_frost') } : null;
  return cabalOpen(s) ? { on: s.cabal!, card: 'ask', foe: s.cabal!.foe, more: cabalIds(s), html: cabalCard(c), ask: t('dls_ask_cabal') } : null;
}
const DEAL_SOUND: Record<string, NonNullable<Beat['sound']>> = { 'space:rush': 'alarm', 'space:test': 'jet', 'space:steal_yes': 'cheer', 'space:steal_caught': 'alarm', 'space:joint': 'cheer', 'space:mourn': 'peace', 'space:hush_leak': 'boo', 'polar:big': 'cheer', 'polar:small': 'move', 'polar:storm_1': 'move', 'polar:camp_0': 'cheer', 'polar:camp_1': 'boo', 'polar:depot_1': 'cheer', 'polar:depot_bad': 'deny', 'polar:sick_1': 'move', 'polar:radio_0': 'cheer', 'polar:station': 'cheer', 'polar:mine': 'battle', 'polar:treaty': 'peace', 'warbond:full': 'cheer', 'warbond:half': 'boo', 'warbond:none': 'boo', 'fall:free': 'cheer', 'fall:grab': 'war', 'yoke:tear': 'alarm', 'yoke:stand': 'war', 'yoke:buy': 'cheer', 'yoke:keep': 'peace', 'cabal:join': 'war', 'ferry:wave': 'cheer', 'peril:relief': 'move', 'peril:watch': 'battle', 'dry:home': 'cheer', 'dry:tax': 'boo', 'call:now': 'cheer', 'call:stay': 'peace', 'wedge:blow': 'battle', 'feud:calm': 'peace', 'feud:claim': 'war', 'stray:feast': 'cheer', 'stray:ban': 'boo', 'proxy:arms': 'move', 'frost:rush': 'battle', 'race:push': 'battle', 'hearts:join': 'triumph', 'hearts:buy': 'triumph', 'hearts:waive': 'peace', 'hearts:defy': 'cheer', 'bubble:sell': 'cheer', 'capture:mercy': 'peace', 'coup:medal': 'cheer', 'coup:pay': 'cheer', 'answer:spend': 'cheer', 'answer:feast': 'cheer', 'answer:relief': 'cheer', 'answer:share': 'peace', 'answer:apply': 'cheer', 'answer:raid': 'battle', 'answer:convoy': 'move', 'loom:show': 'jet', 'loom:call': 'move', 'crisis:mediate': 'ring', 'crisis:loyal': 'war', 'crisis:out': 'peace', 'affair:back': 'boo', 'upset:rush': 'battle', 'upset:friend': 'peace', 'upset:free': 'cheer', 'upset:lord': 'war', 'opening:world': 'peace', 'opening:people': 'cheer', 'caught:free': 'battle', 'caught:ransom': 'peace', 'pinch:back': 'boo', 'pinch:route': 'move', 'squeeze:aid': 'cheer', 'squeeze:warn': 'alarm', 'lost:coal': 'peace', 'lost:defy': 'boo', 'fallen:raise': 'triumph', 'fallen:oath': 'war', 'fallen:mourn': 'peace', 'chance:land_0': 'cheer', 'chance:arms_0': 'triumph', 'chance:arms_1': 'cheer', 'chance:weak_0': 'war', 'chance:weak_1': 'move', 'chance:brain_0': 'cheer', 'chance:asylum_1': 'loss', 'chance:flood_0': 'cheer', 'chance:sale_1': 'peace', 'chance:games_0': 'triumph', 'chance:games_1': 'cheer', 'firm:home': 'cheer', 'firm:branch': 'cheer', 'firm:cash': 'triumph', 'firm:bail': 'cheer', 'firm:cut': 'loss', 'firm:merge': 'peace', 'firm:sell': 'move', 'lab:x_swarm': 'jet', 'lab:x_rail': 'battle', 'lab:x_gravity': 'jet', 'lab:x_calm': 'peace', 'lab:x_genes': 'cheer', 'warAim:land': 'war', 'warAim:capital': 'war', 'warAim:army': 'battle', 'lore:lion': 'triumph', 'lore:guard': 'triumph', 'lore:storm': 'triumph', 'lore:scout': 'triumph', 'lore:breach': 'battle', 'lore:chase': 'triumph', 'career:morale': 'cheer', 'career:honour': 'triumph', 'career:attack': 'war', 'finale:war': 'war', 'finale:pact': 'peace', 'finale:gold': 'triumph', 'finale:war3_pay': 'war', 'finale:war3_refuse': 'peace', 'finale:pact2_pay': 'peace', 'finale:pact3_pay': 'peace', 'finale:gold2_pay': 'cheer', 'finale:gold2_refuse': 'boo', 'finale:gold3_pay': 'cheer', 'cabinet:hawk': 'war', 'cabinet:tribune': 'cheer' };
/** Kommt im Krieg und bei leerer Kasse öfter: Hier hat jede Antwort einen zweiten Text */
const ANSWERS2: ReadonlySet<string> = new Set(['spend', 'save', 'ration', 'share', 'labs', 'close', 'open']);
const AGAIN: ReadonlySet<DealId> = new Set<DealId>(['peril', 'dry', 'call', 'wedge', 'feud', 'proxy', 'frost', 'capture', 'loom', 'pinch', 'squeeze']);
const dealFilm = (id: DealId) => (o: Studio, _fresh: boolean): Film => reel((function* (): Script {
  let last = '';
  for (let round = 0; round < 9; round++) {
    const d = dealNow(o, id); if (!d) return;
    const s = o.s(), box = new DOMParser().parseFromString(d.html, 'text/html'), chap = t('dls_at_' + id, { date: o.date() }), said = [...box.querySelectorAll('.offer p:not(.hint)')].map((p) => p.textContent!.trim()).filter(Boolean);
    const base = { own: land(s, s.player), foe: d.foe === undefined ? undefined : land(s, d.foe), more: d.more?.map((c) => land(s, c)) }, shot = (more: Pick2): Beat['shot'] => ({ k: 'question', ...base, ...more });
    const acts = [...box.querySelectorAll<HTMLButtonElement>(`button[data-cmd]${d.plays === undefined ? '' : `, button[data-a="film"][data-v="${d.plays}"]`}`)].map((b) => ({ b, cmd: (b.dataset.cmd ? JSON.parse(b.dataset.cmd) : { t: id, act: 1 }) as Command & { act?: string; id?: string; opt?: number } })).map((a) => ({ ...a, act: d.key?.(a.cmd) ?? a.cmd.act ?? (a.cmd.id || (a.cmd.opt !== undefined && a.cmd.opt >= 0 ? `${d.card}_${a.cmd.opt}` : 'none')) }));
    if (last !== d.card) yield { shot: shot({ what: 'one', id: `${id}:${d.card}` }), chap, who: d.who, talk: !!d.who, title: (box.querySelector('.offer > b') ?? box.querySelector('.offer b'))?.textContent ?? '', text: said[0], sound: 'curtain' };
    last = d.card; let act = -1;
    yield { shot: shot({ what: 'cards', id: `${id}:${d.card}`, ids: acts.map((a) => `${id}:${a.act}`) }), chap, meter: d.meter, grip: true, hold: true, text: [said[1]?.replace(/([^.!?])$/, '$1.'), d.ask].filter(Boolean).join(' '), sound: 'select', picks: acts.map(({ b }, i): Pick => { const small = [...b.querySelectorAll('small')].map((x) => (x.children.length ? [...x.children].map((e) => e.textContent!.trim()).join(', ') : x.textContent!.trim())).filter(Boolean).join(' '), span = wordsOf(b); return { icon: b.querySelector('svg, .portrait') ? '' : (d.icon ?? 'Hourglass'), svg: b.querySelector('svg, .portrait')?.outerHTML, off: b.disabled, label: [...span.childNodes].filter((n) => n.nodeName !== 'SMALL').map((n) => n.textContent).join('').trim(), sub: small, spot: wallSpot(i, acts.length), go: () => { act = i; } }; }) };
    const now = dealNow(o, id); if (act < 0 || now?.on !== d.on || now.card !== d.card) return;
    const a = acts[act], play = d.play?.[a.act]; if (play) { const f = play(); for (let b = f.next(); b; b = f.next()) yield b; if (!d.again || !dealNow(o, id) || dealNow(o, id)!.card === d.card) return; continue; }
    const news = o.heard ? o.heard(a.cmd) : (o.run(a.cmd), ''), end = d.end?.(a.act), key = `${id}:${end?.pic ?? a.act}`;
    yield { shot: shot({ what: 'one', id: key }), chap, who: end?.who, talk: end?.talk, text: end?.text ?? t(id === 'warAim' ? inTurn('dls_warAim_' + a.act, 3, `${s.day}|${d.on}`) : 'dls_' + key.replace(':', '_') + (id === 'chance' && a.act === 'none' ? turnAt('dls_chance_none', 4, `${s.day}`) || '' : id === 'answer' ? turnAt('dls_answer_' + a.act, a.act === 'none' ? 3 : ANSWERS2.has(a.act) ? 1 : 0, `${s.day}`) || '' : AGAIN.has(id) && turnAt('dls_' + key.replace(':', '_'), 1, `${s.day}`) ? '_b' : '')), hint: news ? { face: '', text: news } : undefined, sound: DEAL_SOUND[key] ?? 'notify' };
    if (!d.again) return;
  }
})(), true);
type Pick2 = { what: DealShot['what']; id: string; ids?: readonly string[] };
export const [ferryFilm, warbondFilm, fallFilm, yokeFilm, cabalFilm, perilFilm, dryFilm, musterFilm, wedgeFilm, feudFilm, strayFilm, proxyFilm, frostFilm, wonderRaceFilm, heartsFilm, bubbleFilm, captureFilm, grumbleFilm, answerFilm, loomFilm, tollFilm, brinkFilm, affairFilm, overthrowFilm, ribbonFilm, caughtFilm, pinchFilm, squeezeFilm, votedOutFilm, fallenFilm, offerFilm, hireFilm, startupFilm, ideaFilm, aimFilm, honourFilm, promoteFilm, orderFilm, spaceFilm, polarFilm] = (['ferry', 'warbond', 'fall', 'yoke', 'cabal', 'peril', 'dry', 'call', 'wedge', 'feud', 'stray', 'proxy', 'frost', 'race', 'hearts', 'bubble', 'capture', 'coup', 'answer', 'loom', 'road', 'crisis', 'affair', 'upset', 'opening', 'caught', 'pinch', 'squeeze', 'lost', 'fallen', 'chance', 'cabinet', 'firm', 'lab', 'warAim', 'lore', 'career', 'finale', 'space', 'polar'] as const).map(dealFilm);

// ---------- Wahlkampf: erst ein Versprechen, dann Aktionen, bis die Züge verbraucht sind ----------
export const campaignFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.vote; if (!x || !campaignOn(s)) return;
  const on = () => s.vote === x && campaignOn(s), chap = t('dls_at_campaign', { date: o.date() }), shot = (id: string, ids?: string[]): Beat['shot'] => ({ k: 'question', what: ids ? 'cards' : 'one', id: `campaign:${id}`, ids: ids?.map((i) => `campaign:${i}`), own: land(s, s.player) });
  const meter = (): Beat['meter'] => ({ label: t('vo_poll'), v: poll(s), text: `${range(poll(s))}${percent()}` });
  yield { shot: shot('ask'), chap, title: t('vo_title', { date: o.win?.().fdate(x.on) ?? '' }), text: `${t('vo_woos', { name: x.foe.name, f: t('fa_' + x.foe.f) })}. ${t('dls_campaign_ask')}`, meter: meter(), sound: fresh ? 'curtain' : 'notify' };
  if (placardOpen(s)) { // Dein Wahlplakat: Bild, Pose und Spruch, und auf der Straße sieht man, was heute zählt
    const offers = placardOffers(s), wish = placardWish(s), me = face(s, s.player), look: PlacardLook = {}, at = t('plk_place'), art = (what: PlacardShot['what'], hits?: number): Shot => ({ k: 'placard', face: me, what, wish, offers, hits, ...look }); let say: PlacardTheme | '' = '', stop = false;
    yield { shot: art('bg'), chap: at, grip: true, hold: true, text: t('plk_bg'), hint: { face: castHtml('mara'), text: t('plk_tip') }, sound: 'select', picks: [...offers.map((x, i): Pick => ({ icon: '', bare: true, spot: placardSpot(i), label: t('plk_b_' + x), go: () => { look.bg = x; } })), { icon: 'X', cls: 'quiet', label: t('plk_no'), go: () => { stop = true; } }] };
    if (!on() || (!look.bg && !stop)) return;
    if (stop) o.run({ t: 'placard', bg: null });
    else {
      yield { shot: art('pose'), chap: at, grip: true, hold: true, text: t('plk_pose'), sound: 'click', picks: [0, 1, 2].map((i): Pick => ({ icon: '', bare: true, spot: placardSpot(i), label: t('plk_p' + i), go: () => { look.pose = i; } })) }; if (look.pose === undefined || !on()) return;
      yield { shot: art('say'), chap: at, grip: true, hold: true, text: t('plk_say'), sound: 'click', picks: [offers[1], offers[2], offers[0]].map((x): Pick => ({ icon: 'Megaphone', label: t('plk_s_' + x), go: () => { say = x; } })) }; if (!say || !on()) return;
      look.say = t('plk_s_' + say); o.run({ t: 'placard', bg: look.bg!, say }); const n = x.placard ?? 0, up = PLACARD_GAIN[Math.max(0, n)];
      yield { shot: art('end', n), chap: at, text: t(n > 1 ? 'plk_r2_' + look.pose : n ? (look.bg === wish ? 'plk_r1' : 'plk_r1b') : 'plk_r0'), hint: { face: '', text: t(up ? 'plk_up' : 'plk_same', { n: up }) }, meter: meter(), sound: n > 1 ? 'triumph' : n ? 'cheer' : 'boo', ms: 5600 }; if (!on()) return;
    }
  }
  let skip = false;
  while (on() && x.used.length < CAMPAIGN_MOVES) {
    let act: CampaignAct | 'promise' | 'delay' | 'later' | 'none' | '' = '', f: FactionId | undefined; const left = CAMPAIGN_MOVES - x.used.length;
    if (!skip && !x.promise && FACTIONS.some((g) => !campaignBlock(s, 'promise', g))) {
      yield { shot: shot('ask', [...FACTIONS]), chap, grip: true, hold: true, text: `${t('vo_left', { n: left })} ${t('dls_ask_campaign_vow')}`, meter: meter(), sound: 'select', picks: [...FACTIONS.map((g, i): Pick => { const q = promiseFor(s, g); return { icon: F_ICON[g], off: !q, label: t('vo_side', { f: t('fa_' + g), v: Math.round(support(s, g)) }), sub: q ? demandText(q.id, q.goal) : t('vo_x_none'), spot: wallSpot(i, FACTIONS.length), go: () => { act = 'promise'; f = g; } }; }), { icon: 'ArrowRight', cls: 'quiet', label: t('dls_campaign_novow'), go: () => { act = 'none'; } }] };
      if (!act || !on()) return; if (act === ('none' as string)) { skip = true; act = ''; }
    }
    if (!act) {
      yield { shot: shot('ask', [...CAMPAIGN]), chap, grip: true, hold: true, text: `${t('vo_left', { n: left })} ${t('dls_ask_campaign')}`, meter: meter(), sound: 'select', picks: [...CAMPAIGN.map((a, i): Pick => { const no = campaignBlock(s, a), n = { v: o.fmt(campaignCost(s, a)), n: a === 'tour' ? TOUR_GAIN : a === 'gifts' ? GIFT_GAIN : a === 'flag' ? FLAG_GAIN : SMEAR_GAIN, h: signed(FLAG_THREAT), p: Math.round(SMEAR_ODDS * 100) }; return { icon: A_ICON[a], off: no !== '', label: t('vo_' + a), sub: no === 'used' ? t('vo_x_used') : no === 'gold' ? t('vo_x_gold', n) : t(`vo_${a}_s`, n), spot: wallSpot(i, CAMPAIGN.length), go: () => { act = a; } }; }),
        ...(canDelay(s) ? [{ icon: 'Hourglass', label: t('vo_delay'), sub: t('vo_delay_s', { v: signed(DELAY_STAB) }), go: () => { act = 'delay'; } } satisfies Pick] : []), { icon: 'X', cls: 'quiet', label: t('vo_later'), go: () => { act = 'later'; } }] };
      if (!act || !on()) return;
    }
    const a = act as CampaignAct | 'promise' | 'delay' | 'later'; if (a === 'later') { o.run({ t: 'campaign', act: 'shut' }); return; }
    const was = poll(s); o.run(a === 'promise' ? { t: 'campaign', act: a, f } : { t: 'campaign', act: a }); if (a === 'delay') { yield { shot: shot('delay'), chap, text: t('dls_campaign_delay'), sound: 'peace' }; return; }
    const id = a === 'promise' ? f! : a === 'smear' ? `smear_${x.smear}` : a, up = Math.round(poll(s) - was);
    yield { shot: shot(id), chap, text: t('dls_campaign_' + id), meter: meter(), hint: { face: '', text: t('dls_campaign_poll', { n: signed(up) }) }, sound: up < 0 ? 'boo' : a === 'flag' ? 'jet' : 'cheer' };
  }
  if (!on()) return;
  yield { shot: shot('done'), chap, text: t('vo_done'), meter: meter(), hint: x.promise ? { face: '', text: t('vo_given', { x: demandText(x.promise.id, x.promise.goal) }) } : undefined, sound: 'curtain' };
  if (on()) o.run({ t: 'campaign', act: 'shut' });
})(), true);

// ---------- Weltspiele: die Wettkämpfe selbst spielen ----------
const tenth = (v: number): string => v.toLocaleString(lang() === 'en' ? 'en-US' : 'de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const gamesFilm = (o: Studio, _fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.worldgames, on = () => s.worldgames === x && worldgamesOpen(s) && x?.card === 'event';
  while (x && on()) {
    const i = x.i, sport = x.list![i], foes = raceFoes(s), form = raceForm(s), boot = sport === 'boot', lands = [land(s, s.player), ...foes.map((f) => land(s, f.c))], marks = foes.map((f) => f.v), base = { k: 'race', sport, lands, marks } as const, chap = t('wsp_event_h', { i: i + 1, m: WG_EVENTS }), clock = { v: 0 }, here = () => on() && x.i === i;
    let go = false, tapped = false, mine = boot ? 0 : RACE_MAX; const tap = (label: string): Pick[] => [{ icon: 'Hand', cls: 'third', key: ' ', label: t(label), spot: [200, 50, 600, 330], go: () => { tapped = true; } }];
    yield { shot: { ...base, what: 'scene', still: true }, chap, title: t('wrc_' + sport), text: t('wsp_' + sport), hint: { face: castHtml('otto'), text: t(boot ? 'wrc_tip_boot' : 'wrc_tip') }, sound: 'curtain', picks: [{ icon: 'Play', label: t('wrc_go'), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('wrc_no'), go: () => {} }] };
    if (!go || !here()) return;
    if (boot) for (let n = 0; n < RACE_THROWS; n++) {
      const meter = { label: t('wrc_throw'), v: (100 * n) / RACE_THROWS, text: t('wrc_best', { n: n + 1, m: RACE_THROWS, d: tenth(mine) }) }; clock.v = 0;
      yield { shot: { ...base, what: 'angle', best: mine, clock }, chap, grip: true, hold: true, text: t('wrc_high'), meter, picks: tap('wrc_so') }; if (!here()) return; const a = bootAngle(clock.v); clock.v = 0;
      yield { shot: { ...base, what: 'force', a, best: mine, clock }, chap, grip: true, hold: true, text: t('wrc_hard'), meter, sound: 'select', picks: tap('wrc_away') }; if (!here()) return; const far = bootFar(a, bootForce(clock.v), form);
      yield { shot: { ...base, what: 'fly', a, far, best: mine }, chap, grip: true, hold: true, text: '', sound: 'jet', ms: 900 + far * 16 }; mine = Math.max(mine, far);
      yield { shot: { ...base, what: 'fly', a, far, best: mine, from: 9 }, chap, grip: true, hold: true, text: t(racePlace(sport, foes, far) === 1 ? 'wrc_far1' : far < 20 ? 'wrc_far0' : 'wrc_far', { d: tenth(far) }), sound: racePlace(sport, foes, far) < 4 ? 'cheer' : 'boo', ms: 2000 };
    } else {
      yield { shot: { ...base, what: 'race', still: true, run: raceStart() }, chap, grip: true, hold: true, text: t('wrc_set'), sound: 'notify', ms: 2200 };
      let run = raceStart(), at = 0, stuck = 0, hit: number | undefined, sound: Beat['sound'] = 'battle';
      while (at < RACE_MAX && run.x < 1 && stuck < 12) { // jeder Tipp und spätestens alle 1,4 Sekunden eine neue Einstellung mit dem Stand von eben
        if (!here()) return; const need = raceEnd(run, Math.min(1.4, RACE_MAX - at)), now = 1 + foes.filter((f) => at / f.v > run.x + 0.004).length; tapped = false; clock.v = 0;
        yield { shot: { ...base, what: 'race', from: at, run, hit, clock }, chap, grip: true, hold: true, text: t(run.x > 0.7 ? 'wrc_run3' : run.x < 0.2 ? 'wrc_run' : now === 1 ? 'wrc_run1' : 'wrc_run2'), sound, meter: { label: t('wrc_way'), v: 100 * run.x, text: t('wrc_place', { n: now }) }, ms: Math.max(30, 1000 * need), picks: tap('wrc_tap') };
        const dt = tapped ? Math.min(clock.v, need) : need; run = raceAt(run, dt); at += dt; hit = undefined; sound = undefined; stuck = tapped && dt < 0.01 ? stuck + 1 : 0; if (tapped && run.x < 1) { const q = raceTap(run, form); run = q.run; hit = q.hit; sound = hit > 1 ? 'select' : hit ? 'click' : 'deny'; }
      }
      if (run.x >= 1) mine = at;
    }
    if (!here()) return; const place = racePlace(sport, foes, mine), got = raceMedal(place); o.run({ t: 'worldgames', act: 'play', got }); const more = on(); let next = false;
    yield { shot: { ...base, what: 'podium', place }, chap, title: t('wrc_m' + got), text: t(boot ? 'wrc_end_boot' : 'wrc_end', { n: place, d: tenth(boot ? mine : Math.min(mine, RACE_MAX)) }), sound: got === 3 ? 'triumph' : got ? 'cheer' : 'notify', picks: more ? [{ icon: 'Play', label: t('wrc_next'), sub: t('wrc_' + x.list![x.i]), go: () => { next = true; } }, { icon: 'X', cls: 'quiet', label: t('wrc_no'), go: () => {} }] : undefined };
    if (!next) return;
  }
})(), true);

// ---------- Jagd über die Dächer ----------
export const roofFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.roof; if (!x || !roofOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('rfj_place' + kit, { date: o.date() }), on = () => s.roof === x && roofOpen(s), clock = { v: 0 }, seed = x.seed, bars = roofBars(seed), chap = t('rfj_t' + kit); let go = false;
  yield { shot: { k: 'roof', kit: x.kit, what: 'scene', seed }, chap: place, title: t('rfj_t' + kit), text: t('rfj_in' + kit), sound: fresh ? 'alarm' : undefined, picks: [{ icon: 'Play', label: t('rfj_go' + kit), sub: t('rfj_go_s' + kit, { a: ROOF_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('rfj_no' + kit), go: () => o.run({ t: 'roof', trips: null }) }] };
  if (!go || !on()) return;
  yield { shot: { k: 'roof', kit: x.kit, what: 'run', seed, still: true }, chap, grip: true, hold: true, text: t('rfj_set'), hint: { face: castHtml('waldi'), text: t('rfj_tip' + kit) }, sound: 'notify', ms: 3600 };
  let from = 0, paws: Paws = { jump: -9, flop: -9, bar: -1 }, trips = 0, stuck = 0, land = 0, sound: Beat['sound'];
  while (from < ROOF_TIME && trips < ROOF_LIVES && stuck < 12) { // jeder Tipp, jeder Stolperer und jede vorgemerkte Landung beginnt eine neue Einstellung
    if (!on()) return; const trip = roofTrip(bars, paws, from, ROOF_TIME), end = Math.min(trip?.t ?? ROOF_TIME, land > from ? land : ROOF_TIME); let tapped = false; clock.v = 0;
    yield { shot: { k: 'roof', kit: x.kit, what: 'run', seed, from, paws, trips, clock }, chap, grip: true, hold: true, text: t(trips && from - paws.flop < 1.4 ? `rfj_ow${trips % 2}` : oneOf('rfj_run', 3, (3 * from) / (ROOF_TIME + 1))), sound, meter: { label: t('rfj_way'), v: (100 * from) / ROOF_TIME, text: t(trips ? 'rfj_trips' : 'rfj_clean', { n: trips, m: ROOF_LIVES }) }, ms: Math.max(20, 1000 * (end - from)), picks: [{ icon: 'ArrowUp', cls: 'third', key: ' ', label: t('rfj_hop'), spot: [200, 50, 600, 330], go: () => { tapped = true; } }] };
    const now = tapped ? Math.min(from + clock.v, end) : end; stuck = tapped && now - from < 0.01 ? stuck + 1 : 0; sound = undefined;
    if (tapped || (land && now >= land)) { if (roofFree(paws, now + 1e-6)) { paws = { ...paws, jump: now }; land = 0; sound = 'move'; } else { const free = Math.max(paws.jump + ROOF_JUMP, paws.flop + ROOF_FLOP); if (free - now < 0.22) land = free; } } // kurz vor der Landung getippt: gleich weiterspringen
    else if (trip && now >= trip.t) { trips++; paws = { ...paws, flop: now, bar: trip.bar }; land = 0; sound = 'deny'; }
    from = now;
  }
  if (!on()) return; if (trips >= ROOF_LIVES) yield { shot: { k: 'roof', kit: x.kit, what: 'run', seed, from, paws, trips }, chap, grip: true, hold: true, text: t('rfj_lost' + kit), sound: 'boo', ms: 1500 };
  if (stuck >= 12) trips = ROOF_LIVES; o.run({ t: 'roof', trips }); const n = x.done; if (!n) return;
  yield { shot: { k: 'roof', kit: x.kit, what: 'end', seed, n }, chap: place, title: t('rfj_e' + n + kit), text: t(`rfj_e${n}_s${kit}`, { a: ROOF_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Polonaise ----------
export const congaFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.conga; if (!x || !congaOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('cga_place' + kit, { date: o.date() }), on = () => s.conga === x && congaOpen(s), clock = { v: 0 }, seed = x.seed, chap = t('cga_t' + kit); let go = false, hall = congaHall(seed);
  yield { shot: { k: 'conga', kit: x.kit, what: 'scene', hall }, chap: place, title: t('cga_t' + kit), text: t('cga_in' + kit), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Play', label: t('cga_go' + kit), sub: t('cga_go_s', { a: CONGA_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('cga_no' + kit), go: () => o.run({ t: 'conga', guests: null }) }] };
  if (!go || !on()) return;
  yield { shot: { k: 'conga', kit: x.kit, what: 'dance', hall }, chap, grip: true, hold: true, text: t('cga_set' + kit), hint: { face: castHtml('mara'), text: t('cga_tip' + kit, { n: CONGA_GOAL }) }, sound: 'notify', ms: 5200 };
  const plan: Way[] = [], names = ['up', 'right', 'down', 'left'] as const, keys = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'] as const; let note = 0, bumps = 0, news = 0, say = t('cga_run' + kit);
  while (!congaDone(hall)) { // ein Schritt dauert, bis alle auf ihrem neuen Feld sind; Wünsche warten bis zum nächsten Schritt, höchstens zwei
    if (!on()) return; const was = hall; hall = congaMove(hall, seed, plan.shift()); const pace = congaPace(hall.step); let from = 0, sound: Beat['sound'] = hall.how === 'join' ? (['note0', 'note1', 'note2', 'note3'] as const)[note++ % 4] : hall.how === 'bump' ? 'deny' : undefined;
    if (hall.how === 'bump') { plan.length = 0; say = t(oneOf('cga_bump', 3, bumps++) + kit, { n: CONGA_LOSE }); } else if (hall.how === 'join') say = t(oneOf('cga_join', 6, note - 1) + kit); else if (hall.step - news > 7) say = t(oneOf('cga_run', 4, Math.floor(hall.step / 8)) + kit); if (hall.how === 'bump' || hall.how === 'join') news = hall.step;
    while (pace - from > 0.01) {
      if (!on()) return; const way = plan.length ? plan[plan.length - 1] : hall.way, [hx, hy] = congaSpot(hall.line[0]), pair: Way[] = way % 2 ? [0, 2] : [3, 1]; let tapped: Way | null = null; clock.v = 0;
      const area = (w: Way): [number, number, number, number] => { const y = Math.max(110, Math.min(330, hy)), z = Math.max(270, Math.min(730, hx)); return w === 0 ? [205, 50, 590, y - 50] : w === 2 ? [205, y, 590, 392 - y] : w === 3 ? [205, 50, z - 205, 342] : [z, 50, 795 - z, 342]; };
      yield { shot: { k: 'conga', kit: x.kit, what: 'dance', hall, was, from, pace, clock, turn: plan[0] }, chap, grip: true, hold: true, text: say, sound, meter: { label: t('cga_time' + kit), v: 100 - (100 * hall.step) / CONGA_STEPS, text: t('cga_n', { n: hall.who.length, m: CONGA_GOAL }) }, ms: Math.max(20, 1000 * (pace - from)), picks: pair.map((w) => ({ icon: keys[w], key: keys[w], label: t('cga_' + names[w]), spot: area(w), go: () => { tapped = w; } })) };
      sound = undefined; if (tapped === null) break; if (plan.length < 2) plan.push(tapped); if (!clock.v) break; from += clock.v; // ohne gezeichnetes Bild gilt der Schritt als getanzt
    }
  }
  if (!on()) return; const got = hall.who.length; o.run({ t: 'conga', guests: got }); const n = x.done; if (!n) return;
  yield { shot: { k: 'conga', kit: x.kit, what: 'end', n }, chap: place, title: t('cga_e' + n + kit), text: t(`cga_e${n}_s${kit}`, { a: CONGA_STAB[n], n: got }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Der Buchstabensturm ----------
const FOODS = 17; // Zutaten der Buchstabensuppe: ana_w… das Wort, ana_c… das Rätsel dazu
export const anagramFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.anagram; if (!x || !signOn(s)) return;
  const kit = x.kit ? '_1' : '', place = t('ana_place' + kit, { date: o.date() }), chap = t('ana_t' + kit), on = () => s.anagram === x && signOn(s); let go = false;
  const foods = Array.from({ length: FOODS }, (_, at) => ({ word: t('ana_w' + at), at })), words = x.kit ? signWords(foods, foods, x.seed) : signWords(...signTowns(s, lang()), x.seed);
  yield { shot: { k: 'anagram', kit: x.kit, what: 'scene' }, chap: place, title: chap, text: t('ana_in' + kit), sound: fresh ? 'notify' : undefined, picks: [{ icon: 'Play', label: t('ana_go' + kit), sub: t('ana_go_s', { a: SIGN_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('ana_no' + kit), go: () => o.run({ t: 'anagram', miss: null }) }] };
  if (!go || !on()) return; let miss = 0, tips = 3, turn = 0;
  for (let r = 0; r < words.length; r++) {
    const { word, at } = words[r], tiles = signDeal(word, x.seed + r * 7, r === 2), put: number[] = [], owner = x.kit ? -1 : s.owner[s.cities![at].cell], clue = x.kit ? t('ana_c' + at) : owner === s.player ? t(r ? 'ana_near1' : 'ana_near') : t('ana_far', { c: o.name(owner) });
    let bad: number | undefined, wrong = 0, tip: number | undefined, line = clue, sound: Beat['sound'] = 'notify', part = `${chap} · ${t('ana_round' + kit, { n: r + 1, m: words.length })}`;
    const shot = (what: AnagramShot['what'] = 'play'): Shot => ({ k: 'anagram', kit: x.kit, what, tiles, size: word.length, put: [...put], bad, tip }), meter = (): Beat['meter'] => ({ label: t('ana_meter'), v: Math.max(0, 100 - miss * 12), text: t(miss === 1 ? 'ana_miss1' : 'ana_miss', { n: miss }) });
    while (put.length < word.length) {
      if (!on()) return; let hit = -1, ask = false; const next = tiles.findIndex((_, i) => signFits(word, tiles, put, i));
      yield { shot: shot(), chap: part, grip: true, hold: true, text: line, sound, meter: meter(), hint: turn < 1 ? { face: castHtml('mara'), text: t(r === 2 ? 'ana_tip2' : 'ana_tip' + kit) } : undefined, picks: [
        ...tiles.map((c, i): Pick => ({ icon: '', bare: true, off: put.includes(i), key: put.includes(i) || tiles.indexOf(c) !== i && !put.includes(tiles.indexOf(c)) ? undefined : c.toLowerCase(), spot: signSpot(i, tiles.length), label: t('ana_tile', { a: c }), go: () => { hit = i; } })),
        ...(tips ? [{ icon: 'Search', cls: 'quiet', label: t('ana_help'), sub: t('ana_help_s', { n: tips }), go: () => { ask = true; } }] : [])] };
      if (!on()) return; bad = tip = undefined; turn++;
      if (ask) { tips--; tip = next; line = t('ana_look', { a: tiles[next] }) + ' ' + clue; sound = 'select'; continue; }
      if (hit < 0) return;
      if (signFits(word, tiles, put, hit)) { put.push(hit); wrong = 0; line = clue; sound = (['note0', 'note1', 'note2', 'note3'] as const)[put.length % 4]; } else if (miss++, ++wrong > 2) { put.push(next); wrong = 0; line = t('ana_gift' + kit, { a: tiles[next] }) + ' ' + clue; sound = 'select'; } // nach drei Fehlgriffen an derselben Lücke hilft jemand
      else { bad = hit; line = t(oneOf('ana_bad', 5, miss) + kit) + ' ' + clue; sound = 'click'; }
    }
    if (!on()) return; const say = x.kit ? t('ana_yes' + r + kit) : t('ana_yes' + r, { c: s.cities![at][lang()] }); turn = 0;
    yield { shot: shot('word'), chap: part, grip: true, hold: true, text: say, sound: r === words.length - 1 ? 'triumph' : 'cheer', meter: meter(), ms: 3000 };
  }
  if (!on()) return; o.run({ t: 'anagram', miss }); const n = x.done; if (!n) return;
  yield { shot: { k: 'anagram', kit: x.kit, what: 'end', n, words: words.map((w) => w.word) }, chap: place, title: t('ana_e' + n + kit), text: t(`ana_e${n}_s${kit}`, { a: SIGN_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Die Obstwand ----------
export const orchardFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.orchard; if (!x || !fruitOn(s)) return;
  const kit = x.kit ? '_1' : '', place = t('obw_place' + kit, { date: o.date() }), chap = t('obw_t' + kit), on = () => s.orchard === x && fruitOn(s); let go = false;
  yield { shot: { k: 'orchard', kit: x.kit, what: 'scene' }, chap: place, title: chap, text: t('obw_in' + kit), sound: fresh ? 'notify' : undefined, picks: [{ icon: 'Play', label: t('obw_go' + kit), sub: t('obw_go_s' + kit, { a: FRUIT_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('obw_no' + kit), go: () => o.run({ t: 'orchard', left: null }) }] };
  if (!go || !on()) return;
  let wall: FruitWall = fruitStart(x.seed), was: FruitWall | undefined, back: FruitWall | undefined, undo = true, tips = 2, tip: number[] | undefined, line = 'obw_rule' + kit, sound: Beat['sound'] = 'notify', taps = 0;
  const shot = (what: OrchardShot['what'] = 'play'): Shot => ({ k: 'orchard', kit: x.kit, what, wall, was, tip }), meter = (): Beat['meter'] => ({ label: t('obw_meter' + kit), v: 100 - (100 * fruitLeft(wall)) / FRUIT_ALL, text: t('obw_left', { n: fruitLeft(wall) }) });
  while (fruitMoves(wall).length || (undo && back && fruitLeft(wall) > FRUIT_FINE)) {
    if (!on()) return; let at = -1, act = '';
    const cells = wall.map((_, i) => i).filter((i) => fruitGroup(wall, i).length > 1), stuck = !cells.length;
    yield { shot: shot(), chap, grip: true, hold: true, text: t(stuck ? 'obw_stuck' + kit : line), sound, meter: meter(), hint: taps < 1 ? { face: castHtml('mara'), text: t('obw_tip' + kit) } : undefined, picks: [
      ...cells.map((i): Pick => ({ icon: '', bare: true, spot: orchardSpot(i, x.kit), label: t('obw_cell' + kit, { a: t('obw_k' + wall[i]!.kind + kit), n: fruitGroup(wall, i).length }), go: () => { at = i; } })),
      ...(undo && back ? [{ icon: 'ArrowLeft', label: t('obw_undo'), sub: t('obw_undo_s'), cls: stuck ? '' : 'quiet', go: () => { act = 'undo'; } }] : []), ...(tips && !stuck ? [{ icon: 'Search', cls: 'quiet', label: t('obw_help'), sub: t('obw_help_s', { n: tips }), go: () => { act = 'tip'; } }] : []), ...(stuck ? [{ icon: 'Check', cls: 'quiet', label: t('obw_stop'), go: () => { act = 'stop'; } }] : [])] };
    if (!on()) return; sound = 'select'; tip = undefined; if (act === 'stop') break;
    if (act === 'undo') { was = undefined; wall = back!; undo = false; back = undefined; line = 'obw_back' + kit; continue; }
    if (act === 'tip') { was = undefined; tips--; tip = fruitGroup(wall, fruitTip(wall)); line = 'obw_look'; continue; }
    if (at < 0) return; const n = fruitGroup(wall, at).length; taps++; back = was = wall; wall = fruitTake(wall, at); line = (n > 5 ? oneOf('obw_big', 4, taps) : oneOf('obw_ok', 7, taps)) + kit; sound = n > 5 ? 'cheer' : 'click';
  }
  const left = fruitLeft(wall), n0 = fruitScore(left); yield { shot: shot('done'), chap, grip: true, hold: true, text: t((left ? (n0 > 1 ? 'obw_few' : 'obw_many') : 'obw_none') + kit, { n: left }), sound: n0 > 1 ? 'cheer' : 'note0', meter: meter(), ms: 3400 };
  if (!on()) return; o.run({ t: 'orchard', left }); const n = x.done; if (!n) return;
  yield { shot: { k: 'orchard', kit: x.kit, what: 'end', n }, chap: place, title: t('obw_e' + n + kit), text: t(`obw_e${n}_s${kit}`, { a: FRUIT_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Der Zaunkönig ----------
export const paddockFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.paddock; if (!x || !fenceOn(s)) return;
  const kit = x.kit ? '_1' : '', place = t('zko_place' + kit, { date: o.date() }), chap = t('zko_t' + kit), on = () => s.paddock === x && fenceOn(s); let go = false;
  yield { shot: { k: 'paddock', kit: x.kit, what: 'scene' }, chap: place, title: chap, text: t('zko_in' + kit), sound: fresh ? 'notify' : undefined, picks: [{ icon: 'Play', label: t('zko_go' + kit), sub: t('zko_go_s' + kit, { a: FENCE_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('zko_no' + kit), go: () => o.run({ t: 'paddock', mine: null }) }] };
  if (!go || !on()) return;
  const set = new Set(fenceStart(x.seed)), own: number[] = Array(FENCE_ALL).fill(0), count = (w: number): number => own.filter((q) => q === w).length; let last: number | undefined, by = 0, line = 'zko_rule' + kit, sound: Beat['sound'] = 'notify', taps = 0, wins = 0, lost = 0;
  const shot = (more: Partial<PaddockShot> = {}): Shot => ({ k: 'paddock', kit: x.kit, what: 'play', set: [...set], own: [...own], last, by, ...more }), meter = (delta?: number): Beat['meter'] => ({ label: t('zko_meter' + kit), v: (100 * count(1)) / FENCE_ALL, text: t('zko_of' + kit, { n: count(1), m: count(2) }), delta });
  const put = (e: number, who: 1 | 2): number => { const w = fenceWins(set, e); set.add(e); last = e; by = who; for (const b of w) own[b] = who; return w.length; };
  for (let turn = 1; fenceOpen(set).length; ) {
    if (!on()) return;
    if (turn === 1) {
      let at = -1; yield { shot: shot(), chap, grip: true, hold: true, text: t(line), sound, meter: meter(), hint: taps < 2 ? { face: castHtml('mara'), text: t('zko_tip' + kit) } : undefined, picks: fenceOpen(set).map((e): Pick => ({ icon: '', bare: true, spot: paddockSpot(e), label: t('zko_edge' + (fenceAt(e).down ? '_v' : ''), { a: fenceAt(e).y + 1, b: fenceAt(e).x + 1 }), go: () => { at = e; } })) };
      if (at < 0 || !on()) return; taps++; if (put(at, 1)) { line = oneOf('zko_mine', 5, wins++) + kit; sound = 'cheer'; } else { turn = 2; sound = 'select'; line = oneOf('zko_wait', 3, taps) + kit; }
    } else {
      yield { shot: shot(), chap, grip: true, hold: true, text: t(line), sound, meter: meter(), ms: 850 }; if (!on()) return;
      const e = fenceMove(set, x.seed); if (put(e, 2)) { line = oneOf('zko_foe', 5, lost++) + kit; sound = 'deny'; } else { turn = 1; sound = 'click'; line = oneOf('zko_on', 6, taps) + kit; }
    }
  }
  const mine = count(1); yield { shot: shot({ what: 'done' }), chap, grip: true, hold: true, text: t((mine > FENCE_ALL / 2 ? 'zko_won' : 'zko_lost') + kit, { n: mine, m: FENCE_ALL - mine }), sound: mine > FENCE_ALL / 2 ? 'cheer' : 'note0', meter: meter(), ms: 3400 };
  if (!on()) return; o.run({ t: 'paddock', mine }); const n = x.done; if (!n) return;
  yield { shot: { k: 'paddock', kit: x.kit, what: 'end', n }, chap: place, title: t('zko_e' + n + kit), text: t(`zko_e${n}_s${kit}`, { a: FENCE_STAB[n], n: mine }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Stau an der Grenze ----------
export const gridlockFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.gridlock; if (!x || !gridOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('gdl_place' + kit, { date: o.date() }), chap = t('gdl_t' + kit), on = () => s.gridlock === x && gridOpen(s); let go = false, over = 0, jam = 0;
  yield { shot: { k: 'gridlock', kit: x.kit, what: 'scene' }, chap: place, title: chap, text: t('gdl_in' + kit), sound: fresh ? 'notify' : undefined, picks: [{ icon: 'Play', label: t('gdl_go' + kit), sub: t('gdl_go_s' + kit, { a: GRID_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('gdl_no' + kit), go: () => o.run({ t: 'gridlock', over: null }) }] };
  if (!go || !on()) return;
  for (let r = 0; r < GRID_ROUNDS; r++) {
    const board = gridBoard(x.seed, r), { cars, start, best } = gridLevel(board), at = [...start], max = gridMax(best); let n = 0, taps = 0, hand = -1, moved: readonly [number, number] | undefined, sound: Beat['sound'] = r ? undefined : 'notify';
    while (!gridFree(at) && n < max && taps < 2 * max) { // ein Tipp wählt das Fahrzeug, der zweite das Feld; gibt es nur ein Ziel, fährt es gleich los
      if (!on()) return; const tip = gridTip(board, at), lost = n >= best + 4 && n % 3 === 0 && hand < 0, left = gridBlock(cars, at), can = cars.map((_, i) => gridGo(cars, at, i)); let car = -1, to = -1;
      const goals = hand < 0 ? [] : can[hand].map((q): Pick => ({ icon: '', bare: true, spot: gridCell(gridNose(cars[hand], at[hand], q)), label: t('gdl_to'), go: () => { to = q; } })), rides = cars.flatMap((q, i): Pick[] => (can[i].length || i === hand ? [{ icon: '', bare: true, spot: gridCarSpot(q, at[i]), label: t((i === hand ? 'gdl_put' : 'gdl_car') + kit, { n: i + 1 }), go: () => { car = i; } }] : []));
      if (tip) { if (hand < 0) { const i = cars.slice(0, tip[0]).filter((_, q) => can[q].length).length; rides.unshift(...rides.splice(i, 1)); } else if (hand === tip[0]) goals.unshift(...goals.splice(can[hand].indexOf(tip[1]), 1)); }
      const line = !n && hand < 0 ? 'gdl_rule' + r + kit : hand >= 0 ? oneOf('gdl_hand', 3, n) + kit : !left ? 'gdl_clear' + kit : left > 1 && n % 2 ? 'gdl_left' + kit : oneOf('gdl_on', 6, n) + kit;
      yield { shot: { k: 'gridlock', kit: x.kit, what: 'play', board, at: [...at], hand, goals: hand < 0 ? undefined : can[hand], moved, tip: lost && tip ? tip[0] : undefined }, chap: `${chap} · ${t('gdl_n' + kit, { n: r + 1, m: GRID_ROUNDS })}`, grip: true, hold: true, text: t(line, { n: left }), hint: !r && !n && hand < 0 ? { face: castHtml('otto'), text: t('gdl_tip' + kit) } : lost ? { face: castHtml('otto'), text: t('gdl_help' + kit) } : undefined, sound, meter: { label: t('gdl_meter'), v: Math.max(0, 100 - (100 * n) / max), text: t('gdl_of', { n, m: best }) }, picks: [...goals, ...rides] };
      taps++; moved = undefined; sound = 'select'; if (!on() || (car < 0 && to < 0)) return;
      if (to < 0) { if (car === hand) { hand = -1; continue; } if (can[car].length > 1) { hand = car; continue; } to = can[car][0]; } else car = hand;
      moved = [car, at[car]]; at[car] = to; n++; hand = -1; sound = 'move';
    }
    if (!on()) return; const free = gridFree(at); over += Math.max(0, n - best); if (!free) jam++;
    yield { shot: { k: 'gridlock', kit: x.kit, what: 'out', board, at: [...at], moved, jam: !free }, chap, grip: true, hold: true, text: t((free ? `gdl_out${r}` : 'gdl_jam') + kit), sound: free ? 'cheer' : 'alarm', ms: 3800 };
  }
  if (!on()) return; o.run({ t: 'gridlock', over, jam }); const n = x.done; if (!n) return;
  yield { shot: { k: 'gridlock', kit: x.kit, what: 'end', n }, chap: place, title: t('gdl_e' + n + kit), text: t(`gdl_e${n}_s${kit}`, { a: GRID_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Das alte Mosaik ----------
export const mosaicFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.mosaic; if (!x || !mosaicOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('mos_place' + kit, { date: o.date() }), chap = t('mos_t' + kit), on = () => s.mosaic === x && mosaicOpen(s), pics = mosaicPics(x.seed); let go = false, oops = 0;
  yield { shot: { k: 'mosaic', kit: x.kit, what: 'scene', pic: pics[1] }, chap: place, title: chap, text: t('mos_in' + kit), sound: fresh ? 'notify' : undefined, picks: [{ icon: 'Play', label: t('mos_go' + kit), sub: t('mos_go_s', { a: MOSAIC_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('mos_no' + kit), go: () => o.run({ t: 'mosaic', oops: null }) }] };
  if (!go || !on()) return;
  for (let i = 0; i < pics.length; i++) {
    const pic = pics[i], cells = mosaicCells(pic), all = cells.filter(Boolean).length, set: number[] = [], miss: number[] = []; let last: number | undefined, line = t(i ? 'mos_next' + kit : 'mos_rule' + kit), sound: Beat['sound'] = i ? undefined : 'notify';
    while (set.length < all) {
      if (!on()) return; let at = -1; const free = cells.map((_, q) => q).filter((q) => !set.includes(q) && !miss.includes(q));
      yield { shot: { k: 'mosaic', kit: x.kit, what: 'play', pic, set: [...set], miss: [...miss], last }, chap: `${chap} · ${t('mos_n', { n: i + 1, m: MOSAIC_PICS })}`, grip: true, hold: true, text: line, hint: !i && set.length + miss.length < 3 ? { face: castHtml('mara'), text: t('mos_tip' + kit) } : undefined, sound, meter: { label: t('mos_meter' + kit), v: (100 * set.length) / all, text: t('mos_of' + kit, { n: set.length, m: all, x: oops }), delta: sound === 'deny' ? -1 : undefined }, picks: free.map((q): Pick => ({ icon: '', bare: true, spot: mosaicSpot(q), label: t('mos_cell', { a: Math.floor(q / MOSAIC_N) + 1, b: (q % MOSAIC_N) + 1 }), go: () => { at = q; } })) };
      if (at < 0 || !on()) return; last = at; if (cells[at]) { set.push(at); sound = 'select'; line = t(oneOf('mos_on', 6, set.length - 1) + kit); } else { miss.push(at); oops++; sound = 'deny'; line = t(`mos_oops${oops % 5}` + kit); }
    }
    yield { shot: { k: 'mosaic', kit: x.kit, what: 'done', pic, set, miss }, chap, grip: true, hold: true, text: t('mos_is_' + pic), sound: 'cheer', ms: 3400 };
  }
  if (!on()) return; o.run({ t: 'mosaic', oops }); const n = x.done; if (!n) return;
  yield { shot: { k: 'mosaic', kit: x.kit, what: 'end', pic: pics[0], other: pics[1], n }, chap: place, title: t('mos_e' + n + kit), text: t(`mos_e${n}_s${kit}`, { a: MOSAIC_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Tischtennis-Diplomatie ----------
export const pongFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.pong; if (!x || !pongOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('png_place' + kit, { date: o.date() }), chap = t('png_t' + kit), on = () => s.pong === x && pongOpen(s), clock = { v: 0 }, keys = ['ArrowLeft', 'ArrowUp', 'ArrowRight'] as const; let go = false, slow = false, a = 0, b = 0;
  yield { shot: { k: 'pong', kit: x.kit, what: 'scene' }, chap: place, title: chap, text: t('png_in' + kit), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Play', label: t('png_go'), sub: t('png_go_s', { a: PONG_STAB[3] }), go: () => { go = true; } }, { icon: 'Hourglass', label: t('png_slow'), sub: t('png_slow_s', { a: PONG_STAB[2] }), go: () => { go = slow = true; } }, { icon: 'X', cls: 'quiet', label: t('png_no' + kit), go: () => o.run({ t: 'pong', a: null, b: 0 }) }] };
  if (!go || !on()) return;
  yield { shot: { k: 'pong', kit: x.kit, what: 'play', wait: true }, chap, grip: true, hold: true, text: t('png_set' + kit), hint: { face: castHtml('otto'), text: t('png_tip') }, sound: 'notify', ms: 4600 };
  for (let rally = 0; a < PONG_WIN && b < PONG_WIN; rally++) {
    let mine = -1, smash = false, won: 'me' | 'foe' | '' = '', line = t(`png_serve${rally % 3}` + kit);
    for (let hit = 0; !won; hit++) {
      const ball = pongBall(x.seed, rally, hit, slow), shot: Shot = { k: 'pong', kit: x.kit, what: 'play', ball, mine, smash, a, b }; let at = -1; clock.v = 0;
      yield { shot, chap, grip: true, hold: true, text: line, sound: !hit ? 'select' : smash ? 'battle' : 'click', ms: 1000 * PONG_PRE }; if (!on()) return;
      yield { shot: { ...shot, from: PONG_PRE, clock }, chap, grip: true, hold: true, text: line, sound: 'click', ms: 1000 * (ball.fly + PONG_LATE), picks: [0, 1, 2].map((i): Pick => ({ icon: '', bare: true, key: keys[i], spot: pongSpot(i), label: t('png_z' + i), go: () => { at = i; } })) }; if (!on()) return;
      const did = at < 0 ? 0 : pongHit(ball, at, clock.v); let say = '';
      if (!did) { won = 'foe'; b++; say = at < 0 || at === ball.zone ? 'png_late' : 'png_wide'; } else { mine = at; smash = did === 2; line = t(smash ? 'png_smash' : 'png_back'); if (!pongReach(x.seed, rally, hit, smash)) { won = 'me'; a++; say = smash ? 'png_ace' : 'png_past'; } }
      if (won) yield { shot: { k: 'pong', kit: x.kit, what: 'point', ball, mine, smash, at: Math.max(0, at), won, a, b }, chap, grip: true, hold: true, text: t(say + kit), sound: won === 'me' ? 'cheer' : 'deny', ms: 3200 };
    }
  }
  if (!on()) return; o.run({ t: 'pong', a, b, slow: slow || undefined }); const n = x.done; if (!n) return;
  yield { shot: { k: 'pong', kit: x.kit, what: 'end', n: a > b ? 3 : n }, chap: place, title: t('png_e' + (a > b ? 3 : n) + kit, { a, b }), text: t(`png_e${a > b ? 3 : n}_s${kit}`, { a: PONG_STAB[n] }), sound: a > b ? 'triumph' : 'cheer' };
})(), true);

// ---------- Heckenlabyrinth ----------
export const mazeFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.maze; if (!x || !mazeOpen(s)) return;
  const kit = x.kit ? '_1' : '', place = t('mze_place' + kit, { date: o.date() }), chap = t('mze_t' + kit), on = () => s.maze === x && mazeOpen(s), f = mazeField(x.seed), shot = (what: MazeShot['what'], more: Partial<MazeShot> = {}): Shot => ({ k: 'maze', kit: x.kit, what, seed: x.seed, ...more }); let go = false;
  yield { shot: shot('scene'), chap: place, title: chap, text: t('mze_in' + kit), sound: fresh ? 'notify' : undefined, picks: [{ icon: 'Play', label: t('mze_go' + kit), sub: t('mze_go_s' + kit, { a: MAZE_STAB[3], n: MAZE_GUESTS }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('mze_no' + kit), go: () => o.run({ t: 'maze', home: null }) }] };
  if (!go || !on()) return;
  yield { shot: shot('above'), chap, grip: true, text: t('mze_see' + kit), hint: { face: castHtml('mara'), text: t('mze_tip' + kit) }, sound: 'notify', picks: [{ icon: 'Play', key: 'Enter', label: t('mze_run' + kit), go: () => undefined }] };
  const seen = new Set<number>(), look = (at: number): void => { for (let q = 0; q < f.open.length; q++) if (Math.hypot((q % MAZE_W) - (at % MAZE_W), Math.floor(q / MAZE_W) - Math.floor(at / MAZE_W)) < MAZE_LIGHT) seen.add(q); };
  const names = ['up', 'right', 'down', 'left'] as const, keys = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'] as const, trail = [f.home], got: number[] = [], home: number[] = []; let step = 0, dead = 0, left = f.time, line = t('mze_first' + kit), sound: Beat['sound']; look(f.home);
  while (left > 0 && home.length < MAZE_GUESTS) {
    if (!on()) return; const at = trail[trail.length - 1], [hx, hy] = mazeSpot(at), meter = { label: t('mze_time' + kit), v: (100 * left) / f.time, text: t('mze_n', { n: home.length + got.length, m: MAZE_GUESTS }) }; let way = -1;
    const area = (w: number): [number, number, number, number] => (w === 0 ? [hx - 34, 50, 68, hy - 58] : w === 2 ? [hx - 34, hy + 8, 68, 384 - hy] : w === 3 ? [205, 50, hx - 34 - 205, 342] : [hx + 34, 50, 795 - hx - 34, 342]);
    yield { shot: shot('field', { trail: [...trail], got: [...got], home: [...home], seen, ways: mazeWays(f, at) }), chap, grip: true, hold: true, text: line, sound, meter, picks: mazeWays(f, at).map((w) => ({ icon: keys[w], key: keys[w], label: t('cga_' + names[w]), spot: area(w), go: () => { way = w; } })) };
    if (way < 0 || !on()) return; const stops = f.guests.filter((_, g) => !got.includes(g) && !home.includes(g)), path = mazeRun(f, at, way, stops).slice(0, left); if (!path.length) continue;
    left -= path.length; yield { shot: shot('field', { trail: [...trail], path, got: [...got], home: [...home], seen: new Set(seen) }), chap, grip: true, hold: true, text: line, meter: { ...meter, v: (100 * left) / f.time }, sound: 'move', ms: 1000 * MAZE_PACE * path.length + 40 };
    for (const q of path) look(q); trail.push(...path); const to = path[path.length - 1], g = f.guests.indexOf(to); sound = undefined; line = t(oneOf('mze_on', 7, step++) + kit);
    if (g >= 0 && stops.includes(to)) { got.push(g); sound = 'cheer'; line = t(`mze_got${got.length + home.length}` + kit); } else if (to === f.home && got.length) { home.push(...got.splice(0)); sound = 'note3'; line = t('mze_back' + kit); } else if (mazeWays(f, to).length === 1) { sound = 'deny'; line = t(oneOf('mze_dead', 3, dead++) + kit); } else if (left < f.time * 0.25) line = t(oneOf('mze_late', 3, step) + kit);
  }
  if (!on()) return; o.run({ t: 'maze', home: home.length }); const n = x.done; if (!n) return;
  yield { shot: shot('end', { n, home }), chap: place, title: t('mze_e' + n + kit), text: t(`mze_e${n}_s${kit}`, { a: MAZE_STAB[n], n: home.length }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Stellwerk ----------
export const junctionFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.junction; if (!x || !junctionOpen(s)) return;
  const kit = x.kit ? '_1' : '', chap = t('wx_place' + kit, { date: o.date() }), on = () => s.junction === x && junctionOpen(s), shot = (what: JunctionShot['what'], more: Partial<JunctionShot> = {}): Shot => ({ k: 'junction', kit: x.kit, what, ...more });
  if (!x.round && !x.miss) {
    let go = false;
    yield { shot: shot('tower'), chap, text: t('wx_in' + kit, { c: o.name(x.foe) }), sound: fresh ? 'recruit' : undefined, picks: [{ icon: kit ? 'Heart' : 'TrainFront', label: t('wx_go' + kit), sub: t('wx_go_s' + kit, { a: JUNCTION_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('wx_no' + kit), go: () => o.run({ t: 'junction', at: 'no' }) }] };
    if (!go) return;
  }
  let last: number | undefined, again = false, set = 0, tip = !x.round && !x.miss;
  while (on()) {
    const round = x.round, rows = JUNCTION_PLAN[round][0], sw = [...x.sw], to = [...x.to], part = `${chap}, ${t('wx_part', { n: round + 1, m: JUNCTION_ROUNDS })}`; let at: number | 'go' | undefined;
    yield { shot: shot('plan', { rows, sw, to, last }), chap: part, text: t((again ? 'wx_again' : last === undefined ? 'wx_ask' + round : oneOf('wx_next', 5, set++)) + kit, { n: JUNCTION_MISS - x.miss }), sound: last === undefined ? undefined : 'click', hint: tip ? { face: castHtml('otto'), text: t('wx_tip' + kit) } : undefined, picks: [{ icon: 'Play', cls: 'say', label: t('wx_start' + kit), sub: t('wx_start_s' + kit), go: () => { at = 'go'; } }, ...sw.map((v, i): Pick => ({ icon: 'RefreshCw', bare: true, spot: junctionSpot(rows, i), label: t((v ? 'wx_right' : 'wx_left') + kit, { n: i + 1 }), go: () => { at = i; } }))] };
    if (at === undefined || !on()) return; tip = again = false; o.run({ t: 'junction', at }); if (at !== 'go') { last = at; continue; }
    last = undefined; const hit = junctionHits(rows, sw, to), all = hit === to.length; again = !all;
    yield { shot: shot('run', { rows, sw, to }), chap: part, text: t('wx_run' + kit), sound: 'move', ms: junctionMs(rows, to.length) };
    yield { shot: shot('run', { rows, sw, to, n: 1 }), chap: part, text: t((all ? 'wx_ok' + round : hit ? 'wx_some' : 'wx_none') + kit, { n: hit, m: to.length }), sound: all ? 'cheer' : 'note0', ms: 3600 };
  }
  if (s.junction === x) return; const n = junctionScore(x.round >= JUNCTION_ROUNDS, x.miss);
  yield { shot: shot('end', { n: Math.max(1, n) }), chap, title: t('wx_sum' + n + kit), text: t('wx_r' + n + kit, { a: JUNCTION_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Jahrmarkt ----------
export const fairFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.fair; if (!x || !fairOpen(s)) return;
  const chap = t('jm_place', { date: o.date() }), on = () => s.fair === x && fairOpen(s), shot = (what: FairShot['what'], more: Partial<FairShot> = {}): Shot => ({ k: 'fair', what, ...more });
  if (!x.got.length) {
    let go = false;
    yield { shot: shot('gate'), chap, text: t('jm_in'), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Check', label: t('jm_go'), sub: t('jm_go_s', { a: FAIR_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('jm_no'), go: () => o.run({ t: 'fair', off: null }) }] };
    if (!go) return;
  }
  while (on()) {
    const at = x.got.length, booth = fairBooths(x.seed)[at], clock = { v: 0 }, part = `${chap}, ${t('jm_part', { n: at + 1, m: FAIR_ROUNDS })}`; let off: number | null = null;
    yield { shot: shot('play', { booth, clock }), chap: part, tap: true, text: t('jm_ask' + booth), hint: at ? undefined : { face: castHtml('otto'), text: t('jm_tip') }, picks: [{ icon: 'Hand', cls: 'say', label: t('jm_now' + booth), sub: t('cdn_now_s'), go: () => { off = clock.v; o.run({ t: 'fair', off }); } }] };
    if (off === null) return; const hit = x.got[at];
    yield { shot: shot('hit', { booth, off, hit }), chap: part, text: t(`jm_h${booth}${hit}`), sound: hit === 3 ? (booth ? 'triumph' : 'ring') : hit ? 'cheer' : 'note0', ms: 4200 };
  }
  if (s.fair === x || x.got.length < FAIR_ROUNDS) return; const n = fairScore(fairSum(x.got));
  yield { shot: shot('end', { n }), chap, title: t('jm_sum', { n: fairSum(x.got), m: FAIR_ROUNDS * 3 }), text: t('jm_r' + n, { a: FAIR_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Kristallhöhle ----------
export const caveFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.cave; if (!x || !caveOpen(s)) return;
  const kit = x.kit ? '_1' : '', chap = t('hv_place' + kit, { date: o.date() }), on = () => s.cave === x && caveOpen(s), shot = (what: CaveShot['what'], more: Partial<CaveShot> = {}): Shot => ({ k: 'cave', kit: x.kit, what, ...more });
  if (!x.round && x.deep < 2) {
    let go = false;
    yield { shot: shot('mouth'), chap, text: t('hv_in' + kit), sound: fresh ? 'notify' : undefined, picks: [{ icon: 'Check', label: t('hv_go' + kit), sub: t('hv_go_s' + kit, { a: CAVE_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('hv_no' + kit), go: () => o.run({ t: 'cave', act: -1 }) }] };
    if (!go) return;
  }
  while (on()) {
    const round = x.round, way = caveWay(x.seed, round), deep = x.deep, q = caveState(way, deep), now = way[deep - 1], safe = caveSum(x.got), part = `${chap}, ${t('hv_part' + kit, { n: round + 1, m: CAVE_ROUNDS, k: safe, z: CAVE_TOP })}`; let act = -1;
    yield { shot: shot('room', { way: way.slice(0, deep), round }), chap: part, text: t((now > 1 ? 'hv_gems' : now === 1 ? 'hv_gem' : 'hv_warn' + -now) + kit, { n: now }) + ' ' + t((q.risk ? (q.risk === 1 ? 'hv_risk1' : 'hv_risk') : 'hv_calm') + kit, { n: q.left, k: q.risk }), sound: now > 0 ? 'note3' : now === -1 ? 'curtain' : now === -2 || x.kit ? 'note0' : 'war', hint: !round && deep < 2 ? { face: castHtml('emil'), text: t('hv_tip' + kit) } : undefined, picks: [{ icon: 'Flame', label: t('hv_deep' + kit), sub: t((q.risk ? 'hv_deep_r' : 'hv_deep_s') + kit, { n: q.left, k: q.risk }), go: () => { act = 1; } }, { icon: 'ArrowLeft', label: t('hv_back' + (kit && '_k')), sub: t((q.pot === 1 ? 'hv_back_1' : q.pot ? 'hv_back_s' : 'hv_back_0') + (kit && '_k'), { n: q.pot }), go: () => { act = 0; } }] };
    if (act < 0 || !on()) return; o.run({ t: 'cave', act });
    const z = caveState(way, deep + act); if (z.bust) yield { shot: shot('room', { way: way.slice(0, deep + 1), round, bust: true }), chap: part, text: t('hv_bust' + -way[deep] + kit) + ' ' + t((q.pot ? 'hv_lost' : 'hv_none') + kit), sound: x.kit ? 'boo' : 'alarm', ms: 5200 };
    else if (!act || z.pot === CAVE_ALL) yield { shot: shot('mouth', { out: true, pot: z.pot }), chap: part, text: t((z.pot === CAVE_ALL ? 'hv_all' : z.pot === 1 ? 'hv_safe1' : z.pot ? 'hv_safe' : 'hv_empty') + kit, { n: z.pot }), sound: z.pot ? 'cheer' : undefined, ms: 4200 };
  }
  if (s.cave === x || x.round < CAVE_ROUNDS) return; const sum = caveSum(x.got), n = caveScore(sum);
  yield { shot: shot('end', { n, pot: sum }), chap: t('hv_show' + kit, { date: o.date() }), title: t('hv_sum' + kit, { n: sum }), text: t('hv_r' + n + kit, { a: CAVE_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Frachtflug ----------
export const cargoFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.cargo; if (!x || !cargoOpen(s)) return;
  const kit = x.kit ? '_1' : '', c = o.name(x.foe), chap = t('hx_place' + kit, { date: o.date() }), on = () => s.cargo === x && cargoOpen(s), shot = (what: CargoShot['what'], more: Partial<CargoShot> = {}): Shot => ({ k: 'cargo', kit: x.kit, what, own: land(s, s.player), ...more });
  if (!x.n) {
    let go = false;
    yield { shot: shot('camp'), chap, text: t('hx_in' + kit, { c }), sound: fresh ? 'recruit' : undefined, picks: [{ icon: kit ? 'Ship' : 'Truck', label: t('hx_go' + kit), sub: t('hx_go_s' + kit, { a: CARGO_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('hx_no' + kit), go: () => o.run({ t: 'cargo', a: -1 }) }] };
    if (!go) return;
  }
  let swap: [number, number] | undefined;
  while (on()) {
    const round = x.round, l = [...x.l], v = cargoTilt(l), part = `${chap}, ${t('hx_part' + kit, { n: round + 1, m: CARGO_ROUNDS, k: x.n, b: CARGO_BEST * CARGO_ROUNDS })}`; let a = -1, b = -1;
    yield { shot: shot('hold', { l, swap }), chap: part, text: t((v > 0 ? 'hx_ask1' : 'hx_ask0') + kit, { n: Math.abs(v) }), sound: swap ? 'move' : undefined, hint: x.n ? undefined : { face: castHtml('otto'), text: t('hx_tip' + kit) }, picks: l.map((w, i): Pick => ({ icon: '', bare: true, spot: cargoSpot(l, i), label: t('hx_box' + kit, { n: w }), go: () => { a = i; } })) };
    if (a < 0 || !on()) return;
    yield { shot: shot('hold', { l, pick: a }), chap: part, text: t(oneOf('hx_to', 3, x.n) + kit, { n: l[a] }), sound: 'select', picks: l.map((w, i): Pick => ({ icon: '', bare: true, spot: cargoSpot(l, i), label: t((i === a ? 'hx_put' : 'hx_box') + kit, { n: w }), go: () => { b = i; } })) };
    if (b < 0 || !on()) return; swap = undefined; if (a === b) continue;
    o.run({ t: 'cargo', a, b }); swap = [a, b]; const now = cargoSwap(l, a, b);
    if (!cargoTilt(now)) { yield { shot: shot('hold', { l: now, swap, off: true }), chap: part, text: t('hx_ok' + round + kit), sound: kit ? 'cheer' : 'jet', ms: 4600 }; swap = undefined; }
  }
  const n = cargoScore(x.round >= CARGO_ROUNDS, x.n); if (s.cargo === x) return;
  yield { shot: shot('end', { n: Math.max(1, n) }), chap, title: t((n ? 'hx_sum' : 'hx_sum0') + kit, { n: x.n }), text: t('hx_r' + n + kit, { a: CARGO_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

/** Rat für alle, die länger brauchen als nötig: der nächste Zug auf dem kürzesten Weg. who: wer ihn gibt, what: der Name des Zuges, leer: kein Rat */
const advice = (who: 'emil' | 'otto' | 'mara', what: string): Beat['hint'] => (what ? { face: castHtml(who), text: t('tp_rat', { x: what }) } : undefined);

// ---------- Limonadenstand ----------
export const sodaFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.soda; if (!x || !sodaOpen(s)) return;
  const chap = t('ls_place', { date: o.date() }), on = () => s.soda === x && sodaOpen(s), best = sodaStart(x.seed).best, shot = (what: SodaShot['what'], more: Partial<SodaShot> = {}): Shot => ({ k: 'soda', what, seed: x.seed, log: [...x.log], ...more }), all = Array.from({ length: SODA_GLASS }, (_, i) => i);
  if (!x.log.length && !x.again) {
    let go = false;
    yield { shot: shot('beach'), chap, text: t('ls_in'), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Check', label: t('ls_go'), sub: t('ls_go_s', { a: SODA_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('ls_no'), go: () => o.run({ t: 'soda', a: -1 }) }] };
    if (!go) return;
  }
  let pour = false, text = t('ls_ask'), backs = 0;
  while (on()) {
    const l = sodaNow(x.seed, x.log), can = (i: number) => !(l[i].length === SODA_FILL && l[i].every((q) => q === l[i][0])) && all.some((j) => sodaFlow(l, i, j)), stuck = !all.some(can), part = `${chap}, ${t(x.log.length === 1 ? 'ls_move1' : 'ls_move', { n: x.log.length, b: best })}`, back: Pick[] = x.log.length ? [{ icon: 'RefreshCw', cls: 'quiet', label: t('ls_new'), sub: t('ls_new_s'), go: () => { o.run({ t: 'soda', a: -2 }); pour = false; text = t('ls_again'); } }] : []; let a = -1, b = -1;
    // Wer länger braucht als nötig, bekommt einen Rat: den nächsten Zug, oder dass es von hier aus nicht mehr geht
    const rat = !stuck && x.log.length >= best ? sodaTip(l) : undefined, tip = !x.log.length ? t('ls_tip') : rat ? t('ls_rat', { a: t('ls_n' + (rat[0] + 1)), b: t('ls_n' + (rat[1] + 1)) }) : rat === null ? t('ls_dead') : '';
    yield { shot: shot('bar', { ask: true, pour }), chap: part, text: stuck ? t('ls_stuck') : text, sound: pour ? 'move' : undefined, hint: tip ? { face: castHtml('emil'), text: tip } : undefined, picks: [...all.filter(can).map((i): Pick => ({ icon: '', bare: true, spot: sodaSpot(i), label: t('ls_glass', { n: i + 1 }), go: () => { a = i; } })), ...(stuck ? [{ icon: 'Users', label: t('ls_help'), go: () => o.run({ t: 'soda', a: -3 }) }] : []), ...back] };
    if (!on()) break; if (a < 0) continue;
    yield { shot: shot('bar', { ask: true, pick: a }), chap: part, text: t('ls_to' + (x.log.length ? 1 + (x.log.length % 9) : '')), sound: 'select', picks: [...all.filter((i) => sodaFlow(l, a, i)), a].map((i): Pick => ({ icon: '', bare: true, spot: sodaSpot(i), label: t(i === a ? 'ls_put' : 'ls_glass', { n: i + 1 }), go: () => { b = i; } })) };
    if (b < 0 || !on()) return; pour = false; if (b === a) { text = t(oneOf('ls_back', 3, backs++)); continue; }
    o.run({ t: 'soda', a, b }); pour = true; const g = sodaNow(x.seed, x.log)[b]; text = t(g.length === SODA_FILL && g.every((q) => q === g[0]) ? 'ls_full' + (x.log.length % 4 || '') : 'ls_ok' + (x.log.length % 8));
  }
  if (s.soda === x || !x.log.length) return; const ok = sodaDone(sodaNow(x.seed, x.log)), n = ok ? sodaGrade(x.log.length, best, !!x.again) : 1;
  yield { shot: shot('bar', { pour: true, sure: ok }), chap, text: t(ok ? 'ls_all' : 'ls_kids'), sound: 'cheer', ms: 3800 };
  yield { shot: shot('end', { n }), chap, title: t(ok ? 'ls_sum' : 'ls_t', { n: x.log.length }), text: t('ls_r' + n, { a: SODA_STAB[n] }), hint: { face: '', text: t('ls_best', { b: best }) }, sound: n > 1 ? 'triumph' : 'cheer' };
  yield* albumBeat(o, 'soda');
})(), true);

// ---------- Kürbisfest ----------
export const gourdFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.gourd; if (!x || !gourdOpen(s)) return;
  const chap = t('ku_place', { date: o.date() }), on = () => s.gourd === x && gourdOpen(s), heavy = gourdHeavy(x.seed), shot = (what: GourdShot['what'], more: Partial<GourdShot> = {}): Shot => ({ k: 'gourd', what, seed: x.seed, weighed: x.weighed.map((w) => [...w] as [number, number]), ...more });
  if (!x.weighed.length) {
    let go = false;
    yield { shot: shot('fair'), chap, text: t('ku_in', { n: GOURD_TRIES }), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Scale', label: t('ku_go'), sub: t('ku_go_s', { a: GOURD_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('ku_no'), go: () => o.run({ t: 'gourd', act: 'no' }) }] };
    if (!go) return;
  }
  const spots = (not: number, take: (i: number) => void): Pick[] => Array.from({ length: GOURD_N }, (_, i) => i).filter((i) => i !== not).map((i): Pick => ({ icon: '', bare: true, spot: gourdSpot(i), label: t('ku_nr', { n: i + 1 }), go: () => take(i) }));
  let now = false, text = t('ku_ask');
  while (on() && x.weighed.length < GOURD_TRIES) {
    const left = GOURD_TRIES - x.weighed.length, part = `${chap}, ${t(left === 1 ? 'ku_left1' : 'ku_left', { n: left })}`; let a = -1, b = -1, prize = false;
    yield { shot: shot('scale', { ask: true, now }), chap: part, text, sound: now ? 'move' : undefined, hint: x.weighed.length ? undefined : { face: castHtml('mara'), text: t('ku_tip') }, picks: [...spots(-1, (i) => { a = i; }), ...(x.weighed.length ? [{ icon: 'Trophy', label: t('ku_prize'), sub: t('ku_prize_s'), go: () => { prize = true; } }] : [])] };
    if (prize) break; if (a < 0 || !on()) return;
    yield { shot: shot('scale', { ask: true, pick: a }), chap: part, text: t(oneOf('ku_with', 3, a), { n: a + 1 }), sound: 'select', picks: spots(a, (i) => { b = i; }) };
    if (b < 0 || !on()) return;
    o.run({ t: 'gourd', act: 'weigh', a, b }); now = true; const [w, l] = heavy[a] > heavy[b] ? [a, b] : [b, a]; text = t('ku_res', { a: w + 1, b: l + 1 });
  }
  if (!on()) return; let gold = -1, silver = -1;
  yield { shot: shot('scale', { ask: true, now }), chap, text: `${x.weighed.length >= GOURD_TRIES ? text + ' ' : ''}${t('ku_gold')}`, picks: spots(-1, (i) => { gold = i; }) }; if (gold < 0 || !on()) return;
  yield { shot: shot('scale', { ask: true, gold }), chap, text: t('ku_silver'), sound: 'select', picks: spots(gold, (i) => { silver = i; }) }; if (silver < 0 || !on()) return;
  const n = gourdGrade(x.seed, gold, silver), [g1, g2] = gourdTop(x.seed); o.run({ t: 'gourd', act: 'prize', a: gold, b: silver });
  yield { shot: shot('scale', { show: true, gold, silver }), chap, text: t('ku_show', { a: g1 + 1, b: g2 + 1 }), sound: n > 1 ? 'cheer' : 'note1', ms: 5200 };
  yield { shot: shot('end', { n }), chap, title: t('ku_sum' + n), text: t('ku_r' + n, { a: GOURD_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
  yield* albumBeat(o, 'gourd');
})(), true);

// ---------- Ostereier suchen ----------
export const eggFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.egg; if (!x || !eggOpen(s)) return;
  const chap = t('os_place', { date: o.date() }), on = () => s.egg === x && eggOpen(s), shot = (what: EggShot['what'], more: Partial<EggShot> = {}): Shot => ({ k: 'egg', what, seed: x.seed, tried: [...x.tried], ...more });
  if (!x.tried.length) {
    let go = false;
    yield { shot: shot('gate'), chap, text: t('os_in'), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Search', label: t('os_go'), sub: t('os_go_s', { a: EGG_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('os_no'), go: () => o.run({ t: 'egg', cell: -1 }) }] };
    if (!go) return;
  }
  let text = t('os_ask'), sound: Beat['sound'], dug = false;
  while (on()) {
    let cell = -1; const left = eggLeft(x.seed, x.tried).length;
    yield { shot: shot('hunt', { ask: true, fresh: dug }), chap: `${chap}, ${t('os_part', { n: EGG_N - left, m: EGG_N })}`, text, sound, hint: x.tried.length < 2 ? { face: castHtml('emil'), text: t('os_tip') } : undefined, picks: Array.from({ length: EGG_W * EGG_H }, (_, i) => i).filter((i) => !x.tried.includes(i)).map((i): Pick => ({ icon: '', bare: true, spot: eggSpot(i), label: t('os_cell', { x: (i % EGG_W) + 1, y: Math.floor(i / EGG_W) + 1 }), go: () => { cell = i; } })) };
    if (cell < 0 || !on()) return;
    o.run({ t: 'egg', cell }); dug = true; const rest = eggLeft(x.seed, x.tried).length; if (!rest) break;
    if (rest < left) { text = t(rest === 1 ? 'os_got1' : 'os_got', { n: rest }); sound = 'cheer'; } else { const n = eggNear(x.seed, x.tried, cell); text = t((n > 3 ? 'os_cold' : 'os_h' + n) + (x.tried.length % 4 || ''), { n }); sound = n < 2 ? 'note3' : n < 4 ? 'note2' : 'note0'; }
  }
  if (s.egg === x) return; const miss = eggMiss(x.seed, x.tried), n = eggGrade(miss), all = !eggLeft(x.seed, x.tried).length; if (!all && miss < EGG_MISS) return;
  yield { shot: shot('hunt', { fresh: true }), chap, text: t(all ? 'os_all' : 'os_kids'), sound: 'cheer', ms: 3600 };
  yield { shot: shot('end', { n }), chap, title: t('os_sum'), text: t('os_r' + n, { a: EGG_STAB[n] }), hint: { face: '', text: t(miss === 1 ? 'os_miss1' : 'os_miss', { n: miss }) }, sound: n > 1 ? 'triumph' : 'cheer' };
  yield* albumBeat(o, 'egg');
})(), true);

// ---------- Eisstockschießen ----------
export const curlFilm = (o: Studio, fresh: boolean): Film => reel(cupped(o, 'curl', (function* (): Script {
  const s = o.s(), x = s.curl; if (!x || !curlOpen(s)) return;
  const c = o.name(x.foe), f = face(s, x.foe), chap = t('ei_place', { date: o.date() }), on = () => s.curl === x && curlOpen(s), shot = (what: CurlShot['what'], more: Partial<CurlShot> = {}): Shot => ({ k: 'curl', what, own: land(s, s.player), foe: land(s, x.foe), face: f, ...more });
  if (x.rounds.length < 2 && x.rounds[0].length < 2) {
    let go = false;
    yield { shot: shot('lake'), chap, text: t('ei_in', { c }), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Snowflake', label: t('ei_go'), sub: t('ei_go_s', { a: CURL_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('ei_no'), go: () => o.run({ t: 'curl', aim: -1 }) }] };
    if (!go) return;
  }
  let drop = x.rounds.at(-1)!.length % 2, aim: CurlShot['aim'];
  while (on()) {
    const r = x.rounds.length - 1, a = x.rounds[r], n = a.length, part = `${chap}, ${t('ei_part', { n: r + 1, m: CURL_ROUNDS })}`, frames = curlRound(x.seed, r, a), now = curlScore(frames[n]), mine = a.filter((_, i) => !curlTurn(r, i)).length, pull = curlPull(x.seed, r), sum = curlSum(x.seed, x.rounds); let cell = -1;
    const drift = [pull[0] ? t(pull[0] < 0 ? 'ei_left' : 'ei_right') : '', pull[1] ? t(pull[1] < 0 ? 'ei_long' : 'ei_short') : ''].filter(Boolean).join(t('ei_and'));
    yield { shot: shot('rink', { frames, drop, aim, sum, ask: true }), chap: part, text: `${mine || !r ? t(!n ? 'ei_ask' : now.n ? (now.who ? 'ei_he' : 'ei_me') : 'ei_even') : t('ei_new')} ${t(CURL_STONES - mine === 1 ? 'ei_last' : 'ei_left_n', { n: CURL_STONES - mine })}`, sound: drop ? 'move' : undefined, hint: mine ? { face: castHtml('emil'), text: t('ei_pull', { x: drift }) } : r ? undefined : { face: castHtml('emil'), text: t('ei_tip') },
      picks: Array.from({ length: CURL_N * CURL_N }, (_, i): Pick => ({ icon: '', bare: true, spot: curlSpot(i), label: t('ei_cell', { x: (i % CURL_N) + 1, y: CURL_N - Math.floor(i / CURL_N) }), go: () => { cell = i; } })) };
    if (cell < 0 || !on()) return;
    o.run({ t: 'curl', aim: cell }); drop = a.length - n; aim = { cell, at: n };
    if (a.length < CURL_STONES * 2) continue;
    const all = curlRound(x.seed, r, a), end = curlScore(all.at(-1)!);
    yield { shot: shot('rink', { frames: all, drop, aim, sum: curlSum(x.seed, x.rounds.slice(0, r + 1)), count: end.which }), chap: part, text: t(end.n ? (end.who ? 'ei_p_he' : 'ei_p_me') + (end.n > 1 ? 's' : '') : 'ei_p_no', { n: end.n, x: f.name }), sound: 'move', ms: Math.round(drop * CURL_SLIDE * 1000) + 3400 };
    drop = x.rounds.length > r + 1 ? x.rounds[r + 1].length : 0; aim = undefined;
  }
  if (s.curl === x || x.rounds.length < CURL_ROUNDS || x.rounds[CURL_ROUNDS - 1].length < CURL_STONES * 2) return;
  const [me, he] = curlSum(x.seed, x.rounds), n = me > he ? 3 : me === he ? 2 : 1;
  yield { shot: shot('end', { n }), chap, title: t('ei_sum', { a: me, b: he }), text: t('ei_r' + n, { c, n: f.name, a: CURL_STAB[n] }), sound: n > 2 ? 'triumph' : 'cheer' };
  yield* albumBeat(o, 'curl');
})()), true);

// ---------- Brückenbau ----------
export const spanFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.span; if (!x || !spanOpen(s)) return;
  const c = o.name(x.foe), kit = x.kit ? '_1' : '', chap = t('yb_place' + kit, { date: o.date() }), on = () => s.span === x && spanOpen(s), shot = (what: SpanShot['what'], more: Partial<SpanShot> = {}): Shot => ({ k: 'span', kit: x.kit, what, own: land(s, s.player), ...more });
  if (!x.round && !x.laid.length && !x.oops) {
    let go = false;
    yield { shot: shot('camp'), chap, text: t('yb_in' + kit, { c }), sound: fresh ? 'recruit' : undefined, picks: [{ icon: x.kit ? 'Play' : 'Truck', label: t('yb_go' + kit), sub: t('yb_go_s', { a: SPAN_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('yb_no' + kit), go: () => o.run({ t: 'span', pick: -1 }) }] };
    if (!go) return;
  }
  let first = !x.round && !x.laid.length && !x.oops, lay = false;
  while (on()) {
    const round = x.round, r = spanRiver(x.seed, round), laid = [...x.laid], left = r.wide - spanFill(r, laid), oops = x.oops, part = `${chap}, ${t('yb_part', { n: round + 1, m: SPAN_ROUNDS })}`; let pick = -1;
    yield { shot: shot('river', { r, laid, fresh: lay }), chap: part, text: laid.length ? t('yb_left' + kit, { n: left }) : t('yb_ask' + kit, { n: r.wide }), hint: first ? { face: castHtml('otto'), text: t('yb_tip' + kit) } : undefined, picks: r.parts.map((_, i) => i).filter((i) => !laid.includes(i)).map((i): Pick => ({ icon: '', bare: true, spot: spanSpot(r, i), label: t('yb_piece' + kit, { n: r.parts[i] }), go: () => { pick = i; } })) };
    if (pick < 0 || !on()) return;
    first = false; o.run({ t: 'span', pick }); lay = x.oops === oops && x.round === round;
    if (x.oops > oops) yield { shot: shot('river', { r, laid, slip: pick }), chap: part, text: t('yb_miss' + kit, { n: spanFill(r, [...laid, pick]) - r.wide }), sound: 'note1', ms: 4600 };
    else if (x.round > round) yield { shot: shot('river', { r, laid: [...laid, pick], fresh: true, over: true }), chap: part, text: t('yb_ok' + round + kit), sound: 'cheer', ms: 4000 };
  }
  const n = spanScore(x.round >= SPAN_ROUNDS, x.oops); if (s.span === x) return;
  yield { shot: shot('end', { n: Math.max(1, n) }), chap, title: t(n ? 'yb_sum' : 'yb_sum0'), text: t('yb_r' + n + kit, { a: SPAN_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Stille Nacht an der Front ----------
export const stillFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.still; if (!x || !stillOpen(s)) return;
  const c = o.name(x.foe), need = stillNeeds(x.seed), chap = t('sx_place', { date: o.date() }), on = () => s.still === x && stillOpen(s), shot = (what: StillShot['what'], more: Partial<StillShot> = {}): Shot => ({ k: 'still', what, own: land(s, s.player), foe: land(s, x.foe), ...more });
  if (!x.picks.length) {
    let go = false;
    yield { shot: shot('song'), chap, text: t('sx_in', { c }), sound: fresh ? 'voice' : undefined, picks: [{ icon: 'Heart', label: t('sx_go'), sub: t('sx_go_s', { a: STILL_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('sx_no'), go: () => o.run({ t: 'still', pick: -1 }) }] };
    if (!go) return;
  }
  while (on()) {
    const i = x.picks.length, used = [...x.picks]; let pick = -1;
    yield { shot: shot('swap', { i, need: need[i], used }), chap, text: t('sx_need' + need[i]), hint: i ? undefined : { face: castHtml('mara'), text: t('sx_tip') }, picks: Array.from({ length: STILL_GIFTS }, (_, k) => k).filter((k) => !used.includes(k)).map((k): Pick => ({ icon: '', bare: true, spot: stillSpot(k), label: t('sx_g' + k), go: () => { pick = k; } })) };
    if (pick < 0 || !on()) return;
    const ok = pick === need[i]; o.run({ t: 'still', pick });
    yield { shot: shot('swap', { i, need: need[i], used, give: pick }), chap, text: t(ok ? 'sx_ok' + i : 'sx_miss'), sound: ok ? 'cheer' : 'note1', ms: 4400 };
  }
  if (x.picks.length < STILL_ROUNDS) return;
  const n = x.picks.filter((v, i) => v === need[i]).length;
  yield { shot: shot('end', { n: Math.max(1, n) }), chap, title: t('sx_sum'), text: t('sx_r' + n, { c, a: STILL_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Durchs Packeis ----------
export const floeFilm = (o: Studio, fresh: boolean): Film => reel(cupped(o, 'floe', (function* (): Script {
  const s = o.s(), x = s.floe; if (!x || !floeOpen(s)) return;
  const c = o.name(x.foe), m = floeMap(x.seed), kit = x.kit ? '_1' : '', chap = t('pk_place' + kit, { date: o.date() }), on = () => s.floe === x && floeOpen(s), shot = (what: FloeShot['what'], more: Partial<FloeShot> = {}): Shot => ({ k: 'floe', kit: x.kit, what, seed: x.seed, at: x.at, got: x.got, own: land(s, s.player), foe: land(s, x.foe), ...more }), bits = (g: number) => (g & 1) + ((g >> 1) & 1) + (g >> 2);
  if (!x.moves) {
    let go = false;
    yield { shot: shot('call'), chap, text: t('pk_in' + kit, { c }), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Ship', label: t('pk_go' + kit), sub: t('pk_go_s', { a: FLOE_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('pk_no' + kit), go: () => o.run({ t: 'floe', dir: -1 }) }] };
    if (!go) return;
  }
  let last: Partial<FloeShot> = {}, text = t(x.moves ? 'pk_next' : 'pk_ask' + kit);
  while (on()) {
    let dir = -1; const from = x.at, was0 = x.got;
    yield { shot: shot('sea', { ask: true, ...last }), chap: `${chap}, ${t('pk_trip' + kit, { n: x.moves + 1 })}`, text, hint: x.moves ? advice('emil', x.moves > m.best ? t('pk_d' + floeTip(m, from, x.got)) : '') : { face: castHtml('emil'), text: t('pk_tip' + kit) }, picks: [0, 1, 2, 3].filter((d) => floePath(m.ice, from, d).length).map((d): Pick => ({ icon: '', bare: true, spot: floeSpot(floePath(m.ice, from, d)), label: t('pk_d' + d), go: () => { dir = d; } })) };
    if (dir < 0 || !on()) return;
    o.run({ t: 'floe', dir }); last = { from, was0, dir }; const more = bits(x.got) - bits(was0), left = 3 - bits(x.got); text = more ? t('pk_got' + Math.min(more, 2), { n: left }) : t('pk_slide' + (x.moves % 8) + kit);
  }
  const n = floeScore(x.got, x.moves, m.best);
  yield { shot: shot('sea', last), chap, text: t(x.got === 7 ? 'pk_all' : 'pk_fuel' + kit), sound: x.got === 7 ? 'cheer' : 'note1', ms: 3800 };
  yield { shot: shot('end', { n: Math.max(1, n) }), chap, title: t('pk_sum', { n: x.moves }), text: t('pk_r' + n + kit, { c, a: FLOE_STAB[n], b: m.best }), sound: n > 1 ? 'triumph' : 'cheer' };
})()), true);

// ---------- Spieleabend ----------
export const fourFilm = (o: Studio, fresh: boolean): Film => reel(cupped(o, 'four', (function* (): Script {
  const s = o.s(), x = s.four; if (!x || !fourOpen(s)) return;
  const c = o.name(x.foe), f = face(s, x.foe), kit = x.kit ? '_1' : '', chap = t('vg_place' + kit, { date: o.date() }), on = () => s.four === x && fourOpen(s), shot = (what: FourShot['what'], more: Partial<FourShot> = {}): Shot => ({ k: 'four', kit: x.kit, what, moves: [...x.moves], own: land(s, s.player), foe: land(s, x.foe), face: f, ...more });
  if (!x.moves.length) {
    let go = false;
    yield { shot: shot('door'), chap, text: t('vg_in' + kit, { c }), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Play', label: t('vg_go' + kit), sub: t('vg_go_s', { a: FOUR_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('vg_no'), go: () => o.run({ t: 'four', x: -1 }) }] };
    if (!go) return;
  }
  let drop = 0;
  while (on()) {
    const n = x.moves.length; let col = -1;
    yield { shot: shot('play', { drop }), chap, text: n ? t('vg_say' + ((n >> 1) % 12) + kit, { n: f.name }) : t('vg_ask' + kit), hint: n ? undefined : { face: castHtml('emil'), text: t('vg_tip' + kit) }, picks: fourFree(fourBoard(x.moves)).map((k): Pick => ({ icon: '', bare: true, spot: fourSpot(k), label: t('vg_col', { n: k + 1 }), go: () => { col = k; } })) };
    if (col < 0 || !on()) return;
    o.run({ t: 'four', x: col }); drop = x.moves.length - n;
  }
  const how = fourOver(x.moves); if (!how) return;
  yield { shot: shot('line', { drop, line: fourWon(fourBoard(x.moves)) ?? undefined }), chap, text: t('vg_l_' + how + kit, { n: f.name }), sound: how === 'won' ? 'cheer' : 'note1', ms: 4600 };
  const n = how === 'won' ? 3 : how === 'draw' ? 2 : 1;
  yield { shot: shot('end', { n }), chap, title: t('vg_e' + n), text: t('vg_r' + n + kit, { c, n: f.name, a: FOUR_STAB[n] }), sound: n > 2 ? 'triumph' : 'cheer' };
})()), true);

// ---------- Die Schulklasse ----------
export const quizFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.quiz; if (!x || !quizOpen(s)) return;
  const kit = x.kit ? '_1' : '', chap = t('qz_place' + kit, { date: o.date() }), on = () => s.quiz === x && quizOpen(s);
  if (!x.picks.length) {
    let go = false;
    yield { shot: { k: 'quiz', kit: x.kit, what: 'door' }, chap, text: t('qz_in' + kit), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'GraduationCap', label: t('qz_go'), sub: t('qz_go_s', { a: QUIZ_STAB[QUIZ_ASKS] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('qz_no' + kit), go: () => o.run({ t: 'quiz', pick: -1 }) }] };
    if (!go) return;
  }
  while (on()) {
    const i = x.picks.length, a = x.asks[i], at = s.cities ? cityAt(s, s.countries[a.c].capital) : -1, city = at >= 0 ? s.cities![at][lang()] : o.name(a.c), c = o.name(a.c), who = o.name(a.picks[a.ok]), names = a.picks.map((q) => o.name(q)), part = `${chap}, ${t('qz_part', { n: i + 1, m: x.asks.length })}`; let pick = -1;
    const base: { k: 'quiz' } & QuizShot = { k: 'quiz', kit: x.kit, what: 'ask', kind: a.kind, sight: a.sight, picks: a.picks.map((q) => land(s, q)), names: a.kind === 'flag' ? undefined : names, head: a.kind === 'city' ? city : c, land: land(s, a.c), shape: a.kind === 'shape' ? quizShape(s, a.c) : undefined, ok: a.ok };
    yield { shot: base, chap: part, text: t('qz_ask_' + (a.sight ?? a.kind) + (a.kind === 'shape' ? kit : ''), { c, city }), picks: a.picks.map((_, k): Pick => ({ icon: '', bare: true, spot: quizSpot(k), label: a.kind === 'flag' ? t('qz_pick', { n: k + 1 }) : names[k], go: () => { pick = k; } })) };
    if (pick < 0 || !on()) return;
    const good = pick === a.ok; o.run({ t: 'quiz', pick });
    yield { shot: { ...base, names, pick }, chap: part, text: t((good ? 'qz_ok' + (i % 3) : 'qz_miss') + kit) + ' ' + t('qz_fact_' + (a.sight ?? a.kind), { c, city, who, v: o.fmt(a.kind === 'size' ? s.stats[a.c].area : s.stats[a.c].income) }), sound: good ? 'cheer' : 'note1', ms: 5600 };
  }
  if (x.picks.length < x.asks.length) return;
  const n = x.picks.filter((v, i) => v === x.asks[i].ok).length;
  yield { shot: { k: 'quiz', kit: x.kit, what: 'end', n }, chap: t('qz_bye' + kit), title: t('qz_sum', { n, m: x.asks.length }), text: t('qz_r' + n + kit, { a: QUIZ_STAB[n] }), sound: n > 2 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Flucht bei Nacht ----------
export const fleeFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.flee; if (!x || !fleeOpen(s)) return;
  const place = t('fle_place', { date: o.date() }), on = () => s.flee === x && fleeOpen(s);
  if (fresh) yield { shot: grand(s, 'fallen'), text: t('fx_1', { c: o.name(s.player) }), ms: 5200, sound: 'loss' };
  if (!x.moves) {
    let go = false;
    yield { shot: { k: 'flee', what: 'start' }, chap: place, title: fresh ? t('fx_title') : undefined, text: t('fle_in'), picks: [{ icon: 'Footprints', label: t('fle_go'), sub: t('fle_go_s', { a: FLEE_AID[3] }), go: () => { go = true; } }, { icon: 'Truck', cls: 'quiet', label: t('fle_no'), go: () => o.run({ t: 'flee', act: -1 }) }] };
    if (!go) return;
  }
  let first = true, from: number | undefined, home = false;
  while (on()) {
    const stage = x.stage, l = fleeLevel(x.seed, stage), at = x.at, step = x.step, base = { k: 'flee', what: 'map', l, stage } as const, chap = `${t('fle_stage' + stage)}, ${t('fle_seen', { n: x.caught, m: FLEE_CAUGHT })}`, way = x.caught || step >= l.best ? fleeWay(l, at, step) : []; let act: FleeAct | '' = '';
    yield { shot: { ...base, at, from, step, ask: true }, chap, text: t(first ? 'fle_ask' : l.bush.includes(at) ? oneOf('fle_bush', 4, step) : fleeSeen(l, at, step + 1) ? oneOf('fle_soon', 3, step) : oneOf('fle_on2', 9, step + stage * 5)), hint: first ? { face: castHtml('mara'), text: t('fle_tip') } : advice('mara', way.length ? t('fle_' + way[0]) : ''), picks: fleeMoves(at).map((a): Pick => ({ icon: '', bare: true, spot: fleeSpot(fleeTo(at, a)), label: t('fle_' + a), go: () => { act = a; } })) };
    if (!act || !on()) return;
    first = false; const to = fleeTo(at, act), seen = fleeSeen(l, to, step + 1); o.run({ t: 'flee', act }); from = at;
    if (seen) { yield { shot: { ...base, at: to, from: at, step: step + 1, seen: true }, chap, text: t('fle_oh' + ((x.caught - 1) % FLEE_CAUGHT)), sound: 'alarm', ms: 4600 }; from = undefined; }
    else if (to === fleeCell(FLEE_W - 1, l.goal)) { home = x.stage >= FLEE_STAGES; yield { shot: { ...base, at: to, from: at, step: step + 1 }, chap, text: t('fle_ok' + stage), sound: 'cheer', ms: 3000 }; from = undefined; }
  }
  if (!home && x.caught < FLEE_CAUGHT && x.moves === 0) return;
  const n = fleeScore(x); yield { shot: { k: 'flee', what: 'end', n }, chap: t('fle_border'), title: t(n ? 'fle_sum' : 'fle_sum0'), text: t('fle_r' + n, { a: FLEE_AID[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Der Zoo zieht um ----------
export const raftFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.raft; if (!x || !raftOpen(s)) return;
  const cast = x.cast, place = t('zb_place', { date: o.date() }), on = () => s.raft === x && raftOpen(s);
  if (!x.trips) {
    let go = false;
    yield { shot: { k: 'raft', what: 'start', cast }, chap: place, text: t('zb_in' + cast), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Ship', label: t('zb_go'), sub: t('zb_go_s', { a: RAFT_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('zb_no'), go: () => o.run({ t: 'raft', pick: -1 }) }] };
    if (!go) return;
  }
  while (on()) {
    const side = [...x.side], first = x.trips === 0, chap = `${place}, ${t('zb_trip', { n: x.trips + 1 })}`; let pick = -1;
    yield { shot: { k: 'raft', what: 'river', cast, side }, chap, text: t(first ? 'zb_ask' : 'zb_next'), hint: first ? { face: castHtml('emil'), text: t('zb_tip') } : advice('emil', x.oops || x.trips >= RAFT_BEST ? (raftTip(side) > 2 ? t('zb_alone') : t(`zb_who${cast}_${raftTip(side)}`)) : ''), picks: raftPicks(side).map((i): Pick => ({ icon: '', bare: true, spot: raftSpot(i, side[3]), label: i > 2 ? t('zb_alone') : t(`zb_who${cast}_${i}`), go: () => { pick = i; } })) };
    if (pick < 0 || !on()) return;
    const next = raftMove(side, pick), eat = raftEat(next); o.run({ t: 'raft', pick });
    yield { shot: { k: 'raft', what: 'river', cast, side, go: pick }, chap, text: t(pick > 2 ? 'zb_row' : `zb_go${cast}_${pick}`), sound: 'note0', ms: 2300 };
    if (eat >= 0) yield { shot: { k: 'raft', what: 'river', cast, side: next, eat }, chap, text: t(`zb_eat${cast}_${eat}`), sound: 'note1', ms: 5200 };
  }
  const home = raftHome(x.side), n = raftScore(home, x.trips, x.oops); if (s.raft === x || (!home && x.trips === 0)) return;
  yield { shot: { k: 'raft', what: 'end', cast, n: Math.max(1, n) }, chap: t('zb_zoo'), title: t('zb_sum', { n: x.trips }), text: t('zb_r' + n, { a: RAFT_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Die alte Inschrift ----------
export const glyphFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.glyph; if (!x || !glyphOpen(s)) return;
  const kit = x.kit ? '_1' : '', chap = t('gy_place' + kit, { date: o.date() }), on = () => s.glyph === x && glyphOpen(s);
  if (!x.picks.length) {
    let go = false;
    yield { shot: { k: 'glyph', kit: x.kit, what: 'dig' }, chap, text: t('gy_in' + kit), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Search', label: t('gy_go' + kit), sub: t('gy_go_s', { a: GLYPH_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('gy_no' + kit), go: () => o.run({ t: 'glyph', pick: -1 }) }] };
    if (!go) return;
  }
  let first = true;
  while (on()) {
    const i = x.picks.length, r = glyphRound(x.seed, i), rev = i === GLYPH_ROUNDS - 1, part = `${chap}, ${t('gy_part', { n: i + 1, m: GLYPH_ROUNDS })}`; let pick = -1;
    yield { shot: { k: 'glyph', kit: x.kit, what: 'wall', r, rev }, chap: part, text: t('gy_ask' + i + kit), hint: first ? { face: castHtml('mara'), text: t('gy_tip' + kit) } : undefined, picks: r.picks.map((_, k): Pick => ({ icon: '', bare: true, spot: glyphSpot(k), label: t('gy_pick', { n: k + 1 }), go: () => { pick = k; } })) };
    if (pick < 0 || !on()) return;
    first = false; const good = pick === r.ok; o.run({ t: 'glyph', pick });
    yield { shot: { k: 'glyph', kit: x.kit, what: 'wall', r, rev, pick }, chap: part, text: t((good ? 'gy_ok' + i : oneOf('gy_miss', 3, i)) + kit), sound: good ? 'cheer' : 'note1', ms: good ? 3600 : 5200 };
  }
  if (x.picks.length < GLYPH_ROUNDS) return;
  const n = x.picks.filter((v, i) => v === glyphRound(x.seed, i).ok).length;
  yield { shot: { k: 'glyph', kit: x.kit, what: 'gate', n: Math.max(1, n) }, chap, title: t('gy_sum' + kit), text: t('gy_r' + n + kit, { a: GLYPH_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Tarnnetze ----------
export const veilFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.veil; if (!x || !veilOpen(s)) return;
  const kit = x.kit ? '_1' : '', chap = t('vl_place' + kit, { date: o.date() }), on = () => s.veil === x && veilOpen(s);
  if (!x.picks.length) {
    let go = false;
    yield { shot: { k: 'veil', kit: x.kit, what: 'field', land: veilLand(x.seed, 0), car: 0 }, chap, text: t('vl_in' + kit, { c: o.name(x.foe) }), sound: fresh ? 'alarm' : undefined, picks: [{ icon: 'Eye', label: t('vl_go' + kit), sub: t('vl_go_s', { a: VEIL_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('vl_no' + kit), go: () => o.run({ t: 'veil', pick: -1 }) }] };
    if (!go) return;
  }
  let first = true;
  while (on()) {
    const i = x.picks.length, land = veilLand(x.seed, i), { nets, ok } = veilNets(x.seed, i), part = `${chap}, ${t('vl_part' + kit, { n: i + 1, m: VEIL_ROUNDS })}`; let pick = -1;
    yield { shot: { k: 'veil', kit: x.kit, what: 'field', land, car: i, nets }, chap: part, text: t('vl_car' + i + kit), hint: first ? { face: castHtml('otto'), text: t('vl_tip' + kit) } : undefined, picks: nets.map((_, k): Pick => ({ icon: '', bare: true, spot: veilSpot(k), label: t('vl_net' + kit, { n: k + 1 }), go: () => { pick = k; } })) };
    if (pick < 0 || !on()) return;
    first = false; const good = pick === ok; o.run({ t: 'veil', pick });
    yield { shot: { k: 'veil', kit: x.kit, what: 'field', land, car: i, on: nets[pick], ok: good }, chap: part, text: t((good ? 'vl_ok' + i : nets[pick].shape === nets[ok].shape ? 'vl_col' : 'vl_shape') + kit), sound: x.kit ? 'move' : 'jet', ms: good ? 4800 : 5400 };
  }
  if (x.picks.length < VEIL_ROUNDS) return;
  const n = x.picks.filter((v, i) => v === veilNets(x.seed, i).ok).length;
  yield { shot: { k: 'veil', kit: x.kit, what: 'end', land: 0, car: 0, n }, chap: t('vl_camp'), title: t('vl_sum', { n, m: VEIL_ROUNDS }), text: t('vl_r' + n + kit, { a: VEIL_STAB[n] }), sound: n > 1 ? 'triumph' : n ? 'cheer' : 'loss' };
})(), true);

// ---------- Falschgeld ----------
export const coinFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.coin; if (!x || !coinOpen(s)) return;
  const cn = x.kit ? 'ceg_' : 'cn_', chap = t(cn + 'place', { date: o.date() }), on = () => s.coin === x && coinOpen(s), all = (r: number) => Array.from({ length: COIN_BAGS[r] }, (_, i) => i);
  const ok = () => { const m = coinLeft(x); return all(x.round).filter((i) => !m.includes(i)); }, shot = (y: Partial<CoinShot> = {}): Shot => ({ k: 'coin', kit: x.kit, what: 'vault', round: x.round, l: [], r: [], ok: x.log.length ? ok() : [], ...y });
  if (!x.round && !x.log.length) {
    let go = false;
    yield { shot: shot(), chap, text: t(cn + 'in'), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Scale', label: t('cn_go'), sub: t('cn_go_s', { a: COIN_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t(cn + 'no'), go: () => o.run({ t: 'coin', pick: -1 }) }] };
    if (!go) return;
  }
  let first = true;
  while (on()) {
    const round = x.round, n = COIN_BAGS[round], bag = `${chap}, ${t(cn + 'part', { n: round + 1, m: COIN_BAGS.length })}`, left = COIN_WEIGHS[round] - x.log.length;
    if (left > 0) { // Münzen abwechselnd links und rechts auflegen, dann wiegen
      const l: number[] = [], r: number[] = []; let weigh = false, undone = false;
      while (!weigh) {
        let act = ''; const even = l.length === r.length, some = l.length > 0, full = l.length + r.length >= Math.floor(n / 2) * 2;
        const coins = full ? [] : all(round).filter((i) => !l.includes(i) && !r.includes(i)).map((i): Pick => ({ icon: '', bare: true, spot: coinSpot(round, i), label: t(cn + 'coin', { n: i + 1 }), go: () => { act = 'c'; (even ? l : r).push(i); } }));
        const back: Pick[] = some ? [{ icon: 'X', cls: 'quiet', label: t('cn_back'), go: () => { act = 'b'; undone = true; l.length = r.length = 0; } }] : [];
        const last: Pick[] = some && even ? [{ icon: 'Scale', label: t('cn_weigh'), sub: t(left > 1 ? 'cn_weighs' : 'cn_weigh1', { n: left }), go: () => { act = 'w'; weigh = true; } }] : [];
        yield { shot: shot({ l: [...l], r: [...r] }), chap: bag, text: t(!some ? (x.log.length ? cn + 'more' : cn + 'bag' + round) : inTurn(cn + (even ? 'even' : 'odd'), 3, `${round}|${x.log.length}|${l.length}|${r.length}`)), hint: first ? { face: castHtml('otto'), text: t(cn + 'tip') } : undefined, picks: full && even ? [...last, ...(n > 3 && !undone ? back : [])] : last.length ? [...coins, ...back, ...last] : [...coins.slice(0, -1), ...(coins.length > 1 || !undone ? back : []), ...coins.slice(-1)] };
        if (!act || !on()) return;
      }
      first = false; const known = ok(); o.run({ t: 'coin', l, r }); const tilt = x.log.at(-1)?.tilt ?? 0;
      yield { shot: shot({ l, r, tilt, ok: known }), chap: bag, text: t(cn + (tilt < 0 ? 'left' : tilt > 0 ? 'right' : 'same')), sound: tilt ? 'note2' : 'note1', ms: 3600 };
      continue;
    }
    let pick = -1; const fake = coinFake(x.seed, round), known = ok();
    yield { shot: shot(), chap: bag, text: t(cn + 'which'), picks: all(round).map((i): Pick => ({ icon: '', bare: true, spot: coinSpot(round, i), label: t(cn + 'coin', { n: i + 1 }), go: () => { pick = i; } })) };
    if (pick < 0 || !on()) return;
    o.run({ t: 'coin', pick }); const hit = pick === fake;
    yield { shot: { k: 'coin', kit: x.kit, what: 'vault', round, l: [], r: [], ok: known, hit: fake, pick }, chap: bag, text: t(cn + (hit ? 'hit' + round : 'miss'), { n: fake + 1 }), sound: hit ? 'cheer' : 'loss', ms: hit ? 3400 : 4200 };
  }
  if (x.round < COIN_BAGS.length) return;
  const k = x.right;
  yield { shot: { k: 'coin', kit: x.kit, what: 'end', round: 2, l: [], r: [], n: COIN_BAGS.length }, chap: t(cn + 'place', { date: o.date() }), title: t(cn + 'sum', { n: k, m: COIN_BAGS.length }), text: t(cn + 'r' + k, { a: COIN_STAB[k] }), sound: k > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Konfetti-Alarm ----------
export const sweepFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.sweep; if (!x || !sweepOpen(s)) return;
  const kit = x.kit ? '_1' : '', chap = t('swp_place', { date: o.date() }), on = () => s.sweep === x && sweepOpen(s), shot = (y: Partial<SweepShot> = {}): Shot => ({ k: 'sweep', kit: x.kit, what: 'town', house: [...x.house], done: [...x.done], ...y });
  if (!x.round && !x.resets && x.done.length < 2) {
    let go = false;
    yield { shot: shot(), chap, text: t('swp_in' + kit), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Truck', label: t('swp_go'), sub: t('swp_go_s', { a: SWEEP_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('swp_no'), go: () => o.run({ t: 'sweep', dir: -1 }) }] };
    if (!go) return;
  }
  let first = true, ran = 0;
  while (on()) {
    let dir = -1; const round = x.round, tries = x.tries, dirs = [0, 1, 2, 3].filter((d) => sweepRun(x, d).length), way = tries === SWEEP_TRIES - 1 ? sweepWay(x) : null; // Rat erst beim letzten Versuch
    yield { shot: shot({ run: ran, dirs }), chap: `${chap}, ${t('swp_part', { n: round + 1, m: SWEEP_ROUNDS })}`, text: t(x.done.length > 1 ? kit ? 'swp_next_1' : oneOf('swp_next', 4, x.done.length) : tries ? 'swp_again' + kit : 'swp_look' + round + (round ? '' : kit), { n: sweepLeft(x) }), hint: first ? { face: castHtml('otto'), text: t('swp_tip') } : advice('otto', way?.length ? t('swp_d' + way[0]) : ''), picks: dirs.map((d): Pick => ({ icon: '', bare: true, spot: sweepSpot(sweepRun(x, d)), label: t('swp_d' + d), go: () => { dir = d; } })) };
    if (dir < 0 || !on()) return;
    first = false; const run = sweepRun(x, dir), house = [...x.house], done = [...x.done, ...run]; o.run({ t: 'sweep', dir }); ran = run.length;
    if (x.round === round && x.tries === tries) continue;
    ran = 0; const clean = done.length + house.length === SWEEP_CELLS, last = !clean && x.round > round;
    yield { shot: shot({ house, done, run: run.length, stuck: !clean }), chap, text: clean ? t('swp_ok' + round + (round ? '' : kit)) : t(last ? 'swp_stuck3' : 'swp_stuck', { n: SWEEP_CELLS - house.length - done.length }), sound: clean ? 'cheer' : 'note1', ms: 3200 };
    if (last) yield { shot: shot({ house, done: [...Array.from({ length: SWEEP_CELLS }, (_, k) => k).filter((k) => !house.includes(k) && !done.includes(k)), ...done] }), chap, text: t('swp_help'), sound: 'cheer', ms: 3000 };
  }
  if (x.round < SWEEP_ROUNDS || x.tries > SWEEP_TRIES) return;
  const n = sweepStars(x.resets);
  yield { shot: shot({ what: 'end', n }), chap: t('swp_market'), title: t('swp_sum'), text: t('swp_r' + n + kit, { a: SWEEP_STAB[n] }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Stadtplanung ----------
export const townFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.town; if (!x || !townOpen(s)) return;
  const n = { city: s.cities![x.city][lang()] }, chap = t('twn_place', { ...n, date: o.date() }), on = () => s.town === x && townOpen(s), built = () => x.cells.some((v) => v >= 0 && v !== TOWN_POND);
  const shot = (what: TownShot['what'], y: Partial<TownShot> = {}): Shot => ({ k: 'town', what, cells: [...x.cells], left: townLeft(x), ...y });
  if (!built()) {
    let go = false;
    yield { shot: shot('plan'), chap, text: t('twn_in', n), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Building2', label: t('twn_go'), sub: t('twn_go_s', { d: TOWN_GROW[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('twn_no'), go: () => o.run({ t: 'town', at: -1 }) }] };
    if (!go) return;
  }
  let say = t('twn_look'), last = -1;
  while (on()) {
    const v = townLeft(x)[0]; let at = -9;
    yield { shot: shot('built', { last }), chap, text: `${say} ${t('twn_next', { x: t('twn_b' + v) })}`, hint: { face: castHtml('emil'), text: t('twn_h' + v) }, picks: [...x.cells.flatMap((q, i): Pick[] => (q < 0 ? [{ icon: '', bare: true, spot: townSpot(i), label: t('twn_f', { r: Math.floor(i / 3) + 1, c: (i % 3) + 1 }), go: () => { at = i; o.run({ t: 'town', at: i }); } }] : [])), { icon: 'RefreshCw', cls: 'quiet', label: t('twn_undo'), off: !built(), go: () => { at = -2; o.run({ t: 'town', at: -2 }); } }] };
    if (at === -9) return;
    if (at === -2) { say = t('twn_clean'); last = -1; continue; }
    let d = 0; for (const [i, j] of TOWN_EDGES) if ((i === at || j === at) && x.cells[i] >= 0 && x.cells[j] >= 0) d += townFeel(x.cells[i], x.cells[j]);
    last = at; say = t(d > 1 ? 'twn_s2' : d > 0 ? 'twn_s1' : d < 0 ? 'twn_sb' : 'twn_s0');
  }
  if (x.cells.includes(-1)) return;
  const k = townStars(x.cells);
  yield { shot: shot('built', { last }), chap, text: say, ms: 1600 };
  yield { shot: shot('end', { n: k }), chap: t('twn_day', n), text: t('twn_r' + k, { a: TOWN_STAB[k], d: TOWN_GROW[k], ...n }), sound: k > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Ballonrennen ----------
export const balloonFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.balloon; if (!x || !airOpen(s)) return;
  const c = o.name(x.foe), kit = x.kit ? '_1' : '', chap = t('air_place' + kit, { date: o.date() }), own = land(s, s.player).color, foe = land(s, x.foe).color, on = () => s.balloon === x && airOpen(s);
  const gap = Math.max(...own.map((v, i) => Math.abs(v - foe[i]))) < 60, shot = (what: BalloonShot['what'], y: Partial<BalloonShot> = {}): Shot => ({ k: 'balloon', kit: x.kit, what, own, foe: gap ? [90, 96, 120] : foe, x: { wind: x.wind, me: x.me, them: x.them }, ...y });
  if (!x.n) {
    let go = false;
    yield { shot: shot('look'), chap, text: t('air_in' + kit, { c }), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Trophy', label: t('air_go' + kit), sub: t('air_go_s', { a: AIR_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('air_no'), go: () => o.run({ t: 'balloon', row: -1 }) }] };
    if (!go) return;
  }
  let quit = false, say = t('air_look' + kit);
  while (on()) {
    const moves = airMoves(x.wind, x.me), from = [x.me, x.them] as const; let row = -9;
    yield { shot: shot('look', { moves }), chap, text: say, hint: x.n ? undefined : { face: castHtml('otto'), text: t('air_rule' + kit, { c }) }, picks: [...moves.map((m): Pick => ({ icon: '', bare: true, spot: airSpot(m), label: t('air_m' + (m[1] - x.me[1] + 1) + kit, { n: m[0] - x.me[0] }), go: () => { row = m[1]; o.run({ t: 'balloon', row }); } })), { icon: 'X', cls: 'quiet', label: t('air_stop' + kit), go: () => { quit = true; o.run({ t: 'balloon', row: -1 }); } }] };
    if (quit || row === -9) break;
    const d = x.me[0] - x.them[0], w = x.me[0] - from[0][0]; say = t((airDone(x) ? 'air_last' : !w ? 'air_calm' : d > 0 ? 'air_lead' : d < 0 ? 'air_back' : 'air_even') + kit, { c });
    yield { shot: shot('fly', { from }), chap, text: say, sound: x.kit ? 'move' : 'jet', ms: 1300, hold: true };
  }
  if (on() || (quit && !x.n)) return;
  const n = quit ? 0 : airStars(x);
  yield { shot: shot('end', { n }), chap, title: t('air_e' + n + kit), text: t('air_r' + n + kit, { a: AIR_STAB[n], c }), sound: n > 1 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Löwe Leo ----------
export const lionFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.lion; if (!x || !lionOpen(s)) return;
  const chap = t(leoKey('place', x), { date: o.date() }), on = () => s.lion === x && lionOpen(s); let tip: number | undefined, quit = false, say = t(leoKey('look', x));
  const shot = (what: LionShot['what'], y: Partial<LionShot> = {}): Shot => ({ k: 'lion', what, x: { who: x.who, at: x.at, trees: x.trees, bars: [...x.bars] }, tip, ...y });
  if (!x.bars.length) {
    let go = false;
    yield { shot: shot('look'), chap, text: t(leoKey('in', x)), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Footprints', label: t('leo_go'), sub: t(leoKey('go_s', x), { a: LION_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('leo_no'), go: () => o.run({ t: 'lion', at: -1 }) }] };
    if (!go) return;
  }
  while (on()) {
    let at = -9; const from = x.at;
    yield { shot: shot('look'), chap, text: say, hint: x.bars.length ? undefined : { face: castHtml('otto'), text: t(leoKey('rule', x)) }, picks: [...Array.from({ length: LION_CELLS }, (_, i): Pick => ({ icon: '', bare: true, spot: lionSpot(i), off: i === x.at || x.trees.includes(i) || x.bars.includes(i), label: t('rat_cell', { r: Math.floor(i / 9) + 1, c: (i % 9) + 1 }), go: () => { at = i; o.run({ t: 'lion', at: i }); } })),
      { icon: 'Lightbulb', cls: 'quiet', label: t('leo_hint'), sub: t('leo_hint_s'), go: () => { if (!x.tip) o.run({ t: 'lion', at: -2 }); at = -2; } }, { icon: 'X', cls: 'quiet', label: t('leo_stop'), go: () => { quit = true; o.run({ t: 'lion', at: -1 }); } }] };
    if (quit || at === -9) break;
    if (at === -2) { tip = lionBest(x); say = t(leoKey('tip', x)); continue; }
    tip = undefined; say = t(leoKey(x.at === from ? 'shut' : 's' + (x.bars.length % 4), x));
    yield { shot: shot('walk', { from, bar: at }), chap, text: say, sound: 'click', ms: 950, hold: true };
  }
  if (on() || (quit && !x.bars.length)) return;
  const n = quit || lionEdge(x.at) ? 0 : lionStars(x);
  yield { shot: shot('end', { n }), chap, title: t(leoKey('e' + n, x)), text: t(leoKey('r' + n, x), { a: LION_STAB[n] }), sound: n === 3 ? 'triumph' : 'cheer' };
})(), true);

// ---------- Spürratte ----------
export const ratFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.rat; if (!x || !ratOpen(s)) return;
  const site = x.site || '', chap = t('rat_place' + site, { date: o.date() }), on = () => s.rat === x && ratOpen(s), flags: number[] = []; let from: number | undefined, tip: number | undefined, mark = false, quit = false;
  const shot = (what: RatShot['what'], y: Partial<RatShot> = {}): Shot => ({ k: 'rat', what, x: { site: x.site, mines: x.mines, open: x.open, hit: [...x.hit] }, from, flags: [...flags], tip, ...y });
  if (!x.n) {
    let go = false;
    yield { shot: shot('look'), chap, text: t('rat_in' + site), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Footprints', label: t('rat_go'), sub: t('rat_go_s', { a: RAT_STAB[3] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('rat_no'), go: () => o.run({ t: 'rat', at: -1 }) }] };
    if (!go) return;
  }
  let say = t('rat_look');
  while (on()) {
    let at = -9; const was = x.open, hits = x.hit.length;
    yield { shot: shot('look'), chap, text: say, hint: x.n || mark ? undefined : { face: castHtml('otto'), text: t('rat_rule') }, picks: [...Array.from({ length: RAT_CELLS }, (_, i): Pick => ({ icon: '', bare: true, spot: ratSpot(i), off: x.open.includes(i) || x.hit.includes(i) || (!mark && flags.includes(i)), label: t('rat_cell', { r: Math.floor(i / 6) + 1, c: (i % 6) + 1 }), go: () => { at = i; if (mark) { const k = flags.indexOf(i); if (k < 0) flags.push(i); else flags.splice(k, 1); } else o.run({ t: 'rat', at: i }); } })),
      { icon: mark ? 'Footprints' : 'Flag', label: t(mark ? 'rat_walk' : 'rat_mark'), sub: t(mark ? 'rat_walk_s' : 'rat_mark_s'), go: () => { mark = !mark; at = -3; } }, { icon: 'Lightbulb', cls: 'quiet', label: t('rat_hint'), sub: t('rat_hint_s'), go: () => { if (!x.tip) o.run({ t: 'rat', at: -2 }); mark = false; at = -2; } }, { icon: 'X', cls: 'quiet', label: t('rat_stop'), go: () => { quit = true; o.run({ t: 'rat', at: -1 }); } }] };
    if (quit || at === -9) break;
    if (at === -3) { say = t(mark ? 'rat_flags' : 'rat_look'); continue; }
    if (at === -2) { tip = ratTip(x); const k = flags.indexOf(tip); if (k >= 0) flags.splice(k, 1); say = t('rat_tip'); continue; }
    if (mark) { say = t('rat_flags'); continue; }
    tip = undefined;
    if (x.hit.length > hits) { say = t(x.hit.length === 1 ? 'rat_boom1' : x.hit.length === 2 ? 'rat_boom2' : 'rat_boom3'); yield { shot: shot('puff', { at }), chap, text: say, sound: 'battle', ms: 2300 }; if (from === at) from = undefined; }
    else { const v = ratNum(x.mines, at); for (const i of x.open) { const k = flags.indexOf(i); if (k >= 0) flags.splice(k, 1); } say = v ? t(v === 1 ? oneOf('rat_one', 3, x.open.length) : 'rat_num', { n: v }) : t('rat_none'); yield { shot: shot('dig', { at, was }), chap, text: say, sound: 'click', ms: 850 }; from = at; }
  }
  if (on() || (quit && !x.n)) return;
  const n = quit || x.hit.length >= RAT_HITS ? 0 : Math.min(x.tip ? 2 : 3, RAT_HITS - x.hit.length);
  yield { shot: shot('end', { n }), chap, title: n ? t('rat_e' + n + (n > 1 && site ? '_' + site : '')) : undefined, text: n ? t('rat_r' + n + (site && '_' + site), { a: RAT_STAB[n] }) : t('rat_e0') + '. ' + t('rat_r0'), sound: n === 3 ? 'triumph' : n ? 'cheer' : undefined };
})(), true);

// ---------- Falsches Bild im Museum ----------
export const fakeFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.fake; if (!x || !fakeOpen(s)) return;
  const chap = t('fak_place', { city: capital(o, s.player), date: o.date() }), on = () => s.fake === x && fakeOpen(s);
  const shot = (what: FakeShot['what'], at?: number): Shot => ({ k: 'fake', what, at, x: { pic: x.pic, cells: x.cells, found: [...x.found], tried: [...x.tried], miss: x.miss } });
  if (!x.found.length && !x.miss) {
    let go = false;
    yield { shot: shot('look'), chap, text: t('fak_in'), sound: fresh ? 'alarm' : undefined, picks: [{ icon: 'Eye', label: t('fak_go'), sub: t('fak_go_s', { a: FAKE_STAB[FAKE_N], n: FAKE_N }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('fak_no'), go: () => o.run({ t: 'fake', at: -1 }) }] };
    if (!go) return;
  }
  let quit = false, say = t('fak_look' + x.pic);
  while (on()) {
    let at = -9; const n = x.found.length, miss = x.miss, left = FAKE_N - n;
    const cell = (i: number, d: number): Pick => ({ icon: '', bare: true, spot: fakeSpot(i, d), off: x.found.includes(i) || x.tried.includes(i), label: t(d ? 'fak_cell' : 'fak_cell0', { r: Math.floor(i / FAKE_W) + 1, c: (i % FAKE_W) + 1 }), go: () => { at = i; o.run({ t: 'fake', at: i }); } });
    yield { shot: shot('look'), chap: `${chap}, ${t(left === 1 ? 'fak_left1' : 'fak_left', { n: left })}`, text: say, picks: [...Array.from({ length: 2 * FAKE_CELLS }, (_, i) => cell(i % FAKE_CELLS, i < FAKE_CELLS ? 1 : 0)),
      { icon: 'Lightbulb', label: t('fak_help'), sub: t('fak_help_s'), off: x.miss >= FAKE_MISS - 1, go: () => { at = -2; o.run({ t: 'fake', at: -2 }); } }, { icon: 'X', cls: 'quiet', label: t('fak_stop'), go: () => { quit = true; o.run({ t: 'fake', at: -1 }); } }] };
    if (quit || at === -9) break;
    if (x.found.length > n) { const c = x.found[x.found.length - 1]; say = t(at === -2 ? 'fak_helped' : `fak_p${x.pic}_${c}`); yield { shot: shot('hit', c), chap, text: say, sound: 'notify', ms: 1500 }; }
    else if (x.miss > miss) { say = t('fak_oops' + (x.miss % 3)); yield { shot: shot('oops', at), chap, text: say, sound: 'deny', ms: 1500 }; }
  }
  if (on() || (quit && !x.found.length && !x.miss)) return;
  const n = x.found.length, g = n === FAKE_N ? 3 : n > 2 ? 2 : 1;
  yield { shot: shot('end'), chap, title: g === 3 ? t('fak_e3') : undefined, text: (g === 3 ? '' : t('fak_e' + g) + '. ') + t('fak_r' + g, { a: FAKE_STAB[n], n }), sound: g === 3 ? 'triumph' : g === 2 ? 'cheer' : undefined };
})(), true);

// ---------- Staatsorchester ----------
const NOTES = ['note0', 'note1', 'note2', 'note3'] as const, CRIES = ['voice0', 'voice1', 'voice2', 'voice3'] as const;
export const bandFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.band; if (!x || !bandOpen(s)) return;
  const team = x.team ? '_1' : '', TUNE = team ? CRIES : NOTES, chap = t('bnd_place' + team, { city: capital(o, s.player), date: o.date() }), color = land(s, s.player).color, on = () => s.band === x && bandOpen(s);
  const shot = (what: BandShot['what'], y: Partial<BandShot> = {}): Shot => ({ k: 'band', what, team: x.team, pos: x.pos, len: bandPart(x).length, round: x.round, miss: x.miss, color, ...y });
  if (!x.round && !x.pos && !x.miss) {
    let go = false;
    yield { shot: shot('play'), chap, text: t('bnd_in' + team), sound: fresh ? 'curtain' : undefined, picks: [{ icon: 'Megaphone', label: t('bnd_go'), sub: t('bnd_go_s', { a: BAND_STAB[BAND_ROUNDS], n: BAND_LENS[2] }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('bnd_no'), go: () => o.run({ t: 'band', at: -1 }) }] };
    if (!go) return;
  }
  let quit = false;
  while (on()) {
    const part = bandPart(x), round = x.round, miss = x.miss, where = `${chap}, ${t('bnd_round', { n: round + 1, m: BAND_ROUNDS })}`, hear = t(miss ? oneOf('bnd_again', 2, miss - 1) : 'bnd_hear');
    yield { shot: shot('demo', { pos: 0 }), chap: where, text: hear, ms: 1300, hold: true };
    for (let i = 0; i < part.length; i++) yield { shot: shot('demo', { pos: i + 1, play: part[i] }), chap: where, text: hear, sound: TUNE[part[i]], ms: round > 1 ? 560 : 680, hold: true };
    let last: number | undefined;
    while (on() && x.round === round && x.miss === miss) {
      let at = -1; const was = x.pos;
      yield { shot: shot('play', { play: last }), chap: where, text: t('bnd_you' + team), sound: last === undefined ? undefined : TUNE[last], picks: [...TUNE.map((_, i): Pick => ({ icon: '', bare: true, spot: bandSpot(i), label: t('bnd_i' + i + team), go: () => { at = i; o.run({ t: 'band', at: i }); } })), { icon: 'X', cls: 'quiet', label: t('bnd_stop'), go: () => { quit = true; o.run({ t: 'band', at: -1 }); } }] };
      if (quit || at < 0) break;
      last = at;
      if (x.round > round) yield { shot: shot('play', { play: at, pos: was + 1, len: part.length }), chap: where, text: t('bnd_ok' + round), sound: TUNE[at], ms: 1700, hold: true };
      else if (x.miss > miss) yield { shot: shot('oops', { play: at, pos: was }), chap: where, text: t('bnd_oops' + (x.miss % 3)), sound: 'deny', ms: 2100 };
    }
    if (quit || (on() && x.round === round && x.miss === miss)) break;
  }
  if (on() || (quit && !x.round && !x.miss)) return;
  const n = Math.min(BAND_ROUNDS, x.round);
  yield { shot: shot('end', { n }), chap, title: t('bnd_e' + n), text: t('bnd_t' + n + (n === 1 ? team : ''), { a: BAND_STAB[n], m: BAND_MISS }), sound: n === BAND_ROUNDS ? 'triumph' : 'cheer' };
})(), true);

// ---------- Waldbrand ----------
export const blazeFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.blaze; if (!x || !blazeOpen(s)) return;
  const chap = t('blz_place', { date: o.date() }), on = () => s.blaze === x && blazeOpen(s), copy = (): BlazeShot['x'] => ({ kind: x.kind, st: [...x.st], wind: x.wind, round: x.round }), shot = (what: BlazeShot['what'], y: Partial<BlazeShot> = {}): Shot => ({ k: 'blaze', x: copy(), what, drop: [], ...y });
  if (!x.round) {
    let go = false; const pay = blazeCost(s);
    yield { shot: shot('aim', { fresh: true }), chap, text: t('blz_in'), sound: fresh ? 'alarm' : undefined, picks: [{ icon: 'Flame', cls: 'war', label: t('blz_go'), sub: t('blz_go_s', { a: BLAZE_STAB[BLAZE_HOMES] }), go: () => { go = true; } }, { icon: 'Coins', cls: 'quiet', label: t('blz_pay'), sub: t('otg_pay_s', { v: o.fmt(pay) }), off: s.countries[s.player].treasury < pay, go: () => o.run({ t: 'blaze', at: [-1] }) }] };
    if (!go) return;
  }
  while (on()) {
    let at: number[] = [], done = false; const left = BLAZE_ROUNDS - x.round, w = blazeWind(x), then = left > 1 ? blazeWind(x, 1) : w, homes = blazeHomes(x);
    while (!done) {
      let act = false; const burn = blazeNext(x, at);
      yield { shot: shot('aim', { drop: [...at], fresh: !at.length }), chap, text: at.length ? t(oneOf('blz_second', 4, x.round)) : `${t(x.round ? (homes === BLAZE_HOMES ? oneOf('blz_ask', 4, x.round) : 'blz_lost' + homes) : 'blz_first')} ${then === w ? '' : t('blz_turn' + then)}`.trim(), meter: { label: t('blz_rain'), v: Math.round(((BLAZE_ROUNDS - left + 1) / BLAZE_ROUNDS) * 100), text: t(left === 1 ? 'blz_round1' : 'blz_rounds', { n: left }) }, hint: x.round ? undefined : { face: castHtml('otto'), text: t(at.length ? 'blz_tip2' : 'blz_tip1') },
        picks: [...x.kind.map((k, i): Pick => ({ icon: '', bare: true, spot: woodSpot(i), off: k === 1 || x.st[i] > 2, label: t('blz_cell', { a: 'ABCD'[Math.floor(i / BLAZE_W)], b: (i % BLAZE_W) + 1, x: t(x.st[i] ? 'blz_c_fire' : burn.includes(i) ? 'blz_c_smoke' : k === 2 ? 'blz_c_home' : 'blz_c_wood') }), go: () => { act = true; at = at.includes(i) ? at.filter((v) => v !== i) : [...at, i]; done = at.length >= BLAZE_DROPS; } })), { icon: 'Check', cls: 'quiet', label: t('blz_one'), off: !at.length, go: () => { act = done = true; } }] };
      if (!act) return;
    }
    if (!on()) return;
    const drop = shot('drop', { drop: at }), was = homes; o.run({ t: 'blaze', at });
    yield { shot: drop, chap, text: t('blz_drop' + (x.round % 8)), ms: 1900 };
    if (on() && blazeHomes(x) < was) yield { shot: shot('aim', { fresh: true }), chap, text: t(oneOf('blz_oh', 3, blazeHomes(x))), sound: 'boo', ms: 2000 };
  }
  if (s.blaze === x) return;
  const n = blazeHomes(x), rain = x.st.some((v) => v === 1 || v === 2);
  yield { shot: shot('end'), chap, title: t('blz_e' + n), text: `${t(rain ? 'blz_end_rain' : 'blz_end_out')} ${t('blz_t' + n, { a: Math.abs(BLAZE_STAB[n]) })}`, sound: n === BLAZE_HOMES ? 'triumph' : n > 1 ? 'cheer' : 'loss' };
})(), true);

// ---------- Stromausfall ----------
export const outageFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.outage; if (!x || !outageOpen(s)) return;
  const kit = x.kit ? '_1' : '', chap = t('otg_place' + kit, { city: capital(o, s.player), date: o.date() }), on = () => s.outage === x && outageOpen(s), shot = (what: OutageShot['what'], turn?: number): Shot => ({ k: 'outage', kit: x.kit, grid: [...x.grid], what, turn }), max = outageMax(x);
  if (!x.n) {
    let go = false; const pay = outageCost(s);
    yield { shot: shot('dark'), chap, text: t('otg_in' + kit), sound: fresh ? 'alarm' : undefined, picks: [{ icon: kit ? 'Hammer' : 'Lightbulb', label: t('otg_go' + kit), sub: t('otg_go_s' + kit, { a: OUT_STAB[GRID_H] }), go: () => { go = true; } }, { icon: 'Coins', cls: 'quiet', label: t('otg_pay'), sub: t('otg_pay_s', { v: o.fmt(pay) }), off: s.countries[s.player].treasury < pay, go: () => o.run({ t: 'outage', at: -2 }) }] };
    if (!go) return;
  }
  let turn: number | undefined, was = gridLit(x.grid);
  while (on()) {
    const left = max - x.n, lit = gridLit(x.grid), up = lit > was; was = lit; let act = false;
    yield { shot: shot('plan', turn), chap, text: t((!x.n ? 'otg_first' : up ? 'otg_up' + lit : left <= 5 ? 'otg_soon' : !lit && x.n % 6 > 1 ? oneOf('otg_dark', 2, Math.floor((x.n % 6) / 4)) : 'otg_lit' + lit) + kit), sound: up ? 'cheer' : undefined, meter: { label: t('otg_turns'), v: Math.round((left / max) * 100), text: String(left) }, hint: x.n < 3 ? { face: castHtml('emil'), text: t('otg_tip' + kit) } : undefined,
      picks: [...x.grid.map((_, i): Pick => ({ icon: '', bare: true, spot: gridSpot(i), label: t('otg_cell' + kit, { a: 'ABC'[Math.floor(i / 4)], b: (i % 4) + 1 }), go: () => { act = true; turn = i; o.run({ t: 'outage', at: i }); } })), { icon: 'Check', cls: 'quiet', label: t('otg_stop'), sub: t('otg_stop_s' + kit, { n: lit }), off: !x.n, go: () => { act = true; o.run({ t: 'outage', at: -1 }); } }] };
    if (!act) return;
  }
  if (s.outage === x) return;
  const n = gridLit(x.grid), v = OUT_STAB[n];
  if (n === GRID_H) yield { shot: shot('plan', turn), chap, text: t('otg_up3' + kit), sound: 'cheer', ms: 1900 };
  yield { shot: shot('end'), chap, title: t('otg_e' + n + kit), text: t('otg_t' + n + kit, { a: Math.abs(v) }), sound: n === GRID_H ? 'triumph' : n ? 'cheer' : 'loss' };
})(), true);

// ---------- Staatsbankett ----------
export const feastFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.feast; if (!x || !feastOpen(s)) return;
  const site = x.site || '', chap = t('fst_place' + site, { city: capital(o, s.player), date: o.date() }), own = land(s, s.player), lands = Object.fromEntries(x.guests.map((g) => [g, land(s, g)])), wishes = x.wishes, list = wishes.map((w) => wishText(w, o.name)).join(' ');
  let seats: number[] = []; const on = () => s.feast === x && feastOpen(s), shot = (what: FeastShot['what'], y: Partial<FeastShot> = {}): Shot => ({ k: 'feast', site: x.site, own, land: lands, wishes, seats: [...seats], next: what === 'plan' ? seats.length : -1, what, ...y });
  let go = false;
  yield { shot: shot('plan', { next: -1 }), chap, text: t('fst_in' + site), sound: fresh ? 'notify' : undefined, picks: [{ icon: 'Users', label: t('fst_go'), sub: t('fst_go_s', { v: o.fmt(feastCost(s)), a: FEAST_STAB, b: FEAST_THREAT }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('fst_no'), go: () => o.run({ t: 'feast', seats: [] }) }] };
  if (!go) return;
  while (on()) {
    while (seats.length < FEAST_GUESTS - 1) {
      const n = seats.length;
      yield { shot: shot('plan'), chap, text: t('fst_q' + n), hint: { face: castHtml('emil'), text: list }, picks: [...x.guests.map((g): Pick => ({ icon: '', svg: flagHtml(s.countries[g], 'big'), cls: 'num sign chair', label: o.name(g), off: seats.includes(g), go: () => { seats.push(g); } })), { icon: 'RefreshCw', cls: 'num sign chair', label: t('fst_redo'), off: !n, go: () => { seats = [-1]; } }] };
      if (seats[0] === -1) { seats = []; continue; }
      if (seats.length === n) return;
    }
    seats.push(x.guests.find((g) => !seats.includes(g))!);
    const n = feastHits(x, seats); let keep = false;
    yield { shot: shot('plan'), chap, text: t(n === wishes.length ? 'fst_all' : 'fst_some', { n, m: wishes.length }), picks: [{ icon: 'Check', label: t('fst_keep'), go: () => { keep = true; } }, { icon: 'RefreshCw', cls: 'quiet', label: t('fst_redo'), go: () => {} }] };
    if (keep) break;
    seats = [];
  }
  if (!on() || seats.length < FEAST_GUESTS) return;
  const hits = feastHits(x, seats); o.run({ t: 'feast', seats });
  for (let i = 0; i < wishes.length; i++) { const w = wishes[i], ok = !!wishOk(w, seats); yield { shot: shot('dine', { wish: i }), chap, text: t(`fst_${w.k}_${ok ? 1 : 0}${(ok ? w.k === 'pal' : w.k === 'feud') && site ? '_' + site : ''}`, { a: o.name(w.a), b: w.b === undefined ? '' : o.name(w.b) }), sound: ok ? undefined : 'boo', ms: 3600 }; }
  const best = hits === wishes.length;
  yield { shot: shot('end', { hits }), chap, title: t(best ? 'fst_e2' : hits > 1 ? 'fst_e1' : 'fst_e0'), text: t(best ? 'fst_t2' : hits > 1 ? 'fst_t1' : 'fst_t0', { n: hits, m: wishes.length, a: FEAST_STAB, b: FEAST_THREAT }), sound: best ? 'triumph' : hits > 1 ? 'cheer' : 'loss' };
})(), true);

// ---------- Länderspiel ----------
export const kickFilm = (o: Studio, fresh: boolean): Film => reel(cupped(o, 'kick', (function* (): Script {
  const s = o.s(), m = s.kick; if (!m || !kickOpen(s)) return;
  const kit = m.kit ? '_1' : '', c = o.name(m.foe), chap = t('kck_place' + kit, { city: capital(o, s.player), date: o.date() }), own = land(s, s.player), foe = land(s, m.foe), otto = castHtml('otto');
  const shot = (what: KickShot['what'], x: Partial<KickShot> = {}): Shot => ({ k: 'kick', kit: m.kit, me: kickMine(m), lean: kickPlan(m).lean, own, foe, mine: [...m.mine], theirs: [...m.theirs], what, ...x });
  if (!m.mine.length) {
    let go = false;
    yield { shot: shot('aim', { lean: 1 }), chap, text: t(m.kit ? 'kck_open_1' : 'kck_in', { c }), sound: fresh ? 'cheer' : undefined, picks: [{ icon: 'Trophy', label: t('kck_go' + kit), sub: t('kck_go_s', { a: KICK_STAB }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('kck_no'), go: () => o.run({ t: 'kick', at: -1 }) }] };
    if (!go) return;
  }
  while (s.kick === m && kickOpen(s)) {
    const me = kickMine(m), { go, lean } = kickPlan(m), n = m.mine.length + m.theirs.length, late = n >= 6; let at = -1;
    yield { shot: shot('aim'), chap, text: t((me ? 'kck_a' : 'kck_b') + lean + kit), hint: n < 2 || late ? { face: otto, text: t(late ? 'kck_tip3' : me ? 'kck_tip1' + kit : 'kck_tip2' + kit) } : undefined, picks: [0, 1, 2].map((i): Pick => ({ icon: ['ArrowLeft', 'ArrowUp', 'ArrowRight'][i], label: t((me ? 'kck_s' : 'kck_k') + i), spot: goalSpot(i), go: () => { at = i; o.run({ t: 'kick', at: i }); } })) };
    if (at < 0) return;
    const goal = at !== go;
    yield { shot: shot('kick', { me, lean, at: me ? at : go, go: me ? go : at }), chap, text: t((me ? (goal ? 'kck_in_' : 'kck_out_') : goal ? 'kck_got_' : 'kck_save_') + ((n + s.day) % 3) + kit), sound: goal === me ? 'cheer' : 'boo', ms: 3100 };
  }
  if (!kickOver(m)) return;
  const [a, b] = kickScore(m), won = Math.sign(a - b), key = won > 0 ? 'won' : won < 0 ? 'lost' : 'draw';
  yield { shot: shot('end', { won }), chap, title: t('kck_e_' + key, { a, b }), text: t('kck_t_' + key + kit, { c, a: KICK_STAB, m: KICK_MOOD }), sound: won > 0 ? 'triumph' : 'cheer' };
})()), true);

// ---------- Geheimcode knacken ----------
export const cipherFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), x = s.cipher; if (!x || !cipherOpen(s)) return;
  const c = o.name(x.foe), chap = t('cph_place', { date: o.date() }), mara = castHtml('mara'), code = [...x.code], tries = x.tries.map((g) => [...g]), pct = Math.round(CIPHER_FX.dmg! * 100);
  let cur: number[] = []; const shot = (what: CipherShot['what']): Shot => ({ k: 'cipher', code, tries: tries.map((g) => [...g]), cur: [...cur], what });
  if (!tries.length) {
    let go = false;
    yield { shot: shot('aim'), chap, text: t('cph_in', { c }), sound: fresh ? 'notify' : undefined, picks: [{ icon: 'Lock', label: t('cph_go'), sub: t('cph_go_s', { n: CIPHER_TRIES, p: pct, d: CIPHER_FIGHT }), go: () => { go = true; } }, { icon: 'X', cls: 'quiet', label: t('cph_no'), go: () => o.run({ t: 'cipher', g: [] }) }] };
    if (!go) return;
  }
  while (s.cipher === x && cipherOpen(s)) {
    cur = [];
    while (cur.length < CIPHER_LEN) {
      const n = cur.length, left = CIPHER_TRIES - tries.length;
      yield { shot: shot('aim'), chap: `${chap}, ${t(left === 1 ? 'cph_left1' : 'cph_left', { n: left })}`, text: t('cph_pick' + n), hint: { face: mara, text: t(tries.length ? 'cph_rule' : 'cph_tip') }, picks: SIGN_ICON.map((icon, i): Pick => ({ icon, cls: 'num sign', label: t('cph_s' + i), off: cur.includes(i), go: () => { cur.push(i); } })) };
      if (cur.length === n) return;
    }
    if (s.cipher !== x) return;
    const g = cur, m = cipherMarks(code, g), hit = m.filter((v) => v === 2).length, near = m.filter((v) => v === 1).length;
    tries.push(g); cur = []; o.run({ t: 'cipher', g });
    yield { shot: shot('check'), chap, text: hit === CIPHER_LEN ? t('cph_click') : t(hit + near === CIPHER_LEN ? 'cph_mix' : hit + near ? 'cph_part' : 'cph_zero', { n: hit + near }), sound: 'click', ms: 3400 };
  }
  if (cipherMarks(code, tries.at(-1) ?? []).filter((v) => v === 2).length === CIPHER_LEN) {
    yield { shot: shot('open'), chap, title: t('cph_won'), text: t('cph_msg' + ((code[0] + code[1]) % 4)), sound: 'triumph' };
    yield { shot: shot('open'), chap, text: t('cph_gain', { c, p: pct, d: CIPHER_FIGHT }), sound: 'cheer' };
  } else if (tries.length >= CIPHER_TRIES) yield { shot: shot('lost'), chap, title: t('cph_lost'), text: t('cph_lost_t', { s: code.map((i) => t('cph_s' + i)).join(', ') }), sound: 'loss' };
})(), true);

// ---------- Der Maulwurf ----------
export const moleFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(), m = s.mole; if (!m || !moleOpen(s)) return;
  const chap = t('mol_place', { city: capital(o, s.player), date: o.date() }), mara = castHtml('mara'), shot = (x: Partial<Lineup> = {}): Shot => ({ k: 'lineup', ...lineupOf(s), ...x }), who = m.who;
  if (fresh) { yield { shot: shot(), chap, title: t('mol_t'), text: t('mol_in', { c: o.name(m.by) }), sound: 'alarm' }; yield { shot: shot(), chap, text: t('mol_in2') }; }
  while (s.mole === m && m.asked.length < MOLE_ASKS) {
    let ask: MoleClue | '' = '';
    yield { shot: shot(), chap, text: t('mol_q', { n: MOLE_ASKS - m.asked.length }), hint: { face: mara, text: t(m.asked.length ? 'mol_tip2' : 'mol_tip1') }, picks: [
      ...MOLE_CLUES.filter((x) => !m.asked.includes(x)).map((x): Pick => ({ icon: MOLE_ICON[x], label: t('mol_w_' + x), sub: t('mol_q_' + x), go: () => { ask = x; o.run({ t: 'mole', act: 'ask', id: x }); } })),
      ...(m.asked.length ? [] : [{ icon: 'X', cls: 'quiet', label: t('mol_no'), sub: t('mol_no_s'), go: () => o.run({ t: 'mole', act: 'skip' }) }]),
    ] };
    if (!ask || s.mole !== m) return;
    yield { shot: { k: 'question', what: 'one', id: `seen:${ask}${moleSays(s, ask) ? 1 : 0}`, own: land(s, s.player) }, chap, who: { name: t('mol_w_' + ask) }, text: moleSaid(s, ask), sound: 'voice', ms: 4600 };
  }
  if (s.mole !== m) return;
  const left = moleLeft(s), names = m.roles.map((_, i) => suspectName(s, i)), last = shot(); let hit = -1;
  yield { shot: last, chap, text: t('mol_who'), hint: { face: mara, text: left.length > 1 ? t('mol_tip_open') : moleStakes(o) }, picks: names.map((x, i): Pick => ({ icon: 'Search', spot: personSpot(i), off: !left.includes(i), label: x, sub: suspectText(s, i), go: () => { hit = i; o.run({ t: 'mole', act: 'blame', i }); } })) };
  if (hit < 0) return;
  const good = hit === who;
  yield { shot: { ...last, pick: hit, good } as Shot, chap, who: { name: names[hit] }, talk: true, text: t((good ? 'mol_yes_' : 'mol_no_') + m.roles[hit]), sound: good ? 'flash' : 'boo' };
  yield { shot: { ...last, pick: who, good: true } as Shot, chap, title: t(good ? 'mol_yes_t' : 'mol_wrong_t'), text: t(good ? 'mol_yes_s' : 'mol_wrong_s', { c: o.name(m.by), r: names[who] }), sound: good ? 'cheer' : 'loss' };
})(), true);

// ---------- Kurze Filme zu großen Augenblicken ----------
/** Kurzfilm zu einem Ereignis des Spielers, sonst null. */
/** Bilder zu Weltereignissen. */
/** Welche kleine Geschichte eine Stadt beim Verlust erzählt (0: die alte Szene). Kommt sie zurück, geht dieselbe Geschichte gut aus. */
const taleAt = new Map<number, number>();
function taleOf(city: number, back: boolean, day: number): number {
  const old = back ? taleAt.get(city) : undefined, n = old ?? Number(inTurn1(back ? 'tale_b' : 'tale_l', TALES + 1, `${day}|${city}`).slice(6)) % (TALES + 1);
  if (back) taleAt.delete(city); else taleAt.set(city, n); return n;
}
/** Eine Operation zeigt ihr Bild beim ersten Mal und dann höchstens alle 120 Tage */
const opSeen = { game: 0, day: new Map<string, number>() };
function opFresh(s: GameState, op: string): boolean {
  if (opSeen.game !== (s.relSeed ?? 0)) { opSeen.game = s.relSeed ?? 0; opSeen.day.clear(); }
  const last = opSeen.day.get(op); if (last !== undefined && s.day >= last && s.day - last < 120) return false;
  opSeen.day.set(op, s.day); return true;
}
/** Kleine Nachrichten, die ein eigenes Bild bekommen; Geschenke nur beim ersten Mal je Land und höchstens alle 60 Tage */
const gifted = { from: 0, last: -Infinity, seen: new Set<number>() };
/** Post und Besuch: jede Art höchstens alle 60 Tage, sonst wäre bei vielen Nachbarn ständig jemand da */
const courier = { game: 0, day: new Map<string, number>() };
function courierFresh(s: GameState, id: string): boolean {
  if (courier.game !== (s.relSeed ?? 0)) { courier.game = s.relSeed ?? 0; courier.day.clear(); }
  const last = courier.day.get(id); if (last !== undefined && s.day > last && s.day - last < 60) return false;
  courier.day.set(id, s.day); return true;
}
function tiding(s: GameState, e: GameEvent, again = false): { id: TidingId; other?: number; n?: number; good: boolean } | null {
  const p = s.player;
  if (e.type === 'strikeHome' && e.country === p) return { id: 'strike', good: false };
  if (e.type === 'mine') return { id: 'mine', n: e.r, good: true };
  if (e.type === 'base' && e.how === 'ready') return { id: 'base', other: e.host, good: true };
  if (e.type === 'allianceRejected' && e.from === p) return { id: 'refuse', other: e.to, good: false };
  if (e.type === 'revoltQuelled' && e.from === p) return { id: 'calm', good: true };
  if (e.type === 'guarantee' && e.on && (e.of === p || e.by === p)) return { id: 'guard', other: e.of === p ? e.by : e.of, n: e.by === p ? 1 : 0, good: true };
  if (e.type === 'envoy' && e.to === p) return again || courierFresh(s, e.good ? 'hail' : 'scold') ? { id: e.good ? 'hail' : 'scold', other: e.from, n: turnAt(e.good ? 'tid_hail' : 'tid_scold', e.good ? 6 : 5, `${s.day}|${e.from}`), good: e.good } : null;
  if (e.type === 'tribute' && (e.from === p || e.to === p)) { const n = e.from === p ? 0 : 1, id = e.paid ? 'due' : 'nodue'; return again || courierFresh(s, id + n) ? { id, other: n ? e.from : e.to, n, good: e.paid === !n } : null; }
  if (e.type === 'subsidy' && (e.by === p || e.to === p)) { const n = e.to === p ? 1 : 0; return again || courierFresh(s, 'aid' + n) ? { id: 'aid', other: n ? e.by : e.to, n, good: true } : null; }
  if (e.type === 'incited' && (e.by === p || e.target === p)) { const n = e.by === p ? 0 : 1; return again || courierFresh(s, 'stir' + n) ? { id: 'stir', other: n ? e.by : e.target, n, good: !n } : null; }
  if (e.type === 'neutral' && e.on && e.country === p) return { id: 'neutral', good: true };
  if (e.type === 'mission') return { id: 'task', n: Math.floor(s.day) % 3, good: true };
  if (e.type === 'treatyEnd' && e.on === p) return { id: 'lighter', other: e.by, good: true };
  if (e.type === 'loan' && (e.a === p || e.b === p)) {
    const mine = e.b === p, other = mine ? e.a : e.b;
    if (e.how === 'new') return { id: 'loan', other, n: mine ? 0 : 1, good: true };
    if (e.how === 'done') return { id: 'settled', other, n: mine ? 0 : 1, good: true };
    if (e.how === 'forgive') return { id: 'waive', other, n: mine ? 0 : 1, good: true };
    if (e.how === 'default' && !mine) return { id: 'lost', other, good: false };
  }
  if (e.type === 'relationsImproved' && e.a === p) {
    if (again) return { id: 'gift', other: e.b, n: gifted.seen.has(e.b) ? [...gifted.seen].indexOf(e.b) % 4 : e.b % 4, good: true };
    if (gifted.from !== (s.relSeed ?? 0) || s.day < gifted.last) { gifted.from = s.relSeed ?? 0; gifted.last = -Infinity; gifted.seen.clear(); }
    if (gifted.seen.has(e.b) || s.day - gifted.last < 60) return null;
    const n = gifted.seen.size % 4; gifted.seen.add(e.b); gifted.last = s.day; return { id: 'gift', other: e.b, n, good: true };
  }
  return null;
}
export function shortFilm(o: Studio, e: GameEvent): Film | null {
  const s = o.s(), p = s.player;
  if (e.type === 'saga') return e.how === 'end' && o.win ? reel(sagaEnding(o)) : null;
  if (e.type === 'victory' && s.saga?.end) return null; // das Ende der Geschichte lief schon
  /** Bild zu einem großen Augenblick (hourart.ts), other: das andere Land darin */
  const hour = (id: string, other = -1): Shot => ({ k: 'question', what: 'one', id: 'hour:' + id, own: land(s, p), foe: s.countries[other] ? land(s, other) : undefined });
  const open = (id: string, other = -1): Shot => ({ ...hour(id, other), id: 'open:' + id } as Shot);
  const long1 = (id: 'a' | 'l' | 'v', n: number, other = -1, photo?: Shot): Shot => ({ k: 'longnight', photo, id: `${id}${n}` as LongNightId, own: land(s, p), other: s.countries[other] ? land(s, other) : undefined }); // longnight.ts
  const extra = (head: string, of: Shot): Shot => ({ k: 'extra', name: t('xb_name'), head, of });
  const moment = (kind: 'w' | 'p' | 'a', c: number): { shot: Shot; say: string } => { const id = freshMoment(kind, s.day, c); return { shot: { k: 'moment', id, own: land(s, p), other: land(s, c) }, say: t('mom_' + id, { c: o.name(c) }) }; };
  if (e.type === 'war' && (e.a === p || e.b === p)) { const c = e.a === p ? e.b : e.a; return reel((function* (): Script {
    const g = globe(s, e.a, e.b), m = moment('w', c);
    yield { shot: m.shot, text: m.say, ms: long(m.say), sound: 'alarm' };
    yield { shot: g, title: t('fw_title', { c: o.name(c) }), text: t(inTurn(e.a === p ? 'fw_us' : 'fw_them', 4, `${s.day}|${c}`), { c: o.name(c) }), ms: 5200, sound: 'war' };
    const n = turnAt('fdy_', FIRST_DAYS, `${s.day}|${c}`), say = t(n ? 'fdy_' + n : 'fw_line'); // zu Hause oder an der Front (firstday.ts)
    yield { shot: n ? { k: 'firstday', id: `f${n}` as FirstDayId, own: land(s, p) } : { k: 'scene', kind: o.warScene(e.a, e.b) }, text: say, ms: Math.max(3600, long(say)), sound: n ? 'notify' : 'battle' };
  })()); }
  // Als Dauer zählt nur der Kriegsbeginn, denn der Friede selbst steht auch schon in der Chronik
  if (e.type === 'peace' && (e.a === p || e.b === p)) { const c = e.a === p ? e.b : e.a, days = s.chronicle?.filter((x) => x.key.startsWith('ev_war') && ((x.ids.a === c && x.ids.b === p) || (x.ids.a === p && x.ids.b === c))).at(-1)?.day; return reel((function* (): Script {
    const m = moment('p', c), hush = turnAt('fp_hush', 5, `${c}|${s.day}`), say = `${t(hush ? 'fp_hush' + hush : 'fp_1')} ${m.say}`; yield { shot: m.shot, text: say, ms: long(say), sound: 'peace' };
    const at = inTurn1('sgn_', SIGNINGS + 1, `${s.day}|${c}`), n = Number(at.slice(4)), said = n > SIGNINGS ? t(inTurn('fp_sign', 4, `${s.day}|${c}`)) : t(at); // jedes Mal ein anderer Ort, zuletzt das Papier in Großaufnahme
    yield { shot: n > SIGNINGS ? { k: 'paper', a: land(s, p), b: land(s, c) } : { k: 'signing', n, a: land(s, p), b: land(s, c) }, text: said, ms: Math.max(5000, long(said)) };
    const lasted = days === undefined ? 0 : s.day - days, key = lasted > 1 ? inTurn('fp_2', 7, `${s.day}|${c}`) : inTurn('fp_3', 3, `${s.day}|${c}`), end = t(key, { n: lasted }); // zum Satz gehört sein Bild, nur fp_2 und fp_3 zeigen den Händedruck
    yield { shot: key.length > 4 ? { k: 'daybreak', id: `p${key.slice(3)}` as DaybreakId, own: land(s, p), other: land(s, c) } : { k: 'deal', host: land(s, p), guest: land(s, c) }, title: t('fp_title', { c: o.name(c) }), text: end, ms: Math.max(5000, long(end)), sound: 'flash' };
  })()); }
  if (e.type === 'finale' && e.how === 'open') return reel((function* (): Script {
    yield { shot: globe(s, p, p, true), title: t('fz'), text: t('ff_open', { c: o.name(p) }), ms: 5200, sound: 'triumph' };
    yield { shot: { k: 'podium', host: land(s, p), crowd: 74, war: false }, text: t('ff_open2'), ms: 4200 };
  })());
  if (e.type === 'finale' && e.how === 'strike') { const foe = s.finale?.foes?.[0] ?? -1; return foe < 0 ? null : reel((function* (): Script {
    yield { shot: globe(s, foe, p), title: t('bl_fz_strike'), text: t('ff_strike'), ms: 5200, sound: 'alarm' };
    yield { shot: grand(s, 'laststand'), text: t('ff_strike2'), ms: 4000, sound: 'battle' };
  })()); }
  if (e.type === 'finale' && e.how === 'won' && e.path) { const path = e.path, top = ranking(s).find((x) => x.id !== p)?.id ?? p; return reel((function* (): Script {
    yield { shot: path === 'pact' ? { k: 'paper', a: land(s, p), b: land(s, top) } : grand(s, path === 'war' ? 'warwon' : 'goldwon'), score: 'end', text: t('ff_' + path), ms: 5400, sound: 'cheer' };
    yield { shot: rally(s, p, 100), text: t('ff_won'), ms: 4200, sound: 'cheer' };
    yield { shot: globe(s, p, p, true), title: t(`fz_${path}_age`), text: t('ff_last'), ms: 5400, sound: 'triumph' };
  })()); }
  if (e.type === 'victory' && e.won && s.countries[p].alive) return reel((function* (): Script {
    yield { shot: rally(s, p, 99), score: 'end', text: t('fg_1', { date: o.date() }), ms: 4600, sound: 'cheer' };
    yield { shot: globe(s, p, p, true), title: t('fg_title'), text: t('fg_2', { c: o.name(p) }), ms: 5200, sound: 'triumph' };
    yield* farewell(o);
  })());
  if (e.type === 'exile' && e.what === 'start' && s.flee) return fleeFilm(o, true);
  if (e.type === 'exile' && e.what === 'start') return reel((function* (): Script {
    yield { shot: grand(s, 'fallen'), text: t('fx_1', { c: o.name(p) }), ms: 4600, sound: 'loss' };
    yield { shot: { k: 'leave', guest: land(s, p) }, title: t('fx_title'), text: t('fx_2'), ms: 5600 };
  })());
  if (e.type === 'allianceFormed' && (e.a === p || e.b === p)) { const c = e.a === p ? e.b : e.a; return reel((function* (): Script {
    yield { shot: { k: 'paper', a: land(s, p), b: land(s, c) }, text: t(inTurn('fa_1', 3, `${s.day}|${c}`), { c: o.name(c) }), ms: 5000 };
    const m = moment('a', c), say = `${m.say} ${t('fa_2')}`; yield { shot: m.shot, title: t('fa_pact', { c: o.name(c) }), text: say, ms: long(say), sound: 'cheer' };
  })()); }
  if (e.type === 'vassalized' && (e.overlord === p || e.vassal === p)) { const c = e.vassal === p ? e.overlord : e.vassal, up = e.overlord === p; return reel((function* (): Script {
    yield { shot: { k: 'paper', a: land(s, e.overlord), b: land(s, e.vassal) }, title: t(up ? 'fu_title' : 'fu_title_us', { c: o.name(c) }), text: t(up ? 'fu_1' : 'fu_1_us', { c: o.name(c) }), ms: 5400, sound: up ? 'triumph' : 'loss' };
  })()); }
  if (e.type === 'capital' && e.by === p) return reel((function* (): Script {
    yield { shot: grand(s, 'capfall'), text: t('fc_1', { city: capital(o, e.country, e.cell) }), ms: 3200, sound: 'battle' };
    const n = turnAt('cqs_c', HALLS, `${s.day}|${e.country}`), say = t(n ? 'cqs_c' + n : 'fc_2', { c: o.name(e.country) });
    yield { shot: n ? conquest(s, `c${n}` as ConquestId, e.country, hour('throne', e.country)) : hour('throne', e.country), title: capital(o, e.country, e.cell), text: say, ms: Math.max(4400, long(say)), sound: 'triumph' };
  })());
  if (e.type === 'capital' && e.country === p) return reel((function* (): Script {
    yield { shot: grand(s, 'retreat', e.by), title: t('fc_1', { city: capital(o, p, e.cell) }), text: t(inTurn('fc_us', 2, `${s.day}|${e.by}`).replace('fc_us1', 'fc_us3')), ms: 5000, sound: 'alarm' };
    const n = turnAt('ln_l', NIGHTS, `${s.day}|${e.by}`), say = t(n ? 'ln_l' + n : inTurn('fc_us2', 3, s.day));
    yield { shot: n ? long1('l', n, e.by, hour('fled')) : hour('fled'), text: say, ms: Math.max(4200, long(say)) };
  })());
  if (e.type === 'space' && (e.how === 'first' || e.how === 'second')) { const i = Math.min(3, e.stage), id = ['sat', 'human', 'lab', 'moon'][i]; return reel((function* (): Script {
    yield { shot: grand(s, 'count'), text: t('fr_1'), ms: 2800, sound: 'jet' };
    if (i === 3 && o.s().lander) { yield { shot: grand(s, 'fly'), text: t('fr_fly'), ms: 3400 }; return; } // gelandet wird von Hand (landFilm)
    if (i !== 3) yield { shot: grand(s, 'breath'), text: t('fr_2'), ms: 3000 };
    yield { shot: i === 3 ? grand(s, 'moon') : { k: 'liftoff', id: `o_${id}` as LiftId, color: s.countries[p].color }, title: t('bl_rf_' + id), text: t('bl_rf_' + e.how), ms: 5000, sound: 'cheer' };
  })()); }
  if (e.type === 'vote' && (e.how === 'strong' || e.how === 'narrow' || e.how === 'lost')) { const how = e.how, own = land(s, p), v = o.fmt(e.v); return reel((function* (): Script {
    const shot: Shot = { k: 'ballot', own, share: e.v, you: t('fm_you'), rest: t('fw_rest') };
    yield { shot, chap: t('fw_studio', { date: o.date() }), text: t(inTurn('fw_count', 3, s.day)), ms: 5300, sound: 'flash' };
    yield { shot, chap: t('fw_studio', { date: o.date() }), title: t(how === 'lost' ? 'fw_lost_t' : 'bl_vote', { v }), text: t(how === 'lost' ? 'fw_lost' : inTurn('fw_' + how, 3, s.day), { v }), ms: 5000, sound: how === 'lost' ? 'loss' : 'cheer' };
    const n = turnAt('ln_v', NIGHTS, `${s.day}`), say = t(n ? 'ln_v' + n : 'fw_after');
    if (how !== 'lost') yield { shot: n ? long1('v', n) : rally(s, p, how === 'strong' ? 98 : 62), text: say, ms: Math.max(3800, long(say)) };
  })()); }
  if (e.type === 'beach' && e.how === 'hit') return reel((function* (): Script {
    const boat: Shot = { k: 'ramp', own: land(s, p), foe: land(s, e.foe) }, tag = `${s.day}|${e.foe}`, n = turnAt('ash_a', LANDINGS, tag), say = n ? `${t('ash_a' + n)} ${t('ash_hold')}` : t('fb_beach_s'); // Jede Landung endet mit einem anderen Bild (ashore.ts)
    yield { shot: boat, text: t(inTurn('fb_boat', 3, tag)), ms: 3200, sound: 'jet' };
    yield { shot: boat, text: t(inTurn('fb_ramp', 3, tag), { c: o.name(e.foe) }), ms: 4600, sound: 'battle' };
    yield { shot: n ? { k: 'ashore', id: `a${n}` as AshoreId, land: land(s, p) } : grand(s, 'beach'), title: t('fb_beach'), text: say, ms: Math.max(4400, long(say)), sound: 'war' };
  })());
  if (e.type === 'polar' && (e.how === 'pole' || e.how === 'second')) { const how = e.how; return reel((function* (): Script {
    yield { shot: grand(s, 'southpole'), text: t('fi_1'), ms: 4200 };
    yield { shot: hour(how === 'pole' ? 'pole' : 'late', e.foe), title: t('bl_pl_' + how), text: t(`bl_pl_${how}_s`, { c: o.name(e.foe) }), ms: 4800, sound: how === 'pole' ? 'triumph' : 'loss' };
  })()); }
  if (e.type === 'strike' && e.kind === 'nuke' && !e.shot && (e.by === p || e.on === p)) return reel((function* (): Script {
    yield { shot: globe(s, e.by, e.on), text: t(e.on === p ? 'fk_in' : 'fk_out', { c: o.name(e.on === p ? e.by : e.on) }), ms: 4600, sound: 'alarm' };
    yield { shot: grand(s, 'after'), title: t('bl_nuke', { c: o.name(e.on) }), text: t('fk_after'), ms: 5600, sound: 'battle' };
  })());
  if (e.type === 'resolution' && (e.target < 0 || s.countries[e.target].alive)) { const m = motionName(e.kind, e.target, o.name), us = e.target === p && e.kind === 'sanction', chap = t('fe_council', { date: o.date() }), labels = [t('fe_yes'), t('fe_no')] as const, way = turnAt('fe_poll', POLLS, `${s.day}|${e.kind}|${e.target}`), shot: Shot = way ? { k: 'poll', id: `p${way}` as PollId, yes: e.yes, labels } : { k: 'council', yes: e.yes, labels }; return reel((function* (): Script {
    yield { shot, chap, text: `${t(way ? 'pol_p' + way : inTurn(us ? 'fe_vote_us' : 'fe_vote', us ? 3 : 5, s.day))} ${m}.`, ms: 5600, sound: 'flash' };
    const n = turnAt('vd_no', NOES - 1, `${s.day}|${e.kind}|${e.target}`) + 1, alt = e.passed && !us ? turnAt('vd_' + e.kind, DECREES[e.kind].length, `${s.day}|${e.target}`) : 0, say = us ? t(inTurn(e.passed ? 'fe_us_bad' : 'fe_us_ok', 3, `${s.day}|${e.kind}`)) : t(e.passed ? 'vd_' + e.kind + (alt || '') : 'vd_no' + n, { c: e.target >= 0 ? o.name(e.target) : '' }); // was sich jetzt ändert (verdict.ts)
    yield { shot: { k: 'verdict', id: e.passed ? e.kind : `no${us ? 3 : n}` as VerdictId, alt, own: land(s, p), other: e.target >= 0 ? land(s, e.target) : undefined }, chap, title: t(e.passed ? 'fe_passed' : 'fe_failed'), text: say, ms: Math.max(4800, long(say)), sound: us && e.passed ? 'loss' : 'cheer' };
  })()); }
  if (e.type === 'revolt' && e.from === p) return reel((function* (): Script {
    const n = turnAt('ash_u', UPROARS, `${s.day}|${e.country}`), say = t(n ? 'ash_u' + n : 'fe_rv1');
    yield { shot: n ? { k: 'ashore', id: `u${n}` as AshoreId, land: land(s, e.country) } : grand(s, 'riot', e.country), text: say, ms: Math.max(4000, long(say)), sound: 'alarm' };
    yield { shot: hour('rise', e.country), title: t('fe_rv_t', { c: o.name(e.country) }), text: t(inTurn('fe_rv2_', 3, `${s.day}|${e.country}`).replace(/2_$/, '2'), { c: o.name(e.country) }), ms: 5400, sound: 'war' };
  })());
  if (e.type === 'eliminated' && e.by === p && e.country !== p) return reel((function* (): Script {
    const n = turnAt('cqs_e', EXITS, `${s.day}|${e.country}`), m = turnAt('cqs_m', MAPS, `${s.day}|${e.country}`), one = t(n ? 'cqs_e' + n : 'fe_el1', { c: o.name(e.country) }), two = t(m ? 'cqs_m' + m : 'fe_el2');
    yield { shot: n ? conquest(s, `e${n}` as ConquestId, e.country) : { k: 'leave', guest: land(s, e.country) }, text: one, ms: Math.max(5200, long(one)) };
    yield { shot: m ? conquest(s, `m${m}` as ConquestId, e.country, hour('eraser')) : hour('eraser'), title: t('fe_el_t', { c: o.name(e.country) }), text: two, ms: Math.max(5000, long(two)), sound: 'triumph' };
  })());
  if (e.type === 'crisis') { const kind = e.kind, won = e.phase === 'won', us = kind === 'hegemon' && e.arg === p; return reel(e.phase === 'start' ? (function* (): Script {
    yield { shot: kind === 'hegemon' && e.arg >= 0 && !us ? globe(s, e.arg, p) : grand(s, kind === 'climate' ? 'flood' : kind === 'hegemon' ? 'against' : 'uprising'), chap: t('fe_live', { date: o.date() }), title: t('cr_' + kind), text: t(us ? 'fe_cr_us' : 'fe_cr_' + kind, { c: e.arg >= 0 ? o.name(e.arg) : '' }), ms: 6200, sound: 'alarm' };
    yield { shot: poster(s, 'roundtable'), chap: t('fe_live', { date: o.date() }), text: t('fe_cr_all'), ms: 4800 };
  })() : (function* (): Script {
    yield { shot: won ? hour('world') : grand(s, 'toolate'), chap: t('fe_live', { date: o.date() }), title: t('cr_' + kind), text: t(won ? 'fe_cr_won' : 'fe_cr_lost'), ms: 5400, sound: won ? 'triumph' : 'loss' };
  })()); }
  if (e.type === 'worldEvent' && e.on) { const cont = e.continent ? t('cont_' + e.continent) : '', pic = (n: 1 | 2): Shot => (poster(s, e.kind + n)); return `poster:${e.kind}1` in POSTER_ART ? reel((function* (): Script {
    yield { shot: extra(t('ev_world_' + e.kind, { cont }).split(':')[0], pic(1)), chap: t('fe_live', { date: o.date() }), text: t(inTurn('fe_news', 4, `${s.day}|${e.kind}`)), ms: 4200, sound: 'flash' };
    yield { shot: pic(2), chap: t('fe_live', { date: o.date() }), text: t('ev_world_' + e.kind, { cont }), ms: 6600 };
  })()) : null; }
  if (e.type === 'ambition' && e.phase === 'won' && e.id) return reel((function* (): Script {
    yield { shot: grand(s, 'smile'), text: t('fe_am1'), ms: 3800, sound: 'triumph' };
    yield { shot: hour('summit'), title: t('an_' + e.id), text: t('bl_ambition'), ms: 5000, sound: 'cheer' };
  })());
  if (e.type === 'era' && (e.what === 'legacy' || (e.what === 'title' && e.country === p))) return reel((function* (): Script {
    yield { shot: globe(s, p, p, true), text: t('fe_er1'), ms: 4200 };
    yield { shot: hour(e.what === 'legacy' && e.place > 1 ? (e.place > 2 ? 'cup3' : 'cup2') : 'cup1'), title: e.what === 'legacy' ? t('bl_era', { id: t('er_' + e.id) }) : t('bl_title', { id: t('er_' + e.id) }), text: e.what === 'legacy' ? t('bl_eraText', { n: e.place }) : t('bl_titleText'), ms: 5600, sound: 'triumph' };
  })());
  if (e.type === 'rival' && e.on && e.to === p && s.day > 30 && s.stats[p].neighbors.includes(e.from)) return reel((function* (): Script {
    yield { shot: rally(s, e.from, 70, true), text: t(inTurn('fe_ri', 4, `${s.day}|${e.from}`).replace(/^fe_ri$/, 'fe_ri4'), { c: o.name(e.from) }), ms: 5000, sound: 'alarm' };
    yield { shot: hour('rival', e.from), title: t('bl_rival', { c: o.name(e.from) }), text: t(inTurn('bl_rivalText', 3, `${s.day}|${e.from}`)), ms: 5800 };
  })());
  // Zwei Einstellungen: erst was man sieht, dann was es bedeutet
  const pair = (one: Shot, say: string, two: Shot, title: string, text: string, sound: Beat['sound'], first?: Beat['sound']): Film => reel((function* (): Script {
    yield { shot: one, text: say, ms: long(say), sound: first };
    yield { shot: two, title, text, ms: long(text), sound };
  })());
  const stand = (war = false): Shot => rally(s, p, 94, war);
  if (e.type === 'found' && (e.how === 'new' || e.how === 'done' || e.how === 'seat')) return pair(e.how === 'seat' ? { k: 'tiding', id: 'move', own: land(s, p) } : poster(s, e.how === 'new' ? 'camp' : 'train'), t('fv_found_' + e.how), e.how === 'done' ? poster(s, 'skycity') : grand(s, e.how === 'seat' ? 'smile' : 'cranesoff'), t('bl_nc_' + e.how, { city: s.cities![e.city][lang()] }), t(`bl_nc_${e.how}_s`), 'triumph');
  if (e.type === 'strait' && (e.how === 'got' || e.how === 'lost' || e.how === 'shut')) return pair(grand(s, 'strait_' + e.how, e.by), t('fv_strait_' + e.how), e.how === 'got' || e.by < 0 ? poster(s, 'canal') : globe(s, e.by, p), t('sz_' + e.id), t('bl_sz_' + e.how, { c: e.by >= 0 ? o.name(e.by) : '' }), e.how === 'got' ? 'cheer' : 'loss');
  if (e.type === 'tech' && e.country === p && !s.cogs && PREMIERES[e.tech]) { const n = e.tech === 'nuclear' ? 0 : turnAt('prm_in', 11, `${s.day}|${e.tech}`), shot = (what: 'veil' | 'show'): Shot => ({ k: 'premiere', what, id: e.tech, own: land(s, p), act: n > 3 ? n - 3 : undefined }); return pair(shot('veil'), t(e.tech === 'nuclear' ? 'prm_in_x' : 'prm_in' + n), shot('show'), t('tech_' + e.tech), t('prm_' + e.tech), e.tech === 'nuclear' ? 'war' : 'cheer', 'curtain'); }
  if (e.type === 'coal' && e.how === 'broken') return pair(globe(s, p, p, true), t('fv_coal'), hour('apart'), t('bl_coal'), t('bl_coal_s'), 'triumph');
  if (e.type === 'frost' && (e.how === 'start' || e.how === 'won')) return pair(grand(s, e.how === 'won' ? 'thaw' : 'snow'), t('fv_frost_' + e.how), e.how === 'won' ? hour('spring') : poster(s, 'frost'), t('bl_fr_' + e.how), t(`bl_fr_${e.how}_s`, { own: o.fmt(e.own ?? 0), foe: o.fmt(e.foe ?? 0) }), e.how === 'won' ? 'cheer' : 'alarm');
  if (e.type === 'cold' && e.how === 'hot' && s.cold) { const [a, b] = s.cold.lead; return pair(globe(s, a, b), t('fv_cold_hot', { a: o.name(a), b: o.name(b) }), grand(s, 'worldwar'), t('co_100'), t('ev_co_hot'), 'war', 'alarm'); }
  if (e.type === 'cold' && e.how === 'brink') return pair(extra(t('fv_cold_brink_t'), stand(true)), t('fv_cold_brink'), hour('brink', s.cold?.lead.find((c) => c !== p)), t('fv_cold_brink_t'), t('ev_co_brink'), 'alarm', 'flash');
  if (e.type === 'cold' && e.how === 'fall' && e.on >= 0) return pair({ k: 'leave', guest: land(s, e.on) }, t('fv_cold_fall', { c: o.name(e.on) }), hour('wall'), t('fv_cold_fall_t'), t('ev_co_fall', { b: t(s.countries[e.on].tag === WEST[0] ? 'co_west' : 'co_east') }), e.on === p ? 'loss' : 'triumph');
  if (e.type === 'strike' && e.kind === 'nuke' && e.shot && (e.by === p || e.on === p)) return pair(globe(s, e.by, e.on), t(e.on === p ? 'fk_in' : 'fk_out', { c: o.name(e.on === p ? e.by : e.on) }), grand(s, 'shot'), t('bl_nukeShot', { c: o.name(e.on) }), t(e.on === p ? 'bl_nukeShotUs' : 'bl_nukeShotThem', { c: o.name(e.by) }), e.on === p ? 'cheer' : 'loss', 'alarm');
  if (e.type === 'ring' && e.how === 'out') return pair(extra(t('bl_rg_out'), poster(s, 'warplan')), t('fv_ring_out', { c: o.name(e.foe) }), globe(s, e.foe, p), t('bl_rg_out'), t('bl_rg_out_s', { c: o.name(e.foe), m: e.by === undefined ? '' : o.name(e.by) }), 'alarm', 'flash');
  if (e.type === 'cold' && e.how === 'thaw') return pair(open('plane'), t('fv_cold_thaw'), hour('thaw'), t('co_0'), t('ev_co_thaw'), 'cheer'); // s.cold ist hier schon gelöscht
  if (e.type === 'ring' && (e.how === 'strike' || e.how === 'won')) { const n = { c: o.name(e.foe), m: e.by === undefined ? '' : o.name(e.by) }; return pair(e.how === 'strike' ? globe(s, p, e.foe) : { k: 'leave', guest: land(s, e.foe) }, t('fv_ring_' + e.how, n), grand(s, e.how === 'strike' ? 'allies' : 'warwon'), t('bl_rg_' + e.how, n), t(`bl_rg_${e.how}_s`, n), e.how === 'strike' ? 'war' : 'triumph'); }
  if (e.type === 'finale' && e.how === 'lost') return pair(stand(true), t('fv_lost'), hour('slip'), t('bl_fz_lost'), t('bl_fz_lost_s'), 'loss');
  if (e.type === 'beach' && (e.how === 'held' || e.how === 'lost' || e.how === 'fail')) return pair(e.how === 'fail' ? grand(s, 'heavysea') : { k: 'battle', at: 4, own: land(s, p), foe: land(s, e.foe), share: e.how === 'held' ? 0.8 : 0.2 }, t('fv_beach_' + e.how), hour(e.how === 'held' ? 'held' : 'wet'), t('bl_bh_' + e.how, { city: beachName({ s, lang: lang() }, e.cell) }), t(`bl_bh_${e.how}_s`), e.how === 'held' ? 'triumph' : 'loss', 'battle');
  if (e.type === 'polar' && (e.how === 'lost' || e.how === 'fail')) return pair(grand(s, e.how === 'lost' ? 'pole_lost' : 'pole_silent', e.foe), t('fv_polar_' + e.how, { c: o.name(e.foe) }), e.how === 'lost' ? globe(s, e.foe, e.foe, true) : poster(s, 'polar'), t('bl_pl_' + e.how, { c: o.name(e.foe) }), t(`bl_pl_${e.how}_s`, { c: o.name(e.foe) }), 'loss');
  if (e.type === 'league' && e.phase === 'union' && e.by === p) return pair({ k: 'deal', host: land(s, p), guest: land(s, e.country) }, t('fv_union', { c: o.name(e.country) }), hour('union', e.country), t('bl_union', { c: o.name(e.country) }), t('bl_unionText'), 'triumph');
  if (e.type === 'league' && e.phase === 'found' && leagueOf(s, p) && leagueOf(s, p) === leagueOf(s, e.by)) return pair(open('hands'), t('fv_league'), hour('league'), t('lgName', { c: o.name(e.by) }), t('bl_league'), 'cheer');
  if (e.type === 'feud' && (e.how === 'calm' || e.how === 'stood' || e.how === 'bond' || (e.how === 'lure' && e.by !== undefined))) {
    const n = { c: o.name(e.foe), h: e.by === undefined ? '' : o.name(e.by) }, good = e.how !== 'lure';
    return pair(e.how === 'calm' || e.how === 'bond' ? open(e.how === 'calm' ? 'retreat' : 'deal', e.foe) : e.how === 'stood' ? { k: 'leave', guest: land(s, e.foe) } : { k: 'deal', host: land(s, e.foe), guest: land(s, e.by!) }, t('fv_feud_' + e.how, n), e.how === 'calm' || e.how === 'bond' ? hour('calm', e.foe) : e.how === 'stood' ? stand() : globe(s, e.foe, p), t(`fv_feud_${e.how}_t`, n), t('ev_fe_' + e.how, n), good ? 'cheer' : 'alarm');
  }
  if (e.type === 'proxy' && (e.how === 'kept' || e.how === 'broken' || e.how === 'cut')) {
    const n = { c: o.name(e.foe), b: o.name(e.by) };
    return pair(e.how === 'kept' ? open('deal', e.by) : e.how === 'cut' ? open('fog') : { k: 'leave', guest: land(s, e.by) }, t('fv_px_' + e.how, n), e.how === 'kept' ? hour('kept', e.by) : e.how === 'cut' ? poster(s, 'order_gold') : globe(s, e.by, e.foe), t(`fv_px_${e.how}_t`), t('ev_px_' + e.how, n), e.how === 'broken' ? 'alarm' : 'cheer');
  }
  const turn = turnOf({ p, name: o.name, fmt: o.fmt, city: (i) => s.cities?.[i]?.[lang()] ?? '', ours: (i) => { const x = s.cities?.[i]; return !!x && s.core[x.cell] === p && x.pop >= CAPTURE_POP; }, deal: (a, b) => ({ k: 'deal', host: land(s, a), guest: land(s, b) }), leave: (c) => ({ k: 'leave', guest: land(s, c) }), globe: (a, b) => globe(s, a, b), stand: (c) => rally(s, c, 94), hour, open, extra, poster: (kind) => poster(s, kind), grand: (id, foe) => grand(s, id, foe) }, e);
  const again = (id: string): string => (turnAt('rbn_' + id, 1, JSON.stringify(e) + s.day) ? id + '_2' : id); // zweite Fassung aus ribbonb.ts
  const ribbon = (what: RibbonShot['what'], id: string, other?: number): Shot => ({ k: 'ribbon', what, id, own: land(s, p), other: other === undefined ? undefined : land(s, other) });
  if (turn?.key === 'ally' && e.type === 'allianceBroken') turn.one = ribbon('show', 'broken', e.a === p ? e.b : e.a); else if (turn?.key === 'annex') turn.two = ribbon('show', 'annexed'); else if (turn?.key === 'pocket') turn.two = ribbon('show', 'pocket');
  if (e.type === 'cityBuilt' && e.country === p && s.cities?.[e.city]) { const n = Math.min(3, e.level), city = s.cities[e.city][lang()], b = again(e.b); return pair(ribbon('cut', e.b), t('rbn_cut' + ((e.city + e.level) % 4)), ribbon('show', b), t('rbn_t', { b: t('b_' + e.b), city }), t(`rbn_${b}`) + (n > 1 ? ' ' + t('rbn_lv' + n) : ''), 'cheer', 'curtain'); }
  if (e.type === 'project' && e.country === p && e.done) return pair(ribbon('cut', 'p_' + e.project), t('rbn_big'), ribbon('show', 'p_' + e.project), t('proj_' + e.project), t('rbn_p_' + e.project), 'triumph', 'curtain');
  if (e.type === 'trade' && e.on && (e.a === p || e.b === p)) { const c = e.a === p ? e.b : e.a, id = again('r' + e.r), text = t('rbn_' + id.replace('r-1', 'pact')), get = e.b === p; return reel((function* (): Script { yield { shot: ribbon('show', id, c), title: t('rbn_deal', { c: o.name(c) }), text: e.r < 0 ? text : `${t(get ? 'rbn_in' : 'rbn_out', { x: t('res_' + e.r) })} ${text}`, sound: 'cheer', ms: long(text) + 1200 }; })()); }
  if (e.type === 'promoted' && e.by === undefined) { const text = t('rbn_medal'); return reel((function* (): Script { yield { shot: ribbon('show', 'promoted'), title: e.name, text, sound: 'triumph', ms: long(text) }; })()); }
  if (turn) {
    const tale = e.type === 'cityTaken' && (turn.key === 'cityLost' || turn.key === 'cityBack') ? taleOf(e.city, turn.key === 'cityBack', s.day) : 0;
    if (e.type === 'cityTaken' && (turn.key === 'cityLost' || turn.key === 'cityBack')) { // zuletzt jedes Mal ein anderer Morgen danach (daybreak.ts), 0: die bisherige Szene
      const x = turn.key === 'cityLost' ? 'x' : 'y', n = turnAt('dy_' + x, DAWNS, `${s.day}|${e.city}`);
      if (n) return pair(tale ? { k: 'tale', back: x === 'y', n: tale, own: land(s, p) } : turn.one, tale ? t(`tale_${x === 'y' ? 'b' : 'l'}${tale}`) : t(inTurn(`tw_${turn.key}_1`, 3, `${s.day}|${e.city}`), turn.n), { k: 'daybreak', id: `${x}${n}` as DaybreakId, own: land(s, p), other: land(s, x === 'x' ? e.by : e.from), photo: turn.two }, t(`tw_${turn.key}_t`, turn.n), t(`dy_${x}${n}`, turn.n), turn.sound, turn.first);
    }
    if (tale) return pair({ k: 'tale', back: turn.key === 'cityBack', n: tale, own: land(s, p) }, t(`tale_${turn.key === 'cityBack' ? 'b' : 'l'}${tale}`), turn.two, t(`tw_${turn.key}_t`, turn.n), t(inTurn(`tw_${turn.key}_2`, 3, `${s.day}|${tale}`), turn.n), turn.sound, turn.first);
    const many = ['cityLost', 'cityBack', 'ally'].includes(turn.key), say = (part: 1 | 2): string => t(inTurn(`tw_${turn.key}_${part}`, many || (part === 1 && OPENERS.has(turn.key)) ? 3 : 1, `${s.day}|${Object.values(turn.n ?? {}).join('|')}`), turn.n); // was in einer Partie oft kommt, hat mehrere Sätze
    return pair(turn.one, say(1), turn.two, t(`tw_${turn.key}_t`, turn.n), say(2), turn.sound, turn.first);
  }
  if (e.type === 'demand' && (e.how === 'kept' || e.how === 'broken')) {
    const kept = e.how === 'kept', f = speaker(s, e.f), n = { v: o.fmt(Math.abs(e.gold)), stab: BREAK_STAB, f: t('fa_' + e.f) }, say = t(`dq_${kept ? 'k' : 'b'}_${e.f}`), text = t(`dq_${e.how}_${e.paid ? 'adv' : 's'}`, n);
    return reel((function* (): Script {
      yield { shot: { k: 'question', what: 'one', id: kept ? `demand:${e.id}_yes` : `demand:${e.f}_broken`, own: land(s, p) }, chap: t('dq_place', { date: o.date() }), who: { name: f.name, sub: t('dq_w_' + e.f) }, talk: true, text: say, ms: long(say) + 1200, sound: kept ? 'flash' : 'alarm' };
      yield { shot: hour(kept ? 'pinky' : 'torn'), title: t(`dq_${e.how}_t`), text, ms: long(text), sound: kept ? 'cheer' : 'loss' };
    })());
  }
  if (e.type === 'keep' && e.mark) { const shot: Shot = { k: 'vitrine', have: KEEP_IDS.filter((id) => s.keeps?.[id] !== undefined), fresh: e.id, color: land(s, p).color }; return reel((function* (): Script {
    yield { shot, chap: t('kp_hall', { date: o.date() }), title: t('kp_open'), text: t(e.n === KEEP_IDS.length ? 'kp_mfull' : 'kp_mark', { x: keepName(e.id), n: e.n, a: KEEP_STAB, g: o.fmt(e.gold) }), sound: 'cheer' };
    if (e.n === KEEP_IDS.length) yield { shot: { k: 'floats', have: KEEP_IDS.filter((id) => s.keeps?.[id] !== undefined).sort((x, y) => s.keeps![y]! - s.keeps![x]!), color: land(s, p).color }, chap: t('kp_fest', { date: o.date() }), title: t('kp_fest_t'), text: t('kp_fest_all'), sound: 'triumph' };
  })()); }
  if (e.type === 'fame') return pair(extra(t('fa_' + e.id), stand()), t('fv_fame' + e.lvl), hour('statue'), t('fa_' + e.id), t('ev_fame' + e.lvl, { n: t('fa_' + e.id) }), 'cheer');
  if (e.type === 'nation' && e.crown) return pair(open('steps'), t('fv_crown'), hour('crown'), t('nw_' + e.id), t('fv_crown_s'), 'triumph');
  if (e.type === 'firm' && (e.how === 'top' || e.how === 'bust') && e.kind && e.name) { const n = firmName({ kind: e.kind, name: e.name }); return pair(poster(s, e.how === 'top' ? 'bourse' : 'crash'), t('fv_firm_' + e.how), poster(s, e.how === 'top' ? 'skycity' : 'broke'), n, t('ev_fi_' + e.how, { f: n }) + '.', e.how === 'top' ? 'triumph' : 'loss'); }
  if (e.type === 'road' && e.how === 'goal' && !s.train) return pair(open('train'), t('fv_road'), hour('route', e.c), t('fv_road_t'), t('ev_rd_goal', { c: o.name(e.c) }), 'triumph');
  if (e.type === 'lore' && e.how === 'great') return pair(open('play'), t('fv_lore'), hour('heroes'), loreName(s, e), t('fv_lore_s'), 'triumph');
  if (e.type === 'freed' && e.by === p && s.countries[e.country].alive) return pair(open('flags', e.country), t('fv_freed'), hour('freed', e.country), t('fv_freed_t', { c: o.name(e.country) }), t('fv_freed_s'), 'cheer');
  if (e.type === 'bubble' && (e.how === 'crash' || e.how === 'crashSafe' || (e.how === 'sell' && (e.gold ?? 0) > (e.paid ?? 0)))) {
    const how = e.how === 'sell' ? 'sell' : e.how === 'crashSafe' ? 'hold' : 'crash', hit = how === 'crash' && !!e.gold, n = { idea: t('bi_' + e.idea), gold: o.fmt(how === 'sell' ? (e.gold ?? 0) - (e.paid ?? 0) : e.gold ?? 0) }, hall: Shot = { k: 'hall', what: how, line: s.bubble?.line.slice() ?? [] };
    return pair(hall, t('fbo_' + how, n), how === 'sell' ? hour('exit') : how === 'hold' ? poster(s, 'bankcalm') : poster(s, hit ? 'broke' : 'headline'), t(`fbo_${how}_t`), t(`fbo_${how}${hit ? '_in' : '_2'}`, n), how === 'crash' ? 'loss' : 'cheer', how === 'sell' ? 'triumph' : 'alarm');
  }
  if (e.type === 'coup' && (e.how === 'won' || e.how === 'lost' || e.how === 'deal')) return reel(coupEnd(o, e.how));
  if (e.type === 'coup' && e.how === 'free') return pair(grand(s, 'packing'), t('pun_free'), hour('alone'), t('pun_free_t'), t('pun_free_2'), 'triumph');
  if (e.type === 'callToArms' && e.helps === p && e.ally !== p) {
    const n = turnAt('ln_a', NIGHTS, `${s.day}|${e.ally}`), c = o.name(e.ally);
    return pair(open('call'), t(inTurn('fmo_help', 3, `${s.day}|${e.ally}`)), n ? long1('a', n, e.ally, hour('help', e.ally)) : hour('help', e.ally), t('fmo_help_t', { c }), t(n ? 'ln_a' + n : 'fmo_help_s', { c }), 'triumph', 'cheer');
  }
  if (e.type === 'coalition' && e.against === p) return pair(open('marked'), t('fmo_coal'), hour('against'), t('fmo_coal_t'), t('fmo_coal_s'), 'war', 'alarm');
  if (e.type === 'wall' && e.how === 'broken') return pair(open('crack'), t('fmo_wall'), hour('breach'), t('fmo_wall_t'), t('fmo_wall_s'), 'loss', 'battle');
  if (e.type === 'golden' && (e.how === 'won' || e.how === 'lost')) return e.how === 'won' ? pair(open('tales'), t('fmo_gold'), hour('gold'), t('fmo_gold_t'), t('fmo_gold_s'), 'triumph', 'cheer') : pair(open('dusk'), t('fmo_gone'), hour('dim'), t('fmo_gone_t'), t('fmo_gone_s'), undefined, 'loss');
  // Umsturz: Der Ausgang bekommt eine Szene, die Karten dazwischen erzählt upset.ts
  if (e.type === 'upset' && (e.how === 'lost' || e.how === 'friend' || e.how === 'free' || e.how === 'lord')) { const how = e.how, color = s.countries[e.foe].color, city = capital(o, e.foe); return reel((function* (): Script {
    const say = (id: string): { text: string; ms: number } => { const text = t(id, { c: o.name(e.foe), x: city }); return { text, ms: long(text) }; };
    yield { shot: { k: 'coup', what: how === 'lost' ? 'quiet' : 'march', color }, chap: t('fum_place', { x: city }), ...say(how === 'lost' ? 'fum_lost' : 'fum_night'), sound: how === 'lost' ? 'loss' : 'curtain' };
    if (how === 'lost') { yield { shot: poster(s, 'headline'), title: t('fum_lost_t'), ...say('fum_lost2') }; return; }
    yield { shot: { k: 'leave', guest: land(s, e.foe) }, ...say('fum_flee') };
    yield { shot: how === 'free' ? poster(s, 'ballot') : { k: 'podium', host: land(s, e.foe), crowd: how === 'friend' ? 92 : 60, war: false }, title: t(`fum_${how}_t`), ...say('fum_' + how), sound: 'cheer' };
  })()); }
  if (e.type === 'course' && e.country === p) return reel((function* (): Script { const alt = turnAt('cq_' + e.course, 1, `${s.day}`), say = t('cq_' + e.course + (alt ? '2' : '')); yield { shot: { k: 'square', id: e.course, own: land(s, p), alt }, chap: t('cq_chap', { date: o.date() }), title: t('c_' + e.course), text: say, sound: 'notify', ms: long(say) + 900 }; })());
  if (e.type === 'spy' && (e.by === p || e.target === p)) return reel((function* (): Script { // wie der Einsatz ausging; wer uns erfolgreich bestohlen hat, bleibt unbekannt
    const own = e.by === p, id = `cap_${own ? '' : 'x_'}${e.op}_${e.ok ? 'ok' : 'no'}`, more = turnAt(id, 1, `${s.day}|${e.by}|${e.target}`) > 0, say = t(id + (more ? '2' : ''), { c: own ? o.name(e.target) : e.ok ? '' : o.name(e.by) });
    yield { shot: { k: 'caper', more, op: e.op, ok: e.ok, at: land(s, e.target) }, chap: t(own ? 'cap_chap' : 'cap_chap_x', { date: o.date() }), title: e.tech ? t('tech_' + e.tech) : t('op_' + e.op), text: say, sound: e.ok === own ? 'cheer' : 'deny', ms: long(say) + 900 };
  })());
  if (e.type === 'op' && e.by === p && !e.quiet && (o.again || opFresh(s, e.op))) return reel((function* (): Script { // Operation an der Front (opscene.ts)
    const more = turnAt('opx_' + e.op, 1, `${s.day}|${e.target}`) > 0, say = t('opx_' + e.op + (more ? '2' : ''), { c: e.target >= 0 ? o.name(e.target) : '' });
    yield { shot: { k: 'op', more, op: e.op, own: land(s, p), other: e.target >= 0 ? land(s, e.target) : undefined }, chap: t('opx_chap', { date: o.date() }), title: t('o_' + e.op), text: say, sound: ({ barrage: 'battle', regroup: 'peace', airlift: 'jet', ambush: 'select', partisans: 'select', feint: 'notify' } as Partial<Record<string, 'battle' | 'peace' | 'jet' | 'select' | 'notify'>>)[e.op] ?? 'move', ms: long(say) + 900 };
  })());
  const tide = tiding(s, e, o.again); if (tide) return reel((function* (): Script { // Nachrichten mit Bild (tidings.ts)
    const { id, other = -1, n, good } = tide, stamp = `${s.day}|${id}|${other}`, w = turnAt('air_at', 2 * AIRINGS - 1, stamp), at = w % 2 ? (w + 1) / 2 : undefined, say = t('tid_' + id + (n !== undefined ? n : ''), { c: other >= 0 ? o.name(other) : '' }) + (at ? ' ' + t(inTurn1(`air_${at}${good ? 'g' : 'b'}`, 2, stamp)) : ''); // jede zweite Meldung sieht man mit den Leuten zusammen
    yield { shot: { k: 'tiding', id, own: land(s, p), other: other >= 0 ? land(s, other) : undefined, n, at, good }, chap: t(at ? 'air_' + at : 'tid_chap', { date: o.date() }), title: t('tid_' + id + '_t'), text: say, sound: good ? 'cheer' : 'deny', ms: long(say) + 900 };
  })());
  if (e.type === 'exact') return s.exile ? reel((function* (): Script { // was die Exilregierung gerade ausgelöst hat
    const v = s.exile?.support ?? 0, say = t(`xs_${e.act}${1 + ((e.n - 1) % 3)}`), plus = EXILE_ACTS[e.act].support;
    yield { shot: { k: 'exact', act: e.act }, title: t('xa_' + e.act), text: say, meter: plus ? { label: t('xs_meter'), v, text: `+${plus}`, delta: plus } : undefined, sound: e.act === 'sabotage' ? 'cheer' : 'notify', ms: long(say) + 900 };
  })()) : null;
  if ((e.type === 'exile' && e.what === 'end') || (e.type === 'eliminated' && e.country === p && !s.exile)) { const text = t('bow_5'); return reel((function* (): Script { yield { shot: { k: 'bows', page: 5, own: land(s, p) }, score: 'lost', title: t('bow_5t'), text, ms: Math.max(5200, long(text)), sound: 'loss' }; })()); }
  if (e.type === 'exile' && e.what === 'back') return reel((function* (): Script {
    yield { shot: grand(s, 'back'), text: t('fx_back', { c: o.name(p) }), ms: 4200 };
    yield { shot: hour('back'), title: t('bl_back'), text: t('fx_back2'), ms: 5200, sound: 'cheer' };
  })());
  if (e.type === 'wonder' && e.done && e.country === p) return reel((function* (): Script {
    yield { shot: grand(s, 'cranesoff'), text: t(o.s().crane ? 'fz_nearly' : 'fz_wonder'), ms: 3600 };
    if (o.s().crane) return; // gefeiert wird nach dem Schlussstein (craneFilm)
    yield { shot: hour('sight'), title: t('wo_' + e.wonder), text: t('fz_wonder2', { c: o.name(p) }), ms: 4800, sound: 'triumph' };
  })());
  return null;
}
