import 'pixi.js/unsafe-eval'; // Shader ohne eval: läuft auch auf Seiten mit strenger CSP
import { NEWS, newsList } from './ui/whatsnew';
import { DayLoop, MAX_BEHIND } from './ui/dayloop';
import { mount, patch, touched } from './ui/mount';
import { holdClicks, painted } from './ui/early';
import { rankPoints, watchHtml } from './ui/watch';
import { Reporter, WEIGHT, type Scene } from './ui/reporter';
import '@fontsource/barlow-semi-condensed/latin-400.css';
import '@fontsource/barlow-semi-condensed/latin-500.css';
import '@fontsource/barlow-semi-condensed/latin-600.css';
import '@fontsource/barlow-semi-condensed/latin-700.css';
import '@fontsource/barlow-semi-condensed/latin-ext-400.css';
import '@fontsource/barlow-semi-condensed/latin-ext-600.css';
import './ui/marcellus.css';
import type { AllianceAnswer } from './sim';
import { marchDays, fightInfo, type FightInfo, siegeInfo, type SiegeInfo, EXILE_RISE, borderCells, occupier, exileHost, offeredDeal, stabTarget } from './sim';
import { cellDistance, kmBetween } from './sim/grid';
import { borderLand } from './sim/treaty';
import { yearCard } from './ui/year';
import { mountFinds } from './ui/finds';
import { cityView } from './ui/cityview';
import { posts } from './ui/staff';
import { dusty, snowy } from './ui/season';
import { plotCardHtml } from './ui/plot';
import { finaleCard, finaleCardOpen, finaleEndHead, finaleSituation } from './ui/finale';
import type { FinalePath } from './sim';
import { needCard } from './ui/need';
import { captureCard } from './ui/capture';
import { thirdButton } from './ui/third';
import { standingHtml } from './ui/standing';
import { waysHtml } from './ui/ways';
import { markSure, SURE_MS, sureKey, sureTap } from './ui/sure';
import { openingCard, raceCard } from './ui/race';
import { coldSituation, crisisCard } from './ui/cold';
import { pinchCard, squeezeCard, squeezeSituation } from './ui/tradewar';
import { perilCard } from './ui/peril';
import { callCard } from './ui/call';
import { dryCard } from './ui/dry';
import { gavelCard } from './ui/gavel';
import { cabalCard, cabalSituation } from './ui/cabal';
import { DEAL_FILM } from './ui/dealart';
import { cardPic, filmPic, playPic } from './ui/cardpic';
import { albumHtml, keepPicks, knownSides } from './ui/sagaalbum';
import { fallCard } from './ui/fall';
import { jabCard } from './ui/jab';
import { yokeCard } from './ui/yoke';
import { warbondCard } from './ui/warbond';
import { liegeCard } from './ui/liege';
import { ladderCard } from './ui/ladder';
import { finiCard } from './ui/fini';
import { voyageCard } from './ui/voyage';
import { thiefCard } from './ui/thief';
import { gazetteCard } from './ui/gazette';
import { tricksHtml } from './ui/tricks';
import { gearsCard, gearsSituation } from './ui/gears';
import { bazaarCard, bazaarSituation, bidCard } from './ui/bazaar';
import { stormCard, stormHelpCard, stormSituation } from './ui/storm';
import { kesselCard } from './ui/kessel';
import { lastMoveCard } from './ui/last';
import { napCard } from './ui/nap';
import { tideCard } from './ui/tide';
import { amassCard } from './ui/amass';
import { givebackCard } from './ui/giveback';
import { spoilsAskCard, spoilsCutCard } from './ui/spoils';
import { regainCard, ripeCard, regainSituation } from './ui/regain';
import { phoenixCard, phoenixSituation } from './ui/phoenix';
import { nextCard } from './ui/nextdoor';
import { handsCard, handsSituation } from './ui/hands';
import { meteorCard, meteorMeetCard, meteorSituation, meteorWonCard } from './ui/meteor';
import { pirateCard, pirateSituation, pirateWonCard } from './ui/pirate';
import { grumCard, grumSituation } from './ui/grum';
import { oracleCard } from './ui/oracle';
import { mountGearSign } from './ui/gearsign';
import { ideasFull, ideasHtml, mixCard, starsCard } from './ui/ideas';
import { judgeCard } from './ui/judge';
import { baronCard } from './ui/baron';
import { tinkerPick } from './ui/tinker';
import { brokerCard } from './ui/broker';
import { alienCard } from './ui/alien';
import { dragonCard } from './ui/dragon';
import { joustCard } from './ui/joust';
import { houseGrab, housePlan } from './ui/house';
import { leadTap } from './ui/command';
import { clockCard, clockHtml, clockKeep, clockLeap } from './ui/clock';
import { worldgamesCard } from './ui/worldgames';
import { luckCard } from './ui/luck';
import { giantCard, giantSituation } from './ui/giant';
import { ferryCard } from './ui/ferry';
import { jointHtml, jointSituation } from './ui/joint';
import { goldenCard, goldenSituation } from './ui/golden';
import { coupCard, coupNightCard, coupSituation } from './ui/putsch';
import { upsetOutCard, upsetSituation, upsetTip, upsetWonCard } from './ui/upset';
import { bubbleCard, bubbleSituation } from './ui/bubble';
import { captiveCard } from './ui/captive';
import { straitSituation, straitTip } from './ui/strait';
import { CITY_ORDERS, type CityOrder } from './ui/cityorder';
import { pactEarn, incomeDrop, quarterCounsel, draftCounsel, repayCounsel, roleCounsel, roleFx, taxCounsel, courseCounsel, foundCounsel, renewCounsel, prizeCounsel, expoCounsel, pavilionBlock, pavilionCost, roadCounsel, roadPay } from './sim';
import { roadCard, roadSituation } from './ui/road';
import { foundSituation } from './ui/found';
import { ASK_GAPS } from './sim/pace';
import { answerable, CALM_MS, INVITE_MS, INVITES, keepOpen, limitOf, RUNNING } from './ui/asks';
import { ringSituation } from './ui/ring';
import { polarCard, polarCardOpen, polarSituation } from './ui/polar';
import { bestGrowth, bestPact, grandCounsel, printBuyers, scholarCost, scholarCounsel, scholarGives, scholarTop, bestTarget, goAhead, shielded, friendSteps, mateDue, neighborRisk } from './sim';
import { canAskMore, ripePeace } from './ui/harvest';
import { bestGuard, bestStrike, siegeLeft, type Move } from './ui/tactics';
import { campAtStart } from './sim';
import { bestSpend, buyRemedy, calmRemedy, mineBlock, mineCost, mineRemedy, purseRemedy, sellRemedy, shortages, supplyRatio, surplus } from './sim';
import { ERA_TOP, eraCounsel, lobbyCounsel, tally, techCounsel, voteCounsel } from './sim';
import { ambitionStride, armCounsel, shutOff, calmCells, takeable, threatAfter, nationCounsel, nationStepDef } from './sim';
import { strideText } from './ui/stride';
import { nationGain } from './ui/nation';
import { SAGA_TAGS, sagaCountry, startSaga, type SagaEnd } from './sim';
import { CHAPTER_SCENE, END_SCENE, keepEnd, seenEnds, mailText, sagaCard, sagaCardOpen, sagaChapters, sagaEpilogue, sagaPick, sagaSituation, sagaStart, sagaSub, suspectName } from './ui/saga';
import { answerText, DONE_MS, doneText, type AskAct } from './ui/done';
import { lineKey, groupLines, pickLines, unhushed, tidyPast, foldPast, richFirst, warFirst } from './ui/lines';
import { frostCard, frostSituation } from './ui/frost';
import { beachName, beachSituation } from './ui/beach';
import { councilCard } from './ui/outlook';
import { mateCard } from './ui/mate';
import { schemeSituation } from './ui/warplan';
import { deputyText } from './ui/deputy';
import { spaceCard, spaceCardOpen, spaceSituation } from './ui/space';
import { firmCard, firmName } from './ui/firm';
import { campaignCard, electionSituation, lostCard } from './ui/election';
import { mediateButtons, mediateCard, mediateSituation } from './ui/mediate';
import { fallenCard, loreCard, loreLine, loreName, loreSituation } from './ui/legend';
import { forgeAct, forgeCard, forgeName } from './ui/forge';
import { ROMAN, dropSquad, keepSquad, squadBar, squadIds, squadOn, SQUAD_KEY } from './ui/squads';
import { restButton, restSituation } from './ui/rest';
import { convoyCard, convoySituation } from './ui/convoy';
import { wedgeCard, wedgeSituation } from './ui/wedge';
import { loomCard } from './ui/loom';
import { labCard } from './ui/lab';
import { proxyCard, proxySituation } from './ui/proxy';
import { keepReel, rerun, stale } from './ui/reels';
import { flipSnap, pickSnaps, snapFilm } from './ui/snaps';
import { feudCard, feudSituation } from './ui/feud';
import { heartsCard, heartsSituation } from './ui/hearts';
import { mailSituation } from './ui/post';
import { courtCard, courtSituation } from './ui/courted';
import { chanceCard } from './ui/chance';
import { vassalPanel } from './ui/vassal';
import { summitButton, summitCard } from './ui/summit';
import { battlePlace, clashCard } from './ui/clash';
import { agentCard, caughtCard } from './ui/agent';
import { affairCard, cabinetCard } from './ui/cabinet';
import { careerCard, gifts, talents } from './ui/career';
import { answerCard } from './ui/answer';
import { aftermathCard } from './ui/aftermath';
import { warAimCard, warAimPanel, warAimSituation } from './ui/waraim';
import { showdownCard } from './ui/showdown';
import { FEATURES, FEATURE_GAP, featureTip, tipStands } from './ui/tips';
import { isPage, PAGE_WIN, type PageId } from './ui/pages';
import { coachDrift, coachHtml, coachNext, coachSkip, COACH_ROOM, COACH_STEPS } from './ui/coach';
import { HELP, findHelp, helpHtml, helpIndex, helpList, hideWinInfo, linkTerms, WIN_TOPIC, type HelpCtx, cardTopic } from './ui/help';
import { lessonHtml } from './ui/lesson';
import { goalText } from './ui/goal';
import { bestStars, challengeList, challengeName, daySub, keepStars, starsHtml } from './ui/challenge';
import { FerrisWheel, Palette, Wind, Hammer, Brush, Cake, Music, Sun, Moon, Fish, CookingPot, Drama, PawPrint, Cog, TrainFront, LifeBuoy, Bell, Gift, PiggyBank, MapPin, Hourglass, Snowflake, Flame, createElement, ArrowLeft, ArrowUp, ArrowDown, Settings, Search, Coins, Users, Swords, Handshake, Pause, Play, FastForward, Plus, Languages, Shield, Calendar, Save, FolderOpen, Download, Upload, Trash2, X, Volume2, VolumeX, Trophy, Target, Crown, HeartHandshake, RefreshCw, Earth, Lightbulb, Flag, Footprints, Landmark, FlaskConical, Building2, ArrowLeftRight, Scale, Eye, Vote, Star, ListChecks, Factory, Tent, Castle, GraduationCap, Anchor, Plane, Mountain, Crosshair, Truck, Ship, Rocket, Radiation, Medal, Heart, Layers, Combine, Split, UserX, Hand, Megaphone, BookOpen, Lock, ArrowRight, Check, Feather, Laugh, CircleQuestionMark, Image as Picture, Share2, House } from 'lucide';
import { loadScenario } from './data/scenario';
import { mapThumb } from './ui/mapthumb';
import { dimmed, GOLD_LAND, paintWorld, smooth2x } from './ui/worldpaint';
import { drawPoster, moments } from './ui/poster';
import { canSharePicture, savePicture, sharePicture } from './save/file';
import { BURN_DAYS } from './render/ruins';
import { MapView, MAP_MODES, setMapUi, modeLook, armySpot, armyRadius, CELL, DIPLO, HEAT, heatOf, mightTint, blocOf, leagueColors, RELIEF_COLORS, RES_COLORS, setDiploPalette, type MapMode } from './render/map';
import { DEAL_MANY, freeFirst, groupDeals } from './ui/deals';
import { allyFear, clauseText, fillBest, offerMap, offerStand, offerTerms, peacePanel, toggleClause, toggleTreaty, treatyFirst, treatyLog, treatyRows, treatySituation, treatyButton, moreToGet, ultimatumCard } from './ui/peace';
import { goalSituation } from './ui/goals';
import { odds } from './ui/staff';
import { armyState, frontAgainst, frontPanel, frontSituation } from './ui/front';
import { W_ART, A_ICON, capitalPic, STRIKES, fxText, WINDOWS, W_ICON, openAch, cityName, countryRows, effectText, foreignButtons, generalPicker, motionName, unitWhy, windowAlert, windowHtml, type WinCtx, type WindowId } from './ui/windows';
import {
  CONTINENTS, foeMen, inTrouble, bareLand, crewCounsel, nightCounsel, sisterCounsel, sisterCost, cityOwner, adCounsel, AD_DAYS, storeCounsel, bulkBlock, bulkPay, MIN_RECRUIT, MAX_GUARANTEES, REL_IMPROVE, INVEST_GAIN, shortArmies, warMotive, warGivers, warJoiners, aiAcceptsPeace, allied, alliesOf, annexCost, annexDay, canAnnex, enemiesOf, applyCommand as simCommand, atWar, isCore, canAlly, canInvest, canRally, rallyCost, PROJECTS, canBuild, hasProject, projectCost, canDemandTribute, tributeAmount, tributeAnswer, vassalLoyalty, heldCoreCells, canIncite, inciteCost, restlessLands, canSubsidize, subsidyCost, worldIncomeFactor, capitalBesieged, recruitCell, investCost, allianceAnswer, canGuarantee, guarantees, guarantorsOf, guaranteedBy, heldCoreOf, reparations, mercCost, mercsAvailable, nextMercDay, canDeclareWar, canImproveRelations, hasAccess, canVassalize, createGame, dateOf,
  goalContinent, goalYears, rankClimb, resign, hasTruce, isNeutral, linked, ARMY_SIZE, BASE_INCOME, MERC_POOL, unitPay, VASSAL_DEMAND_SCORE, findWar, warScore, THREAT_COALITION, INTEGRATE_DAYS, relBaseline, ASK_REFUSED, ASK_THANKS, canHaggle, WOO_REL, WOO_SWITCH, PLEA_COST, pleaBlock, yieldBlock, coverBlock, COVER_COST, styleOf, canChoose, dilemmaCost, dilemmaGain, UNREST_GARRISON, garrison, improveCost, ranking, recruitCost, relation, tick, vassalsOf,
  decodeReplayFrame, replayFrameAt, NONE,
  ACHIEVEMENTS, markGiven, mightOf, mightRatio, AIR_RANGE, AIR_RANGE_CAPITAL, BUILDINGS, MISSILE_RANGE, START_MODES, UNIT_KINDS, attachWorld, citiesOf, cityAt, dilemmaEffects, hasSequel, storyDef, leagueOf, earned, generalLevel, missionGold, strikeBlock,
  type Command, type Scenario, type StartMode, type StrikeKind, type UnitKind, type GameEvent, type GameState, type ReplayFrame, type VictoryGoal, type VictoryGoalType,
  harborCell,
  cabalOpen, jabOpen, fallOpen, yokeOpen, warbondOpen, liegeOpen, ladderOpen, finiOpen, voyageOpen, thiefOpen, gazetteOpen, judgeOpen, baronOpen, clockOpen, brokerOpen, alienOpen, houseOpen, dragonOpen, dragonReady, joustOpen, starsOpen, mixOpen, gearsOpen, gearPeace, oracleDone, oracleOpen, kesselOpen, tideOpen, amassOpen, regainOpen, ripeOpen, givebackOpen, spoilsAny, spoilsAsk, spoilsCut, napOpen, phoenixOpen, PHOENIX_HEIR, nextOpen, dayNet, handsOpen, lastOpen, meteorFell, meteorMeet, meteorWon, stormWarn, stormHelp, pirateOpen, pirateWon, grumOpen, bazaarOpen, bidOpen, tinkerHas, tinkerOpen, worldgamesOpen, luckOpen, callOpen, dryOpen, gavelOpen, giantOpen, goldenOpen, coupAsk, coupNight, upsetAsk, upsetBlock, dayId, daySeed, isDay, chanceOpen, CASES, WEST, crisisOpen, loomFoe, feudOpen, heartsOpen, courtOpen, proxyOpen, labOpen, speechOpen, frostOpen, perilOpen, ferryOpen, forgeOpen, convoyOpen, wedgeOpen, captiveOpen, schemeBlock, beachBlock, planBlock, roadAsk, baseBlock, wallBlock, campaignOn, STAGES, firmOpen, lostOpen, talksOpen, fallenOpen, loreDue, bubbleOpen, squeezeAsk, pinchOpen, squeezeBlock, drillBlock, summitOpen, clashOpen, turnOpen, caughtOpen, affairOpen, openPost, creditsOf, debtsOf, mottoOpen, aimAsk, afterOpen, answerOpen, promotion, openingDue, raceRival, captureOpen, needOpen, plotCard, CHALLENGES, challengeDef, challengeStars, startChallenge, guestOpen,
} from './sim';
import { touchUI } from './ui/touchwords';
import { bindWhy } from './ui/why';
import { BUILD_ID, BUILD_TIME, GAME_VERSION, IdbSaveStore, SaveError, autosave, chapterOf, exportSlot, importFile, lastChapter, loadChapter, loadFromSlot, loadNewest, requestPersistence, saveChapter, saveToSlot, type SaveEntry } from './save';
import { askCityName } from './ui/christen';
import { initI18n, lang, setLang, t, nth, percent, span } from './ui/i18n';
import { registerOffline } from './ui/offline';
import { goToUpdate, watchForUpdates, type BuildInfo } from './ui/update';
import { buzz, buzzes, canBuzz, cueFor, marchCue, setBuzz, topicCue } from './ui/cues';
import { audio, type Sfx } from './ui/audio';
import { moodFor, PIECES } from './ui/score';
import { airOf, mix } from './ui/ambience';
import { countryName } from './ui/names';
import { flagHtml } from './ui/flags';
import { Stage, type SceneKind } from './render/scenes';
import { portraitHtml } from './ui/portrait';
import { exileHtml } from './ui/exile';
import { demandDef, demandState } from './sim/faction';
import { DEMAND_FILM, demandCard, demandOpen, demandText } from './ui/faction';
import { medalHtml } from './ui/medal';
import { leagueName } from './ui/league';
import { landTrend } from './ui/trend';
import { drawFresh, headArt, artHtml, planHtml, sceneHtml, topicHtml, warmArt } from './ui/art';
import { GFX_MODES, gfxFrame, gfxLevel, gfxMode, onGfx, setGfx, type GfxMode } from './render/quality';
import { cardTitle, Deck, lookedAway, SLOW_PACE, type Card } from './ui/deck';
import { UPSHOT_ICON, upshotSet } from './ui/upshot';
import { takeOver, watchOnly } from './ui/watching';
import { backCard, worthBack } from './ui/comeback';
import { safeCell } from './ui/breakout';
import { addNote, pinned, putAway, settled, subject, tickOff, ownDoing, weighty, type Note } from './ui/notices';
import { MapKeys, mapKey } from './ui/mapkeys';
import { lookup } from './ui/lookup';
import { warWhyKeys } from './ui/warwhy';
import { filmKind, filmOpen, mountCinema, playFilm, sinceFilm, stopFilms } from './ui/cinema';
import type { Shot } from './ui/filmset';
import { sagaIntro, petFilm, aimFilm, honourFilm, promoteFilm, orderFilm, campaignFilm, spaceFilm, polarFilm, startupFilm, ideaFilm, offerFilm, hireFilm, ribbonFilm, caughtFilm, pinchFilm, squeezeFilm, votedOutFilm, fallenFilm, answerFilm, loomFilm, tollFilm, brinkFilm, affairFilm, overthrowFilm, wonderRaceFilm, heartsFilm, bubbleFilm, captureFilm, grumbleFilm, perilFilm, dryFilm, musterFilm, wedgeFilm, feudFilm, strayFilm, proxyFilm, frostFilm, ferryFilm, warbondFilm, fallFilm, yokeFilm, cabalFilm, dragonFilm, joustFilm, tickFilm, salonFilm, visitorFilm, giantFilm, goldenFilm, mateFilm, ladderFilm, luckFilm, overlordFilm, cheekFilm, newsroomFilm, internFilm, bluffFilm, haggleFilm, tripFilm, scentFilm, courtFilm, congaFilm, mazeFilm, pongFilm, mosaicFilm, gridlockFilm, paddockFilm, orchardFilm, anagramFilm, roofFilm, saleFilm, gamesFilm, golfFilm, ropeFilm, canteenFilm, geeseFilm, soapboxFilm, fireworksFilm, suitcaseFilm, marblesFilm, atlasFilm, passesFilm, anglingFilm, tugFilm, parcelFilm, towerFilm, shadowFilm, zodiacFilm, cakeFilm, magicFilm, capsuleFilm, diveFilm, movieFilm, incogFilm, prankFilm, afterEnd, afterWall, chanceEnd, demandFilm, guestFilm, callFilm, type CallTone, sagaFilm, yearFilm, battleFilm, cabinetFilm, cardFilm, captiveFilm, needFilm, moleFilm, countFilm, laneFilm, agentFilm, forgeFilm, bridgeFilm, huntFilm, cipherFilm, kickFilm, feastFilm, outageFilm, blazeFilm, bandFilm, fakeFilm, ratFilm, landFilm, duelFilm, lionFilm, craneFilm, balloonFilm, photoFilm, crestFilm, museumFilm, townFilm, salvoFilm, shredFilm, coonFilm, trainFilm, boatFilm, cogsFilm, dogFilm, sockFilm, lampFilm, questFilm, sweepFilm, coinFilm, veilFilm, coupFilm, glyphFilm, raftFilm, radioFilm, fleeFilm, quizFilm, fourFilm, floeFilm, stillFilm, spanFilm, curlFilm, eggFilm, gourdFilm, sodaFilm, cargoFilm, caveFilm, fairFilm, junctionFilm, pancakeFilm, heistFilm, penpalFilm, pralineFilm, snowballFilm, dudFilm, seekFilm, morseFilm, bikeFilm, sheepFilm, circusFilm, loafFilm, barterFilm, darkFilm, noteOutcome, openingFilm, phoneFilm, plotFilm, shortFilm, speechFilm, summitFilm, type Studio } from './ui/films';
import { speechCard } from './ui/speech';
import { GUEST_FILM, guestCard } from './ui/guest';
import { LANE_FILM } from './ui/lanes';
import { SAFE_FILM } from './ui/safe';
import { FORGE_FILM } from './ui/proving';
import { POLAR_FILM } from './ui/bridge';
import { HUNT_FILM } from './ui/hunt';
import { CIPHER_FILM, cipherCard, cipherSituation } from './ui/cipher';
import { cipherOpen } from './sim/cipher';
import { DRILL_IDS, arcadeHtml, drillShot, pickShelf, openBook, findDrill, bookHtml, matchFilm, practiceFilm, tourFilm, tourToday } from './ui/practice';
import { KICK_FILM, kickCard } from './ui/kick';
import { kickOpen } from './sim/kick';
import { FEAST_FILM, feastCard } from './ui/feast';
import { feastOpen } from './sim/feast';
import { OUT_FILM, outageCard } from './ui/outage';
import { outageOpen } from './sim/outage';
import { BLAZE_FILM, blazeCard } from './ui/blaze';
import { blazeOpen } from './sim/blaze';
import { BAND_FILM, bandCard } from './ui/band';
import { bandOpen } from './sim/band';
import { FAKE_FILM, fakeCard } from './ui/fake';
import { fakeOpen } from './sim/fake';
import { RAT_FILM, ratCard } from './ui/rat';
import { ratOpen } from './sim/rat';
import { leoKey, LION_FILM, lionCard } from './ui/lion';
import { lionOpen } from './sim/lion';
import { TOWN_FILM, townCard } from './ui/town';
import { townOpen } from './sim/town';
import { TRAIN_FILM, trainCard } from './ui/train';
import { trainOpen } from './sim/train';
import { BOAT_FILM, boatCard } from './ui/boat';
import { boatOpen } from './sim/boat';
import { COG_FILM, cogCard } from './ui/cogs';
import { cogOpen } from './sim/cogs';
import { DOG_FILM, dogCard } from './ui/dog';
import { dogOpen } from './sim/dog';
import { SOCK_FILM, sockCard } from './ui/sock';
import { sockOpen } from './sim/sock';
import { LAMP_FILM, lampCard } from './ui/lamp';
import { lampOpen } from './sim/lamp';
import { QUEST_FILM, questCard } from './ui/quest';
import { questOpen } from './sim/quest';
import { SWEEP_FILM, sweepCard } from './ui/sweep';
import { sweepOpen } from './sim/sweep';
import { COIN_FILM, coinCard } from './ui/coin';
import { coinOpen } from './sim/coin';
import { VEIL_FILM, veilCard } from './ui/veil';
import { veilOpen } from './sim/veil';
import { GLYPH_FILM, glyphCard } from './ui/glyph';
import { glyphOpen } from './sim/glyph';
import { RAFT_FILM, raftCard } from './ui/raft';
import { raftOpen } from './sim/raft';
import { QUIZ_FILM, quizCard } from './ui/quiz';
import { quizOpen } from './sim/quiz';
import { FOUR_FILM, fourCard } from './ui/four';
import { fourOpen } from './sim/four';
import { FLOE_FILM, floeCard } from './ui/floe';
import { floeOpen } from './sim/floe';
import { STILL_FILM, stillCard } from './ui/still';
import { stillOpen } from './sim/still';
import { SPAN_FILM, spanCard } from './ui/span';
import { spanOpen } from './sim/span';
import { CURL_FILM, curlCard } from './ui/curl';
import { curlOpen } from './sim/curl';
import { EGG_FILM, eggCard } from './ui/egg';
import { eggOpen } from './sim/egg';
import { GOURD_FILM, gourdCard } from './ui/gourd';
import { gourdOpen } from './sim/gourd';
import { SODA_FILM, sodaCard } from './ui/soda';
import { sodaOpen } from './sim/soda';
import { CARGO_FILM, cargoCard } from './ui/cargo';
import { cargoOpen } from './sim/cargo';
import { CAVE_FILM, caveCard } from './ui/cave';
import { caveOpen } from './sim/cave';
import { FAIR_FILM, fairCard } from './ui/fair';
import { fairOpen } from './sim/fair';
import { JUNCTION_FILM, junctionCard } from './ui/junction';
import { junctionOpen } from './sim/junction';
import { CONGA_FILM, congaCard } from './ui/conga';
import { MAZE_FILM, mazeCard } from './ui/maze';
import { PONG_FILM, pongCard } from './ui/pong';
import { MOSAIC_FILM, mosaicCard } from './ui/mosaic';
import { GRIDLOCK_FILM, gridlockCard } from './ui/gridlock';
import { PADDOCK_FILM, paddockCard } from './ui/paddock';
import { ORCHARD_FILM, orchardCard } from './ui/orchard';
import { ANAGRAM_FILM, anagramCard } from './ui/anagram';
import { congaOpen } from './sim/conga';
import { mazeOpen } from './sim/maze';
import { pongOpen } from './sim/pong';
import { mosaicOpen } from './sim/mosaic';
import { gridOpen } from './sim/gridlock';
import { fenceOn } from './sim/paddock';
import { fruitOn } from './sim/orchard';
import { signOn } from './sim/anagram';
import { ROOF_FILM, roofCard } from './ui/roof';
import { roofOpen } from './sim/roof';
import { GOLF_FILM, golfCard } from './ui/golf';
import { golfOpen } from './sim/golf';
import { ROPE_FILM, ropeCard } from './ui/rope';
import { ropeOpen } from './sim/rope';
import { CANTEEN_FILM, canteenCard } from './ui/canteen';
import { canteenOpen } from './sim/canteen';
import { GEESE_FILM, geeseCard } from './ui/geese';
import { geeseOpen } from './sim/geese';
import { SOAPBOX_FILM, soapboxCard } from './ui/soapbox';
import { soapboxOpen } from './sim/soapbox';
import { FIREWORKS_FILM, fireworksCard } from './ui/fireworks';
import { fireworksOpen } from './sim/fireworks';
import { SUITCASE_FILM, suitcaseCard } from './ui/suitcase';
import { suitcaseOpen } from './sim/suitcase';
import { MARBLES_FILM, marblesCard } from './ui/marbles';
import { marblesOpen } from './sim/marbles';
import { ATLAS_FILM, atlasCard } from './ui/atlas';
import { atlasOpen } from './sim/atlas';
import { PASSES_FILM, passesCard } from './ui/passes';
import { passesOpen } from './sim/passes';
import { ANGLING_FILM, anglingCard } from './ui/angling';
import { anglingOpen } from './sim/angling';
import { TUG_FILM, tugCard } from './ui/tug';
import { tugOpen } from './sim/tug';
import { PARCEL_FILM, parcelCard } from './ui/parcel';
import { parcelOpen } from './sim/parcel';
import { TOWER_FILM, towerCard } from './ui/tower';
import { towerOpen } from './sim/tower';
import { SHADOW_FILM, shadowCard } from './ui/shadow';
import { shadowOpen } from './sim/shadow';
import { ZODIAC_FILM, zodiacCard } from './ui/zodiac';
import { zodiacOpen } from './sim/zodiac';
import { CAKE_FILM, cakeCard } from './ui/cake';
import { cakeOpen } from './sim/cake';
import { MAGIC_FILM, magicCard } from './ui/magic';
import { magicOpen } from './sim/magic';
import { CAPSULE_FILM, capsuleCard } from './ui/capsule';
import { capsuleOpen } from './sim/capsule';
import { DIVE_FILM, diveCard } from './ui/dive';
import { diveOpen } from './sim/dive';
import { MOVIE_FILM, movieCard } from './ui/movie';
import { movieOpen } from './sim/movie';
import { INCOG_FILM, incogCard } from './ui/incog';
import { incogOpen } from './sim/incog';
import { PRANK_FILM, prankCard } from './ui/prank';
import { prankOpen } from './sim/prank';
import { PET_FILM, petCard } from './ui/pet';
import { petOpen } from './sim/pet';
import { DARK_FILM, darkCard } from './ui/dark';
import { darkOpen } from './sim/dark';
import { BARTER_FILM, barterCard } from './ui/barter';
import { barterOpen } from './sim/barter';
import { LOAF_FILM, loafCard } from './ui/loaf';
import { loafOpen } from './sim/loaf';
import { CIRCUS_FILM, circusCard } from './ui/circus';
import { circusOpen } from './sim/circus';
import { SHEEP_FILM, sheepCard } from './ui/sheep';
import { sheepOpen } from './sim/sheep';
import { BIKE_FILM, bikeCard } from './ui/bike';
import { bikeOpen } from './sim/bike';
import { MORSE_FILM, morseCard } from './ui/morse';
import { morseOpen } from './sim/morse';
import { SEEK_FILM, seekCard } from './ui/seek';
import { seekOpen } from './sim/seek';
import { DUD_FILM, dudCard } from './ui/dud';
import { dudOpen } from './sim/dud';
import { SNOWBALL_FILM, snowballCard } from './ui/snowball';
import { snowballOpen } from './sim/snowball';
import { PRALINE_FILM, pralineCard } from './ui/praline';
import { pralineOpen } from './sim/praline';
import { PANCAKE_FILM, pancakeCard } from './ui/pancake';
import { pancakeOpen } from './sim/pancake';
import { HEIST_FILM, heistCard } from './ui/heist';
import { heistOpen } from './sim/heist';
import { PENPAL_FILM, penpalCard } from './ui/penpal';
import { penpalOpen } from './sim/penpal';
import { FLEE_FILM } from './ui/flee';
import { RADIO_FILM, radioCard } from './ui/radio';
import { radioOpen } from './sim/radio';
import { PALACE_FILM } from './ui/palace';
import { KEEP_STAB } from './sim/vitrine';
import { COON_FILM, coonCard } from './ui/coon';
import { coonOpen } from './sim/coon';
import { SHRED_FILM, shredCard } from './ui/shred';
import { shredOpen } from './sim/shred';
import { SALVO_FILM, salvoCard } from './ui/salvo';
import { salvoOpen } from './sim/salvo';
import { MUSEUM_FILM, museumCard } from './ui/museum';
import { museumOpen } from './sim/museum';
import { CREST_FILM, crestCard, crestHtml } from './ui/crest';
import { crestOpen } from './sim/crest';
import { PHOTO_FILM, photoCard } from './ui/photo';
import { bareOn, setBare } from './ui/bare';
import { miniOn, mountMini, setMini } from './ui/minimap';
import { photoOpen } from './sim/photo';
import { AIR_FILM, balloonCard } from './ui/balloon';
import { airOpen } from './sim/balloon';
import { CRANE_FILM, craneCard } from './ui/crane';
import { craneOpen } from './sim/crane';
import { LAND_FILM, landCard } from './ui/lander';
import { landOpen } from './sim/lander';
import { DUEL_FILM, duelCard } from './ui/tvduel';
import { DUEL_GAIN, duelOpen } from './sim/tvduel';
import { MOLE_FILM, moleCard } from './ui/mole';
import { moleOpen } from './sim/mole';
import { bulletinAwards, bulletinHold, clearBulletins, dropBulletin, mountBulletin, showBulletin, type Bulletin } from './ui/bulletin';
import { isDesktopApp, toggleFullscreen } from './ui/platform';

const SPEEDS = [0, 2, 4, 10, 20]; // Spieltage pro Sekunde: Pause, 1×, 2×, 5×, 10× (1× = 2 Tage/s)
const SPEED_LABELS = ['', '1×', '2×', '5×', '10×'];
const ICONS = { FerrisWheel, Palette, Wind, Hammer, Brush, Cake, Music, Sun, Moon, Fish, CookingPot, Drama, PawPrint, Cog, TrainFront, LifeBuoy, Bell, Gift, PiggyBank, MapPin, Snowflake, Hourglass, Flame, ArrowLeft, ArrowUp, ArrowDown, Settings, Search, Coins, Users, Swords, Handshake, Pause, Play, FastForward, Plus, Languages, Shield, Calendar, Save, FolderOpen, Download, Upload, Trash2, X, Volume2, VolumeX, Trophy, Target, Crown, HeartHandshake, RefreshCw, Earth, Lightbulb, Flag, Footprints, Landmark, FlaskConical, Building2, ArrowLeftRight, Scale, Eye, Vote, Star, ListChecks, Factory, Tent, Castle, GraduationCap, Anchor, Plane, Mountain, Crosshair, Truck, Ship, Rocket, Radiation, Medal, Heart, Layers, Combine, Split, UserX, Hand, Megaphone, BookOpen, Lock, ArrowRight, Check, Feather, Laugh, CircleQuestionMark, Picture, Share2, House };
const iconCache = new Map<string, string>(); // die Fenster zeigen viele Symbole, jedes nur einmal bauen
const GOALS: VictoryGoalType[] = ['endless', 'domination', 'continent', 'prosperity', 'survival', 'timeLimit', 'space', 'wonders'];
const GOAL_YEARS = [10, 25, 50, 100];
const icon = (n: keyof typeof ICONS) => {
  let h = iconCache.get(n);
  if (h === undefined) { const e = createElement(ICONS[n]); e.setAttribute('class', 'i'); iconCache.set(n, (h = e.outerHTML)); }
  return h;
};
const esc = (v: unknown) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** Zahlen in der eingestellten Sprache. Die Formate bleiben liegen: Jedes Mal ein neues kostete bei hohem Tempo spürbar Zeit. */
const formats = new Map<string, Intl.NumberFormat>();
function digits(v: number, max: number): string {
  const key = lang() + max;
  let f = formats.get(key);
  if (!f) formats.set(key, f = new Intl.NumberFormat(lang() === 'de' ? 'de-DE' : 'en-US', { maximumFractionDigits: max }));
  return f.format(v);
}
const fmt = (v: number): string => {
  if (v < 0) { const x = fmt(-v); return x === '0' ? x : '−' + x; } // richtiges Minuszeichen, so breit wie das Plus
  const a = v;
  if (a >= 1e9) return digits(v / 1e9, 1) + (lang() === 'de' ? '\u00a0Mrd.' : 'B');
  if (a >= 1e6) return digits(v / 1e6, 1) + (lang() === 'de' ? '\u00a0Mio.' : 'M');
  if (a >= 1e4) return digits(Math.round(v / 1e3), 0) + (lang() === 'de' ? '\u00a0Tsd.' : 'k');
  return digits(v, a < 1 ? 2 : a < 10 ? 1 : 0);
};
/** Spieldatum in der Landessprache: 11.03.2026 bzw. Mar 11, 2026. */
const DATES = { de: new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }), en: new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' }) };
const fdateIso = (iso: string) => DATES[lang()].format(new Date(iso + 'T00:00:00Z'));
const fdate = (day?: number) => fdateIso(dateOf(s, day));
const rgb = (c: number[]) => `rgb(${c[0]},${c[1]},${c[2]})`;

let s: GameState;
let lastInput = { at: 0, day: 0 }; // wann der Spieler zuletzt etwas getan hat
let scn: Scenario;
// Fenster der Erweiterung (Leiste links), siehe ui/windows.ts
let win: WindowId | '' = '';
let openCity = -1;
let allCities = false, cityOrder: CityOrder = 'pop';
let startMode: StartMode = 'modern';
let modeMenu = false; // Auswahl der Kartenansicht offen
let lookQ = ''; // Suchtext darin
let aim: StrikeKind | '' = ''; // Fernschlag: der nächste Klick auf die Karte ist das Ziel
const achieved: Set<string> = (() => { try { return new Set(JSON.parse(localStorage.getItem('meridian.ach') || '[]')); } catch { return new Set(); } })();
const winCtx = (): WinCtx => ({ s, sel: view.selectedCountry, armies: selected, city: openCity, allCities, cityOrder, achieved, icon: (n) => icon(n as keyof typeof ICONS), esc, fmt, fdate, name, lang: lang() });
const view = new MapView();
view.onBlast = (kind, flight, shot) => audio.strike(kind, flight / 1000, shot);
view.onThunder = () => { if (started) audio.thunder(); };
// Umgebungsklang nach dem, was auf der Karte zu sehen ist; ein Hintergrundtab ist ohnehin still
window.setInterval(() => {
  if (document.hidden) return;
  const q = started && !filmOpen() ? view.sight(s) : null;
  audio.setScene(q ? mix(q) : airOf(filmOpen() ? filmKind() : stage.kind), q?.herd);
}, 700);
const day = new DayLoop(); // rechnet Spieltage in kleinen Teilen
let inLoop = false, fullDue = false; // Meldungen aus der Spielschleife zeichnen die Oberfläche höchstens einmal je Bild
let lastFull = 0, lastPanel = 0;
let hoverDue: [number, number, number, number] | null = null;
let speed = 0;
let lastSpeed = 1;
let started = false;
// Startbildschirm: offen bis „Neues Spiel“ oder ein Spielstand; nach „Neues Spiel“ im laufenden Spiel geht es direkt zur Länderwahl
let titleOpen = (() => { try { const skip = sessionStorage.getItem('meridian.pick') === '1'; sessionStorage.removeItem('meridian.pick'); return !skip; } catch { return true; } })();
const stage = new Stage();
function syncTitle() {
  const on = titleOpen && !started;
  if (document.body.classList.toggle('titled', on)) { stage.start(); audio.setMood('title'); } else { stage.stop(); if (!started) audio.setMood('peace'); }
  // Hinter dem Startbildschirm muss die Karte nicht mitlaufen
  if (view.app.ticker) { if (on || filmOpen()) view.app.ticker.stop(); else if (!view.app.ticker.started) view.app.ticker.start(); }
}
const selected = new Set<number>();
/** Zwischensequenzen: 0 aus, 1 nur zum Mitspielen, 2 alle. Kurze Filme halten Abstand, sonst kommt die Eilmeldung. */
let filmMode: 0 | 1 | 2 = (() => { try { const v = localStorage.getItem('meridian.films'); return v === '0' ? 0 : v === '1' ? 1 : 2; } catch { return 2; } })();
const FILM_GAP_MS = 60_000, ASK_GAP_MS = 30_000, BIG_GAP_MS = 15_000; // Szenen zum Mitspielen dürfen dichter kommen als solche zum Zuschauen
const studio: Studio = { press: (a, v) => act(a, v), win: () => winCtx(), past: (from) => tidyPast(s.chronicle ?? []).filter((x) => x.day > from && x.cls).slice(-3).map((x) => logText(x)), heard: (c) => { const was = log.slice(); runCommand(c); const n = log.find((x) => !was.includes(x) && !x.world); return n ? logText(n) : ''; }, s: () => s, name: (c) => name(c), run: (c) => runCommand(c), fmt: (v) => fmt(v), date: () => fdate(), warScene: (by, on) => warScene(by, on) };
const FILMS = [summitFilm, phoneFilm, speechFilm, battleFilm, plotFilm, needFilm, captiveFilm, cabinetFilm, yearFilm, sagaFilm, guestFilm, demandFilm, moleFilm, countFilm, laneFilm, agentFilm, forgeFilm, bridgeFilm, huntFilm, cipherFilm, kickFilm, feastFilm, outageFilm, blazeFilm, bandFilm, fakeFilm, ratFilm, landFilm, duelFilm, lionFilm, craneFilm, balloonFilm, photoFilm, crestFilm, museumFilm, townFilm, salvoFilm, shredFilm, coonFilm, trainFilm, boatFilm, cogsFilm, dogFilm, sockFilm, lampFilm, questFilm, sweepFilm, coinFilm, veilFilm, coupFilm, glyphFilm, raftFilm, fleeFilm, quizFilm, fourFilm, floeFilm, stillFilm, spanFilm, curlFilm, eggFilm, gourdFilm, sodaFilm, cargoFilm, caveFilm, fairFilm, junctionFilm, pancakeFilm, heistFilm, penpalFilm, pralineFilm, snowballFilm, dudFilm, seekFilm, morseFilm, bikeFilm, sheepFilm, circusFilm, loafFilm, barterFilm, darkFilm, petFilm, prankFilm, incogFilm, movieFilm, diveFilm, capsuleFilm, magicFilm, cakeFilm, zodiacFilm, shadowFilm, towerFilm, parcelFilm, tugFilm, anglingFilm, passesFilm, atlasFilm, marblesFilm, suitcaseFilm, fireworksFilm, soapboxFilm, geeseFilm, canteenFilm, ropeFilm, golfFilm, gamesFilm, saleFilm, roofFilm, congaFilm, courtFilm, scentFilm, tripFilm, haggleFilm, bluffFilm, internFilm, newsroomFilm, cheekFilm, overlordFilm, ladderFilm, luckFilm, giantFilm, goldenFilm, mateFilm, visitorFilm, tickFilm, salonFilm, dragonFilm, joustFilm, ferryFilm, warbondFilm, fallFilm, yokeFilm, cabalFilm, perilFilm, dryFilm, musterFilm, wedgeFilm, feudFilm, strayFilm, proxyFilm, frostFilm, wonderRaceFilm, heartsFilm, bubbleFilm, captureFilm, grumbleFilm, answerFilm, loomFilm, tollFilm, brinkFilm, affairFilm, overthrowFilm, ribbonFilm, caughtFilm, pinchFilm, squeezeFilm, votedOutFilm, fallenFilm, offerFilm, hireFilm, startupFilm, ideaFilm, aimFilm, honourFilm, promoteFilm, orderFilm, campaignFilm, spaceFilm, polarFilm, radioFilm, mazeFilm, pongFilm, mosaicFilm, gridlockFilm, paddockFilm, orchardFilm, anagramFilm];
/** Wie lange der letzte Film her sein muss: Anfang und Ende eines Krieges sollen nicht ausfallen, nur weil gerade etwas Kleines lief. */
const BIG: readonly GameEvent['type'][] = ['war', 'peace', 'capital', 'eliminated', 'vassalized', 'annexed'];
const filmGap = (e: GameEvent): number => (e.type === 'keep' || e.type === 'finale' || e.type === 'victory' || e.type === 'exile' || e.type === 'exact' || (e.type === 'course' && e.country === s.player) || (e.type === 'saga' && e.how === 'end') ? 0 : BIG.includes(e.type) || (e.type === 'strike' && e.kind === 'nuke') ? BIG_GAP_MS : FILM_GAP_MS);
/** Karten mit eigenen Bildern haben ihre eigene Szene. */
const drawnFilm = (id: string) => (id in DEAL_FILM ? FILMS[DEAL_FILM[id as keyof typeof DEAL_FILM]](studio, true) : null);
/** Kleine Abenteuer, die mit einem spielbaren Film beginnen, wenn nicht gerade einer lief. */
const PLAY: Partial<Record<GameEvent['type'], number>> = { radio: RADIO_FILM, conga: CONGA_FILM, maze: MAZE_FILM, pong: PONG_FILM, mosaic: MOSAIC_FILM, gridlock: GRIDLOCK_FILM, paddock: PADDOCK_FILM, orchard: ORCHARD_FILM, anagram: ANAGRAM_FILM, roof: ROOF_FILM, golf: GOLF_FILM, rope: ROPE_FILM, canteen: CANTEEN_FILM, geese: GEESE_FILM, soapbox: SOAPBOX_FILM, fireworks: FIREWORKS_FILM, suitcase: SUITCASE_FILM, marbles: MARBLES_FILM, atlas: ATLAS_FILM, passes: PASSES_FILM, angling: ANGLING_FILM, tug: TUG_FILM, parcel: PARCEL_FILM, tower: TOWER_FILM, shadow: SHADOW_FILM, zodiac: ZODIAC_FILM, cake: CAKE_FILM, magic: MAGIC_FILM, capsule: CAPSULE_FILM, dive: DIVE_FILM, movie: MOVIE_FILM, incog: INCOG_FILM, prank: PRANK_FILM, pet: PET_FILM, dark: DARK_FILM, barter: BARTER_FILM, loaf: LOAF_FILM, circus: CIRCUS_FILM, sheep: SHEEP_FILM, bike: BIKE_FILM, morse: MORSE_FILM, seek: SEEK_FILM, dud: DUD_FILM, snowball: SNOWBALL_FILM, praline: PRALINE_FILM, penpal: PENPAL_FILM, heist: HEIST_FILM, pancake: PANCAKE_FILM, junction: JUNCTION_FILM, fair: FAIR_FILM, cave: CAVE_FILM, cargo: CARGO_FILM, soda: SODA_FILM, gourd: GOURD_FILM, egg: EGG_FILM, curl: CURL_FILM, span: SPAN_FILM, still: STILL_FILM, floe: FLOE_FILM, four: FOUR_FILM, quiz: QUIZ_FILM, raft: RAFT_FILM, glyph: GLYPH_FILM, veil: VEIL_FILM, coin: COIN_FILM, sweep: SWEEP_FILM, quest: QUEST_FILM, lamp: LAMP_FILM, sock: SOCK_FILM, dog: DOG_FILM, cogs: COG_FILM, boat: BOAT_FILM, coon: COON_FILM, shred: SHRED_FILM, museum: MUSEUM_FILM, balloon: AIR_FILM, lion: LION_FILM, tvduel: DUEL_FILM, guest: GUEST_FILM, rat: RAT_FILM, fake: FAKE_FILM, band: BAND_FILM, blaze: BLAZE_FILM, outage: OUT_FILM, feast: FEAST_FILM, kick: KICK_FILM, cipher: CIPHER_FILM, mole: MOLE_FILM };
const filmFor = (e: GameEvent): number => (e.type === 'saga' ? (e.how === 'scene' ? 9 : -1) : e.type === 'exile' ? (e.what === 'start' && s.flee && !filmOpen() ? FLEE_FILM : -1) : e.type === 'coup' ? (e.how === 'night' ? PALACE_FILM : -1) : e.type === 'lander' ? (e.how === 'start' ? LAND_FILM : -1) : e.type === 'train' ? (e.how === 'start' ? TRAIN_FILM : -1) : e.type === 'crane' ? (e.how === 'start' ? CRANE_FILM : -1) : e.type === 'photo' ? (e.how === 'start' ? PHOTO_FILM : -1) : e.type === 'town' ? (e.how === 'start' ? TOWN_FILM : -1) : e.type === 'salvo' ? (e.how === 'start' ? SALVO_FILM : -1) : e.type === 'crest' ? (e.how === 'start' ? CREST_FILM : -1) : e.type in PLAY && 'how' in e ? (e.how === 'start' && sinceFilm() >= ASK_GAP_MS ? PLAY[e.type]! : -1) : e.type === 'plot' ? (e.what === 'start' ? 4 : -1) : e.type === 'demand' ? (e.how === 'new' && sinceFilm() >= ASK_GAP_MS ? DEMAND_FILM : -1) : e.type === 'beach' ? (e.how === 'sail' || e.how === 'fooled' || e.how === 'leak' ? LANE_FILM : -1) : e.type === 'agent' ? (e.how === 'ask' && sinceFilm() >= ASK_GAP_MS ? SAFE_FILM : -1) : e.type === 'forge' ? (e.how === 'test' && sinceFilm() >= ASK_GAP_MS ? FORGE_FILM : -1) : e.type === 'polar' ? (e.how === 'card' && s.polar?.card === 'gap' && sinceFilm() >= ASK_GAP_MS ? POLAR_FILM : -1) : e.type === 'convoy' ? (e.how === 'spotted' && sinceFilm() >= ASK_GAP_MS ? HUNT_FILM : -1) : e.type === 'dilemma' || e.type === 'year' ? (sinceFilm() >= (e.type === 'year' ? FILM_GAP_MS : ASK_GAP_MS) ? (e.type === 'year' ? 8 : 7) : -1) : e.type === 'captive' ? (e.how === 'lost' || (e.how === 'caught' && sinceFilm() >= ASK_GAP_MS) ? 6 : -1) : 'how' in e && e.how === 'start' ? ['summit', 'showdown', 'speech', 'clash', '', 'need'].indexOf(e.type) : -1);
/** Karten, die als Szene erzählt werden: Kennung der Karte und wer berichtet. */
function cardScene(e: GameEvent): [string, 'emil' | 'otto' | 'mara'] | null {
  switch (e.type) {
    case 'chance': return e.how === 'open' ? ['chance', 'emil'] : null;
    case 'agent': return e.how === 'ask' || e.how === 'caught' ? [e.how === 'ask' ? 'agent' : 'caught', 'mara'] : null;
    case 'bubble': return e.how === 'start' || e.how === 'sign' ? ['bubble', 'mara'] : null;
    case 'golden': return e.how === 'ask' ? ['golden', 'emil'] : null;
    case 'coup': return e.how === 'start' ? ['coup', 'mara'] : null; // die Nacht selbst ist ein eigener Film (coupFilm)
    case 'upset': return e.how === 'out' || e.how === 'won' ? ['upset', 'mara'] : null;
    case 'wedge': return e.how === 'start' ? ['wedge', 'emil'] : null;
    case 'convoy': return e.how === 'start' || e.how === 'spotted' ? ['convoy', 'otto'] : null;
    case 'pinch': return e.how === 'start' ? ['pinch', 'emil'] : null;
    case 'dry': return e.how === 'start' ? ['dry', 'emil'] : null;
    case 'gavel': return e.how === 'start' ? ['gavel', 'otto'] : null;
    case 'fall': return e.how === 'start' ? ['fall', 'mara'] : null;
    case 'jab': return e.how === 'start' ? ['jab', 'mara'] : null;
    case 'worldgames': return e.how === 'bid' || e.how === 'train' || e.how === 'start' ? ['worldgames', 'mara'] : null;
    case 'judge': return ['judge', 'mara'];
    case 'baron': return ['baron', 'otto'];
    case 'bazaar': return e.how === 'open' ? ['bazaar', 'emil'] : e.how === 'bid' ? ['bazaarBid', 'emil'] : null;
    case 'storm': return e.how === 'warn' ? ['storm', 'emil'] : e.how === 'need' ? ['stormHelp', 'mara'] : null;
    case 'amass': return e.how === 'ready' ? ['amass', 'otto'] : null;
    case 'spoils': return e.how === 'cut' ? ['spoils', 'mara'] : null;
    case 'giveback': return e.how === 'start' ? ['giveback', 'mara'] : null;
    case 'regain': return e.how === 'start' ? ['regain', 'otto'] : e.how === 'chance' ? ['rgnchance', 'otto'] : null;
    case 'tide': return e.how === 'start' ? ['tide', 'otto'] : null;
    case 'nap': return e.how === 'start' ? ['nap', 'otto'] : null;
    case 'phoenix': return e.how === 'start' ? ['phoenix', 'mara'] : null;
    case 'nextdoor': return e.how === 'start' ? ['nextdoor', 'otto'] : null;
    case 'hands': return e.how === 'open' ? ['hands', 'mara'] : null;
    case 'last': return e.how === 'start' ? ['last', 'otto'] : null;
    case 'kessel': return e.how === 'in' || e.how === 'foe' ? ['kessel', 'otto'] : null;
    case 'meteor': return e.how === 'fall' ? ['meteor', 'emil'] : e.how === 'meet' ? ['meteorMeet', 'otto'] : e.how === 'won' ? ['meteorWon', 'emil'] : null;
    case 'pirate': return e.how === 'come' ? ['pirate', 'otto'] : e.how === 'won' ? ['pirateWon', 'otto'] : null;
    case 'grum': return e.how === 'wake' ? ['grum', 'otto'] : null;
    case 'oracle': return e.how === 'ask' || e.how === 'end' ? ['oracle', 'mara'] : null;
    case 'gears': return s.gears?.ask && (e.how === 'ask' || e.how === 'theirs') ? ['gears', 'mara'] : null;
    case 'idea': return e.how === 'gift' ? ['stars', 'emil'] : e.how === 'mix' && s.ideas?.mix ? ['mix', 'emil'] : null;
    case 'dragon': if (e.how === 'duel') return ['joust', 'otto']; return e.how === 'egg' || e.how === 'grown' ? ['dragon', 'emil'] : null;
    case 'alien': return e.how === 'crash' || e.how === 'seen' || e.how === 'back' ? ['alien', 'emil'] : null;
    case 'broker': return e.how === 'open' ? ['broker', 'emil'] : null;
    case 'clock': return e.how === 'meet' ? ['clock', 'emil'] : null;
    case 'gazette': return e.how === 'open' ? ['gazette', 'mara'] : null;
    case 'thief': return e.how === 'jail' || e.how === 'hire' || e.how === 'pay' ? null : ['thief', 'emil'];
    case 'voyage': return e.how === 'offer' || e.how === 'stop' || e.how === 'home' || e.how === 'late' ? ['voyage', 'mara'] : null;
    case 'fini': return e.how === 'start' || e.how === 'won' || e.how === 'lost' || e.job ? null : ['fini', 'mara'];
    case 'ladder': return e.how === 'top' ? ['ladder', 'emil'] : e.how === 'ask' || e.how === 'debt' ? ['ladder', 'mara'] : null;
    case 'liege': return e.how === 'start' ? ['liege', 'mara'] : null;
    case 'warbond': return e.how === 'start' ? ['warbond', 'emil'] : null;
    case 'yoke': return e.how === 'ask' || e.how === 'doubt' || e.how === 'found' ? ['yoke', 'otto'] : null;
    case 'cabal': return e.how === 'start' ? ['cabal', 'emil'] : null;
    case 'giant': return e.how === 'start' || e.how === 'last' ? ['giant', 'emil'] : null;
    case 'frost': return e.how === 'ask' ? ['frost', 'otto'] : null;
    default: return null;
  }
}
/** Läuft vor dem ersten Tag: wer du bist und wer dir im Nacken sitzt. */
function playOpening(): void { if (filmMode === 2) playFilm(s.saga ? sagaIntro(studio) : openingFilm(studio)); }
// ids: Länder-IDs, deren Namen eingesetzt werden; keys: Textschlüssel, die übersetzt eingesetzt werden
const log: Note[] = [];
const note = (n: Note) => addNote(log, n, performance.now());
let logOpen = !matchMedia('(max-width:640px),(max-height:500px)').matches; // Meldungsfenster; auf dem Handy öffnet es die Glocke
let logWorld = false; // Reiter „Welt“ statt „Für dich“
let worldSeen = 0; // letzte Weltmeldung, die der Spieler gesehen hat
let pauseNote = ''; // warum das Spiel von selbst angehalten hat
// Entscheidungen: eine offen, die übrigen warten als Zeilen darunter
const deck = new Deck();
let slowOn = (() => { try { return localStorage.getItem('meridian.slow') !== '0'; } catch { return true; } })(); // Zeitlupe, solange eine Entscheidung offen liegt
let askHolds = false; // die offene Karte wartet auf eine Antwort: Die Zeit steht
const holding = (): boolean => slowOn && askHolds && deck.asking();
/** In den Einstellungen und Spielständen steht die Zeit wie in der Spielhilfe: Auf dem Handy verdecken sie die ganze Karte. */
const inMenus = (): boolean => started && (soundOpen || savesOpen);
/** Der Schluss einer Partie liegt über der Karte: Bis „Weiterspielen“ steht die Zeit, sonst liefen dahinter Jahre vorbei und neue Szenen legten sich darüber. */
const atResult = (): boolean => resultOpen && !!s.result && !gameOver;
const pace = () => (holding() || inMenus() || atResult() ? 0 : slowOn && deck.slow(performance.now()) ? Math.min(SLOW_PACE, SPEEDS[speed]) : SPEEDS[speed]);
let gameOver = false, overExile = false; // overExile: Die Partie endete im Exil, nicht mit dem Fall des Landes
let sagaPickOpen = false, sagaAlbum = 0, sagaPage = 0, sagaTag: string = SAGA_TAGS[0]; // Kampagne im Startbildschirm
let arcadeOpen = false; // Abenteuer im Startbildschirm, ohne Partie
/** Land, das in den Abenteuern vom Startbildschirm aus dabei ist: das der letzten Partie, sonst eines zur Sprache */
function arcadeLand(): number {
  const last = saves.filter((e) => e.player).sort((a, b) => b.savedAt.localeCompare(a.savedAt))[0]?.player, at = (tag?: string | null) => s.countries.findIndex((c) => c.tag === tag && c.alive);
  return [last, lang() === 'de' ? 'DEU' : 'GB1'].map(at).find((i) => i >= 0) ?? Math.max(0, s.countries.findIndex((c) => c.alive));
}
/** Welt für diese Abenteuer: dieselbe wie im Hintergrund, nur mit einem Land für den Spieler. Gespielt wird ohnehin in einer Kopie. */
const arcadeWorld = (): GameState => ({ ...s, player: arcadeLand() });
const arcadeCtx = (): WinCtx => ({ ...winCtx(), s: arcadeWorld() });
/** Wo ein Abenteuer spielt: in der laufenden Partie oder vom Startbildschirm aus */
const stagehand = (): Studio => (started ? studio : { ...studio, s: arcadeWorld });
let chalOpen = false; // Auswahl der Herausforderungen im Startbildschirm
let newBest = false;
// Solange eine Maustaste auf der Oberfläche gedrückt ist, wird sie nicht neu aufgebaut,
// sonst verschwindet der Knopf zwischen Drücken und Loslassen und der Klick geht verloren.
let uiHeld = false;
let pending: '' | 'dynamic' | 'full' = '';
let warAsk = -1; // Land, über dessen Angriff der Kriegsrat gerade berät
let pendingYield = -1; // Land, dem wir uns nach dem zweiten Klick unterwerfen
type OfferKind = 'peace' | 'vassal' | 'alliance' | 'tribute';
let offers: { from: number; kind: OfferKind }[] = [];
const addOffer = (from: number, kind: OfferKind) => { if (!offers.some((o) => o.from === from && o.kind === kind)) offers.push({ from, kind }); };
const dropOffers = (from: number, kinds: OfferKind[] = ['peace', 'vassal', 'alliance']) => { offers = offers.filter((o) => o.from !== from || !kinds.includes(o.kind)); };
let goal: VictoryGoal = { type: 'endless' };
const AGGRESSION = [0.5, 1, 1.6]; // KI ruhig / normal / angriffslustig
// Die allererste Partie beginnt gemütlich, ab der zweiten gilt „Normal“
const firstGame = (() => { try { return localStorage.getItem('meridian.intro') !== '1'; } catch { return false; } })();
let aggression = firstGame ? 0 : 1;
let skill = firstGame ? 0 : 1; // Können der Bots: Einsteiger / normal / Meister
let rankOpen = false;
let poster: { url: string; blob: Blob; file: string; msg: string } | null = null; // Erinnerungsbild, liegt über allen Fenstern
let posterBusy = false;
let projOpen = false;
let armyListOpen = false; // Liste der eigenen Armeen im Übersichtspanel aufgeklappt // Liste der Großprojekte im eigenen Panel aufgeklappt
// „Erste Schritte“ erscheint im ersten Spiel, bis man es wegklickt
// Wann das Spiel von selbst anhält (in den Klang-Einstellungen wählbar, gespeichert im Browser)
type PauseKey = 'war' | 'capital' | 'offer' | 'army';
const PAUSE_KEYS: PauseKey[] = ['war', 'capital', 'offer', 'army'];
const pauseOn: Record<PauseKey, boolean> = (() => {
  const d: Record<PauseKey, boolean> = { war: true, capital: true, offer: false, army: false };
  try { return { ...d, ...JSON.parse(localStorage.getItem('meridian.pause') || '{}') }; } catch { return d; }
})();
function savePause() { try { localStorage.setItem('meridian.pause', JSON.stringify(pauseOn)); } catch { /* egal */ } }
// Tipps beim ersten Mal: erscheinen einmal, wenn eine Lage zum ersten Mal eintritt (gemerkt im Browser)
type TipKey = `f_${string}` | 'war' | 'besieged' | 'armyLost' | 'manpower' | 'threat' | 'vassal' | 'weary' | 'restless' | 'gold' | 'watch';
let tipOpen: TipKey | null = null;
const tipsSeen: Set<string> = (() => { try { return new Set(JSON.parse(localStorage.getItem('meridian.tips') || '[]')); } catch { return new Set(); } })();
let tipWin: WindowId | null = null, tipPage: PageId | undefined; // Fenster und Seite, die der Tipp öffnen kann
const pageOf: Partial<Record<WindowId, PageId>> = {}; // zuletzt aufgeschlagene Seite je Fenster
let tipShown = false; // stand der offene Tipp schon da? Fragen und Landestafeln gehen vor
let tipDay = 0; // Tag des letzten Tipps zu einer Möglichkeit
function showTip(k: TipKey, w: WindowId | null = null, pg?: PageId) {
  if (s.exile || tipOpen || introOpen || tipsSeen.has(k)) return;
  tipOpen = k; tipWin = w; tipPage = pg; tipShown = false;
  tipsSeen.add(k); keepTips();
  render();
}
const keepTips = (): void => { try { localStorage.setItem('meridian.tips', JSON.stringify([...tipsSeen])); } catch { /* egal */ } };
/** Was der Tipp erklärt, ist vorbei: weg damit. Kam er gar nicht erst zu Wort, gibt es ihn beim nächsten Mal. */
function dropTip(): void { if (!tipOpen) return; if (!tipShown && tipsSeen.delete(tipOpen)) keepTips(); tipOpen = null; }
/** Beim Zuschauen am Handy fehlt das Fenster „Die Welt im Blick“, das sonst sagt, wie man ein Land übernimmt. */
function watchTip(): void { tipOpen = matchMedia('(max-width:640px)').matches ? 'watch' : null; tipWin = null; }
// Größe der Bedienelemente (Barrierefreiheit, kleine oder sehr große Bildschirme), gespeichert im Browser
// Protokoll: Weltgeschehen nur aus deiner Nähe (Nachbarn, Partner, Gegner, die fünf Großmächte)
let logNear = (() => { try { return localStorage.getItem('meridian.near') !== '0'; } catch { return true; } })();
let nightOn = (() => { try { return localStorage.getItem('meridian.night') !== '0'; } catch { return true; } })(); // Nacht zieht über die Karte
let colorblind = (() => { try { return localStorage.getItem('meridian.cb') === '1'; } catch { return false; } })();
/** Farben für Rot-Grün-Schwäche: auf der Karte und in allen Fenstern steht Blau statt Grün für das Gute. */
function showPalette(): void { setDiploPalette(colorblind); document.documentElement.classList.toggle('noredgreen', colorblind); }
const UI_SCALES = [0.9, 1, 1.15, 1.3, 1.5, 1.75];
/** Wie oft die Partie etwas fragt: 0 selten, 1 normal, 2 oft. */
let askRate: 0 | 1 | 2 = (() => { try { const v = Number(localStorage.getItem('meridian.asks') ?? 0); return v === 1 || v === 2 ? v : 0; } catch { return 0; } })();
let uiScale = (() => { try { const v = Number(localStorage.getItem('meridian.uiScale')); return UI_SCALES.includes(v) ? v : 0; } catch { return 0; } })(); // 0: noch nichts gewählt
/** Größer geht es auf diesem Bildschirm nicht: Sonst passen Karten und ihre Antworten nicht mehr aufs Handy. */
const uiCap = () => Math.max(1, UI_SCALES.filter((v) => v <= Math.min(innerWidth / (innerWidth <= 640 ? 335 : 900), innerHeight / 340)).pop() ?? 1);
/** Ohne eigene Wahl wächst die Bedienung auf großen Bildschirmen mit, sonst wären Schrift und Knöpfe dort winzig. */
const uiAuto = () => (innerWidth >= 3300 && innerHeight >= 1700 ? 1.75 : innerWidth >= 2400 && innerHeight >= 1200 ? 1.3 : innerWidth >= 1800 && innerHeight >= 1040 ? 1.15 : 1);
let uiz = uiScale || 1; // die wirklich benutzte Größe
function applyUiScale() {
  fitTop();
  topH = -1; // neu messen
}
/** Vergrößerte Bedienelemente brauchen die zweizeilige Kopfleiste und den flachen Startbildschirm früher, als es das Fenster allein verrät. */
function fitTop() {
  uiz = Math.min(uiScale || uiAuto(), uiCap());
  document.documentElement.style.setProperty('--uiz', String(uiz));
  setMapUi(innerWidth > 640 ? uiz : 1);
  const c = document.documentElement.classList, wide = innerWidth > 640 && innerHeight > 500;
  c.toggle('tight', wide && innerWidth / uiz <= 1200);
  c.toggle('broad', wide && innerWidth / uiz >= 1180);
  c.toggle('mid', wide && innerHeight / uiz <= 900);
  c.toggle('snug', wide && innerHeight / uiz <= 780);
  c.toggle('low', wide && innerHeight / uiz <= 700);
  c.toggle('thin', innerWidth <= 640 && innerWidth / uiz <= (uiz > 1 ? 380 : 350)); // schmales Handy oder große Schrift am Handy
}
addEventListener('resize', fitTop);
let introOpen = false; // die Einführung zum Mitmachen läuft (ui/coach.ts)
let coachFrom = 0; // Spieltag, an dem der laufende Schritt begann
let coachAt = 0, coachSeen = -1, coachWon = false; // laufender Schritt und der zuletzt gezeichnete
let coachLost = false; // der letzte Marschbefehl führte nirgendwohin
let coachShown = false; // „Zeig es mir“ schon gedrückt: Danach macht der Berater es auf Wunsch vor
let storyWaits = false; // eine Szene der Kampagne hat sich während der Einführung geöffnet und kommt danach
const coachDid = new Set<string>(); // Befehle, die seit dem letzten Schritt gelungen sind
function startCoach() {
  introOpen = true; storyWaits = coachShown = false; coachAt = 0; coachFrom = s.day; coachDid.clear(); speed = 0;
  selected.clear(); win = ''; savesOpen = rankOpen = sideMin.sit = sideMin.army = false; tipOpen = null; view.selectedCountry = -1; view.invalidate();
}
/** Nach der Einführung: Die Szene, die solange gewartet hat, wird jetzt erzählt. */
function tellStory(): void {
  if (!storyWaits) return;
  storyWaits = false;
  if (s.saga?.open && filmMode && !gameOver) queueMicrotask(() => { if (!filmOpen()) playFilm(sagaFilm(studio, true)); });
}
/** Der Berater tritt zurück, damit Karten und Lage wieder zu sehen sind. Er bleibt in der Spielhilfe. */
function leaveCoach() {
  introOpen = false; try { localStorage.setItem('meridian.intro', '1'); } catch { /* egal */ }
  note({ day: s.day, key: 'ev_coachLeft', ids: {}, cls: 'good' }); tellStory();
  if (view.viewport.screenHeight > view.viewport.screenWidth) focusCountry(s.player);
}
/** Hat der Spieler den Handgriff ausgeführt? Dann der nächste, mit freier Karte. */
function stepCoach() {
  const c = view.selectedCountry, at = coachNext(coachAt, { armies: s.armies.filter((a) => a.owner === s.player && selected.has(a.id)).length, speed, foreign: c >= 0 && c !== s.player, did: coachDid, tiny: s.stats[s.player].cells < COACH_ROOM, bare: !s.armies.some((a) => a.owner === s.player) });
  if (at !== coachAt) { const on = at > coachAt && (coachAt > 0 || selected.size > 0); goCoach(at); coachWon = on; }
  const on = coachDrift(coachAt, s.day - coachFrom);
  if (on < 0) leaveCoach(); else if (on !== coachAt) goCoach(on);
}
function goCoach(at: number) {
  coachAt = at; coachFrom = s.day; coachWon = coachLost = coachShown = false; coachDid.clear();
  const id = COACH_STEPS[at];
  if (id === 'play' || id === 'research') selected.clear();
  if (id === 'land' || id === 'end') win = '';
  if (id === 'research' || id === 'city' || id === 'land') { speed = 0; view.selectedCountry = -1; view.invalidate(); }
  audio.play(id === 'end' ? 'triumph' : 'notify');
}
// Spielhilfe (ui/help.ts): Solange sie offen ist, steht die Zeit
let helpOpen = false, helpTopic = -1, helpQuery = '', helpHeld = false;
const helpCtx = (): HelpCtx => ({ esc, icon: (n) => icon(n as keyof typeof ICONS), touch: touchUI(), playing: started && s.player >= 0 && !gameOver && !s.exile, paused: helpHeld, topic: helpTopic, q: helpQuery });
function openHelp(i: number) {
  if (!helpOpen) { helpQuery = ''; helpHeld = started && speed > 0; if (helpHeld) speed = 0; }
  helpOpen = true; modeMenu = false; helpTopic = HELP[i] ? i : -1; newsOpen = savesOpen = rankOpen = false;
}
function closeHelp() {
  if (!helpOpen) return;
  helpOpen = false;
  if (helpHeld && speed === 0 && !gameOver) speed = lastSpeed;
  helpHeld = false;
}
/** Touch-Bedienung ohne Maus (Handy, Tablet): Hinweise nennen dann Knöpfe statt Tasten. */
// „Was ist neu?“: einmal je Ausgabe für wiederkehrende Spieler auf dem Startbildschirm
const NEWS_ID = NEWS[0].de[0]; // neue Überschrift ganz oben: Das Fenster zeigt sich einmal wieder
let newsOpen = (() => { try { return titleOpen && localStorage.getItem('meridian.news') !== NEWS_ID && localStorage.getItem('meridian.intro') === '1'; } catch { return false; } })();
const introSeen = () => { try { return localStorage.getItem('meridian.intro') === '1'; } catch { return true; } };
let resultOpen = false;
let finaleEnd: FinalePath | '' = ''; // Schlussbild der Weltordnung
const ui = document.getElementById('ui')!;

// Wer zum ersten Mal hier ist, kennt nichts Altes: Ihm ist „Was ist neu?“ nicht neu, auch nicht nach der ersten Partie
try { if (localStorage.getItem('meridian.news') === null && localStorage.getItem('meridian.intro') !== '1') localStorage.setItem('meridian.news', NEWS_ID); } catch { /* egal */ }

// Spielstände
const AUTOSAVE_DAYS = 30;
const AUTOSAVE_MIN_MS = 60_000; // bei hohem Tempo höchstens einmal pro Minute, Speichern kostet spürbar Zeit
let lastAutosaveAt = 0;
const store = new IdbSaveStore();
let saves: SaveEntry[] = [];
let savesOpen = false;
let saveMsg = '';
let pendingDelete = '';
let pendingNew = false; // „Neues Spiel“ wartet auf Bestätigung
const scrollOf: Record<string, string> = {}; // wozu die Rollstände von Fenster und Seitenfeld gehören
let pendingResign = false; // „Aufgeben“ wartet auf Bestätigung
const sideMin = { sit: false, army: false }; // eingeklappt, damit mehr Karte frei ist: Lage und Armee je für sich, ein Land öffnet sich beim Antippen immer
let lastAutosave = 0;
let saving = false;
let persistAsked = false;
// Update: neuere Version online gefunden
let update: BuildInfo | null = null;
let updating = false;
// Klang
let soundOpen = false;
const soundPanel = Object.assign(document.createElement('div'), { className: 'sound', hidden: true });
soundPanel.setAttribute('role', 'dialog');
let battling = new Set<number>();
/** Was zuletzt für und gegen jede kämpfende eigene Armee sprach. Beim Rückzug ist es zu spät, danach zu fragen. */
const fightWhy = new Map<number, { cell: number; day: number; plus?: string; minus?: string; word?: Course }>();
type Course = 'good' | 'bad' | 'even';
/** Wer weicht wohl zuerst? good: der Gegner. */
const courseOf = (x: FightInfo): Course => { const q = x.own / Math.max(0.1, x.foe); return q > 1.25 ? 'good' : q < 0.8 ? 'bad' : 'even'; };

const tip = Object.assign(document.createElement('div'), { className: 'tip', hidden: true });
const boxEl = Object.assign(document.createElement('div'), { className: 'box', hidden: true });
const fileInput = Object.assign(document.createElement('input'), { type: 'file', accept: '.meridian', hidden: true });

/** Geht es ohne Hauptmenü gleich in eine Partie (Launcher, Herausforderung noch einmal)? */
const bootsInto = (): boolean => { try { return !!(localStorage.getItem('meridian.resume') || sessionStorage.getItem('meridian.challenge')); } catch { return false; } };
async function boot() {
  initI18n();
  document.getElementById('map')!.after(stage.canvas);
  if (titleOpen) { document.body.classList.add('titled'); stage.start(); }
  document.documentElement.lang = lang();
  const splash = ui.querySelector('.splash #loading'); // das Ladebild aus index.html bleibt stehen, bis der Startbildschirm fertig ist
  if (splash) splash.textContent = t('worldLoad'); else ui.innerHTML = waitScreen(`<p id="loading">${esc(t('worldLoad'))}</p>`);
  // Pixi zeichnet Schrift nur einmal: die Schriften müssen vorher geladen sein
  await Promise.allSettled(['16px Marcellus', '600 16px "Barlow Semi Condensed"', '700 16px "Barlow Semi Condensed"'].map((x) => document.fonts.load(x)));
  scn = await loadScenario('modern');
  // Welt und Karte brauchen auf einem Handy über eine Sekunde: Das Menü erscheint vorher. Klicks darauf warten so lange
  let ready = () => {};
  if (titleOpen && !bootsInto()) {
    applyUiScale();
    try { saves = await store.list(); } catch { /* meldet sich gleich noch einmal */ }
    mount(ui, [titleScreen()]);
    ready = holdClicks(ui);
    await painted();
  }
  s = createGame(scn, (Date.now() % 1e9) | 0);
  await view.init(document.getElementById('map')!, s);
  bindInput();
  // Für automatische Browser-Tests (nur im Entwicklungsmodus)
  if (import.meta.env.DEV) Object.assign(window, { __meridian: { get s() { return s; }, set s(v: GameState) { s = v; }, view, selected, tick, applyCommand, handleEvents, openCards, deck, dayDone, askPace } });
  applyUiScale();
  view.night = nightOn;
  showPalette();
  render();
  // „Letztes Spiel fortsetzen“ im Launcher: Spielstand einmalig gleich laden
  let resume: string | null = null;
  try { resume = localStorage.getItem('meridian.resume'); localStorage.removeItem('meridian.resume'); } catch { /* kein Speicher */ }
  void (resume ? actSave('load', resume) : refreshSaves());
  let again: string | null = null;
  try { again = sessionStorage.getItem('meridian.challenge'); sessionStorage.removeItem('meridian.challenge'); } catch { /* kein Speicher */ }
  if (again && !resume) { if (again.startsWith('saga:')) beginSaga(again.slice(5)); else beginChallenge(again); render(); }
  warmArt(Object.values(W_ART)); drawFresh((art, id, foe) => (s.player < 0 || (!CARD_SCENES && !id.startsWith('play:')) ? '' : id.startsWith('film:') ? filmPic(art, id, () => FILMS[+id.slice(5)](studio, false)) : id.startsWith('play:') ? playPic(art, `${id}-${s.countries[s.player].tag}-${foe}`, () => drillShot(s, id.slice(5), foe)) : cardPic(art, id, s.countries[s.player], s.countries[foe])));
  view.warm(s);
  let acc = 0, last = performance.now(), busyMs = 0;
  const onMap = (cell: number) => {
    if (!started || titleOpen || introOpen) return null;
    const q = view.viewport.toScreen((cell % s.W + 0.5) * CELL, (Math.floor(cell / s.W) + 0.5) * CELL);
    const k = Math.max(0.78, Math.min(1.15, 0.35 + view.viewport.scale.x * 0.55));
    return q.x < -40 || q.y < -40 || q.x > innerWidth + 40 || q.y > innerHeight + 40 ? null : { x: q.x, y: view.aboveName(q.x, q.y, 50 * k), k };
  };
  const drawFinds = mountFinds({
    s: () => s, fmt, at: onMap,
    take: () => { settle(); const ok = applyCommand(s, s.player, { t: 'find' }); if (ok) { audio.play('cheer'); render(); } return ok; },
  }, ui);
  const drawSign = mountGearSign({ s: () => s, date: fdate, at: onMap, open: () => { win = 'council'; pageOf.council = 'hall'; savesOpen = rankOpen = false; render(); } }, ui);
  const drawMini = mountMini({
    s: () => s, live: () => started && !titleOpen && !filmOpen() && innerHeight >= 700 * uiz /* sonst läge sie unter der Leiste links */, look: () => (s.player >= 0 ? modeLook(s, 'diplomacy') : null) ?? s.countries.map((c) => c.color),
    sight: () => { const v = view.viewport; return { left: v.left, top: v.top, w: v.worldScreenWidth, h: v.worldScreenHeight, W: v.worldWidth, H: v.worldHeight }; },
    go: (x, y) => { const v = view.viewport; v.plugins.remove('animate'); v.moveCenter(x * v.worldWidth, y * v.worldHeight); },
  }, ui);
  view.app.ticker.add(() => {
    const now = performance.now(), frame = Math.min(250, now - last);
    let built = false; // Oberfläche in diesem Bild neu aufgebaut: die Karte wartet mit großen Änderungen bis zum nächsten
    gfxFrame(now, busyMs > 10); // Bilder, in denen das Spiel selbst lange rechnet, sagen nichts über die Grafik
    last = now;
    if (started && (speed > 0 || day.busy)) {
      acc = Math.min(MAX_BEHIND, acc + (frame / 1000) * pace());
      const until = now + day.budget(pace() || SPEEDS[1], frame);
      // Höchstens ein Tag wird je Bild fertig; so kommen Oberfläche und Karte zwischen den Tagen immer an die Reihe.
      if (day.busy || (acc >= 1 && speed > 0)) {
        if (!day.busy) { acc -= 1; if (!isDay(s.settings.victory.id)) s.settings.asks = askRate; askPace(); } // Partie des Tages: für alle gleich
        if (day.run(s, until)) dayDone();
      }
      if (!day.busy) {
        // Anhalten und Entscheidungen sofort zeigen, sonst reicht es ein paar Mal je Sekunde
        if (fullDue && (speed === 0 || now - lastFull > 250)) { render(); built = true; } else renderDynamic();
        if (s.day - lastAutosave >= AUTOSAVE_DAYS && now - lastAutosaveAt >= AUTOSAVE_MIN_MS) void doAutosave();
      }
    } else if (fullDue) render();
    if (hoverDue && !day.busy) hover(...hoverDue);
    if (s.player < 0 && started && speed > 0 && !day.busy) report(now);
    driveMap(frame);
    view.update(s, selected, day.busy, built);
    drawFinds();
    drawSign();
    drawMini();
    busyMs = performance.now() - now;
  });
  // Hinter dem Startbildschirm steht die Uhr der Karte. Das erste, teure Bild entsteht trotzdem gleich nach dem Menü, sonst hinge der Klick auf „Neues Spiel“
  if (titleOpen) setTimeout(() => { if (titleOpen && !started && !filmOpen()) view.app.ticker.update(); }, 60); // das Menü ist dann schon zu sehen
  ready();
}

/** Vor jedem Tag: Keine Frage läuft ab, bevor sie zu sehen war. Und solange eine wartet oder gerade eine beantwortet ist, kommt keine neue dazu. */
function askPace(): void {
  if (s.player < 0 || gameOver) return;
  const cards = openCards();
  for (const c of cards) if (!deck.served(c.id, INVITE_MS)) keepOpen(s, c.id);
  if (isDay(s.settings.victory.id)) return; // Partie des Tages: für alle derselbe Takt
  deck.rest = CALM_MS[askRate];
  if (deck.calm(performance.now()) || cards.some((c) => !c.invite && !RUNNING.test(c.id) && deck.due(c.id))) s.asked = s.day;
  if (cards.some((c) => c.invite && deck.due(c.id))) s.adventure = s.day;
}
/** Ein Spieltag ist fertig gerechnet: Ereignisse melden, Tipps und Erfolge prüfen. */
function dayDone(): void {
  inLoop = true;
  try {
    handleEvents(s.events.splice(0)); // leeren, sonst meldet der nächste Befehl dieselben Ereignisse noch einmal
    clockKeep(s);
    checkTips();
    if (s.day % 5 === 0) checkAchievements();
    battleSounds();
  } finally { inLoop = false; }
}
/** Bringt einen angefangenen Tag zu Ende. Nötig, bevor jemand den Spielstand ändert, speichert oder einen Befehl gibt. */
function settle(): void {
  if (!day.busy) return;
  day.run(s, Infinity);
  dayDone();
}

// Neue Gefechte eigener Armeen hörbar machen und die Musikstimmung an Kriege anpassen.
function battleSounds() {
  const p = s.player;
  const now = new Set<number>();
  if (p >= 0) for (const a of s.armies) if (a.owner === p && a.battle) now.add(a.id);
  for (const id of now) if (!battling.has(id)) { audio.play('battle'); break; }
  for (const id of now) {
    if (s.day - (fightWhy.get(id)?.day ?? -9) < 3) continue; // alle paar Tage genügt
    const a = s.armies.find((x) => x.id === id)!, info = a.retreating ? null : fightInfo(s, new Set([id])), why = info?.why ?? [];
    fightWhy.set(id, { cell: a.cell, day: s.day, plus: why.find((x) => x.v > 1)?.k, minus: a.retreating ? 'run' : why.find((x) => x.v < 1)?.k, word: info ? courseOf(info) : undefined });
  }
  if (p >= 0) for (const a of s.armies) if (a.owner === p && a.cut && (a.sup ?? 1) < 0.3) fightWhy.set(a.id, { cell: a.cell, day: s.day, minus: 'cut' }); // eingekesselt: verloren auch ohne Gefecht
  view.courses = new Map([...now].flatMap((id) => { const w = fightWhy.get(id)?.word; return w === 'good' || w === 'bad' ? [[id, w] as const] : []; }));
  for (const [id, x] of fightWhy) if (s.day - x.day > 9 || s.day < x.day) fightWhy.delete(id);
  battling = now;
  audio.setHeat(now.size);
  audio.setMood(moodFor(s));
}

/** Eilmeldung zu neuen Orden: einer mit Beschreibung, mehrere als Liste. */
function awardNews(ids: string[]): Bulletin {
  const one = ids.length === 1, medals = ids.slice(0, 3).map((id) => { const a = ACHIEVEMENTS.find((x) => x.id === id)!; return medalHtml(id, a.icon, icon(A_ICON[a.icon] as keyof typeof ICONS), true); }).join('');
  return { scene: 'dawn', title: one ? t('bl_achT', { x: t('a_' + ids[0]) }) : t('bl_achsT', { n: ids.length }), text: one ? t('bl_ach', { x: t('ad_' + ids[0]) }) : ids.map((id) => t('a_' + id)).join(', '), flags: medals, bad: false, late: true, awards: ids };
}
bulletinAwards(awardNews);
/** Erfolge gelten über alle Spiele hinweg und liegen im Browser, nicht im Spielstand. */
function checkAchievements() {
  if (s.player < 0 || !s.cities || achieved.size >= ACHIEVEMENTS.length) return;
  const fresh = earned(s).filter((id) => !achieved.has(id));
  if (!fresh.length) return;
  for (const id of fresh) achieved.add(id);
  showBulletin(awardNews(fresh));
  const some = fresh.length > 1; // mehrere auf einmal: eine Zeile, ein Haken
  note({ day: s.day, key: some ? 'ev_achs' : 'ev_ach', ids: {}, keys: { a: some ? 'ach:' + fresh.join('|') : 'a_' + fresh[0] }, cls: 'good', pin: true });
  try { localStorage.setItem('meridian.ach', JSON.stringify([...achieved])); } catch { /* egal */ }
  audio.play('triumph');
  render();
}

/** Name der nächsten Stadt. Mit `sides` lieber eine Stadt dieser Länder, solange sie nicht viel weiter weg liegt: Eine Schlacht um Polen liegt nicht „bei Bratislava“, eine in Tirol nicht „bei Ljubljana“. */
function nearestCity(cell: number, ...sides: number[]): string {
  let b = 0, d = Infinity, near = -1, nd = Infinity;
  s.cities!.forEach((x, i) => {
    const n = cellDistance(cell, x.cell, s.W);
    if (n < d) { d = n; b = i; }
    if (n < nd && (sides.includes(s.core[x.cell]) || sides.includes(s.owner[x.cell]))) { nd = n; near = i; }
  });
  return s.cities![near >= 0 && nd <= Math.max(d * 2 + 3, Math.min(d * 3 + 9, 15)) ? near : b][lang()];
}
function name(id: number) { const c = s.countries[id]; return c ? countryName(c, lang()) : '?'; }

const COALITION_PAUSE_GAP = 90; // Tage
let lastCoalitionPause = -Infinity;
/** Gründe zum Anhalten, zu denen eine Karte gehört, die ihrerseits die Zeit anhält. */
const HELD_BY_CARD: ReadonlySet<string> = new Set(['proxy', 'feud', 'giant', 'court', 'hearts', 'offer', 'dilemma'].map((x) => 'ev_autoPause_' + x));
/** Krieg am kleinen Schirm: Dann schlägt sich nur Dringendes von selbst auf. */
const smallWar = (): boolean => matchMedia('(max-width:640px),(max-height:500px)').matches && s.player >= 0 && enemiesOf(s, s.player).length > 0;
let dilemmaPaused = false; // nach der Wahl geht es im alten Tempo weiter
/** Bild zum Kriegsschauplatz: Landung ohne gemeinsame Grenze, Schnee im Winter der höheren Breiten, Dünen in den Wüstenländern, sonst Panzer. */
function warScene(by: number, on: number): SceneKind {
  if (!borderLand(s, by, on).length) return 'beach';
  const at = s.countries[on].capital;
  return snowy(s, at) ? 'winter' : dusty(s, at) ? 'desert' : 'land';
}
/** Eilmeldungen: nur Ereignisse, die dich betreffen, und Atomschläge irgendwo auf der Welt. Meldet, ob es eine gab. */
function bulletin(e: GameEvent, p: number): boolean {
  const toCell = (cell?: number) => (cell === undefined ? undefined : () => showCell(cell));
  if (p < 0) return false;
  if (e.type === 'keep' && e.mark && filmMode === 2 && filmOpen()) { const g = s, wait = (): void => { if (s === g) { if (filmOpen()) setTimeout(wait, 400); else bulletin(e, p); } }; setTimeout(wait, 400); return false; } // Besuchertag erst nach dem laufenden Abenteuer
  if (filmMode === 2 && !introOpen && !gameOver && !filmOpen() && sinceFilm() >= filmGap(e)) { const f = stale(s, e) ? null : shortFilm(studio, e); if (f) { if (e.type === 'exile') clearBulletins(); else dropBulletin(subject(e, p)); playFilm(keepReel(s, e, f)); return true; } }
  let shown = false;
  const show = (scene: SceneKind, title: string, text: string, ids: number[], bad: boolean, go?: () => void, goText?: string) => { shown = true; const g = s; showBulletin({ date: fdate(), goText, go: go && (() => { if (s === g) { clearView(); go(); render(); } }), scene, title, text, flags: ids.map((c) => flagHtml(s.countries[c], 'big')).join(''), bad, sub: subject(e, p) }); };
  if (e.type === 'war' && (e.a === p || e.b === p)) { const c = e.a === p ? e.b : e.a; show(e.a === p ? warScene(e.a, e.b) : borderLand(s, e.a, e.b).length ? 'air' : 'deep', t('bl_war', { c: name(c) }), t(e.a === p ? 'bl_warByUs' : 'bl_warOnUs', { c: name(c) }), [e.a, e.b], true, frontLine(c) ? () => focusFront(c) : undefined); }
  else if (e.type === 'capital' && e.by === p) { dropBulletin(`war:${e.country}`); show('parade', t('bl_capital', { city: capitalName(e.country, e.cell) }), t('bl_capitalText', { c: name(e.country) }), [p, e.country], false, toCell(e.cell)); } // die Kriegserklärung ist damit überholt
  else if (e.type === 'capital' && e.country === p) show('defeat', t('bl_capital', { city: capitalName(p, e.cell) }), t('bl_lostText', { c: name(e.by) }), [e.by, p], true, toCell(e.cell));
  else if (e.type === 'peace' && (e.a === p || e.b === p)) { const c = e.a === p ? e.b : e.a; dropBulletin(`capital:${c}`, true);
    // Unterwerfung: Frieden und Lehnseid kommen im selben Augenblick, die Meldung nennt das Wichtigere
    if (s.countries[p].overlord === c) show('defeat', t('bl_yield', { c: name(c) }), t('bl_yieldText'), [p, c], true);
    else if (s.countries[c].overlord === p) show('parade', t('bl_lord', { c: name(c) }), t('bl_lordText'), [p, c], false);
    else show('dawn', t('bl_peace', { c: name(c) }), t('bl_peaceText'), [p, c], false);
  }
  else if (e.type === 'allianceFormed' && (e.a === p || e.b === p)) { const c = e.a === p ? e.b : e.a; show('parade', t('bl_ally', { c: name(c) }), t('bl_allyText'), [p, c], false); }
  else if (e.type === 'allianceBroken' && e.by !== p && (e.a === p || e.b === p)) { const c = e.a === p ? e.b : e.a; show('winter', t('bl_allyEnd', { c: name(c) }), t('bl_allyEndText'), [c, p], true); }
  else if (e.type === 'crisis') show(e.phase === 'won' ? 'dawn' : e.kind === 'climate' ? 'flood' : e.kind === 'hegemon' ? 'air' : 'revolt', `${t('crisis')}: ${t('cr_' + e.kind)}`, s.exile && e.phase === 'start' ? '' : t(e.phase === 'start' ? 'bl_crisis' : e.phase === 'won' ? 'bl_crisisWon' : 'bl_crisisLost'), e.arg >= 0 ? [e.arg] : [], e.phase !== 'won');
  else if (e.type === 'saga' && e.how === 'chapter' && !filmMode) show(CHAPTER_SCENE[Number(e.id)], `${t('sg_chapter', { n: e.id })}: ${t('sg_ch' + e.id)}`, t(`sg_ch${e.id}_t`, { foe: name(s.saga!.foe) }), [], false);
  else if (e.type === 'saga' && e.how === 'mail') show('sea', t('sg_mailNew'), mailText(winCtx(), s.saga!, e.id), [], false, () => { win = 'missions'; pageOf[win] = 'saga'; savesOpen = rankOpen = false; }, t('sg_mailRead'));
  else if (e.type === 'saga' && e.how === 'soon') show('dawn', t('sg_soon'), sagaSituation(winCtx())[0]?.text ?? '', [], true, () => { win = 'missions'; pageOf[win] = 'saga'; savesOpen = rankOpen = false; }, t('sg_now'));
  else if (e.type === 'finale' && e.how === 'strike') show('air', t('bl_fz_strike'), t('bl_fz_strike_s'), (s.finale?.foes ?? []).filter((c) => atWar(s, c, p)).slice(0, 5), true);
  else if (e.type === 'finale' && e.how === 'lost') show('defeat', t('bl_fz_lost'), t('bl_fz_lost_s'), [p], true);
  else if (e.type === 'coal' && e.how === 'broken') show('parade', t('bl_coal'), t('bl_coal_s'), [p], false);
  else if (e.type === 'ambition' && e.phase === 'won' && e.id) show('parade', t('bl_ambT', { x: t('an_' + e.id) }), t('bl_ambition'), [p], false);
  else if (e.type === 'league' && (e.phase === 'found' || e.phase === 'union') && (e.by === p || e.country === p || leagueOf(s, p)?.members.includes(e.by))) {
    const l = leagueOf(s, e.by);
    if (e.phase === 'found') show('dawn', t('lgName', { c: name(e.by) }), t('bl_league'), l?.members ?? [e.by], false);
    else if (e.by === p) show('parade', t('bl_union', { c: name(e.country) }), t('bl_unionText'), [p, e.country], false);
  }
  else if (e.type === 'strait' && e.how !== 'taken' && e.how !== 'open') show('strait', t('bl_szt_' + e.how, { x: t('sz_' + e.id) }), t('bl_sz_' + e.how, { c: e.by >= 0 ? name(e.by) : '' }), e.by >= 0 ? [e.by] : [], e.how === 'lost' || e.how === 'shut');
  else if (e.type === 'found' && (e.how === 'new' || e.how === 'done' || e.how === 'seat')) show(e.how === 'seat' ? 'parade' : 'city', t('bl_nc_' + e.how, { city: s.cities![e.city][lang()] }), t(`bl_nc_${e.how}_s`), [p], false);
  else if (e.type === 'ring' && (e.how === 'out' || e.how === 'strike' || e.how === 'won')) { const n = { c: name(e.foe), m: e.by === undefined ? '' : name(e.by) }; show(e.how === 'out' ? 'drop' : e.how === 'won' ? 'parade' : 'air', t('bl_rg_' + e.how, n), t(`bl_rg_${e.how}_s`, n), [p, ...(s.ring?.members ?? []), e.foe], e.how === 'out'); }
  else if (e.type === 'polar' && (e.how === 'pole' || e.how === 'second' || e.how === 'lost' || e.how === 'fail')) show('ice', t('bl_pl_' + e.how, { c: name(e.foe) }), t(`bl_pl_${e.how}_s`, { c: name(e.foe) }), e.how === 'lost' ? [e.foe] : e.how === 'pole' ? [p] : [p, e.foe], e.how === 'lost' || e.how === 'fail');
  else if (e.type === 'frost' && (e.how === 'start' || e.how === 'won')) show(e.how === 'won' ? 'dawn' : 'winter', t('bl_fr_' + e.how), t(`bl_fr_${e.how}_s`, { own: fmt(e.own ?? 0), foe: fmt(e.foe ?? 0) }), [p], e.how === 'start');
  else if (e.type === 'beach' && (e.how === 'hit' || e.how === 'held' || e.how === 'lost' || e.how === 'fail')) show(e.how === 'fail' ? 'deep' : 'beach', t('bl_bh_' + e.how, { city: beachName({ s, lang: lang() }, e.cell) }), t(`bl_bh_${e.how}_s`), [p, e.foe], e.how === 'lost' || e.how === 'fail');
  else if (e.type === 'space' && (e.how === 'first' || e.how === 'second')) { const i = Math.min(3, e.stage); show(i === 3 ? 'moon' : 'launch', t('bl_rf_' + STAGES[i]), t('bl_rf_' + e.how), [p], false); }
  else if (e.type === 'vote' && (e.how === 'strong' || e.how === 'narrow')) show('vote', t('bl_vote', { v: fmt(e.v) }), t('bl_vote_' + e.how), [p], false);
  else if (e.type === 'exile' && e.what !== 'end') {
    clearBulletins(); // der Fall des Landes oder die Rückkehr verdrängt ältere Meldungen
    if (e.what === 'back') show('dawn', t('bl_back'), t('bl_backText'), [p], false);
    else show('defeat', t('bl_exile', { c: name(p) }), e.by >= 0 ? t('bl_exileText', { c: name(e.by) }) : '', e.by >= 0 ? [p, e.by] : [p], true);
  }
  // Ferne Erzrivalen stehen nur im Protokoll: Mehrere im ersten Jahr waren als große Meldung zu viel
  else if (e.type === 'rival' && e.on && e.to === p && !s.wars.some((w) => w.a === p || w.b === p) && s.stats[p].neighbors.includes(e.from)) show('winter', t('bl_rival', { c: name(e.from) }), t('bl_rivalText'), [e.from, p], true);
  else if (e.type === 'era' && e.what === 'legacy') show('parade', t('bl_era', { id: t('er_' + e.id) }), t('bl_eraText', { n: e.place }), [p], false);
  else if (e.type === 'era' && e.what === 'title' && e.country === p) show('parade', t('bl_title', { id: t('er_' + e.id) }), t('bl_titleText'), [p], false);
  else if (e.type === 'cold' && s.cold && (e.how === 'brink' || e.how === 'hot')) show(e.how === 'hot' ? 'air' : 'winter', e.how === 'hot' ? t('co_100') : `${t('co')}: ${Math.round(s.cold.heat)}`, t('ev_co_' + e.how), [...s.cold.lead], true);
  else if (e.type === 'cold' && e.how === 'thaw') show('dawn', t('co_0'), t('ev_co_thaw'), s.cold ? [...s.cold.lead] : [], false);
  else if (e.type === 'strike' && e.kind === 'nuke' && !e.shot) show('nuke', t('bl_nuke', { c: name(e.on) }), t('bl_nukeText', { c: name(e.by) }), [e.by, e.on], true);
  else if (e.type === 'strike' && e.kind === 'nuke' && (e.by === p || e.on === p)) show('shield', t('bl_nukeShot', { c: name(e.on) }), t(e.on === p ? 'bl_nukeShotUs' : 'bl_nukeShotThem', { c: name(e.by) }), [e.by, e.on], e.by === p);
  return shown;
}
function capitalName(c: number, cell = s.countries[c].capital): string {
  const i = s.cities ? cityAt(s, cell) : -1;
  return i >= 0 ? cityName(s, i, lang()) : name(c);
}

/** Hebt in der Sprungleiste den Abschnitt hervor, der gerade oben steht. */
function markJump(follow = true): void {
  const bar = ui.querySelector('.jump'), body = ui.querySelector('.winbody');
  if (!bar || !body) return;
  const top = body.getBoundingClientRect().top + 40, end = body.scrollTop + body.clientHeight >= body.scrollHeight - 2, heads = [...body.querySelectorAll('h3')];
  const at = end && body.scrollTop > 0 ? -1 : heads.filter((h) => h.getBoundingClientRect().top < top).length - 1, on = at < 0 && end && body.scrollTop > 0 ? heads.length - 1 : Math.max(0, at);
  [...bar.children].forEach((b, i) => {
    if ((b.getAttribute('aria-current') === 'true') === (i === on)) return;
    b.setAttribute('aria-current', String(i === on));
    if (i === on && follow) bar.scrollLeft += b.getBoundingClientRect().left - bar.getBoundingClientRect().left - bar.clientWidth / 3;
  });
}
ui.addEventListener('scroll', (e) => { if ((e.target as Element).classList?.contains('winbody')) markJump(); }, true);

function handleEvents(evs: GameEvent[]) {
  const p = s.player < 0 ? -9 : s.player; // Zuschauer: In Ereignissen heißt -1 „niemand“, das ist nicht er
  // Kriegseintritte von Verbündeten erscheinen als eigene Zeile; die zugehörige Kriegserklärung nicht doppelt melden
  const joins = new Set(evs.flatMap((e) => (e.type === 'callToArms' || e.type === 'coalition' ? [`${e.type === 'callToArms' ? e.ally : e.country}>${e.against}`] : [])));
  // Wird dir der Krieg erklärt, hält das Spiel an, damit du reagieren kannst (Leertaste spielt weiter).
  // Nicht, wenn du den Krieg gerade selbst erklärt hast und nur seine Verbündeten nachziehen.
  const onUs = evs.filter((e): e is Extract<GameEvent, { type: 'war' }> => e.type === 'war' && e.b === p);
  // Weitere Koalitionsbeitritte kurz nach dem ersten halten nicht jedes Mal an (sie stehen im Protokoll)
  const coalitionOnly = onUs.length > 0 && onUs.every((e) => joins.has(`${e.a}>${e.b}`) && evs.some((c) => c.type === 'coalition' && c.country === e.a));
  const declaredOnUs = onUs.length > 0 && !evs.some((e) => e.type === 'war' && e.a === p) && !(coalitionOnly && s.day - lastCoalitionPause < COALITION_PAUSE_GAP);
  if (declaredOnUs && coalitionOnly && pauseOn.war) lastCoalitionPause = s.day;
  const pauseWhy = p < 0 || speed === 0 ? '' :
    pauseOn.war && declaredOnUs ? 'ev_autoPause' :
    pauseOn.war && evs.some((e) => e.type === 'massing' && e.on && e.to === p) ? 'ev_autoPause_massing' :
    pauseOn.war && evs.some((e) => e.type === 'proxy' && (e.how === 'foe' || e.how === 'us')) ? 'ev_autoPause_proxy' :
    pauseOn.war && evs.some((e) => e.type === 'feud' && e.how === 'start') ? 'ev_autoPause_feud' :
    pauseOn.war && evs.some((e) => e.type === 'giant' && (e.how === 'start' || e.how === 'last')) ? 'ev_autoPause_giant' :
    pauseOn.war && evs.some((e) => e.type === 'stray' && (e.how === 'start' || e.how === 'again')) ? 'ev_autoPause_court' :
    pauseOn.war && evs.some((e) => e.type === 'hearts' && (e.how === 'protest' || e.how === 'vote')) ? 'ev_autoPause_hearts' :
    pauseOn.war && evs.some((e) => e.type === 'plot' && e.what === 'start') ? 'ev_autoPause_plot' :
    pauseOn.capital && evs.some((e) => e.type === 'capital' && e.country === p) ? 'ev_autoPause_capital' :
    pauseOn.offer && evs.some((e) => (e.type === 'peaceOffer' || e.type === 'vassalDemand' || e.type === 'allianceOffer' || e.type === 'tributeDemand' || e.type === 'pleaAsk' || e.type === 'yieldAsk' || e.type === 'leagueAsk' || (e.type === 'woo' && e.phase !== 'gone') || (e.type === 'ultimatum' && e.phase === 'sent')) && e.to === p) ? 'ev_autoPause_offer' :
    pauseOn.army && evs.some((e) => e.type === 'armyDestroyed' && e.owner === p) ? 'ev_autoPause_army' :
    evs.some((e) => e.type === 'dilemma' || (e.type === 'finale' && (e.how === 'open' || e.how === 'twist')) || (e.type === 'saga' && e.how === 'scene') || ((e.type === 'showdown' || e.type === 'speech') && e.how === 'start') || ((e.type === 'need' || e.type === 'last') && e.how === 'start') || (e.type === 'clash' && e.how === 'start') || (e.type === 'coup' && e.how === 'night')) ? 'ev_autoPause_dilemma' : '';
  // Hält ohnehin die Karte die Zeit an, muss das Spiel nicht auch noch auf Pause: Nach der Antwort geht es von selbst weiter
  const held = !!pauseWhy && slowOn && !introOpen && !selected.size && view.selectedCountry < 0 && !smallWar() && HELD_BY_CARD.has(pauseWhy);
  const autoPause = !!pauseWhy && !held;
  let tipLater: TipKey | null = null;
  if (autoPause) speed = 0;
  // In der Einführung sind die Karten verdeckt: Wer vorher schon die Zeit laufen ließ, macht bei der Forschung weiter. Später tritt der Berater zurück, sonst stünde das Spiel ohne sichtbaren Grund.
  if (introOpen && evs.some((e) => e.type === 'saga' && e.how === 'scene')) storyWaits = true;
  if (autoPause && introOpen) { if (coachAt < COACH_STEPS.indexOf('research')) goCoach(COACH_STEPS.indexOf('research')); else leaveCoach(); }
  if (held) lastFull = 0; // die Karte gleich zeigen, nicht erst nach ein paar Tagen
  if (autoPause && pauseWhy === 'ev_autoPause_dilemma') dilemmaPaused = true;
  // Hält das Spiel wegen einer Karte an, liegt sie oben; die bisherige wartet darunter
  if (pauseWhy) for (const e of evs) {
    const id = e.type === 'coup' && e.how === 'night' ? 'coupNight' : e.type === 'giant' && (e.how === 'start' || e.how === 'last') ? 'giant' : e.type === 'dilemma' ? `dilemma:${e.kind}` : e.type === 'saga' && e.how === 'scene' ? 'saga' : (e.type === 'showdown' || e.type === 'feud' || e.type === 'need' || e.type === 'clash' || e.type === 'speech') && e.how === 'start' ? e.type : e.type === 'plot' && e.what === 'start' ? 'plot' : e.type === 'finale' && (e.how === 'open' || e.how === 'twist') ? 'finale' : '';
    if (id) deck.show(id, performance.now());
  }
  // Angehalten für eine Karte, die nur ohne Auswahl erscheint: Auswahl aufheben, sonst steht das Spiel ohne Grund
  if (evs.some((e) => (e.type === 'need' && e.how === 'start') || (e.type === 'saga' && e.how === 'scene') || (e.type === 'finale' && (e.how === 'open' || e.how === 'twist'))) || pauseWhy === 'ev_autoPause_plot') { selected.clear(); view.selectedCountry = -1; }
  let near: Set<number> | null = null;
  for (const e of evs) {
    if (e.type === 'war' && joins.has(`${e.a}>${e.b}`)) { const snd = eventSound(e, p); if (snd) { audio.play(snd); buzz(snd); } continue; }
    const snd = eventSound(e, p);
    if (snd) { audio.play(snd); buzz(snd); }
    noteOutcome(e);
    const home = e.type === 'war' && evs.some((x) => x.type === 'exile' && x.what === 'back'); // die Heimkehr aus dem Exil hat ihren eigenen Film, nicht den der Kriegserklärung
    const big = !home && !(e.type === 'cityTaken' && evs.some((c) => c.type === 'capital' && c.country === e.from && c.by === e.by)) && bulletin(e, p); // die Hauptstadt hat ihre eigene Szene
    if (filmMode && !introOpen && !gameOver && !INVITES.has(e.type) && filmFor(e) >= 0) playFilm(FILMS[filmFor(e)](studio, true));
    const cs = filmMode && !introOpen && !gameOver && !filmOpen() && sinceFilm() >= ASK_GAP_MS ? cardScene(e) : null, cc = cs && !INVITES.has(cs[0]) && openCards().find((x) => x.id.split(':')[0] === cs[0]), cf = cc && (drawnFilm(cs[0]) ?? cardFilm(studio, cc.html(), cs[1], undefined, (c) => chanceEnd(studio, c)));
    if (cf) playFilm(cf);
    let key = '', cls = '';
    let ids: Record<string, number> = {};
    let keys: Record<string, string> | undefined;
    let gold: number | undefined;
    let raw: Record<string, string> | undefined; // fertige Textteile (Städtenamen, Zahlen)
    switch (e.type) {
      case 'war': key = e.b === p && e.a !== p ? warReasonKey(e.a, e.rel, evs) : 'ev_war'; ids = { a: e.a, b: e.b }; cls = e.a === p || e.b === p ? 'bad' : ''; break;
      case 'peace': key = 'ev_peace'; ids = { a: e.a, b: e.b }; cls = e.a === p || e.b === p ? 'good' : ''; dropOffers(e.a === p ? e.b : e.a, ['peace', 'vassal']); break;
      case 'volunteers': key = 'ev_volunteers'; ids = { by: e.by, c: e.foe }; raw = { n: fmt(e.men) }; cls = 'good'; break;
      case 'homeStay': key = e.far ? 'ev_homeStay_far' : 'ev_homeStay_weak'; ids = { c: e.ally, foe: e.foe }; break;
      case 'corps': key = 'ev_corps'; ids = { c: e.foe }; raw = { n: fmt(e.men) }; cls = 'good'; break;
      case 'follow': key = 'ev_follow' + (e.foes.length > 1 ? 's' : ''); ids = { c: e.foes[0] }; raw = { l: names(e.foes) }; cls = 'good'; for (const c of e.foes) dropOffers(c, ['peace', 'vassal']); break;
      case 'capital': key = 'ev_capital'; ids = { by: e.by, c: e.country }; cls = e.country === p ? 'bad' : e.by === p ? 'good' : ''; break;
      case 'eliminated':
        key = e.country === p && s.exile ? 'ev_occupied' : 'ev_eliminated'; ids = { c: e.country }; cls = e.country === p ? 'bad' : '';
        dropOffers(e.country);
        if (p >= 0 && e.country === p) { gameOver = !s.exile; overExile = false; speed = 0; selected.clear(); view.selectedCountry = -1; }
        break;
      case 'peaceOffer': if (e.to === p) addOffer(e.from, 'peace'); break;
      case 'vassalDemand': if (e.to === p) addOffer(e.from, 'vassal'); break;
      case 'allianceOffer': if (e.to === p) addOffer(e.from, 'alliance'); break;
      case 'tributeDemand': if (e.to === p) addOffer(e.from, 'tribute'); break;
      case 'treaty': { const give = e.list.every((x) => x === 'pay' || x === 'land'); key = give ? 'ev_treatyGive' : 'ev_treaty'; ids = { by: e.by, on: e.on }; keys = { list: `treaty:${e.by}:${e.on}:${e.list.join('|')}` }; cls = e.by === p ? (give ? '' : 'good') : e.on === p ? (give ? 'good' : 'bad') : ''; break; }
      case 'saga':
        if (e.how === 'chapter' && Number(e.id) > 1) keepChapter(Number(e.id));
        if (e.how === 'scene') break;
        key = 'ev_sg_' + e.how; cls = e.how === 'lost' || e.how === 'soon' || (e.how === 'end' && e.id === 'zero') ? 'bad' : 'good';
        raw = e.how === 'chapter' ? { n: e.id, x: 'sg_ch' + e.id } : e.how === 'end' ? { x: 'sg_e_' + e.id } : e.how === 'mail' ? {} : e.how === 'clue' || e.how === 'hint' ? { who: suspectName(e.id) } : { x: 'sg_' + e.id, ...(e.how === 'pick' ? { o: `saga:${e.id}:${e.opt}` } : {}) };
        if (e.how === 'end') keepEnd(e.id as SagaEnd);
        if (s.saga) keepPicks(s.saga);
        break;
      case 'nation': key = e.crown ? 'ev_nationCrown' : 'ev_nation'; raw = { x: t('nw_' + e.id), fx: nationGain(winCtx(), nationStepDef(e.id)!) }; cls = 'good'; break;
      case 'ambition': key = 'ev_ambition_' + e.phase; if (e.id) keys = { a: 'an_' + e.id }; cls = e.phase === 'lost' ? 'bad' : 'good'; break;
      case 'crisis': key = `ev_crisis_${e.kind}_${e.phase}` + (s.exile && e.kind === 'climate' && e.phase === 'start' ? '_x' : ''); if (e.arg >= 0) ids = { c: e.arg }; cls = e.phase === 'won' ? 'good' : 'bad'; break;
      case 'treatyEnd': if (e.by === p || e.on === p) { key = 'ev_treatyEnd'; ids = { c: e.by === p ? e.on : e.by }; keys = { k: 'ty_' + e.kind }; cls = e.on === p ? 'good' : 'bad'; } break;
      case 'freed': key = 'ev_freed'; ids = { c: e.country, by: e.by }; cls = e.by === p ? 'good' : e.from === p ? 'bad' : ''; break;
      case 'ultimatum': if (e.from === p || e.to === p) {
        key = e.phase === 'sent' ? (e.to === p ? 'ev_ulUs' : 'ev_ulSent') : e.phase === 'yes' ? 'ev_ulYes' : e.phase === 'no' ? 'ev_ulNo' : e.to === p ? 'ev_ulBluffThem' : 'ev_ulBluff';
        ids = { from: e.from, to: e.to }; keys = { list: `treaty:${e.from}:${e.to}:${e.what}` }; cls = e.phase === 'sent' ? (e.to === p ? 'bad' : 'good') : (e.phase === 'yes') === (e.from === p) ? 'good' : 'bad';
      } break;
      case 'worldEvent': key = (e.on ? 'ev_world_' : 'ev_worldEnd_') + e.kind; keys = e.continent ? { cont: 'cont_' + e.continent } : undefined; cls = e.on ? (e.kind === 'boom' || e.kind === 'breakthrough' ? 'good' : 'bad') : 'good'; break;
      case 'year': key = 'ev_year_' + (e.to < e.from ? 'up' : e.to > e.from ? 'down' : 'same'); raw = { a: String(e.from), b: String(e.to) }; cls = e.to < e.from ? 'good' : e.to > e.from ? 'bad' : ''; break;
      case 'race': key = e.ok ? 'ev_race_' + e.act : 'ev_raceFail'; ids = { c: e.rival }; keys = { w: 'wo_' + e.wonder }; cls = e.ok ? 'good' : 'bad'; break;
      case 'racePush': key = 'ev_racePush'; ids = { c: e.by }; keys = { w: 'wo_' + e.wonder }; cls = 'bad'; break;
      case 'cold': key = 'ev_co_' + (e.how === 'case' ? e.id : e.how); if (e.on >= 0) keys = { b: s.countries[e.on].tag === WEST[0] ? 'co_west' : 'co_east' }; cls = e.how === 'hot' || e.how === 'brink' ? 'bad' : e.how === 'thaw' || e.how === 'talk' || e.how === 'mediate' || e.how === 'out' || e.how === 'over' || (e.id && CASES[e.id] < 0) ? 'good' : ''; break;
      case 'squeeze': key = 'ev_sq_' + e.how; ids = { c: e.foe, ...(e.by !== undefined && e.by >= 0 ? { h: e.by } : {}) }; cls = e.how === 'won' || e.how === 'join' || e.how === 'cowed' ? 'good' : e.how === 'start' || e.how === 'stop' || e.how === 'off' ? '' : 'bad'; break;
      case 'bubble': key = 'ev_bu_' + e.how + (e.how === 'crash' && e.gold ? '_in' : ''); raw = { gold: fmt(e.gold ?? 0) }; keys = { idea: 'bi_' + e.idea }; cls = e.how === 'crash' ? 'bad' : e.how === 'sell' || e.how === 'half' ? ((e.gold ?? 0) >= (e.paid ?? 0) ? 'good' : 'bad') : ''; break;
      case 'wall': key = 'ev_wl_' + e.how; ids = { c: e.foe }; if (e.id) keys = { what: 'wl_' + e.id }; cls = e.how === 'done' ? 'good' : e.how === 'broken' ? 'bad' : ''; break;
      case 'road': key = 'ev_rd_' + e.how; ids = { c: e.c }; cls = e.how === 'goal' || e.how === 'section' || e.how === 'again' ? 'good' : e.how === 'broken' || e.how === 'lost' ? 'bad' : ''; break;
      case 'beach': key = 'ev_bh_' + e.how; ids = { c: e.foe }; raw = { city: beachName({ s, lang: lang() }, e.cell) }; cls = e.how === 'hit' || e.how === 'held' || e.how === 'fooled' ? 'good' : e.how === 'sail' ? '' : 'bad'; break;
      case 'polar': key = 'ev_pl_' + e.how; ids = { c: e.foe }; cls = ['good', 'pole', 'second'].includes(e.how) ? 'good' : ['bad', 'lost', 'fail'].includes(e.how) ? 'bad' : ''; break;
      case 'ring': key = 'ev_rg_' + e.how; ids = { c: e.foe, ...(e.by === undefined ? {} : { m: e.by }) }; cls = e.how === 'out' || e.how === 'left' ? 'bad' : e.how === 'join' || e.how === 'won' ? 'good' : ''; break;
      case 'frost': key = 'ev_fr_' + e.how; raw = { own: fmt(e.own ?? 0), foe: fmt(e.foe ?? 0) }; if (e.id) keys = { what: 'fr_' + e.id }; cls = e.how === 'won' ? 'good' : e.how === 'start' || e.how === 'over' ? 'bad' : ''; break;
      case 'quarter': key = 'ev_qu_' + e.how; keys = { q: 'qu_' + e.id }; cls = 'good'; break;
      case 'found': key = 'ev_nc_' + e.how; raw = { city: cityName(s, e.city, lang()) }; cls = 'good'; break;
      case 'corridor': key = 'ev_corridor'; ids = { c: e.host }; cls = 'good'; break;
      case 'base': key = 'ev_bz_' + e.how; ids = { c: e.host }; raw = { what: cityName(s, e.city, lang()) }; cls = e.how === 'ready' ? 'good' : e.how === 'out' || e.how === 'lost' ? 'bad' : ''; break;
      case 'strait': key = 'ev_sz_' + e.how; ids = e.by >= 0 ? { c: e.by } : {}; keys = { what: 'sz_' + e.id }; cls = e.how === 'got' || e.how === 'open' ? 'good' : e.how === 'taken' ? '' : 'bad'; break;
      case 'mate': key = 'ev_mt_' + e.how; ids = { h: e.c, c: e.foe }; cls = e.how === 'off' || e.how === 'lied' ? 'bad' : e.how === 'join' ? 'good' : ''; break;
      case 'scheme': key = 'ev_wp_' + e.how; ids = { c: e.foe, ...(e.by !== undefined ? { h: e.by } : {}) }; if (e.id) keys = { what: 'wp_' + e.id }; cls = e.how === 'out' ? 'bad' : e.how === 'hit' || e.how === 'step' ? 'good' : ''; if (e.by !== undefined) key = 'ev_wp_isolate'; break;
      case 'deputy': key = 'ev_deputy'; raw = { what: deputyText(e, name) }; cls = ''; break;
      case 'space': if (['first', 'second', 'burst', 'wreck', 'foeFirst', 'foeSecond', 'foeFail'].includes(e.how)) { const by = e.how.startsWith('foe') ? e.by ?? -1 : p; if (by >= 0) view.markLaunch(s.countries[by].capital, e.how === 'burst' || e.how === 'wreck' || e.how === 'foeFail'); }
        key = 'ev_rf_' + e.how; raw = { c: e.by === undefined || e.by < 0 ? '' : name(e.by) }; keys = { s: 'rf_s_' + STAGES[Math.min(3, e.stage)] }; cls = e.how === 'first' || e.how === 'second' ? 'good' : ['burst', 'wreck', 'leak', 'foeFirst'].includes(e.how) ? 'bad' : ''; break;
      case 'firm': key = 'ev_fi_' + e.how; raw = { f: e.kind ? firmName({ kind: e.kind, name: e.name! }) : '', c: e.by === undefined ? '' : name(e.by), gold: fmt(e.gold ?? 0) }; cls = ['found', 'home', 'top', 'branch'].includes(e.how) ? 'good' : ['slump', 'cut', 'bust', 'seized', 'fled', 'lost'].includes(e.how) ? 'bad' : ''; break;
      case 'vote': key = 'ev_vo_' + e.how; raw = { v: fmt(e.v) }; cls = e.how === 'strong' || e.how === 'narrow' ? 'good' : e.how === 'lost' || e.how === 'defy' ? 'bad' : ''; break;
      case 'talks': key = 'ev_vm_' + e.how; ids = { a: e.a, b: e.b }; cls = e.how === 'done' ? 'good' : ''; break;
      case 'lore': key = 'ev_lo_' + e.how; raw = { x: loreName(s, e) }; cls = e.how === 'lost' || e.how === 'broken' ? 'bad' : e.how === 'oath' || e.how === 'mourn' ? '' : 'good'; break;
      case 'captive': key = 'ev_gf_' + e.how; raw = { name: e.name }; ids = { c: e.c }; cls = e.how === 'lost' || e.how === 'dead' ? 'bad' : e.how === 'left' ? '' : 'good'; break;
      case 'forge': key = 'ev_fg_' + e.how; raw = { x: forgeName(e.kind, e.name) }; cls = e.how === 'serial' ? 'good' : ''; break;
      case 'rest': key = 'ev_rs_' + e.how + (e.n === 1 ? '1' : ''); raw = { n: String(e.n) }; cls = e.how === 'alarm' || e.how === 'warn' ? 'bad' : 'good'; break;
      case 'convoy': key = 'ev_cv_' + e.how + (e.how === 'sail' ? (e.by === 'decoy' ? '_decoy' : e.by === 'split' || e.by!.startsWith('lane') ? '_hunt' : '') : ''); ids = { c: e.foe }; raw = { gold: fmt(e.gold ?? 0) }; cls = e.how === 'lost' ? 'bad' : ['fought', 'trap', 'caught'].includes(e.how) || (e.how === 'home' && e.by) ? 'good' : ''; break;
      case 'wedge': key = 'ev_wd_' + e.how + (e.how === 'out' || e.how === 'fail' ? '_' + e.by : ''); ids = { c: e.foe, h: e.lead }; cls = e.how === 'out' ? 'good' : e.how === 'fail' ? 'bad' : ''; break;
      case 'pinch': key = 'ev_pi_' + e.how; ids = { c: e.by }; cls = e.how === 'start' ? 'bad' : e.how === 'over' || e.how === 'off' ? 'good' : ''; break;
      case 'coup': key = 'ev_pu_' + e.how; cls = e.how === 'won' || e.how === 'calm' || e.how === 'free' ? 'good' : e.how === 'deal' ? '' : 'bad'; break;
      case 'upset': key = 'ev_um_' + e.how; ids = { c: e.foe }; if (e.id) keys = { what: 'um_' + e.id }; cls = e.how === 'out' || e.how === 'lost' ? 'bad' : ['ready', 'won', 'friend', 'free', 'lord'].includes(e.how) ? 'good' : ''; break;
      case 'golden': if (e.how === 'ask') continue; key = 'ev_gz_' + e.how; keys = { id: 'gz_' + e.id }; cls = e.how === 'lost' ? 'bad' : 'good'; break;
      case 'joint': key = 'ev_jt_' + e.how; ids = { c: e.foe }; raw = { city: cityName(s, e.city, lang()), who: e.by.map(name).join(', ') }; cls = e.how === 'late' ? 'bad' : 'good'; break;
      case 'ferry': key = 'ev_fy_' + e.how; ids = { c: e.who, e: e.foe }; keys = { what: 'sz_' + e.id }; break;
      case 'doze': key = 'ev_doze'; ids = { c: e.foe }; cls = 'good'; break;
      case 'luck': if (e.how === 'star') { key = e.n < e.need ? 'ev_lk_star' : 'ev_lk_full'; raw = { n: String(e.n), m: String(e.need) }; } else { key = 'ev_lk_pick'; keys = { x: 'lk_' + e.id }; } cls = 'good'; break;
      case 'trust': key = 'ev_tr_' + e.how; raw = { v: String(Math.abs(e.v)) }; cls = e.how === 'up' ? 'good' : 'bad'; break;
      case 'jab': key = 'ev_jb_' + e.how; ids = { c: e.foe }; cls = e.how === 'hit' ? 'good' : e.how === 'miss' ? 'bad' : ''; break;
      case 'worldgames': key = e.how === 'host' && e.c === p ? 'ev_wsp_host_me' : e.how === 'medal' ? 'ev_wsp_medal' + (e.n ?? 0) : e.how === 'done' && e.n === 1 ? 'ev_wsp_won' : 'ev_wsp_' + e.how; if (e.c !== undefined) ids = { c: e.c }; raw = { n: String(e.n ?? 0), v: fmt(e.gold ?? 0) }; cls = e.how === 'scandal' ? 'bad' : (e.how === 'host' && e.c === p) || (e.how === 'medal' && !!e.n) || (e.how === 'done' && (e.n ?? 9) <= 3) ? 'good' : ''; break;
      case 'dragon': key = 'ev_dgn_' + e.how; ids = { c: e.c }; raw = { n: fmt(e.n ?? 0) }; cls = e.how === 'go' || e.how === 'miss' || e.how === 'sold' || e.how === 'lost' ? '' : 'good'; break;
      case 'house': if (e.how === 'room') { key = 'ev_hse_room' + ((e.mood ?? 0) + 1); keys = { x: 'hse_' + e.id }; } else key = 'ev_hse_' + e.how; cls = e.mood === -1 ? '' : 'good'; break;
      case 'alien': key = 'ev_ufo_' + e.how; ids = { c: e.c }; cls = e.how === 'seen' ? 'bad' : e.how === 'sold' ? '' : 'good'; break;
      case 'broker': key = 'ev_brk_' + e.how; ids = { c: e.c }; raw = { n: String(e.n) }; cls = e.how === 'sold' ? 'good' : ''; break;
      case 'tinker': if (e.how === 'boom') break; key = 'ev_tnk_' + e.how; if (e.id) keys = { x: 'tnk_' + e.id }; cls = 'good'; break;
      case 'clock': key = 'ev_clk_' + e.how; cls = e.how === 'other' ? '' : 'good'; break;
      case 'baron': key = 'ev_bar_' + e.how; ids = { c: e.c }; cls = e.how === 'hit' ? 'bad' : e.how === 'foil' || e.how === 'hat' ? 'good' : ''; break;
      case 'judge': key = 'ev_jdg_' + e.how; ids = { c: e.c, d: e.on }; cls = e.how === 'right' ? 'good' : e.how === 'wrong' || e.how === 'caught' ? 'bad' : ''; break;
      case 'bazaar': if (e.how === 'open' || e.how === 'bid') continue; key = 'ev_bza_' + e.how; keys = { x: 'bza_' + e.id }; if (e.c !== undefined) ids = { c: e.c }; raw = { v: fmt(e.gold ?? 0) }; cls = e.how === 'mine' || e.how === 'loot' || e.how === 'sneak' || e.how === 'sold' || e.how === 'swap' ? 'good' : e.how === 'lost' || e.how === 'caught' ? 'bad' : ''; break;
      case 'storm': if (e.how === 'warn' || e.how === 'need') continue; key = 'ev_stm_' + e.how; if (e.c !== undefined) ids = { c: e.c }; raw = { v: fmt(e.gold ?? 0), city: e.city === undefined ? '' : s.cities![e.city][lang()] }; cls = e.how === 'hit' ? 'bad' : 'good'; break;
      case 'kessel': if (e.how === 'in' || e.how === 'foe') continue; key = 'ev_ksl_' + e.how; raw = { n: fmt(e.n) }; if (e.c >= 0) ids = { c: e.c }; cls = e.how === 'caught' || e.how === 'flag' ? 'bad' : e.how === 'soupNo' ? '' : 'good'; break;
      case 'meteor': if (e.how !== 'lost' && e.how !== 'gone') continue; key = 'ev_stf_' + e.how; if (e.c !== undefined) ids = { c: e.c }; cls = ''; break;
      case 'pirate': if (e.how === 'come' || e.how === 'won') continue; key = 'ev_pir_' + e.how + (e.how === 'raid' && e.c === s.player ? '_me' : ''); if (e.c !== undefined) ids = { c: e.c }; raw = { v: fmt(e.gold ?? 0) }; cls = e.how === 'trap' || e.how === 'share' || e.how === 'guard' ? 'good' : e.how === 'found' || (e.how === 'raid' && e.c === s.player) ? 'bad' : ''; break;
      case 'grum': if (e.how === 'wake') continue; key = 'ev_gru_' + e.how + (e.how === 'sit' && e.c === s.player ? '_me' : ''); if (e.c !== undefined) ids = { c: e.c }; cls = e.how === 'right' || e.how === 'pal' || e.how === 'win' ? 'good' : ''; break;
      case 'oracle': if (e.how === 'ask' || e.how === 'end') continue; key = 'ev_ora_' + e.how + (e.how === 'right' && e.n === 1 ? '1' : ''); raw = { v: String(e.n ?? 0) }; if (e.who) keys = { x: 'ora_w_' + e.who }; cls = e.how === 'right' || e.how === 'cup' ? 'good' : ''; break;
      case 'gears': if (e.how === 'ask' || e.how === 'theirs') continue; key = 'ev_ger_' + e.how + (e.how === 'set' && e.c === s.player ? '_me' : ''); keys = { x: 'ger_' + e.id }; if (e.c !== undefined) ids = { c: e.c }; break;
      case 'idea': key = e.how === 'play' ? 'ev_ide_' + e.id : 'ev_ide_' + e.how; raw = { v: fmt(e.n ?? 0) }; if (e.id) keys = { x: 'ide_' + e.id }; if (e.how === 'mix') keys = { x: 'mix_' + e.n }; if (e.c !== undefined) ids = { c: e.c }; cls = 'good'; break;
      case 'trick': key = e.how === 'play' ? 'ev_trk_' + e.id : 'ev_trk_' + e.how; raw = { v: fmt(e.n ?? 0) }; if (e.id) keys = { x: 'trk_' + e.id }; cls = 'good'; break;
      case 'gazette': key = 'ev_gaz_' + (e.how === 'rank' ? 'rank' + e.n : e.how); raw = { v: fmt((e.n ?? 0) * 1000) }; cls = e.how === 'oops' ? 'bad' : e.how === 'rank' ? 'good' : ''; break;
      case 'thief': key = 'ev_th_' + e.how; raw = { city: e.city === undefined ? '' : cityName(s, e.city, lang()), v: fmt(e.gold ?? 0) }; cls = e.how === 'gone' || e.how === 'offer' ? 'bad' : e.how === 'wrong' ? '' : 'good'; break;
      case 'voyage': key = 'ev_vy_' + e.how; raw = { city: e.city === undefined ? '' : cityName(s, e.city, lang()), n: String(e.n ?? 0), v: fmt(e.gold ?? 0) }; cls = e.how === 'late' ? 'bad' : e.how === 'home' || e.how === 'done' ? 'good' : ''; break;
      case 'fini': key = e.job && e.how === 'job' ? 'ev_fni_did_' + e.job : e.how === 'won' || e.how === 'lost' ? `ev_fni_${e.how}_${e.job}` : 'ev_fni_' + e.how; cls = e.how === 'won' || e.how === 'start' || e.job && e.how === 'job' ? 'good' : ''; break;
      case 'ladder': key = e.how === 'near' || e.how === 'far' ? 'ev_lad_bet' : 'ev_lad_' + e.how + (e.how === 'top' && e.n === 1 ? '1' : ''); if (e.foe !== undefined) ids = { c: e.foe }; raw = { v: fmt(e.gold ?? 0), n: String(e.n ?? 0) }; cls = e.how === 'top' || e.how === 'won' ? 'good' : e.how === 'debt' || e.how === 'dodge' ? 'bad' : ''; break;
      case 'liege': key = 'ev_lh_' + e.how; ids = { c: e.lord }; raw = { v: fmt(e.gold ?? 0) }; cls = e.how === 'caught' || e.how === 'fine' ? 'bad' : ['friend', 'own', 'talk', 'rise'].includes(e.how) ? 'good' : ''; break;
      case 'warbond': key = 'ev_anl_' + e.how; cls = e.how === 'full' ? 'good' : e.how === 'none' || e.how === 'half' ? 'bad' : ''; break;
      case 'yoke': key = 'ev_yk_' + e.how; ids = { c: e.foe }; cls = e.how === 'found' || e.how === 'stand' ? 'bad' : e.how === 'buy' || e.how === 'keep' ? 'good' : ''; break;
      case 'fall': key = 'ev_zf_' + e.how; ids = { c: e.foe }; raw = { n: String(e.n) }; break;
      case 'cabal': key = 'ev_cb_' + e.how; ids = { c: e.foe }; raw = { n: String(e.n ?? 0) }; cls = e.how === 'leak' ? 'bad' : e.how === 'warn' || e.how === 'gold' ? 'good' : ''; break;
      case 'giant': key = 'ev_gi_' + e.how; if (e.foe !== undefined) ids = { c: e.foe }; raw = { n: String(e.n ?? 0) }; cls = e.how === 'broke' || e.how === 'won' || e.how === 'left' ? 'good' : e.how === 'awe' || e.how === 'yield' || e.how === 'off' || e.how === 'over' ? '' : 'bad'; break;
      case 'gavel': key = 'ev_gvl_' + e.how; keys = { lot: 'lot_' + e.lot }; if (e.by !== undefined) ids = { c: e.by }; raw = { gold: fmt(e.gold ?? 0), v: fmt(e.share ?? 0) }; cls = e.how === 'won' ? 'good' : ''; break;
      case 'dry': key = 'ev_dry_' + (e.how === 'home' && e.n === 1 ? 'home1' : e.how === 'rest' && e.n === 1 ? 'rest1' : e.how); raw = { n: String(e.n ?? 0) }; cls = e.how === 'start' ? 'bad' : ''; break;
      case 'call': key = 'ev_call_' + (e.push ? 'push' : e.how === 'now' && e.n === 1 ? 'now1' : e.how); raw = { n: String(e.n ?? 0) }; cls = e.how === 'start' && !e.push ? 'bad' : ''; break;
      case 'peril': key = 'ev_pe_' + e.how; ids = { c: e.foe }; raw = { city: `city:${e.city}` }; cls = e.how === 'start' ? 'bad' : ''; break;
      case 'proxy': key = 'ev_px_' + e.how + (e.how === 'pay' && e.us ? '_us' : ''); ids = { c: e.foe, b: e.by }; if (e.gold !== undefined) gold = e.gold; cls = e.how === 'foe' || e.how === 'broken' || (e.how === 'pay' && !e.us) ? 'bad' : 'good'; break;
      case 'stray': key = 'ev_cw_' + e.how; ids = { c: e.by }; raw = { city: `city:${e.city}` }; cls = e.how === 'start' || e.how === 'again' || e.how === 'gone' ? 'bad' : 'good'; break;
      case 'mail': key = 'ev_ml_' + e.how; ids = { c: e.c }; cls = e.how === 'new' ? '' : e.v! > 0 ? 'good' : 'bad'; if (e.how === 'answer') key += e.v! > 0 ? 'Good' : 'Bad'; break;
      case 'hearts': key = 'ev_hw_' + e.how; ids = { c: e.foe, ...(e.by === undefined ? {} : { b: e.by }) }; if (e.city >= 0) raw = { city: `city:${e.city}` }; else keys = { city: 'hw_border' }; cls = e.how === 'world' || e.how === 'calm' || e.how === 'pay' ? '' : e.how === 'protest' || e.how === 'lost' || e.how === 'defy' ? 'bad' : 'good'; break;
      case 'feud': key = 'ev_fe_' + e.how; ids = { c: e.foe, ...(e.by === undefined ? {} : { h: e.by }) }; cls = e.how === 'start' || e.how === 'war' || e.how === 'lure' || e.how === 'brag' ? 'bad' : 'good'; break;
      case 'loom': key = 'ev_lo_' + e.act; ids = { c: e.on }; cls = 'good'; break;
      case 'drill': key = `ev_dr_${e.how}`; keys = { what: 'dr_' + e.id }; cls = e.how === 'done' ? 'good' : e.how === 'stop' ? 'bad' : ''; break;
      case 'summit': key = 'ev_su_' + e.how; ids = { c: e.on }; cls = e.how === 'fail' ? 'bad' : e.how === 'start' || e.how === 'leave' ? '' : 'good'; break;
      case 'chance': key = e.how === 'open' ? 'ev_ch_open' : `ev_ch_${e.id}_${e.how}`; ids = { c: e.on }; keys = { what: 'ch_' + e.id }; cls = e.how === 'open' ? '' : 'good'; break;
      case 'clash': key = 'ev_cl_' + e.how; ids = { c: e.foe }; raw = { city: battlePlace(winCtx(), e.cell) }; cls = e.how === 'flankWin' || e.how === 'leadWin' ? 'good' : e.how === 'flankLose' || e.how === 'leadLose' ? 'bad' : e.how === 'start' ? 'bad' : ''; break;
      case 'agent': key = 'ev_ag_' + e.how; raw = { name: e.name }; ids = { c: e.by }; cls = e.how === 'caught' || e.how === 'failed' ? 'bad' : e.how === 'freed' || e.how === 'ransom' ? 'good' : ''; break;
      case 'cabinet': key = 'ev_cab_' + e.how; raw = { name: e.name }; keys = { post: 'cabp_' + e.post }; cls = e.how === 'affair' || e.how === 'leak' ? 'bad' : e.how === 'veteran' || e.how === 'hush' ? 'good' : ''; break;
      case 'spoils': if (e.how === 'cut') continue; key = 'ev_spl_' + e.how; ids = { a: e.ally, c: e.foe }; raw = { n: String(e.n) }; cls = 'good'; break;
      case 'giveback': if (e.how === 'start') continue; key = 'ev_gvb_' + e.how; ids = { c: e.foe }; raw = { n: String(e.n), g: fmt(e.gold) }; cls = e.how === 'no' ? '' : 'good'; break;
      case 'regain': if (e.how === 'start' || e.how === 'chance' || e.how === 'strike') continue; key = 'ev_rgn_' + e.how; ids = { c: e.foe }; raw = { n: String(e.n) }; cls = e.how === 'won' ? 'good' : e.how === 'lost' ? 'bad' : ''; break;
      case 'amass': if (e.how === 'ready' || e.how === 'go') continue; key = 'ev_ams_' + e.how; ids = { c: e.foe }; raw = { n: String(e.n) }; cls = e.how === 'saw' ? 'bad' : ''; break;
      case 'tide': if (e.how === 'start') continue; key = 'ev_tde_' + e.how; ids = { c: e.foe }; raw = { n: String(e.n) }; cls = e.how === 'peace' || e.how === 'won' ? 'good' : ''; break;
      case 'nap': if (e.how === 'start') continue; key = 'ev_nap_' + e.how; ids = { c: e.foe }; raw = { n: fmt(e.n) }; cls = e.how === 'card' || e.how === 'gold' ? 'good' : e.how === 'fail' ? 'bad' : ''; break;
      case 'phoenix': if (e.how === 'start') continue; key = 'ev_phx_' + e.how; keys = { p: 'phx_' + e.plan }; if (e.how === 'won') raw = { fx: fxText(PHOENIX_HEIR[e.plan!]) }; cls = e.how === 'late' ? '' : 'good'; break;
      case 'nextdoor': if (e.how === 'start' || e.how === 'no') continue; key = 'ev_nbw_' + e.how; ids = { v: e.v, c: e.foe }; raw = { n: fmt(e.n) }; cls = e.how === 'fight' ? 'bad' : 'good'; break;
      case 'hands': if (e.how === 'open') continue; key = 'ev_hnd_' + e.how; raw = { v: e.how === 'build' ? String(e.v) : fmt(e.v) }; keys = { w: 'hnd_w_' + e.wish }; cls = e.how === 'broke' ? 'bad' : 'good'; break;
      case 'last': if (e.how === 'start') continue; key = 'ev_lst_' + e.how; ids = { c: e.c }; cls = e.how === 'deal' ? 'bad' : 'good'; break;
      case 'need': key = 'ev_need_' + e.how; ids = { c: e.foe }; cls = e.how === 'start' ? 'bad' : 'good'; break;
      case 'coal': key = 'ev_coal_' + e.how; raw = { n: String(e.n) }; cls = e.how === 'ban' || e.how === 'stir' ? 'bad' : 'good'; break;
      case 'finale':
        key = 'ev_fz_' + e.how; cls = e.how === 'lost' || e.how === 'strike' ? 'bad' : 'good';
        if (e.c !== undefined) ids = { c: e.c }; else if (e.path) keys = { x: `fz_${e.path}${e.how === 'won' ? '_age' : e.how === 'twist' ? (e.n ? e.n + 1 : '') + '_tw' : ''}` };
        if (e.how === 'won' && e.path) { finaleEnd = e.path; speed = 0; }
        break;
      case 'plot': key = 'ev_plot_' + e.what; ids = { c: e.country }; cls = e.what === 'start' || e.what === 'join' ? 'bad' : 'good'; break;
      case 'fame': key = 'ev_fame' + e.lvl; keys = { n: 'fa_' + e.id }; cls = 'good'; break;
      case 'capture': key = 'ev_cp_' + e.how; raw = { city: `city:${e.city}` }; cls = 'good'; break;
      case 'opening': key = 'ev_op_' + e.id; keys = { w: 'wo_' + e.wonder }; cls = 'good'; break;
      case 'promoted': key = e.by !== undefined ? 'ev_foeGen' : e.pick === 'honour' ? 'ev_honoured' : 'ev_promoted'; raw = { name: e.name }; if (e.by !== undefined) ids = { c: e.by }; keys = e.pick === 'honour' ? undefined : { x: 'gt_' + e.pick }; cls = e.by !== undefined ? 'bad' : 'good'; break;
      case 'answer': key = 'ev_answer'; keys = { a: `aw_${e.kind}_${e.id}` }; cls = 'good'; break;
      case 'aftermath': key = `ev_af_${e.how}`; ids = { c: e.foe }; cls = 'good'; break;
      case 'warAim': key = `ev_wa_${e.how}`; ids = { c: e.foe }; keys = { w: 'was_' + e.id }; cls = e.how === 'won' ? 'good' : e.how === 'lost' ? 'bad' : ''; break;
      case 'guest': key = 'ev_gu_' + e.how; raw = { n: e.name }; cls = e.how === 'left' ? 'bad' : ''; break;
      case 'tvduel': key = 'ev_tvd_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done'); raw = { n: String(e.n ?? 0), v: (DUEL_GAIN[e.n ?? 0] > 0 ? '+' : '−') + Math.abs(DUEL_GAIN[e.n ?? 0]) }; cls = e.how === 'start' ? '' : (e.n ?? 0) > 2 ? 'good' : (e.n ?? 0) < 2 ? 'bad' : ''; break;
      case 'lander': key = 'ev_lnd_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done'); cls = (e.n ?? 0) > 1 ? 'good' : ''; break;
      case 'crane': key = 'ev_crn_' + (e.how === 'start' ? 'start' : e.n ? 'best' : 'done'); keys = { w: 'wo_' + e.wonder }; cls = e.n ? 'good' : ''; break;
      case 'balloon': key = 'ev_air_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); ids = { c: e.foe }; cls = (e.n ?? 0) > 1 ? 'good' : ''; break;
      case 'photo': key = 'ev_pho_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done'); ids = { c: e.foe }; cls = (e.n ?? 0) > 1 ? 'good' : ''; break;
      case 'crest': key = 'ev_cst_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done'); ids = { c: e.foe }; cls = e.how === 'done' ? 'good' : ''; break;
      case 'museum': key = 'ev_mus_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); raw = { city: `city:${e.city}` }; cls = (e.n ?? 0) > 1 ? 'good' : ''; break;
      case 'salvo': key = 'ev_slv_' + (e.how === 'start' ? 'start' : e.n); raw = { city: `city:${e.city}` }; ids = { c: e.by }; cls = e.how === 'start' || !e.n ? 'bad' : 'good'; break;
      case 'shred': key = 'ev_shr_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'coon': key = 'ev_coo_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.how === 'done' && e.who ? '_' + e.who : ''); cls = e.how === 'done' && e.n ? 'good' : ''; break;
      case 'cup': key = 'ev_cup_' + e.how; keys = { c: name(e.foe) }; cls = 'good'; break;
      case 'keep': key = e.mark ? 'ev_keep_mark' : 'ev_keep'; keys = { x: 'kp_' + e.id }; raw = { n: String(e.n), a: String(KEEP_STAB) }; gold = e.gold; cls = 'good'; break;
      case 'train': key = 'ev_trn_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done'); ids = { c: e.c }; cls = e.how === 'done' ? 'good' : ''; break;
      case 'boat': key = 'ev_bot_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' && e.n ? 'good' : ''; break;
      case 'cogs': key = 'ev_cog_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); keys = { x: 'tech_' + e.tech }; cls = e.how === 'done' ? 'good' : ''; break;
      case 'flee': key = 'ev_flee_' + (e.n ? 'ok' : 'cart'); cls = 'good'; break;
      case 'album': key = 'ev_album'; gold = e.gold; cls = 'good'; break;
      case 'praline': key = 'ev_praline_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); keys = { c: name(e.foe) }; cls = e.how === 'done' ? 'good' : ''; break;
      case 'snowball': key = 'ev_snowball_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); keys = { c: name(e.foe) }; cls = e.how === 'done' ? 'good' : ''; break;
      case 'dud': key = 'ev_dud_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'seek': key = 'ev_seek_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'morse': key = 'ev_morse_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'bike': key = 'ev_bike_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); keys = { c: name(e.foe) }; cls = e.how === 'done' ? 'good' : ''; break;
      case 'sheep': key = 'ev_sheep_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'circus': key = 'ev_circus_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'loaf': key = 'ev_loaf_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'barter': key = 'ev_barter_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'dark': key = 'ev_dark_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'pet': key = e.how === 'start' ? (e.kind ? 'ev_pet_tale' : 'ev_pet_box') : 'ev_pet_' + e.how; keys = e.kind && e.called !== undefined ? { n: `ptn_${e.kind}${e.called}` } : undefined; cls = e.how === 'start' ? '' : 'good'; break;
      case 'prank': key = 'ev_prank_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'incog': key = 'ev_incog_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done'); cls = e.how === 'done' ? 'good' : ''; break;
      case 'movie': key = 'ev_movie_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done'); cls = e.how === 'done' ? 'good' : ''; break;
      case 'dive': key = 'ev_dive_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done'); cls = e.how === 'done' ? 'good' : ''; break;
      case 'capsule': key = e.how === 'done' ? (e.kept ? 'ev_capsule_kept' : 'ev_capsule_broke') : 'ev_capsule_' + e.how; cls = e.how === 'sunk' || e.how === 'done' ? 'good' : ''; break;
      case 'magic': key = 'ev_magic_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'cake': key = 'ev_cake_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'zodiac': key = 'ev_zodiac_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'shadow': key = 'ev_shadow_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'tower': key = 'ev_tower_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'parcel': key = 'ev_parcel_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'tug': key = 'ev_tug_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); keys = { c: name(e.foe) }; cls = e.how === 'done' ? 'good' : ''; break;
      case 'angling': key = 'ev_angling_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'passes': key = 'ev_passes_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done'); cls = e.how === 'done' ? 'good' : ''; break;
      case 'atlas': key = 'ev_atlas_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done'); cls = e.how === 'done' ? 'good' : ''; break;
      case 'marbles': key = 'ev_marbles_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'suitcase': key = 'ev_suitcase_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'fireworks': key = 'ev_fireworks_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'soapbox': key = 'ev_soapbox_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'geese': key = 'ev_geese_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'radio': key = 'ev_radio_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'canteen': key = 'ev_canteen_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'rope': key = 'ev_rope_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'golf': key = 'ev_golf_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'roof': key = 'ev_roof_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'anagram': key = 'ev_anagram_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'orchard': key = 'ev_orchard_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'paddock': key = 'ev_paddock_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'gridlock': key = 'ev_gridlock_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'mosaic': key = 'ev_mosaic_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'pong': key = 'ev_pong_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'maze': key = 'ev_maze_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'conga': key = 'ev_conga_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'penpal': key = e.how === 'done' ? 'ev_penpal_done' : e.kind === 'home' ? 'ev_penpal_home' : 'ev_penpal_start'; cls = e.how === 'done' ? 'good' : ''; break;
      case 'heist': key = e.how === 'start' ? 'ev_heist_start' + e.step : 'ev_heist_done' + e.n; cls = e.how === 'done' && e.n ? 'good' : ''; break;
      case 'pancake': key = 'ev_pancake_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'junction': key = 'ev_junction_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'fair': key = 'ev_fair_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done'); cls = e.how === 'done' ? 'good' : ''; break;
      case 'cave': key = 'ev_cave_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'cargo': key = 'ev_cargo_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'soda': key = 'ev_soda_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done'); cls = e.how === 'done' ? 'good' : ''; break;
      case 'gourd': key = 'ev_gourd_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done'); cls = e.how === 'done' ? 'good' : ''; break;
      case 'egg': key = 'ev_egg_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done'); cls = e.how === 'done' ? 'good' : ''; break;
      case 'curl': key = 'ev_curl_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done'); ids = { c: e.foe }; cls = e.how === 'done' ? 'good' : ''; break;
      case 'span': key = 'ev_span_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'still': key = 'ev_still_' + e.how; ids = { c: e.foe }; cls = e.how === 'done' ? 'good' : ''; break;
      case 'floe': key = 'ev_floe_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done') + (e.kit ? '_1' : ''); ids = { c: e.foe }; cls = e.how === 'done' ? 'good' : ''; break;
      case 'four': key = 'ev_four_' + (e.how === 'start' ? 'start' : e.n) + (e.kit ? '_1' : ''); ids = { c: e.foe }; cls = e.how === 'done' ? 'good' : ''; break;
      case 'quiz': key = 'ev_quiz_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 3 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'raft': key = 'ev_raft_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 2 ? 'best' : 'done'); cls = e.how === 'done' ? 'good' : ''; break;
      case 'glyph': key = 'ev_glyph_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'veil': key = 'ev_veil_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : (e.n ?? 0) ? 'done' : 'seen') + (e.kit ? '_1' : ''); ids = { c: e.foe }; cls = e.how === 'done' ? (e.n ? 'good' : 'bad') : ''; break;
      case 'coin': key = 'ev_coin_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'sweep': key = 'ev_sweep_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'quest': key = 'ev_quest_' + e.how; gold = e.gold; cls = e.how === 'done' ? 'good' : ''; break;
      case 'lamp': key = 'ev_lamp_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'sock': key = 'ev_sock_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'dog': key = 'ev_dog_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done') + (e.kit ? '_1' : ''); cls = e.how === 'done' ? 'good' : ''; break;
      case 'town': key = 'ev_twn_' + (e.how === 'start' ? 'start' : (e.n ?? 0) > 1 ? 'best' : 'done'); raw = { city: `city:${e.city}` }; cls = e.how === 'done' ? 'good' : ''; break;
      case 'lion': key = 'ev_' + leoKey('', e) + (e.how === 'start' ? 'start' : e.n ? 'best' : 'done'); cls = e.n ? 'good' : ''; break;
      case 'rat': key = 'ev_rat_' + (e.how === 'start' ? 'start' : e.n ? 'best' : 'done') + (e.site || ''); cls = e.n ? 'good' : ''; break;
      case 'fake': key = 'ev_fak_' + (e.how === 'start' ? 'start' : e.n === 5 ? 'best' : 'done'); raw = { n: String(e.n ?? 0) }; cls = e.n === 5 ? 'good' : ''; break;
      case 'band': key = 'ev_bnd_' + (e.how === 'start' ? 'start' : e.n === 3 ? 'best' : 'done') + (e.team ? '_1' : ''); raw = { n: String(e.n ?? 0) }; cls = e.n === 3 ? 'good' : ''; break;
      case 'blaze': key = 'ev_blz_' + (e.how === 'done' ? (e.n === 3 ? 'best' : 'done') : e.how); raw = { n: String(e.n ?? 0) }; cls = e.how === 'start' ? 'bad' : e.n === 3 ? 'good' : ''; break;
      case 'outage': key = 'ev_otg_' + (e.how === 'done' ? (e.n === 3 ? 'best' : 'done') : e.how) + (e.kit ? '_1' : ''); raw = { n: String(e.n ?? 0) }; cls = e.how === 'start' ? 'bad' : e.n === 3 ? 'good' : ''; break;
      case 'feast': key = 'ev_fst_' + (e.how === 'start' ? 'start' : e.n === 4 ? 'best' : 'done'); raw = { n: String(e.n ?? 0) }; cls = e.n === 4 ? 'good' : ''; break;
      case 'kick': key = 'ev_kck_' + e.how + (e.kit ? '_1' : ''); ids = { c: e.foe }; raw = { a: String(e.a ?? 0), b: String(e.b ?? 0) }; cls = e.how === 'won' ? 'good' : ''; break;
      case 'cipher': key = 'ev_cph_' + e.how; ids = { c: e.foe }; cls = e.how === 'cracked' ? 'good' : ''; break;
      case 'mole': key = 'ev_mol_' + e.how; ids = { c: e.by }; cls = e.how === 'caught' ? 'good' : e.how === 'start' ? '' : 'bad'; break;
      case 'speech': key = 'ev_sp_' + e.how; cls = e.how === 'great' || e.how === 'good' ? 'good' : e.how === 'flat' ? 'bad' : ''; break;
      case 'showdown': key = 'ev_sd_' + e.how; ids = { c: e.foe }; cls = e.how === 'won' || e.how === 'deal' ? 'good' : e.how === 'lost' || e.how === 'war' ? 'bad' : ''; break;
      case 'loan': {
        const mine = e.b === p; // der Spieler ist Schuldner
        if (!mine && e.a !== p) { if (e.how === 'new' && p >= 0 && atWar(s, p, e.b)) { key = 'ev_loan_enemy'; ids = { by: e.a, to: e.b }; gold = e.gold; cls = 'bad'; } break; }
        ids = { c: mine ? e.a : e.b };
        key = 'ev_loan_' + (e.how === 'new' ? (mine ? 'in' : 'out') : e.how === 'done' ? (mine ? 'paid' : 'back') : e.how === 'default' ? (mine ? 'stop' : 'lost') : e.how === 'claim' ? 'claim' : e.how === 'forgive' ? 'forgive' : mine ? 'voidb' : 'voida');
        cls = e.how === 'default' || (e.how === 'void' && !mine) ? 'bad' : 'good';
        break;
      }
      case 'subsidy':
        if (e.by === p || e.to === p) { key = e.by === p ? 'ev_subsidy' : 'ev_subsidyUs'; ids = { by: e.by, to: e.to }; gold = e.gold; cls = 'good'; }
        else if (p >= 0 && atWar(s, p, e.to)) { key = 'ev_subsidyEnemy'; ids = { by: e.by, to: e.to }; gold = e.gold; cls = 'bad'; }
        break;
      case 'incited': if (e.by === p || e.target === p) { key = e.by === p ? 'ev_incited' : 'ev_incitedUs'; ids = { by: e.by, target: e.target }; cls = e.by === p ? 'good' : 'bad'; } break;
      case 'envoy': if (e.to === p) { key = e.good ? 'ev_envoyGood' : 'ev_envoyBad'; ids = { c: e.from }; cls = e.good ? 'good' : 'bad'; } break;
      case 'contain': if (e.against === p) { key = 'ev_contain'; ids = { c: e.by, x: e.of }; cls = 'bad'; } break;
      case 'woo': if (e.to === p) { key = 'ev_woo_' + e.phase; ids = { c: e.from, foe: e.foe }; cls = e.phase === 'gone' ? 'bad' : 'good'; } break;
      case 'leagueAsk': if (e.to === p) { key = 'ev_leagueAsk'; ids = { c: e.from }; cls = 'good'; } break;
      case 'yieldAsk': if (e.to === p) { key = 'ev_yieldAsk'; ids = { c: e.from }; cls = 'good'; } break;
      case 'pleaAsk': if (e.to === p) { key = 'ev_pleaAsk'; ids = { c: e.from, foe: e.foe }; } break;
      case 'alert': if (e.to === p) { key = 'ev_alert'; ids = { c: e.by }; } break;
      case 'court': if (e.to === p) { key = e.left ? 'ev_courtLeft' : 'ev_court'; ids = { c: e.by, a: e.ally }; cls = 'bad'; } break;
      case 'rival': if (e.to === p) { key = e.on ? 'ev_rival' : 'ev_rivalEnd'; ids = { c: e.from }; cls = e.on ? 'bad' : 'good'; } break;
      case 'massing': if (e.to === p) { key = !e.on ? 'ev_massingEnd' : s.stats[p].neighbors.includes(e.from) ? 'ev_massing' : 'ev_massingSea'; ids = { c: e.from }; if (e.on) keys = { why: 'mw_' + (e.why ?? 'gain') }; cls = e.on ? 'bad' : 'good'; } break;
      case 'dilemma': key = 'ev_dilemma'; keys = { what: 'dl_' + e.kind }; ids = e.other >= 0 ? { c: e.other } : {}; cls = ''; break;
      case 'unrest': if (e.from === p) { key = 'ev_unrest'; ids = { c: e.country }; cls = 'bad'; } break;
      case 'revoltQuelled': if (e.from === p) { key = 'ev_quelled'; ids = { c: e.country }; cls = 'good'; } break;
      case 'revolt': key = 'ev_revolt'; ids = { c: e.country, from: e.from }; cls = e.from === p ? 'bad' : ''; break;
      case 'tribute': if (e.from === p || e.to === p) {
        key = e.paid ? 'ev_tributePaid' : 'ev_tributeRefused'; ids = { from: e.from, to: e.to }; gold = e.gold;
        cls = e.paid ? (e.from === p ? 'good' : 'bad') : (e.from === p ? 'bad' : '');
        dropOffers(e.from, ['tribute']);
      } break;
      case 'peaceRejected': if (e.from === p || e.to === p) { key = e.from === p ? 'ev_peaceRejectedUs' : 'ev_peaceRejected'; ids = { from: e.from, to: e.to }; cls = e.from === p ? 'bad' : ''; } break;
      case 'battle': if (e.winner === p || e.loser === p) { const won = e.winner === p; key = won ? 'ev_battleWon' : 'ev_battleLost'; ids = { c: won ? e.loser : e.winner, at: s.core[e.cell] !== NONE ? s.core[e.cell] : s.owner[e.cell] }; gold = e.lost; cls = won ? 'good' : 'bad'; if (s.cities) { key = ids.at === NONE ? (won ? 'ev_navalWon' : 'ev_navalLost') : key + 'Near'; raw = { x: nearestCity(e.cell, e.winner, e.loser) }; }
        const f = [...fightWhy.values()].find((x) => gap(x.cell, e.cell) < 2), why = won ? f?.plus : f?.minus;
        if (why) keys = { why: (won ? 'fgt_' : 'bwl_') + why }; } break;
      case 'armyDestroyed': if (e.owner === p) { key = 'ev_armyDestroyed'; const f = fightWhy.get(e.armyId); if (f?.minus) keys = { why: 'bwl_' + f.minus }; if (f && s.cities) { key += 'Near'; raw = { x: nearestCity(f.cell, p, p) }; } cls = 'bad'; selected.delete(e.armyId); tipLater = 'armyLost'; } break;
      case 'recruitFailed': key = 'ev_recruitFailed_' + e.reason; cls = 'bad'; break;
      case 'regroup': if (e.owner === p) key = 'ev_regroup'; break;
      case 'noPath': if (e.owner === p) { key = e.long ? 'ev_longWay' : e.gate ? 'ev_noGate' : 'ev_noPath'; cls = 'bad'; if (e.gate) { ids = { c: e.by! }; keys = { what: 'sz_' + e.gate }; } } break;
      case 'allianceFormed': key = 'ev_allianceFormed'; ids = { a: e.a, b: e.b }; cls = e.a === p || e.b === p ? 'good' : ''; break;
      case 'allianceBroken': key = 'ev_allianceBroken'; ids = { a: e.a, b: e.b }; cls = (e.a === p || e.b === p) && e.by !== p ? 'bad' : ''; break;
      case 'allianceRejected': if (e.from === p) { key = s.countries[p].threat >= THREAT_COALITION ? 'ev_allianceRejected_threat' : 'ev_allianceRejected'; ids = { from: e.from, to: e.to }; cls = 'bad'; } break;
      case 'callToArms': key = 'ev_callToArms'; ids = { ally: e.ally, helps: e.helps, against: e.against }; cls = e.helps === p || e.ally === p ? 'good' : e.against === p ? 'bad' : ''; break;
      case 'coalition': key = 'ev_coalition'; ids = { c: e.country, against: e.against }; cls = e.against === p ? 'bad' : ''; break;
      case 'vassalized': key = 'ev_vassalized'; ids = { v: e.vassal, o: e.overlord }; cls = e.overlord === p ? 'good' : e.vassal === p ? 'bad' : ''; dropOffers(e.vassal === p ? e.overlord : e.vassal); break;
      case 'independence': key = 'ev_independence'; ids = { v: e.vassal, o: e.overlord }; cls = e.overlord === p ? 'bad' : e.vassal === p ? 'good' : ''; break;
      case 'invested': if (e.country === p) { key = 'ev_invested'; cls = 'good'; } break;
      case 'project': if (e.country === p) { key = e.done ? 'ev_projectDone' : 'ev_projectStart'; keys = { p: 'proj_' + e.project }; cls = 'good'; } break;
      case 'guarantee': if (e.on && p >= 0 && e.by !== p && e.of !== p && s.stats[p].neighbors.includes(e.of)) { key = 'ev_guarantee'; ids = { by: e.by, of: e.of }; } else if (e.by === p || e.of === p) { key = e.on ? 'ev_guarantee' : 'ev_guaranteeEnd'; ids = { by: e.by, of: e.of }; cls = e.of === p ? (e.on ? 'good' : 'bad') : ''; if (e.by === p) cls = e.on ? 'good' : ''; } break;
      case 'reparations': if (e.from === p || e.to === p) { key = 'ev_reparations'; ids = { from: e.from, to: e.to }; cls = e.to === p ? 'good' : 'bad'; gold = e.gold; } break;
      case 'annexed': key = 'ev_annexed'; ids = { v: e.vassal, o: e.overlord }; cls = e.overlord === p ? 'good' : ''; break;
      case 'tech': if (e.country === p) { key = 'ev_tech'; keys = { tech: 'tech_' + e.tech }; cls = 'good'; } break;
      case 'cityBuilt': if (e.country === p) { key = 'ev_cityBuilt'; keys = { b: 'b_' + e.b }; raw = { n: String(e.level), city: `city:${e.city}` }; cls = 'good'; } break;
      case 'roleTaken': if (e.by === p || e.from === p) { key = e.by === p ? 'ev_roleTaken' : 'ev_roleLost'; keys = { r: 'ro_' + e.role }; ids = { by: e.by }; raw = { city: `city:${e.city}`, v: fmt(e.gold) }; cls = e.by === p ? 'good' : 'bad'; } break;
      case 'cityTaken': {
        const at = s.cities![e.city].cell, fell = evs.some((c) => c.type === 'capital' && c.country === e.from && c.by === e.by); // die Hauptstadt ist da schon verlegt
        view.burn(s, at, BURN_DAYS);
        view.hurt(s, at, 'siege');
        if (fell || e.by === p || e.from === p) view.markFlag(s, at, e.by, fell);
        if (e.by === p || e.from === p) { key = e.by === p ? 'ev_cityTaken' : 'ev_cityLost'; ids = { by: e.by }; raw = { city: `city:${e.city}` }; cls = e.by === p ? 'good' : 'bad'; } break;
      }
      case 'wonder': key = e.done ? 'ev_wonderDone' : 'ev_wonderStart'; ids = { c: e.country }; keys = { w: 'wo_' + e.wonder }; cls = e.country === p ? 'good' : ''; break;
      case 'wonderLost': if (e.country === p) { key = 'ev_wonderLost'; ids = { by: e.by }; keys = { w: 'wo_' + e.wonder }; cls = 'bad'; } break;
      case 'mine': key = 'ev_mine'; keys = { what: 'res_' + e.r }; cls = 'good'; break;
      case 'grand': if (e.country === p || e.from === p) { key = e.from < 0 ? 'ev_grandDone' : e.country === p ? 'ev_grandWon' : 'ev_grandLost'; keys = { g: 'gr_' + e.id }; ids = { by: e.country }; raw = { city: `city:${e.city}` }; cls = e.country === p ? 'good' : 'bad'; } break;
      case 'bloom': key = 'ev_bloom'; raw = { city: `city:${e.city}`, n: fmt(e.n * 1000) }; cls = 'good'; break;
      case 'print': key = e.to === p ? 'ev_print_buy' : 'ev_print_sell'; ids = { c: e.to === p ? e.from : e.to }; keys = { x: 'tech_' + e.tech }; raw = { v: fmt(e.gold) }; cls = 'good'; break;
      case 'patent': key = 'ev_patent_' + e.how; ids = { c: e.by }; keys = { x: 'tech_' + e.tech }; raw = { g: fmt(e.gold) }; cls = e.how === 'mine' || e.how === 'free' ? 'good' : ''; break;
      case 'sister': key = 'ev_sister_' + e.how; raw = { a: `city:${e.mine}`, b: `city:${e.theirs}` }; cls = e.how === 'on' ? 'good' : e.how === 'lost' ? 'bad' : ''; break;
      case 'scholar': key = 'ev_scholar_' + e.how; ids = { c: e.by }; raw = { n: String(e.n) }; cls = e.how === 'on' ? 'good' : e.how === 'lost' ? 'bad' : ''; break;
      case 'duty': key = 'ev_duty_' + e.how; ids = { c: e.country }; cls = e.how === 'down' ? 'good' : ''; break;
      case 'expo': key = 'ev_expo_' + e.how; ids = { c: e.c }; raw = { city: e.city === undefined ? '' : s.cities![e.city][lang()] }; cls = e.how === 'won' || (e.c === s.player && e.how === 'open') ? 'good' : e.how === 'off' && e.c === s.player ? 'bad' : ''; break;
      case 'bulk': key = 'ev_bulk_' + e.how; ids = { c: e.c }; keys = { what: 'res_' + e.r }; raw = { n: String(e.n), v: fmt(e.gold) }; cls = e.how === 'gone' ? '' : 'good'; break;
      case 'store': key = 'ev_store_' + e.how; keys = { what: 'res_' + e.r }; raw = { n: String(e.n), v: fmt(e.n) }; cls = e.how === 'low' || e.how === 'empty' ? 'bad' : 'good'; break;
      case 'market': { const d = surplus(s, p, e.r); if (d === 0 && e.r !== 3) break; key = e.up ? 'ev_marketUp' : 'ev_marketDown'; keys = { what: 'res_' + e.r }; cls = d === 0 || e.r === 3 ? (e.up ? '' : 'good') : (d > 0) === e.up ? 'good' : ''; break; }
      case 'pactSwap': key = 'ev_pactSwap'; ids = { c: e.by, h: e.out }; cls = ''; break;
      case 'trade': if (e.a === p || e.b === p) { key = e.on ? 'ev_tradeOn' : 'ev_tradeOff'; ids = { c: e.a === p ? e.b : e.a }; keys = { what: e.r < 0 ? 'ev_pact' : 'res_' + e.r }; cls = e.on ? 'good' : 'bad'; } break;
      case 'tradeRejected': if (e.from === p) { key = 'ev_tradeRejected'; ids = { c: e.to }; cls = 'bad'; } break;
      case 'strike':
        if (e.by === p || e.on === p || e.kind === 'nuke') view.markBlast(e.cell, e.kind, launchCell(e.by, e.kind, e.cell), e.shot);
        if (!e.shot) view.scar(s, e.cell, e.kind, e.by === p || e.on === p || e.kind === 'nuke');
        if (evs.some((x) => x.type === 'salvo' && x.how === 'done')) break; // steht schon in der Meldung zur Abwehr
        if (e.shot) { if (e.by === p || e.on === p) { key = 'ev_strikeShot'; ids = { b: e.on }; cls = e.on === p ? 'good' : 'bad'; } }
        else if (e.by === p) { key = 'ev_strikeUs_' + e.kind; ids = { c: e.on }; gold = e.lost; cls = 'good'; }
        else if (e.on === p) { key = 'ev_strikeOnUs_' + e.kind; ids = { c: e.by }; gold = e.lost; cls = 'bad'; }
        else if (e.kind === 'nuke') { key = 'ev_strikeWorld'; ids = { a: e.by, b: e.on }; cls = 'bad'; }
        break;
      case 'spy':
        if (e.by === p) { key = !e.ok ? 'ev_spyFail' : e.tech ? 'ev_spyTech' : 'ev_spyOk'; ids = { c: e.target }; keys = { op: 'op_' + e.op, ...(e.tech ? { tech: 'tech_' + e.tech } : {}) }; cls = e.ok ? 'good' : 'bad'; }
        else if (e.target === p) { key = e.ok ? 'ev_spyHit' : 'ev_spyOnUs'; if (!e.ok) ids = { c: e.by }; keys = { op: 'op_' + e.op }; cls = e.ok ? 'bad' : 'good'; }
        break;
      case 'ambush': key = e.by === p ? 'ev_ambush' : 'ev_ambushUs'; ids = { c: e.by === p ? e.on : e.by }; raw = { n: fmt(e.n) }; cls = e.by === p ? 'good' : 'bad'; break;
      case 'op':
        if (e.by === p) { key = 'ev_op'; keys = { o: 'o_' + e.op }; cls = 'good'; }
        else if (e.target === p) { key = 'ev_opUs'; ids = { c: e.by }; keys = { o: 'o_' + e.op }; cls = 'bad'; }
        break;
      case 'pocket':
        if (e.owner === p) { key = e.by < 0 ? 'ev_cutUs' : 'ev_pocketUs'; ids = e.by < 0 ? {} : { c: e.by }; gold = e.men; cls = 'bad'; }
        else if (e.by === p || (e.by < 0 && p >= 0 && atWar(s, p, e.owner))) { key = e.by < 0 ? 'ev_cutFoe' : 'ev_pocketFoe'; ids = { c: e.owner }; gold = e.men; cls = 'good'; }
        break;
      case 'strikeHome': if (e.country === p) { key = 'ev_generalStrike'; gold = e.gold; cls = 'bad'; } break;
      case 'motion': key = 'ev_motion'; raw = { m: `motion:${e.kind}:${e.target}` }; cls = e.target === p && e.kind === 'sanction' ? 'bad' : ''; break;
      case 'resolution': key = e.passed ? 'ev_passed' : 'ev_failed'; raw = { m: `motion:${e.kind}:${e.target}` }; cls = e.target === p && e.kind === 'sanction' && e.passed ? 'bad' : ''; break;
      case 'league': {
        const own = e.by === p || e.country === p || (p >= 0 && !!leagueOf(s, p)?.members.includes(e.by));
        if (e.phase === 'found' || own) { key = 'ev_lg_' + e.phase; ids = { by: e.by, c: e.country }; cls = own ? (e.phase === 'leave' || e.phase === 'end' ? 'bad' : 'good') : ''; }
        break;
      }
      case 'neutral': if (e.country === p) { key = e.on ? 'ev_neutral' : 'ev_neutralEnd'; cls = 'good'; } break;
      case 'insight': key = 'ev_insight'; keys = { tech: 'tech_' + e.tech }; cls = 'good'; break;
      case 'era':
        if (e.what === 'title') { key = 'ev_era_title'; keys = { id: 'er_' + e.id }; ids = { c: e.country }; cls = e.country === p ? 'good' : ''; }
        else { key = 'ev_era_' + e.what; keys = { id: 'er_' + e.id }; raw = { n: String(e.place) }; cls = e.what === 'legacy' ? 'good' : e.what === 'miss' ? 'bad' : ''; }
        break;
      case 'exact': key = 'ev_exact_' + e.act; cls = 'good'; break;
      case 'exile':
        key = 'ev_exile_' + e.what; if (e.by >= 0) ids = { c: e.by }; cls = e.what === 'back' ? 'good' : 'bad'; speed = 0;
        if (e.what === 'end') { gameOver = overExile = true; clearBulletins(); } // die alte Eilmeldung läge sonst über dem Ende
        break;
      case 'demand': key = 'ev_dm_' + e.how + (e.paid ? '_adv' : ''); keys = { f: 'fa_' + e.f }; raw = { d: demandText(e.id, s.factions?.demand?.goal ?? 0) , v: fmt(Math.abs(e.gold)) }; cls = e.how === 'kept' ? 'good' : e.how === 'broken' ? 'bad' : ''; break;
      case 'mission': key = 'ev_mission'; keys = { m: 'rw_' + e.reward }; gold = e.reward === 'gold' ? missionGold(s) : undefined; cls = 'good'; break;
      case 'course': if (e.country === p) { key = 'ev_course'; keys = { course: 'c_' + e.course }; cls = 'good'; } break;
      case 'relationsImproved': if (e.a === p) { key = 'ev_relationsImproved'; ids = { b: e.b }; cls = 'good'; } break;
      case 'victory':
        key = e.won ? 'ev_victory' : 'ev_defeat'; keys = { goal: 'goal_' + e.goal }; cls = e.won ? 'good' : 'bad';
        // Ausscheiden zeigt schon den eigenen Dialog „Dein Land ist gefallen“
        if (e.goal === 'challenge' && s.settings.victory.id) { const id = s.settings.victory.id, n = challengeStars(s); newBest = n > (bestStars()[id] ?? 0); keepStars(id, n); }
        if (p >= 0 && s.countries[p].alive) { resultOpen = true; speed = 0; if (soundOpen) { soundOpen = false; renderSound(); } }
        break;
    }
    if (!key) continue;
    if (p >= 0 && !cls && !['war', 'peace', 'capital', 'eliminated', 'treaty', 'freed', 'allianceFormed', 'vassalized', 'annexed', 'independence', 'coalition', 'cabal', 'fall', 'yoke', 'revolt', 'wonder', 'motion', 'resolution', 'strike'].includes(e.type)) continue;
    if (p >= 0 && !cls && logNear && !['motion', 'resolution', 'wonder'].includes(e.type) && !Object.values(ids).some((x) => (near ??= nearSet(p)).has(x))) continue;
    // Mehrere Länder, die am selben Tag derselben Seite beistehen, in einer Zeile zusammenfassen
    const top = log[0];
    if (e.type === 'callToArms' && top && top.day === s.day && (top.key === 'ev_callToArms' || top.key === 'ev_callToArmsMany')
      && top.ids.helps === e.helps && top.ids.against === e.against) {
      top.list = [...(top.list ?? [top.ids.ally]), e.ally];
      top.key = 'ev_callToArmsMany';
      continue;
    }
    if (raw) keys = { ...keys, ...raw };
    if (p < 0 && WEIGHT[e.type]) { const l: Note = { day: s.day, key, ids, keys, gold, cls }, spot = placeOf(e); if (spot) reporter.offer({ text: logText(l), day: s.day, weight: WEIGHT[e.type], ...spot }); }
    note({ day: s.day, key, ids, keys, gold, cls, world: !cls || p < 0, pin: p >= 0 && !ownDoing(e, p) && (big || weighty(e.type, cls)), sub: subject(e, p) });
    if (p >= 0 && involves(e, p)) addChronicle({ day: s.day, key, ids, keys, gold, cls });
  }
  if (evs.length) putAway(log, (x) => settled(x, s, performance.now()));
  if (autoPause) { pauseNote = storyWaits && introOpen ? 'ev_autoPause_story' : pauseWhy; setBare(false, ui); }
  if (tipLater) showTip(tipLater);
  if (evs.length) render();
}

const reporter = new Reporter();
try { reporter.on = localStorage.getItem('meridian.reporter') !== '0'; } catch { /* dann eben an */ }
/** Wo ein Ereignis zu sehen ist: die Stadt oder die Hauptstadt, bei zwei Ländern beide. */
function placeOf(e: GameEvent): { cell: number; other?: number } | null {
  const cap = (c: number) => s.countries[c].capital;
  switch (e.type) {
    case 'war': case 'peace': return { cell: cap(e.b), other: cap(e.a) };
    case 'capital': return { cell: e.cell ?? cap(e.country) };
    case 'eliminated': return { cell: cap(e.country) };
    case 'annexed': return { cell: cap(e.vassal) };
    case 'strike': return { cell: e.cell };
    case 'revolt': case 'wonder': return { cell: cap(e.country) };
    default: return null;
  }
}
/** Zuschauen: Die Kamera fliegt zum nächsten Schauplatz. Nicht, solange jemand etwas ausgewählt oder offen hat. */
function report(now: number): void {
  if (gameOver || filmOpen() || selected.size || view.selectedCountry >= 0 || savesOpen || helpOpen || rankOpen || soundOpen) return;
  const x = reporter.next(now, s.day, (): Scene | null => {
    const a = s.armies.reduce<GameState['armies'][number] | null>((m, b) => (b.battle && (!m || b.strength > m.strength) ? b : m), null);
    return a && s.owner[a.cell] !== NONE ? { text: t('rep_fight', { c: name(s.owner[a.cell]) }), day: s.day, weight: 0, cell: a.cell } : null;
  });
  if (!x) return;
  if (x === 'world') { view.viewport.plugins.remove('animate'); view.showWorld(); render(); return; }
  const vp = view.viewport, W = s.W, sw = vp.screenWidth, sh = vp.screenHeight, x0 = x.cell % W, y0 = Math.floor(x.cell / W);
  let dx = 0, dy = 0, scale = sw <= 640 ? 0.8 : 1;
  if (x.other !== undefined) { // beide Länder ins Bild, außer sie liegen auf verschiedenen Seiten der Welt
    const ox = x.other % W - x0, oy = Math.floor(x.other / W) - y0;
    if (Math.abs(ox) < W * 0.2) { dx = ox / 2; dy = oy / 2; scale = Math.min(scale, (sw * 0.45) / (Math.abs(ox) * CELL + 1), (sh * 0.45) / (Math.abs(oy) * CELL + 1)); }
  }
  scale = Math.max(scale, 1.3 * Math.max(sw / vp.worldWidth, sh / vp.worldHeight));
  // Der Schauplatz steht in der Mitte der freien Fläche: Rechts, am Handy unten, liegt die Tafel
  const box = ui.querySelector('.right .side')?.getBoundingClientRect(), low = sw <= 640, side = box && !low ? (sw - box.left) / 2 : 0;
  const down = low ? (sh - (box && box.top > sh * 0.3 ? box.top : sh) - (ui.querySelector('.reporter')?.getBoundingClientRect().bottom ?? 0)) / 2 : 0;
  vp.animate({ position: { x: (x0 + dx + 0.5) * CELL + side / scale, y: (y0 + dy + 0.5) * CELL + down / scale }, scale, time: 1600, ease: 'easeInOutSine', removeOnInterrupt: true });
  render();
}
const reporterHtml = (): string => `<div class="reporter" role="status"><p>${reporter.now && reporter.on ? `<b>${esc(reporter.now.text)}</b> <small>${esc(fdate(reporter.now.day))}</small>` : esc(t(reporter.on ? 'rep_wait' : 'rep_off'))}</p><button data-a="reporter">${esc(t(reporter.on ? 'rep_stop' : 'rep_go'))}</button></div>`;

/** Warum erklärt uns ein KI-Land den Krieg? Erklärt die Entscheidung im Protokoll, statt sie willkürlich wirken zu lassen. */
function warReasonKey(a: number, rel: number | undefined, evs: GameEvent[]): string {
  const p = s.player;
  if (evs.some((x) => (x.type === 'revolt' && x.country === a) || (x.type === 'independence' && x.vassal === a))) return 'ev_war';
  if (evs.some((x) => x.type === 'coalition' && x.country === a && x.against === p)) return 'ev_warOnUs_coalition';
  if (evs.some((x) => x.type === 'tribute' && x.from === a && x.to === p && !x.paid)) return 'ev_warOnUs_tribute';
  if (heldCoreCells(s, a, p) >= 5) return 'ev_warOnUs_reconquest';
  if ((rel ?? relation(s, a, p)) <= -40) return 'ev_warOnUs_hatred';
  return 'ev_warOnUs_weak';
}

function eventSound(e: GameEvent, p: number): Sfx | null {
  return topicCue(e, rawSound(e, p), p);
}
function rawSound(e: GameEvent, p: number): Sfx | null {
  if (p < 0) return null; // Zuschauer: nur Musik
  switch (e.type) {
    case 'war': return e.a === p || e.b === p ? 'war' : null;
    case 'peace': return e.a === p || e.b === p ? 'peace' : null;
    case 'capital': return e.by === p ? 'triumph' : e.country === p ? 'alarm' : null;
    case 'eliminated': return e.country === p ? 'alarm' : e.by === p ? 'triumph' : null;
    case 'peaceOffer': case 'vassalDemand': case 'allianceOffer': case 'pleaAsk': case 'yieldAsk': case 'leagueAsk': case 'woo': return e.to === p ? 'notify' : null;
    case 'allianceFormed': return e.a === p || e.b === p ? 'peace' : null;
    case 'callToArms': return e.against === p ? 'war' : null;
    case 'coalition': return e.against === p ? 'alarm' : null;
    case 'proxy': return e.how === 'foe' || e.how === 'broken' ? 'alarm' : 'notify';
    case 'stray': return e.how === 'start' || e.how === 'again' || e.how === 'gone' ? 'alarm' : 'notify';
    case 'mail': return e.how === 'new' ? 'notify' : null;
    case 'hearts': return e.how === 'join' || e.how === 'buy' ? 'triumph' : e.how === 'protest' ? 'alarm' : e.how === 'world' ? null : 'notify';
    case 'feud': return e.how === 'start' || e.how === 'lure' ? 'alarm' : e.how === 'war' ? null : e.how === 'brag' ? 'loss' : e.how === 'stood' || e.how === 'bond' ? 'triumph' : 'notify';
    case 'massing': return e.to === p ? (e.on ? 'alarm' : 'notify') : null;
    case 'vassalized': return e.overlord === p ? 'triumph' : e.vassal === p ? 'alarm' : null;
    case 'annexed': return e.overlord === p ? 'triumph' : null;
    case 'independence': return e.overlord === p ? 'alarm' : null;
    case 'victory': return e.won ? 'triumph' : null;
    case 'tributeDemand': return e.to === p ? 'notify' : null;
    case 'worldEvent': return e.on ? 'notify' : null;
    case 'tribute': return e.paid && e.from === p ? 'triumph' : null;
    case 'revolt': return e.from === p ? 'alarm' : null;
    case 'project': return e.country === p && e.done ? 'triumph' : null;
    case 'subsidy': return e.to === p ? 'peace' : null;
    case 'race': return e.ok ? 'notify' : 'deny';
    case 'chance': case 'summit': case 'drill': case 'loom': return 'notify';
    case 'cold': return e.how === 'hot' || e.how === 'brink' ? 'alarm' : e.how === 'thaw' ? 'triumph' : 'notify';
    case 'clash': return e.how === 'start' ? 'battle' : e.how === 'flankWin' || e.how === 'leadWin' ? 'triumph' : e.how === 'flankLose' || e.how === 'leadLose' ? 'alarm' : 'notify';
    case 'agent': return e.how === 'caught' || e.how === 'failed' ? 'alarm' : e.how === 'freed' ? 'triumph' : 'notify';
    case 'cabinet': return e.how === 'affair' || e.how === 'leak' ? 'alarm' : 'notify';
    case 'squeeze': return e.how === 'won' ? 'triumph' : e.how === 'fail' || e.how === 'hit' ? 'alarm' : 'notify';
    case 'bubble': return e.how === 'crash' ? 'alarm' : e.how === 'sell' && (e.gold ?? 0) > (e.paid ?? 0) ? 'triumph' : e.how === 'sign' ? null : 'notify';
    case 'deputy': return null;
    case 'wall': return e.how === 'broken' ? 'alarm' : 'notify';
    case 'road': return e.how === 'goal' ? 'triumph' : e.how === 'broken' || e.how === 'lost' ? 'alarm' : 'notify';
    case 'beach': return e.how === 'held' ? 'triumph' : e.how === 'fail' || e.how === 'lost' || e.how === 'leak' ? 'alarm' : 'notify';
    case 'polar': return e.how === 'pole' ? 'triumph' : e.how === 'fail' || e.how === 'bad' ? 'alarm' : 'notify';
    case 'ring': return e.how === 'won' || e.how === 'strike' ? 'triumph' : e.how === 'out' ? 'alarm' : 'notify';
    case 'frost': return e.how === 'won' ? 'triumph' : e.how === 'start' ? 'alarm' : 'notify';
    case 'quarter': return e.how === 'done' ? 'triumph' : 'notify';
    case 'found': return e.how === 'done' || e.how === 'seat' ? 'triumph' : 'notify';
    case 'corridor': return 'notify';
    case 'base': return e.how === 'out' || e.how === 'lost' ? 'alarm' : 'notify';
    case 'strait': return e.how === 'taken' ? null : e.how === 'shut' || e.how === 'lost' ? 'alarm' : 'notify';
    case 'mate': return e.how === 'join' ? 'war' : 'notify';
    case 'scheme': return e.how === 'out' ? 'alarm' : 'notify';
    case 'space': return e.how === 'first' ? 'triumph' : e.how === 'burst' || e.how === 'wreck' || e.how === 'leak' ? 'alarm' : 'notify';
    case 'firm': return e.how === 'top' ? 'triumph' : e.how === 'slump' || e.how === 'bust' || e.how === 'lost' ? 'alarm' : 'notify';
    case 'vote': return e.how === 'strong' || e.how === 'narrow' ? 'triumph' : e.how === 'lost' ? 'alarm' : 'notify';
    case 'talks': return e.how === 'done' ? 'triumph' : 'notify';
    case 'lore': return e.how === 'lost' || e.how === 'broken' ? 'alarm' : e.how === 'named' || e.how === 'great' || e.how === 'kept' ? 'triumph' : 'notify';
    case 'captive': return e.how === 'lost' || e.how === 'dead' ? 'alarm' : e.how === 'caught' || e.how === 'raid' ? 'triumph' : 'notify';
    case 'forge': return e.how === 'serial' ? 'triumph' : 'notify';
    case 'rest': return e.how === 'alarm' ? 'alarm' : 'notify';
    case 'convoy': return e.how === 'lost' ? 'alarm' : e.how === 'trap' || e.how === 'caught' || e.how === 'fought' ? 'triumph' : 'notify';
    case 'wedge': return e.how === 'start' || e.how === 'fail' ? 'alarm' : e.how === 'out' ? 'peace' : 'notify';
    case 'pinch': return e.how === 'start' ? 'alarm' : e.how === 'over' || e.how === 'yield' ? 'peace' : 'notify';
    case 'coup': return e.how === 'won' ? 'triumph' : e.how === 'night' || e.how === 'start' ? 'alarm' : e.how === 'lost' ? 'loss' : 'notify';
    case 'upset': return e.how === 'won' ? 'triumph' : e.how === 'out' ? 'alarm' : e.how === 'lost' ? 'loss' : 'notify';
    case 'golden': return e.how === 'start' || e.how === 'won' ? 'triumph' : e.how === 'lost' ? 'loss' : 'notify';
    case 'joint': return e.how === 'won' ? 'cheer' : 'notify';
    case 'ferry': return 'notify';
    case 'luck': return e.how === 'pick' || e.n >= e.need ? 'triumph' : 'cheer';
    case 'trust': return e.how === 'up' ? 'cheer' : 'alarm';
    case 'jab': return e.how === 'hit' ? 'cheer' : e.how === 'miss' ? 'boo' : 'notify';
    case 'worldgames': return e.how === 'scandal' ? 'boo' : e.how === 'done' ? ((e.n ?? 9) === 1 ? 'triumph' : 'cheer') : e.how === 'medal' ? (e.n ? 'cheer' : 'loss') : 'notify';
    case 'dragon': return e.how === 'hit' ? 'battle' : e.how === 'grown' ? 'triumph' : e.how === 'hatch' || e.how === 'show' || e.how === 'won' ? 'cheer' : 'notify';
    case 'house': return e.how === 'dream' ? 'triumph' : e.how === 'room' && e.mood === -1 ? 'loss' : e.how === 'room' || e.how === 'full' ? 'cheer' : 'notify';
    case 'alien': return e.how === 'home' || e.how === 'back' ? 'cheer' : 'notify';
    case 'broker': return e.how === 'sold' ? 'cheer' : 'notify';
    case 'tinker': return e.how === 'boom' ? 'loss' : e.how === 'all' ? 'triumph' : e.how === 'find' || e.how === 'tier' ? 'cheer' : 'notify';
    case 'clock': return e.how === 'ready' || e.how === 'jump' ? 'cheer' : e.how === 'meet' ? 'notify' : null;
    case 'baron': return e.how === 'foil' || e.how === 'hat' ? 'cheer' : e.how === 'hit' ? 'loss' : 'notify';
    case 'judge': return e.how === 'right' ? 'cheer' : e.how === 'wrong' || e.how === 'caught' ? 'loss' : 'notify';
    case 'bazaar': return e.how === 'mine' || e.how === 'loot' || e.how === 'sneak' ? 'triumph' : 'notify';
    case 'storm': return e.how === 'hit' ? 'battle' : e.how === 'aid' || e.how === 'friend' || e.how === 'bags' ? 'cheer' : 'notify';
    case 'kessel': return e.how === 'in' || e.how === 'caught' ? 'alarm' : e.how === 'out' || e.how === 'free' || e.how === 'soup' ? 'triumph' : 'notify';
    case 'meteor': return e.how === 'won' ? 'triumph' : 'notify';
    case 'pirate': return e.how === 'won' ? 'triumph' : e.how === 'trap' || e.how === 'guard' ? 'cheer' : 'notify';
    case 'grum': return e.how === 'pal' || e.how === 'win' ? 'triumph' : e.how === 'right' ? 'cheer' : e.how === 'sit' ? 'battle' : 'notify';
    case 'oracle': return e.how === 'cup' ? 'triumph' : e.how === 'right' || e.how === 'hat' ? 'cheer' : 'notify';
    case 'gears': return e.how === 'on' ? 'triumph' : 'notify';
    case 'idea': return e.how === 'gift' || e.how === 'mix' ? 'triumph' : e.how === 'play' ? 'cheer' : 'notify';
    case 'trick': return e.how === 'play' ? 'cheer' : 'notify';
    case 'gazette': return e.how === 'rank' ? 'cheer' : e.how === 'oops' ? 'loss' : 'notify';
    case 'thief': return e.how === 'caught' ? 'triumph' : e.how === 'right' ? 'cheer' : e.how === 'gone' ? 'loss' : 'notify';
    case 'voyage': return e.how === 'home' ? 'cheer' : e.how === 'late' ? 'loss' : 'notify';
    case 'fini': return e.how === 'won' || (e.how === 'job' && e.job) ? 'cheer' : e.how === 'lost' ? 'loss' : 'notify';
    case 'ladder': return e.how === 'top' || e.how === 'won' ? 'cheer' : e.how === 'debt' ? 'loss' : e.how === 'dodge' ? 'boo' : 'notify';
    case 'liege': return e.how === 'caught' || e.how === 'fine' ? 'boo' : e.how === 'trick' || e.how === 'refuse' ? 'cheer' : 'notify';
    case 'warbond': return e.how === 'none' ? 'boo' : e.how === 'full' ? 'cheer' : 'notify';
    case 'yoke': return e.how === 'found' ? 'loss' : 'notify';
    case 'fall': return 'notify';
    case 'cabal': return e.how === 'leak' || e.how === 'strike' ? 'alarm' : 'notify';
    case 'giant': return e.how === 'broke' || e.how === 'won' ? 'triumph' : e.how === 'start' || e.how === 'last' || e.how === 'caught' ? 'alarm' : e.how === 'war' ? null : 'notify';
    case 'gavel': return e.how === 'won' ? 'triumph' : 'notify';
    case 'call': case 'dry': case 'peril': return e.how === 'start' && !('push' in e) ? 'alarm' : 'notify';
    case 'amass': return e.how === 'ready' ? 'alarm' : 'notify';
    case 'spoils': return e.how === 'cut' ? 'notify' : 'peace';
    case 'giveback': return e.how === 'start' || e.how === 'no' ? 'notify' : 'peace';
    case 'regain': return e.how === 'won' ? 'triumph' : 'notify';
    case 'tide': return e.how === 'start' ? 'alarm' : e.how === 'won' ? 'triumph' : e.how === 'peace' ? 'peace' : 'notify';
    case 'nap': return e.how === 'card' ? 'peace' : 'notify';
    case 'phoenix': return e.how === 'won' ? 'triumph' : 'notify';
    case 'nextdoor': return e.how === 'safe' || e.how === 'thanks' ? 'triumph' : e.how === 'fight' ? 'alarm' : 'notify';
    case 'hands': return e.how === 'kept' ? 'triumph' : 'notify';
    case 'last': return e.how === 'start' ? 'alarm' : 'triumph';
    case 'need': return e.how === 'start' ? 'alarm' : 'notify';
    case 'coal': return e.how === 'broken' ? 'triumph' : e.how === 'ban' || e.how === 'stir' ? 'alarm' : 'notify';
    case 'finale': return e.how === 'won' ? 'triumph' : e.how === 'lost' ? 'loss' : e.how === 'strike' ? 'alarm' : 'notify';
    case 'plot': return e.what === 'start' ? 'alarm' : 'notify';
    case 'racePush': return 'alarm';
    case 'answer': case 'promoted': case 'opening': case 'capture': case 'fame': return 'notify';
    case 'cup': return e.how === 'won' ? 'triumph' : 'cheer';
    case 'keep': return e.mark ? 'triumph' : 'notify';
    case 'aftermath': return e.how === 'parade' ? 'triumph' : 'notify';
    case 'warAim': return e.how === 'won' ? 'triumph' : e.how === 'set' ? 'notify' : null;
    case 'guest': return e.how === 'start' ? 'notify' : null;
    case 'tvduel': return e.how === 'start' ? 'notify' : null;
    case 'lander': return e.how === 'start' ? 'notify' : e.n === 3 ? 'triumph' : null;
    case 'crane': return e.how === 'start' ? 'notify' : e.n ? 'triumph' : null;
    case 'balloon': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'photo': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'crest': return e.how === 'start' ? 'notify' : 'triumph';
    case 'museum': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'salvo': return e.how === 'start' ? 'alarm' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'shred': return e.how === 'start' ? 'notify' : 'triumph';
    case 'coon': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'train': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'boat': return e.how === 'start' ? (e.kit ? 'notify' : 'alarm') : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'cogs': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'flee': return e.n > 1 ? 'triumph' : null;
    case 'album': return 'triumph';
    case 'praline': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'snowball': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'dud': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'seek': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'morse': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'bike': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'sheep': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'circus': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'loaf': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'barter': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'dark': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'pet': return e.how === 'start' ? 'notify' : e.how === 'home' ? 'triumph' : 'cheer';
    case 'prank': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'incog': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'movie': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'dive': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'capsule': return e.how === 'start' || e.how === 'due' ? 'notify' : e.kept ? 'triumph' : null;
    case 'magic': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'cake': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'zodiac': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'shadow': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'tower': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'parcel': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'tug': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'angling': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'passes': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'atlas': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'marbles': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'suitcase': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'fireworks': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'soapbox': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'geese': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'radio': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'canteen': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'rope': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'golf': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'roof': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'anagram': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'orchard': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'paddock': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'gridlock': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'mosaic': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'pong': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'maze': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'conga': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'penpal': return e.how === 'start' ? 'notify' : 'triumph';
    case 'heist': return e.how === 'start' ? 'notify' : e.n > 1 ? 'triumph' : null;
    case 'pancake': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'junction': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'fair': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'cave': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'cargo': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'soda': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'gourd': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'egg': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'curl': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 2 ? 'triumph' : null;
    case 'span': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'still': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'floe': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'four': return e.how === 'start' ? 'notify' : e.n === 3 ? 'triumph' : null;
    case 'quiz': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 2 ? 'triumph' : null;
    case 'raft': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'glyph': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'veil': return e.how === 'start' ? 'alarm' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'coin': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'sweep': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'quest': return e.how === 'start' ? 'notify' : 'triumph';
    case 'lamp': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'sock': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'dog': return e.how === 'start' ? 'notify' : (e.n ?? 0) > 1 ? 'triumph' : null;
    case 'town': return e.how === 'start' ? 'notify' : 'triumph';
    case 'lion': return e.how === 'start' ? 'notify' : e.n === 3 ? 'triumph' : null;
    case 'rat': return e.how === 'start' ? 'notify' : e.n === 3 ? 'triumph' : null;
    case 'fake': return e.how === 'start' ? 'notify' : e.n === 5 ? 'triumph' : null;
    case 'band': return e.how === 'start' ? 'notify' : e.n === 3 ? 'triumph' : null;
    case 'blaze': return e.how === 'start' ? 'alarm' : e.n === 3 ? 'triumph' : null;
    case 'outage': return e.how === 'start' ? 'alarm' : e.n === 3 ? 'triumph' : null;
    case 'feast': return e.how === 'start' ? 'notify' : e.n === 4 ? 'triumph' : null;
    case 'kick': return e.how === 'start' ? 'notify' : e.how === 'won' ? 'triumph' : 'cheer';
    case 'cipher': return e.how === 'start' ? 'notify' : e.how === 'cracked' ? 'triumph' : null;
    case 'mole': return e.how === 'start' ? 'notify' : e.how === 'caught' ? 'triumph' : null;
    case 'speech': return e.how === 'start' ? 'notify' : e.how === 'great' ? 'triumph' : null;
    case 'showdown': return e.how === 'won' ? 'triumph' : e.how === 'deal' ? 'peace' : e.how === 'start' || e.how === 'raised' ? 'notify' : null;
    case 'loan': return e.b === p && e.how === 'new' ? 'peace' : null;
    case 'guarantee': return e.of === p && e.on ? 'peace' : null;
    case 'armyDestroyed': return e.owner === p ? 'loss' : null;
    case 'battle': return e.winner === p ? 'battle' : e.loser === p ? 'loss' : null;
    case 'recruitFailed': return e.country === p ? 'deny' : null;
    case 'noPath': return e.owner === p && !e.long ? 'deny' : null;
    case 'tech': case 'cityBuilt': return e.country === p ? 'notify' : null;
    case 'cityTaken': return e.by === p ? 'triumph' : e.from === p ? 'alarm' : null;
    case 'wonder': return e.country === p && e.done ? 'triumph' : null;
    case 'wonderLost': return e.country === p ? 'loss' : null;
    case 'mine': return 'notify';
    case 'grand': return e.country === p ? 'triumph' : e.from === p ? 'loss' : null;
    case 'bloom': return 'notify';
    case 'print': return 'notify';
    case 'patent': return e.how === 'paid' ? null : 'notify';
    case 'sister': return e.how === 'on' ? 'peace' : 'notify';
    case 'scholar': return e.how === 'on' ? 'peace' : e.how === 'lost' ? 'loss' : 'notify';
    case 'duty': return 'notify';
    case 'expo': return e.how === 'won' || e.how === 'open' ? 'triumph' : e.how === 'off' && e.c === s.player ? 'alarm' : 'notify';
    case 'bulk': return e.how === 'gone' ? null : 'notify';
    case 'store': return e.how === 'low' || e.how === 'empty' ? 'alarm' : 'notify';
    case 'trade': return (e.a === p || e.b === p) && e.on ? 'peace' : null;
    case 'tradeRejected': return e.from === p ? 'deny' : null;
    case 'strike': return e.by === p ? null /* Flug und Einschlag: view.onBlast */ : e.on === p || e.kind === 'nuke' ? 'alarm' : null;
    case 'spy': return e.by === p ? (e.ok ? 'triumph' : 'deny') : e.target === p ? 'alarm' : null;
    case 'ambush': return e.by === p ? 'triumph' : 'alarm';
    case 'op': return e.by === p ? (e.quiet ? null : 'battle') : e.target === p ? 'alarm' : null;
    case 'treaty': return e.by === p ? 'triumph' : null;
    case 'nation': return e.crown ? 'triumph' : 'notify';
    case 'saga': return e.how === 'won' || (e.how === 'end' && e.id !== 'zero') ? 'triumph' : e.how === 'lost' || e.how === 'end' ? 'loss' : e.how === 'pick' ? null : 'notify';
    case 'ambition': return e.phase === 'won' ? 'triumph' : e.phase === 'lost' ? 'loss' : 'notify';
    case 'crisis': return e.phase === 'start' ? 'alarm' : 'notify';
    case 'ultimatum': return e.phase === 'sent' ? (e.to === p ? 'alarm' : null) : e.from !== p ? null : e.phase === 'yes' ? 'triumph' : 'deny';
    case 'pocket': return e.by === p ? 'triumph' : e.owner === p ? 'alarm' : null;
    case 'strikeHome': return e.country === p ? 'alarm' : null;
    case 'motion': return 'notify';
    case 'exact': return 'notify';
    case 'exile': return e.what === 'back' ? 'triumph' : 'alarm';
    case 'era': return e.country === p && (e.what === 'title' || e.what === 'legacy') ? 'triumph' : null;
    case 'demand': return e.how === 'new' ? 'notify' : e.how === 'kept' ? 'triumph' : null;
    case 'mission': case 'insight': return 'triumph';
    default: return null;
  }
}

// Diese Knöpfe haben einen eigenen Klang (über Ereignisse oder direkt), sonst gibt es einen Klick.
const OWN_SOUND = new Set(['war', 'recruit', 'recruitKind', 'raise', 'mercs', 'accept', 'focus', 'focusAll']);

/** Tag, an dem in der Pause ein Marschbefehl fiel: Das Lagefenster erinnert dann daran, dass die Zeit steht. */
let heldDay = -1;
const goHint = (): string => `<p class="hint gohint"><span>${esc(t('ordersHeld'))}</span><button data-a="speed" data-v="${lastSpeed}">${icon('Play')}${esc(t('ordersGo'))}</button></p>`;
const ordered = () => { if (!speed) heldDay = s.day; };

/** Befehl eines Knopfs aus den Fenstern ausführen. */
function runCommand(cmd: Command): boolean {
  hoverKey = '';
  if (s.player < 0 || gameOver) return false;
  sitSeen = null;
  const gold = s.countries[s.player].treasury, ok = applyCommand(s, s.player, cmd);
  if (ok) coachDid.add(cmd.t);
  if (ok && (cmd.t === 'move' || cmd.t === 'auto' && cmd.on || cmd.t === 'standing' && cmd.mode === 'attack')) ordered();
  audio.play(ok ? cueFor(cmd, s.countries[s.player].treasury < gold - 0.5) : 'deny');
  if (!ok) buzz('deny');
  handleEvents(s.events.splice(0));
  // Auf dem Handy verdeckt das Länderblatt sonst den Gipfel
  if (ok && cmd.t === 'summit' && cmd.act === 'invite' && matchMedia('(max-width:640px)').matches) view.selectedCountry = -1;
  // Nach der Machtprobe geht es wie nach jeder Entscheidung im alten Tempo weiter
  // Stunde der Not und große Schlacht: Nach der Wahl geht es im alten Tempo weiter
  if (((cmd.t === 'need' && !s.need) || (cmd.t === 'last' && !lastOpen(s)) || ((cmd.t === 'clash' || cmd.t === 'lead') && !s.clash) || (cmd.t === 'speech' && !s.speech) || (cmd.t === 'dilemma' && !s.dilemma)) && dilemmaPaused) { if (speed === 0) setSpeed(lastSpeed); dilemmaPaused = false; }
  // Selbst befehligen: Beim Aufstellen steht die Zeit
  if (ok && cmd.t === 'lead' && cmd.act === 'start' && speed) { setSpeed(0); dilemmaPaused = true; }
  if (cmd.t === 'showdown' && !s.showdown && dilemmaPaused) { if (speed === 0 && !enemiesOf(s, s.player).length) setSpeed(lastSpeed); dilemmaPaused = false; }
  render();
  return ok;
}

/** Zielwahl für einen Fernschlag ein- oder ausschalten; zeigt die Reichweite auf der Karte. */
function setAim(k: StrikeKind | '') {
  aim = k;
  const rings: { cell: number; r: number }[] = [];
  if (k && s.player >= 0) {
    const cap = s.countries[s.player].capital;
    if (k === 'air') {
      if (s.owner[cap] === s.player) rings.push({ cell: cap, r: AIR_RANGE_CAPITAL });
      for (const i of citiesOf(s, s.player)) if (s.cities![i].b.airbase) rings.push({ cell: s.cities![i].cell, r: AIR_RANGE });
    } else rings.push({ cell: cap, r: MISSILE_RANGE });
  }
  view.setRings(rings);
  view.app.canvas.style.cursor = k ? 'crosshair' : '';
}

/** Startort eines Fernschlags für die Flugbahn: Flugplatz in Zielnähe, sonst die Hauptstadt. */
function launchCell(c: number, kind: StrikeKind, target: number): number {
  const cap = s.countries[c]?.capital ?? -1, W = s.W;
  if (kind !== 'air' || !s.cities) return cap;
  const dist = (a: number) => { const dx = Math.abs((a % W) - (target % W)); return Math.hypot(Math.min(dx, W - dx), Math.floor(a / W) - Math.floor(target / W)); };
  return citiesOf(s, c).filter((i) => s.cities![i].b.airbase).map((i) => s.cities![i].cell).reduce((a, b) => (a < 0 || dist(b) < dist(a) ? b : a), cap);
}

function fireAt(cell: number) {
  const k = aim as StrikeKind, why = strikeBlock(s, s.player, k, cell);
  if (why) {
    const w = k === 'air' ? s.countries[s.player].airReady : s.countries[s.player].msReady;
    audio.play('deny');
    note({ day: s.day, key: 'sb_' + why, ids: {}, keys: why === 'wait' ? { date: 'day:' + (w ?? 0) } : undefined, cls: 'bad' });
    if (why === 'none' || why === 'wait') setAim('');
    render();
    return;
  }
  setAim('');
  runCommand({ t: 'strike', kind: k, cell });
}

/** Nächste Kartenansicht (Taste L); ohne eigenes Land gibt es keine diplomatische. */
function nextMode(): MapMode {
  const list = MAP_MODES.filter((m) => ((m !== 'diplomacy' && m !== 'might') || s.player >= 0) && (s.cities || m === 'political' || m === 'diplomacy'));
  return list[(list.indexOf(view.mode) + 1) % list.length];
}

function bindInput() {
  window.addEventListener('keydown', () => { byKey = true; }, true);
  window.addEventListener('pointerdown', () => { byKey = false; }, true);
  for (const e of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchmove']) window.addEventListener(e, () => { lastInput = { at: performance.now(), day: s?.day ?? 0 }; }, { capture: true, passive: true });
  bindWhy(ui, () => audio.play('deny'));
  // Jede Eingabe trifft auf einen fertigen Tag, auch wenn gerade einer gerechnet wird
  for (const e of ['pointerdown', 'pointerup', 'click', 'keydown', 'input', 'change', 'drop']) window.addEventListener(e, settle, true);
  // Browser erlauben Ton erst nach einer Nutzergeste.
  const unlock = () => audio.unlock();
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);
  let downAt: { x: number; y: number; button: number; t: number } | null = null;
  const el = view.app.canvas;
  el.addEventListener('wheel', () => { if (s.player < 0) reporter.touch(performance.now()); }, { passive: true });
  // Rahmenauswahl: Umschalt + Ziehen wählt alle eigenen Armeen im Rahmen.
  let box: { x: number; y: number } | null = null;
  const local = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  // Die Windows-App startet maximiert und gibt der Webansicht nicht immer den Tastaturfokus
  window.focus();
  el.addEventListener('pointerdown', (e) => {
    if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body) document.activeElement.blur();
    window.focus();
    if (s.player < 0) reporter.touch(performance.now());
    downAt = { x: e.clientX, y: e.clientY, button: e.button, t: performance.now() };
    if (e.shiftKey && e.button === 0 && e.pointerType === 'mouse' && started && s.player >= 0 && !gameOver) {
      box = local(e);
      view.viewport.plugins.pause('drag');
    }
  });
  el.addEventListener('pointermove', (e) => {
    const q = local(e);
    if (box) {
      Object.assign(boxEl.style, { left: Math.min(box.x, q.x) + 'px', top: Math.min(box.y, q.y) + 'px', width: Math.abs(q.x - box.x) + 'px', height: Math.abs(q.y - box.y) + 'px' });
      boxEl.hidden = Math.hypot(q.x - box.x, q.y - box.y) < 6;
      return;
    }
    if (e.pointerType === 'mouse' && !e.buttons) hover(q.x, q.y, e.clientX, e.clientY);
    else { tip.hidden = true; hoverDue = null; }
  });
  el.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; tip.hidden = true; hoverDue = null; });
  el.addEventListener('pointerup', (e) => {
    const q = local(e);
    if (box) {
      const b = box;
      box = null;
      boxEl.hidden = true;
      view.viewport.plugins.resume('drag');
      if (Math.hypot(q.x - b.x, q.y - b.y) >= 6) { boxSelect(b.x, b.y, q.x, q.y); downAt = null; return; }
    }
    if (!downAt || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) return;
    // Maus: links wählt aus, rechts schickt Armeen los. Touch: Tippen schickt ausgewählte Armeen los.
    const mode = downAt.button === 2 ? 'move' : e.pointerType === 'mouse' ? 'select' : 'tap';
    onTap(q.x, q.y, e.shiftKey || (mode === 'tap' && selected.size > 0 && performance.now() - downAt.t > HOLD_MS), mode); // langer Druck: dazu wählen
  });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keyup', (e) => { const k = mapKey(e.key, e.code); if (k) keysHeld.lift(k); });
  window.addEventListener('blur', () => keysHeld.drop());
  window.addEventListener('keydown', (e) => {
    if ((e.target instanceof HTMLInputElement && !(e.key === 'Escape' && (soundPanel.contains(e.target) || (e.target.type === 'search' && !e.target.value)))) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'F11' && isDesktopApp()) { e.preventDefault(); void toggleFullscreen(); return; }
    // Nach der physischen Taste, damit Ziffernblock, Feststelltaste und andere Tastaturlayouts gleich wirken
    const code = e.code;
    const digit = /^(Digit|Numpad)[1-4]$/.test(code) ? code.slice(-1) : e.key >= '1' && e.key <= '4' && e.key.length === 1 ? e.key : '';
    const k = code.startsWith('Key') ? code.slice(3).toLowerCase() : e.key.toLowerCase();
    const playing = started && s.player >= 0 && !gameOver;
    const move = mapKey(e.key, code);
    if (move) {
      // Im offenen Fenster wechseln die Pfeile den Reiter, sonst gehören sie der Karte
      const at = win && (move === 'left' || move === 'right') ? (document.activeElement?.closest('.win .pages') as HTMLElement | null) : null;
      if (at) { const list = [...at.querySelectorAll<HTMLElement>('button')], n = list.findIndex((b) => b.getAttribute('aria-current') === 'true'); list[(n + (move === 'left' ? list.length - 1 : 1)) % list.length]?.click(); ui.querySelector<HTMLElement>('.win .pages button[aria-current="true"]')?.focus({ preventScroll: true }); e.preventDefault(); }
      else if (mapFree() && !(e.target instanceof HTMLSelectElement)) { e.preventDefault(); if (!e.repeat) keysHeld.press(move); }
      return;
    }
    if (e.repeat && code !== 'KeyR') return;
    if (bareOn() && code !== 'Space' && !digit && !'lmf'.includes(k)) { setBare(false, ui); if (k === 'k' || e.key === 'Escape') return; }
    if (code === 'Space' || e.key === ' ') { if (!started && e.target instanceof HTMLButtonElement) return; /* im Hauptmenü drückt sie den Knopf */ e.preventDefault(); if (helpOpen) { act('helpOff', 0); return; } if (!gameOver && started && !atResult()) { /* wer einen Film mit der Leertaste überspringt, soll den Schluss nicht verpassen */ if (speed && holding()) deck.release(); else setSpeed(speed ? 0 : lastSpeed); render(); } }
    else if (digit) { e.preventDefault(); if (!gameOver && started) act('speed', Number(digit)); }
    else if (e.key === 'Escape') {
      // Erst Fenster und Armeen abwählen, beim nächsten Esc auch das Land (zurück zur Übersicht)
      if (poster) { closePoster(); render(); return; }
      if (aim) { setAim(''); render(); return; }
      if (helpOpen) { closeHelp(); render(); return; }
      if (!started) { if (soundOpen || savesOpen || newsOpen || chalOpen || arcadeOpen || sagaPickOpen) { soundOpen = savesOpen = newsOpen = chalOpen = arcadeOpen = sagaPickOpen = false; renderSound(); } else if (view.selectedCountry >= 0) { view.selectedCountry = -1; view.invalidate(); } else if (!titleOpen) titleOpen = true; render(); return; }
      if (win || modeMenu) { win = ''; modeMenu = false; render(); return; }
      // Ist nichts mehr offen, öffnet Esc das Menü mit Einstellungen und dem Weg zum Startbildschirm
      const idle = !selected.size && !soundOpen && !savesOpen && !rankOpen && !resultOpen && !gameOver && !introOpen && view.selectedCountry < 0;
      if (!selected.size && !soundOpen && !savesOpen && !rankOpen && started && view.selectedCountry >= 0) { view.selectedCountry = -1; view.invalidate(); }
      selected.clear(); savesOpen = false; rankOpen = false; soundOpen = idle; renderSound(); render();
    }
    else if (k === 'm') audio.set({ muted: !audio.settings.muted });
    else if (k === 'r' && playing) act('recruit', e.shiftKey ? 5 : 1);
    else if (k === 'a' && playing) { audio.play('select'); act('all', 0); }
    else if (k === 'h' && started && s.player >= 0) centerOn(s.countries[s.player].capital);
    else if (k === 'n' && playing) nextIdleArmy();
    else if (/^(Digit|Numpad)[5-9]$/.test(code) && playing) { e.preventDefault(); const i = Number(code.slice(-1)) - SQUAD_KEY; if (!e.shiftKey) act('squad', i); else if (keepSquad(s, selected, i) >= 0) { audio.play('select'); render(); } }
    else if (k === 'v' && playing && selected.size) act('auto', 0);
    else if (k === 'd' && started && s.player >= 0) act('diplo', 0);
    else if (k === 'k' && started) { showBare(); render(); }
    else if ((k === 'g' || e.key === '/') && started) { e.preventDefault(); openLookup(); }
    else if (k === 'l' && started) { view.mode = nextMode(); render(); }
    else if (/^F[1-9]$/.test(e.key) && playing && s.cities) { e.preventDefault(); audio.play('click'); act('win', Number(e.key.slice(1)) - 1); }
    else if (e.key === '?') { act(helpOpen ? 'helpOff' : 'help', win ? helpIndex(WIN_TOPIC[win]) : -1); }
    else if (k === 'f') void toggleFullscreen();
  });
  ui.addEventListener('pointerdown', (e) => { if ((e.target as HTMLElement).closest('button,.log p[data-c]')) uiHeld = true; });
  const release = () => {
    if (!uiHeld) return;
    uiHeld = false;
    // erst nach dem click-Ereignis neu aufbauen
    setTimeout(() => {
      const p = pending;
      pending = '';
      if (p === 'full') render(); else if (p === 'dynamic') renderDynamic();
    }, 0);
  };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  ui.addEventListener('input', (e) => { const el = e.target as HTMLInputElement; if (el.matches('[data-drill]')) { findDrill(el.value); const box = ui.querySelector('.drillbook')!; box.innerHTML = bookHtml(started ? winCtx() : arcadeCtx()); touched(ui, box); return; } if (el.matches('[data-find]')) findLand(el); else if (el.matches('[data-look]')) { lookQ = el.value; const box = ui.querySelector('.maphits')!; box.innerHTML = lookList(); touched(ui, box); } else if (el.matches('[data-help]')) { helpQuery = el.value; const box = ui.querySelector('.helplist')!; box.innerHTML = helpList(helpCtx()); touched(ui, box); } });
  ui.addEventListener('keydown', (e) => {
    const el = e.target as HTMLInputElement;
    if ((e.key === 'Enter' || e.key === ' ') && el.matches('.seachart .mark')) { e.preventDefault(); el.dispatchEvent(new MouseEvent('click', { bubbles: true })); return; }
    if (e.key === 'Enter' && el.matches('[data-help]') && el.value.trim()) ui.querySelector<HTMLButtonElement>('.helplist button')?.click();
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && el.closest('.modes')) { // mit den Pfeilen durch Treffer und Kartenansichten
      const list = [...ui.querySelectorAll<HTMLElement>('.modes input, .modes button')].filter((b) => b.offsetParent), n = list.indexOf(el);
      list[(n + (e.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length]?.focus(); e.preventDefault(); e.stopPropagation(); return;
    }
    if (e.key === 'Enter' && el.matches('[data-look]')) ui.querySelector<HTMLButtonElement>('.maphits button')?.click();
    if (e.key === 'Escape' && el.matches('[data-look]')) { e.stopPropagation(); modeMenu = false; render(); }
    if (e.key === 'Enter' && el.matches('[data-find]') && el.value.trim()) ui.querySelector<HTMLButtonElement>('.picks button')?.click();
  });
  ui.addEventListener('click', (e) => {
    const src = (e.target as HTMLElement).closest<HTMLElement>('[data-a]'), nth = src && !focusBox ? openers(src.dataset.a!).indexOf(src) : -1;
    if (nth >= 0) opener = [src!.dataset.a!, nth];
    const wait = (e.target as HTMLElement).closest<HTMLElement>('button[data-card]');
    if (wait) { // wartende Entscheidung aufschlagen: Die Auswahl macht ihr Platz
      audio.play('click');
      deck.show(wait.dataset.card!, performance.now());
      selected.clear(); view.selectedCountry = -1; warAsk = -1; view.invalidate(); render();
      if (wait.closest('.ways') && !matchMedia('(prefers-reduced-motion: reduce)').matches) ui.querySelector('.right .offer')?.animate([{ filter: 'brightness(1.45)' }, { filter: 'none' }], 700); // lag sie schon offen, zeigt das Aufleuchten, wo sie ist
      return;
    }
    const line = (e.target as HTMLElement).closest('.log p[data-c]') as HTMLElement | null;
    if (line && !(e.target as HTMLElement).closest('button')) { act('pick', Number(line.dataset.c)); return; }
    const mark = (e.target as Element).closest<SVGGElement>('.seachart .mark');
    if (mark) { audio.play('click'); act('goCell', Number(mark.dataset.v)); return; }
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    if (e.isTrusted && deck.fresh(performance.now()) && b.closest('.right') && !b.closest('.side,.pile,.coach')) return; // die Karte hat unter dem Finger gewechselt
    const ask = e.isTrusted ? sureKey(b.dataset, [...selected].join()) : '';
    if (ask && !sureTap(ask, performance.now())) { // erst nachfragen
      const again = () => { sitSeen = null; render(); };
      audio.play('click'); again(); window.setTimeout(again, SURE_MS + 50);
      return;
    }
    if (b.dataset.cmd) { const c = JSON.parse(b.dataset.cmd) as Command | Command[], list = Array.isArray(c) ? c : [c], sit = !!b.closest('.sit'); let ok = 0; for (const x of list) if (runCommand(x)) ok++; if (sit) quit(doneText(s, list, ok, name)); if (b.dataset.look) centerOn(Number(b.dataset.look)); if (b.dataset.sure) ui.querySelector('.side')?.scrollTo(0, 0); return; }
    const a = b.dataset.a!, v = Number(b.dataset.v);
    if (!OWN_SOUND.has(a)) audio.play('click');
    // Knöpfe mit Seite schlagen das Fenster genau dort auf, statt es beim zweiten Druck zu schließen
    const pg = b.dataset.p;
    if (pg !== undefined) { if (isPage(pg)) pageOf[PAGE_WIN[pg]] = pg; else delete pageOf[WINDOWS[v]]; if (a === 'win') win = ''; }
    if (b.dataset.sel) { view.selectedCountry = Number(b.dataset.sel); view.invalidate(); } // das Fenster zeigt gleich das genannte Land
    if (a === 'pick' && innerWidth <= 1000 && b.closest('.win')) win = ''; // auf kleinen Schirmen läge das Land sonst hinter dem Fenster
    if (b.dataset.id !== undefined) void (a === 'sagaEasy' ? actSave('load', b.dataset.id, 1) : actSave(a, b.dataset.id));
    else {
      const was = s, gold = s.countries[s.player]?.treasury ?? 0;
      act(a, a === 'recruit' ? (e.shiftKey ? 5 : 1) : v);
      if (a === 'build') audio.play('build');
      else if (s === was && !OWN_SOUND.has(a) && (s.countries[s.player]?.treasury ?? 0) < gold - 0.5) audio.play('coins');
    }
  });
  document.body.append(fileInput, soundPanel, tip, boxEl);
  mountBulletin(() => t('close'), icon('X'), (n) => t('bl_more', { n }), () => t('nc_look'), icon('MapPin'));
  bulletinHold(() => speed === 0 || bareOn());
  mountCinema({ open: () => view.app.ticker.stop(), close: () => { syncTitle(); render(); }, icon: (n) => icon(n as keyof typeof ICONS) });
  onGfx(() => { view.applyQuality(); renderSound(); });
  soundPanel.addEventListener('input', (e) => {
    const el = e.target as HTMLInputElement;
    if (el.name.startsWith('pause_')) { pauseOn[el.name.slice(6) as PauseKey] = el.checked; savePause(); return; }
    if (el.name === 'hear') { audio.hear(el.value); return; }
    if (el.name === 'slow') { slowOn = el.checked; try { localStorage.setItem('meridian.slow', slowOn ? '1' : '0'); } catch { /* egal */ } render(); return; }
    if (el.name === 'mini') { setMini(el.checked); return; }
    if (el.name === 'near') { logNear = el.checked; try { localStorage.setItem('meridian.near', logNear ? '1' : '0'); } catch { /* egal */ } return; }
    if (el.name === 'night') {
      nightOn = view.night = el.checked;
      try { localStorage.setItem('meridian.night', nightOn ? '1' : '0'); } catch { /* egal */ }
      return;
    }
    if (el.name === 'colorblind') {
      colorblind = el.checked;
      try { localStorage.setItem('meridian.cb', colorblind ? '1' : '0'); } catch { /* egal */ }
      showPalette(); view.invalidate(); render(); return;
    }
    if (el.name === 'buzz') { setBuzz(el.checked); return; }
    const k = el.name as 'master' | 'music' | 'sfx' | 'ambient' | 'muted';
    if (k === 'muted') audio.set({ muted: el.checked });
    else audio.set({ [k]: Number(el.value) / 100 });
  });
  soundPanel.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('button[data-a=sound]')) { soundOpen = false; renderSound(); render(); }
    if ((e.target as HTMLElement).closest('button[data-a=lang]')) { act('lang', 0); return; }
    if ((e.target as HTMLElement).closest('button[data-a=menu]')) { act('menu', 0); return; }
    const fm = (e.target as HTMLElement).closest('button[data-a=films]') as HTMLElement | null;
    if (fm) { filmMode = Number(fm.dataset.v) as 0 | 1 | 2; try { localStorage.setItem('meridian.films', String(filmMode)); } catch { /* egal */ } renderSound(); return; }
    const ar = (e.target as HTMLElement).closest('button[data-a=asks]') as HTMLElement | null;
    if (ar) { askRate = Number(ar.dataset.v) as 0 | 1 | 2; try { localStorage.setItem('meridian.asks', String(askRate)); } catch { /* egal */ } renderSound(); return; }
    const sc = (e.target as HTMLElement).closest('button[data-a=uiScale]') as HTMLElement | null;
    if (sc) {
      uiScale = Number(sc.dataset.v);
      try { localStorage.setItem('meridian.uiScale', String(uiScale)); } catch { /* egal */ }
      applyUiScale(); renderSound(); render();
    }
    const gx = (e.target as HTMLElement).closest('button[data-a=gfx]') as HTMLElement | null;
    if (gx) setGfx(gx.dataset.v as GfxMode);
  });
  audio.onChange(() => { renderDynamic(); syncSound(); });
  ui.addEventListener('change', (e) => { const el = e.target as HTMLSelectElement; if (el.name === 'sagaTag' && el.value) { sagaTag = el.value; render(); } });
  fileInput.addEventListener('change', () => {
    const f = fileInput.files?.[0];
    fileInput.value = '';
    if (f) void importSave(f);
  });
  // Beim Wegschalten oder Schließen sichern, damit höchstens wenig Spielzeit verloren geht.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && started && !gameOver && s.day > lastAutosave) void doAutosave();
  });
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => {
    e.preventDefault();
    const f = e.dataTransfer?.files[0];
    if (f) void importSave(f);
  });
}

// ---------- Speichern und Laden ----------

async function refreshSaves() {
  try { saves = await store.list(); } catch (e) { console.error(e); saves = []; }
  render();
}

function saveError(e: unknown): string {
  console.error(e);
  return e instanceof SaveError ? t('err_' + e.code) : t('err_corrupt');
}

/** Warum das Speichern scheitert: meist ist der Platz voll, den der Browser dem Spiel gibt. */
function writeError(e: unknown): string {
  console.error(e);
  return t((e as { name?: string } | null)?.name === 'QuotaExceededError' ? 'err_full' : 'err_write');
}
let autoFailed = false; // Scheitert das automatische Speichern, erfährt man es einmal, nicht alle 30 Tage

async function afterSave() {
  if (!persistAsked) { persistAsked = true; void requestPersistence(); }
  await refreshSaves();
}

async function doAutosave() {
  if (saving) return;
  saving = true;
  lastAutosave = s.day;
  lastAutosaveAt = performance.now();
  try { await autosave(store, s, undefined, settle); autoFailed = false; await afterSave(); } catch (e) {
    const why = writeError(e);
    if (!autoFailed && !leaving) { autoFailed = true; win = ''; rankOpen = soundOpen = false; savesOpen = true; saveMsg = `${t('autoSaveFailed')} ${why}`; renderSound(); render(); }
  } finally { saving = false; }
}

// Laufendes Spiel automatisch sichern, dann die neue Version laden.
async function applyUpdate() {
  if (updating) return;
  updating = true;
  render();
  if (started && !gameOver) {
    try { await autosave(store, s, undefined, settle, true); } catch (e) {
      updating = false; savesOpen = true; saveMsg = `${t('updateSaveFailed')} ${writeError(e)}`; render(); return;
    }
  }
  await goToUpdate();
}

/** Zurück zum Startbildschirm (pick: gleich in die Länderwahl für ein neues Spiel): erst sichern, dann neu laden. Dort steht die Partie ganz oben unter „Fortsetzen“. */
let leaving = false;
async function goTitle(pick = false): Promise<void> {
  if (leaving) return;
  leaving = true;
  renderSound(); render(); // der Knopf zeigt, dass gespeichert wird
  if (started && !gameOver) {
    if (speed) setSpeed(0);
    for (let i = 0; saving && i < 100; i++) await new Promise((ok) => setTimeout(ok, 50)); // eine laufende Sicherung erst zu Ende bringen
    try { await autosave(store, s, undefined, settle, true); } catch (e) {
      leaving = soundOpen = false; savesOpen = true; saveMsg = `${t('menuSaveFailed')} ${writeError(e)}`; renderSound(); render(); return;
    }
  }
  if (pick) try { sessionStorage.setItem('meridian.pick', '1'); } catch { /* egal */ }
  location.reload();
}
const menuButton = (): string => `<button data-a="menu" ${leaving ? 'disabled' : ''} title="${esc(t('toMenuHint'))}">${icon('House')}${esc(t(leaving ? 'savingNow' : 'toMenu'))}</button>`;

/** Kapitelanfang der Kampagne sichern, gleich nachdem der Tag verarbeitet ist. Klappt es nicht, geht das Spiel ohne diesen Stand weiter. */
function keepChapter(ch: number): void {
  setTimeout(() => { if (s.saga?.ch !== ch || !s.saga.open) return; settle(); void saveChapter(store, s, ch).then(afterSave).catch(console.error); });
}
const chapterRow = (): string => sagaChapters(saves.filter((e) => chapterOf(e.id)).map((e) => ({ id: e.id, ch: chapterOf(e.id), land: tagName(e.player ?? ''), flag: tagFlag(e.player ?? ''), date: fdateIso(e.gameDate) })), esc);
/** Nach dem Ende der Kampagne: zurück zum Anfang des letzten Kapitels statt ganz von vorn. */
function chapterAgain(lost: boolean): string {
  const e = s.saga && lastChapter(saves, s);
  return e ? `<button data-a="load" data-id="${esc(e.id)}"${lost ? ' aria-pressed="true"' : ''}>${icon('BookOpen')}${esc(t('sg_redo', { n: chapterOf(e.id) }))}</button>${lost && (s.settings.aiSkill ?? 1) > 0 ? `<button data-a="sagaEasy" data-id="${esc(e.id)}" title="${esc(t('skillPick'))}: ${esc(t('skill_' + ((s.settings.aiSkill ?? 1) - 1)))}">${icon('ArrowDown')}${esc(t('sg_redoEasy', { n: chapterOf(e.id) }))}</button>` : ''}` : '';
}
async function saveNow() {
  settle();
  const who = s.player >= 0 ? name(s.player) : t('watch');
  saveMsg = t('savingNow'); render();
  try {
    await saveToSlot(store, `slot-${Date.now().toString(36)}`, s, who);
    saveMsg = t('saved');
  } catch (e) { saveMsg = `${t('saveFailed')} ${writeError(e)}`; }
  await afterSave();
}

async function importSave(f: Blob) {
  try { await importFile(store, f); saveMsg = t('imported'); } catch (e) { saveMsg = saveError(e); }
  savesOpen = true;
  await refreshSaves();
}

/** Einen anderen Stand übernehmen (geladen oder mit der Zeitmaschine): alles, was am alten hing, verschwindet. */
function adopt(n: GameState): void {
  s = n; day.drop();
  attachWorld(s, scn);
  openCity = -1; setAim('');
  // Gespeichert, als das Land schon untergegangen war: Dann geht es am Ende weiter (zuschauen, neu anfangen), nicht mit Ratschlägen
  gameOver = s.player >= 0 && !s.exile && !s.countries[s.player].alive; overExile = false; stopFilms();
  clearBulletins();
  speed = 0;
  selected.clear();
  offers = [];
  finaleEnd = '';
  resultOpen = false;
  rankOpen = false;
  log.length = 0; deck.clear(); pauseNote = ''; logWorld = false;
  view.selectedCountry = -1;
  view.invalidate();
  lastAutosave = s.day;
  // Die Meldungen beginnen nicht leer: die letzten Einträge der Chronik stehen wieder im Verlauf
  for (const x of (s.chronicle ?? []).slice(-12)) addNote(log, { ...x });
}
let leaping = false;
/** Sprung mit der Zeitmaschine: früheren Stand laden und dort weiterspielen */
async function leap(to: number): Promise<void> {
  if (leaping) return;
  settle(); leaping = true; if (speed) setSpeed(0); render();
  try {
    const n = await clockLeap(s, to);
    if (n) { const evs = n.events.splice(0); if (s.game) n.game = s.game; adopt(n); win = ''; handleEvents(evs); audio.play('cheer'); }
  } catch { /* der Stand passt nicht mehr: Dann bleibt alles, wie es ist */ } finally { leaping = false; }
  render();
}

let backOpen = false, backFresh = false; // Rückblick nach dem Laden, bis die Partie weitergeht
async function actSave(a: string, id: string, ease = 0) {
  if (a !== 'del') pendingDelete = '';
  try {
    if (a === 'load') {
      const r = chapterOf(id) ? { ...await loadChapter(store, id), older: false } : savesOpen ? { ...await loadFromSlot(store, id), older: false } : await loadNewest(store, id); // aus der Liste genau dieser Stand, bei „Fortsetzen“ notfalls ein älterer
      if (chapterOf(id) && s.saga && (atResult() || gameOver)) r.state.settings.aiSkill = Math.max(0, Math.min(s.settings.aiSkill ?? 1, r.state.settings.aiSkill ?? 1) - ease); // wer es sich leichter gemacht hat, behält das beim nächsten Versuch
      adopt(r.state);
      if (r.older) pauseNote = 'sav_older';
      started = true;
      savesOpen = sagaPickOpen = false;
      saveMsg = r.migrated ? t('migrated') : '';
      backOpen = worthBack(s) && !s.result; backFresh = false; introOpen = false;
      if (s.player >= 0 && s.countries[s.player].alive) focusCountry(s.player);
    } else if (a === 'export') await exportSlot(store, id);
    else if (a === 'del') {
      if (pendingDelete === id) { await store.delete(id); pendingDelete = ''; } else pendingDelete = id;
    }
  } catch (e) { saveMsg = saveError(e); savesOpen = true; } // sonst passiert am Startbildschirm scheinbar nichts
  await refreshSaves();
}

const FINGER_RADIUS = 22, HOLD_MS = 450;
/** Eigene (oder beliebige) Armee unter einer Bildschirmposition, gemessen am gezeichneten Kreis. */
function armyAt(sx: number, sy: number, ownOnly: boolean, finger = false): number {
  // Mit dem Finger mindestens 44 px Trefferfläche (22 px Radius), auch wenn der Kreis kleiner gezeichnet ist
  const minR = finger ? FINGER_RADIUS : 0;
  const p = view.viewport.toWorld(sx, sy);
  const scale = view.viewport.scale.x;
  let hit = -1, best = Infinity;
  for (const a of s.armies) {
    if (ownOnly && a.owner !== s.player) continue;
    const [x, y] = armySpot(s, a, view.viewport.scale.x);
    const r = armyRadius(a.strength, scale);
    const d = Math.hypot(x - p.x, y - p.y);
    // Treffer auf dem Kreis plus ein paar Pixel Toleranz, damit Klicks daneben das Land wählen
    if (d <= Math.max(r + 5 / scale, minR / scale) && d < best) { best = d; hit = a.id; }
  }
  return hit;
}

let addArmies = false; // „Weitere Armee“ gedrückt: Tippen auf eigene Armeen nimmt sie zur Auswahl dazu
function onTap(sx: number, sy: number, shift: boolean, mode: 'select' | 'move' | 'tap') {
  if (bareOn()) return; // hier wird nur geschaut
  if (soundOpen) { soundOpen = false; renderSound(); } // wer auf die Karte tippt, ist mit den Einstellungen fertig
  const cell = view.cellAt(s, sx, sy);
  if (aim && started) {
    if (mode === 'move') setAim(''); else if (cell >= 0) fireAt(cell);
    render();
    return;
  }
  const canMove = selected.size > 0 && started && s.player >= 0 && !gameOver;
  if (mode === 'move') {
    if (canMove && cell >= 0) moveSelected(cell, sx, sy);
    return;
  }
  // Großzügige Fingerfläche nur, solange nichts gewählt ist: sonst würde ein Tipp neben die Armee als Marschziel sie neu wählen
  const more = addArmies && canMove, hit = armyAt(sx, sy, true, mode === 'tap' && (!canMove || more || shift));
  if (hit < 0) addArmies = false;
  if (hit >= 0) {
    // Übereinanderliegende Armeen (gleiche Zelle, gleiches Ziel) werden zusammen gewählt
    const own = s.armies.find((a) => a.id === hit)!;
    // Einführung: Liegt die Flotte im Hafen neben der Armee, zählt ein Tipp auf sie für die Armee. Otto will sie gleich über Land schicken.
    const h = introOpen && COACH_STEPS[coachAt] === 'army' && own.owner === s.player && own.kind === 'fleet' ? coachArmy() ?? own : own;
    const stack = s.armies.filter((a) => a.owner === h.owner && a.cell === h.cell && a.next === h.next).map((a) => a.id);
    if (!shift && !more) selected.clear();
    if (stack.every((id) => selected.has(id))) for (const id of stack) selected.delete(id);
    else { for (const id of stack) selected.add(id); audio.play('select'); }
    render();
    if (selected.size) keepInSight(sy);
    return;
  }
  if (cell < 0) return;
  const o = s.owner[cell];
  // Einführung: Wer knapp daneben klickt, bekommt trotzdem die nächste Armee
  if (introOpen && COACH_STEPS[coachAt] === 'army' && o === s.player) {
    const mine = s.armies.filter((a) => a.owner === o), foot = mine.filter((a) => a.kind !== 'fleet');
    const near = (foot.length ? foot : mine).sort((a, b) => cellDistance(a.cell, cell, s.W) - cellDistance(b.cell, cell, s.W))[0];
    if (near) { for (const a of s.armies) if (a.owner === o && a.cell === near.cell) selected.add(a.id); audio.play('select'); render(); return; }
  }
  const neutral = o !== 0xffff && o !== s.player && !atWar(s, s.player, o) && !hasAccess(s, s.player, o);
  if (mode === 'tap' && canMove && !neutral) { moveSelected(cell, sx, sy); return; }
  if (canMove && introOpen && COACH_STEPS[coachAt] === 'move') { coachLost = true; render(); return; } // fremdes Land angetippt: Otto erklärt es, die Armee bleibt gewählt
  // Klick auf eine eigene Stadt öffnet sie im Städtefenster (nur, wenn sie auf der Karte zu sehen ist)
  if (started && o === s.player && s.cities && view.citiesVisible()) {
    const i = view.cityNear(s, cell);
    if (i >= 0) { openCity = i; win = 'cities'; audio.play('click'); }
  }
  view.selectedCountry = o === 0xffff ? -1 : o;
  foldForLand();
  view.invalidate();
  render();
  if (o !== 0xffff) keepInSight(sy);
  if (mode === 'tap' && canMove && neutral) noWay(cell, sx, sy);
  // Finger haben keinen Mauszeiger: Angetippte Tiere und Rohstoffe stellen sich kurz vor
  if (mode === 'tap' && (view.herdAt(cell) || (view.viewport.scale.x > 2 && depositAt(cell)))) { hover(sx, sy, sx, Math.max(sy - 90, (ui.querySelector('.top')?.getBoundingClientRect().bottom ?? 0) - 8)); clearTimeout(tipOff); tipOff = window.setTimeout(() => { tip.hidden = true; }, 4000); }
}

/** Handy: Das Fenster unten würde das eben Angetippte verdecken, dann rückt die Karte es darüber. */
function keepInSight(sy: number) {
  const box = matchMedia('(max-width:640px)').matches && document.querySelector('.right .side')?.parentElement?.getBoundingClientRect();
  if (!box || !box.height || sy < box.top - 30) return; // in der Einführung ist das Fenster ausgeblendet und verdeckt nichts
  const vp = view.viewport, top = document.querySelector('.top')?.getBoundingClientRect().bottom ?? 0, to = top + (box.top - top) * 0.55;
  vp.animate({ position: { x: vp.center.x, y: vp.center.y + (sy - to) / vp.scale.x }, time: 350, ease: 'easeInOutSine', removeOnInterrupt: true });
}

function moveSelected(cell: number, sx: number, sy: number) {
  sitSeen = null;
  applyCommand(s, s.player, { t: 'move', ids: [...selected], cell });
  coachLost = s.events.some((e) => e.type === 'noPath' && !e.long);
  if (!coachLost) { coachDid.add('move'); audio.play(marchCue(s.armies.filter((a) => selected.has(a.id)).map((a) => a.kind))); view.markTarget(cell); }
  handleEvents(s.events.splice(0));
  render();
  if (coachLost && !introOpen) noWay(cell, sx, sy);
}

function boxSelect(x0: number, y0: number, x1: number, y1: number) {
  const [l, r, t2, b] = [Math.min(x0, x1), Math.max(x0, x1), Math.min(y0, y1), Math.max(y0, y1)];
  const before = selected.size;
  for (const a of s.armies) {
    if (a.owner !== s.player) continue;
    const [wx, wy] = armySpot(s, a, view.viewport.scale.x);
    const q = view.viewport.toScreen(wx, wy);
    if (q.x >= l && q.x <= r && q.y >= t2 && q.y <= b) selected.add(a.id);
  }
  if (selected.size > before) audio.play('select');
  render();
}

/** Abstand zweier Zellen in Feldern, auch über den Kartenrand hinweg. */
const gap = (cell: number, from: number) => { const x = Math.abs((cell % s.W) - (from % s.W)); return Math.hypot(Math.min(x, s.W - x), Math.floor(cell / s.W) - Math.floor(from / s.W)); };
/** Die Armee, auf die der Berater zeigt: die in der Hauptstadt, sonst irgendeine an Land. */
const coachArmy = () => { const p = s.player, mine = s.armies.filter((a) => a.owner === p); return mine.find((x) => x.cell === s.countries[p].capital && x.kind !== 'fleet') ?? mine.find((x) => x.kind !== 'fleet') ?? mine[0]; };
/** Wohin der Spieler in der Einführung tippen soll: auf seine Armee, dann auf eine Stadt als Ziel, später auf ein Nachbarland. */
function coachSpots(): { cell: number; army?: number }[] {
  if (!introOpen || s.player < 0) return [];
  if (COACH_STEPS[coachAt] === 'army') { const a = coachArmy(); return a && !selected.size ? [{ cell: a.cell, army: a.id }] : []; }
  if (COACH_STEPS[coachAt] === 'move') {
    const from = s.armies.find((a) => selected.has(a.id) && a.kind !== 'fleet')?.cell;
    if (from === undefined) return [];
    const far = (cell: number) => gap(cell, from);
    const goal = citiesOf(s, s.player).map((i) => s.cities![i].cell).filter((c) => far(c) >= 4).sort((x, y) => far(x) - far(y))[0];
    return goal === undefined ? [] : [{ cell: goal }];
  }
  if (COACH_STEPS[coachAt] !== 'land') return [];
  // Unter den sechs größten Nachbarn die zwei nächsten: groß genug zum Antippen, und ihre Ringe liegen nicht hinter der Tafel des Beraters.
  const home = s.countries[s.player].capital, cap = (n: number) => s.countries[n].capital;
  return s.stats[s.player].neighbors.filter((n) => s.countries[n].alive).sort((a, b) => s.stats[b].cells - s.stats[a].cells).slice(0, 6).sort((a, b) => gap(cap(a), home) - gap(cap(b), home)).slice(0, 2).map((n) => ({ cell: cap(n) }));
}
/** Handy, Einführung: Am oberen Kartenrand lässt sich nichts nach unten rücken, der Norden bliebe hinter dem Berater. So nah heran liegt die Zelle darunter frei. */
const coachZoom = (cell: number) => (introOpen && view.viewport.screenHeight > view.viewport.screenWidth ? Math.min(3, (0.46 * view.viewport.screenHeight) / ((Math.floor(cell / s.W) + 0.5) * CELL)) : 0);

/** Am Handy den Blick auf die Weltkarte freimachen: Fenster zu, offene Karten auf „Wartet auf deine Antwort“. */
function clearView() {
  if (innerWidth <= 1000) win = ''; // auf kleinen Schirmen verdeckt das Fenster die Karte
  if (matchMedia('(max-width:640px)').matches) deck.postponeAll(openCards().map((c) => c.id));
}
/** Am Computer liegt die freie Karte zwischen Menüleiste oder Fenster links und den Tafeln rechts: So weit rückt die Mitte. */
function freeShift(): number {
  const edge = (q: string) => ui.querySelector(q)?.getBoundingClientRect(), left = ((win && edge('.win')) || edge('.dock'))?.right ?? 0, right = edge('.right')?.left ?? innerWidth;
  return right - left > 240 ? (innerWidth - right - left) / 2 : 0;
}
/** „Auf der Karte zeigen“: heranholen, Platz schaffen und den Ort einige Sekunden lang einkreisen. */
function showCell(cell: number, zoom = 1.4) {
  if (innerWidth < 1800) win = ''; // daneben bliebe kaum Karte frei
  clearView(); centerOn(cell, zoom); view.pointAt(cell);
}
/** zoom: mindestens so nah heran */
function centerOn(cell: number, zoom = 0) {
  const vp = view.viewport, near = Math.max(zoom, coachZoom(cell));
  // Der Ort steht in der Mitte der freien Fläche: hochkant liegen die Tafeln unten, in der Einführung oben der Berater, quer am Handy rechts.
  const z = Math.max(near, vp.scale.x), up = matchMedia('(max-width:640px)').matches;
  const down = up ? (vp.screenHeight * (introOpen ? -0.06 : 0.14)) / z : 0, side = up ? 0 : innerWidth <= 1000 ? (innerHeight <= 500 ? (vp.screenWidth * 0.14) / z : 0) : freeShift() / z;
  vp.animate({ position: { x: (cell % s.W + 0.5) * CELL + side, y: (Math.floor(cell / s.W) + 0.5) * CELL + down }, ...(near > vp.scale.x ? { scale: near } : {}), time: 450, ease: 'easeInOutSine', removeOnInterrupt: true });
}

/** Der Name steht auf der größten Landfläche. Bei Dänemark ist das Grönland, weit weg von Kopenhagen: Dann zählt die Hauptstadt. */
function farName(c: number): boolean {
  const st = s.stats[c], cap = s.countries[c].capital;
  if (s.owner[cap] !== c) return false;
  const far = cellDistance(Math.floor(st.labelY) * s.W + Math.floor(st.labelX), cap, s.W);
  return far > 60 && far > st.labelW * 0.6;
}
/** Zum Spielstart auf das eigene Land zoomen, damit es nicht winzig in der Weltkarte liegt. */
function focusCountry(c: number) {
  const st = s.stats[c], split = farName(c);
  const w = Math.max(14, split ? 24 : st.labelW) * CELL;
  const vp = view.viewport;
  // Hochkant (Handy): Karte höher als der Bildschirm zoomen, sonst klemmt sie mittig und lässt sich nicht nach oben/unten schieben
  const tall = vp.screenHeight > vp.screenWidth ? (1.4 * vp.screenHeight) / vp.worldHeight : 0;
  const near = st.cells <= 12 ? 1.7 : st.cells <= 60 ? 1.35 : 1; // Zwerge wie Luxemburg liegen sonst ganz unter der eigenen Armee und dem Namen
  const cap = s.countries[c].capital;
  const fit = (vp.screenWidth * (tall ? 0.5 : 0.3)) / w, scale = Math.max(coachZoom(cap), Math.min(st.cells <= 12 ? 2.42 : 2.05, Math.max(vp.scale.x, fit > 1.35 ? Math.max(1.75, fit) : fit, tall, 0.75 * near))); // passt das Land ins Bild, so nah, dass Städte und Wahrzeichen stehen; mindestens so nah, dass Armeen und Städte eines Riesenlands zu erkennen sind
  const phone = innerWidth <= 640, dy = tall && phone ? (vp.screenHeight * (introOpen ? -0.06 : 0.18)) / scale : 0; // Handy: unten liegt der Steckbrief, in der Einführung oben der Berater
  // Rechner: Bei großen Ländern rückt die Mitte ein Stück zum Land hin, die Hauptstadt bleibt dabei gut im Bild
  let off = split ? 0 : st.labelX - (cap % s.W + 0.5);
  if (off > s.W / 2) off -= s.W; else if (off < -s.W / 2) off += s.W;
  const reach = (vp.screenWidth * 0.16) / scale / CELL, dx = tall ? 0 : Math.max(-reach, Math.min(reach, off * 0.5));
  const side = phone ? 0 : (innerHeight <= 500 ? vp.screenWidth * 0.15 : 120 * uiz) / scale; // rechts liegt die breite Seitenleiste, links nur die schmale Leiste: Mitte des freien Teils
  view.viewport.animate({ position: { x: (cap % s.W + 0.5 + dx) * CELL + side, y: (Math.floor(cap / s.W) + 0.5) * CELL + dy }, scale, time: 700, ease: 'easeInOutSine', removeOnInterrupt: true });
}

/** Nach der eigenen Kriegserklärung zur Front fahren: Bei Riesen wie Russland zeigt die Karte sonst die halbe Welt. Liegt sie schon nah und im Bild, bleibt der Blick, wo er ist. */
function focusFront(foe: number) {
  const cap = s.countries[s.player].capital, W = s.W, line = frontLine(foe), vp = view.viewport;
  if (!line) return;
  const at = nearest(line, cap), near = line.filter((i) => line.length === 2 || gap(i, at) <= FRONT_REACH), x0 = at % W;
  let x = 0, y = 0, wide = 0;
  for (const i of near) { const d = ((i % W) - x0 + W * 1.5) % W - W / 2; x += d; y += Math.floor(i / W); wide = Math.max(wide, Math.abs(d)); }
  const cx = x0 + x / near.length + 0.5, cy = y / near.length + 0.5, sw = vp.screenWidth, sh = vp.screenHeight, phone = sh > sw && sw <= 640;
  const q = vp.toScreen(cx * CELL, cy * CELL), seen = q.x > sw * (phone ? 0.2 : 0.3) && q.x < sw * (phone ? 0.8 : 0.7) && q.y > sh * 0.28 && q.y < sh * (phone ? 0.5 : 0.7); // unten links liegen die Meldungen, oben die Eilmeldung
  const scale = Math.max(vp.scale.x, phone ? (1.4 * sh) / vp.worldHeight : 0, Math.min(1.75, Math.max(0.9, (sw * 0.25) / ((wide * 2 + 8) * CELL))));
  if (seen && scale === vp.scale.x) return;
  const side = phone ? 0 : 120 * uiz; // rechts steht das Länderfeld, am Handy unten
  vp.animate({ position: { x: cx * CELL + side / scale, y: cy * CELL + (phone ? sh * 0.16 : -sh * 0.06) / scale }, scale, time: 900, ease: 'easeInOutSine', removeOnInterrupt: true });
}
const FRONT_REACH = 22;
const nearest = (l: readonly number[], to: number): number => l.reduce((b, i) => (gap(i, to) < gap(b, to) ? i : b));
/** Eigene Felder an der Grenze; liegt ein Meer dazwischen, die beiden nächsten Küsten. Ist es ein ganzer Ozean, gibt es keine Front zu zeigen. */
function frontLine(foe: number): number[] | null {
  const line = borderCells(s, foe);
  if (line.length) return line;
  const of = (c: number) => [...s.landCells].filter((i) => s.owner[i] === c), theirs = of(foe), ours = of(s.player);
  if (!theirs.length || !ours.length) return null;
  const there = nearest(theirs, s.countries[s.player].capital), here = nearest(ours, there);
  return gap(here, there) > FRONT_REACH * 2 ? null : [here, there];
}

/** Länderwahl: auf das Land fliegen und es neben (Handy: über) den Steckbrief rücken. */
function showPick(c: number) {
  if (farName(c)) { focusCountry(c); return; }
  const st = s.stats[c], vp = view.viewport, sw = vp.screenWidth, sh = vp.screenHeight;
  const phone = sh > sw, dwarf = st.cells <= 60, w = Math.max(dwarf ? 12 : 24, st.labelW) * CELL; // Zwerge wie Luxemburg sieht man erst aus der Nähe
  const world = Math.max(sw / vp.worldWidth, phone ? sh / vp.worldHeight : 0);
  const low = phone && sw <= 640 ? 0.24 : 0; // am Handy liegt unten der Steckbrief: Das Land soll darüber in der Mitte stehen
  // Hohe, schmale Länder wie Norwegen oder Italien: Auch oben und unten soll nichts abgeschnitten sein
  const rows = st.samples.filter((i) => Math.abs((((i % s.W) - st.labelX + s.W * 1.5) % s.W) - s.W / 2) <= st.labelW * 2 + 6).map((i) => Math.floor(i / s.W)).sort((a, b) => a - b), at = (q: number) => rows[Math.floor((rows.length - 1) * q)] ?? st.labelY;
  const h = (at(0.95) - at(0.05) + 4) * CELL, room = (sh * (phone && sw <= 640 ? 0.27 : 0.62)) / h, tall = !dwarf && h > w * 1.2, y = tall ? (at(0.95) + at(0.05) + 1) / 2 : st.labelY;
  const cap = dwarf ? 1.7 : tall ? Math.min(0.9, Math.max(world * 1.25, room)) : 0.9;
  let fit = Math.min(cap, Math.max(world * 1.25, (sw * (phone ? 0.4 : 0.2)) / w));
  // Länder im Süden: Weit weg schlägt die Karte am unteren Rand an, und das Land bleibt halb verdeckt. Näher heran geht es, solange es ins Bild passt
  if (low) fit = Math.max(fit, Math.min(dwarf ? 1.7 : 0.9, (sh * (0.5 + low)) / Math.max(1, vp.worldHeight - y * CELL), (sw * 0.95) / w));
  // Im Spiel nicht unnötig herauszoomen: Passt das Land beim jetzigen Abstand ins Bild, bleibt er
  const scale = started && vp.scale.x > fit && w * vp.scale.x <= sw * 0.6 && (!tall || vp.scale.x <= room) ? vp.scale.x : fit;
  // Beim Start liegt der Steckbrief links, im Spiel rechts, nur am Handy unten
  const [dx, dy] = phone && sw <= 640 ? [0, sh * low] : [started ? -Math.min(160, sw * 0.14) : Math.min(200, sw * 0.24), 0];
  vp.animate({ position: { x: st.labelX * CELL - dx / scale, y: y * CELL + dy / scale }, scale, time: 800, ease: 'easeInOutSine', removeOnInterrupt: true });
}

let idleIdx = 0;
/** Nächste untätige eigene Armee auswählen und hinspringen (Taste N). */
/** Gruppe auswählen; ist sie schon gewählt, springt die Karte zu ihrer stärksten Armee. */
function pickSquad(i: number): void {
  const ids = squadIds(s, i);
  if (!ids.length) return;
  audio.play('select');
  if (squadOn(s, selected) === i) { centerOn(s.armies.filter((a) => ids.includes(a.id)).reduce((b, a) => (a.strength > b.strength ? a : b)).cell); clearView(); return; }
  selected.clear(); for (const id of ids) selected.add(id);
  view.selectedCountry = -1; view.invalidate();
}
const squads = (): string => squadBar(s, selected, { adding: addArmies && selected.size > 0, esc, icon: (n) => icon(n as keyof typeof ICONS), fmt, touch: touchUI() });
function nextIdleArmy() {
  const idle = s.armies.filter((a) => a.owner === s.player && a.next < 0 && !a.battle && !a.retreating);
  const list = idle.length ? idle : s.armies.filter((a) => a.owner === s.player);
  if (!list.length) return;
  const a = list[idleIdx++ % list.length];
  selected.clear();
  selected.add(a.id);
  audio.play('select');
  centerOn(a.cell);
  render();
}

/** Der Marschbefehl geht nicht: Der Grund steht dort, wo geklickt wurde, und bleibt kurz stehen. */
function noWay(cell: number, sx: number, sy: number) {
  const o = s.owner[cell], shut = o !== 0xffff && o !== s.player && !atWar(s, s.player, o) && !hasAccess(s, s.player, o), far = !shut && o !== 0xffff && o !== s.player ? shutOff(s, o) : null;
  if (allFleet(s.armies.filter((a) => selected.has(a.id)))) tip.innerHTML = `<div><b>${esc(t('mvx_sea'))}</b></div><div>${esc(t('mvx_sea_s'))}</div>`;
  else tip.innerHTML = `<div><b>${esc(t(shut ? 'mvx_shut' : 'mvx_way'))}</b></div><div>${esc(shut ? t(hasTruce(s, s.player, o) ? 'mvx_truce' : 'mvx_shut_s', { c: name(o) }) : far ? shutText(far) : t('mvx_way_s'))}</div>`;
  hoverKey = '';
  noWayAt = [sx, sy];
  placeTip(sx, matchMedia('(pointer:coarse)').matches ? Math.max(sy - 110, 60) : sy);
  clearTimeout(tipOff);
  tipOff = window.setTimeout(() => { noWayAt = null; tip.hidden = true; }, 4500);
}
const shutText = (by: number[]): string => `${t('kc_shut')} ${t(by.length ? 'kc_shut_s' : 'kc_shut_0', { list: by.slice(0, 4).map(name).join(', ') })}`;
let noWayAt: [number, number] | null = null;
function placeTip(cx: number, cy: number) {
  tip.hidden = false;
  const w = tip.offsetWidth, h = tip.offsetHeight;
  tip.style.left = Math.min(cx + 14, innerWidth - w - 6) + 'px';
  tip.style.top = Math.min(cy + 16, innerHeight - h - 6) + 'px';
}

/** Rohstoff an dieser Stelle. Aus der Nähe ist die Anlage größer als ihre Zelle, dann zählt auch der Rand. */
function depositAt(cell: number) {
  const near = view.viewport.scale.x > 2 ? 1 : 0;
  return s.deposits?.find((d) => Math.abs((d[1] % s.W) - (cell % s.W)) <= near && Math.abs(Math.floor(d[1] / s.W) - Math.floor(cell / s.W)) <= near);
}
let tipOff = 0;
// Kurzinfo unter dem Mauszeiger: Land und Verhältnis zu dir, bei Armeen Stärke und Moral.
let hoverKey = '';
function hover(sx: number, sy: number, cx: number, cy: number) {
  if (bareOn()) { tip.hidden = true; hoverDue = null; return; }
  hoverDue = day.busy ? [sx, sy, cx, cy] : null;
  if (hoverDue) return;
  if (noWayAt) { if (Math.hypot(sx - noWayAt[0], sy - noWayAt[1]) < 70) return; noWayAt = null; clearTimeout(tipOff); }
  const cell = view.cellAt(s, sx, sy);
  const army = armyAt(sx, sy, false);
  const o = cell >= 0 ? s.owner[cell] : 0xffff;
  if (o === 0xffff && army < 0) { tip.hidden = true; hoverKey = ''; return; }
  const near = s.cities && view.citiesVisible() ? view.cityNear(s, cell) : -1;
  const herd = army < 0 && near < 0 ? view.herdAt(cell) : null, dep = army < 0 ? depositAt(cell) : undefined;
  const key = `${army}|${o}|${near}|${herd}|${dep?.[1]}|${s.relief ? s.relief[cell] : 0}|${view.mode}|${s.day}|${selected.size}|${s.wars.length}|${lang()}`;
  if (key !== hoverKey) {
    hoverKey = key;
    const lines: string[] = [];
    const p = s.player;
    if (army >= 0) {
      const a = s.armies.find((x) => x.id === army)!;
      // Armeen auf derselben Zelle zusammen anzeigen (sie liegen als ein Kreis übereinander)
      const stack = s.armies.filter((x) => x.cell === a.cell && x.owner === a.owner && x.next === a.next);
      const men = stack.reduce((v, x) => v + x.strength, 0);
      const morale = stack.reduce((v, x) => v + x.morale * x.strength, 0) / Math.max(1, men);
      lines.push(`<b>${esc(stack.length > 1 ? t(allFleet(stack) ? 'tipFleets' : 'tipArmies', { n: stack.length, name: name(a.owner) }) : t(allFleet(stack) ? 'tipFleet' : 'tipArmy', { name: name(a.owner) }))}</b>`, esc(t(allFleet(stack) ? 'tipFleetInfo' : 'tipArmyInfo', { men: fmt(men), morale: Math.round(morale * 100) })));
      if (a.retreating) lines.push(esc(t('tipRetreat')));
      else if (a.battle) { const w = a.owner === s.player ? fightWhy.get(a.id)?.word : undefined; lines.push(`<span class="${w === 'good' ? 'good' : 'bad'}">${esc(t('tipBattle'))}${w ? `. ${esc(t('fgt_' + w))}` : ''}</span>`); }
      else if (a.siege) {
        lines.push(esc(siegeText(a)));
      } else if (a.owner === p && men < ARMY_SIZE * stack.length && isCore(s, a.cell, p)) lines.push(esc(t('tipReinforce')));
      if (s.cities) {
        const kinds = UNIT_KINDS.map((u) => [u, stack.filter((x) => (x.kind ?? 'inf') === u).length] as const).filter((x) => x[1]);
        const xp = stack.reduce((v, x) => v + (x.xp ?? 0), 0) / stack.length;
        lines.push(esc(kinds.map(([u, n]) => (n > 1 ? `${n} × ` : '') + t('u_' + u)).join(', ') + (xp >= 0.05 ? `, ${t('xp')} ${Math.round(xp * 100)}${percent()}` : '')));
        for (const x of stack) if (x.lore) lines.push(`<b>${esc(loreName(s, x.lore))}</b>`);
        for (const x of stack) if (x.gen) lines.push(`★ ${esc(x.gen.name)}, ${esc([x.gen.trait, ...(x.gen.extra ?? [])].map((g) => t('gt_' + g)).join(', '))} (${esc(t('genLevel', { n: generalLevel(x.gen.xp) }))})`);
      }
      if (stack.length === 1) lines.push(...armyState(winCtx(), a));
      if (a.auto) lines.push(esc(t('tipAuto')));
    }
    if (o !== 0xffff && (army < 0 || s.armies.find((x) => x.id === army)!.owner !== o)) {
      const st = p < 0 || !started ? '' : o === p ? t('you') : atWar(s, p, o) ? t('atWar') : allied(s, p, o) ? t('st_ally')
        : s.countries[o].overlord === p ? t('st_vassal') : s.countries[p].overlord === o ? t('st_overlord') : hasTruce(s, p, o) ? t('truce') : '';
      const cls = o !== p && p >= 0 && atWar(s, p, o) ? 'bad' : st ? 'good' : '';
      lines.push(`<span class="tipc">${flagHtml(s.countries[o])}<b>${esc(name(o))}</b></span>${st ? ` <span class="${cls}">${esc(st)}</span>` : ''}`);
      if (!isCore(s, cell, o) && s.core[cell] !== 0xffff) lines.push(esc(t('tipOccupied', { c: name(s.core[cell]) })));
    }
    if (army < 0 && near >= 0) {
      const x = s.cities![near];
      const b = BUILDINGS.filter((k) => x.b[k]).map((k) => `${t('b_' + k)} ${x.b[k]}`).join(', ');
      lines.push(`<b>${esc(cityName(s, near, lang()))}</b>, ${esc(t('cityPop', { pop: fmt(x.pop * 1000) }))}`);
      if (b) lines.push(esc(b));
    }
    if (army < 0) { const sz = straitTip(winCtx(), cell); if (sz) lines.push(sz); }
    if (army < 0 && s.relief && o !== 0xffff) {
      if (s.relief[cell] || view.mode === 'terrain') lines.push(`<span class="hint">${esc(t('relief_' + s.relief[cell]))}</span>`);
      if (dep) lines.push(esc(t('tipDeposit', { r: t('res_' + dep[0]) })));
    }
    // Mit gewählten Armeen: Was macht ein Rechtsklick hier?
    if (selected.size && started && p >= 0 && o !== 0xffff && !touchUI()) {
      const foe = atWar(s, p, o), shut = o !== p && !foe && !hasAccess(s, p, o);
      lines.push(`<span class="${foe ? 'bad' : shut ? 'dim' : 'good'}">${esc(t(allFleet(s.armies.filter((a) => selected.has(a.id))) ? 'mvx_sea' : foe ? 'mvx_hit' : shut ? 'mvx_no' : 'mvx_go'))}</span>`);
    }
    if (herd) lines.push(`<b>${esc(t('zoo_' + herd))}</b>`, `<span class="hint">${esc(t(`zoo_${herd}_s`))}</span>`);
    if (army < 0 && o !== 0xffff && view.mode === 'stability') lines.push(`${esc(t('stab'))}: ${Math.round(s.countries[o].stab ?? 60)}`);
    if (army < 0 && o !== 0xffff && view.mode === 'tech') lines.push(`${esc(t('techCount'))}: ${s.countries[o].techs?.length ?? 0}`);
    if (army < 0 && o !== 0xffff && view.mode === 'might' && p >= 0 && o !== p) { const g = mightOf(s, o); if (g >= 0) lines.push(esc(t('mgt_tip', { v: fmt(mightRatio(s, o)) }))); }
    tip.innerHTML = lines.map((l) => `<div>${l}</div>`).join('');
  }
  placeTip(cx, cy);
}

/** Name der Stadt oder des Landes, dessen Sitz diese Zelle ist. */
const placeName = (cell: number): string => { const c = cityAt(s, cell); return c >= 0 ? cityName(s, c, lang()) : name(s.owner[cell]); };
/** Welche Stadt oder Hauptstadt eine Armee gerade belagert und wie lange es noch dauert. */
function siegeText(a: GameState['armies'][number]): string {
  const x = siegeInfo(s, a);
  return x ? t('sge_on', { c: placeName(x.cell), n: x.left }) : t('as_siege');
}
/** Belagerung im Armeepanel: Fortschritt, oder was sie noch verhindert. */
function siegeLine(list: GameState['armies']): string {
  if (list[0].owner !== s.player) return '';
  const seen = new Map<number, SiegeInfo>();
  for (const a of list.slice(0, 40)) {
    const x = siegeInfo(s, a), y = x && seen.get(x.cell);
    if (x && x.block !== 'march' && (!y || (y.block && !x.block) || (y.block === x.block && x.left < y.left))) seen.set(x.cell, x);
  }
  return [...seen.values()].slice(0, 2).map((x) => {
    const c = placeName(x.cell);
    if (x.block) return `<div class="course bad"><b>${esc(t('sge_wait', { c }))}</b><small>${esc(t('sge_guard'))}</small></div>`;
    return `<div class="course good"><b>${esc(t('sge_on', { c, n: x.left }))}</b><small>${esc(t('sge_stay', { date: fdate(s.day + x.left) }))}</small><span class="bar ok"><i style="width:${Math.round(Math.max(0, 1 - x.left / x.total) * 100)}%"></i></span></div>`;
  }).join('');
}

/** Zeigt das Ziel eines Vorrückbefehls auf der Karte an (Hauptstadt des Feindes). */
function centerHint(c: number) { const k = s.countries[c]; if (k?.alive) view.markTarget(k.capital); }

/** Alle Tafeln ausblenden, siehe ui/bare.ts. */
function showBare(): void {
  if (!started || gameOver || introOpen) return;
  modeMenu = false; win = ''; soundOpen = false; renderSound(); tip.hidden = true; selected.clear(); view.selectedCountry = -1; setAim('');
  setBare(true, ui, `<button>${icon('ArrowLeft')}${esc(t('bareBack'))}</button>`);
}
function setSpeed(v: number) { speed = v; if (v) { lastSpeed = v; pauseNote = ''; heldDay = -1; } render(); }

function act(a: string, v: number) {
  const p = s.player;
  sitSeen = null;
  if (helpOpen && ['win', 'saves', 'rank', 'title', 'budget', 'speed', 'pick', 'chal', 'saga', 'news'].includes(a)) closeHelp();
  hoverKey = ''; // Tooltip nach einer Aktion beim nächsten Mausschritt neu aufbauen
  switch (a) {
    case 'speed': if (gameOver) return; if (v && atResult()) { resultOpen = false; finaleEnd = ''; } if (v && inMenus()) { soundOpen = savesOpen = false; renderSound(); } if (v) deck.release(); setSpeed(v); return; // selbst gewähltes Tempo beendet die Zeitlupe
    case 'resume': if (!gameOver) setSpeed(lastSpeed); return;
    case 'spectate': gameOver = false; if (!log.some((x) => x.world)) logOpen = false; /* sonst läge ein leeres Meldungsfenster auf der Karte */ win = ''; setAim(''); watchOnly(s); watchTip(); tickOff(log); selected.clear(); offers = []; resultOpen = false; view.selectedCountry = -1; view.invalidate(); setSpeed(1); return;
    case 'restart': location.reload(); return;
    case 'title': titleOpen = true; view.selectedCountry = -1; view.invalidate(); break;
    case 'titleNew': titleOpen = savesOpen = false; render(); view.showWorld(); break; // erst zeichnen: Die Karte richtet sich nach dem Fenster
    case 'news': newsOpen = true; savesOpen = chalOpen = false; break;
    case 'chal': chalOpen = true; savesOpen = newsOpen = false; if (v === 1) requestAnimationFrame(() => ui.querySelector('.chlist')?.children[1]?.scrollIntoView({ block: 'start' })); break; // „Herausforderungen“ beginnt unter der Partie des Tages
    case 'chalOff': chalOpen = false; break;
    case 'arcade': arcadeOpen = true; savesOpen = newsOpen = chalOpen = false; break;
    case 'arcadeOff': arcadeOpen = false; break;
    case 'saga': sagaPickOpen = true; savesOpen = newsOpen = chalOpen = false; break;
    case 'sagaOff': sagaPickOpen = false; break;
    case 'sagaAlbum': sagaAlbum = sagaAlbum === v ? 0 : v; sagaPage = 0; break;
    case 'sagaPage': sagaPage = sagaPage === v ? 0 : v; break;
    case 'sagaLand': sagaTag = SAGA_TAGS[v] ?? sagaTag; break;
    case 'sagaGo': beginSaga(sagaTag); break;
    case 'challenge': beginChallenge(CHALLENGES[v]?.id); break;
    case 'daily': beginChallenge(dayId(new Date(), v)); break;
    case 'chalRetry': try { sessionStorage.setItem('meridian.challenge', (s.settings.victory.type === 'campaign' ? 'saga:' : '') + (s.settings.victory.id ?? '')); } catch { /* egal */ } location.reload(); break;
    case 'random': {
      const ids = s.countries.filter((c) => c.alive && difficulty(c.id) !== 'hard').map((c) => c.id);
      act('pick', ids[Math.floor(Math.random() * ids.length)]);
      return;
    }
    case 'update': void applyUpdate(); return;
    case 'sound': soundOpen = !soundOpen; if (soundOpen) { win = ''; savesOpen = rankOpen = false; } renderSound(); break;
    case 'saves': savesOpen = !savesOpen; if (savesOpen) { win = ''; rankOpen = soundOpen = false; renderSound(); } saveMsg = ''; pendingDelete = ''; pendingNew = false; pendingResign = false; break;
    case 'newGame':
      // Zweiter Klick bestätigt; vorher wird automatisch gespeichert, damit nichts verloren geht
      if (!pendingNew && !(resultOpen && !savesOpen)) { pendingNew = true; break; } // nach dem Ende einer Partie braucht es keine Rückfrage
      void goTitle(true);
      return;
    case 'menu': void goTitle(); return;
    case 'leap': void leap(v); return;
    case 'hsep': housePlan(s.house?.plans[v] ?? ''); break;
    case 'hseg': houseGrab(v); break;
    case 'ldk': leadTap(s.clash?.lead?.mine, 'hand', v); break;
    case 'ldl': leadTap(s.clash?.lead?.mine, 'lane', v); break;
    case 'ldr': leadTap(s.clash?.lead?.mine, 'back', v); break;
    case 'tink': tinkerPick(v, tinkerHas(s)); break;
    case 'sideMin': if (view.selectedCountry >= 0) { view.selectedCountry = -1; view.invalidate(); } else { const k = selected.size ? 'army' : 'sit'; sideMin[k] = !sideMin[k]; } break;
    case 'resign':
      if (!pendingResign) { pendingResign = true; break; }
      pendingResign = false; savesOpen = false;
      if (resign(s)) handleEvents(s.events.splice(0));
      break;
    case 'save': void saveNow(); return;
    case 'import': fileInput.click(); return;
    case 'lang': setLang(lang() === 'de' ? 'en' : 'de'); document.documentElement.lang = lang(); titles.clear(); view.invalidate(); renderSound(); break;
    case 'warPlan': if (warAsk >= 0) { view.selectedCountry = warAsk; warAsk = -1; } win = 'military'; savesOpen = false; rankOpen = false; break;
    case 'upset': win = 'spy'; savesOpen = false; rankOpen = false; break;
    case 'tradeWar': win = 'trade'; savesOpen = false; rankOpen = false; break;
    case 'jump': { const b = ui.querySelector('.winbody'), h = b?.querySelectorAll('h3')[v]; if (b && h) b.scrollTop += h.getBoundingClientRect().top - b.getBoundingClientRect().top - 10; markJump(); return; }
    case 'page': { render(); const b = ui.querySelector('.winbody'); if (b) b.scrollTop = 0; return; }
    case 'goalGo': win = 'missions'; pageOf.missions = s.settings.victory.type === 'campaign' ? 'saga' : 'aims'; savesOpen = false; rankOpen = false; render(); ui.querySelector('.goalcard')?.scrollIntoView({ block: 'center' }); return;
    case 'budget': win = 'state'; pageOf.state = 'purse'; savesOpen = false; rankOpen = false; render(); ui.querySelector('.ledger')?.previousElementSibling?.scrollIntoView(); markJump(); return;
    case 'win': win = v >= 0 && win !== WINDOWS[v] ? WINDOWS[v] : ''; if (win) { savesOpen = false; rankOpen = false; } break;
    case 'goCell': showCell(v); break;
    case 'breakOut': {
      let went = 0;
      for (const a of s.armies) if (selected.has(a.id) && a.owner === p && a.cut && !a.retreating) {
        if (safeCell(s, a, (cell) => applyCommand(s, p, { t: 'move', ids: [a.id], cell })) >= 0) went++;
      }
      s.events = s.events.filter((e) => e.type !== 'noPath'); // die Suche selbst meldet nichts
      audio.play(went ? 'move' : 'deny');
      if (!went) { note({ day: s.day, key: 'brk_none', ids: {}, cls: 'bad' }); logOpen = true; logWorld = false; }
      break;
    }
    case 'goCity': showCell(s.cities![v].cell); break;
    case 'moreSit': moreSit = !moreSit; break;
    case 'look': win = ''; showCell(v); break;
    case 'nameCity': askCityName(s, v, esc, (name) => { if (applyCommand(s, s.player, { t: 'cityName', city: v, name })) { view.invalidate(); render(); } }); return;
    case 'openCity': openCity = openCity === v ? -1 : v; if (openCity >= 0) centerOn(s.cities![v].cell); break;
    case 'toCity': win = 'cities'; pageOf.cities = 'towns'; openCity = v; savesOpen = false; rankOpen = false; centerOn(s.cities![v].cell); break;
    case 'allCities': allCities = !allCities; break;
    case 'cityOrder': cityOrder = CITY_ORDERS[v] ?? 'pop'; break;
    case 'spyPick': view.selectedCountry = v; view.invalidate(); break;
    case 'modeMenu': modeMenu = !modeMenu; lookQ = ''; break;
    case 'lookup': if (modeMenu) modeMenu = false; else openLookup(); break;
    case 'lookLand': modeMenu = false; clearView(); view.selectedCountry = v; foldForLand(); view.invalidate(); showPick(v); break;
    case 'lookCity': modeMenu = false; showCell(s.cities![v].cell); break;
    case 'bare': showBare(); break;
    case 'blocMap': view.mode = view.mode === 'leagues' ? 'political' : 'leagues'; win = ''; modeMenu = false; break;
    case 'mapMode':
      view.mode = MAP_MODES[v]; modeMenu = false;
      clearView();
      break;
    case 'mode': // die Welt gleich so zeigen, wie sie starten wird: Einwohner, Einkommen und Schwierigkeit stimmen dann
      if (startMode === START_MODES[v]) break;
      startMode = START_MODES[v]; s = createGame(scn, (Date.now() % 1e9) | 0, { mode: startMode }); day.drop(); view.invalidate(); break;
    case 'aim': setAim(aim === STRIKES[v] ? '' : STRIKES[v]); win = ''; break;
    case 'aimOff': setAim(''); break;
    case 'forgeKind': case 'forgeName': case 'forgePt': forgeAct(a, v); break;
    case 'recruitKind':
      if (applyCommand(s, p, { t: 'recruit', kind: UNIT_KINDS[v] })) { audio.play('recruit'); selected.clear(); selected.add(s.armies[s.armies.length - 1].id); }
      break;
    case 'play':
      if (startMode !== 'modern') { s = createGame(scn, (Date.now() % 1e9) | 0, { mode: startMode }); day.drop(); view.invalidate(); }
      s.player = v; campAtStart(s); markGiven(s); s.history = [s.day, s.stats[v].cells, Math.round(s.stats[v].income * 100), Math.round(s.stats[v].armyStrength / 1000)]; s.settings.aiAggression = AGGRESSION[aggression]; s.settings.aiSkill = skill; s.settings.victory = { ...goal, continent: goal.type === 'continent' ? goalContinent(s, goal) : undefined }; started = true; speed = 1; if (!introSeen()) startCoach(); view.selectedCountry = -1; view.invalidate(); focusCountry(v); playOpening(); break;
    case 'takeOver':
      if (!takeOver(s, v)) return;
      gameOver = resultOpen = rankOpen = false; finaleEnd = ''; log.length = 0; deck.clear(); offers = []; pauseNote = ''; selected.clear(); view.selectedCountry = -1; sitSeen = null; backOpen = backFresh = true; tipOpen = null; // Tipps zum alten Land passen nicht mehr
      view.invalidate(); focusCountry(v); setSpeed(0); audio.play('peace'); return;
    case 'reporter': reporter.on = !reporter.on; reporter.now = null; reporter.touch(-Infinity); try { localStorage.setItem('meridian.reporter', reporter.on ? '1' : '0'); } catch { /* egal */ } render(); break;
    case 'watch': s.player = -1; reporter.reset(); watchTip(); started = true; titleOpen = false; speed = 1; render(); view.showWorld(); break;
    case 'harvest': // Verhandlungstisch mit dem besten Paket; das Angebot des Gegners macht dafür Platz
      if (s.yieldAsk?.from === v) deck.postpone();
      fillBest(s, v); dropOffers(v, ['peace']); win = ''; savesOpen = false; rankOpen = false; view.selectedCountry = v; view.invalidate(); showPick(v); render(); (ui.querySelector('.paper .clauses [aria-pressed=true]') ?? ui.querySelector('.paper'))?.scrollIntoView({ block: 'center' }); return; // zum ersten gewählten Punkt
    case 'raise': { let n = 0; while (n < v && applyCommand(s, p, { t: 'recruit' })) n++; if (n) audio.play('recruit'); quit(doneText(s, [{ t: 'recruit' }], n)); break; }
    case 'recruit': {
      // Umschalt: bis zu 5 Armeen auf einmal (bricht beim ersten Fehlschlag ab)
      let n = 0;
      for (let k = 0; k < Math.max(1, v || 1); k++) { if (!applyCommand(s, p, { t: 'recruit' })) break; n++; }
      if (n) { audio.play('recruit'); selected.clear(); for (const a of s.armies.slice(-n)) selected.add(a.id); }
      break;
    }
    case 'mercs':
      if (applyCommand(s, p, { t: 'recruit', mercs: true })) { audio.play('recruit'); selected.clear(); selected.add(s.armies[s.armies.length - 1].id); }
      break;
    case 'goal': goal = { type: GOALS[v], years: goal.years, continent: goal.continent }; break;
    case 'goalCont': goal = { ...goal, continent: CONTINENTS[v] }; break;
    case 'goalYears': goal = { ...goal, years: v }; break;
    case 'aggr': aggression = v; break;
    case 'skill': skill = v; break;
    case 'rank': rankOpen = !rankOpen; if (rankOpen) { win = ''; savesOpen = false; } break;
    case 'film': playFilm(FILMS[v](studio, false)); return;
    case 'rival': playFilm(matchFilm(stagehand(), v, undefined, render)); return;
    case 'tour': { const day = v ? tourToday() : undefined; playFilm(tourFilm(stagehand(), day ? daySeed(day) : Math.floor(Math.random() * 1e9), day, render)); return; }
    case 'shelf': { pickShelf(v); const f = ui.querySelector<HTMLInputElement>('[data-drill]'); if (f) f.value = ''; break; }
    case 'bookAll': openBook(); break;
    case 'bookGo': ui.querySelector('[data-drill]')?.closest('label')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); return;
    case 'achAll': openAch(v); break;
    case 'snaps': pickSnaps(v); break;
    case 'snapFlip': flipSnap(v); break;
    case 'snap': { const f = snapFilm(v); if (f) playFilm(f); return; }
    case 'drill': playFilm(practiceFilm(stagehand(), DRILL_IDS[v] ?? 'kick', undefined, render)); return;
    case 'rerun': { const f = rerun(studio, v, fdate); if (f) { playFilm(f); return; } s.reels = s.reels?.filter((_, i) => i !== v); break; }
    case 'tipOk': tipOpen = null; break;
    case 'tipGo': if (tipWin) { win = tipWin; pageOf[win] = tipPage; savesOpen = rankOpen = false; } tipOpen = null; break;
    case 'newsOk': newsOpen = false; try { localStorage.setItem('meridian.news', NEWS_ID); } catch { /* egal */ } break;
    case 'coachEnd': {
      const end = COACH_STEPS[coachAt] === 'end';
      introOpen = false; try { localStorage.setItem('meridian.intro', '1'); } catch { /* egal */ }
      if (end) { view.selectedCountry = -1; view.invalidate(); setSpeed(1); focusCountry(p); tellStory(); return; }
      tellStory(); if (pauseNote === 'ev_autoPause_story') pauseNote = 'ev_autoPause_dilemma';
      if (view.viewport.screenHeight > view.viewport.screenWidth) focusCountry(p); // Handy: das Land lag für den Berater weiter unten und verschwände jetzt hinter der Lage
      break;
    }
    case 'coachSkip': goCoach(coachSkip(coachAt)); break;
    case 'coachDo': { // der Berater macht den Handgriff vor, danach geht es wie nach dem eigenen Tippen weiter
      const x = coachSpots()[0];
      if (!x) break;
      if (COACH_STEPS[coachAt] === 'army') { if (x.army !== undefined) { selected.add(x.army); audio.play('select'); } }
      else if (COACH_STEPS[coachAt] === 'move') { moveSelected(x.cell, 0, 0); return; }
      else { view.selectedCountry = s.owner[x.cell]; view.invalidate(); showPick(view.selectedCountry); }
      break;
    }
    case 'coachShow': {
      coachShown = true;
      if (COACH_STEPS[coachAt] === 'research' || COACH_STEPS[coachAt] === 'city') {
        const city = COACH_STEPS[coachAt] === 'city';
        win = city ? 'cities' : 'research'; delete pageOf[win];
        requestAnimationFrame(() => requestAnimationFrame(() => ui.querySelector(city ? '.win .raise.builds' : '.win .now.advice')?.scrollIntoView({ block: 'center', behavior: 'smooth' }))); // bis zu den Knöpfen, um die es geht
        break;
      }
      const cap = s.countries[p].capital;
      if (COACH_STEPS[coachAt] === 'land') {
        const spots = coachSpots(), vp = view.viewport, up = vp.screenHeight > vp.screenWidth;
        // Liegt der nächste Nachbar nicht im Bild (Japan, Australien), fliegt der Blick zu ihm statt zum eigenen Land.
        const seen = spots.some((x) => { const q = vp.toScreen((x.cell % s.W + 0.5) * CELL, (Math.floor(x.cell / s.W) + 0.5) * CELL); return q.x > 30 && q.x < vp.screenWidth - 30 && q.y > vp.screenHeight * (up ? 0.38 : 0.1) && q.y < vp.screenHeight * 0.88; });
        if (!seen && spots.length) centerOn(spots[0].cell); else if (!seen) focusCountry(p);
        for (const x of spots) view.markTarget(x.cell);
        break;
      }
      const a = COACH_STEPS[coachAt] === 'army' ? coachArmy() : undefined;
      centerOn(a?.cell ?? cap);
      if (a) view.markTarget(a.cell); else for (const c of citiesOf(s, p).slice(0, 4)) view.markTarget(s.cities![c].cell);
      break;
    }
    case 'help': openHelp(v); break;
    case 'helpOff': closeHelp(); break;
    case 'helpCoach': closeHelp(); startCoach(); focusCountry(p); break;
    case 'winfo': hideWinInfo(v === 1 ? 'saga' : win); break;
    case 'helpGo': {
      const go = HELP[v]?.go;
      closeHelp();
      if (!go) break;
      if (typeof go === 'object') { win = go.w; pageOf[win] = go.pg; break; }
      if (go === 'settings') { win = ''; savesOpen = rankOpen = false; soundOpen = true; renderSound(); break; }
      if (go === 'saves') { win = ''; rankOpen = soundOpen = false; savesOpen = true; saveMsg = ''; renderSound(); break; }
      selected.clear(); win = ''; sideMin.sit = sideMin.army = false;
      if (go === 'own') { view.selectedCountry = p; view.invalidate(); } else { view.mode = 'diplomacy'; focusCountry(p); }
      break;
    }
    case 'diplo': view.mode = view.mode === 'diplomacy' ? 'political' : 'diplomacy'; break;
    case 'cup': case 'keep': resultOpen = false; finaleEnd = ''; break;
    case 'replay': toggleReplay(); break;
    case 'poster': void openPoster(); return;
    case 'posterOff': closePoster(); break;
    case 'posterSave': if (poster) { const p = poster; void savePicture(p.blob, p.file).then((ok) => { p.msg = ok ? t('posterSaved') : ''; }, () => { p.msg = t('posterFail'); }).then(render); } return;
    case 'posterShare': if (poster) void sharePicture(poster.blob, poster.file).catch(() => { /* abgebrochen */ }); return;
    case 'ally': askLand('ally', { t: 'proposeAlliance', target: v }); dropOffers(v, ['alliance']); view.invalidate(); break;
    case 'allyNo': dropOffers(v, ['alliance']); break;
    case 'unally': askLand('unally', { t: 'breakAlliance', target: v }); view.invalidate(); break;
    case 'improve': askLand('improve', { t: 'improveRelations', target: v }); break;
    case 'invest': applyCommand(s, p, { t: 'invest' }); break;
    case 'rally': applyCommand(s, p, { t: 'rally' }); break;
    case 'projects': projOpen = !projOpen; break;
    case 'armyList': armyListOpen = !armyListOpen; break;
    case 'selPost': { const x = posts(s, p).find((q) => q.ids.includes(v)); if (x) { selected.clear(); for (const id of x.ids) selected.add(id); view.selectedCountry = -1; audio.play('select'); centerOn(x.cell); clearView(); } break; }
    case 'squad': pickSquad(v); break;
    case 'addArmy': addArmies = !addArmies; break;
    case 'squadKeep': if (keepSquad(s, selected) >= 0) audio.play('select'); break;
    case 'squadDrop': dropSquad(s, v); break;
    case 'selArmy': { const a = s.armies.find((x) => x.id === v && x.owner === p); if (a) { selected.clear(); selected.add(a.id); view.selectedCountry = -1; audio.play('select'); centerOn(a.cell); clearView(); } break; }
    case 'goArmy': { const a = s.armies.find((x) => x.id === v); if (a) { if (a.owner === p) { selected.clear(); selected.add(a.id); } view.selectedCountry = a.owner === p ? -1 : a.owner; view.invalidate(); centerOn(a.cell); clearView(); } break; }
    case 'tribute': askLand('tribute', { t: 'demandTribute', target: v }); break;
    case 'clause': toggleClause(s, view.selectedCountry, v); break;
    case 'treatyFold': toggleTreaty(); requestAnimationFrame(() => document.querySelector('.side [data-a=treatyFold][aria-expanded=true]')?.scrollIntoView({ block: 'start' })); break; // gleich beim Vertrag, nicht darüber
    case 'incite': askLand('incite', { t: 'incite', target: v }); break;
    case 'subsidize': askLand('subsidize', { t: 'subsidize', target: v }); break;
    case 'payTribute': applyCommand(s, p, { t: 'answerTribute', target: v, pay: true }); dropOffers(v, ['tribute']); break;
    case 'refuseTribute': applyCommand(s, p, { t: 'answerTribute', target: v, pay: false }); dropOffers(v, ['tribute']); break;
    case 'build': if (PROJECTS[v]) applyCommand(s, p, { t: 'build', project: PROJECTS[v] }); break;
    case 'annex': if (applyCommand(s, p, { t: 'annex', target: v })) view.invalidate(); break;
    case 'vassal':
      if (!applyCommand(s, p, { t: 'offerPeace', target: v, terms: 'vassal' })) note({ day: s.day, key: 'ev_vassalRejected', ids: { to: v }, cls: 'bad' });
      s.events = s.events.filter((e) => e.type !== 'peaceRejected');
      view.invalidate();
      break;
    case 'yieldAsk': pendingYield = v; break;
    case 'submit': applyCommand(s, p, { t: 'acceptPeace', target: v, terms: 'vassal' }); dropOffers(v); view.invalidate(); break;
    case 'independence': applyCommand(s, p, { t: 'independence' }); view.invalidate(); break;
    case 'war': // erst berät der Kriegsrat
      if (s.cities) { warAsk = v; if (matchMedia('(max-width:640px)').matches) { win = ''; view.selectedCountry = -1; } }
      else { if (applyCommand(s, p, { t: 'declareWar', target: v })) focusFront(v); view.invalidate(); }
      break;
    case 'warGo': warAsk = -1; if (applyCommand(s, p, { t: 'declareWar', target: v })) focusFront(v); view.invalidate(); break;
    case 'warNo': warAsk = -1; break;
    case 'amass': warAsk = -1; applyCommand(s, p, { t: 'amass', foe: v }); view.invalidate(); break;
    case 'warEasier': warAsk = -1; view.selectedCountry = v; view.invalidate(); showPick(v); break;
    case 'peace': applyCommand(s, p, { t: 'offerPeace', target: v }); break;
    case 'guarantee': askLand('guarantee', { t: 'guarantee', target: v }); break;
    case 'unguarantee': askLand('unguarantee', { t: 'revokeGuarantee', target: v }); break;
    case 'peaceGold': applyCommand(s, p, { t: 'offerPeace', target: v, terms: 'gold' }); break;
    case 'peaceAll': for (const e of enemiesOf(s, p)) applyCommand(s, p, { t: 'offerPeace', target: e }); view.invalidate(); break;
    case 'accept': applyCommand(s, p, { t: 'acceptPeace', target: v }); dropOffers(v, ['peace', 'vassal']); view.invalidate(); break;
    case 'reject': applyCommand(s, p, { t: 'rejectPeace', target: v }); dropOffers(v, ['peace', 'vassal']); break;
    case 'all': selected.clear(); for (const x of s.armies) if (x.owner === p) selected.add(x.id); break;
    case 'deselect': selected.clear(); break;
    case 'focus': applyCommand(s, p, { t: 'auto', ids: [...selected], on: true, focus: v }); ordered(); audio.play('move'); centerHint(v); break;
    case 'focusAll': {
      const ids = s.armies.filter((a) => a.owner === p && !a.retreating).map((a) => a.id);
      applyCommand(s, p, { t: 'auto', ids, on: true, focus: v });
      ordered();
      audio.play('move');
      note({ day: s.day, key: 'ev_focusAll', ids: { c: v }, gold: ids.length, cls: '' }); sayAt(v, t('ev_focusAll', { c: name(v), gold: ids.length }), true);
      centerHint(v);
      break;
    }
    case 'stop': applyCommand(s, p, { t: 'stop', ids: [...selected] }); break;
    case 'dilemma':
      applyCommand(s, p, { t: 'dilemma', opt: v });
      handleEvents(s.events.splice(0));
      if (dilemmaPaused && speed === 0) setSpeed(lastSpeed);
      dilemmaPaused = false;
      break;
    case 'backGo': backOpen = false; setSpeed(1); return;
    case 'backLook': backOpen = false; break;
    case 'cardLater': deck.postpone(); break;
    case 'pileMore': pileAll = !pileAll; break;
    case 'cardNone': deck.decline(openCards().filter((c) => c.invite).map((c) => c.id)); break;
    case 'notes': logOpen = !logOpen; break;
    case 'noteTab': logWorld = v === 1; break;
    case 'noteOk': tickOff(log, v); break;
    case 'noteAll': tickOff(log); break;
    case 'rankPick': rankOpen = false; act('pick', v); break;
    case 'pick': view.selectedCountry = v; foldForLand(); view.invalidate(); showPick(v); break;
    case 'auto': {
      const on = !s.armies.filter((a) => selected.has(a.id)).every((a) => a.auto);
      applyCommand(s, p, { t: 'auto', ids: [...selected], on });
      if (on && !s.wars.some((w) => w.a === p || w.b === p)) note({ day: s.day, key: 'ev_autoPeace', ids: {}, cls: '' });
      break;
    }
    case 'merge': applyCommand(s, p, { t: 'merge', ids: [...selected] }); pruneSel(); break;
    case 'split': { let n = 0; for (const id of [...selected]) if (applyCommand(s, p, { t: 'split', id })) n++; sayAt(-1, t(n ? 'dn_split' : 'dn_small'), n > 0); break; }
    case 'disband': for (const id of [...selected]) applyCommand(s, p, { t: 'disband', id }); pruneSel(); break;
  }
  handleEvents(s.events.splice(0));
  render();
}

function pruneSel() { for (const id of [...selected]) if (!s.armies.some((a) => a.id === id)) selected.delete(id); }

// ---------- Oberfläche ----------

/** Haben zwei Länder eine gemeinsame Landgrenze? Nachbarn im Spiel sind auch Länder jenseits einer Meerenge. Für den Tag gemerkt. */
let touchKey = '', touchIs = false, touchGame: GameState | null = null;
function touches(a: number, b: number): boolean {
  const key = `${s.day}:${a}:${b}`;
  if (s === touchGame && key === touchKey) return touchIs;
  const { W, owner, landCells } = s;
  touchKey = key; touchGame = s;
  // Auch über Eck wie im Spielkern: Sonst läge Liechtenstein „über dem Meer“
  return (touchIs = landCells.some((i) => { if (owner[i] !== a) return false; const x = i % W, row = i - x; return [x, (x + 1) % W, (x + W - 1) % W].some((q) => owner[row + q] === b || owner[row + q + W] === b || owner[row + q - W] === b); }));
}
/** Prüft, ob gerade eine Lage zum ersten Mal eintritt, für die es einen Tipp gibt. */
function checkTips() {
  const p = s.player;
  if (s.exile && tipOpen) tipOpen = null; // im Exil zählt anderes
  if (p >= 0 && tipOpen && !tipStands(s, p, tipOpen)) dropTip();
  if (p < 0 || s.exile || gameOver || tipOpen || introOpen) return;
  if (tipsSeen.size >= TIP_COUNT + FEATURES.length) return;
  const k = s.countries[p];
  const wars = s.wars.filter((w) => w.a === p || w.b === p);
  if (capitalBesieged(s, p)) return showTip('besieged');
  if (wars.some((w) => warScore(s, w, p) >= VASSAL_DEMAND_SCORE)) return showTip('vassal');
  if (k.threat >= THREAT_COALITION - 10) return showTip('threat');
  if ((k.weary ?? 0) >= 0.3) return showTip('weary');
  if (restlessLands(s, p).length) return showTip('restless');
  if (!wars.length && !k.building && k.treasury > 3 * projectCost(s, p)) return showTip('gold');
  if (wars.length) showTip('war');
  if (k.manpower < MIN_RECRUIT_UI && s.stats[p].armies > 0) showTip('manpower');
  if (s.day % 5 || tipOpen || win || selected.size || (tipDay > 0 && Math.abs(s.day - tipDay) < FEATURE_GAP)) return;
  const f = featureTip(s, tipsSeen);
  if (f) { tipDay = s.day; showTip(`f_${f.id}`, f.w, f.pg); }
}
const TIP_COUNT = 9;
const MIN_RECRUIT_UI = 2000;

/** Handy: Unter einer offenen Karte wäre das angetippte Land nicht zu sehen, also wartet die Karte als Zeile. */
function foldForLand() { if (started && view.selectedCountry >= 0 && matchMedia('(max-width:640px)').matches) deck.postpone(); }

/** true: auch Entscheidungen zeigen auf der Karte die Szene aus ihrem Film; false: die ursprünglichen Plakate, nur Abenteuer ihre Spielszene */
const CARD_SCENES: boolean = false;
/** Bild auf der Karte eines Angebots */
const OFFER_PIC: Record<string, string> = { alliance: 'call:ally_yes', peace: 'ask:peace', vassal: 'dare:last', tribute: 'dare:last' };
/** Offene Entscheidung des Reichs: zwei Knöpfe, die erste Wahl kann Gold kosten. */
function dilemmaCard(): string {
  const d = s.dilemma!;
  const g = dilemmaGain(s, d);
  const v = { c: d.other >= 0 ? name(d.other) : '', gold: fmt(g.gold), men: fmt(g.men), cost: fmt(dilemmaCost(s, d)) };
  // Die neuen Entscheidungen nennen ihre Wirkungen direkt auf dem Knopf
  const fx = (opt: number) => { const e = dilemmaEffects(d, opt); return e ? `<small>${esc([effectText(e, s.stats[s.player].income, s.stats[s.player].manpowerCap, fmt), hasSequel(d.kind, opt) ? t('storyMore') : ''].filter(Boolean).join(', '))}</small>` : ''; };
  const sign = upshotSet(d.kind, [dilemmaEffects(d, 0), dilemmaEffects(d, 1)], d.other >= 0).map((x, i) => icon((x ? UPSHOT_ICON[x] : i ? 'X' : 'Check') as keyof typeof ICONS));
  return `<div class="offer dilemma" role="dialog">${topicHtml(d.kind, 'case:' + d.kind, d.other)}${storyDef(d.kind) ? `<span class="hint">${esc(t(storyDef(d.kind)!.start ? 'storyNew' : 'storyGoesOn'))}</span>` : ''}<b>${esc(t('dl_' + d.kind, v))}</b><span class="hint">${esc(t('dlt_' + d.kind, v))} ${esc(t('dl_until', { date: fdate(d.until) }))}</span>
    <button data-a="dilemma" data-v="0" ${canChoose(s, 0) ? '' : 'disabled'}${lack(dilemmaCost(s, d, 0))}>${sign[0]}<span>${esc(t('dl0_' + d.kind, v))}${fx(0)}</span></button><button data-a="dilemma" data-v="1">${sign[1]}<span>${esc(t('dl1_' + d.kind, v))}${fx(1)}</span></button>${thirdButton(winCtx(), d.kind, fx(2))}<button class="link" data-a="film" data-v="7">${esc(t('fm_watch'))}</button></div>`;
}

/** Bei der Länderwahl steht die Karte neben dem Fenster, hochkant liegt sie dahinter. Gemessen, weil Handy und Bediengröße die Maße ändern. */
function insetMap() {
  const { screenWidth: w, screenHeight: h } = view.viewport, box = !started && !titleOpen && w > h ? ui.querySelector('.start')?.getBoundingClientRect() : undefined;
  const seen = started && !titleOpen && s.player < 0 && w > h ? ui.querySelector('.right .side')?.getBoundingClientRect() : undefined; // Zuschauen: auch Asien liegt neben dem Fenster
  view.setInset(seen && seen.left > 500 ? { left: 0, top: ui.querySelector('.top')?.getBoundingClientRect().bottom ?? 0, right: w - seen.left + 10 } : box && w - box.right > 260 ? { left: box.right + 10, top: ui.querySelector('.top')?.getBoundingClientRect().bottom ?? 0 } : undefined);
}

const HOME_ONLY = /^(dilemma|offer|council|yieldAsk|leagueAsk|woo|pleaAsk|ultimatum|showdown|warAim|need|clash)/;
const PRESSING = /^peril/;
const URGENT = /^(offer|council|yieldAsk|leagueAsk|woo|pleaAsk|ultimatum|showdown|clash|speech|mediate|finale|coupNight|peril|need|last|tide|amass|warAim|aftermath|splask)/;
/** Alles, was gerade auf eine Entscheidung wartet, das Dringendste zuerst. */
function openCards(): Card[] {
  if (gameOver) return [];
  const tight = matchMedia('(max-width:640px), (max-height:999px)').matches, land = view.selectedCountry >= 0; // sonst läge das eben angetippte Land unter der Karte versteckt
  const idle = !selected.size && !land, roomy = !selected.size && (!land || !tight); // ohne Auswahl; am großen Schirm darf ein Land gewählt sein
  const gone = s.player >= 0 && !s.countries[s.player].alive; // untergegangen: Fragen an die alte Regierung würden nur die Exilregierung verdecken
  const out: Card[] = [], add = (on: unknown, id: string, fits: boolean, html: () => string, title?: string) => { if (on && !(gone && HOME_ONLY.test(id))) out.push({ id, fits, html, title, pressing: PRESSING.test(id), urgent: URGENT.test(id) || (id === 'giant' && !!s.giant?.last), invite: INVITES.has(id) && !(id === 'alien' && s.alien?.card === 'back') && !(id === 'clock' && s.clock?.card === 'back'), kept: !!limitOf(s, id) }); };
  // Veraltete Angebote verwerfen: Frieden und Unterwerfung nur im laufenden Krieg, Unterwerfung nur, solange sie möglich ist,
  // Bündnisse nur, solange das Land noch zustimmen würde
  // Offene Tributforderungen kommen aus dem Spielstand (auch nach dem Laden)
  for (const d of s.tributeDemands ?? []) if (d.to === s.player) addOffer(d.from, 'tribute');
  if (s.player >= 0) offers = offers.filter((x) => (x.kind === 'alliance' ? canAlly(s, s.player, x.from) && allianceAnswer(s, x.from, s.player).ok : false) || (x.kind === 'tribute' ? (s.tributeDemands ?? []).some((d) => d.from === x.from && d.to === s.player) : atWar(s, s.player, x.from) && (x.kind !== 'vassal' || canVassalize(s, x.from, s.player))));
  if (warAsk >= 0 && (s.player < 0 || !canDeclareWar(s, s.player, warAsk))) warAsk = -1;
  if (warAsk >= 0) add(true, `council:${warAsk}`, true, () => councilCard(winCtx(), warAsk));
  if (s.player < 0) return out;
  add(spoilsAsk(s), 'splask', true, () => spoilsAskCard(winCtx()));
  for (const o of offers) add(true, `offer:${o.kind}:${o.from}`, true, () => {
    const msg = o.kind === 'alliance' ? 'offerAlliance' : o.kind === 'vassal' ? 'offerVassal' : o.kind === 'tribute' ? 'offerTribute' : 'offer';
    const yes = o.kind === 'alliance' ? 'ally' : o.kind === 'vassal' ? 'submit' : o.kind === 'tribute' ? 'payTribute' : 'accept';
    const deal = o.kind === 'peace' && s.cities ? offeredDeal(s, o.from) : null, more = !!deal && deal.by === s.player && canAskMore(s, o.from, deal.list);
    const no = o.kind === 'alliance' ? 'allyNo' : o.kind === 'tribute' ? 'refuseTribute' : 'reject';
    return `<div class="offer envoy ${o.kind === 'vassal' || o.kind === 'tribute' ? 'threat' : ''}" role="dialog">${topicHtml('of_' + o.kind, OFFER_PIC[o.kind], o.from)}<b class="from">${flagHtml(s.countries[o.from], 'huge')}${esc(name(o.from))}</b><p>${esc(t(msg, { from: name(o.from), gold: fmt(tributeAmount(s, s.player)), date: fdate((s.tributeDemands ?? []).find((d) => d.from === o.from)?.until ?? s.day) }))}${o.kind === 'peace' && s.cities ? esc(offerTerms(winCtx(), o.from)) : ''}</p>${o.kind === 'alliance' && s.allyAsk?.by === o.from ? allyFear(winCtx()) : ''}${o.kind === 'peace' && s.cities ? offerStand(winCtx(), o.from) + offerMap(winCtx(), o.from) : ''}<button data-a="${yes}" aria-pressed="true" data-v="${o.from}">${icon(o.kind === 'alliance' ? 'HeartHandshake' : 'Handshake')}${esc(t(o.kind === 'tribute' ? 'pay' : 'accept'))}</button>${more ? `<button data-a="harvest" data-v="${o.from}" title="${esc(t('ofMoreTip'))}">${icon('Star')}${esc(t('ofMore'))}</button>` : ''}<button data-a="${no}" data-v="${o.from}">${esc(t('reject'))}</button></div>`;
  }, t(o.kind === 'peace' ? 'cardPeace' : o.kind === 'alliance' ? 'cardAlly' : 'cardThreat', { c: name(o.from) }));
  if (s.yieldAsk && atWar(s, s.player, s.yieldAsk.from)) add(true, 'yieldAsk', true, () => {
    const q = s.yieldAsk!, btn = (yes: boolean) => esc(JSON.stringify({ t: 'answerYield', yes }));
    return `<div class="offer envoy" role="dialog">${topicHtml('of_peace', 'call:yield_yes', q.from)}<b class="from">${flagHtml(s.countries[q.from], 'huge')}${esc(name(q.from))}</b><p>${esc(t('yieldText', { date: fdate(q.until) }))}</p><button data-cmd="${btn(true)}" aria-pressed="true">${icon('Crown')}${esc(t('yieldYes'))}</button>${s.cities ? `<button data-a="harvest" data-v="${q.from}" title="${esc(t('yieldLandTip'))}">${icon('Handshake')}${esc(t('yieldLand'))}</button>` : ''}<button data-cmd="${btn(false)}">${esc(t('yieldNo'))}</button></div>`;
  }, t('cardYield', { c: name(s.yieldAsk.from) }));
  if (s.leagueAsk && leagueOf(s, s.leagueAsk.from)) add(true, 'leagueAsk', true, () => {
    const q = s.leagueAsk!, l = leagueOf(s, q.from)!, btn = (yes: boolean) => esc(JSON.stringify({ t: 'answerLeague', yes }));
    return `<div class="offer envoy" role="dialog">${topicHtml('of_alliance', 'ask:friend', q.from)}<b class="from">${flagHtml(s.countries[q.from], 'huge')}${esc(name(q.from))}</b><p>${esc(t('leagueAskText', { list: names(l.members), f: t('lf_' + l.focus), date: fdate(q.until) }))}</p><button data-cmd="${btn(true)}" aria-pressed="true">${icon('HeartHandshake')}${esc(t('lgJoin'))}</button><button data-cmd="${btn(false)}">${esc(t('reject'))}</button></div>`;
  }, t('cardLeague', { c: name(s.leagueAsk.from) }));
  if (s.woo) add(true, 'woo', true, () => {
    const q = s.woo!, btn = (answer: string) => esc(JSON.stringify({ t: 'answerWoo', answer })), old = s.side;
    return `<div class="offer envoy" role="dialog">${topicHtml('woo', 'talk:gift', q.from)}<b class="from">${flagHtml(s.countries[q.from], 'huge')}${esc(name(q.from))}</b><p>${esc(t('wooText', { foe: name(q.foe), gold: fmt(q.gold), date: fdate(q.until), rel: WOO_REL }))}${old && old.to !== q.from ? ' ' + esc(t('wooSwitch', { old: name(old.to), n: WOO_SWITCH })) : ''}</p><button data-cmd="${btn('yes')}" aria-pressed="true">${icon('HeartHandshake')}${esc(t('wooYes'))}</button>${canHaggle(s) ? `<button data-cmd="${btn('more')}" title="${esc(t('wooMoreHint', { c: name(q.from), foe: name(q.foe) }))}">${esc(t('wooMore'))}</button>` : ''}<button data-cmd="${btn('no')}">${esc(t('reject'))}</button></div>`;
  }, t('cardOffer', { c: name(s.woo.from) }));
  if (s.pleaAsk) add(true, 'pleaAsk', true, () => {
    const q = s.pleaAsk!, btn = (help: boolean) => esc(JSON.stringify({ t: 'answerPlea', help }));
    return `<div class="offer envoy" role="dialog">${topicHtml('of_alliance', 'call:help_yes', q.from)}<b class="from">${flagHtml(s.countries[q.from], 'huge')}${esc(name(q.from))}</b><p>${esc(t('askText', { foe: name(q.foe), date: fdate(q.until), yes: ASK_THANKS, no: ASK_REFUSED }))}</p><button class="war" data-cmd="${btn(true)}">${icon('Swords')}${esc(t('askYes'))}</button><button data-cmd="${btn(false)}">${esc(t('reject'))}</button></div>`;
  }, t('cardPlea', { c: name(s.pleaAsk.from) }));
  add(s.ultimata?.some((u) => u.to === s.player), 'ultimatum', true, () => ultimatumCard(winCtx()));
  add(s.showdown, 'showdown', true, () => showdownCard(winCtx()));
  add(speechOpen(s), 'speech', true, () => speechCard(winCtx()));
  add(guestOpen(s), 'guest', idle, () => guestCard(winCtx()));
  add(moleOpen(s), 'mole', idle, () => moleCard(winCtx()));
  add(demandOpen(s), 'demand', idle, () => demandCard(winCtx()));
  add(clashOpen(s), 'clash', true, () => clashCard(winCtx()));
  add(lastOpen(s), 'last', true, () => lastMoveCard(winCtx()));
  add(needOpen(s), 'need', idle, () => needCard(winCtx()));
  add(sagaCardOpen(winCtx()), 'saga', roomy, () => sagaCard(winCtx()));
  add(ferryOpen(s), 'ferry', idle, () => ferryCard(winCtx()));
  add(perilOpen(s), 'peril', idle, () => perilCard(winCtx()));
  add(luckOpen(s), 'luck', idle, () => luckCard(winCtx()));
  add(worldgamesOpen(s), 'worldgames', idle, () => worldgamesCard(winCtx()));
  add(bidOpen(s), 'bazaarBid', roomy, () => bidCard(winCtx()));
  add(bazaarOpen(s), 'bazaar', roomy, () => bazaarCard(winCtx()));
  add(stormWarn(s), 'storm', roomy, () => stormCard(winCtx()));
  add(stormHelp(s), 'stormHelp', idle, () => stormHelpCard(winCtx()));
  add(kesselOpen(s), 'kessel', true, () => kesselCard(winCtx()));
  add(meteorFell(s), 'meteor', roomy, () => meteorCard(winCtx()));
  add(meteorMeet(s), 'meteorMeet', roomy, () => meteorMeetCard(winCtx()));
  add(meteorWon(s), 'meteorWon', idle, () => meteorWonCard(winCtx()));
  add(pirateWon(s), 'pirateWon', roomy, () => pirateWonCard(winCtx()));
  add(pirateOpen(s), 'pirate', roomy, () => pirateCard(winCtx()));
  add(grumOpen(s), 'grum', idle, () => grumCard(winCtx()));
  add(oracleOpen(s) || oracleDone(s), 'oracle', roomy, () => oracleCard(winCtx()));
  add(gearsOpen(s), 'gears', roomy, () => gearsCard(winCtx()));
  add(mixOpen(s), 'mix', idle, () => mixCard(winCtx()));
  add(starsOpen(s), 'stars', idle, () => starsCard(winCtx()));
  add(joustOpen(s), 'joust', idle, () => joustCard(winCtx()));
  add(dragonOpen(s), 'dragon', idle, () => dragonCard(winCtx()));
  add(alienOpen(s), 'alien', s.alien?.card === 'back' ? true : idle, () => alienCard(winCtx()));
  add(brokerOpen(s), 'broker', idle, () => brokerCard(winCtx()));
  add(clockOpen(s), 'clock', s.clock?.card === 'back' ? true : idle, () => clockCard(winCtx()));
  add(baronOpen(s), 'baron', true, () => baronCard(winCtx()));
  add(judgeOpen(s), 'judge', idle, () => judgeCard(winCtx()));
  add(gazetteOpen(s), 'gazette', idle, () => gazetteCard(winCtx()));
  add(thiefOpen(s), 'thief', idle, () => thiefCard(winCtx()));
  add(voyageOpen(s), 'voyage', idle, () => voyageCard(winCtx()));
  add(finiOpen(s), 'fini', idle, () => finiCard(winCtx()));
  add(ladderOpen(s), 'ladder', idle, () => ladderCard(winCtx()));
  add(liegeOpen(s), 'liege', idle, () => liegeCard(winCtx()));
  add(warbondOpen(s), 'warbond', idle, () => warbondCard(winCtx()));
  add(yokeOpen(s), 'yoke', idle, () => yokeCard(winCtx()));
  add(jabOpen(s), 'jab', idle, () => jabCard(winCtx()));
  add(fallOpen(s), 'fall', idle, () => fallCard(winCtx()));
  add(cabalOpen(s), 'cabal', idle, () => cabalCard(winCtx()));
  add(giantOpen(s), 'giant', s.giant?.last ? roomy : idle, () => giantCard(winCtx()));
  add(gavelOpen(s), 'gavel', idle, () => gavelCard(winCtx()));
  add(dryOpen(s), 'dry', idle, () => dryCard(winCtx()));
  add(callOpen(s), 'call', idle, () => callCard(winCtx()));
  add(wedgeOpen(s), 'wedge', roomy, () => wedgeCard(winCtx()));
  add(duelOpen(s), 'tvduel', idle, () => duelCard(winCtx()));
  add(landOpen(s), 'lander', idle, () => landCard(winCtx()));
  add(cogOpen(s), 'cogs', idle, () => cogCard(winCtx()));
  add(pralineOpen(s), 'praline', idle, () => pralineCard(winCtx()));
  add(snowballOpen(s), 'snowball', idle, () => snowballCard(winCtx()));
  add(dudOpen(s), 'dud', idle, () => dudCard(winCtx()));
  add(seekOpen(s), 'seek', idle, () => seekCard(winCtx()));
  add(morseOpen(s), 'morse', idle, () => morseCard(winCtx()));
  add(bikeOpen(s), 'bike', idle, () => bikeCard(winCtx()));
  add(sheepOpen(s), 'sheep', idle, () => sheepCard(winCtx()));
  add(circusOpen(s), 'circus', idle, () => circusCard(winCtx()));
  add(loafOpen(s), 'loaf', idle, () => loafCard(winCtx()));
  add(barterOpen(s), 'barter', idle, () => barterCard(winCtx()));
  add(darkOpen(s), 'dark', idle, () => darkCard(winCtx()));
  add(petOpen(s), 'pet', idle, () => petCard(winCtx()));
  add(prankOpen(s), 'prank', idle, () => prankCard(winCtx()));
  add(incogOpen(s), 'incog', idle, () => incogCard(winCtx()));
  add(movieOpen(s), 'movie', idle, () => movieCard(winCtx()));
  add(diveOpen(s), 'dive', idle, () => diveCard(winCtx()));
  add(capsuleOpen(s), 'capsule', idle, () => capsuleCard(winCtx()));
  add(magicOpen(s), 'magic', idle, () => magicCard(winCtx()));
  add(cakeOpen(s), 'cake', idle, () => cakeCard(winCtx()));
  add(zodiacOpen(s), 'zodiac', idle, () => zodiacCard(winCtx()));
  add(shadowOpen(s), 'shadow', idle, () => shadowCard(winCtx()));
  add(towerOpen(s), 'tower', idle, () => towerCard(winCtx()));
  add(parcelOpen(s), 'parcel', idle, () => parcelCard(winCtx()));
  add(tugOpen(s), 'tug', idle, () => tugCard(winCtx()));
  add(anglingOpen(s), 'angling', idle, () => anglingCard(winCtx()));
  add(passesOpen(s), 'passes', idle, () => passesCard(winCtx()));
  add(atlasOpen(s), 'atlas', idle, () => atlasCard(winCtx()));
  add(marblesOpen(s), 'marbles', idle, () => marblesCard(winCtx()));
  add(suitcaseOpen(s), 'suitcase', idle, () => suitcaseCard(winCtx()));
  add(fireworksOpen(s), 'fireworks', idle, () => fireworksCard(winCtx()));
  add(soapboxOpen(s), 'soapbox', idle, () => soapboxCard(winCtx()));
  add(geeseOpen(s), 'geese', idle, () => geeseCard(winCtx()));
  add(radioOpen(s), 'radio', idle, () => radioCard(winCtx()));
  add(canteenOpen(s), 'canteen', idle, () => canteenCard(winCtx()));
  add(ropeOpen(s), 'rope', idle, () => ropeCard(winCtx()));
  add(golfOpen(s), 'golf', idle, () => golfCard(winCtx()));
  add(roofOpen(s), 'roof', idle, () => roofCard(winCtx()));
  add(signOn(s), 'anagram', idle, () => anagramCard(winCtx()));
  add(fruitOn(s), 'orchard', idle, () => orchardCard(winCtx()));
  add(fenceOn(s), 'paddock', idle, () => paddockCard(winCtx()));
  add(gridOpen(s), 'gridlock', idle, () => gridlockCard(winCtx()));
  add(mosaicOpen(s), 'mosaic', idle, () => mosaicCard(winCtx()));
  add(pongOpen(s), 'pong', idle, () => pongCard(winCtx()));
  add(mazeOpen(s), 'maze', idle, () => mazeCard(winCtx()));
  add(congaOpen(s), 'conga', idle, () => congaCard(winCtx()));
  add(penpalOpen(s), 'penpal', idle, () => penpalCard(winCtx()));
  add(heistOpen(s), 'heist', idle, () => heistCard(winCtx()));
  add(pancakeOpen(s), 'pancake', idle, () => pancakeCard(winCtx()));
  add(junctionOpen(s), 'junction', idle, () => junctionCard(winCtx()));
  add(fairOpen(s), 'fair', idle, () => fairCard(winCtx()));
  add(caveOpen(s), 'cave', idle, () => caveCard(winCtx()));
  add(cargoOpen(s), 'cargo', idle, () => cargoCard(winCtx()));
  add(sodaOpen(s), 'soda', idle, () => sodaCard(winCtx()));
  add(gourdOpen(s), 'gourd', idle, () => gourdCard(winCtx()));
  add(eggOpen(s), 'egg', idle, () => eggCard(winCtx()));
  add(curlOpen(s), 'curl', idle, () => curlCard(winCtx()));
  add(spanOpen(s), 'span', idle, () => spanCard(winCtx()));
  add(stillOpen(s), 'still', idle, () => stillCard(winCtx()));
  add(floeOpen(s), 'floe', idle, () => floeCard(winCtx()));
  add(fourOpen(s), 'four', idle, () => fourCard(winCtx()));
  add(quizOpen(s), 'quiz', idle, () => quizCard(winCtx()));
  add(raftOpen(s), 'raft', idle, () => raftCard(winCtx()));
  add(glyphOpen(s), 'glyph', idle, () => glyphCard(winCtx()));
  add(veilOpen(s), 'veil', idle, () => veilCard(winCtx()));
  add(coinOpen(s), 'coin', idle, () => coinCard(winCtx()));
  add(sweepOpen(s), 'sweep', idle, () => sweepCard(winCtx()));
  add(questOpen(s), 'quest', idle, () => questCard(winCtx()));
  add(lampOpen(s), 'lamp', idle, () => lampCard(winCtx()));
  add(sockOpen(s), 'sock', idle, () => sockCard(winCtx()));
  add(dogOpen(s), 'dog', idle, () => dogCard(winCtx()));
  add(boatOpen(s), 'boat', idle, () => boatCard(winCtx()));
  add(trainOpen(s), 'train', idle, () => trainCard(winCtx()));
  add(craneOpen(s), 'crane', idle, () => craneCard(winCtx()));
  add(airOpen(s), 'balloon', idle, () => balloonCard(winCtx()));
  add(photoOpen(s), 'photo', idle, () => photoCard(winCtx()));
  add(crestOpen(s), 'crest', idle, () => crestCard(winCtx()));
  add(museumOpen(s), 'museum', idle, () => museumCard(winCtx()));
  add(salvoOpen(s), 'salvo', idle, () => salvoCard(winCtx()));
  add(shredOpen(s), 'shred', idle, () => shredCard(winCtx()));
  add(coonOpen(s), 'coon', idle, () => coonCard(winCtx()));
  add(townOpen(s), 'town', idle, () => townCard(winCtx()));
  add(lionOpen(s), 'lion', idle, () => lionCard(winCtx()));
  add(ratOpen(s), 'rat', idle, () => ratCard(winCtx()));
  add(fakeOpen(s), 'fake', idle, () => fakeCard(winCtx()));
  add(bandOpen(s), 'band', idle, () => bandCard(winCtx()));
  add(blazeOpen(s), 'blaze', idle, () => blazeCard(winCtx()));
  add(outageOpen(s), 'outage', idle, () => outageCard(winCtx()));
  add(feastOpen(s), 'feast', idle, () => feastCard(winCtx()));
  add(kickOpen(s), 'kick', idle, () => kickCard(winCtx()));
  add(cipherOpen(s), 'cipher', idle, () => cipherCard(winCtx()));
  add(convoyOpen(s), 'convoy', idle, () => convoyCard(winCtx()));
  add(talksOpen(s), 'mediate', roomy, () => mediateCard(winCtx()));
  add(lostOpen(s), 'lost', idle, () => lostCard(winCtx()));
  add(fallenOpen(s), 'fallen', idle, () => fallenCard(winCtx()));
  add(captiveOpen(s), 'captive', idle, () => captiveCard(winCtx()));
  add(plotCard(s), 'plot', idle, () => plotCardHtml(winCtx()));
  add(!finaleEnd && finaleCardOpen(s), 'finale', roomy, () => finaleCard(winCtx()));
  add(s.dilemma, `dilemma:${s.dilemma?.kind}`, !tight || idle, dilemmaCard); // Handy: Wer eine Armee oder ein Land ansieht, bekommt sie nur als Zeile
  add(mottoOpen(s), 'year', idle, () => yearCard(winCtx(), fxText));
  add(answerOpen(s), 'answer', idle, () => answerCard(winCtx()));
  add(captureOpen(s), 'capture', idle, () => captureCard(winCtx()));
  add(mateDue(s), 'mate', idle, () => mateCard(winCtx()));
  add(afterOpen(s), 'aftermath', idle, () => aftermathCard(winCtx()));
  add(aimAsk(s) >= 0, 'warAim', idle, () => warAimCard(winCtx(), aimAsk(s)));
  add(openingDue(s) && !craneOpen(s), 'opening', idle, () => openingCard(winCtx()));
  add(raceRival(s) >= 0, 'race', idle, () => raceCard(winCtx()));
  add(caughtOpen(s), 'caught', idle, () => caughtCard(winCtx()));
  add(turnOpen(s), 'agent', idle, () => agentCard(winCtx()));
  add(affairOpen(s), 'affair', idle, () => affairCard(winCtx()));
  add(forgeOpen(s), 'forge', idle, () => forgeCard(winCtx()));
  add(spaceCardOpen(winCtx()), 'space', idle, () => spaceCard(winCtx()));
  add(polarCardOpen(winCtx()), 'polar', idle, () => polarCard(winCtx()));
  add(firmOpen(s), 'firm', idle, () => firmCard(winCtx()));
  add(frostOpen(s), 'frost', idle, () => frostCard(winCtx()));
  add(roadAsk(s) >= 0, 'road', idle, () => roadCard(winCtx()));
  add(coupNight(s), 'coupNight', roomy, () => coupNightCard(winCtx()));
  add(coupAsk(s), 'coup', idle, () => coupCard(winCtx()));
  { const um = upsetAsk(s); add(um, 'upset', idle, () => (um === 'won' ? upsetWonCard : upsetOutCard)(winCtx())); }
  add(regainOpen(s), 'regain', idle, () => regainCard(winCtx()));
  add(spoilsCut(s), 'splcut', idle, () => spoilsCutCard(winCtx()));
  add(givebackOpen(s), 'giveback', idle, () => givebackCard(winCtx()));
  add(ripeOpen(s), 'rgnchance', idle, () => ripeCard(winCtx()));
  add(amassOpen(s), 'amass', true, () => amassCard(winCtx()));
  add(tideOpen(s), 'tide', true, () => tideCard(winCtx()));
  add(napOpen(s), 'nap', roomy, () => napCard(winCtx()));
  add(phoenixOpen(s), 'phoenix', roomy, () => phoenixCard(winCtx()));
  add(nextOpen(s), 'nextdoor', roomy, () => nextCard(winCtx()));
  add(handsOpen(s), 'hands', idle, () => handsCard(winCtx()));
  add(goldenOpen(s), 'golden', idle, () => goldenCard(winCtx()));
  add(bubbleOpen(s), 'bubble', idle, () => bubbleCard(winCtx()));
  add(openPost(s), 'cabinet', idle, () => cabinetCard(winCtx()));
  add(pinchOpen(s), 'pinch', idle, () => pinchCard(winCtx()));
  add(squeezeAsk(s), 'squeeze', idle, () => squeezeCard(winCtx()));
  add(crisisOpen(s), 'crisis', idle, () => crisisCard(winCtx()));
  add(labOpen(s), 'lab', roomy, () => labCard(winCtx()));
  add(proxyOpen(s), 'proxy', roomy, () => proxyCard(winCtx()));
  add(courtOpen(s), 'stray', roomy, () => courtCard(winCtx()));
  add(heartsOpen(s), 'hearts', roomy, () => heartsCard(winCtx()));
  add(feudOpen(s), 'feud', roomy, () => feudCard(winCtx()));
  add(loomFoe(s) >= 0, 'loom', roomy, () => loomCard(winCtx()));
  add(summitOpen(s), 'summit', roomy, () => summitCard(winCtx()));
  add(chanceOpen(s), 'chance', roomy, () => chanceCard(winCtx()));
  add(promotion(s), 'career', idle, () => careerCard(winCtx()));
  add(loreDue(s), 'lore', idle, () => loreCard(winCtx()));
  add(campaignOn(s) && !s.vote!.shut, 'campaign', idle, () => campaignCard(winCtx()));
  return out;
}

/** Überschrift einer wartenden Karte. Dafür muss die Karte einmal gebaut werden, deshalb höchstens jede Sekunde neu. */
const titles = new Map<string, { at: number; text: string }>();
function waitTitle(c: Card, now: number): string {
  if (c.title) return esc(c.title);
  const old = titles.get(c.id);
  if (old && now - old.at < 1000) return old.text;
  const text = cardTitle(c.html());
  titles.set(c.id, { at: now, text });
  return text;
}

/** Karten ohne eigenes Ereignis, die beim ersten Erscheinen als Szene laufen: wer berichtet und, wo die Karte kein breites Bild hat, die Kulisse. */
const CARD_FILM: Record<string, ['emil' | 'otto' | 'mara', Shot?]> = {
  cabinet: ['mara'], affair: ['mara'], firm: ['emil'], squeeze: ['emil'], answer: ['mara'], aftermath: ['otto'], race: ['mara'], road: ['mara'], mate: ['emil'], fallen: ['otto'],
  career: ['otto', { k: 'topic', kind: 'medal' }], lore: ['otto'], opening: ['mara'], crisis: ['emil'], loom: ['emil'], feud: ['emil'], hearts: ['mara'], stray: ['mara'], proxy: ['emil'], lost: ['mara'], space: ['mara'], polar: ['mara'],
  call: ['otto', { k: 'scene', kind: 'land' }], ferry: ['otto', { k: 'scene', kind: 'strait' }], peril: ['otto', { k: 'scene', kind: 'fort' }], capture: ['otto', { k: 'scene', kind: 'land' }],
};
/** Karten, bei denen ein fremder Staatschef anruft. */
function callOf(id: string): [number, CallTone] | null {
  const [kind, what, from] = id.split(':');
  if (kind === 'offer') return [Number(from), what === 'peace' ? 'peace' : what === 'alliance' ? 'ally' : 'threat'];
  if (kind === 'ultimatum') return [s.ultimata?.find((u) => u.to === s.player)?.from ?? -1, 'threat'];
  const q = kind === 'yieldAsk' ? s.yieldAsk : kind === 'leagueAsk' ? s.leagueAsk : kind === 'woo' ? s.woo : kind === 'pleaAsk' ? s.pleaAsk : null;
  return q ? [q.from, kind === 'yieldAsk' ? 'yield' : kind === 'pleaAsk' ? 'help' : 'deal'] : null;
}
/** Kurzer Grund am Knopf „Unabhängigkeit garantieren“, falls es gerade nicht geht. */
function guardWhy(p: number, c: number): string {
  if (canGuarantee(s, p, c)) return '';
  const k = s.countries[c];
  const why = guaranteedBy(s, p).length >= MAX_GUARANTEES ? 'full' : k.overlord >= 0 ? 'vassal' : s.stats[c].cells >= s.stats[p].cells ? 'big' : '';
  return why && ` (${t('grw_' + why, { n: MAX_GUARANTEES })})`;
}
let lastCard = '';
function cardAsFilm(c: Card | null | undefined): void {
  const id = c?.id ?? ''; if (id === lastCard) return;
  lastCard = id; if (id) setBare(false, ui);
  const f = CARD_FILM[id], call = f ? null : callOf(id); if (!c || (!f && !call) || !filmMode || introOpen || gameOver || filmOpen() || sinceFilm() < ASK_GAP_MS) return;
  const film = call ? callFilm(studio, c.html(), ...call) : drawnFilm(id) ?? cardFilm(studio, c.html(), f[0], f[1], (q) => afterEnd(studio, q), id === 'aftermath' ? afterWall(studio) : undefined);
  if (film) queueMicrotask(() => { if (!filmOpen()) playFilm(film); });
}

/** Die offene Karte und darunter die Zeile mit allem, was noch wartet. */
let pileAll = false; // alles Wartende aufgeklappt
function cardPile(): { card: string; strip: string } {
  const now = performance.now();
  if (lastInput.day > s.day) lastInput.day = s.day; // neue oder ältere Partie geladen
  if (speed && !win && warAsk < 0 && (selected.size || view.selectedCountry >= 0) && lookedAway(now - lastInput.at, s.day - lastInput.day) && openCards().some((c) => !c.fits)) { selected.clear(); view.selectedCountry = -1; view.invalidate(); }
  if (warAsk >= 0) deck.show(`council:${warAsk}`, now); // selbst gerufen, also gleich zu sehen
  if (spoilsAsk(s)) deck.show('splask', now); // ebenso
  const phone = matchMedia('(max-width:640px)').matches, flat = matchMedia('(max-height:500px)').matches;
  const quiet = smallWar();
  const dealt = deck.deal(openCards(), now, s.day, !speed, quiet), open = dealt.open;
  const waiting = open ? dealt.waiting.filter((c) => !c.invite) : dealt.waiting; // unter einer Entscheidung stehen keine Einladungen
  cardAsFilm(open);
  let card = open?.html() ?? '';
  askHolds = !!open && !RUNNING.test(open.id) && answerable(card);
  // Verschwörung schon gesehen: bleibt als kleine Zeile, solange sie läuft
  if (!card && s.plot && s.player >= 0 && !gameOver && !plotCard(s)) card = plotCardHtml(winCtx(), true);
  const own = /^(council:|splask)/.test(open?.id ?? '') /* den Kriegsrat hat der Spieler selbst gerufen, da drängelt sich nichts dazwischen */, lead = !!open && open.id.startsWith('clash') && !!s.clash?.lead /* wer gerade selbst befehligt, braucht den Platz für „Angriff!“ */, max = own || lead ? 0 : flat || quiet || innerHeight <= 860 && (selected.size > 0 || view.selectedCountry >= 0) && !open || phone && (innerHeight <= 740 || open || selected.size > 0 || view.selectedCountry >= 0) ? 1 : open || phone ? 2 : 3; // Handy: unter einer Karte, neben Armee oder Land und auf kleinen Geräten nur eine Zeile, damit die Karte sichtbar bleibt
  const tiny = (phone ? innerHeight <= 740 : !flat && innerHeight <= 680) && !!open && !own; // kurzes Handy oder niedriges Fenster: Der Platz gehört den Antworten der Karte, für das Wartende reicht die Zahl
  const fun = !open && waiting.length > 0 && waiting.every((c) => c.invite); // nur Einladungen: nichts, was drängt
  const slim = (phone || flat) && !open && !pileAll && (selected.size > 0 || view.selectedCountry >= 0); // ein Land oder eine Armee braucht den Platz: Wartendes nur als eine Zeile
  if (fun && slim) return { card, strip: '' }; // Einladungen eilen nicht: Am Handy gehört der Platz dem Land oder der Armee, danach stehen sie wieder da
  const brief = tiny ? 0 : fun ? Math.min(max, 2) : max, more = !open && waiting.length > brief; // ohne offene Karte klappt ein Knopf alles Wartende auf
  if (!more) pileAll = false;
  const list = waiting.slice(0, pileAll ? undefined : brief).map((c) => `<button data-card="${esc(c.id)}"${c.urgent ? ' class="now"' : c.invite ? ' class="fun"' : ''}>${icon(c.urgent ? 'Bell' : c.invite ? 'Gift' : 'Hourglass')}<span>${waitTitle(c, now)}</span>${icon('ArrowRight')}</button>`).join('');
  const slow = open && !own && slowOn && (holding() ? speed > 0 : speed > 1 && deck.slow(now)) ? `<p>${icon('Hourglass')}${esc(t(holding() ? 'cardHold' : 'cardSlow'))}</p>` : '';
  const head = (tiny || lead) && !list && waiting.length ? `<b>${esc(waiting.length > 1 ? t('cardAlsoN', { n: waiting.length }) : t('cardAlso1'))}</b>` : list ? `<b>${esc(open && waiting.length > max ? t('cardAlsoN', { n: waiting.length }) : t(open ? 'cardAlso' : fun ? 'cardFun' : 'cardWaits'))}</b>${more ? `<button class="link pmore" data-a="pileMore" aria-expanded="${pileAll}">${esc(pileAll ? t('sit_less') : t('cardMore', { n: waiting.length - brief }))}</button>` : ''}` : '';
  const later = open && !own ? `<button class="link" data-a="cardLater">${esc(t('cardLater'))}</button>` : fun ? `<button class="link" data-a="cardNone">${esc(t('cardNone'))}</button>` : '', topic = open ? cardTopic(open.id, open.id in PLAY) : -1;
  const ask = topic >= 0 ? `<button class="link ask" data-a="help" data-v="${topic}">${icon('CircleQuestionMark')}${esc(t('cardHelp'))}</button>` : '';
  return { card, strip: head || slow || later || ask ? `<div class="pile${pileAll ? ' all' : slim && list ? ' slim' : ''}">${slow}<div>${head}<span class="grow"></span>${ask}${later}</div>${list}</div>` : '' };
}

// Karte mit Pfeiltasten, Plus und Minus bewegen
const keysHeld = new MapKeys();
const mapFree = (): boolean => !titleOpen && !win && !helpOpen && !savesOpen && !rankOpen && !soundOpen && !resultOpen && !poster && !document.body.classList.contains('filming');
function driveMap(ms: number): void {
  const q = keysHeld.step(Math.min(ms, 60)); // nach einem Aussetzer nicht springen
  if (!q) return;
  if (!mapFree()) { keysHeld.drop(); return; }
  const vp = view.viewport;
  vp.plugins.remove('animate');
  if (q.zoom !== 1) { vp.setZoom(vp.scale.x * q.zoom, true); (vp.plugins.get('clamp-zoom') as { clamp?: () => void } | null)?.clamp?.(); }
  if (q.dx || q.dy) vp.moveCenter(vp.center.x + q.dx / vp.scale.x, vp.center.y + q.dy / vp.scale.y);
}

// Wer mit der Tastatur spielt, landet nach dem Öffnen im Fenster und nach dem Schließen wieder auf dessen Knopf
let byKey = false, focusWin: WindowId | '' = '', focusLand = -1, focusBox = false, opener: [string, number] | null = null;
const openers = (a: string) => [...ui.querySelectorAll<HTMLElement>('[data-a]')].filter((x) => x.dataset.a === a && !x.closest('.saves'));
function followFocus(): void {
  const from = focusWin, land = focusLand, was = focusBox, box = soundOpen ? soundPanel : ui.querySelector<HTMLElement>('.saves');
  focusBox = !!box;
  focusWin = started ? win : ''; focusLand = started ? -1 : view.selectedCountry;
  if (!byKey) return;
  // Kampagne, Hilfe, Spielstände, Einstellungen und die übrigen Fenster aus dem Hauptmenü
  if (focusBox !== was) {
    const to = box ? (box.contains(document.activeElement) ? null : box.querySelector<HTMLElement>('button:not(:disabled)')) : opener && openers(opener[0])[opener[1]];
    if (!box) opener = null;
    to?.focus({ preventScroll: true });
    if (to) return;
  }
  const go = focusWin !== from ? (focusWin ? (['.win .pages button[aria-current="true"]', '.win .winbody button:not(:disabled)'].find((q) => ui.querySelector(q)) ?? '.win button') : `.dock button[data-v="${WINDOWS.indexOf(from as WindowId)}"]`) : focusLand !== land && focusLand >= 0 ? 'button[data-a="play"]' : '';
  if (go) ui.querySelector<HTMLElement>(go)?.focus({ preventScroll: true });
}
function render() {
  if (!s) return; // beim Start: Die Welt entsteht erst, das Menü steht schon
  view.invalidateArmies();
  if (soundOpen && (win || rankOpen || savesOpen || helpOpen)) { soundOpen = false; renderSound(); } // die Einstellungen lägen sonst über dem gerade geöffneten Fenster
  if (inLoop || day.busy) { fullDue = true; return; }
  if (uiHeld) { pending = 'full'; return; }
  fullDue = false; lastFull = lastPanel = performance.now();
  // Mit der Maus gedrückte Knöpfe geben den Fokus ab, sonst löst die Leertaste sie noch einmal aus
  const held = document.activeElement; if (held instanceof HTMLButtonElement && ui.contains(held) && !held.matches(':focus-visible')) held.blur();
  pruneSel();
  // Rollposition der Fenster über den Neuaufbau retten
  const scroll = ['.winbody', '.side', '.notes', '.helpbox'].map((q) => [q, ui.querySelector(q)?.scrollTop ?? 0] as const), jumpAt = ui.querySelector('.jump')?.scrollLeft ?? 0;
  const card = ui.querySelector('.offer:not(.fold)'), cardAt = card?.scrollTop ?? 0, cardName = card?.querySelector('b')?.textContent;
  const parts: string[] = [];
  if (introOpen && (gameOver || s.exile)) introOpen = false;
  if (introOpen) stepCoach();
  view.beacons = coachSpots();
  if (introOpen) { document.body.dataset.coach = COACH_STEPS[coachAt]; } else delete document.body.dataset.coach;
  syncTitle();
  if (!started || gameOver) setBare(false, ui);
  view.hideArmies = !started;
  if (!started && titleOpen) { parts.push(titleScreen()); if (arcadeOpen) parts.push(arcadeHtml(arcadeCtx())); } // eigenes Stück: So bleibt nach einem Abenteuer die Stelle in der Liste erhalten
  else parts.push(`<div class="top">${topBar()}</div>`);
  if (!started) { if (!titleOpen) parts.push(startPanel()); }
  else {
    if (hasDock()) parts.push(`<nav class="dock" aria-label="${esc(t('dock'))}">${dock()}</nav>`);
    if (win && hasDock()) parts.push(`<div class="win" role="dialog" data-w="${win}" aria-label="${esc(t('w_' + win))}">${windowHtml(win, winCtx(), pageOf[win])}</div>`);
    if (s.player < 0 && !gameOver) parts.push(reporterHtml());
    if (modeMenu) parts.push(modeMenuHtml());
    if (aim) parts.push(`<div class="offer aim" role="status">${icon('Crosshair')}${esc(t('aim', { w: t('k_' + aim) }))}<button data-a="aimOff">${esc(t('aimCancel'))}</button></div>`);
    // Während der Einführung wartet alles andere, auch die Lage mit ihren Vorschlägen
    const side = introOpen && (COACH_STEPS[coachAt] !== 'end' || matchMedia('(max-width:640px)').matches) && !selected.size && view.selectedCountry < 0 ? '' : sidePanel();
    const coach = introOpen ? coachHtml({ at: coachAt, fresh: coachAt !== coachSeen, done: coachWon && !coachLost, lost: coachLost, shown: coachShown && coachSpots().length > 0, name: name(s.player), touch: touchUI(), esc, icon: (n) => icon(n as keyof typeof ICONS), topic: helpIndex }) : '';
    coachSeen = introOpen ? coachAt : -1;
    if (coach) deck.clear();
    if (backOpen && (speed > 0 || introOpen || gameOver || s.player < 0)) backOpen = false;
    const pile = coach || backOpen ? { card: '', strip: '' } : cardPile(), strip = pile.strip; // Angebot oder Entscheidung, steht über dem Seitenpanel
    let card = backOpen ? backCard(winCtx(), rankOf(s.player), tidyPast(s.chronicle ?? []).slice(-3).reverse().map((x) => ({ day: x.day, cls: x.cls, text: logText(x) })), backFresh) : pile.card;
    if (coach && matchMedia('(max-width:640px)').matches) parts.push(coach); else card = coach + card;
    if (side || card || strip) parts.push(`<div class="right">${card}${strip}${side ? `<div class="side">${side}</div>` : ''}</div>`);
    if (rankOpen) parts.push(rankPanel());
    // Ein Tipp hat Zeit: Er wartet, solange eine Entscheidung offen ist, denn am Handy verdeckte er sie; ebenso die angetippte Armee oder das Land
    if (tipOpen && !introOpen && !gameOver && !s.exile && !pile.card && !pile.strip && !((selected.size || view.selectedCountry >= 0) && matchMedia('(max-width:640px)').matches) && (tipShown = true)) parts.push(`<div class="intro tipbox" role="note"><h2>${icon('Lightbulb')}${esc(t('tipTitle'))}</h2><p>${esc(t('tip_' + tipOpen))}</p><div class="row">${tipWin ? `<button data-a="tipGo">${icon(W_ICON[tipWin] as keyof typeof ICONS)}${esc(t('tipShow'))}</button>` : ''}<button data-a="tipOk" aria-pressed="true">${esc(t('introOk'))}</button></div></div>`);
    if (view.mode === 'diplomacy' && s.player >= 0) parts.push(diploLegend());
    else if (view.mode !== 'political' && view.mode !== 'diplomacy') parts.push(mapLegend());
    if (resultOpen && s.result && !gameOver) { if (!rankOpen) parts.push(resultPanel()); } // die Rangliste läge sonst unsichtbar dahinter
    else if (finaleEnd && !gameOver && s.player >= 0) parts.push(finalePanel(finaleEnd));
    if (logOpen && !gameOver && (log.length || pauseNote)) parts.push(logPanel());
    if (gameOver && !savesOpen) parts.push(overPanel());
  }
  if (savesOpen) parts.push(savesPanel());
  if (helpOpen) parts.push(helpHtml(helpCtx()));
  if (poster) parts.push(posterPanel());
  const look = ui.querySelector<HTMLInputElement>('[data-look]'), typing = !!look && document.activeElement === look;
  mount(ui, parts);
  if (look && modeMenu && !look.isConnected) { // Suchfeld neu entstanden: Text und Cursor mitnehmen
    const now = ui.querySelector<HTMLInputElement>('[data-look]');
    if (now) { now.value = lookQ; if (typing) now.focus(); }
  }
  // Ein anderes Fenster, ein anderer Hilfetext, Land, eine andere Auswahl oder ein Land nach Kriegserklärung und Frieden beginnt oben; sonst bleibt die Stelle erhalten
  const at: Record<string, string> = { '.helpbox': `${helpOpen ? helpTopic : ''}`, '.winbody': `${win}:${pageOf[win as keyof typeof pageOf] ?? ''}`, '.side': `${view.selectedCountry}:${selected.size > 0}:${s.player >= 0 && view.selectedCountry >= 0 && atWar(s, s.player, view.selectedCountry)}` };
  for (const [q, y] of scroll) { const el = ui.querySelector(q), same = !at[q] || at[q] === scrollOf[q]; if (el && (y || !same)) el.scrollTop = same ? y : 0; }
  Object.assign(scrollOf, at);
  if (win) { const j = ui.querySelector('.jump'); if (j) { j.scrollLeft = jumpAt; markJump(false); } }
  followFocus();
  const asked = markSure(ui, [...selected].join(), t('sure'), performance.now());
  if (asked) touched(ui, asked);
  // Offene Karte: Rollstand nur behalten, wenn es noch dieselbe ist
  if (cardAt) { const el = ui.querySelector('.offer:not(.fold)'); if (el) el.scrollTop = el.querySelector('b')?.textContent === cardName ? cardAt : 0; }
  if (topH) watchTop(); else syncTopHeight();
  insetMap();
  drawReplay();
}

/** Die Kopfzeile bricht in schmalen Fenstern um; Panels darunter richten sich nach ihrer echten Höhe (--topH). */
let topH = 0;
let pickW = innerWidth;
addEventListener('resize', () => {
  syncTopHeight();
  if (innerWidth === pickW) return;
  pickW = innerWidth;
  // Länderwahl nach dem Drehen: Weltkarte neu einpassen. Die Zeichenfläche folgt erst im nächsten Bild
  requestAnimationFrame(() => requestAnimationFrame(() => { if (!view?.viewport || started || titleOpen) return; insetMap(); view.showWorld(); }));
});
/** Im laufenden Spiel meldet der Browser selbst, wenn die Kopfzeile umbricht. Selbst messen hieße, die Seite mehrmals je Bild auszurechnen. */
const topSize = new ResizeObserver(() => syncTopHeight());
let topSeen: Element | null = null;
function watchTop() {
  const top = ui.querySelector('.top');
  if (top === topSeen) return;
  topSize.disconnect(); topSeen = top; if (top) topSize.observe(top);
}
function syncTopHeight() {
  const top = ui.querySelector('.top');
  // gemessen in Bildschirmpixeln; die Panels liegen im skalierten #ui, also zurückrechnen
  const h = top ? Math.round(top.getBoundingClientRect().bottom / uiz) + 10 : 64;
  if (h !== topH) { topH = h; document.documentElement.style.setProperty('--topH', h + 'px'); }
}

// Spielstände speichern das Länderkürzel; angezeigt wird der Name in der aktuellen Sprache.
function tagName(tag: string): string {
  if (!s) { const c = scn?.countries.find((x) => x.tag === tag); return c ? countryName({ tag, name: { de: c.de, en: c.en } }, lang()) : tag; } // das Menü steht schon, bevor die Welt fertig ist
  const c = s.countries.find((x) => x.tag === tag);
  return c ? countryName(c, lang()) : tag;
}

function savesPanel(): string {
  const when = (iso: string) => new Date(iso).toLocaleString(lang() === 'de' ? 'de-DE' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' });
  const items = saves.filter((e) => e.kind !== 'backup').map((e) => `<li class="savecard">${capitalThumb(s.countries.findIndex((c) => c.tag === e.player))}${flagHtml(s.countries.find((c) => c.tag === e.player) ?? { tag: '', color: [34, 54, 79] }, 'big')}<div><b>${esc(e.kind === 'auto' && e.player ? tagName(e.player) : e.name)}</b>
      <span class="hint">${esc(fdateIso(e.gameDate))}${e.kind === 'auto' ? ', ' + esc(t(e.game && saves.find((x) => x.kind === 'auto' && x.game === e.game) === e ? 'sav_last' : 'sav_auto')) : e.player && tagName(e.player) !== e.name ? ', ' + esc(tagName(e.player)) : ''}</span><small>${esc(t('savedAt', { x: when(e.savedAt), v: e.gameVersion }))}</small></div>
      <div class="row"><button data-a="load" data-id="${esc(e.id)}">${icon('FolderOpen')}${esc(t('load'))}</button>
      <button data-a="export" data-id="${esc(e.id)}" title="${esc(t('export'))}" aria-label="${esc(t('export'))}">${icon('Download')}</button>
      <button data-a="del" data-id="${esc(e.id)}" ${pendingDelete === e.id ? 'class="war"' : ''} aria-label="${esc(t('del'))}">${icon('Trash2')}${pendingDelete === e.id ? esc(t('delConfirm')) : ''}</button></div></li>`);
  return `<div class="saves" role="dialog" aria-label="${esc(t('saves'))}">
    <h2>${headArt('safe')}${icon('Save')}${esc(t('saves'))}<span class="grow"></span><button data-a="saves" aria-label="${esc(t('close'))}">${icon('X')}</button></h2>
    <div class="row acts">${started ? `<button data-a="save" aria-pressed="true">${icon('Save')}${esc(t('saveNow'))}</button>` : items.length ? '' : `<button data-a="titleNew" aria-pressed="true">${icon('Play')}${esc(t('newGame'))}</button>`}<button data-a="import">${icon('Upload')}${esc(t('import'))}</button>${started ? `${menuButton()}<button data-a="newGame" ${pendingNew ? 'class="war"' : ''}>${icon('RefreshCw')}${esc(t(pendingNew ? 'newGameConfirm' : 'newGame'))}</button>` : ''}${started && s.player >= 0 && !s.result && !gameOver ? `<button data-a="resign" ${pendingResign ? 'class="war"' : ''}>${icon('Flag')}${esc(t(pendingResign ? 'resignConfirm' : 'resign'))}</button>` : ''}</div>
    ${saveMsg ? `<p class="msg${[t('saved'), t('imported'), t('savingNow')].includes(saveMsg) ? '' : ' bad'}" role="status">${esc(saveMsg)}</p>` : ''}
    ${items.length ? `<ul>${items.join('')}</ul>` : `<p class="hint">${esc(t('noSaves'))} ${esc(t('noSavesHow', { x: t('import') }))}</p>`}
    <p class="hint">${esc(t('backupHint') + (touchUI() ? '' : ' ' + t('backupDrop')))}</p>
    <p class="hint">${esc(buildLabel())}</p></div>`;
}

// Das Klangmenü liegt außerhalb von #ui, damit Schieberegler beim Neuzeichnen nicht verloren gehen.
function renderSound() {
  soundPanel.hidden = !soundOpen;
  if (!soundOpen) return;
  soundPanel.setAttribute('aria-label', t('sound'));
  const st = audio.settings;
  const slider = (k: 'master' | 'music' | 'sfx' | 'ambient') => `<label><span>${esc(t('vol_' + k))}</span>
    <input type="range" name="${k}" min="0" max="100" step="5" value="${Math.round(st[k] * 100)}"><output>${Math.round(st[k] * 100)}</output></label>`;
  soundPanel.innerHTML = `<h2>${icon("Settings")}${esc(t("sound"))}<span class="grow"></span><button data-a="sound" aria-label="${esc(t('close'))}">${icon('X')}</button></h2>
    ${started ? `<div class="home">${menuButton()}<p class="hint">${esc(t('toMenuHint'))}${s.player >= 0 && speed > 0 ? ' ' + esc(t('set_hold')) : ''}</p></div>` : ''}${slider('master')}${slider('music')}<label class="hear"><span>${esc(t('hear'))}</span><select name="hear"><option value="">${esc(t('hear_auto'))}</option>${Object.values(PIECES).flat().map((q) => `<option value="${q.id}" ${q.id === audio.wished ? 'selected' : ''}>${esc(t('mu_' + q.id))}</option>`).join('')}</select></label>${slider('sfx')}${slider('ambient')}
    <label class="check"><input type="checkbox" name="muted" ${st.muted ? 'checked' : ''}><span>${esc(touchUI() ? t('mute').replace(/ \(.*\)$/, '') : t('mute'))}</span></label>
    ${canBuzz() ? `<label class="check"><input type="checkbox" name="buzz" ${buzzes() ? 'checked' : ''}><span>${esc(t('buzz'))}</span></label>` : ''}
    <div class="row"><button data-a="lang">${icon('Languages')}${esc(t('langHint'))}</button></div>
    <h3>${esc(t('uiScale'))}</h3>
    <div class="row">${UI_SCALES.filter((v) => v <= uiCap()).map((v) => `<button data-a="uiScale" data-v="${v}" aria-pressed="${v === uiz}">${Math.round(v * 100)}${percent()}</button>`).join('')}</div>
    <h3>${esc(t('gfx'))}</h3>
    <div class="row">${GFX_MODES.map((m) => `<button data-a="gfx" data-v="${m}" aria-pressed="${m === gfxMode()}">${esc(t('gfx_' + m))}</button>`).join('')}</div>
    ${gfxMode() === 'auto' && gfxLevel() < 2 ? `<p class="hint">${esc(t('gfxReduced'))}</p>` : ''}
    <label class="check"><input type="checkbox" name="night" ${nightOn ? 'checked' : ''}><span>${esc(t('nightMap'))}</span></label>
    <label class="check"><input type="checkbox" name="colorblind" ${colorblind ? 'checked' : ''}><span>${esc(t('colorblind'))}</span></label>
    <label class="check minionly"><input type="checkbox" name="mini" ${miniOn() ? 'checked' : ''}><span>${esc(t('mini_set'))}</span></label>
    <h3>${esc(t('films'))}</h3>
    <div class="row films">${([0, 1, 2] as const).map((v) => `<button data-a="films" data-v="${v}" aria-pressed="${v === filmMode}">${esc(t('films_' + v))}</button>`).join('')}</div>
    <p class="hint">${esc(t('films_t'))}</p>
    <h3>${esc(t('asks'))}</h3>
    <div class="row">${([0, 1, 2] as const).map((v) => `<button data-a="asks" data-v="${v}" aria-pressed="${v === askRate}">${esc(t('asks_' + v))}</button>`).join('')}</div>
    <p class="hint">${esc(t('asks_t', { d: ASK_GAPS[askRate], sec: CALM_MS[askRate] / 1000 }))}</p>
    <h3>${esc(t('nt_bell'))}</h3>
    <label class="check"><input type="checkbox" name="near" ${logNear ? 'checked' : ''}><span>${esc(t('logNear'))}</span></label>
    <h3>${esc(t('pauseTitle'))}</h3>
    ${PAUSE_KEYS.map((k) => `<label class="check"><input type="checkbox" name="pause_${k}" ${pauseOn[k] ? 'checked' : ''}><span>${esc(t('pause_' + k))}</span></label>`).join('')}
    <label class="check"><input type="checkbox" name="slow" ${slowOn ? 'checked' : ''}><span>${esc(t('slowOn'))}</span></label>`;
}

// Nur Werte nachziehen (z. B. nach Taste M), ohne die Regler neu zu bauen.
function syncSound() {
  if (!soundOpen) return;
  // Nur Ton: Alle anderen Schalter der Einstellungen haben keinen Regler neben sich
  const hear = soundPanel.querySelector('select'); if (hear) hear.value = audio.wished;
  for (const el of soundPanel.querySelectorAll('input')) {
    if (el.name === 'muted') el.checked = audio.settings.muted;
    else if (el.type === 'range') { el.value = String(Math.round(audio.settings[el.name as 'master' | 'music' | 'sfx' | 'ambient'] * 100)); el.nextElementSibling!.textContent = el.value; }
  }
}

/** Glocke in der Kopfleiste: öffnet die Meldungen und zeigt, wie viele wichtige noch nicht abgehakt sind. */
function bellButton(): string {
  const n = pinned(log).length, tip = esc(n ? t('nt_bellN', { n }) : t('nt_bell'));
  return `<button class="bell" data-a="notes" aria-pressed="${logOpen}" title="${tip}" aria-label="${tip}">${icon('Bell')}${n ? `<b class="count">${n}</b>` : ''}</button>`;
}

/** Meldungen in zwei Reitern: „Für dich“ mit dem Wichtigen zuerst, das bis zum Abhaken stehen bleibt, und „Welt“. */
function logPanel(): string {
  const watch = s.player < 0, world = watch || logWorld, pins = pinned(log);
  if (world) worldSeen = Math.max(worldSeen, log.find((x) => x.world)?.no ?? 0);
  const fresh = log.filter((x) => x.world && (x.no ?? 0) > worldSeen).length;
  const tab = (i: number, k: string, n: number) => `<button role="tab" data-a="noteTab" data-v="${i}" aria-selected="${logWorld === (i === 1)}">${esc(t(k))}${n ? ` <b class="count${i ? ' calm' : ''}">${n > 99 ? '99+' : n}</b>` : ''}</button>`;
  const head = watch ? `<h3>${esc(t('nt_world'))}</h3>` : `<div role="tablist">${tab(0, 'nt_mine', pins.length)}${tab(1, 'nt_world', fresh)}</div>`;
  const stop = pauseNote && speed === 0 && !gameOver ? `<div class="halt">${icon('Pause')}<span>${esc(t(pauseNote))}</span><button data-a="resume">${icon('Play')}${esc(t('nt_go'))}</button></div>` : '';
  const rows = logRows(log.filter((x) => !!x.world === world && !(x.pin && !world)));
  const top = world || !pins.length ? '' : `<div class="pins">${pins.length > 1 ? `<button class="link" data-a="noteAll">${icon('Check')}${esc(t('nt_all'))}</button>` : ''}${pins.map((l) => noteRow(l, logText(l), l.n ?? 1)).join('')}</div>`;
  return `<section class="log" aria-label="${esc(t('nt_bell'))}"><header>${head}<button data-a="notes" title="${esc(t('nt_hide'))}" aria-label="${esc(t('nt_hide'))}">${icon('X')}</button></header>${stop}<div class="notes">${top}${rows}${top || rows ? '' : `<p class="none">${esc(t(world ? 'nt_noneWorld' : 'nt_none'))}</p>`}</div></section>`;
}

const FRESH_MS = 2500;
/** Eine Meldung. Angeheftete haben einen Haken, neue leuchten kurz auf, auch über einen Neuaufbau hinweg. */
function noteRow(l: Note, text: string, n: number): string {
  const c = logTarget(l), age = performance.now() - (l.at ?? -FRESH_MS), glow = age < FRESH_MS;
  return `<p class="${l.cls}${glow ? ' fresh' : ''}"${glow ? ` style="animation-delay:-${Math.round(age)}ms"` : ''}${c >= 0 ? ` data-c="${c}" title="${esc(t('logJump'))}"` : ''}>${logFlag(l)}<span>${esc(text)}${n > 1 ? ` <b class="times">×${n}</b>` : ''}<small>${esc(fdate(l.day))}</small></span>${l.pin ? `<button data-a="noteOk" data-v="${l.no}" title="${esc(t('nt_ok'))}" aria-label="${esc(t('nt_ok'))}">${icon('Check')}</button>` : ''}</p>`;
}

/** Verlauf; gleichartige hintereinander (nur die Zahlen verschieden) stehen als eine Zeile mit Anzahl. */
function logRows(list: Note[]): string {
  const rows: { l: Note; text: string; same: string; n: number }[] = [];
  for (const l of list.slice(0, 60)) {
    const text = logText(l), same = l.key + l.cls + text.replace(/[\d.,]+/g, '#'), last = rows[rows.length - 1];
    if (last?.same === same) last.n++;
    else if (rows.push({ l, text, same, n: 1 }) > 30) break;
  }
  return rows.slice(0, 30).map(({ l, text, n }) => noteRow(l, text, n)).join('');
}

/** Flaggen der ein oder zwei Länder, um die es in einer Zeile geht; sonst das Zeichen des Weltrats oder die Weltkugel. */
function logFlag(l: Note): string {
  const ids = [...new Set(Object.values(l.ids))].filter((id) => s.countries[id]);
  if (!ids.length && l.cls && s.player >= 0) ids.push(s.player);
  if (!ids.length) return `<span class="flag sign">${icon(/^ev_(motion|passed|failed)$/.test(l.key) ? 'Vote' : 'Earth')}</span>`;
  return `<span class="who">${ids.slice(0, 2).map((id) => flagHtml(s.countries[id])).join('')}</span>`;
}

/** Land, zu dem ein Klick auf eine Meldung springt: das erste beteiligte fremde Land. */
function logTarget(l: Note): number {
  const ids = Object.values(l.ids);
  return ids.find((id) => id !== s.player && s.countries[id]?.alive) ?? ids.find((id) => s.countries[id]?.alive) ?? -1;
}

/** Länder, deren Geschehen den Spieler angeht: er selbst, Nachbarn, Partner, Gegner und die fünf Größten. */
function nearSet(p: number): Set<number> {
  const k = s.countries[p];
  const set = new Set<number>([p, ...s.stats[p].neighbors, ...alliesOf(s, p), ...vassalsOf(s, p), ...enemiesOf(s, p), ...guarantorsOf(s, p), ...guaranteedBy(s, p)]);
  if (k.overlord >= 0) set.add(k.overlord);
  for (const r of ranking(s).slice(0, 5)) set.add(r.id);
  return set;
}

/** Große Wendepunkte, die das Spielerland selbst betreffen, für die Chronik. */
function involves(e: GameEvent, p: number): boolean {
  if (e.type === 'stray') return true;
  if (e.type === 'mail') return true;
  if (e.type === 'hearts') return e.how !== 'world';
  switch (e.type) {
    case 'war': case 'peace': case 'allianceFormed': case 'allianceBroken': return e.a === p || e.b === p;
    case 'capital': case 'eliminated': return e.country === p || e.by === p;
    case 'vassalized': case 'independence': case 'annexed': return e.vassal === p || e.overlord === p;
    case 'coalition': return e.against === p;
    case 'revolt': return e.from === p;
    case 'guarantee': return e.by === p || e.of === p;
    case 'reparations': return e.from === p || e.to === p;
    case 'treaty': return e.by === p || e.on === p;
    case 'ambition': return e.phase !== 'offer';
    case 'nation': return e.crown;
    case 'saga': return e.how !== 'scene' && e.how !== 'task';
    case 'crisis': return true;
    case 'freed': return e.by === p || e.from === p;
    case 'ultimatum': return e.phase !== 'sent';
    case 'tribute': return (e.from === p || e.to === p) && e.paid;
    case 'project': return e.country === p && e.done;
    case 'wonder': return e.country === p && e.done;
    case 'cityTaken': case 'roleTaken': return e.by === p || e.from === p;
    case 'course': return e.country === p;
    case 'strike': return e.kind === 'nuke' && (e.by === p || e.on === p);
    case 'subsidy': return e.to === p || e.by === p;
    case 'quarter': case 'proxy': case 'corridor': case 'coal': case 'finale': case 'guest': case 'mole': case 'cipher': case 'kick': case 'feast': case 'outage': case 'blaze': case 'band': case 'fake': case 'rat': case 'lander': case 'tvduel': case 'lion': case 'crane': case 'balloon': case 'photo': case 'crest': case 'museum': case 'town': case 'salvo': case 'shred': case 'coon': case 'train': case 'boat': case 'cogs': case 'dog': case 'sock': case 'lamp': case 'quest': case 'sweep': case 'coin': case 'veil': case 'glyph': case 'raft': case 'quiz': case 'four': case 'floe': case 'still': case 'span': case 'curl': case 'egg': case 'gourd': case 'soda': case 'cargo': case 'cave': case 'fair': case 'junction': case 'pancake': case 'heist': case 'penpal': case 'speech': case 'showdown': case 'cold': case 'loom': case 'feud': case 'ferry': case 'peril': case 'pinch': case 'bubble': case 'captive': case 'deputy': case 'base': case 'polar': case 'ring': case 'frost': case 'found': case 'beach': case 'road': case 'wall': case 'strait': case 'mate': case 'scheme': case 'space': case 'firm': case 'vote': case 'talks': case 'lore': case 'forge': case 'rest': case 'convoy': case 'wedge': case 'squeeze': case 'drill': case 'year': case 'warAim': case 'aftermath': case 'answer': case 'promoted': case 'race': case 'racePush': case 'opening': case 'capture': case 'fame': case 'plot': case 'need': case 'cabinet': case 'agent': case 'clash': case 'chance': case 'summit': return true;
    case 'loan': return e.a === p || e.b === p;
    case 'call': case 'dry': case 'gavel': case 'giant': case 'cabal': case 'fall': case 'jab': case 'yoke': case 'fini': case 'thief': case 'judge': case 'baron': case 'clock': case 'tinker': case 'dragon': case 'house': case 'alien': case 'broker': case 'trick': case 'bazaar': case 'pirate': case 'meteor': case 'kessel': case 'last': case 'spoils': case 'giveback': case 'regain': case 'amass': case 'tide': case 'nap': case 'phoenix': case 'nextdoor': case 'hands': case 'storm': case 'grum': case 'oracle': case 'gears': case 'idea': case 'gazette': case 'voyage': case 'worldgames': case 'ladder': case 'liege': case 'warbond': case 'doze': case 'pactSwap': case 'joint': case 'coup': case 'upset': case 'golden': // eigene Zeile, damit sich gleichzeitige Änderungen nicht in die Quere kommen
    case 'victory': return true;
    case 'worldEvent': return e.on;
    default: return false;
  }
}
const CHRONICLE_MAX = 300;
function addChronicle(l: NonNullable<GameState['chronicle']>[number]) {
  // Verpasste Kleinigkeiten, Warnungen und Kasernenalltag gehören in die Meldungen, nicht in die Geschichte des Landes
  if (/^ev_(gu_left|sp_skip|call_start|rs_)/.test(l.key)) return;
  const c = (s.chronicle ??= []);
  // Koalitionen kommen oft in Wellen: nur die erste Meldung innerhalb von 60 Tagen festhalten
  if (l.key === 'ev_coalition' && c.some((x) => x.key === l.key && l.day - x.day < 60)) return;
  c.push(l);
  if (c.length > CHRONICLE_MAX) c.splice(0, c.length - CHRONICLE_MAX);
}

/** Chronik als Liste: am Ende der Partie von Anfang an erzählt, in der Rangliste das Neueste zuerst. */
function chronicleList(max: number, newest = false): string {
  const c = foldPast(tidyPast(s.chronicle ?? []));
  if (!c.length) return '';
  const part = c.slice(-max); if (newest) part.reverse();
  const rows = part.map((l) => `<li class="${l.cls}"><span>${esc(fdate(l.day))}</span>${logFlag(l)}<em>${esc(logText(l))}${l.times > 1 ? ` <b>×${l.times}</b>` : ''}</em></li>`).join('');
  return `<div class="chron"><h3>${esc(t('chronicle'))}</h3><ol>${rows}</ol></div>`;
}

/** Textbaustein im Protokoll: Schlüssel, „city:<Nr>“, „motion:<Art>:<Land>“ oder eine Zahl. Bleibt so in beiden Sprachen lesbar. */
function keyText(k: string, gold?: number): string {
  if (k.startsWith('city:')) return cityName(s, Number(k.slice(5)), lang());
  if (k.startsWith('motion:')) { const [, kind, target] = k.split(':'); return motionName(kind, Number(target), name); }
  if (k.startsWith('treaty:')) return treatyLog(winCtx(), k);
  if (k.startsWith('ach:')) return k.slice(4).split('|').map((x) => t('a_' + x)).join(', ');
  if (k.startsWith('saga:')) { const [, id, opt] = k.split(':'); return s.saga ? sagaPick(winCtx(), id, Number(opt)) : ''; }
  if (k.startsWith('day:')) return fdate(Number(k.slice(4)));
  return /^\d+$/.test(k) ? k : t(k, gold === undefined ? {} : { v: fmt(gold) });
}

function logText(l: Note): string {
  const o: Record<string, string> = {};
  for (const k in l.ids) o[k] = name(l.ids[k]);
  for (const k in l.keys) o[k] = keyText(l.keys[k], l.gold);
  if (l.list) o.allies = l.list.map(name).join(', ');
  if (l.gold !== undefined) o.gold = fmt(l.gold);
  const why = l.keys?.why;
  return t(l.key, o) + (why ? ' ' + (why.startsWith('fgt_') ? t('bwl_won', { w: t(why) }) : t(why)) : '');
}

/** Aktualisiert Leiste und Seitenpanel, aber nur, wenn sich ihr Inhalt wirklich geändert hat. */
function renderDynamic() {
  if (uiHeld) { if (!pending) pending = 'dynamic'; return; }
  if (inLoop || day.busy) return; // am Ende des Tages
  pruneSel();
  const set = (q: string, html: () => string) => { const el = ui.querySelector(q); if (!el || !patch(el, html())) return false; touched(ui, el); return true; };
  // Im laufenden Spiel zählt oben jeder Tag; die Fenster darunter sind teuer und folgen einige Male je Sekunde
  const now = performance.now(), all = speed === 0 || now - lastPanel > 300;
  set('.top', topBar);
  if (!all) return;
  lastPanel = now;
  set('.dock', dock);
  if (win) set('.win', () => windowHtml(win as WindowId, winCtx(), pageOf[win as WindowId]));
  set('.side', sidePanel);
  watchTop();
}

const hasDock = () => started && s.player >= 0 && !gameOver && !!s.cities && s.countries[s.player].alive;
function dock(): string {
  return WINDOWS.map((w, i) => { const tip = esc(`${t('w_' + w)} (F${i + 1})`); return `<button data-a="win" data-v="${i}" aria-pressed="${win === w}" title="${tip}" aria-label="${tip}">${icon(W_ICON[w] as keyof typeof ICONS)}<span>${esc(t('dk_' + w))}</span>${windowAlert(w, s) ? '<i class="dot"></i>' : ''}</button>`; }).join('');
}
/** Treffer der Suche; ohne Suchtext leer, dann stehen darunter die Kartenansichten. */
function lookList(): string {
  if (!lookQ.trim()) return '';
  const lands = lookup(s, lang(), lookQ), topics = lookQ.trim().length > (lands.length ? 3 : 2) ? findHelp(lookQ).slice(0, lands.length ? 2 : 4) : [];
  const asks = topics.map((i) => `<li><button data-a="help" data-v="${i}">${icon('CircleQuestionMark')}<span>${esc(HELP[i].cat === 'ask' ? `${t('he_c_ask').replace(/ ?…$/, '')} ${HELP[i][lang()][0].replace(/^(…|\.\.\.) ?/, '')}` : HELP[i][lang()][0])}<small>${esc(t('mapq_help'))}</small></span></button></li>`).join('');
  return lands.map((h) => { const c = h.land ? h.i : s.owner[s.cities![h.i].cell]; return `<li><button data-a="${h.land ? 'lookLand' : 'lookCity'}" data-v="${h.i}">${c >= 0 && s.countries[c] ? flagHtml(s.countries[c], 'big') : icon('MapPin')}<span>${esc(h.name)}${h.land ? '' : `<small>${esc(c >= 0 && s.countries[c] ? t('mapq_city', { c: name(c) }) : t('mapq_town'))}</small>`}</span></button></li>`; }).join('') + asks || `<li><p>${esc(t('mapq_none'))}</p></li>`;
}
/** Suche mit G, Schrägstrich oder der Lupe: Menü öffnen und gleich lostippen. */
function openLookup() { win = ''; lookQ = ''; modeMenu = true; render(); ui.querySelector<HTMLInputElement>('[data-look]')?.focus(); }
function modeMenuHtml(): string {
  return `<div class="modes" role="menu"><label class="find">${icon('Search')}<input type="search" data-look enterkeyhint="search" autocomplete="off" placeholder="${esc(t('mapq_find'))}" aria-label="${esc(t('mapq_find'))}"></label><ul class="maphits">${lookList()}</ul><b>${esc(t('mapMode'))}${touchUI() ? '' : ' (L)'}</b>${MAP_MODES.map((m, i) => (((m === 'diplomacy' || m === 'might') && s.player < 0) || (!s.cities && m !== 'political' && m !== 'diplomacy') ? '' : `<button data-a="mapMode" data-v="${i}" aria-pressed="${view.mode === m}"><img alt="" src="${mapThumb(s, m, { look: modeLook, relief: RELIEF_COLORS, res: RES_COLORS })}">${esc(t('mm_' + m))}</button>`)).join('')}<button class="baregate" data-a="bare">${icon('Eye')}<span>${esc(t('bare'))}${touchUI() ? '' : ' (K)'}<small>${esc(t('bareHint'))}</small></span></button></div>`;
}
/** Farbverlauf von niedrig bis hoch, darauf die Fahnen des eigenen und des gewählten Landes. */
function heatLegend(mode: 'stability' | 'tech'): string {
  const heat = heatOf(s, mode), pick = view.selectedCountry, who = [...new Set([s.player, pick])].filter((c) => c >= 0 && s.countries[c]?.alive);
  const val = (c: number) => (mode === 'tech' ? s.countries[c].techs?.length ?? 0 : Math.round(s.countries[c].stab ?? 60));
  const pins = who.map((c) => `<i style="left:${(heat[c] * 100).toFixed(1)}%">${flagHtml(s.countries[c])}</i>`).join('');
  return `<div class="legend range" role="note"><b>${esc(t('mm_' + mode))}</b><div class="scale" style="background:linear-gradient(90deg,${HEAT.map((c) => rgb([...c])).join(',')})">${pins}</div><small>${esc(t('mm_low'))}</small><small>${esc(t('mm_high'))}</small>${who.map((c) => `<span>${flagHtml(s.countries[c])}${esc(name(c))} <em>${val(c)}</em></span>`).join('')}</div>`;
}
/** Legende der neuen Kartenansichten. */
function mapLegend(): string {
  const chip = (c: readonly number[], text: string) => `<span><span class="flag" style="background:${rgb([...c])}"></span>${esc(text)}</span>`;
  if (view.mode === 'stability' || view.mode === 'tech') return heatLegend(view.mode);
  if (view.mode === 'might') return s.player < 0 ? '' : `<div class="legend" role="note"><b>${esc(t('mm_might'))}</b>${[0, 1, 2, 3, 4, -1, -2].map((g) => chip(mightTint(g), g < 0 ? t(g === -1 ? 'mgt_you' : 'mgt_friend') : t('mgt_' + g))).join('')}<small>${esc(t('mgt_note'))}</small></div>`;
  // Rohstoffe mit denselben Zeichen wie auf der Karte, dahinter die eigenen Vorkommen
  const mine = (i: number) => (s.player < 0 ? '' : ` <em>${(s.deposits ?? []).filter(([r, cell]) => r === i && s.owner[cell] === s.player).length}</em>`);
  const body = view.mode === 'terrain' ? RELIEF_COLORS.map((c, i) => chip(c, t('relief_' + i))).join('')
    : view.mode === 'resources' ? RES_COLORS.map((c, i) => `<span><i class="gem g${i}" style="background:${rgb([...c])}"></i>${esc(t('res_' + i))}${mine(i)}</span>`).join('') + (s.player < 0 ? '' : `<small>${esc(t('mm_mine'))}</small>`)
    : leagueColors(s).map((c, i) => chip(c, blocOf(s, i) >= 0 ? t(blocOf(s, i) ? 'co_east' : 'co_west') : t('lgName', { c: name(s.leagues![i].members[0]) }))).join('') || `<small>${esc(t('lgNone'))}</small>`;
  // Wer noch in keinem Bund ist, kommt von hier direkt zum Gründen
  const go = view.mode === 'leagues' && hasDock() && !leagueOf(s, s.player) ? `<button data-a="win" data-v="${WINDOWS.indexOf('council')}" data-p="union">${esc(t('lgStart'))}</button>` : '';
  return `<div class="legend" role="note"><b>${esc(t(view.mode === 'leagues' && s.cold ? 'co_blocs' : 'mm_' + view.mode))}</b>${body}${go}</div>`;
}

function topBar(): string {
  const p = s.player;
  const sp = SPEEDS.map((_, i) => { const tip = esc(i === 0 ? t('pauseKey') : t('speedKey', { n: i, days: SPEEDS[i] })); return `<button data-a="speed" data-v="${i}" aria-pressed="${speed === i}" title="${tip}" aria-label="${tip}">${i === 0 ? icon('Pause') : (i === 1 ? icon('Play') : icon('FastForward')) + SPEED_LABELS[i]}</button>`; }).join('');
  let who = '', stats = '';
  if (p >= 0 && !s.countries[p].alive) {
    const c = s.countries[p];
    who = `${flagHtml(c, 'big')}<b>${esc(countryName(c, lang()))}</b>${s.exile ? ` <small class="hint">${esc(t('exile'))}</small>` : ' ✝'}`;
    // Gold bezahlt im Exil jeden Schritt, der Rückhalt entscheidet über die Heimkehr
    if (s.exile) stats = ([['Coins', fmt(c.treasury), 'gold'], ['Heart', `${Math.floor(s.exile.support)}/${EXILE_RISE}`, 'support'], ['Swords', String(s.exile.arms), 'arms']] as const).map(([i, v, k]) => `<span class="stat" title="${esc(t('sl_' + k + (k === 'gold' ? '' : '_t')))}">${icon(i)}<b>${v}</b><small>${esc(t('sl_' + k))}</small></span>`).join('');
  } else if (p >= 0) {
    const c = s.countries[p], st = s.stats[p], full = dayNet(s, p), net = full - (s.fillPay ?? 0), filling = net < 0 && full > 0, cap = (k: string) => `<small>${esc(t('sl_' + k))}</small>`;
    const armyBtn = c.alive && st.armies > 0
      ? `<button class="stat" data-a="all" title="${esc(t('selectAll'))}" aria-label="${esc(t('selectAll'))}">${icon('Shield')}<b>${fmt(st.armyStrength)}</b>${cap('army')}</button>`
      : `<span class="stat" title="${esc(t('army'))}">${icon('Shield')}<b>${fmt(st.armyStrength)}</b>${cap('army')}</span>`;
    who = `<button class="link" data-a="pick" data-v="${p}" title="${esc(t('you'))}">${flagHtml(c, 'big')}<b>${esc(countryName(c, lang()))}</b></button>${c.overlord >= 0 ? `<button class="link liegetag" data-a="pick" data-v="${c.overlord}" title="${esc(t('vassalHint', { o: name(c.overlord) }))}">${esc(t('st_isVassal'))}${flagHtml(s.countries[c.overlord])}</button>` : ''}${goalChip(true)}`;
    stats = `${s.cities && c.alive ? `<button class="stat" data-a="budget" title="${esc(t('gold'))}. ${filling ? `${esc(t('goldFill', { v: `+${fmt(full)}` }))} ` : ''}${esc(t('lg_open'))}" aria-label="${esc(t('lg_open'))}">` : `<span class="stat" title="${esc(t('gold'))}">`}${icon('Coins')}<b>${fmt(c.treasury >= 10 ? Math.floor(c.treasury) : c.treasury)}</b><i class="${net >= 0 ? 'good' : filling ? '' : 'bad'}">${net >= 0 ? '+' : ''}${fmt(net)}</i>${cap('gold')}</${s.cities && c.alive ? 'button' : 'span'}>
      <button class="stat" data-a="help" data-v="${helpIndex('men')}" title="${esc(t('manpower'))}" aria-label="${esc(t('manpower'))}">${icon('Users')}<b>${fmt(c.manpower)}</b>${cap('men')}</button>
      ${armyBtn}${s.cities ? `<button class="stat${(c.stab ?? 60) < 40 ? ' low' : ''}" data-a="win" data-v="3" title="${esc(t('stab'))}" aria-label="${esc(t('stab'))}">${icon('Heart')}<b>${Math.round(c.stab ?? 60)}</b>${cap('stab')}</button>` : ''}${goalChip()}`;
  } else who = `<img src="./logo/meridian-icon-hell.svg" alt="" class="mark"><b>Meridian</b>`;
  const clock = started ? `<span class="date">${esc(fdate())}</span><span class="speed">${sp}</span>` : '';
  return `<div class="who">${started ? '' : `<button data-a="title" aria-label="${esc(t('back'))}" title="${esc(t('back'))}">${icon('ArrowLeft')}</button>`}${who}</div><div class="stats">${stats}</div><div class="clock">${clock}</div>
    <div class="tools">${updateButton()}${started ? `${bellButton()}<button class="wideonly" data-a="lookup" title="${esc(t('mapq_find'))} (G)" aria-label="${esc(t('mapq_find'))}">${icon('Search')}</button><button data-a="modeMenu" aria-pressed="${modeMenu || view.mode !== 'political'}" title="${esc(t('mapMode'))} (L)" aria-label="${esc(t('mapMode'))}">${icon('Layers')}</button><button data-a="rank" aria-pressed="${rankOpen}" title="${esc(t('ranking'))}" aria-label="${esc(t('ranking'))}">${icon('Trophy')}</button>` : ''}<button class="ask" data-a="${helpOpen ? 'helpOff' : 'help'}" data-v="${win ? helpIndex(WIN_TOPIC[win]) : -1}" aria-pressed="${helpOpen}" title="${esc(t('he_title'))} (?)" aria-label="${esc(t('he_title'))}">${icon('CircleQuestionMark')}</button><button data-a="saves" aria-pressed="${savesOpen}" title="${esc(t('saves'))}" aria-label="${esc(t('saves'))}">${icon('Save')}</button><button data-a="sound" aria-pressed="${soundOpen}" title="${esc(t('sound'))} (M)" aria-label="${esc(t('sound'))}">${icon(audio.settings.muted ? 'VolumeX' : 'Settings')}</button><button class="lng" data-a="lang" title="${esc(t('langHint'))}">${esc(t('lang'))}</button></div>`;
}

function updateButton(): string {
  if (!update) return '';
  const tip = esc(t('updateHint', { version: update.version, build: update.build }));
  return `<button class="update" data-a="update" aria-pressed="true" title="${tip}" aria-label="${tip}" ${updating ? 'disabled' : ''}>${icon('RefreshCw')}${esc(t(updating ? 'updating' : 'updateNow'))}</button>`;
}

function buildLabel(): string {
  const d = BUILD_TIME ? new Date(BUILD_TIME).toLocaleDateString(lang() === 'de' ? 'de-DE' : 'en-GB', { dateStyle: 'medium' }) : '';
  return t('versionInfo', { version: GAME_VERSION, build: BUILD_ID }) + (d ? ` · ${d}` : '');
}

// Länder, die sich für den Einstieg eignen: groß, reich, wenige starke Nachbarn
const EASY_TAGS = ['DEU', 'US1', 'BRA', 'JPN', 'AU1'];

/** Grobe Schwierigkeit eines Landes: eigenes Einkommen gegen den stärksten Landnachbarn. */
function difficulty(c: number): 'easy' | 'medium' | 'hard' {
  const own = s.stats[c].income;
  let strongest = 0;
  for (const n of s.stats[c].neighbors) if (s.countries[n].alive) strongest = Math.max(strongest, s.stats[n].income);
  const r = own / Math.max(0.01, strongest);
  return r >= 1.2 ? 'easy' : r >= 0.25 ? 'medium' : 'hard';
}

/** Startet die Kampagne mit dem gewählten Land. */
function beginSaga(tag: string): void {
  const n = createGame(scn, (Date.now() % 1e9) | 0, { mode: 'modern' });
  if (!startSaga(n, tag)) return;
  n.saga!.known = knownSides(seenEnds());
  n.history = [n.day, n.stats[n.player].cells, Math.round(n.stats[n.player].income * 100), Math.round(n.stats[n.player].armyStrength / 1000)];
  s = n; day.drop(); n.settings.aiSkill = skill;
  sagaPickOpen = titleOpen = newsOpen = resultOpen = gameOver = newBest = false; finaleEnd = '';
  started = true; speed = 0; if (!introSeen()) startCoach();
  view.invalidate(); focusCountry(n.player); playOpening();
}
/** Startet eine vorbereitete Partie. */
function beginChallenge(id: string | undefined): void {
  if (!id) return;
  const n = createGame(scn, isDay(id) ? daySeed(id) : (Date.now() % 1e9) | 0, { mode: challengeDef(id)?.mode ?? 'modern' });
  if (!startChallenge(n, id)) return;
  s = n; day.drop(); n.settings.aiSkill = skill;
  chalOpen = arcadeOpen = titleOpen = newsOpen = resultOpen = gameOver = newBest = false; finaleEnd = '';
  started = true; speed = 0; if (!introSeen()) startCoach();
  view.invalidate(); focusCountry(n.player); playOpening();
}

const tagFlag = (tag: string): string => { const i = sagaCountry(s, tag); return i >= 0 ? flagHtml(s.countries[i], 'big') : ''; };
/** Startbildschirm: Logo und Menü vor den Kriegsszenen (render/scenes.ts). */
const wordmark = () => `<header><img src="./logo/meridian-icon-hell.svg" alt=""><h1>Meridian</h1><p>${esc(t('tagline'))}</p></header>`;
/** Startbildschirm ohne Menü: während die Welt lädt oder wenn das Laden scheitert. */
function waitScreen(body: string): string { return `<div class="title wait">${wordmark()}${body}</div>`; }
function titleScreen(): string {
  const last = saves.filter((e) => e.kind !== 'backup').sort((a, b) => b.savedAt.localeCompare(a.savedAt))[0];
  const item = (a: string, label: string, sub = '', attr = '') => `<li><button data-a="${a}" ${attr}><b>${esc(label)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</button></li>`;
  const half = (a: string, label: string, attr = '') => `<li class="half"><button data-a="${a}" ${attr}><b>${esc(label)}</b></button></li>`; // Nebensachen stehen zu zweit, damit das Menü auf einen Laptop passt
  return `<div class="title">${wordmark()}
    <ul>${last ? item('load', t('continue'), `${last.player ? tagName(last.player) + ', ' : ''}${fdateIso(last.gameDate)}`, `data-id="${esc(last.id)}"`) : ''}
    ${item('saga', t('sg_menu'), sagaSub())}${item('titleNew', t('newGame'), t('newGameSub'))}${item('chal', t('ch_day'), daySub(tagName))}${item('chal', t('chTitle'), t('chSub'), 'data-v="1"')}${item('arcade', t('arc_t'), t('arc_s', { n: DRILL_IDS.length }))}${item('watch', t('watch'), t('watchSub'))}${half('help', t('he_title'), 'data-v="-1"')}${half('saves', t('loadGame'))}${half('sound', t('sound'))}${half('news', t('newsTitle'))}</ul>
    <footer><button class="link" data-a="lang">${icon('Languages')}${esc(t('langHint'))}</button><span>${esc(t('versionShort', { version: GAME_VERSION }))}</span>${updateButton()}</footer></div>
    ${sagaPickOpen ? sagaStart({ esc, icon: (n) => icon(n as keyof typeof ICONS), country: tagName, flag: tagFlag, tags: s.countries.filter((k) => k.alive).map((k) => k.tag), tag: sagaTag, skill, chapters: chapterRow(), album: albumHtml(sagaAlbum, sagaPage, { tag: sagaTag, color: s.countries.find((k) => k.tag === sagaTag)?.color ?? [90, 110, 140] }, esc, (n) => icon(n as keyof typeof ICONS)) }) : ''}${chalOpen ? challengeList({ esc, icon: (n) => icon(n as keyof typeof ICONS), country: tagName, date: fdateIso, flag: tagFlag }) : ''}${newsOpen ? `<div class="saves news" role="dialog"><h2>${icon('Lightbulb')}${esc(t('newsTitle'))}<span class="grow"></span><button data-a="newsOk" aria-label="${esc(t('close'))}">${icon('X')}</button></h2><ul>${newsList(esc)}</ul></div>` : ''}`;
}

const capitalThumb = (c: number): string => (c < 0 || !s.cities ? '' : capitalPic(s, c));
const pickRow = (i: number): string => `<li><button data-a="pick" data-v="${i}">${capitalThumb(i)}${flagHtml(s.countries[i], 'big')}<b>${esc(name(i))}</b><small>${esc(fmt(s.stats[i].pop))}<br>${esc(t('perDay', { v: fmt(s.stats[i].income) }))}</small></button></li>`;

/** Ländersuche der Länderwahl: tauscht nur die Liste aus, damit das Suchfeld den Fokus behält. Akzente und Groß- und Kleinschreibung zählen nicht. */
function findLand(input: HTMLInputElement): void {
  const plain = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), q = plain(input.value.trim());
  if (!q) { render(); ui.querySelector<HTMLInputElement>('[data-find]')?.focus(); return; }
  const hits = s.countries.filter((c) => c.alive).map((c) => ({ i: c.id, at: plain(name(c.id)).indexOf(q) })).filter((x) => x.at >= 0)
    .sort((a, b) => a.at - b.at || s.stats[b.i].pop - s.stats[a.i].pop).slice(0, 6);
  const box = input.closest('.start')!;
  box.querySelector('h3')!.textContent = t(hits.length ? 'findHits' : 'findNone');
  touched(ui, box);
  box.querySelector('.picks')!.innerHTML = hits.map((x) => pickRow(x.i)).join('');
}

/** Länderwahl: Vorschläge, dann Steckbrief des gewählten Landes mit Szenario, Ziel und Schwierigkeit. */
function startPanel(): string {
  const c = view.selectedCountry;
  if (c < 0) {
    const easy = EASY_TAGS.map((tag) => s.countries.findIndex((k) => k.tag === tag && k.alive)).filter((i) => i >= 0);
    return `<div class="start"><h2>${esc(t('pickTitle'))}</h2><p>${esc(t(touchUI() ? 'startHelpT' : 'pick'))}</p>
      <label class="find">${icon('Search')}<input type="search" data-find enterkeyhint="search" autocomplete="off" placeholder="${esc(t('findLand'))}" aria-label="${esc(t('findLand'))}"></label>
      <h3>${esc(t('easyPick'))}</h3><ul class="picks">${easy.map(pickRow).join('')}<li class="any"><button data-a="random">${icon('RefreshCw')}${esc(t('randomPick'))}</button></li></ul></div>`;
  }
  const d = difficulty(c), st = s.stats[c], at = s.cities?.findIndex((x) => x.cell === s.countries[c].capital) ?? -1, home = s.cities?.[at];
  const view1 = home ? `<figure class="home">${cityView(home, harborCell(s, at) >= 0, '', { snow: snowy(s, home.cell) })}<figcaption>${esc(home[lang()])}</figcaption></figure>` : '';
  return `<div class="start">${view1}<h2>${flagHtml(s.countries[c], 'huge')}<span>${esc(name(c))}<b class="diff ${d}">${esc(t('diff_' + d))}</b></span></h2>
    <dl class="facts"><div><dt>${esc(t('pop'))}</dt><dd>${fmt(st.pop)}</dd></div><div><dt>${esc(t('income'))}</dt><dd>${fmt(st.income)}</dd></div><div><dt>${esc(t(st.neighbors.length === 1 ? 'one_neighbor' : 'neighbors'))}</dt><dd>${st.neighbors.length}</dd></div></dl>
    <div class="opts">${goalPicker(c)}</div><div class="row cta"><button data-a="play" data-v="${c}" aria-pressed="true">${icon('Play')}${esc(t('play', { name: name(c) }))}</button></div></div>`;
}

/** Bildkachel zum Aufstellen einer Gattung: Bild, Name und Preis. */
/** Grund am grauen Knopf, wenn nur das Gold fehlt (siehe ui/why.ts). */
const lack = (cost: number): string => { const have = s.countries[s.player].treasury; return have < cost ? ` data-why="${esc(t('why_gold', { v: fmt(cost >= 10 ? Math.ceil(cost) : cost), have: fmt(have >= 10 ? Math.floor(have) : Math.max(0, have)) }))}"` : ''; };
function warWhy(p: number, c: number): string {
  return t('why_' + (s.countries[p].overlord >= 0 ? 'vassal' : isNeutral(s, p) ? 'neutral' : hasTruce(s, p, c) ? 'truce' : linked(s, p, c) ? 'linked' : gearPeace(s) ? 'dove' : 'war'), { c: name(c) });
}
const raiseTile = (art: string, attr: string, label: string, cost: string, note = '') => `<button ${attr}>${artHtml(art)}<b>${esc(label)}</b><small>${cost ? `${icon('Coins')}${esc(cost)}` : esc(note)}</small></button>`;
const raiseBlock = (p: number) => `<h3>${esc(t('raiseArmy'))}</h3><div class="raise">${recruitButton(p)}${kindButtons(p)}${mercButton(p)}</div><p class="hint">${esc(t('raise_pay', { v: fmt(unitPay(s, p, 'inf', Math.min(ARMY_SIZE, Math.max(MIN_RECRUIT, s.countries[p].manpower)))) }))}</p>`;

/** Knopf „Armee aufstellen“ mit Kosten; der Tooltip nennt den laufenden Unterhalt der neuen Armee. */
function recruitButton(p: number): string {
  const size = Math.min(ARMY_SIZE, Math.max(0, Math.floor(s.countries[p].manpower)));
  const upkeep = unitPay(s, p, 'inf', Math.max(size, 2000));
  const few = s.countries[p].manpower < MIN_RECRUIT, blocked = few || (capitalBesieged(s, p) && recruitCell(s, p) < 0);
  const tip = few ? t('ev_recruitFailed_manpower') : blocked ? t('ev_recruitFailed_besieged') : t('recruitHint', { men: fmt(size), upkeep: fmt(upkeep) }) + (capitalBesieged(s, p) ? ' ' + t('recruitElsewhere') : '');
  return raiseTile('inf', `data-a="recruit" ${few ? 'class="few" ' : ''}${blocked ? 'disabled' : ''} title="${esc(tip)}"`, t('u_inf'), few ? '' : fmt(recruitCost(s, p, size || ARMY_SIZE)), t('bb_men'));
}

/** Weitere Truppengattungen, sobald ihre Technologie erforscht ist. */
function kindButtons(p: number): string {
  if (!s.cities) return '';
  const size = Math.min(ARMY_SIZE, Math.max(0, Math.floor(s.countries[p].manpower))) || ARMY_SIZE;
  return UNIT_KINDS.map((u: UnitKind, i) => {
    if (u === 'inf' || unitWhy(s, u)) return '';
    const cost = recruitCost(s, p, size, u), few = s.countries[p].manpower < MIN_RECRUIT;
    return raiseTile(u, `data-a="recruitKind" data-v="${i}" ${few ? 'class="few" ' : ''}${few || s.countries[p].treasury < cost ? 'disabled' : ''}${few ? '' : lack(cost)} title="${esc(t(few ? 'ev_recruitFailed_manpower' : 'ud_' + u))}"`, t('u_' + u), few ? '' : fmt(cost), t('bb_men'));
  }).join('');
}

const allFleet = (list: GameState['armies']): boolean => list.length > 0 && list.every((a) => a.kind === 'fleet');
const selWord = (list: GameState['armies']): string => (allFleet(list) ? (list.length === 1 ? 'selFleet1' : 'selFleets') : list.length === 1 ? 'selArmy1' : 'selArmies');
/** Ausgewählte Truppen nach Gattung im Bild, mit Stärke und Moral; darunter laufende Gefechte. */
function troopStrip(list: GameState['armies']): string {
  const meter = (v: number, cls: string, tip: string) => `<span class="bar ${cls}" title="${esc(tip)}"><i style="width:${Math.round(Math.max(0, Math.min(1, v)) * 100)}%"></i></span>`;
  const kinds = (['inf', 'mtn', 'art', 'tank', 'fleet'] as const).map((k) => ({ k, a: list.filter((x) => (x.kind ?? 'inf') === k) })).filter((x) => x.a.length);
  const rows = kinds.map(({ k, a }) => {
    const men = a.reduce((x, y) => x + y.strength, 0), mor = a.reduce((x, y) => x + y.morale * y.strength, 0) / Math.max(1, men);
    return `<li>${artHtml(k)}<span class="grow"><b>${a.length > 1 ? `${a.length} × ` : ''}${esc(t('u_' + k))}</b><small>${kinds.length > 1 ? esc(fmt(men)) : esc(t(k === 'fleet' ? 'trCrew' : 'trMen', { n: fmt(men) }))}${kinds.length > 1 ? '' : `, ${esc(t('trMorale', { n: Math.round(mor * 100) }))}`}</small>${meter(mor, mor >= 0.6 ? 'ok' : mor >= 0.3 ? '' : 'low', t('trMorale', { n: Math.round(mor * 100) }))}</span></li>`;
  }).join('');
  // Gegner in Reichweite der kämpfenden Armeen, je Land zusammengefasst
  const near = (a: number, b: number) => { const dx = Math.abs((a % s.W) - (b % s.W)); return Math.min(dx, s.W - dx) <= 1 && Math.abs(Math.floor(a / s.W) - Math.floor(b / s.W)) <= 1; };
  const fighting = list.filter((a) => a.battle && !a.retreating);
  const foes = new Map<number, { us: number; them: number }>();
  if (fighting.length) for (const c of enemiesOf(s, list[0].owner)) {
    const them = s.armies.filter((b) => b.owner === c && b.battle && fighting.some((a) => near(a.cell, b.cell)));
    if (them.length) foes.set(c, { us: fighting.filter((a) => them.some((b) => near(a.cell, b.cell))).reduce((x, a) => x + a.strength, 0), them: them.reduce((x, a) => x + a.strength, 0) });
  }
  const fights = [...foes].map(([c, v]) => `<div class="clash"><span>${flagHtml(s.countries[list[0].owner])}${esc(fmt(v.us))}</span><b>${esc(t('trClash', { c: name(c) }))}</b><span>${esc(fmt(v.them))}${flagHtml(s.countries[c])}</span><i class="tug"><i style="width:${Math.round((v.us / Math.max(1, v.us + v.them)) * 100)}%"></i></i></div>`).join('');
  return `<ul class="troops${kinds.length > 1 ? ' many' : ''}">${rows}</ul>${fights}${fighting.length && list[0].owner === s.player ? fightHtml(fighting) : ''}`;
}
/** Wie das Gefecht steht: wer wohl zuerst weicht, Verluste am Tag und was den Ausschlag gibt. */
function fightHtml(list: GameState['armies']): string {
  const x = fightInfo(s, new Set(list.map((a) => a.id)));
  if (!x) return '';
  const word = courseOf(x);
  const men = (v: number) => (v < 0.5 ? '0' : fmt(v));
  return `<div class="course ${word}"><b>${esc(t('fgt_' + word))}</b><small>${esc(t('fgt_loss', { a: men(x.take), b: men(x.deal) }))}</small>${x.why.length ? `<ul>${x.why.slice(0, 5).map(({ k, v }) => `<li class="${v > 1 ? 'good' : 'bad'}" title="${esc(t(`fgt_${k}_t`))}">${icon(v > 1 ? 'ArrowUp' : 'ArrowDown')}${esc(t(`fgt_${k}`))}</li>`).join('')}</ul>` : ''}</div>`;
}

/** Nächste Stadt desselben Landes, höchstens so viele Felder entfernt. */
function cityBy(cell: number, far: number) {
  let best: NonNullable<GameState['cities']>[number] | undefined, d = far;
  for (const c of s.cities ?? []) if (s.owner[c.cell] === s.owner[cell]) { const g = gap(c.cell, cell); if (g < d) { d = g; best = c; } }
  return best;
}
/** Wohin die gewählten Armeen marschieren und wann sie da sind. */
function marchLine(list: GameState['armies']): string {
  const way = list.slice(0, 40).filter((a) => a.owner === s.player && !a.retreating && !a.rest).flatMap((a) => { const m = marchDays(s, a); return m ? [{ ...m, a }] : []; });
  if (!way.length) return '';
  const last = way.reduce((x, y) => (y.days > x.days ? y : x)), same = way.length === list.length && way.every((x) => gap(x.to, last.to) < 3);
  const key = way.length === 1 ? 'mrs_one' : same ? 'mrs_all' : 'mrs_many', o = s.owner[last.to];
  const text = t(key, { w: cityBy(last.to, 5)?.[lang()] ?? (o < s.countries.length ? name(o) : t('sea')), k: way.length, n: last.days, date: fdate(s.day + last.days) });
  return `<button class="march" data-a="goCell" data-v="${last.to}" title="${esc(t('mrs_go'))}">${icon('Flag')}<span>${esc(text)}${way.some((x) => x.a.battle) ? ' ' + esc(t('mrs_fight')) : way.some((x) => x.hostile) ? ' ' + esc(t('mrs_foe')) : ''}</span></button>`;
}
/** Gattung, Erfahrung und General einer einzelnen gewählten Armee. */
function armyExtra(a: GameState['armies'][number]): string {
  const g = a.gen;
  return `<dl class="xp"><dt>${esc(t('xp'))}</dt><dd>${Math.round((a.xp ?? 0) * 100)}${percent()}</dd><span class="bar"><i style="width:${Math.round((a.xp ?? 0) * 100)}%"></i></span></dl>${loreLine(winCtx(), a)}${g ? `<div class="genline">${portraitHtml(g.name, g.trait, generalLevel(g.xp))}<span><b>${esc(g.name)}</b><small>${esc(talents(g))}, ${esc(t('genLevel', { n: generalLevel(g.xp) }))}</small><small class="good">${esc(gifts(g).join(', '))}</small></span></div>` : generalPicker(winCtx(), a.id)}`;
}

/** Söldner: ohne Rekruten, teuer in Anwerbung und Unterhalt. */
function mercButton(p: number): string {
  const cost = mercCost(s, p), n = mercsAvailable(s, p);
  const tip = `${t('mercHint')} ${t('mercsLeft', { n, max: MERC_POOL })}${n < MERC_POOL ? ' ' + t('mercsNext', { date: fdate(nextMercDay(s, p)) }) : ''}`;
  return raiseTile('merc', `data-a="mercs" ${n >= 1 && s.countries[p].treasury >= cost ? '' : 'disabled'}${n >= 1 ? lack(cost) : ''} title="${esc(tip)}"`, t('u_merc'), n < 1 ? '' : fmt(cost), n < 1 ? t('raiseFrom', { date: fdate(nextMercDay(s, p)) }) : '');
}

/** Aufschlüsselung des Einkommens für den Tooltip. */
function incomeTip(c: number): string {
  const st = s.stats[c], k = s.countries[c];
  const base = st.cells > st.occupied ? BASE_INCOME * k.costFactor : 0;
  const other = st.incOther ?? 0, loan = creditsOf(s, c).reduce((x, l) => x + l.pay, 0);
  const parts = [t('inc_core', { v: fmt(st.income - other - base - loan) })];
  if (loan > 0.005) parts.push(t('inc_loan', { v: fmt(loan) }));
  if (other > 0.005) parts.push(t('inc_other', { v: fmt(other) }));
  if (base > 0) parts.push(t('inc_base', { v: fmt(base) }));
  if ((k.invested ?? 0) > 0) parts.push(t('inc_invest', { n: k.invested ?? 0 }));
  const wf = worldIncomeFactor(s, c);
  if (wf !== 1) parts.push(t('inc_world', { v: (wf > 1 ? '+' : '−') + Math.round(Math.abs(wf - 1) * 100) }));
  return parts.join(' · ');
}

/** Aufschlüsselung des Unterhalts für den Tooltip. */
function upkeepTip(c: number): string {
  const st = s.stats[c];
  const admin = st.admin ?? 0, merc = st.upMerc ?? 0, weary = st.weary ?? 0, loan = debtsOf(s, c).reduce((x, l) => x + l.pay, 0);
  const parts = [t('up_army', { v: fmt(st.upkeep - admin - weary - loan) })];
  if (merc > 0) parts.push(t('up_merc', { v: fmt(merc) }));
  if (admin > 0.005) parts.push(t('up_admin', { v: fmt(admin) }));
  if (weary > 0.005) parts.push(t('up_weary', { v: fmt(weary) }));
  if (loan > 0.005) parts.push(t('up_loan', { v: fmt(loan) }));
  return parts.join(' · ');
}

/** Ein Satz, warum ein Land ein Bündnis annehmen oder ablehnen würde. */
function allyWhy(a: AllianceAnswer): string {
  const n = Math.round(a.rel), rel = n < 0 ? `−${-n}` : n;
  if (a.ok) return a.why === 'relation' ? t('allyYesRel', { rel }) : t('allyYesThreat', { rel, name: name(a.threat) });
  switch (a.why) {
    case 'threat': return t('allyNoThreat');
    case 'full': return t('allyNoFull', { n: a.need });
    case 'fullSelf': return t('allyNoFullSelf', { n: a.need });
    case 'relation': return t('allyNoRel', { rel, need: a.need });
    default: return '';
  }
}

/** „Wirtschaft ausbauen“: +10 % Einkommen gegen Gold, mit Wartezeit. */
function investButton(p: number): string {
  const k = s.countries[p];
  const wait = (k.nextInvest ?? 0) > s.day;
  const label = wait ? esc(t('investWait', { date: fdate(k.nextInvest) })) : `<span>${esc(t('invest'))}<small>${esc(t('investGain', { cost: fmt(Math.ceil(investCost(s, p))) }))}</small></span>`;
  return `<button data-a="invest" ${canInvest(s, p) ? '' : 'disabled'}${wait ? '' : lack(investCost(s, p))} title="${esc(t('investHint', { n: k.invested ?? 0 }))}">${icon('Coins')}${label}</button>`;
}

/** „Moral stärken“: nur sichtbar, solange es Kriegsmüdigkeit gibt. */
function rallyButton(p: number): string {
  const k = s.countries[p];
  if ((k.weary ?? 0) < 0.05) return '';
  const wait = (k.nextRally ?? 0) > s.day;
  const label = wait ? t('rallyWait', { date: fdate(k.nextRally!) }) : t('rally', { cost: fmt(rallyCost(s, p)) });
  return `<button data-a="rally" ${canRally(s, p) ? '' : 'disabled'}${wait ? '' : lack(rallyCost(s, p))} title="${esc(t('rallyHint'))}">${icon('Flag')}${esc(label)}</button>`;
}

/** Großprojekte: aufklappbare Liste im eigenen Panel. */
function projectList(p: number): string {
  const k = s.countries[p];
  const head = `<button class="fold" data-a="projects" aria-expanded="${projOpen}" title="${esc(t('projHint'))}">${icon('Landmark')}${esc(t('projects', { n: k.projects?.length ?? 0 }))}</button>`;
  if (!projOpen) return `<div class="row">${head}</div>`;
  const all = PROJECTS.every((id) => hasProject(s, p, id));
  const tiles = PROJECTS.map((id, i) => {
    const done = hasProject(s, p, id), now = k.building?.id === id;
    const text = now ? t('projUntil', { date: fdate(k.building!.done) }) : t('projd_' + id);
    return `<button data-a="build" data-v="${i}" class="${done ? 'done' : now ? 'now' : ''}" ${canBuild(s, p, id) ? '' : 'disabled'}${done || now ? '' : k.building ? ` data-why="${esc(t('projBusy'))}"` : lack(projectCost(s, p))} title="${esc(done ? t('projDone') : t('projd_' + id))}">${planHtml('proj_' + id)}<b>${done ? '✓ ' : ''}${esc(t('proj_' + id))}</b><small>${esc(text)}</small></button>`;
  }).join('');
  return `<div class="row">${head}</div>${all ? '' : `<p class="hint">${esc(k.building ? t('projBusy') : t('projCost', { cost: fmt(projectCost(s, p)) }))}</p>`}<div class="raise gens works">${tiles}</div>`;
}

/** Für gewählte Armeen im Krieg: gezielt gegen einen Feind selbstständig vorrücken. */
function focusRow(list: { focus?: number; auto?: boolean }[]): string {
  const p = s.player;
  const foes = enemiesOf(s, p).slice(0, 4);
  if (!foes.length) return '';
  return `<div class="row foes">${foes.map((e) => `<button data-a="focus" data-v="${e}" aria-pressed="${list.every((a) => a.auto && a.focus === e)}" title="${esc(t('focusHint'))}">${flagHtml(s.countries[e])}<span>${esc(t('focus', { c: name(e) }))}</span></button>`).join('')}</div>`;
}

/** Militärische Stärke eines Landes im Vergleich zu dir, als Wort statt einer Kennzahl. */
function strengthWord(c: number, p: number): string {
  const mine = s.stats[p].armyStrength * s.countries[p].tech + s.countries[p].manpower * 0.3;
  const theirs = s.stats[c].armyStrength * s.countries[c].tech + s.countries[c].manpower * 0.3;
  const r = theirs / Math.max(1, mine);
  return r < 0.4 ? 'str_muchWeaker' : r < 0.8 ? 'str_weaker' : r <= 1.25 ? 'str_equal' : r <= 2.5 ? 'str_stronger' : 'str_muchStronger';
}

/** Ansicht der Hauptstadt über dem Landesnamen; steht der Feind davor, zeigt sie die Belagerung. */
function capitalView(c: number): string {
  const k = s.countries[c], i = k.alive ? s.cities?.findIndex((x) => x.cell === k.capital) ?? -1 : -1, x = s.cities?.[i];
  if (!x || s.owner[x.cell] !== c) {
    // Sitz verloren: die größte besetzte Stadt des Landes, brennend, mit der Flagge des Besatzers
    const lost = started ? s.cities!.reduce((b, q, j) => (s.core[q.cell] === c && s.owner[q.cell] !== c && s.owner[q.cell] < s.countries.length && (b < 0 || q.pop > s.cities![b].pop) ? j : b), -1) : -1, q = s.cities?.[lost];
    return q ? `<figure class="capital lost">${cityView(q, harborCell(s, lost) >= 0, '', { snow: snowy(s, q.cell), fire: k.alive, siege: k.alive })}<figcaption>${flagHtml(s.countries[s.owner[q.cell]])}${esc(t('cap_lost', { city: q[lang()], c: name(s.owner[q.cell]) }))}</figcaption></figure>` : '';
  }
  return `<figure class="capital">${cityView(x, harborCell(s, i) >= 0, '', { snow: snowy(s, x.cell), siege: started && capitalBesieged(s, c) })}<figcaption>${esc(x[lang()])}</figcaption></figure>`;
}

/** Waage der Kräfte rund um die gewählten Armeen, sobald ein Feind in der Nähe steht. */
function oddsHtml(list: GameState['armies']): string {
  const x = list[0].owner === s.player ? odds(s, list) : null;
  if (!x) return '';
  const q = x.own / Math.max(1, x.own + x.their), word = q > 0.6 ? 'od_good' : q < 0.4 ? 'od_bad' : 'od_even';
  return `<div class="clash odds" title="${esc(t('od_hint'))}"><span>${flagHtml(s.countries[s.player])}${esc(fmt(x.own))}</span><b>${esc(t(word))}</b><span>${esc(fmt(x.their))}${flagHtml(s.countries[x.foe])}</span><i class="tug"><i style="width:${Math.round(q * 100)}%"></i></i>${x.friends ? `<small>${esc(t('od_friends', { v: fmt(x.friends) }))}</small>` : ''}</div>`;
}
/** Beim Blättern bleibt neben dem Schließen stehen, um welches Land oder welche Armeen es geht. */
function sideName(): string {
  const c = view.selectedCountry, list = c < 0 && selected.size ? s.armies.filter((a) => selected.has(a.id)) : [];
  if (c < 0 && !list.length) return s.player < 0 ? '' : `<span class="sidename" aria-hidden="true"><b>${esc(t('situation'))}</b></span>`;
  return `<span class="sidename" aria-hidden="true">${flagHtml(s.countries[c < 0 ? list[0].owner : c])}<b>${esc(c < 0 ? t(selWord(list), { n: list.length }) : name(c))}</b></span>`;
}

function sidePanel(): string {
  const p = s.player;
  const out: string[] = [];
  if (gameOver) return '';
  if (!selected.size) addArmies = false;
  if (view.selectedCountry < 0 && sideMin[selected.size ? 'army' : 'sit']) return `<button class="sidemin" data-a="sideMin" aria-pressed="true" title="${esc(t('panelShow'))}">${icon('Plus')}</button><h2>${esc(selected.size ? t(selWord(s.armies.filter((a) => selected.has(a.id))), { n: selected.size }) : t('situation'))}</h2>`;
  out.push(`<button class="sidemin" data-a="sideMin" aria-pressed="false" title="${esc(t(view.selectedCountry >= 0 ? 'panelClose' : 'panelHide'))}">${icon('X')}${sideName()}</button>`);
  const list = s.armies.filter((a) => selected.has(a.id));
  if (list.length && p >= 0) {
    const men = list.reduce((x, a) => x + a.strength, 0), extra = s.cities && list.length === 1 && list[0].owner === p ? armyExtra(list[0]) : '', way = marchLine(list); // mit Befehl zählt das Ziel mehr als der Bedienhinweis
    out.push(`<h2 class="land">${flagHtml(s.countries[list[0].owner], 'huge')}<span>${esc(t(allFleet(list) ? 'trCrew' : 'trMen', { n: fmt(men) }))}<small>${esc(t(selWord(list), { n: list.length }))}</small></span></h2>${speed === 0 && list.some((a) => a.owner === p && a.path.length) ? goHint() : ''}${way && !addArmies ? '' : `<p class="hint">${esc(t(addArmies ? 'sqd_more_s' : (allFleet(list) ? 'fleetHint' : 'armyHint') + (touchUI() ? 'T' : '')))} ${allFleet(list) ? `<button class="link" data-a="help" data-v="${helpIndex('fleet')}">${esc(t('he_more'))}</button>` : ''}</p>`}${way}${siegeLine(list)}${troopStrip(list)}${oddsHtml(list)}
      <div class="row"><button data-a="auto" aria-pressed="${list.every((a) => a.auto)}" title="${esc(t(allFleet(list) ? 'autoFleetHint' : 'autoHint'))}">${icon(allFleet(list) ? 'Ship' : 'Swords')}${esc(t(allFleet(list) ? 'autoFleet' : 'auto'))}</button>${restButton(winCtx(), list)}</div>
      <div class="row acts">${([['merge', 'Combine', list.length < 2], ['split', 'Split'], ['stop', 'Hand'], ['disband', 'UserX'], ['deselect', 'X']] as const).map(([a, ic, off]) => `<button data-a="${a}" ${off ? `disabled data-why="${esc(t('why_merge'))}"` : ''} title="${esc(t('tip_' + a))}">${icon(ic)}<span>${esc(t(a))}</span></button>`).join('')}</div>${list[0].owner === p ? squads() : ''}${focusRow(list)}${list.every((a) => a.kind === 'fleet') || enemiesOf(s, p).length ? frontPanel(winCtx(), list) + extra : extra + frontPanel(winCtx(), list)}`);
  }
  const c = view.selectedCountry;
  if (c < 0 && list.length) out.push(landSays(-1));
  if (c < 0 && s.exile) return out.join('') + exileHtml(winCtx());
  if (c >= 0) {
    const k = s.countries[c], st = s.stats[c];
    out.push(`${capitalView(c)}<h2 class="land">${flagHtml(k, 'huge')}<span>${esc(countryName(k, lang()))}${k.alive ? `<small>${esc(t('rankOf', { n: rankOf(c) }))}</small>` : ''}</span></h2>
      ${k.alive ? landFacts(c) : ''}`);
    if (!k.alive) out.push(`<p class="hint">${esc(t(s.owner[s.countries[c].capital] === s.player ? 'goneMine' : 'gone'))}</p>${unrestHint(c)}`);
    else if (started && p >= 0) {
      if (c === p) out.push(`${raiseBlock(p)}<div class="row">${s.armies.some((x) => x.owner === p) ? `<button data-a="all">${esc(t('selectAll'))}</button>` : ''}${investButton(p)}${rallyButton(p)}</div>${projectList(p)}`);
      else {
        // Ein laufendes Kriegsziel steht oben, die Auswahl erst unter „Alle Armeen gegen …“ und „Frieden anbieten“
        const aim = warAimPanel(winCtx(), c), runs = aim.includes('waraim now');
        out.push(runs ? aim : '', ...treatyFirst(peacePanel(winCtx(), c), vassalPanel(winCtx(), c) + diploButtons(c)), runs ? '' : aim, frontAgainst(winCtx(), c), landSays(c));
      }
    } else if (started) out.push(`<div class="row take"><button data-a="takeOver" data-v="${c}" aria-pressed="true">${icon('Crown')}${esc(t('wt_take', { c: name(c) }))}</button></div><p class="hint">${esc(t('wt_takeHint'))}</p>`);
    if (k.alive) out.push(`<h3 class="more">${esc(t('details'))}</h3><dl>
      ${c === p && (st.integrating ?? 0) > 0 ? `<dt title="${esc(t('integrHint'))}">${esc(t('integr'))}</dt><dd title="${esc(t('integrHint'))}">${Math.round((st.integration ?? 0) * 100)}${percent()}</dd>` : ''}
      ${c === p ? `<dt title="${esc(upkeepTip(c))}">${esc(t('upkeep'))}</dt><dd class="${st.upkeep > st.income ? 'bad' : ''}" title="${esc(upkeepTip(c))}">${fmt(st.upkeep)}</dd>` : ''}
      ${(k.weary ?? 0) >= 0.01 ? `<dt title="${esc(t('wearyHint'))}">${esc(t('weary'))}</dt><dd class="${(k.weary ?? 0) > 0.5 ? 'bad' : ''}" title="${esc(t('wearyHint'))}">${Math.round((k.weary ?? 0) * 100)}${percent()}</dd>` : ''}
      ${diploRows(c)}${p >= 0 ? treatyRows(winCtx(), c) : ''}${countryRows(winCtx(), c)}</dl>${c === p ? historyChart() : ''}`);
  } else if (started && p < 0) out.push(watchHtml(winCtx()));
  else if (started && !selected.size) {
    out.push(situation());
    out.push(waysHtml(winCtx(), offers.filter((x) => x.kind === 'peace').map((x) => x.from)), tricksHtml(winCtx()), ideasHtml(winCtx()), warList(), clockHtml(winCtx(), leaping));
    out.push(armyList());
    out.push(`${raiseBlock(p)}<div class="row">${s.armies.some((x) => x.owner === p) ? `<button data-a="all">${esc(t('selectAll'))}</button>` : ''}${investButton(p)}${rallyButton(p)}<button data-a="help" data-v="${helpIndex('controls')}">${icon('CircleQuestionMark')}${esc(t('controls'))}</button></div>`);
  }
  return linkTerms(out.join(''), esc);
}

// ---------- Diplomatie und Siegziele ----------

const names = (ids: number[]) => (ids.length ? ids.map(name).join(', ') : t('none'));
const relCls = (r: number) => (r >= 25 ? 'good' : r <= -25 ? 'bad' : '');

/** Ein Wort zur Zahl, damit die Kriegsbilanz auch ohne Erklärung verständlich ist. */
const warWord = (v: number) => (v >= VASSAL_DEMAND_SCORE * 100 ? 'ws_4' : v >= 8 ? 'ws_3' : v > -8 ? 'ws_2' : v > -40 ? 'ws_1' : 'ws_0');
/** Kriegsbilanz gegen ein Land: positiv heißt, du gewinnst. Ab +0,5 nimmt die KI eine Unterwerfung an. */
function warRow(c: number): string {
  const w = findWar(s, s.player, c);
  if (!w) return '';
  const v = warScore(s, w, s.player);
  const full = Math.round(v * 100), sign = full > 0 ? '+' : full < 0 ? '−' : '';
  const why = warWhyKeys(s, w, s.player), line = (k: 'good' | 'bad') => (why[k].length ? `<p class="wwhy"><b class="${k}">${esc(t('ww_' + k))}</b> ${esc(why[k].map((x) => t(x)).join(', '))}</p>` : '');
  const n = Math.max(-100, Math.min(100, full)), cls = full >= 8 ? 'good' : full <= -8 ? 'bad' : '';
  return `<div class="rel tug" title="${esc(t('warScoreHint'))}"><span>${esc(t('warScore'))}</span><b class="${cls}">${esc(t(warWord(full)))} (${sign}${Math.abs(n)})</b><i class="${v < 0 ? 'bad' : 'good'}"><u style="left:${n < 0 ? 50 + n / 2 : 50}%;width:${Math.abs(n) / 2}%"></u></i><small>${esc(t('warScoreMark'))}</small></div>${line('good')}${line('bad')}`;
}

/** Übersicht der eigenen Kriege mit Bilanz; ein Klick auf den Namen wählt das Land. */
function diploLegend(): string {
  const keys = ['me', 'vassal', 'overlord', 'ally', 'truce', 'war', 'good', 'neutral', 'bad'] as const;
  return `<div class="legend" role="note"><b>${esc(t('diploMap'))}</b>${keys.map((k) => `<span><span class="flag" style="background:${rgb([...DIPLO[k]])}"></span>${esc(t('dl_' + k))}</span>`).join('')}</div>`;
}

/** „Lage“: die wichtigsten Probleme und Gelegenheiten auf einen Blick, mit Sprung zum betroffenen Land. */
/** Für ein erobertes Land: wie lange es noch unruhig ist und ob ein Aufstand angekündigt ist. */
function unrestHint(c: number): string {
  const k = s.countries[c];
  if (k.fellOn === undefined || s.day - k.fellOn >= INTEGRATE_DAYS) return '';
  if ((k.unrestUntil ?? -1) > s.day && k.unrestFrom !== undefined) {
    const have = garrison(s, c, k.unrestFrom), need = ARMY_SIZE * UNREST_GARRISON;
    return `<p class="hint bad">${esc(t(k.unrestFrom === s.player ? 'unrestMine' : 'unrestPending', { from: name(k.unrestFrom), date: fdate(k.unrestUntil ?? 0) }))}</p>
      <p class="hint ${have >= need ? 'good' : 'bad'}">${esc(t(k.unrestFrom !== s.player ? 'unrestGarrison' : have >= need ? 'unrestSafe' : 'unrestLack', { have: fmt(have), need: fmt(need) }))}</p>`;
  }
  return `<p class="hint">${esc(t(s.owner[k.capital] === s.player ? 'calmMine' : 'unrestCalm', { date: fdate(k.fellOn + INTEGRATE_DAYS) }))}</p>`;
}

let moreSit = false; // ganze Liste der Lage zeigen
let moves: { s: GameState; day: number; n: number; guard: Move | null; strike: Move | null } | null = null;
/** Vorschläge für den nächsten Zug, höchstens einmal am Tag und nach jedem Befehl neu gerechnet. */
function warMoves(): { guard: Move | null; strike: Move | null } {
  const n = s.armies.reduce((v, a) => v + (a.owner === s.player && a.next >= 0 ? a.id + 1 : 0), s.armies.length);
  if (!moves || moves.s !== s || moves.day !== s.day || moves.n !== n) moves = { s, day: s.day, n, guard: bestGuard(s), strike: bestStrike(s) };
  return moves;
}

// Die Lage prüft das ganze Land auf Vorschläge. Läuft die Zeit, reicht das einmal je Sekunde; nach jeder Handlung und in der Pause gilt sofort der neue Stand.
const SIT_MS = 1000;
let sitSeen: { s: GameState; at: number; key: string; html: string } | null = null;
/** Kurze Quittung über der „Lage“, verschwindet von selbst. */
let sitDone = '', sitDoneTill = 0;
function quit(text: string): void {
  sitDone = text; sitDoneTill = performance.now() + DONE_MS; render();
  window.setTimeout(() => { if (performance.now() >= sitDoneTill) { sitDone = ''; render(); } }, DONE_MS + 50);
}
/** Antwort des Landes am unteren Rand seines Feldes: Am Handy sieht man die Meldungen neben dem Länderfeld nicht. */
let landDone: { c: number; text: string; good: boolean; till: number } | null = null;
function askLand(act: AskAct, cmd: Command & { target: number }): void {
  const p = s.player, gold = s.countries[p].treasury, ans = act === 'ally' ? allianceAnswer(s, cmd.target, p) : null, ok = applyCommand(s, p, cmd);
  const say = answerText(act, ok, s.countries[p].treasury - gold, ans, name(cmd.target));
  sayAt(cmd.target, say.text, say.good);
}
/** c = −1: Feld der gewählten Armeen */
function sayAt(c: number, text: string, good: boolean): void {
  const mine = landDone = { c, text, good, till: performance.now() + DONE_MS };
  window.setTimeout(() => { if (landDone === mine) { landDone = null; render(); } }, DONE_MS + 50);
}
const landSays = (c: number): string => (landDone?.c === c && performance.now() < landDone.till ? `<p class="sitdone land${landDone.good ? '' : ' no'}" role="status">${icon(landDone.good ? 'Check' : 'X')}<span>${esc(landDone.text)}</span></p>` : '');
function situation(): string {
  const html = situationHtml();
  if (!sitDone) return html;
  const line = `<p class="sitdone" role="status">${icon('Check')}<span>${esc(sitDone)}</span></p>`, at = html.indexOf('</h2>') + 5;
  return html.includes('</h2>') ? html.slice(0, at) + line + html.slice(at) : line + html;
}
function situationHtml(): string {
  const key = `${s.player}|${lang()}|${s.wars.length}|${log.length}`, now = performance.now();
  if (speed > 0 && sitSeen && sitSeen.s === s && sitSeen.key === key && now - sitSeen.at < SIT_MS) return sitSeen.html;
  const stamp = `${commands}|${s.player}|${speed > 0 ? '' : s.day}`;
  if (adviceFor !== s || adviceKey !== stamp) { advice.clear(); adviceFor = s; adviceKey = stamp; }
  const html = situationNow();
  sitSeen = { s, at: now, key, html };
  return html;
}
/** Teure Ratschläge, die sich nur langsam ändern, gelten bei laufender Zeit ein paar Sekunden. Nach jedem Befehl wird neu gerechnet. */
const advice = new Map<string, { until: number; v: unknown }>();
let adviceFor: GameState | null = null, adviceKey = '';
/** Zählt die Befehle des Spielers. In der Pause bleiben Ratschläge gültig, bis einer dazukommt; bloßes Blättern in Fenstern rechnet nichts neu. */
let commands = 0;
function applyCommand(g: GameState, p: number, cmd: Command): boolean { commands++; return simCommand(g, p, cmd); }
function seldom<T>(key: string, f: () => T): T {
  const now = performance.now(), old = advice.get(key);
  if (old && (speed <= 0 || now < old.until)) return old.v as T;
  const v = f();
  advice.set(key, { until: now + 3000 + advice.size * 450, v }); // versetzt, damit nicht alles im selben Bild fällig wird
  return v;
}
function situationNow(): string {
  const p = s.player, k = s.countries[p], st = s.stats[p];
  const items: { cls: string; text: string; c?: number; w?: WindowId; pg?: PageId; a?: number; k?: string; city?: number; raise?: number; fix?: Command[]; deal?: number; look?: number; sign?: number }[] = [...sagaSituation(winCtx()), ...finaleSituation(winCtx()), ...goalSituation(winCtx()), ...warAimSituation(winCtx()), ...feudSituation(winCtx()), ...giantSituation(winCtx()), ...cabalSituation(winCtx()), ...heartsSituation(winCtx()), ...mailSituation(s, name), ...courtSituation(winCtx()), ...proxySituation(winCtx()), ...wedgeSituation(winCtx()), ...schemeSituation(winCtx()), ...straitSituation(winCtx()), ...roadSituation(winCtx()), ...foundSituation(winCtx()), ...frostSituation(winCtx()), ...ringSituation(winCtx()), ...polarSituation(winCtx()), ...beachSituation(winCtx()), ...convoySituation(winCtx()), ...cipherSituation(winCtx()), ...restSituation(winCtx()), ...jointSituation(winCtx()), ...loreSituation(winCtx()), ...mediateSituation(winCtx()), ...electionSituation(winCtx()), ...spaceSituation(winCtx()), ...frontSituation(s), ...treatySituation(winCtx()), ...coldSituation(winCtx()), ...bubbleSituation(winCtx()), ...squeezeSituation(winCtx())];
  items.push(...coupSituation(winCtx()), ...phoenixSituation(winCtx()), ...handsSituation(winCtx()), ...goldenSituation(winCtx()), ...upsetSituation(winCtx()), ...regainSituation(winCtx()));
  if (capitalBesieged(s, p)) { const left = siegeLeft(s, p); items.unshift({ cls: 'bad', text: left < 0 ? t('sit_atGates') : t('sit_besieged', { n: span(left, true) }), look: k.capital }); }
  // Als Vasall: wem man dient und wie weit die beiden Wege in die Freiheit sind
  if (k.overlord >= 0) items.unshift({ cls: '', text: t(s.liege ? 'sit_liege' : 'sit_liege0', { o: name(k.overlord), a: Math.round(s.liege?.trust ?? 0), b: Math.round(s.liege?.nerve ?? 0) }), c: k.overlord });
  const short = shortArmies(s);
  if (short) items.push({ cls: 'bad', text: t(short === 1 ? 'sit_short1' : 'sit_shortN', { n: short, foe: fmt(foeMen(s)), own: fmt(s.stats[p].armyStrength) }), raise: short });
  else { // ganz ohne Armee: das steht vor allem anderen, auch wenn es nur für eine kleine reicht
    const bare = bareLand(s);
    if (bare) items.unshift(bare === 'raise' ? { cls: 'bad', text: t('sit_noArmy'), raise: 1 } : { cls: 'bad', text: t('sit_noArmy_' + bare), w: 'military' });
  }
  for (const x of s.countries) {
    if (x.alive || x.unrestFrom !== p || (x.unrestUntil ?? -1) <= s.day) continue;
    const ok = garrison(s, x.id, p) >= ARMY_SIZE * UNREST_GARRISON;
    items.push({ cls: ok ? 'good' : 'bad', text: t(ok ? 'sit_unrestHeld' : 'sit_unrest', { c: name(x.id), date: fdate(x.unrestUntil ?? 0), men: fmt(ARMY_SIZE * UNREST_GARRISON) }), c: x.id });
  }
  const we = s.worldEvent;
  if (we) items.push({ cls: we.kind === 'boom' || we.kind === 'breakthrough' ? 'good' : 'bad', text: t('sit_world_' + we.kind, { cont: we.continent ? t('cont_' + we.continent) : '', date: fdate(we.until) }) + (we.answer && we.answer !== 'none' ? ` ${t('awDone', { a: t(`aw_${we.kind}_${we.answer}`) })}` : '') });
  const purse = k.treasury < 0 || st.upkeep >= 0.85 * st.income ? purseRemedy(s, p) : null;
  const heal = purse ? ` ${t(purse.id === 'rest' ? (purse.n === 1 ? 'fix_rest1' : 'fix_rest') : 'fix_raise', { n: purse.n, v: purse.v })}` : '', fix = purse?.cmds;
  if (k.treasury < 0) items.push({ cls: 'bad', text: t('sit_broke') + heal, fix });
  else if (st.upkeep > st.income) { // mit voller Kasse ist ein kleines Minus kein Notfall
    const left = k.treasury / (st.upkeep - st.income);
    if (left < 730) items.push({ cls: 'bad', text: `${t('sit_loss', { v: fmt(st.upkeep - st.income) })} ${t('sit_lossLeft', { n: span(left) })}${heal}`, fix });
  }
  // Fast das ganze Einkommen geht für den Unterhalt drauf, obwohl Frieden herrscht: auflösen spart Gold.
  else if (st.income > 0 && st.upkeep >= 0.85 * st.income && !s.wars.some((w) => w.a === p || w.b === p)) items.push({ cls: 'bad', text: t(purse?.id === 'rest' ? 'sit_upkeep2' : 'sit_upkeep', { pct: Math.round((st.upkeep / st.income) * 100) }) + heal, fix });
  if (s.cities) {
    const vote = voteCounsel(s), push = lobbyCounsel(s), study = seldom('study', () => techCounsel(s));
    if (vote && !s.council!.vote) { const v = tally(s); items.push({ cls: 'good', text: `${t('gv_vote', { m: motionName(s.council!.kind, s.council!.target, name), yes: v.yes, no: v.no })} ${t(vote.yes ? 'gv_yes' : 'gv_no')} ${t(`gv_${s.council!.kind}_${vote.why}`)}`, w: 'council', fix: [{ t: 'vote', yes: vote.yes }], k: 'council' }); }
    if (push) items.push({ cls: 'good', text: t('gv_lobby', { m: motionName(s.council!.kind, s.council!.target, name), yes: push.yes, no: push.no, n: push.n, g: fmt(push.cost) }), w: 'council', fix: Array.from({ length: push.n }, (): Command => ({ t: 'lobby' })), k: 'lobby' });
    if (study) items.push({ cls: 'good', text: t(study.steps === 1 ? 'gv_tech1' : 'gv_tech', { tech: t('tech_' + study.id), fx: fxText(study.fx), n: study.steps, d: span(study.days, true) }), w: 'research', fix: [{ t: 'research', id: study.id, after: true }], k: 'study' });
    if ((k.stab ?? 60) < 40) {
      const calm = calmRemedy(s, p), v = Math.round(k.stab ?? 60);
      items.push({ cls: 'bad', text: calm ? `${t('sit_stab2', { v })} ${t('fix_' + calm.id, { v: calm.v, g: fmt(calm.cost) })}` : t(stabTarget(s, p).value >= 55 ? 'sit_stab3' : 'sit_stab', { v }), w: 'state', fix: calm?.cmds });
    }
    const short = shortages(s, p);
    if (short.length) {
      const buy = buyRemedy(s, p), mine = buy ? null : mineRemedy(s, p), r = short.map((r) => t('res_' + r)).join(', ');
      const way = buy ? t(buy.n === 1 ? 'fix_buy1' : 'fix_buy', { n: buy.n, g: fmt(buy.cost) }) : mine ? t(mine.n === 1 ? 'fix_mine1' : 'fix_mine', { n: mine.n, g: fmt(mine.cost) }) : short.some((r) => mineBlock(s, p, r) === 'gold') ? t('fix_mineGold', { g: fmt(mineCost(s, p)) }) : t('fix_noOre');
      items.push({ cls: 'bad', text: `${t('sit_short', { r })} ${short.map((r) => t('sfx_' + r, { v: Math.round(50 * (1 - supplyRatio(s, p, r))) })).join(' ')} ${way}`, w: 'trade', pg: 'goods', fix: (buy ?? mine)?.cmds });
    }
    const spare = short.length ? null : seldom('spare', () => sellRemedy(s, p));
    if (spare) items.push({ cls: 'good', text: t(spare.n === 1 ? 'sit_spare1' : 'sit_spare', { n: spare.n, g: fmt(-spare.cost) }), w: 'trade', pg: 'goods', fix: spare.cmds, k: 'spare' });
    if (s.bulk && bulkBlock(s) !== 'none') items.push({ cls: 'good', text: t(bulkBlock(s) ? 'sit_bulk_short' : 'sit_bulk', { c: name(s.bulk.c), n: s.bulk.n, r: t('res_' + s.bulk.r), v: fmt(bulkPay(s)), date: fdate(s.bulk.until) }), c: s.bulk.c, w: 'trade', pg: 'goods', ...(bulkBlock(s) ? {} : { fix: [{ t: 'bulk', gift: false }] }), k: 'bulk' });
    const shed = seldom('shed', () => storeCounsel(s));
    if (shed) items.push({ cls: 'good', text: t('sit_shed_' + shed.act, { r: t('res_' + shed.r), v: fmt(shed.gold) }), w: 'trade', pg: 'goods', fix: [{ t: 'store', act: shed.act, r: shed.r }], k: 'shed' });
    if (k.prey) items.push({ cls: 'good', text: t('sit_prey', { v: fmt(k.prey) }) });
    if ((k.blockade ?? 0) > 0.02) items.push({ cls: 'bad', text: t('blockaded', { v: Math.round(k.blockade! * 100) }), w: 'military' });
  }
  // Mitten im Eroberungskrieg: Wie viel Land geht noch, bevor sich alle zusammentun?
  const grab = k.threat >= THREAT_COALITION ? undefined : enemiesOf(s, p).find((e) => threatAfter(s, p, takeable(s, p, e)) >= THREAT_COALITION && k.threat >= THREAT_COALITION / 2);
  if (grab !== undefined) items.push({ cls: 'bad', text: t('mh_sit', { n: calmCells(s, p), c: name(grab), v: Math.round(k.threat), max: THREAT_COALITION }), c: grab });
  else if (k.threat >= THREAT_COALITION - 10) items.push({ cls: 'bad', text: t('sit_threat', { n: Math.round(k.threat), max: THREAT_COALITION }) });
  if ((k.weary ?? 0) >= 0.5) items.push({ cls: 'bad', text: canRally(s, p) ? `${t('sit_weary2', { n: Math.round((k.weary ?? 0) * 100) })} ${t('fix_weary', { g: fmt(rallyCost(s, p)) })}` : t('sit_weary', { n: Math.round((k.weary ?? 0) * 100) }), fix: canRally(s, p) ? [{ t: 'rally' }] : undefined });
  // Wer hält Kernland, ohne dass Krieg herrscht? Zurückholen geht nur mit einem neuen Krieg, dazu rät das Spiel nicht mitten in einem anderen.
  const top = seldom('lost', () => {
    const lost = new Map<number, number>();
    for (let j = 0; j < s.landCells.length; j++) { const i = s.landCells[j], o = s.owner[i]; if (s.core[i] === p && o !== p && o < s.countries.length && !atWar(s, p, o)) lost.set(o, (lost.get(o) ?? 0) + 1); }
    return [...lost].sort((a, b) => b[1] - a[1])[0];
  });
  if (top && top[1] >= 5 && !enemiesOf(s, p).length && s.regain?.goal === undefined) items.push({ cls: '', text: t('sit_lost', { c: name(top[0]), n: top[1] }), c: top[0] });
  for (const x of s.countries) if (x.alive && x.plan?.seen !== undefined && x.plan.target === p) items.push({ cls: 'bad', text: t(s.stats[p].neighbors.includes(x.id) ? 'sit_massing' : 'sit_massingSea', { c: name(x.id) }) + '. ' + t('mw_' + warMotive(s, x.id, p)), c: x.id });
  if (s.cities && loomFoe(s) < 0 && s.countries.some((x) => x.alive && x.plan?.seen !== undefined && x.plan.target === p) && !drillBlock(s, 'show')) items.push({ cls: 'good', text: t('sit_drill'), w: 'military', pg: 'plans', k: 'drill' });
  for (const d of s.tributeDemands ?? []) if (d.to === p) items.push({ cls: 'bad', text: t('sit_tribute', { c: name(d.from), date: fdate(d.until) }), c: d.from });
  for (const w of s.wars) {
    if (w.a !== p && w.b !== p) continue;
    const e = w.a === p ? w.b : w.a;
    if (warScore(s, w, p) >= VASSAL_DEMAND_SCORE && canVassalize(s, p, e)) items.push({ cls: 'good', text: t('sit_vassal', { c: name(e) }), c: e });
  }
  for (const v of vassalsOf(s, p)) if (vassalLoyalty(s, v).state === 'rebel') items.push({ cls: 'bad', text: t('sit_rebel', { c: name(v) }), c: v });
  for (const v of vassalsOf(s, p)) if (canAnnex(s, p, v)) items.push({ cls: 'good', text: t('sit_annex', { c: name(v) }), c: v });
  // Kontinentziel: wer hält noch Land, das fehlt? (ab der Hälfte, sonst wäre die Liste nur lang)
  const g = s.settings.victory;
  if (g.type === 'continent' && !s.result) {
    const cont = goalContinent(s, g);
    const miss = new Map<number, number>();
    let total = 0;
    for (let j = 0; j < s.landCells.length; j++) {
      const i = s.landCells[j], c = s.core[i];
      if (c === NONE || s.countries[c].continent !== cont) continue;
      total++;
      const o = s.owner[i];
      if (o === NONE || (o !== p && s.countries[o].overlord !== p)) miss.set(o, (miss.get(o) ?? 0) + 1);
    }
    const left = [...miss].sort((a, b) => b[1] - a[1]);
    const missing = left.reduce((n, x) => n + x[1], 0);
    if (left.length && total && missing / total <= 0.5) {
      const who = left.filter((x) => x[0] !== NONE).slice(0, 3).map((x) => name(x[0])).join(', ');
      items.push({ cls: '', text: t('sit_continent', { n: fmt(missing), who: who || '—' }), c: left[0][0] !== NONE ? left[0][0] : undefined });
    }
  }
  // Wohlstandsziel: Wer hat gerade das höchste Einkommen?
  if (g.type === 'prosperity' && !s.result) {
    let top = -1;
    for (const k of s.countries) if (k.alive && k.id !== p && (top < 0 || s.stats[k.id].income > s.stats[top].income)) top = k.id;
    if (top >= 0 && s.stats[top].income >= s.stats[p].income) items.push({ cls: '', text: t('sit_prosperity', { c: name(top), v: fmt(s.stats[top].income), mine: fmt(s.stats[p].income) }), c: top });
  }
  // Im Frieden eine Richtung vorschlagen: ein schwächerer Nachbar als Ziel, sonst ein möglicher Bündnispartner
  if (!s.wars.some((w) => w.a === p || w.b === p) && !s.result) {
    const fit = k.overlord < 0 && k.treasury >= 0 && (k.stab ?? 60) >= 40 && (k.weary ?? 0) < 0.5; // ein wankendes Land soll keinen Krieg vorgeschlagen bekommen
    const target = fit ? bestTarget(s, p)?.c ?? -1 : -1;
    if (target >= 0) {
      // Über Außengebiete gilt auch ein Land am anderen Ende der Welt als nah: Dann den weiten Weg nennen
      const away = kmBetween(s.countries[target].capital, k.capital, s.W, s.H);
      items.unshift({ cls: 'good', text: t(away > 3000 ? 'sit_targetFar' : touches(p, target) ? 'sit_target' : 'sit_targetSea', { c: name(target), km: fmt(Math.round(away / 100) * 100) }), c: target, k: 'target' });
    }
    // Alle Nachbarn sind durch Bündnisse geschützt: Der geheime Plan löst die Helfer einzeln vom Ziel
    const shield = fit && target < 0 && !s.scheme && (s.schemeNext ?? 0) <= s.day && s.day >= 90 ? shielded(s) : null;
    if (shield) items.push({ cls: 'good', text: t('sit_shielded', { c: name(shield.c), h: name(shield.helpers[0]), v: fmt(shield.cost) }), c: shield.c, w: 'military', pg: 'plans', k: 'shielded' });
    // Frieden ist keine Sicherheit: Vor einem viel stärkeren Nachbarn schützen Freunde oder Truppen
    const risk = neighborRisk(s, p);
    if (risk) {
      const v = (risk.odds >= 10 ? Math.round(risk.odds) : Math.round(risk.odds * 10) / 10).toLocaleString(lang()), lead = t('sit_risk', { c: name(risk.c), v });
      // Dass genau dieses Land lauert, steht dann schon hier: Die Zeile über schlafende Armeen wiederholt es nicht
      const lure = t('rs_lure', { c: name(risk.c) }) + ' ', nap = items.find((i) => i.text.startsWith(lure));
      if (nap) { nap.text = nap.text.slice(lure.length); nap.cls = 'idle'; }
      const help = friendSteps(s, p).next().value;
      if (help) items.unshift({ cls: 'good', text: `${lead} ${t(help.act === 'woo' && help.n === 1 ? 'sit_risk_woo1' : 'sit_risk_' + help.act, { a: name(help.c), g: fmt(help.cost), n: help.n })}`, c: help.c, sign: risk.c, fix: help.cmds, k: 'risk' });
      else if (risk.armies) items.unshift({ cls: 'good', text: `${lead} ${t(risk.armies === 1 ? 'sit_risk_1' : 'sit_risk_n', { n: risk.armies })}`, raise: risk.armies, k: 'risk' });
      else items.push({ cls: 'good', text: `${lead} ${t('sit_risk_rel')}`, c: risk.c, k: 'risk' }); // gerade nichts zu tun: kein Platz ganz oben
    } else if (target < 0) {
      const partner = s.stats[p].neighbors.find((n) => s.countries[n].alive && canAlly(s, p, n) && allianceAnswer(s, n, p).ok);
      if (partner !== undefined) items.unshift({ cls: 'good', text: t('sit_partner', { c: name(partner) }), c: partner, k: 'partner' });
    }
  }
  let saving = false; // „Spare auf …“ steht schon in der Liste
  const calm = !inTrouble(s); // im verlorenen Krieg stehen die Auswege im Vordergrund, nicht der Ausbau
  // Der nächste Zug im Krieg: erst die bedrohte eigene Stadt, dann ein lohnendes Ziel
  const { guard, strike } = warMoves();
  if (guard) items.push({ cls: 'bad', text: t(guard.ids.length === 1 ? 'mv_guard1' : 'mv_guard', { city: s.cities![guard.city][lang()], n: guard.ids.length, foe: fmt(guard.theirs), own: fmt(guard.mine) }), c: guard.foe, fix: [{ t: 'move', ids: guard.ids, cell: guard.cell }], look: guard.cell });
  if (strike) items.unshift({ cls: 'good', text: `${t(strike.theirs ? 'mv_weak' : 'mv_open', { city: s.cities![strike.city][lang()], c: name(strike.foe), foe: fmt(strike.theirs), own: fmt(strike.mine) })} ${t(strike.ids.length === 1 ? 'mv_go1' : 'mv_go', { n: strike.ids.length })}`, c: strike.foe, fix: [{ t: 'move', ids: strike.ids, cell: strike.cell }], look: strike.cell, k: 'strike' });
  const go = strike || guard || !calm ? null : goAhead(s); // steht der Feind im eigenen Land, rät niemand zum Marsch auf seine Hauptstadt
  if (go) items.unshift({ cls: 'good', text: t('mv_attack', { c: name(go.c), city: capitalName(go.c), v: (Math.round(Math.min(go.odds, 10) * 10) / 10).toLocaleString(lang()) }), c: go.c, fix: [{ t: 'standing', mode: 'attack' }], k: 'attack' });
  const ripe = ripePeace(s);
  if (ripe) {
    const list = ripe.list.map((x) => clauseText(winCtx(), p, ripe.foe, x)).join(', ');
    for (let i = items.length - 1; i >= 0; i--) if (items[i].deal === ripe.foe) items.splice(i, 1); // derselbe Friede stünde sonst zweimal da
    items.unshift({ cls: 'good', text: `${t('ripe_' + ripe.why)} ${t(list ? 'ripe_deal' : 'ripe_plain', { c: name(ripe.foe), list })}`, c: ripe.foe, deal: ripe.foe, k: 'ripe' });
  }
  if (!calm) { const peace = ['ambition', 'council', 'lobby', 'study', 'drill', 'mediate']; for (let i = items.length - 1; i >= 0; i--) if (peace.includes(items[i].k ?? '') || items[i].k?.startsWith('mail')) items.splice(i, 1); }
  // Das Heer wächst mit dem Reich: im Krieg ab einer Armee, im Frieden erst, wenn der Schatz wirklich mehr hergibt
  const arm = short ? null : armCounsel(s), atPeace = !enemiesOf(s, p).length;
  if (arm && (!atPeace || arm.n > 1)) items.push({ cls: 'good', text: t(`hm_${atPeace ? 'peace' : 'war'}${arm.n === 1 ? '1' : ''}`, { n: arm.n, what: t('u_' + arm.kind), g: fmt(arm.cost), u: fmt(arm.upkeep) }), fix: arm.cmds, k: 'arm' });
  if (s.cities && calm) {
    const goal = ambitionStride(s), grow = goal?.act === 'build' ? null : bestGrowth(s, p), pact = goal?.act === 'pact' ? -1 : seldom('pact', () => bestPact(s, p));
    if (goal && !goal.days && goal.act !== 'target') items.push({ cls: 'good', text: t('zs_sit', { a: t('an_' + goal.id), have: fmt(goal.have), goal: fmt(goal.goal), step: strideText(winCtx(), goal) }), ...(goal.cmds.length ? { fix: goal.cmds, w: 'missions' } : {}), c: goal.c, k: 'goal' });
    saving = !!grow?.days;
    const job = grow?.cmds[0], site = job?.t === 'city' ? job.city : -1, what = !grow ? '' : site >= 0 ? t('b_' + grow.what) : t(grow.id === 'project' ? 'proj_' + grow.what : 'invest');
    if (grow && site >= 0 && !grow.days) items.push({ cls: 'good', text: t('sit_city', { b: what, city: s.cities[site][lang()], v: fmt(grow.cost) }), w: 'cities', fix: grow.cmds, look: s.cities[site].cell, k: 'city' });
    else if (grow && site < 0 && (atPeace || !grow.days)) items.push({ cls: 'good', text: t(grow.days ? 'sit_growWait' : 'sit_grow', { what, v: fmt(grow.cost), g: fmt(grow.gain), n: grow.days, p: span(grow.cost / Math.max(1e-6, grow.gain), true) }), ...(grow.days ? { w: 'state', pg: 'purse' } : { fix: grow.cmds }), k: 'grow' });
    const shift = nightCounsel(s);
    if (shift) items.push({ cls: 'warn', text: t('sit_night', { city: s.cities[shift.city][lang()], n: shift.days, v: fmt(shift.cost) }), w: 'cities', city: shift.city, fix: [{ t: 'night', city: shift.city }], k: 'night' });
    const way = atPeace && k.treasury >= roadPay(s) + 20 * st.income ? seldom('road', () => roadCounsel(s)) : null;
    if (way) items.push({ cls: 'good', text: t('sit_rd_new', { c: name(way.to), n: way.n, v: (Math.round(way.share * 1000) / 10).toLocaleString(lang()), g: fmt(roadPay(s)) }), c: way.to, w: 'trade', pg: 'firms', fix: [{ t: 'road', act: 'plan', to: way.to }], k: 'road' });
    const prize = seldom('prize', () => prizeCounsel(s));
    if (prize) items.push({ cls: 'good', text: t('sit_prize', { x: t('tech_' + prize.id), n: prize.days, v: fmt(prize.cost) }), w: 'research', fix: [{ t: 'prize' }], k: 'prize' });
    const deal = seldom('renew', () => renewCounsel(s));
    if (deal && deal.gain > 0.01 * st.income) items.push({ cls: 'good', text: t('sit_renew', { r: t('res_' + deal.r), g: fmt(deal.gain) }), c: deal.c, w: 'trade', pg: 'goods', fix: [{ t: 'renew', target: deal.c, r: deal.r }], k: 'renew' });
    const drop = seldom('drop', () => incomeDrop(s));
    if (drop) items.push({ cls: 'bad', text: t('sit_drop', { n: Math.round(drop.part * 100), why: t('ish_' + drop.why) }), w: 'state', pg: 'purse', k: 'drop' });
    const levy = seldom('levy', () => taxCounsel(s));
    if (levy) items.push({ cls: 'good', text: t('sit_levy', { g: fmt(levy.gold), v: levy.stab }), w: 'state', pg: 'laws', fix: [{ t: 'tax', v: levy.v }], k: 'levy' });
    const turn = seldom('course', () => courseCounsel(s));
    if (turn) items.push({ cls: 'good', text: t('sit_course_' + turn.id, { v: fmt(turn.cost), g: fmt(Math.abs(turn.gold)) }), w: 'state', pg: 'laws', fix: [{ t: 'course', id: turn.id }], k: 'course' });
    const part = short ? null : seldom('role', () => roleCounsel(s));
    if (part) items.push({ cls: 'good', text: t('sit_role_' + part.role, { city: s.cities[part.city][lang()], v: fmt(part.cost), n: Math.round((roleFx(s, p, part.city, part.role).income ?? roleFx(s, p, part.city, part.role).research ?? 0) * 1000) / 10 }), w: 'cities', city: part.city, fix: [{ t: 'role', city: part.city, role: part.role }], k: 'role' });
    const debt = grow ? null : seldom('repay', () => repayCounsel(s));
    if (debt) items.push({ cls: 'good', text: t('sit_repay', { c: name(debt.to), v: fmt(debt.cost), g: fmt(debt.saved) }), c: debt.to, w: 'trade', pg: 'money', fix: [{ t: 'repay', target: debt.to }], k: 'repay' });
    const ease = seldom('ease', () => draftCounsel(s));
    if (ease) items.push({ cls: 'good', text: t('sit_ease', { g: fmt(ease.gold) }), w: 'state', pg: 'laws', fix: [{ t: 'draft', v: 0 }], k: 'ease' });
    const ward = seldom('quarter', () => quarterCounsel(s));
    if (ward) items.push({ cls: 'good', text: t('sit_quarter', { q: t('qu_' + ward.id), v: fmt(ward.cost), g: fmt(ward.gain) }), w: 'cities', pg: 'found', fix: [{ t: 'quarter', id: ward.id }], k: 'quarter' });
    const spot = seldom('found', () => foundCounsel(s));
    if (spot) items.push({ cls: 'good', text: t('sit_found', { v: fmt(spot.cost), g: fmt(spot.gain) }), w: 'cities', pg: 'found', k: 'found' });
    const fair = seldom('expo', () => expoCounsel(s));
    if (fair) items.push({ cls: 'good', text: t('sit_expo', { date: fdate(s.expo!.until), v: fmt(fair.cost), n: Math.round(fair.chance * 100) }), w: 'cities', pg: 'guests', fix: [{ t: 'expo', act: 'bid', tier: fair.tier }], k: 'expo' });
    if (pavilionBlock(s) === '' && k.treasury >= pavilionCost(s) + 10 * st.income) items.push({ cls: 'good', text: t('sit_pavilion', { city: s.cities[s.expo!.city!][lang()], date: fdate(s.expo!.until), v: fmt(pavilionCost(s)) }), c: s.expo!.host, w: 'cities', pg: 'guests', fix: [{ t: 'expo', act: 'pavilion' }], k: 'pavilion' });
    const crew = atPeace ? seldom('crew', () => crewCounsel(s, p)) : null;
    if (crew) items.push({ cls: 'good', text: t('sit_crew', { v: fmt(crew) }), w: 'cities', fix: [{ t: 'crew' }], k: 'crew' });
    const ad = atPeace ? seldom('advert', () => adCounsel(s, p)) : null;
    if (ad) items.push({ cls: 'good', text: t('sit_advert', { v: fmt(ad.cost), g: fmt(ad.gain), n: AD_DAYS }), w: 'cities', pg: 'guests', fix: [{ t: 'advert' }], k: 'advert' });
    const pair = atPeace ? seldom('sister', () => sisterCounsel(s)) : null;
    if (pair) items.push({ cls: 'good', text: t('sit_sister', { a: s.cities[pair.mine][lang()], b: s.cities[pair.theirs][lang()], c: name(cityOwner(s, pair.theirs)), v: fmt(sisterCost(s)) }), c: cityOwner(s, pair.theirs), w: 'cities', pg: 'guests', fix: [{ t: 'sister', mine: pair.mine, theirs: pair.theirs }], k: 'sister' });
    const grand = atPeace ? grandCounsel(s) : null, mate = seldom('scholar', () => scholarCounsel(s));
    if (grand) items.push({ cls: 'good', text: t('sit_grand', { city: s.cities[grand.city][lang()] }), w: 'cities', city: grand.city, k: 'grand' });
    if (mate >= 0) items.push({ cls: 'good', text: t(scholarTop(s, p, mate) ? 'sit_scholar_top' : 'sit_scholar', { c: name(mate), n: scholarGives(s, mate, p), g: fmt(scholarCost(s)) }), c: mate, w: 'research', pg: 'swap', fix: [{ t: 'scholar', target: mate }], k: 'scholar' });
    const sale = seldom('print', () => (s.day < (s.printNext ?? 0) ? null : printBuyers(s, 1)[0] ?? null));
    if (sale && sale.gold >= 8 * s.stats[p].income) items.push({ cls: 'good', text: t('sit_print', { c: name(sale.to), g: fmt(sale.gold), x: t('tech_' + sale.id) }), c: sale.to, w: 'research', pg: 'swap', k: 'print' });
    if (pact >= 0) items.push({ cls: 'good', text: t('sit_pact', { c: name(pact), g: fmt(pactEarn(s, p, pact)) }), c: pact, fix: [{ t: 'pact', target: pact }], k: 'pact' });
  }
  const path = calm && s.day >= 10 ? nationCounsel(s) : null;
  items.push(...meteorSituation(winCtx()), ...stormSituation(winCtx()), ...bazaarSituation(winCtx()), ...pirateSituation(winCtx()), ...grumSituation(winCtx()), ...gearsSituation(winCtx()));
  if (ideasFull({ s })) items.push({ cls: 'good', text: t('sit_ide'), w: 'missions', pg: 'ideas' });
  if (dragonReady(s)) items.push({ cls: 'good', text: t('sit_dgn'), w: 'military', pg: 'dragon' });
  if (houseOpen(s) && s.house!.plans.length) items.push({ cls: 'good', text: t('sit_hse'), w: 'state', pg: 'house' });
  if (calm && tinkerOpen(s) && s.tinker!.ideas >= 3) items.push({ cls: 'good', text: t('sit_tnk', { n: s.tinker!.ideas }), w: 'research', pg: 'knall' });
  if (path) items.push({ cls: 'good', text: t(s.nation?.cur ? 'nw_sitSwap' : s.nation?.done.length ? 'nw_sitNext' : 'nw_sitFirst', { x: t('nw_' + path), fx: nationGain(winCtx(), nationStepDef(path)!), old: s.nation?.cur ? t('nw_' + s.nation.cur) : '' }), w: 'missions', pg: 'path', ...(s.nation?.done.length || s.nation?.cur ? { fix: [{ t: 'nation', id: path }] } : {}), k: 'path' });
  const era = calm && s.era && s.day - s.era.from > 20 ? seldom('era', () => eraCounsel(s)) : null;
  if (era) items.push({ cls: 'good', text: t(era.top ? 'gv_eraTop' : 'gv_era', { id: t('er_' + era.id), n: era.place, top: ERA_TOP }), w: 'missions', k: 'era' });
  if (s.factions?.demand && !s.factions.demand.yes) items.unshift({ cls: 'good', text: t('sit_demand', { f: t('fa_' + s.factions.demand.f), d: demandText(s.factions.demand.id, s.factions.demand.goal) }), w: 'state' });
  if (s.factions?.demand?.yes) { const d = s.factions.demand, st = demandState(s)!, end = !!demandDef(d.id).end; items.unshift({ cls: !end && st.have < st.goal && d.until - s.day < 60 ? 'bad' : 'good', text: t(end ? 'dq_sit_end' : 'dq_sit', { f: t('fa_' + d.f), d: demandText(d.id, d.goal), a: Math.floor(st.have), b: st.goal, n: Math.max(0, d.until - s.day) }), w: 'state', k: 'promise' }); }
  if (canInvest(s, p) && !items.some((x) => x.k === 'grow') && !s.wars.some((w) => w.a === p || w.b === p)) items.push({ cls: 'good', text: t('sit_invest', { g: fmt(investCost(s, p)), pct: Math.round(INVEST_GAIN * 100) }), fix: [{ t: 'invest' }], k: 'grow' });
  const spend = calm ? bestSpend(s, p, saving ? ['research'] : undefined) : null; // wer auf etwas spart, soll nicht zugleich ein Wunder bauen
  if (spend) {
    const what = spend.id === 'project' ? t('proj_' + spend.what) : spend.id === 'wonder' ? t('wo_' + spend.what) : '';
    items.push({ cls: 'good', text: t('spend_' + spend.id, { what, c: spend.target >= 0 ? name(spend.target) : '', g: fmt(spend.cost), v: spend.id === 'loan' ? fmt(spend.gain) : spend.gain }), w: spend.id === 'research' ? 'research' : spend.id === 'wonder' ? 'wonders' : undefined, c: spend.target >= 0 ? spend.target : undefined, fix: spend.cmds, k: 'spend_' + spend.id });
  } else if (calm && !saving && !k.building && PROJECTS.some((id) => canBuild(s, p, id))) items.push({ cls: 'good', text: t('sit_project'), c: p });
  const open = unhushed(items, s.hush, s.day), hidden = items.length - open.length;
  if (!items.length) return '';
  // Warnungen zuerst, dann Laufendes, dann Vorschläge. Was nicht passt, steht hinter einem Knopf, statt still wegzufallen.
  const { list, rest } = pickLines(warFirst(richFirst(open, k.treasury, st.income), enemiesOf(s, p)), moreSit, s.wars.some((w) => w.a === p || w.b === p) ? 1 : undefined);
  const line = (x: (typeof list)[number]): string => {
    const sign = x.c !== undefined ? flagHtml(s.countries[x.sign ?? x.c]) : icon(x.a !== undefined || x.raise || x.look === k.capital ? 'Shield' : x.w ? (W_ICON[x.w] as keyof typeof ICONS) : 'Lightbulb');
    const act = x.fix ? null : x.deal !== undefined ? ['harvest', x.deal] : x.raise ? ['raise', x.raise] : x.look !== undefined ? ['look', x.look] : x.city !== undefined ? ['toCity', x.city] : x.a !== undefined ? ['goArmy', x.a] : x.w ? ['win', WINDOWS.indexOf(x.w)] : x.c !== undefined ? ['pick', x.c] : null;
    const body = `${sign}<span>${esc(x.text)}</span>`;
    return `<li class="${x.cls}">${x.fix ? `<button class="link" data-cmd="${esc(JSON.stringify(x.fix))}"${x.look !== undefined ? ` data-look="${x.look}"` : ''}>${body}</button>` : act ? `<button class="link" data-a="${act[0]}" data-v="${act[1]}"${act[0] === 'win' ? ` data-p="${x.pg ?? ''}"${x.k === 'shielded' ? ` data-sel="${x.c}"` : ''}` : ''}>${body}</button>` : body}${x.cls === 'good' ? `<button class="hush" data-cmd="${esc(JSON.stringify({ t: 'hush', key: lineKey(x) }))}" aria-label="${esc(t('sit_hush'))}" title="${esc(t('sit_hush'))}">${icon('X')}</button>` : ''}</li>`;
  };
  // Aufgeklappt ordnen Überschriften die Vorschläge nach Themen
  const rows = (moreSit && rest ? groupLines(list) : [{ group: null, items: list }]).map((g) => (g.group ? `<li class="grp">${esc(t('sig_' + g.group))}</li>` : '') + g.items.map(line).join('')).join('');
  return `<h2>${icon('Lightbulb')}${esc(t('situation'))}</h2>${speed === 0 && heldDay === s.day ? goHint() : ''}<ul class="sit">${rows}</ul>${rest ? `<button class="link more" data-a="moreSit" aria-expanded="${moreSit}">${esc(moreSit ? t('sit_less') : t(rest === 1 ? 'sit_more1' : 'sit_more', { n: rest }))}</button>` : ''}${hidden ? `<button class="link more" data-cmd="${esc(JSON.stringify({ t: 'hush', key: '' }))}">${esc(t(hidden === 1 ? 'sit_back1' : 'sit_back', { n: hidden }))}</button>` : ''}`;
}

/** Eigene Armeen als Liste: verlässlicher Auswahlweg auf dem Handy, wo Marker klein sind. */
function armyList(): string {
  const own = s.armies.filter((a) => a.owner === s.player);
  if (!own.length) return '';
  const head = `${squads()}<div class="row"><button class="fold" data-a="armyList" aria-expanded="${armyListOpen}">${icon('Shield')}${esc(t('armyList', { n: own.length }))}</button></div>`;
  if (!armyListOpen) return head;
  const status = (a: (typeof own)[number]) => a.battle ? [fightWhy.get(a.id)?.word === 'good' ? 'good' : 'bad', t(fightWhy.get(a.id)?.word === 'good' ? 'as_winning' : fightWhy.get(a.id)?.word === 'bad' ? 'as_losing' : 'as_battle')] : a.retreating ? ['bad', t('as_retreat')] : (a.siege ?? 0) > 0 ? ['good', t('as_siege')] : a.next >= 0 ? ['', arrives(a)] : ['', t(a.rest ? 'as_rest' : 'as_idle')];
  const arrives = (a: (typeof own)[number]) => { const m = marchDays(s, a); return m ? t('as_until', { date: fdate(s.day + m.days) }) : t('as_moving'); };
  const rows = own.slice(0, 40).map((a) => {
    const [cls, st] = status(a);
    const o = s.owner[a.cell];
    const near = o < s.countries.length ? cityBy(a.cell, 12) : undefined, squad = s.squads?.findIndex((l) => l.includes(a.id)) ?? -1;
    const where = near ? near[lang()] : o < s.countries.length ? name(o) : t('sea');
    return `<li><button class="link" data-a="selArmy" data-v="${a.id}">${artHtml(a.kind ?? 'inf')}${o < s.countries.length ? flagHtml(s.countries[o]) : '<span class="flag"></span>'}<span class="grow">${squad >= 0 ? `<b class="squad">${ROMAN[squad]}</b> ` : ''}${esc(where)}<small class="${cls}">${esc(st)}</small></span><span class="m"><b>${fmt(a.strength)}</b><span class="bar ${a.morale < 0.4 ? 'low' : a.morale > 0.7 ? 'ok' : ''}" title="${esc(t('trMorale', { n: Math.round(a.morale * 100) }))}"><i style="width:${Math.round(a.morale * 100)}%"></i></span></span></button></li>`;
  }).join('');
  return `${head}<ul class="armies">${rows}</ul>`;
}

function warList(): string {
  const p = s.player;
  const wars = s.wars.filter((w) => w.a === p || w.b === p);
  if (!wars.length) return '';
  const rows = wars.map((w) => {
    const e = w.a === p ? w.b : w.a;
    const v = Math.round(warScore(s, w, p) * 100);
    const cls = v >= 8 ? 'good' : v <= -8 ? 'bad' : '';
    return `<li><button class="link" data-a="pick" data-v="${e}">${flagHtml(s.countries[e])}${esc(name(e))}</button><span class="${cls}" title="${esc(t('warScoreHint'))}"><small>${esc(t(warWord(v)))}</small> ${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.min(100, Math.abs(v))}</span><i class="lead ${v < 0 ? 'low' : ''}"><i style="width:${Math.min(50, Math.abs(v) / 2)}%"></i></i></li>`;
  });
  const all = wars.length > 1 ? `<div class="row"><button data-a="peaceAll" title="${esc(t('peaceAllHint'))}">${icon('Handshake')}${esc(t('peaceAll'))}</button></div>` : '';
  return `<h2>${icon('Swords')}${esc(t('yourWars', { n: wars.length }))}</h2><ul class="wars">${rows.join('')}</ul>${all}${standingHtml(winCtx())}`;
}

const relHint = (base: number) => t('relBaseHint', { v: (base > 0 ? '+' : base < 0 ? '−' : '') + Math.abs(base), what: t(base >= 8 ? 'relBase_friend' : base <= -8 ? 'relBase_rival' : 'relBase_none') });
/** Kopf des Länderpanels: Kennzahlen mit den Symbolen der Kopfleiste, Beziehung als Skala, kurze Schilder. */
function landFacts(c: number): string {
  const p = s.player, k = s.countries[c], st = s.stats[c];
  const fact = (ic: keyof typeof ICONS, label: string, v: string, tip = label) => `<span title="${esc(tip)}">${icon(ic)}<b>${esc(v)}</b><small>${esc(label)}</small></span>`;
  let out = `<div class="facts">${fact('Users', t('pop'), fmt(st.pop))}${fact('Coins', t('fIncome'), fmt(st.income), `${t('income')}\n${incomeTip(c)}`)}${fact('Shield', t('army'), fmt(st.armyStrength))}${s.cities ? fact('Building2', t(st.cityCount === 1 ? 'one_city' : 'w_cities'), String(st.cityCount ?? 0)) : ''}</div>`;
  if (p < 0 || c === p) return out;
  if (atWar(s, p, c)) out += warRow(c); // im Krieg zählt zuerst, wer vorn liegt
  // Zahl und Haltungswort aus derselben Beziehung
  const r = relation(s, p, c), hint = relHint(relBaseline(s, p, c));
  const mood = r >= 50 ? 'friendly' : r >= 15 ? 'warm' : r > -15 ? 'neutral' : r > -50 ? 'wary' : 'hostile';
  out += `<div class="rel" title="${esc(hint)}"><span>${esc(t('relations'))}</span><b class="${relCls(r)}">${esc(t('mood_' + mood))} (${r > 0 ? '+' : r < 0 ? '−' : ''}${Math.abs(r)})</b><i style="--x:${Math.max(0, Math.min(100, (r + 100) / 2))}%"></i></div>`;
  const nature = k.aggression >= 0.75 ? 'warlike' : k.aggression <= 0.4 ? 'peaceful' : 'balanced';
  const status = k.overlord === p ? t('st_vassal') : s.countries[p].overlord === c ? t('st_overlord') : allied(s, p, c) ? t('st_ally') : k.overlord >= 0 ? t('st_vassalOf', { o: name(k.overlord) }) : '';
  const chip = (text: string, cls = '', tip = '') => `<span class="${cls}" title="${esc(tip)}">${esc(text)}</span>`;
  const calm = hasTruce(s, p, c) ? s.truces.find((x) => (x.a === p && x.b === c) || (x.a === c && x.b === p)) : undefined;
  if (allied(s, p, c) && s.crests?.[c]) out += `<div class="crestrow">${crestHtml(s, c)}<span>${esc(t('cst_ours'))}<b>„${esc(t('cst_m' + s.crests[c][2]))}“</b></span></div>`;
  out += `<div class="chips">${atWar(s, p, c) ? chip(t('atWar'), 'bad') : calm ? chip(`${t('truce')} ${t('until', { date: fdate(calm.until) })}`) : ''}${status ? chip(status, 'gold') : ''}${k.rival === p ? chip(t('rival'), 'bad', t('rivalHint')) : ''}${chip(t(strengthWord(c, p)), '', t('strengthHint'))}${chip(t('nature_' + nature), nature === 'warlike' ? 'bad' : nature === 'peaceful' ? 'good' : '', t('natureHint'))}${chip(t('style_' + styleOf(s, c)), '', t('styleTip_' + styleOf(s, c)))}${c !== p && (st.asleep ?? 0) > 0.3 * st.armyStrength ? chip(t('asleep'), 'good', t('asleepHint')) : ''}</div>`;
  return out;
}

function diploRows(c: number): string {
  const p = s.player;
  const k = s.countries[c];
  const rows: string[] = [];
  if (p >= 0 && c !== p) {
    const base = relBaseline(s, p, c), baseHint = relHint(base);
    if (k.alive && Math.abs(base) >= 8) rows.push(`<dt title="${esc(baseHint)}">${esc(t('relBase'))}</dt><dd class="${base > 0 ? 'good' : 'bad'}" title="${esc(baseHint)}">${esc(t(base > 0 ? 'relBase_friend' : 'relBase_rival'))}</dd>`);
    if (k.alive && k.rival !== undefined && s.countries[k.rival].alive) rows.push(`<dt title="${esc(t('rivalHint'))}">${esc(t('rival'))}</dt><dd class="${k.rival === p ? 'bad' : ''}" title="${esc(t('rivalHint'))}">${k.rival === p ? esc(t('rivalYou')) : `<button class="link" data-a="pick" data-v="${k.rival}">${flagHtml(s.countries[k.rival])}${esc(name(k.rival))}</button>`}</dd>`);
    if (k.overlord === p) {
      const l = vassalLoyalty(s, c);
      rows.push(`<dt title="${esc(t('loyaltyHint'))}">${esc(t('loyalty'))}</dt><dd class="${l.state === 'loyal' ? 'good' : l.state === 'rebel' ? 'bad' : ''}" title="${esc(t('loyaltyHint'))}">${esc(t('loy_' + l.state, { pct: Math.round(l.ratio * 100) }))}</dd>`);
    }
  } else if (k.overlord >= 0) rows.push(`<dt>${esc(t('overlord'))}</dt><dd>${esc(name(k.overlord))}</dd>`);
  rows.push(`<dt title="${esc(t('threatHint'))}">${esc(t('threat'))}</dt><dd class="${k.threat >= 50 ? 'bad' : ''}" title="${esc(t('threatHint'))}">${Math.round(k.threat)}</dd>`);
  if (c === p || p < 0) {
    rows.push(`<dt>${esc(t('allies'))}</dt><dd>${esc(names(alliesOf(s, c)))}</dd>`);
    rows.push(`<dt>${esc(t('vassals'))}</dt><dd>${esc(names(vassalsOf(s, c)))}</dd>`);
    const gs = guaranteedBy(s, c);
    if (gs.length) rows.push(`<dt title="${esc(t('guaranteeHint'))}">${esc(t('guaranteesOut'))}</dt><dd>${esc(names(gs))}</dd>`);
  }
  // Kriege des Landes, auch fremde: wichtig für Kriegshilfe, Bündnisse und den richtigen Moment zum Angriff
  const foes = enemiesOf(s, c).filter((e) => e !== p);
  if (c !== p && foes.length) rows.push(`<dt>${esc(t('atWarWith'))}</dt><dd class="bad">${esc(names(foes))}</dd>`);
  const lg = leagueName(s, c, name);
  if (lg) rows.push(`<dt>${esc(t('league'))}</dt><dd>${esc(lg)}</dd>`);
  const gb = guarantorsOf(s, c);
  if (gb.length) rows.push(`<dt title="${esc(t('guaranteeHint'))}">${esc(t('guaranteedBy'))}</dt><dd>${esc(names(gb))}</dd>`);
  return rows.join('');
}

function diploButtons(c: number): string {
  const p = s.player;
  // Im Exil gibt es keine Diplomatie. Statt lauter grauer Knöpfe steht hier, was dieses Land gerade für dich bedeutet.
  if (s.exile) {
    const foe = occupier(s, p).id, role = c === foe ? 'foe' : c === exileHost(s) ? 'host' : foe >= 0 && atWar(s, c, foe) ? 'ally' : 'none';
    return `<p class="hint ${role === 'foe' ? 'bad' : role === 'none' ? '' : 'good'}">${esc(t('xc_' + role, { c: name(c), foe: foe >= 0 ? name(foe) : '?' }))}</p><div class="row"><button data-a="sideMin">${icon('Flag')}${esc(t('xc_back'))}</button></div>`;
  }
  const b: string[] = [];
  let hint = '', warHint = '', bye = '';
  let pleaHint: { ok: boolean; text: string } | null = null;
  let allyHint: { ok: boolean; text: string } | null = null;
  if (s.countries[p].overlord === c) {
    b.push(`<button class="war" data-a="independence" data-v="${c}">${icon('Swords')}${esc(t('independence'))}</button>`);
    hint = t('vassalHint', { o: name(c) });
  } else if (atWar(s, p, c)) {
    const yes = aiAcceptsPeace(s, c, p);
    if (s.armies.some((a) => a.owner === p)) b.push(`<button class="war" data-a="focusAll" data-v="${c}" title="${esc(t('focusAllHint'))}">${icon('Swords')}${esc(t('focusAll', { c: name(c) }))}</button>`);
    const shut = shutOff(s, c);
    if (shut) warHint = shutText(shut);
    // Wer gerade etwas herausholen kann, sieht das Verhandeln zuerst; „Frieden anbieten“ sagt, dass es dabei nichts gibt
    const more = moreToGet(s, c), plain = `<button data-a="peace" data-v="${c}" title="${esc(t(yes ? 'peaceYes' : 'peaceNo'))}">${icon('Handshake')}${more ? `<span>${esc(t('peace'))}<small>${esc(t('peaceBare'))}</small></span>` : esc(t('peace'))}</button>`;
    b.push(...(more ? [treatyButton(winCtx(), c, true), plain] : [plain, treatyButton(winCtx(), c)]));
    // Land gegen Gold: besetztes Kerngebiet zurückgeben, dafür Reparationen und weniger Bedrohung
    const held = heldCoreOf(s, p, c);
    if (held > 0 && !s.cities) b.push(`<button data-a="peaceGold" data-v="${c}" title="${esc(t('peaceGoldHint', { n: held }))}">${icon('Coins')}${esc(t('peaceGold', { gold: fmt(reparations(s, c)) }))}</button>`);
    // Die KI nimmt eine Unterwerfung erst ab +50 Kriegsbilanz an; vorher ist der Knopf aus und sagt, warum.
    const w = findWar(s, p, c);
    const score = w ? warScore(s, w, p) : 0;
    const why = !canVassalize(s, p, c) ? t('vassalNoBigger') : score < VASSAL_DEMAND_SCORE ? t('vassalNoScore', { v: Math.round(score * 100) }) : '';
    b.push(`<button data-a="vassal" data-v="${c}" ${why ? `disabled title="${esc(why)}"` : ''}>${icon('Crown')}${esc(t('demandVassal'))}</button>`);
    hint = t(yes ? 'peaceYes' : 'peaceNo') + (why ? '. ' + why : '');
    // Wer verliert, kann sich unterwerfen (zweiter Klick bestätigt)
    const no = yieldBlock(s, p, c);
    if (score < 0 && no !== 'impossible') {
      const text = no === '' ? t('yieldHint') : t('yieldNo_' + no, { name: name(c) });
      b.push(`<button class="war" ${pendingYield === c && no === '' ? `data-cmd="${esc(JSON.stringify({ t: 'surrender', target: c }))}"` : `data-a="yieldAsk" data-v="${c}"`} ${no === '' ? '' : 'disabled'} title="${esc(text)}">${icon('Handshake')}${esc(t(pendingYield === c && no === '' ? 'yieldSure' : 'yield'))}</button>`);
      hint = text;
    }
  } else {
    if (s.countries[c].overlord === p) {
      const day = annexDay(s, p, c);
      const label = day > s.day ? t('annexWait', { date: fdate(day) }) : t('annex', { cost: fmt(annexCost(s, c)) });
      const why = enemiesOf(s, c).some((e) => !atWar(s, p, e)) ? t('annexWar') : t('annexHint');
      b.push(`<button data-a="annex" data-v="${c}" ${canAnnex(s, p, c) ? '' : 'disabled'} title="${esc(why)}">${icon('Crown')}${esc(label)}</button>`);
    }
    if (s.countries[c].overlord !== p) {
      const can = canDeclareWar(s, p, c);
      const join = can ? warJoiners(s, p, c) : [];
      const back = heldCoreCells(s, p, c), give = can ? warGivers(s, p, c) : [];
      const tip = (join.length ? t('warJoin', { list: names(join) }) : can ? t('warAlone') : '') + (back >= 5 ? ' ' + t('warReconquest', { n: back }) : '');
      b.push(`<button class="war" data-a="war" data-v="${c}" ${can ? '' : `disabled data-why="${esc(warWhy(p, c))}"`} title="${esc(tip)}">${icon('Swords')}${esc(t('declare'))}</button>`);
      if (join.length) warHint = t('warJoin', { list: names(join) });
      if (give.length) warHint = [warHint, t('warGive', { list: names(give) })].filter(Boolean).join(' ');
      if (can && back >= 5) hint = t('warReconquest', { n: back });
    }
    if (allied(s, p, c)) { bye = `<button data-a="unally" data-v="${c}">${icon('X')}${esc(t('breakAlliance'))}</button>`; hint = t('allianceHint'); }
    else if (s.countries[c].overlord !== p) {
      const ans = allianceAnswer(s, c, p);
      const why = allyWhy(ans);
      const say = ans.why === 'impossible' || ans.why === 'vassal' || ans.why === 'fullSelf' ? '' : ans.ok ? 'yes' : 'no'; // die Antwort steht schon vor dem Fragen da
      b.push(`<button data-a="ally" data-v="${c}" ${say ? `data-say="${say}"` : ''} ${canAlly(s, p, c) ? '' : 'disabled'} title="${esc(why)}">${icon('HeartHandshake')}${esc(t('proposeAlliance') + (say ? ` (${t('say_' + say)})` : ''))}</button>`);
      if (ans.why !== 'impossible' && ans.why !== 'vassal') allyHint = { ok: ans.ok, text: why };
    }
    if (guarantees(s, p, c)) b.push(`<button data-a="unguarantee" data-v="${c}" title="${esc(t('guaranteeHint'))}">${icon('Shield')}${esc(t('revokeGuarantee'))}</button>`);
    else if (s.countries[c].overlord !== p && !allied(s, p, c)) b.push(`<button data-a="guarantee" data-v="${c}" ${canGuarantee(s, p, c) ? '' : 'disabled'} title="${esc(canGuarantee(s, p, c) ? t('guaranteeHint') : t('guaranteeNo'))}">${icon('Shield')}${esc(t('guarantee') + guardWhy(p, c))}</button>`);
    if (s.countries[c].overlord < 0 && !allied(s, p, c) && s.stats[p].neighbors.includes(c) && tributeAmount(s, c) >= 1) { // Vasallen zahlen schon ihrem Herrn, und wo nichts zu holen ist, lohnt der Knopf nicht
      const ans = tributeAnswer(s, p, c), next = s.countries[p].nextDemand ?? 0;
      const why = next > s.day ? t('tributeWait', { date: fdate(next) }) : ans.ok ? t('tributeYes') : t('tributeNo', { pct: Math.round(ans.ratio * 100) });
      const say = next > s.day ? '' : ans.ok ? 'yes' : 'no';
      b.push(`<button data-a="tribute" data-v="${c}" ${say ? `data-say="${say}"` : ''} ${canDemandTribute(s, p, c) ? '' : 'disabled'} title="${esc(why + ' ' + t('tributeHint'))}">${icon('Coins')}${esc(t('demandTribute', { gold: fmt(tributeAmount(s, c)) }).replace(/\)$/, say ? `, ${t('say_' + say)})` : ')'))}</button>`);
    }
    const wait = s.countries[p].nextImprove > s.day;
    b.push(`<button data-a="improve" data-v="${c}" ${canImproveRelations(s, p, c) ? '' : 'disabled'}${wait ? '' : lack(improveCost(s, p))}>${icon('Heart')}${esc(wait ? t('improveWait', { date: fdate(s.countries[p].nextImprove) }) : t('improve', { cost: fmt(improveCost(s, p)), n: REL_IMPROVE }))}</button>`);
  }
  // Handelskrieg: Einzelheiten und Ziele stehen im Handelsfenster
  const sq = squeezeBlock(s, c);
  if (sq === '' || (sq === 'busy' && s.squeeze?.foe === c)) b.push(`<button data-a="tradeWar" data-p="power" data-v="${c}" title="${esc(t('sq_hint'))}">${icon('ArrowLeftRight')}${esc(t('sq'))}</button>`);
  const sch = schemeBlock(s, c);
  if (sch === '' || (sch === 'busy' && s.scheme?.foe === c && !s.scheme.hit)) b.push(`<button data-a="warPlan" data-p="plans" data-v="${c}" title="${esc(t('wp_tip'))}">${icon('Eye')}${esc(t('wp'))}</button>`);
  const um = upsetBlock(s, c);
  if ((um === '' && relation(s, s.player, c) < 15) || (um === 'busy' && s.upset?.foe === c)) b.push(`<button data-a="upset" data-p="upset" data-v="${c}" title="${esc(upsetTip(winCtx(), c))}">${icon('Megaphone')}${esc(t('um'))}</button>`);
  if (!atWar(s, p, c)) b.push(treatyButton(winCtx(), c));
  const wl = wallBlock(s, c);
  if (((wl === '' || wl === 'gold') && relation(s, s.player, c) < 0) || wl === 'slots' || wl === 'busy') b.push(`<button data-a="warPlan" data-p="works" data-v="${c}" title="${esc(t('wl_tip'))}">${icon('Castle')}${esc(t('wl_one'))}</button>`);
  if (planBlock(s, c) === '') b.push(`<button data-g="friend" data-a="tradeWar" data-p="firms" data-v="${c}" title="${esc(t('rd_tip'))}">${icon('Truck')}${esc(t('rd_one'))}</button>`);
  if (beachBlock(s, c) === '' || s.beach?.foe === c) b.push(`<button data-a="warPlan" data-p="plans" data-v="${c}" title="${esc(t('bh_tip'))}">${icon('Ship')}${esc(t('bh_one'))}</button>`);
  const bz = baseBlock(s, c);
  if (bz === '' || bz === 'gold' || bz === 'have') b.push(`<button data-g="friend" data-a="warPlan" data-p="works" data-v="${c}" title="${esc(t('bz_tip'))}">${icon('Flag')}${esc(t('bz_one'))}</button>`);
  b.push(summitButton(winCtx(), c), mediateButtons(winCtx(), c));
  // Verbündete um Eintritt in einen unserer Kriege bitten
  if (allied(s, p, c)) for (const e of enemiesOf(s, p)) {
    const no = spoilsAny(s, c, e) ? '' : pleaBlock(s, p, c, e);
    if (no === 'impossible') continue;
    const why = no === '' ? t('pleaYes', { n: PLEA_COST }) : t('pleaNo_' + no, { date: fdate(s.countries[p].nextPlea ?? 0), name: name(e) });
    b.push(`<button data-cmd="${esc(JSON.stringify({ t: 'spoils', act: 'ask', target: c, foe: e }))}" ${spoilsAny(s, c, e) ? '' : 'disabled'} title="${esc(why)}">${icon('HeartHandshake')}${esc(t('plea', { name: name(e) }))}</button>`);
    if (!pleaHint) pleaHint = { ok: no === '', text: why };
  }
  // Mitstreiter um Schutz des eigenen Landes bitten
  const cover = coverBlock(s, p, c);
  if (cover !== 'impossible') {
    const why = cover === 'active' ? t('coverActive', { date: fdate(s.countries[c].cover!.until) }) : t(cover === '' ? 'coverHint' : 'coverNo', { n: COVER_COST });
    b.push(`<button data-cmd="${esc(JSON.stringify({ t: 'cover', target: c }))}" ${cover === '' ? '' : 'disabled'} title="${esc(why)}">${icon('Shield')}${esc(t('cover'))}</button>`);
    if (!pleaHint) pleaHint = { ok: cover !== 'relation', text: why };
  }
  // Kriegshilfe für ein Land, das gerade Krieg führt (nicht gegen uns)
  if (c !== p && !atWar(s, p, c) && enemiesOf(s, c).length > 0) {
    const next = s.countries[p].nextSubsidy ?? 0;
    const label = next > s.day ? t('subsidyWait', { date: fdate(next) }) : t('subsidy', { cost: fmt(subsidyCost(s, p)) });
    b.push(`<button data-a="subsidize" data-v="${c}" ${canSubsidize(s, p, c) ? '' : 'disabled'}${next > s.day ? '' : lack(subsidyCost(s, p))} title="${esc(t('subsidyHint', { list: names(enemiesOf(s, c)) }))}">${icon('Coins')}${esc(label)}</button>`);
  }
  const restless = restlessLands(s, c);
  if (restless.length && s.countries[c].overlord !== p && !allied(s, p, c)) {
    const until = s.countries[c].incitedUntil ?? -1;
    const label = until > s.day ? t('incitedUntil', { date: fdate(until) }) : t('incite', { cost: fmt(inciteCost(s, p)) });
    b.push(`<button data-a="incite" data-v="${c}" ${canIncite(s, p, c) ? '' : 'disabled'} title="${esc(t('inciteHint', { list: names(restless) }))}">${icon('Flag')}${esc(label)}</button>`);
  }
  if (s.countries[p].overlord >= 0 && s.countries[p].overlord !== c) hint = t('vassalHint', { o: name(s.countries[p].overlord) });
  b.push(foreignButtons(winCtx(), c), bye); // ein Bündnis zu lösen steht zuletzt
  // Preis oder Datum in Klammern steht klein unter der Beschriftung
  const deal = b.join('').replace(/>([^<>()]+) \(([^<>()]+)\)<\/button>/g, '><span>$1<small>$2</small></span></button>');
  const many = (deal.match(/<button/g)?.length ?? 0) >= DEAL_MANY;
  const ally = allyHint ? `<p class="hint ${allyHint.ok ? 'good' : ''}">${esc(allyHint.text)}</p>` : '';
  const rows = many ? groupDeals(deal, atWar(s, p, c)).map((g) => `<div class="dealgroup ${g.id}" role="group" aria-label="${esc(t('dg_' + g.id))}"><p>${esc(t('dg_' + g.id))}</p><div class="row deal">${g.html}</div>${g.id === 'friend' ? ally : ''}</div>`).join('') : `<div class="row deal">${freeFirst(deal)}</div>`;
  return `${rows}${warHint ? `<p class="hint bad">${esc(warHint)}</p>` : ''}${pleaHint ? `<p class="hint ${pleaHint.ok ? 'good' : ''}">${esc(pleaHint.text)}</p>` : ''}${many ? '' : ally}${hint ? `<p class="hint">${esc(hint)}</p>` : ''}${atWar(s, p, c) ? jointHtml(winCtx(), c) : ''}`;
}

function goalPicker(c: number): string {
  const g = goal.type;
  const goals = GOALS.map((x, i) => `<button data-a="goal" data-v="${i}" aria-pressed="${g === x}">${planHtml('g_' + x)}<b>${esc(t('goal_' + x))}</b></button>`).join('');
  let extra = '';
  if (g === 'continent') {
    const cur = goal.continent ?? s.countries[c].continent;
    extra = CONTINENTS.map((x, i) => `<button data-a="goalCont" data-v="${i}" aria-pressed="${cur === x}">${esc(t('cont_' + x))}</button>`).join('');
  } else if (g === 'survival' || g === 'timeLimit') {
    const cur = goalYears(goal);
    extra = GOAL_YEARS.map((y) => `<button data-a="goalYears" data-v="${y}" aria-pressed="${cur === y}">${esc(t('years', { n: y }))}</button>`).join('');
  }
  const aggr = AGGRESSION.map((_, i) => `<button data-a="aggr" data-v="${i}" aria-pressed="${aggression === i}">${planHtml('ag_' + i)}<b>${esc(t('aggr_' + i))}</b></button>`).join('');
  const skills = [0, 1, 2].map((i) => `<button data-a="skill" data-v="${i}" aria-pressed="${skill === i}">${planHtml('sk_' + i)}<b>${esc(t('skill_' + i))}</b></button>`).join('');
  const modes = START_MODES.map((m, i) => `<button data-a="mode" data-v="${i}" aria-pressed="${startMode === m}">${planHtml('m_' + m)}<b>${esc(t('mode_' + m))}</b></button>`).join('');
  return `<p class="goalhead">${icon('Earth')}${esc(t('modePick'))}</p><div class="raise pick">${modes}</div><p class="hint">${esc(t('modeDesc_' + startMode))}</p><p class="goalhead">${icon('Target')}${esc(t('goalPick'))}</p><div class="raise pick">${goals}</div>${extra ? `<div class="row goals">${extra}</div>` : ''}<p class="hint">${esc(t('goalDesc_' + g))}</p>
    <p class="goalhead">${icon('Swords')}${esc(t('aggrPick'))}</p><div class="raise pick">${aggr}</div><p class="hint">${esc(t('aggrDesc_' + aggression))}</p><p class="goalhead">${icon('Target')}${esc(t('skillPick'))}</p><div class="raise pick">${skills}</div><p class="hint">${esc(t('skillDesc_' + skill))}</p>`;
}

/** Stand des Siegziels in der Kopfzeile. `small`: am Handy hochkant neben dem Ländernamen, dort ist in der Reihe der Werte kein Platz mehr. */
function goalChip(small = false): string {
  const g = goalText(s, fmt);
  if (!g) return '';
  const tip = esc(`${t('goal')}: ${g.label}. ${g.about}`), v = esc(g.value);
  if (small) return `<button class="link goalmini" data-a="goalGo" title="${tip}" aria-label="${esc(`${g.label}: ${g.value}`)}">${icon('Target')}<b>${esc(g.short || g.value)}</b></button>`;
  return `<button class="stat goalstat" data-a="goalGo" title="${tip}" aria-label="${esc(`${g.label}: ${g.value}`)}">${icon('Target')}<span class="gl">${esc(g.label)}:</span><b>${v}</b></button>`;
}

let rankCache: { day: number; seed: GameState | null; pos: number[] } = { day: -1, seed: null, pos: [] };
/** Platz eines Landes in der Rangliste, einmal am Spieltag berechnet. */
function rankOf(c: number): number {
  if (rankCache.day !== s.day || rankCache.seed !== s) {
    rankCache = { day: s.day, seed: s, pos: [] };
    ranking(s).forEach((r, i) => { rankCache.pos[r.id] = i + 1; });
  }
  return rankCache.pos[c] ?? 0;
}

function rankPanel(): string {
  const list = ranking(s);
  const p = s.player;
  const land = landTrend(s);
  const mark = (c: number) => { const v = land.get(c); return v === undefined ? '' : `<em class="${v > 0 ? 'up' : 'down'}" title="${esc(t('rankLand'))}">${v > 0 ? '▲' : '▼'} ${Math.min(999, Math.abs(v))}${percent()}</em>`; };
  const mine = list.findIndex((r) => r.id === p);
  const share = (v: number) => `--p:${((v / Math.max(0.1, list[0].score)) * 100).toFixed(1)}%`;
  // Siegertreppchen: links der Zweite, in der Mitte der Erste, rechts der Dritte
  const podium = [1, 0, 2].filter((i) => list[i]).map((i) => `<button class="step s${i + 1}${list[i].id === p ? ' me' : ''}" data-a="rankPick" data-v="${list[i].id}">${flagHtml(s.countries[list[i].id], 'huge')}<b>${esc(name(list[i].id))}</b><span><i>${i + 1}</i>${esc(t('wt_pts', { n: rankPoints(list[i].score) }))}${mark(list[i].id)}</span></button>`).join('');
  const rows = list.slice(3, 10).map((r, i) => ({ ...r, i: i + 3 }));
  // Wer weiter unten steht, sieht auch, wer direkt vor und hinter ihm liegt
  if (mine >= 10) for (const i of [mine - 1, mine, mine + 1]) if (i >= 10 && list[i]) rows.push({ ...list[i], i });
  const figure = (ic: keyof typeof ICONS, label: string, v: number) => `<small title="${esc(label)}">${icon(ic)}${esc(fmt(v))}</small>`;
  const row = (r: (typeof rows)[number]) => { const st = s.stats[r.id]; return `<li class="${r.id === p ? 'me' : ''}${r.i > 10 && r.i === mine - 1 ? ' gap' : ''}" style="${share(r.score)}"><button class="link" data-a="rankPick" data-v="${r.id}"><span>${r.i + 1}.</span>${flagHtml(s.countries[r.id])}<span class="grow">${esc(name(r.id))}${mark(r.id)}</span>${figure('Users', t('pop'), st.pop)}${figure('Coins', t('fIncome'), st.income)}${figure('Shield', t('army'), st.armyStrength)}<b>${rankPoints(r.score)}</b></button></li>`; };
  const up = mine > 0 ? rankClimb(s, p, list[mine - 1].id) : null;
  const next = up ? `<p class="climb">${icon('Trophy')}<span>${esc(t(up.armies === 1 ? 'rankNext1' : 'rankNext', { r: mine, c: name(list[mine - 1].id), n: up.armies, g: fmt(up.income) }))}</span></p>` : '';
  return `<div class="saves rank" role="dialog" aria-label="${esc(t('ranking'))}">
    <h2>${headArt('skycity')}${icon('Trophy')}${esc(t('ranking'))}<span class="grow"></span><button data-a="rank" aria-label="${esc(t('close'))}">${icon('X')}</button></h2>
    <div class="podiumbox">${podium}</div><p class="hint">${esc(t('scoreHint'))}${land.size ? ' ' + esc(t('rankLand')) : ''}</p><ol>${rows.map(row).join('')}</ol>${next}${replayBox()}${chronicleList(40, true)}</div>`;
}

/**
 * Verlauf des eigenen Landes: je eine Zeile für Fläche, Einkommen und Truppen mit Kurve, heutigem Wert und Veränderung.
 * Daten kommen alle 30 Spieltage aus der Simulation (s.history).
 */
function historyChart(): string {
  const h = [...s.history ?? []], st = s.stats[s.player], W = 200, H = 30;
  // Der letzte Punkt ist immer heute, damit Kurve und Zahlen zum Rest des Fensters passen
  if (st && s.countries[s.player].alive && h.length && h[h.length - 4] < s.day) h.push(s.day, st.cells, Math.round(st.income * 100), Math.round(st.armyStrength / 1000));
  const n = h.length / 4;
  if (n < 2) return '';
  const series: [number, string, string, (v: number) => string][] = [[1, 'land', t('cells'), (v) => fmt(v)], [2, 'gold', t('fIncome'), (v) => fmt(v / 100)], [3, 'army', t('army'), (v) => fmt(v * 1000)]];
  const rows = series.map(([k, cls, label, show]) => {
    let max = 1, min = Infinity;
    for (let i = 0; i < n; i++) { max = Math.max(max, h[i * 4 + k]); min = Math.min(min, h[i * 4 + k]); }
    // Kleine Schwankungen nicht übertreiben und ruhige Linien in die Mitte setzen
    const room = Math.max(0, max * 0.15 - (max - min)) / 2;
    min -= room; max += room;
    const y = (i: number) => H - 3 - ((h[i * 4 + k] - min) / Math.max(1, max - min)) * (H - 7);
    const pts = Array.from({ length: n }, (_, i) => `${((i / (n - 1)) * W).toFixed(1)},${y(i).toFixed(1)}`).join(' ');
    // Veränderung seit Beginn der Aufzeichnung (Truppen ab dem ersten Wert über null, sonst wäre es immer +∞)
    let i0 = 0;
    while (i0 < n - 1 && h[i0 * 4 + k] <= 0) i0++;
    const a = h[i0 * 4 + k], b = h[(n - 1) * 4 + k], pc = a > 0 ? Math.round((b / a - 1) * 100) : 0;
    const change = a > 0 ? `<em class="${pc > 0 ? 'good' : pc < 0 ? 'bad' : ''}">${pc > 0 ? '+' : pc < 0 ? '−' : '±'}${Math.abs(pc)}${percent()}</em>` : '<em></em>';
    return `<div class="${cls}"><span>${esc(label)}</span><span class="plot"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,${H} ${pts} ${W},${H}"/><polyline points="${pts}" vector-effect="non-scaling-stroke"/></svg><i style="top:${((y(n - 1) / H) * 100).toFixed(1)}%"></i></span><b>${show(b)}</b>${change}</div>`;
  }).join('');
  return `<div class="hist"><h3>${esc(t('history', { from: fdate(h[0]) }))}</h3>${rows}</div>`;
}

/** Bilanz des Reiches: Platz, Fläche gegenüber dem Start, Vasallen, Spieldauer. */
function realmStats(): [value: string, label: string][] {
  const p = s.player;
  let start = 0;
  for (let k = 0; k < s.landCells.length; k++) if (s.core[s.landCells[k]] === p) start++;
  const now = s.stats[p].cells;
  const pct = start ? Math.round(((now - start) / start) * 100) : 0;
  const rank = ranking(s).findIndex((r) => r.id === p) + 1;
  const vassals = s.countries.filter((c) => c.alive && c.overlord === p).length;
  const years = (s.day / 365).toLocaleString(lang() === 'de' ? 'de-DE' : 'en-US', { maximumFractionDigits: 1 });
  return [[rank ? nth(rank) : '–', t('resRank')], [`${pct > 0 ? '+' : pct ? '−' : '±'}${Math.abs(pct)}${percent()}`, t('resLand')], [String(vassals), t(vassals === 1 ? 'one_vassal' : 'vassals')], [years, t(years === '1' ? 'one_year' : 'resYears')]];
}
function resultStats(): string {
  return `<dl class="stats">${realmStats().map(([v, l]) => `<div><dt>${esc(l)}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
}

/** Erinnerungsbild malen und zeigen: Karte, Flagge, Bilanz und die wichtigsten Ereignisse. */
async function openPoster(): Promise<void> {
  if (posterBusy || s.player < 0) return;
  posterBusy = true;
  try {
    const n = name(s.player), blob = await drawPoster(s, {
      name: n, span: t('posterSpan', { from: fdate(0), to: fdate() }), heading: t('posterMoments'), stats: s.countries[s.player].alive ? realmStats() : bestStats(),
      moments: moments(tidyPast(s.chronicle ?? [])).map((l) => ({ date: fdate(l.day), text: logText(l), cls: l.cls })),
    });
    closePoster();
    poster = { url: URL.createObjectURL(blob), blob, file: `Meridian ${n} ${fdate()}`.replace(/ß/g, 'ss').normalize('NFD').replace(/[^A-Za-z0-9\- .]+/g, '').trim().replace(/\s+/g, '-') + '.jpg', msg: '' };
  } catch (e) { console.error(e); const d = document.getElementById('replayDate'); if (d) d.textContent = t('posterFail'); return; } finally { posterBusy = false; }
  render();
}
function closePoster(): void { if (poster) URL.revokeObjectURL(poster.url); poster = null; }
function posterPanel(): string {
  return `<div class="posterbox" role="dialog" aria-label="${esc(t('poster'))}"><figure><img src="${poster!.url}" alt="${esc(t('poster'))}"></figure>
    <div class="row"><button data-a="posterSave" aria-pressed="true">${icon('Download')}${esc(t('posterSave'))}</button>${canSharePicture(poster!.blob, poster!.file) ? `<button data-a="posterShare">${icon('Share2')}${esc(t('posterShare'))}</button>` : ''}<button data-a="posterOff">${icon('X')}${esc(t('close'))}</button></div>${poster!.msg ? `<p class="hint" role="status">${esc(poster!.msg)}</p>` : ''}</div>`;
}

function finalePanel(path: FinalePath): string {
  return `<div class="saves result" role="dialog">${finaleEndHead(winCtx(), path, flagHtml(s.countries[s.player], 'big'))}${resultStats()}${historyChart()}${replayBox()}${chronicleList(40)}
    <div class="row resrow"><button data-a="keep" aria-pressed="true">${icon('Play')}${esc(t('keepPlaying'))}</button><button data-a="rank">${icon('Trophy')}${esc(t('ranking'))}</button></div></div>`;
}
/** Bestwerte eines gefallenen Landes aus dem Verlauf. */
function bestStats(): [value: string, label: string][] {
  const h = s.history ?? [], peak = (k: number) => { let m = 0; for (let i = k; i < h.length; i += 4) m = Math.max(m, h[i]); return m; };
  return h.length ? [[fmt(peak(1)), t('overLand')], [fmt(peak(2) / 100), t('overGold')], [fmt(peak(3) * 1000), t('overArmy')], realmStats()[3]] : [];
}
/** Das Land ist gefallen oder das Exil zu Ende: dieselbe Aufteilung wie beim Sieg, mit den besten Tagen als Bilanz. */
function overPanel(): string {
  const best = bestStats();
  const again = s.settings.victory.type === 'challenge' || s.saga, redo = chapterAgain(true);
  return `<div class="saves result lost" role="dialog"><div class="reshead">${sceneHtml('defeat')}<div>${flagHtml(s.countries[s.player], 'big')}<h1>${esc(t(overExile ? 'overTitleX' : 'overTitle'))}</h1><p>${esc(t(overExile ? 'overTextX' : 'overText', { name: name(s.player), date: fdate() }))}</p></div></div>
    <p class="hint">${esc(t('overTake'))}</p>${best.length ? `<dl class="stats">${best.map(([v, l]) => `<div><dt>${esc(l)}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}${lessonHtml(s, overExile, esc, name)}${historyChart()}${replayBox()}${chronicleList(40)}
    <div class="row resrow">${redo}<button data-a="restart"${redo ? '' : ' aria-pressed="true"'}>${icon('Play')}${esc(t('overRestart'))}</button>${again ? `<button data-a="chalRetry">${icon('RefreshCw')}${esc(t(s.saga ? 'sg_retry' : 'chRetry'))}</button>` : ''}<button data-a="spectate">${icon('Eye')}${esc(t('overWatch'))}</button><button data-a="saves">${icon('FolderOpen')}${esc(t('loadGame'))}</button>${menuButton()}</div></div>`;
}
function resultPanel(): string {
  const r = s.result!;
  const ch = r.goal === 'challenge' ? s.settings.victory.id : undefined;
  const gname = ch ? challengeName(ch) : t('goal_' + r.goal);
  const text = r.won ? t('wonText', { goal: gname }) : r.resigned ? t('lostText_resigned') : !s.countries[s.player]?.alive ? t('lostText_eliminated') : t('lostText_goal', { goal: gname });
  const alive = s.player >= 0 && s.countries[s.player].alive, tale = s.saga?.end;
  // Der naheliegende Schritt steht vorn und ist golden: nach dem Sieg weiterspielen, nach einer verlorenen Herausforderung noch einmal
  const redo = tale ? chapterAgain(!r.won) : '', again = ch || tale ? `${redo}<button data-a="chalRetry"${(r.won && alive) || redo ? '' : ' aria-pressed="true"'}>${icon('RefreshCw')}${esc(t(tale ? 'sg_retry' : 'chRetry'))}</button>` : '';
  const keep = alive ? `<button data-a="keep"${again && !r.won ? '' : ' aria-pressed="true"'}>${icon('Play')}${esc(t('keepPlaying'))}</button>` : '';
  return `<div class="saves result ${r.won ? '' : 'lost'}" role="dialog"><div class="reshead">${sceneHtml(tale ? END_SCENE[tale] : r.won ? 'parade' : 'defeat')}<div>${flagHtml(s.countries[s.player], 'big')}<h1>${esc(tale ? t('sg_e_' + tale) : r.won ? t('won') : t('lost'))}</h1>${tale ? '' : `<p>${esc(text)}</p>`}${alive && !r.resigned ? '' : `<p>${esc(t('overTake'))}</p>`}<p class="hint">${esc(fdate(r.day))}</p>${s.fame?.id ? `<p>${esc(t('fameEnd', { n: t('fa_' + s.fame.id) }))}</p>` : ''}${ch && r.won ? starsHtml(challengeStars(s), (n) => icon(n as keyof typeof ICONS)) + (newBest ? `<p class="hint good">${esc(t('chNew'))}</p>` : '') : ''}</div></div>${tale ? sagaEpilogue(winCtx()) + chapterRow() : ''}${alive ? resultStats() : r.won ? '' : lessonHtml(s, false, esc, name)}${historyChart()}${replayBox()}${chronicleList(40)}
    <div class="row resrow">${again && !r.won ? again + keep : keep + again}<button data-a="spectate">${icon('Eye')}${esc(t('overWatch'))}</button><button data-a="rank">${icon('Trophy')}${esc(t('ranking'))}</button>${menuButton()}${ch || tale ? '' : `<button data-a="newGame">${icon('RefreshCw')}${esc(t('newGame'))}</button>`}</div></div>`;
}

// Kartenwiedergabe in Rangliste und Endbildschirmen: Besitzkarte alle 120 Tage im Zeitraffer
let replayIdx = -1; // -1: aktueller Stand
let replayTimer = 0;
let replayCache: { key: string; frames: ReplayFrame[] } | null = null;
function replayFrames(): ReplayFrame[] {
  const list = s.replay ?? [];
  const key = `${list.length}:${list[0]?.slice(0, 40) ?? ''}`;
  if (!replayCache || replayCache.key !== key) replayCache = { key, frames: list.map(decodeReplayFrame) };
  return replayCache.frames;
}
function replayBox(): string {
  if (!s.replay?.length) return '';
  return `<div class="replay"><h3>${esc(t('replay'))}</h3><canvas id="replay" width="720" height="360" aria-label="${esc(t('replay'))}"></canvas>
    <div class="row"><button data-a="replay">${icon(replayTimer ? 'Pause' : 'Play')}${esc(t(replayTimer ? 'replayStop' : 'replayPlay'))}</button><span id="replayDate" class="hint"></span>${s.player >= 0 ? `<button data-a="poster" title="${esc(t('posterHint'))}">${icon('Picture')}${esc(t('poster'))}</button>` : ''}</div></div>`;
}
function drawReplay(): void {
  const cv = document.getElementById('replay') as HTMLCanvasElement | null;
  if (!cv) return;
  const frames = replayFrames();
  const f = replayIdx >= 0 && replayIdx < frames.length ? frames[replayIdx] : decodeReplayFrame(replayFrameAt(s));
  // Zweimal verdoppeln und dabei Treppen glätten: aus 180 Feldern werden 720 Bildpunkte mit runden Küsten
  const codes = smooth2x(smooth2x(f.codes, f.w, f.h), f.w * 2, f.h * 2), w = f.w * 4, h = f.h * 4;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const ctx = cv.getContext('2d');
  if (!ctx) return;
  const img = ctx.createImageData(w, h);
  paintWorld(codes, w, img.data, (id) => (id === s.player ? GOLD_LAND : dimmed(s.countries[id]?.color ?? [90, 90, 90])));
  ctx.putImageData(img, 0, 0);
  const d = document.getElementById('replayDate');
  if (d) d.textContent = fdate(f.day);
}
function stopReplay(): void {
  if (replayTimer) clearInterval(replayTimer);
  replayTimer = 0;
  replayIdx = -1;
}
function toggleReplay(): void {
  if (replayTimer) { stopReplay(); return; }
  replayIdx = 0;
  replayTimer = window.setInterval(() => {
    replayIdx++;
    if (replayIdx >= replayFrames().length || !document.getElementById('replay')) { stopReplay(); render(); return; }
    drawReplay();
  }, 220);
}

registerOffline();
watchForUpdates((info) => { update = info; render(); });
boot().catch((e) => {
  console.error(e);
  ui.innerHTML = waitScreen(`<div class="loadfail" role="alert"><b>${esc(t('worldFail'))}</b><p>${esc(t(scn ? 'worldFailGfx' : 'worldFailText'))}</p><button>${esc(t('worldAgain'))}</button><small>${esc(String(e?.message ?? e))}</small></div>`);
  ui.querySelector('.loadfail button')!.addEventListener('click', () => location.reload());
});
