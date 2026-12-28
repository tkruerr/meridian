// Kulissen der Zwischensequenzen: Flughafen, Verhandlungstisch, Lagezentrum, Rednertribüne, Weltkugel, Handschlag und Abschied.
// Gezeichnet auf einer Fläche von 1000 × 560, die das Bild immer füllt; Wichtiges steht zwischen x 300 und 700, damit es
// auch auf dem Handy zu sehen ist. Unbewegte Teile werden einmal gemalt und danach nur noch kopiert.

import { moveView, paintView, viewKey, type View } from './vista';
import { at, blob, hash, limb, parliament, person, poly, Scene, soldier, tank, type Ctx, type SceneKind } from '../render/scenes';
import { FLAG_H, FLAG_SHEET, FLAG_W, flagPlace } from './flags';
import { topicArt } from './art';
import { drawGifts, showGift } from './gifts';
import type { FieldId, GuestId, HeckleId, OmenId, SlipId, TellId } from '../sim';
import { drawField } from './fields';
import { drawChat, type ChatShot } from './chatform';
import { drawScout, type ScoutState } from './scout';
import { drawBlink, type BlinkState } from './blink';
import { clapLoud, drawClap, type ClapState } from './clap';
import { drawPockets, type PocketShot } from './pockets';
import { drawHeckle } from './heckles';
import { drawLead } from './lead';
import { hideoutLive, hideoutSet } from './hideouts';
import { jailLive, jailOf, jailSet } from './jails';
import { stageLive, stageSet } from './stages';
import { warLive, warSet } from './warland';
import { doorView, pactLive, pactPlace, pactSet } from './pactplace';
import { roomFront, roomSet } from './redrooms';
import { drawSlip } from './slips';
import { venueLive, venueSet, wallLast } from './venues';
import { drawTell } from './tells';
import { drawLineup, type Lineup } from './mole';
import { drawSafe, type SafeShot } from './safe';
import { drawProving, type ProvingShot } from './proving';
import { drawBridge, type BridgeShot } from './bridge';
import { drawCipher, type CipherShot } from './cipher';
import { drawFeast, type FeastShot } from './feast';
import { drawOutage, type OutageShot } from './outage';
import { drawBlaze, type BlazeShot } from './blaze';
import { drawBand, type BandShot } from './band';
import { drawFake, type FakeShot } from './fake';
import { drawRat, type RatShot } from './rat';
import { drawLion, type LionShot } from './lion';
import { drawTown, type TownShot } from './town';
import { drawTrain, type TrainShot } from './train';
import { drawBoat, type BoatShot } from './boat';
import { drawDog, type DogShot } from './dog';
import { drawSock, type SockShot } from './sock';
import { drawLamp, type LampShot } from './lamp';
import { drawCoup, type CoupShot } from './coup';
import { drawHall, type HallShot } from './hall';
import { drawQuest, type QuestShot } from './quest';
import { drawSweep, type SweepShot } from './sweep';
import { drawCoin, type CoinShot } from './coin';
import { drawVeil, type VeilShot } from './veil';
import { drawGlyph, type GlyphShot } from './glyph';
import { drawRaft, type RaftShot } from './raft';
import { drawQuiz, type QuizShot } from './quiz';
import { drawFour, type FourShot } from './four';
import { drawTour, type TourShot } from './tour';
import { drawChamps, drawMatch, type ChampShot, type MatchShot } from './matchday';
import { drawFloe, type FloeShot } from './floe';
import { drawStill, type StillShot } from './still';
import { drawSpan, type SpanShot } from './span';
import { drawCurl, type CurlShot } from './curl';
import { drawEgg, type EggShot } from './egg';
import { drawGourd, type GourdShot } from './gourd';
import { drawSoda, type SodaShot } from './soda';
import { drawCargo, type CargoShot } from './cargo';
import { drawCave, type CaveShot } from './cave';
import { drawFair, type FairShot } from './fair';
import { drawJunction, type JunctionShot } from './junction';
import { drawConga, type CongaShot } from './conga';
import { drawMaze, type MazeShot } from './maze';
import { drawPong, type PongShot } from './pong';
import { drawMosaic, type MosaicShot } from './mosaic';
import { drawGridlock, type GridlockShot } from './gridlock';
import { drawPaddock, type PaddockShot } from './paddock';
import { drawOrchard, type OrchardShot } from './orchard';
import { drawPlacard, type PlacardShot } from './placard';
import { drawSky, type SkyShot } from './skyshow';
import { drawAnagram, type AnagramShot } from './anagram';
import { awayLight, awaySet } from './hideaway';
import { drawRoof, type RoofShot } from './roof';
import { drawGolf, type GolfShot } from './golf';
import { drawRope, type RopeShot } from './rope';
import { drawCanteen, type CanteenShot } from './canteen';
import { drawGeese, type GeeseShot } from './geese';
import { drawSoapbox, type SoapboxShot } from './soapbox';
import { drawFireworks, type FireworksShot } from './fireworks';
import { drawSuitcase, type SuitcaseShot } from './suitcase';
import { drawMarbles, type MarblesShot } from './marbles';
import { drawAtlas, type AtlasShot } from './atlas';
import { drawPasses, type PassesShot } from './passes';
import { drawAngling, type AnglingShot } from './angling';
import { drawTug, type TugShot } from './tug';
import { drawRace, type RaceShot } from './worldrace';
import { drawDeal, type DealShot } from './dealart';
import { drawArena, drawDrake, type ArenaShot, type DrakeShot } from './drakeden';
import { drawTick, type TickShot } from './ticktock';
import { drawSalon, type SalonShot } from './salon';
import { drawVisitor, type VisitorShot } from './visitor';
import { drawEpoch, type EpochShot } from './epoch';
import { drawClimb, pinned, type ClimbShot } from './climb';
import { drawOverlord, type OverlordShot } from './overlord';
import { drawCheek, type CheekShot } from './cheek';
import { drawNewsroom, type NewsroomShot } from './newsroom';
import { drawIntern, type InternShot } from './intern';
import { drawBluff, type BluffShot } from './bluff';
import { drawHaggle, type HaggleShot } from './haggle';
import { drawTrip, type TripShot } from './trip';
import { drawExtra } from './extra';
import { drawScent, plotSeat, sceneSpot, type ScentShot } from './scent';
import { type CourtShot, drawCourt } from './court';
import { drawSale, type SaleShot } from './sale';
import { drawParcel, type ParcelShot } from './parcel';
import { drawTower, type TowerShot } from './tower';
import { drawShadow, type ShadowShot } from './shadow';
import { drawZodiac, type ZodiacShot } from './zodiac';
import { drawCake, type CakeShot } from './cake';
import { drawMagic, type MagicShot } from './magic';
import { drawCapsule, type CapsuleShot } from './capsule';
import { drawDive, type DiveShot } from './dive';
import { drawMovie, type MovieShot } from './movie';
import { drawIncog, type IncogShot } from './incog';
import { drawPrank, type PrankShot } from './prank';
import { drawPremiere, type PremiereShot } from './premiere';
import { drawRibbon, type RibbonShot } from './ribbon';
import { RIBBONS_B } from './ribbonb';
import { drawMoment, type MomentShot } from './moments';
import { drawPet, drawPetShot, type PetShot } from './pet';
import type { PetKind } from '../sim/types';
import { drawDark, type DarkShot } from './dark';
import { drawBarter, type BarterShot } from './barter';
import { drawCup, type CupShot } from './cup';
import { drawLoaf, type LoafShot } from './loaf';
import { drawCircus, type CircusShot } from './circus';
import { drawSheep, type SheepShot } from './sheep';
import { drawBike, type BikeShot } from './bike';
import { drawMorse, type MorseShot } from './morse';
import { drawSeek, type SeekShot } from './seek';
import { drawDud, type DudShot } from './dud';
import { drawSnowball, type SnowballShot } from './snowball';
import { drawPraline, type PralineShot } from './praline';
import { drawPancake, type PancakeShot } from './pancake';
import { drawHeist, type HeistShot } from './heist';
import { drawPenpal, type PenpalShot } from './penpal';
import { drawAlbum, type AlbumShot } from './album';
import { drawFlee, type FleeShot } from './flee';
import { drawExact, type ExactShot } from './exact';
import { drawSquare, type SquareShot } from './square';
import { drawCaper, type CaperShot } from './caper';
import { drawParting, type PartingShot } from './farewells';
import { drawMidnight, type MidnightShot } from './midnight';
import { drawEcho, type EchoShot } from './ovation';
import { drawTale, type TaleShot } from './citytale';
import { drawSigning, type SigningShot } from './signing';
import { drawOp, type OpShot } from './opscene';
import { SCENES_B } from './opsceneb';
import { drawVerdict, type VerdictShot } from './verdict';
import { type ConquestShot, drawConquest } from './conquest';
import { drawFirstDay, type FirstDayShot } from './firstday';
import { drawLongNight, type LongNightShot } from './longnight';
import { type BowsShot, drawBows } from './bows';
import { drawRung, type RungShot } from './rungs';
import { drawRedline, type RedlineShot } from './redline';
import { type AshoreShot, drawAshore } from './ashore';
import { type CarpetShot, drawCarpet } from './carpet';
import { drawPoll, type PollShot } from './poll';
import { drawLift, type LiftShot } from './liftoff';
import { drawStash, type StashShot } from './stash';
import { drawNabbed, type NabbedShot } from './nabbed';
import { drawMoveIn, type MoveInShot } from './movein';
import { drawTipoff, type TipoffShot } from './tipoff';
import { type EntranceShot, drawEntrance } from './entrance';
import { type AccordShot, drawAccord } from './accord';
import { type DaybreakShot, drawDaybreak } from './daybreak';
import { drawRally, type RallyShot } from './rally';
import { drawTiding, type TidingShot } from './tidings';
import { drawRadio, type RadioShot } from './radio';
import { drawPalace, type PalaceShot } from './palace';
import { drawCogs, type CogShot } from './cogs';
import { drawFloats, drawVitrine, type FloatShot, type VitrineShot } from './vitrine';
import { drawCoon, type CoonShot } from './coon';
import { drawShred, type ShredShot } from './shred';
import { drawSalvo, type SalvoShot } from './salvo';
import { drawMuseum, type MuseumShot } from './museum';
import { drawCrest, type CrestShot } from './crest';
import { drawPhoto, type PhotoShot } from './photo';
import { drawBalloon, type BalloonShot } from './balloon';
import { drawCrane, type CraneShot } from './crane';
import { drawLander, type LandShot } from './lander';
import { drawEncore } from './caperb';
import { type AfieldShot, drawAfield } from './afield';
import { castBust } from './cast';
import { drawPodium, type PodiumShot } from './podia';
import { drawUpshot, type UpshotShot } from './upshot';
import { drawHomeward, type HomewardShot } from './homeward';
import { drawEvening, type EveningShot } from './evening';
import { drawDuel, type DuelShot } from './tvduel';
import { drawKick, type KickShot } from './kick';
import { drawHunt, type HuntShot } from './hunt';
import { drawLanes, type LaneShot } from './lanes';
import { drawCount, type CountShot } from './countdown';
import { drawSneak, type SneakShot } from './sneak';
import { coatOf, looksOf, drawBust } from './portrait';
import { anew, dress, plain } from './tone';

export const FW = 1000, FH = 560;
const INK = '#0b1220', GOLD = '#e6b93f', IVORY = '#f4efe3';
export interface Land { tag: string; color: readonly number[] }
export interface Face { name: string; trait: string; level: number }
export interface Globe { W: number; H: number; owner: Uint16Array; colors: readonly (readonly number[])[] }
/** Ausschnitt der Heimat: 0 Meer, 1 fremdes Land, 2 gehaltene, 3 verlorene Heimat, 4 übriges eigenes Land. */
export interface Home { w: number; h: number; ratio: number; px: Uint8Array }
export type Shot =
  | { k: 'scene'; kind: SceneKind }
  | { k: 'globe'; map: Globe; hi: readonly number[]; from: number; to: number; spin?: boolean }
  | { k: 'arrival'; host: Land; guest: Land }
  | { k: 'table'; host: Land; guest: Land; face: Face; mood: number; slip?: SlipId; at?: number }
  | { k: 'deal'; host: Land; guest: Land }
  | { k: 'leave'; guest: Land }
  | { k: 'phone'; foe: Land; face: Face; heat: number; calm?: boolean; tell?: TellId; at?: number; blink?: BlinkState }
  | ({ k: 'pockets' } & PocketShot)
  | { k: 'podium'; host: Land; crowd: number; war: boolean; heckle?: HeckleId; at?: number; clap?: ClapState }
  | { k: 'battle'; own: Land; foe: Land; share: number; act?: 'reserve' | 'flankWin' | 'flankLose' | 'pull' | 'go'; field?: FieldId; at?: number; scout?: ScoutState }
  | { k: 'plot'; at?: number; own: Land; foes: readonly Land[]; gone?: Land; /** Fahnen über den Köpfen, weil die Wimpel am Rechner hinter den Antworten liegen */ ear?: boolean }
  | { k: 'paper'; a: Land; b: Land }
  | { k: 'crisis'; own: Land; foe: Land; map: Home; /** 1 U-Bahn-Station, 2 Weinkeller (hideaway.ts) */ at?: number }
  | { k: 'cell'; own: Land; foe: Land; face: Face; side: 'own' | 'foe'; open?: boolean }
  | { k: 'ballot'; own: Land; share: number; you: string; rest: string }
  | { k: 'ramp'; own: Land; foe: Land }
  | { k: 'topic'; kind: string }
  | { k: 'newyear'; own: Land }
  | { k: 'lead'; id?: OmenId }
  | { k: 'visit'; own: Land; face?: Face; kind: string; mood: number; gifts?: readonly GuestId[]; put?: GuestId; pet?: PetKind; view?: View; chat?: ChatShot }
  | ({ k: 'lineup' } & Lineup)
  | ({ k: 'countdown' } & CountShot)
  | ({ k: 'hunt' } & HuntShot)
  | ({ k: 'feast' } & FeastShot)
  | ({ k: 'outage' } & OutageShot)
  | ({ k: 'blaze' } & BlazeShot)
  | ({ k: 'band' } & BandShot)
  | ({ k: 'fake' } & FakeShot)
  | ({ k: 'rat' } & RatShot)
  | ({ k: 'lion' } & LionShot)
  | ({ k: 'town' } & TownShot)
  | ({ k: 'train' } & TrainShot)
  | ({ k: 'boat' } & BoatShot)
  | ({ k: 'dog' } & DogShot)
  | ({ k: 'sock' } & SockShot)
  | ({ k: 'lamp' } & LampShot)
  | ({ k: 'quest' } & QuestShot)
  | ({ k: 'sweep' } & SweepShot)
  | ({ k: 'coin' } & CoinShot)
  | ({ k: 'veil' } & VeilShot)
  | ({ k: 'glyph' } & GlyphShot)
  | ({ k: 'raft' } & RaftShot)
  | ({ k: 'quiz' } & QuizShot)
  | ({ k: 'four' } & FourShot)
  | ({ k: 'tour' } & TourShot)
  | ({ k: 'match'; face: Face } & MatchShot)
  | ({ k: 'champs'; face: Face } & ChampShot)
  | ({ k: 'floe' } & FloeShot)
  | ({ k: 'still' } & StillShot)
  | ({ k: 'span' } & SpanShot)
  | ({ k: 'curl' } & CurlShot)
  | ({ k: 'egg' } & EggShot)
  | ({ k: 'gourd' } & GourdShot)
  | ({ k: 'soda' } & SodaShot)
  | ({ k: 'cargo' } & CargoShot)
  | ({ k: 'cave' } & CaveShot)
  | ({ k: 'fair' } & FairShot)
  | ({ k: 'junction' } & JunctionShot)
  | ({ k: 'conga' } & CongaShot)
  | ({ k: 'maze' } & MazeShot)
  | ({ k: 'pong' } & PongShot)
  | ({ k: 'mosaic' } & MosaicShot)
  | ({ k: 'gridlock' } & GridlockShot)
  | ({ k: 'paddock' } & PaddockShot)
  | ({ k: 'orchard' } & OrchardShot)
  | ({ k: 'placard'; face: Face } & PlacardShot)
  | ({ k: 'sky' } & SkyShot)
  | ({ k: 'anagram' } & AnagramShot)
  | ({ k: 'roof' } & RoofShot)
  | ({ k: 'golf' } & GolfShot)
  | ({ k: 'rope' } & RopeShot)
  | ({ k: 'canteen' } & CanteenShot)
  | ({ k: 'geese' } & GeeseShot)
  | ({ k: 'soapbox' } & SoapboxShot)
  | ({ k: 'fireworks' } & FireworksShot)
  | ({ k: 'suitcase' } & SuitcaseShot)
  | ({ k: 'marbles' } & MarblesShot)
  | ({ k: 'atlas' } & AtlasShot)
  | ({ k: 'passes' } & PassesShot)
  | ({ k: 'angling' } & AnglingShot)
  | ({ k: 'tug' } & TugShot)
  | ({ k: 'race' } & RaceShot)
  | ({ k: 'question' } & DealShot)
  | ({ k: 'drake' } & DrakeShot)
  | ({ k: 'arena' } & ArenaShot)
  | ({ k: 'tick' } & TickShot)
  | ({ k: 'salon' } & SalonShot)
  | ({ k: 'visitor' } & VisitorShot)
  | ({ k: 'epoch' } & EpochShot)
  | ({ k: 'climb' } & ClimbShot)
  | ({ k: 'overlord' } & OverlordShot)
  | ({ k: 'cheek' } & CheekShot)
  | ({ k: 'newsroom' } & NewsroomShot)
  | ({ k: 'intern' } & InternShot)
  | ({ k: 'bluff' } & BluffShot)
  | ({ k: 'haggle' } & HaggleShot)
  | ({ k: 'trip' } & TripShot)
  | ({ k: 'scent' } & ScentShot)
  | ({ k: 'court' } & CourtShot)
  | ({ k: 'sale' } & SaleShot)
  | ({ k: 'parcel' } & ParcelShot)
  | ({ k: 'tower' } & TowerShot)
  | ({ k: 'shadow' } & ShadowShot)
  | ({ k: 'zodiac' } & ZodiacShot)
  | ({ k: 'cake' } & CakeShot)
  | ({ k: 'magic' } & MagicShot)
  | ({ k: 'capsule' } & CapsuleShot)
  | ({ k: 'dive' } & DiveShot)
  | ({ k: 'movie' } & MovieShot)
  | ({ k: 'incog' } & IncogShot)
  | ({ k: 'prank' } & PrankShot)
  | ({ k: 'premiere' } & PremiereShot)
  | ({ k: 'ribbon' } & RibbonShot)
  | ({ k: 'moment' } & MomentShot)
  | ({ k: 'pet' } & PetShot)
  | ({ k: 'dark' } & DarkShot)
  | ({ k: 'barter' } & BarterShot)
  | ({ k: 'evening' } & EveningShot)
  | ({ k: 'homeward' } & HomewardShot)
  | ({ k: 'upshot' } & UpshotShot)
  | ({ k: 'cup' } & CupShot)
  | ({ k: 'loaf' } & LoafShot)
  | ({ k: 'circus' } & CircusShot)
  | ({ k: 'sheep' } & SheepShot)
  | ({ k: 'bike' } & BikeShot)
  | ({ k: 'morse' } & MorseShot)
  | ({ k: 'seek' } & SeekShot)
  | ({ k: 'dud' } & DudShot)
  | ({ k: 'snowball' } & SnowballShot)
  | ({ k: 'praline' } & PralineShot)
  | ({ k: 'pancake' } & PancakeShot)
  | ({ k: 'heist' } & HeistShot)
  | ({ k: 'penpal' } & PenpalShot)
  | ({ k: 'album' } & AlbumShot)
  | ({ k: 'flee' } & FleeShot)
  | ({ k: 'radio' } & RadioShot)
  | ({ k: 'tiding' } & TidingShot)
  | ({ k: 'rally' } & RallyShot)
  | ({ k: 'verdict' } & VerdictShot)
  | ({ k: 'conquest'; photo?: Shot } & ConquestShot)
  | ({ k: 'firstday' } & FirstDayShot)
  | ({ k: 'bows' } & BowsShot)
  | ({ k: 'rung' } & RungShot)
  | ({ k: 'redline' } & RedlineShot)
  | ({ k: 'carpet' } & CarpetShot)
  | ({ k: 'ashore' } & AshoreShot)
  | ({ k: 'poll' } & PollShot)
  | ({ k: 'liftoff' } & LiftShot)
  | ({ k: 'stash' } & StashShot)
  | ({ k: 'nabbed'; face: Face; land: Land } & NabbedShot)
  | ({ k: 'movein'; own: Land; face: Face } & MoveInShot)
  | ({ k: 'tipoff' } & TipoffShot)
  | ({ k: 'entrance'; guest: Face; host: Face; lands: readonly [Land, Land] } & EntranceShot)
  | ({ k: 'accord'; own: Face; guest: Face; lands: readonly [Land, Land] } & AccordShot)
  | ({ k: 'daybreak'; photo?: Shot } & DaybreakShot)
  | ({ k: 'longnight'; photo?: Shot } & LongNightShot)
  | ({ k: 'op' } & OpShot)
  | ({ k: 'signing' } & SigningShot)
  | ({ k: 'tale' } & TaleShot)
  | ({ k: 'echo' } & EchoShot)
  | ({ k: 'midnight' } & MidnightShot)
  | ({ k: 'parting' } & PartingShot)
  | ({ k: 'caper' } & CaperShot)
  | ({ k: 'plaza' } & PodiumShot)
  | ({ k: 'afield' } & AfieldShot)
  | ({ k: 'square' } & SquareShot)
  | ({ k: 'exact' } & ExactShot)
  | ({ k: 'palace' } & PalaceShot)
  | ({ k: 'coup' } & CoupShot)
  | ({ k: 'hall' } & HallShot)
  | ({ k: 'cogs' } & CogShot)
  | ({ k: 'vitrine' } & VitrineShot)
  | ({ k: 'floats' } & FloatShot)
  | ({ k: 'coon' } & CoonShot)
  | ({ k: 'shred' } & ShredShot)
  | ({ k: 'salvo' } & SalvoShot)
  | ({ k: 'museum' } & MuseumShot)
  | ({ k: 'crest' } & CrestShot)
  | ({ k: 'photo' } & PhotoShot)
  | ({ k: 'balloon' } & BalloonShot)
  | ({ k: 'crane' } & CraneShot)
  | ({ k: 'lander' } & LandShot)
  | ({ k: 'tvduel' } & DuelShot)
  | ({ k: 'kick' } & KickShot)
  | ({ k: 'cipher' } & CipherShot)
  | ({ k: 'bridge' } & BridgeShot)
  | ({ k: 'proving' } & ProvingShot)
  | ({ k: 'safe' } & SafeShot)
  | ({ k: 'lanes'; own: Land } & LaneShot)
  | ({ k: 'sneak' } & SneakShot)
  | { k: 'council'; yes: number; labels: readonly [string, string] }
  | { k: 'extra'; name: string; head: string; of: Shot } // Extrablatt mit einer Kulisse als Foto (extra.ts)
  | { k: 'wall'; of: readonly Shot[] }; // je Antwort die fertige Kulisse als kleines Bild (sceneWall in films.ts)
/** t: Sekunden seit dem Schnitt, b: seit dem letzten Text in derselben Kulisse. */
export interface Take { t: number; b: number; talk: boolean; w: number; h: number; k: number; still: boolean }

const ease = (v: number) => { const x = Math.max(0, Math.min(1, v)); return x * x * (3 - 2 * x); };
const span = (t: number, a: number, b: number) => ease((t - a) / (b - a));
const rgb = (l: Land) => `rgb(${l.color.join(',')})`;

let sheet: HTMLImageElement | null = null;
/** Wehendes Tuch, oben links bei x, y. Ohne Flagge im Bild zeigt es die Landesfarbe. */
function flag(c: Ctx, l: Land, x: number, y: number, w: number, h: number, t: number, wave = 1): void {
  sheet ??= Object.assign(new Image(), { src: FLAG_SHEET });
  const p = flagPlace(l.tag), n = 24, ok = p && sheet.complete && sheet.naturalWidth > 0;
  for (let i = 0; i < n; i++) {
    const q = i / n, dy = Math.sin(t * 3.1 - q * 6) * h * 0.06 * q * wave, sx = x + q * w;
    if (ok) c.drawImage(sheet, p[0] + q * FLAG_W, p[1], FLAG_W / n, FLAG_H, sx, y + dy, w / n + 0.7, h); else plain(c, () => { c.fillStyle = rgb(l); c.fillRect(sx, y + dy, w / n + 0.7, h); });
    const s = Math.cos(t * 3.1 - q * 6) * 0.2 * wave; c.fillStyle = s > 0 ? `rgba(255,255,255,${s * 0.6})` : `rgba(0,0,0,${-s})`; c.fillRect(sx, y + dy, w / n + 0.7, h);
  }
}
/** Dieselbe Flagge für die Bilder auf den Karten (cardpic.ts); done läuft, sobald das Flaggenblatt da ist. */
export const cloth = (c: Ctx, l: Land, x: number, y: number, w: number, h: number, t: number): void => flag(c, l, x, y, w, h, t, 0.7);
export function withFlags(done: () => void): void { sheet ??= Object.assign(new Image(), { src: FLAG_SHEET }); if (sheet.complete) done(); else { sheet.addEventListener('load', done, { once: true }); sheet.addEventListener('error', done, { once: true }); } }
/** Hängende Standarte: die Flagge senkrecht gerafft, daneben die Stange. */
function standard(c: Ctx, l: Land, x: number, y: number, h: number, t: number): void {
  c.fillStyle = '#8a6a2c'; c.fillRect(x - 2, y - 14, 4, h * 1.75); c.fillStyle = GOLD; c.beginPath(); c.arc(x, y - 17, 6, 0, 7); c.fill();
  c.save(); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + h * 0.5, y + h * 0.12, x + h * 0.44, y + h); c.quadraticCurveTo(x + h * 0.2, y + h * 1.14, x + 2, y + h * 1.02); c.closePath(); c.clip();
  c.save(); c.translate(x - h * 0.15, y - h * 0.1); c.rotate(0.35); flag(c, l, -h * 0.02, -h * 0.24, h * 0.86, h * 1.2, t * 0.25, 0.4); c.restore();
  for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? 'rgba(0,0,0,.28)' : 'rgba(255,255,255,.1)'; poly(c, x + i * h * 0.1, y, x + (i + 1) * h * 0.1, y, x + (i + 0.8) * h * 0.1, y + h * 1.2, x + (i - 0.1) * h * 0.1, y + h * 1.2); }
  c.restore();
}
const grad = (c: Ctx, y0: number, y1: number, ...stops: string[]) => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; };
/** Die Kugel des Logos als Sonne oder Mond mit goldenem Meridian. */
function disc(c: Ctx, x: number, y: number, r: number, a: string, b: string, line: string): void {
  blob(c, b, x, y, r * 2.6, 0.55); c.fillStyle = grad(c, y - r, y + r, a, b); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = line; c.lineWidth = 1.4; for (const q of [0.35, 0.72]) { c.beginPath(); c.ellipse(x, y, r * q, r, 0, 0, 7); c.stroke(); } for (const q of [-0.5, 0, 0.5]) { const v = Math.sqrt(1 - q * q) * r; limb(c, 1.2, x - v, y + q * r, x + v, y + q * r); }
  c.strokeStyle = 'rgba(230,185,63,.8)'; limb(c, 2, x, 0, x, y + r);
}
const skyline = (c: Ctx, y: number, n: number, max: number, body: string, lit: string, s: number) => {
  for (let i = 0; i < n; i++) { const w = FW / n, h = max * (0.3 + 0.7 * hash(i * 3.3 + s)), x = i * w; c.fillStyle = body; c.fillRect(x, y - h, w * 0.94, h + 4); c.fillStyle = lit; for (let yy = y - h + 7; yy < y - 6; yy += 9) for (let xx = x + 5; xx < x + w * 0.94 - 5; xx += 8) if (hash(xx * 1.3 + yy * 2.1) > 0.66) { c.globalAlpha = 0.35 + 0.5 * hash(xx + yy); c.fillRect(xx, yy, 3.4, 4.2); } c.globalAlpha = 1; }
};
/** Mensch im Anzug, 60 hoch, Blick nach rechts; step bewegt die Beine, reach 0 bis 1 hebt die Hand nach vorn. */
function gent(c: Ctx, body: string, step: number, reach: number, tie = ''): void {
  c.strokeStyle = c.fillStyle = body; c.lineCap = c.lineJoin = 'round'; const a = Math.sin(step) * 7;
  limb(c, 5.6, 0, -27, a * 0.4, -14, a, -1, a + 4, -0.6); limb(c, 5.6, 0, -27, -a * 0.4, -14, -a, -1, -a + 4, -0.6);
  poly(c, -6.4, -21, 6, -21, 7.6, -44, 3.4, -48.6, -3.6, -48.6, -7.6, -44);
  limb(c, 4, -4, -45, -7 - a * 0.3, -34, -5 - a * 0.5, -24); limb(c, 4, 4, -45, 7 + reach * 5, -36 - reach, 7 + a * 0.4 + reach * 13, -25 - reach * 11);
  c.fillRect(-2, -51, 4.4, 5); c.beginPath(); c.ellipse(0.8, -55, 4.4, 5.2, 0, 0, 7); c.fill();
  if (tie) { c.fillStyle = IVORY; poly(c, 3, -48, 6.4, -46, 5, -38); c.fillStyle = tie; poly(c, 4.4, -46, 6, -45.4, 5.2, -37); }
}
/** Staatsgast in Groß von der Seite, 180 hoch, Blick nach rechts; reach streckt die Hand zum Gruß. */
function statesman(c: Ctx, body: string, edge: string, skin: string, hair: string, tie: string, reach: number, step: number): void {
  c.lineCap = c.lineJoin = 'round'; const a = Math.sin(step) * 16;
  for (const d of [-1, 1]) { c.fillStyle = c.strokeStyle = d < 0 ? '#0a0f1c' : body; const q = d * a + d * 3; c.beginPath(); c.moveTo(-13, -92); c.lineTo(13, -92); c.lineTo(9 + q, -4); c.lineTo(-6 + q, -4); c.closePath(); c.fill(); c.fillStyle = '#070a12'; c.beginPath(); c.moveTo(-7 + q, -5); c.lineTo(9 + q, -5); c.quadraticCurveTo(22 + q, -3, 22 + q, 0); c.lineTo(-7 + q, 0); c.closePath(); c.fill(); }
  c.fillStyle = skin; poly(c, -7, -152, 7, -150, 7, -136, -7, -136);
  c.fillStyle = body; c.beginPath(); c.moveTo(-6, -142); c.quadraticCurveTo(-21, -138, -21, -120); c.quadraticCurveTo(-19, -100, -18, -82); c.lineTo(16, -82); c.quadraticCurveTo(20, -108, 17, -130); c.quadraticCurveTo(15, -139, 7, -142); c.closePath(); c.fill();
  c.fillStyle = IVORY; poly(c, 5, -143, 13, -138, 14.5, -108); c.fillStyle = tie; poly(c, 9, -139, 13, -137, 15.4, -112, 12.4, -110); c.strokeStyle = edge; c.lineWidth = 1.1; c.beginPath(); c.moveTo(4, -142); c.quadraticCurveTo(7, -120, 14, -104); c.lineTo(15.4, -82); c.moveTo(-20, -120); c.quadraticCurveTo(-18.6, -100, -17.6, -84); c.stroke();
  // Arm: hängt oder streckt sich
  const ex = -2 + 22 * reach, ey = -108 + 2 * reach, hx = 0 + 46 * reach, hy = -84 - 22 * reach; c.strokeStyle = edge; limb(c, 13.6, -5, -132, ex, ey, hx, hy); c.strokeStyle = body; limb(c, 12, -5, -132, ex, ey, hx, hy); const n = Math.hypot(hx - ex, hy - ey) || 1, vx = (hx - ex) / n, vy = (hy - ey) / n;
  c.strokeStyle = IVORY; limb(c, 9, hx + vx * 5, hy + vy * 5, hx + vx * 6, hy + vy * 6); c.strokeStyle = skin; limb(c, 7.6, hx + vx * 9, hy + vy * 9, hx + vx * 16, hy + vy * 16);
  // Kopf im Profil
  c.fillStyle = skin; c.beginPath(); c.moveTo(-9, -168); c.quadraticCurveTo(-8, -180, 3, -180); c.quadraticCurveTo(12, -179, 12, -169); c.lineTo(15.4, -162); c.lineTo(12.4, -160.6); c.lineTo(12.6, -153); c.quadraticCurveTo(10, -149, 3, -149.6); c.lineTo(-6, -154); c.closePath(); c.fill();
  c.fillStyle = hair; c.beginPath(); c.moveTo(-8, -154); c.quadraticCurveTo(-13, -166, -10, -176); c.quadraticCurveTo(-4, -186, 7, -183); c.quadraticCurveTo(13, -181, 12.4, -174); c.quadraticCurveTo(5, -177, 1, -172); c.lineTo(0, -164); c.lineTo(-3, -164); c.lineTo(-4, -155); c.closePath(); c.fill(); c.fillStyle = INK; c.beginPath(); c.ellipse(9.6, -167, 1, 1.4, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(80,30,25,.8)'; limb(c, 1, 9, -156.4, 12.4, -156.8);
}
/** Begleiter von vorn, 180 hoch, nur Umriss mit Lichtkante. */
function aide(c: Ctx, body: string, edge: string): void {
  c.fillStyle = body; c.beginPath(); c.moveTo(-6, -150); c.quadraticCurveTo(-8, -142, -24, -138); c.quadraticCurveTo(-31, -134, -31, -118); c.lineTo(-28, -76); c.lineTo(-18, -76); c.lineTo(-15, 0); c.lineTo(-2, 0); c.lineTo(0, -70); c.lineTo(2, 0); c.lineTo(15, 0); c.lineTo(18, -76); c.lineTo(28, -76); c.lineTo(31, -118); c.quadraticCurveTo(31, -134, 24, -138); c.quadraticCurveTo(8, -142, 6, -150); c.closePath(); c.fill();
  c.beginPath(); c.ellipse(0, -164, 10, 13.4, 0, 0, 7); c.fill(); c.strokeStyle = edge; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-8, -141); c.lineTo(0, -116); c.lineTo(8, -141); c.moveTo(24, -138); c.quadraticCurveTo(31, -134, 31, -118); c.lineTo(28, -78); c.moveTo(6, -174); c.quadraticCurveTo(11, -168, 9, -156); c.stroke();
}
const flashes = (c: Ctx, t: number, spots: readonly [number, number][], from: number) => {
  if (t < from) return;
  spots.forEach(([x, y], i) => { const q = (t * (1.1 + 0.3 * hash(i)) + hash(i * 7.7) * 3) % 1.9; if (q < 0.16) { const a = 1 - q / 0.16; blob(c, '#ffffff', x, y, 62 * a + 24, a); blob(c, '#cfe2ff', x, y, 190, a * 0.22); } });
};

/** Weltkugel aus der laufenden Partie: je Bildpunkt die Zelle, dazu Licht vom oberen Rand. */
class Ball {
  readonly cv = document.createElement('canvas');
  private img: ImageData; private px: { i: number; lat: number; lon: number; z: number }[] = [];
  private ctx: Ctx;
  constructor(private m: Globe, private hi: readonly number[], tilt: number, readonly D = 380) {
    this.cv.width = this.cv.height = D; this.ctx = this.cv.getContext('2d')!; this.img = this.ctx.createImageData(D, D);
    const R = D / 2 - 1, st = Math.sin(tilt), ct = Math.cos(tilt);
    for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) {
      const u = (x + 0.5 - D / 2) / R, v = (D / 2 - y - 0.5) / R, q = u * u + v * v; if (q > 1) continue;
      const z = Math.sqrt(1 - q), Y = v * ct + z * st, Z = z * ct - v * st;
      this.px.push({ i: y * D + x, lat: Math.asin(Math.max(-1, Math.min(1, Y))), lon: Math.atan2(u, Z), z: Math.min(1, 0.3 + 0.78 * z + 0.12 * v) * Math.min(1, (1 - Math.sqrt(q)) * R) });
    }
  }
  paint(lon: number, glow: number): void {
    const { W, H, owner, colors } = this.m, d = this.img.data;
    for (const p of this.px) {
      const y = Math.min(H - 1, ((0.5 - p.lat / Math.PI) * H) | 0); let x = (((p.lon + lon) / (2 * Math.PI) + 0.5) * W) | 0; x = ((x % W) + W) % W;
      const o = owner[y * W + x], c = colors[o], j = p.i * 4, edge = c && owner[y * W + ((x + 1) % W)] !== o ? 0.6 : 1;
      let r = 20, g = 48, b = 78;
      if (c) { if (this.hi.includes(o)) { const q = this.hi.indexOf(o) ? [238, 90, 60] : [230, 185, 63]; r = q[0] * glow; g = q[1] * glow; b = q[2] * glow; } else { r = 58 + c[0] * 0.2; g = 74 + c[1] * 0.2; b = 84 + c[2] * 0.2; } }
      d[j] = r * p.z * edge; d[j + 1] = g * p.z * edge; d[j + 2] = b * p.z * edge; d[j + 3] = 255;
    }
    this.ctx.putImageData(this.img, 0, 0);
  }
}

/** Vergrößerung und Verschiebung der 1000 breiten Kulisse; damit liegen auch Tippflächen genau auf dem Bild. */
export const view = (w: number, h: number, t: number): [number, number, number] => { const z = Math.max(w / FW, h / FH) * (1.02 + 0.05 * (1 - Math.exp(-t / 9))); return [z, w / 2 - (FW * z) / 2, h / 2 + (FH * z - h) * 0.06 - (FH * z) / 2]; };
/** Diese Szenen sind schon in der Palette des Spiels gemalt, alle anderen bekommen sie von dress (tone.ts). */
const OWN_STYLE: ReadonlySet<string> = new Set(['globe', 'arrival', 'table', 'deal', 'leave', 'phone', 'podium', 'battle', 'plot', 'paper', 'ballot', 'ramp', 'topic', 'visit', 'council', 'newyear', 'crisis', 'cell', 'lead', 'coup']);
export class FilmSet {
  private layers = new Map<string, HTMLCanvasElement>();
  private scenes = new Map<string, Scene>();
  private ball: { key: Shot; b: Ball; at: number } | null = null;
  clear(): void { this.layers.clear(); this.scenes.clear(); this.ball = null; this.home = null; }

  private layer(c: Ctx, key: string, res: number, draw: (c: Ctx) => void): void {
    let l = this.layers.get(key);
    if (!l) { l = Object.assign(document.createElement('canvas'), { width: Math.round(FW * res), height: Math.round(FH * res) }); const q = l.getContext('2d')!; q.scale(res, res); q.lineCap = 'round'; draw(q); this.layers.set(key, l); }
    c.drawImage(l, 0, 0, FW, FH);
  }

  paint(c: Ctx, s: Shot, f: Take): void {
    const { w, h, k } = f, t = f.still ? 6 : f.t;
    c.setTransform(k, 0, 0, k, 0, 0);
    if (s.k === 'scene') {
      const key = `${s.kind}${w}x${h}`; let q = this.scenes.get(key);
      if (!q) { this.scenes.clear(); this.scenes.set(key, (q = new Scene(s.kind, w, h, k, 0.55, h > w ? 0.62 : 0.7))); }
      q.draw(c, 5 + t); return;
    }
    // Bild füllen und ganz langsam heranfahren
    const [z] = view(w, h, t), res = Math.min(2, Math.max(w / FW, h / FH) * k * 1.05);
    c.save(); c.translate(w / 2, h / 2 - (FH * z - h) * -0.06); c.scale(z, z); c.translate(-FW / 2, -FH / 2); c.lineCap = 'round';
    const go = (): void => this.stage(c, s, f, t, res);
    if (OWN_STYLE.has(s.k)) go(); else dress(c, s.k, go);
    c.restore();
  }

  /** Bilderwand aus fertigen Kulissen: jede hängt verkleinert in ihrem Rahmen */
  private wall(c: Ctx, of: readonly Shot[], f: Take, t: number, res: number): void {
    c.fillStyle = '#4c6470'; c.fillRect(-60, -60, 1120, 820); c.fillStyle = '#556e7a'; for (let i = 0; i < 12; i++) c.fillRect(-60 + i * 100, -60, 50, 820);
    pinned(c, t, of.length, (i) => { c.translate(141, 124); c.scale(0.34, 0.34); c.translate(-500, -390); anew(c, of[i].k); const go = (): void => this.stage(c, of[i], { ...f, b: 4 + t }, t + 3, res); if (OWN_STYLE.has(of[i].k)) plain(c, go); else go(); }, (w) => { c.fillStyle = '#ffd45e'; c.beginPath(); c.arc(w / 2, 4, 8, 0, 7); c.fill(); }, sceneSpot);
  }

  private stage(c: Ctx, s: Shot, f: Take, t: number, res: number): void {
    switch (s.k) {
      case 'wall': this.wall(c, s.of, f, t, res); break;
      case 'extra': drawExtra(c, s, t, f.still ? 4 : f.b, () => { const go = (): void => this.stage(c, s.of, { ...f, b: 4 + t }, t + 3, res); anew(c, s.of.k); if (OWN_STYLE.has(s.of.k)) plain(c, go); else go(); }); break;
      case 'globe': this.globe(c, s, t, res); break;
      case 'arrival': this.arrival(c, s, t, res); break;
      case 'table': this.table(c, s, t, res, f.talk); break;
      case 'deal': this.deal(c, s, t, res); break;
      case 'leave': this.leave(c, s, t, res); break;
      case 'phone': if (s.blink) drawBlink(c, s.blink, s.face.name, t, f.b); else this.phone(c, s, t, res, f.talk); break;
      case 'podium': this.podium(c, s.clap && s.clap.hit === undefined ? { ...s, crowd: 100 * clapLoud(s.clap.way, f.b) } : s, t, res); if (s.clap) drawClap(c, s.clap, t, f.b); break;
      case 'battle': if (s.scout) drawScout(c, s.scout, t, f.b, rgb(s.own), rgb(s.foe)); else this.battle(c, s, t, f.still ? 3 : f.b, res); break;
      case 'plot': this.plot(c, s, t, f.still ? 3 : f.b, res); break;
      case 'paper': this.paper(c, s, t, res); break;
      case 'ballot': this.ballot(c, s, t, res); break;
      case 'ramp': this.ramp(c, s, t, res); break;
      case 'topic': this.topic(c, s, t, res); break;
      case 'visit': this.visit(c, s, t, res, f.talk, f.h > f.w); break;
      case 'council': this.council(c, s, t, res); break;
      case 'sky': drawSky(c, s, t, f.still ? 9 : f.b); break;
      case 'placard': drawPlacard(c, s, t, f.still ? 4 : f.b, { bust: (x, y, k, mood) => at(c, x - 42 * k, y, k, () => drawBust(c, s.face.name, s.face.trait, s.face.level, { mood, talk: 0, blink: 0 })), skin: looksOf(s.face.name)[0], coat: coatOf(s.face.name, s.face.trait) }); break;
      case 'newyear': this.newyear(c, s, t, res); break;
      case 'lanes': drawLanes(c, s, t, f.still ? 4 : f.b, f.still, (x, y, w, h) => flag(c, s.own, x, y, w, h, t)); break;
      case 'safe': drawSafe(c, s, t, f.still ? 4 : f.b); break;
      case 'proving': drawProving(c, s, t, f.still ? 5 : f.b); break;
      case 'bridge': drawBridge(c, s, t, f.still ? 4 : f.b, f.still); break;
      case 'tvduel': drawDuel(c, s, t, f.still ? 4 : f.b); break;
      case 'lander': drawLander(c, s, t, f.still ? 4 : f.b); break;
      case 'crane': drawCrane(c, s, t, f.still && s.what !== 'swing' ? 4 : f.b); break;
      case 'balloon': drawBalloon(c, s, t, f.still ? 4 : f.b); break;
      case 'photo': drawPhoto(c, s, t, f.still && s.what !== 'aim' ? 4 : f.b, (l, x, y, w, h) => flag(c, l, x, y, w, h, t)); break;
      case 'crest': drawCrest(c, s, t, f.still ? 4 : f.b, (l, x, y, w, h) => flag(c, l, x, y, w, h, t)); break;
      case 'museum': drawMuseum(c, s, t, f.still ? 4 : f.b); break;
      case 'salvo': drawSalvo(c, s, t, f.still ? 4 : f.b); break;
      case 'shred': drawShred(c, s, t, f.still ? 4 : f.b); break;
      case 'coon': drawCoon(c, s, t, f.still ? 4 : f.b); break;
      case 'floats': drawFloats(c, s, t); break;
      case 'vitrine': drawVitrine(c, s, t, f.still ? 4 : f.b); break;
      case 'cogs': drawCogs(c, s, t, f.still ? 4 : f.b); break;
      case 'hall': drawHall(c, s, t, f.still ? 4 : f.b); break;
      case 'coup': drawCoup(c, s, t); break;
      case 'palace': drawPalace(c, s, t, f.still ? 4 : f.b); break;
      case 'exact': drawExact(c, s, t); break;
      case 'square': drawSquare(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7)); break;
      case 'caper': (s.more ? drawEncore : drawCaper)(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.4)); break;
      case 'parting': drawParting(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7)); break;
      case 'midnight': drawMidnight(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7)); break;
      case 'echo': drawEcho(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7)); break;
      case 'tale': drawTale(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7)); break;
      case 'signing': drawSigning(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7)); break;
      case 'op': drawOp(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7), s.more ? SCENES_B : undefined); break;
      case 'conquest': drawConquest(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7)); break;
      case 'firstday': drawFirstDay(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7)); break;
      case 'daybreak': drawDaybreak(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7)); break;
      case 'carpet': drawCarpet(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7)); break;
      case 'afield': drawAfield(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7), (id, x, y, k) => at(c, x - 48 * k, y - 96 * k, k, () => castBust(c, id))); break;
      case 'plaza': drawPodium(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7)); break;
      case 'redline': drawRedline(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7), (id, x, y, k) => at(c, x - 48 * k, y - 96 * k, k, () => castBust(c, id))); break;
      case 'rung': drawRung(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7)); break;
      case 'bows': drawBows(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7), (id, x, y, k) => at(c, x - 48 * k, y - 96 * k, k, () => castBust(c, id))); break;
      case 'longnight': drawLongNight(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7)); break;
      case 'verdict': drawVerdict(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7)); break;
      case 'rally': drawRally(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7)); break;
      case 'tiding': drawTiding(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7)); break;
      case 'radio': drawRadio(c, s, t, f.still ? 3 : f.b); break;
      case 'flee': drawFlee(c, s, t, f.still ? 4 : f.b); break;
      case 'album': drawAlbum(c, s, t, f.still ? 4 : f.b, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7), bust: (x, y, k, mood) => at(c, x, y, k, () => drawBust(c, 'Greta Lindner', 'attack', 1, { mood, talk: 0, blink: 0 })) }); break;
      case 'penpal': drawPenpal(c, s, t, f.still ? 4 : f.b); break;
      case 'heist': drawHeist(c, s, t, f.still ? 4 : f.b); break;
      case 'pancake': drawPancake(c, s, t, f.still ? 4 : f.b); break;
      case 'dud': drawDud(c, s, t, f.still ? 4 : f.b); break;
      case 'seek': drawSeek(c, s, t, f.still ? 4 : f.b); break;
      case 'morse': drawMorse(c, s, t, f.still ? 4 : f.b, f.still); break;
      case 'bike': drawBike(c, s, t, f.still ? 4 : f.b); break;
      case 'sheep': drawSheep(c, s, t, f.still ? 4 : f.b); break;
      case 'circus': drawCircus(c, s, t, f.still ? 4 : f.b); break;
      case 'loaf': drawLoaf(c, s, t, f.still ? 4 : f.b); break;
      case 'cup': drawCup(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0)); break;
      case 'upshot': drawUpshot(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7)); break;
      case 'homeward': drawHomeward(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7), (x, y, k) => at(c, x - 48 * k, y + 2 * Math.sin(t * 2.4), k, () => castBust(c, 'otto'))); break;
      case 'evening': { const w = (t + 1.4) % 4.1; drawEvening(c, s, t, f.b, (q, x, y, k, mood, shut) => at(c, x - 42 * k, y + Math.sin(t * 1.5 + x) * 1.5, k, () => drawBust(c, q.name, q.trait, q.level, { mood, talk: 0, blink: shut ? 1 : w < 0.16 ? 1 - Math.abs(w / 0.08 - 1) : 0 }))); break; }
      case 'pockets': { const w = (t + 1.4) % 4.1; drawPockets(c, s, t, f.b, (q, x, y, k, mood, shut) => at(c, x - 42 * k, y + Math.sin(t * 1.5 + x) * 1.5, k, () => drawBust(c, q.name, q.trait, q.level, { mood, talk: 0, blink: shut ? 1 : w < 0.16 ? 1 - Math.abs(w / 0.08 - 1) : 0 }))); break; }
      case 'barter': drawBarter(c, s, t, f.still ? 4 : f.b); break;
      case 'dark': drawDark(c, s, t, f.still ? 4 : f.b); break;
      case 'pet': drawPetShot(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7)); break;
      case 'moment': drawMoment(c, s, t, f.still ? 4 : f.b, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.6)); break;
      case 'ribbon': drawRibbon(c, s, t, f.still ? 4 : f.b, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.6), RIBBONS_B); break;
      case 'premiere': drawPremiere(c, s, t, f.still ? 4 : f.b, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.6)); break;
      case 'prank': { const w = (t + 0.7) % 4.1; drawPrank(c, s, t, f.still ? 4 : f.b, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.6), bust: (a, x, y, k, mood) => at(c, x, y + Math.sin(t * 1.5) * 1.5, k, () => drawBust(c, a.name, a.trait, a.level, { mood, talk: 0, blink: w < 0.16 ? 1 - Math.abs(w / 0.08 - 1) : 0 })) }); break; }
      case 'incog': drawIncog(c, s, t, f.still ? 4 : f.b, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.6)); break;
      case 'movie': drawMovie(c, s, t, f.still ? 4 : f.b, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.6)); break;
      case 'dive': drawDive(c, s, t, f.still ? 4 : f.b, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.6)); break;
      case 'capsule': drawCapsule(c, s, t, f.still ? 4 : f.b, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.6)); break;
      case 'magic': drawMagic(c, s, t, f.still && s.what !== 'shuffle' ? 4 : f.b, f.still); break;
      case 'cake': drawCake(c, s, t, f.still ? 4 : f.b); break;
      case 'zodiac': drawZodiac(c, s, t, f.still ? 4 : f.b); break;
      case 'shadow': drawShadow(c, s, t, f.still ? 4 : f.b); break;
      case 'tower': drawTower(c, s, t, f.still ? 4 : f.b); break;
      case 'parcel': drawParcel(c, s, t, f.still && s.what !== 'aim' && s.what !== 'fall' ? 4 : f.b); break;
      case 'sale': drawSale(c, s, t, f.b, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7) }); break;
      case 'court': drawCourt(c, s, t, f.b, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7) }); break;
      case 'scent': drawScent(c, s, t, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7) }); break;
      case 'trip': drawTrip(c, s, t, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7) }); break;
      case 'haggle': drawHaggle(c, s, t, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7) }); break;
      case 'bluff': drawBluff(c, s, t, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7) }); break;
      case 'intern': drawIntern(c, s, t); break;
      case 'newsroom': drawNewsroom(c, s, t, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7) }); break;
      case 'cheek': drawCheek(c, s, t, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7) }); break;
      case 'overlord': drawOverlord(c, s, t, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7) }); break;
      case 'climb': drawClimb(c, s, t, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7) }); break;
      case 'epoch': drawEpoch(c, s, t, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7) }); break;
      case 'visitor': drawVisitor(c, s, t, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7) }); break;
      case 'tick': drawTick(c, s, t, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7) }); break;
      case 'salon': drawSalon(c, s, t, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7) }); break;
      case 'drake': drawDrake(c, s, t, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7) }); break;
      case 'arena': drawArena(c, s, t, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7) }); break;
      case 'question': drawDeal(c, s, t, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7) }); break;
      case 'race': drawRace(c, s, t, f.b, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7) }); break;
      case 'tug': drawTug(c, s, t, f.still && s.what !== 'aim' ? 4 : f.b, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7) }); break;
      case 'angling': drawAngling(c, s, t, f.still && s.what !== 'aim' ? 0.9 : f.b); break;
      case 'passes': drawPasses(c, s, t, f.still ? 1 : f.b); break;
      case 'atlas': drawAtlas(c, s, t, f.still ? 1 : f.b); break;
      case 'marbles': drawMarbles(c, s, t, f.still ? 1 : f.b); break;
      case 'suitcase': drawSuitcase(c, s, t, f.still ? 1 : f.b); break;
      case 'fireworks': drawFireworks(c, s, t, f.still ? 1 : f.b); break;
      case 'soapbox': drawSoapbox(c, s, t, f.b); break;
      case 'geese': drawGeese(c, s, t, f.b); break;
      case 'canteen': drawCanteen(c, s, t, f.b); break;
      case 'rope': drawRope(c, s, t, f.b); break;
      case 'golf': drawGolf(c, s, t, f.b); break;
      case 'roof': drawRoof(c, s, t, f.b); break;
      case 'conga': drawConga(c, s, t, f.b); break;
      case 'maze': drawMaze(c, s, t, f.b); break;
      case 'pong': drawPong(c, s, t, f.b); break;
      case 'mosaic': drawMosaic(c, s, t, f.b); break;
      case 'gridlock': drawGridlock(c, s, t, f.b); break;
      case 'paddock': drawPaddock(c, s, t, f.b); break;
      case 'orchard': drawOrchard(c, s, t, f.b); break;
      case 'anagram': drawAnagram(c, s, t, f.b); break;
      case 'junction': drawJunction(c, s, t, f.still && s.what !== 'run' ? 4 : f.b); break;
      case 'fair': drawFair(c, s, t, f.still && s.what !== 'play' ? 4 : f.b, (x, y, k) => at(c, x - 48 * k, y - 96 * k, k, () => castBust(c, 'otto'))); break;
      case 'cave': drawCave(c, s, t, f.still ? 4 : f.b); break;
      case 'cargo': drawCargo(c, s, t, f.still ? 4 : f.b, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7)); break;
      case 'soda': drawSoda(c, s, t, f.still ? 4 : f.b); break;
      case 'gourd': drawGourd(c, s, t, f.still ? 4 : f.b); break;
      case 'egg': drawEgg(c, s, t, f.still ? 4 : f.b); break;
      case 'curl': { const w = (t + 1.4) % 4.1; drawCurl(c, s, t, f.still ? 60 : f.b, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7), bust: (x, y, k, mood) => at(c, x, y + Math.sin(t * 1.5) * 1.5, k, () => drawBust(c, s.face.name, s.face.trait, s.face.level, { mood, talk: 0, blink: w < 0.16 ? 1 - Math.abs(w / 0.08 - 1) : 0 })) }); break; }
      case 'span': drawSpan(c, s, t, f.still ? 4 : f.b, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.7)); break;
      case 'still': drawStill(c, s, t, f.still ? 4 : f.b, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.6)); break;
      case 'floe': drawFloe(c, s, t, f.still ? 4 : f.b, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.8)); break;
      case 'tour': drawTour(c, s, t, f.still ? 4 : f.b); break;
      case 'champs': drawChamps(c, s, t, f.still ? 4 : f.b, { cast: (id, x, y, k) => at(c, x - 48 * k, y - 96 * k, k, () => castBust(c, id)), own: (x, y, k) => at(c, x - 42 * k, y, k, () => drawBust(c, s.face.name, s.face.trait, s.face.level, { mood: 1, talk: 0, blink: 0 })) }); break;
      case 'accord': { const w = (t + 1.4) % 4.1, bust = (q: Face) => (x: number, y: number, k: number, mood: number): void => at(c, x - 42 * k, y, k, () => drawBust(c, q.name, q.trait, q.level, { mood, talk: 0, blink: w < 0.16 ? 1 - Math.abs(w / 0.08 - 1) : 0 })); drawAccord(c, s, t, f.still ? 4 : f.b, { own: bust(s.own), guest: bust(s.guest), flag: (own, x, y, wd, h) => flag(c, s.lands[own ? 0 : 1], x, y, wd, h, t * 0.6 + x, 0.5) }); break; }
      case 'entrance': { const w = (t + 1.4) % 4.1, bust = (q: Face) => (x: number, y: number, k: number, mood: number): void => at(c, x - 42 * k, y, k, () => drawBust(c, q.name, q.trait, q.level, { mood, talk: 0, blink: w < 0.16 ? 1 - Math.abs(w / 0.08 - 1) : 0 })); drawEntrance(c, s, f.still ? 5 : t, { guest: bust(s.guest), host: bust(s.host), flag: (g, x, y, wd, h) => flag(c, s.lands[g ? 0 : 1], x, y, wd, h, t * 0.6 + x, 0.5) }); break; }
      case 'tipoff': drawTipoff(c, s, t, f.still ? 5 : f.b, { cast: (id, x, y, k) => at(c, x - 48 * k, y - 96 * k, k, () => castBust(c, id)) }); break;
      case 'movein': { const w = (t + 1.4) % 4.1; drawMoveIn(c, s, t, f.still ? 5 : f.b, { cast: (id, x, y, k) => at(c, x - 48 * k, y - 96 * k, k, () => castBust(c, id)), own: (x, y, k, mood) => at(c, x - 42 * k, y, k, () => drawBust(c, s.face.name, s.face.trait, s.face.level, { mood, talk: 0, blink: w < 0.16 ? 1 - Math.abs(w / 0.08 - 1) : 0 })), flag: (x, y, wd, h) => flag(c, s.own, x, y, wd, h, t * 0.6 + x, 0.5) }); break; }
      case 'nabbed': { const w = (t + 1.4) % 4.1; drawNabbed(c, s, t, f.still ? 5 : f.b, { bust: (x, y, k, mood) => at(c, x - 42 * k, y, k, () => drawBust(c, s.face.name, s.face.trait, s.face.level, { mood, talk: 0, blink: w < 0.16 ? 1 - Math.abs(w / 0.08 - 1) : 0 })), flag: (x, y, wd, h) => flag(c, s.land, x, y, wd, h, t * 0.6 + x, 0.5) }); break; }
      case 'stash': drawStash(c, s, t, f.still ? 5 : f.b); break;
      case 'liftoff': drawLift(c, s, t, f.still ? 5 : f.b); break;
      case 'poll': drawPoll(c, s, t, f.still ? 5 : f.b, { cast: (id, x, y, k) => at(c, x - 48 * k, y - 96 * k, k, () => castBust(c, id)) }); break;
      case 'ashore': drawAshore(c, s, t, f.still ? 5 : f.b, { cast: (id, x, y, k) => at(c, x - 48 * k, y - 96 * k, k, () => castBust(c, id)), flag: (x, y, w, h) => flag(c, s.land, x, y, w, h, t * 0.6 + x, 0.5) }); break;
      case 'match': { const w = (t + 1.4) % 4.1; drawMatch(c, s, t, f.still ? 4 : f.b, { foe: (x, y, k) => at(c, x - 48 * k, y - 96 * k, k, () => castBust(c, s.id)), own: (x, y, k, mood) => at(c, x - 42 * k, y, k, () => drawBust(c, s.face.name, s.face.trait, s.face.level, { mood, talk: 0, blink: w < 0.16 ? 1 - Math.abs(w / 0.08 - 1) : 0 })) }); break; }
      case 'praline': { const w = (t + 1.4) % 4.1; drawPraline(c, s, t, f.still ? 4 : f.b, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.4), bust: (x, y, k, mood) => at(c, x, y + Math.sin(t * 1.5) * 1.5, k, () => drawBust(c, s.face.name, s.face.trait, s.face.level, { mood, talk: 0, blink: w < 0.16 ? 1 - Math.abs(w / 0.08 - 1) : 0 })) }); break; }
      case 'snowball': { const w = (t + 1.4) % 4.1; drawSnowball(c, s, t, f.still ? 4 : f.b, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.4), bust: (x, y, k, mood) => at(c, x, y + Math.sin(t * 1.5) * 1.5, k, () => drawBust(c, s.face.name, s.face.trait, s.face.level, { mood, talk: 0, blink: w < 0.16 ? 1 - Math.abs(w / 0.08 - 1) : 0 })) }); break; }
      case 'four': { const w = (t + 1.4) % 4.1; drawFour(c, s, t, f.still ? 4 : f.b, { flag: (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0.4), bust: (x, y, k, mood) => at(c, x, y + Math.sin(t * 1.5) * 1.5, k, () => drawBust(c, s.face.name, s.face.trait, s.face.level, { mood, talk: 0, blink: w < 0.16 ? 1 - Math.abs(w / 0.08 - 1) : 0 })) }); break; }
      case 'quiz': drawQuiz(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0)); break;
      case 'raft': drawRaft(c, s, t, f.still ? 4 : f.b); break;
      case 'glyph': drawGlyph(c, s, t, f.still ? 4 : f.b); break;
      case 'veil': drawVeil(c, s, t, f.still ? 4 : f.b); break;
      case 'coin': drawCoin(c, s, t, f.still ? 4 : f.b); break;
      case 'sweep': drawSweep(c, s, t, f.still ? 4 : f.b); break;
      case 'quest': drawQuest(c, s, t, f.still ? 4 : f.b); break;
      case 'lamp': drawLamp(c, s, t, f.still ? 4 : f.b); break;
      case 'sock': drawSock(c, s, t, f.still ? 4 : f.b); break;
      case 'dog': drawDog(c, s, t, f.still ? 4 : f.b); break;
      case 'boat': drawBoat(c, s, t, f.still ? 4 : f.b); break;
      case 'train': drawTrain(c, s, t, f.still ? 4 : f.b); break;
      case 'town': drawTown(c, s, t, f.still ? 4 : f.b); break;
      case 'lion': drawLion(c, s, t, f.still ? 4 : f.b); break;
      case 'rat': drawRat(c, s, t, f.still ? 4 : f.b); break;
      case 'fake': drawFake(c, s, t, f.still ? 4 : f.b); break;
      case 'band': drawBand(c, s, t, f.b); break;
      case 'blaze': drawBlaze(c, s, t, f.still ? 4 : f.b); break;
      case 'outage': drawOutage(c, s, t, f.still ? 4 : f.b); break;
      case 'feast': drawFeast(c, s, t, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0)); break;
      case 'kick': drawKick(c, s, t, f.still ? 4 : f.b, (l, x, y, w, h) => flag(c, l, x, y, w, h, t, 0)); break;
      case 'cipher': drawCipher(c, s, t, f.still ? 4 : f.b); break;
      case 'hunt': drawHunt(c, s, t, f.still ? 4 : f.b, (x, y, w, h) => flag(c, s.flagOf, x, y, w, h, t)); break;
      case 'countdown': drawCount(c, s, t, f.still ? 2 : f.b, f.b); break;
      case 'sneak': drawSneak(c, s, t, f.still ? 1 : f.b); break;
      case 'lineup': drawLineup(c, s, t, f.still ? 3 : f.b); break;
      case 'lead': drawLead(c, s.id, t); break;
      case 'crisis': this.crisis(c, s, t, res); break;
      case 'cell': this.cell(c, s, t, f.still ? 3 : f.b, res, f.talk); break;
    }
  }

  private globe(c: Ctx, s: Extract<Shot, { k: 'globe' }>, t: number, res: number): void {
    const { W, H } = s.map, geo = (i: number) => ({ lat: (0.5 - (((i / W) | 0) + 0.5) / H) * Math.PI, lon: (((i % W) + 0.5) / W - 0.5) * 2 * Math.PI });
    const a = geo(s.from), b = geo(s.to), dl = Math.atan2(Math.sin(b.lon - a.lon), Math.cos(b.lon - a.lon)), tilt = Math.max(-0.9, Math.min(0.9, (a.lat + b.lat) / 2 - 0.12));
    if (this.ball?.key !== s) this.ball = { key: s, b: new Ball(s.map, s.hi, tilt), at: -9 };
    this.layer(c, 'stars', res, (q) => { q.fillStyle = grad(q, 0, FH, '#040914', '#0b1830', '#14294a'); q.fillRect(0, 0, FW, FH); for (let i = 0; i < 240; i++) { q.fillStyle = `rgba(244,239,227,${0.15 + 0.6 * hash(i * 1.9)})`; const r = i % 9 ? 1.1 : 2; q.fillRect(hash(i) * FW, hash(i * 3.7) * FH, r, r); } });
    const cx = 500, cy = 226, R = 196 + 40 * span(t, 0, 5), mid = a.lon + dl / 2, lon = mid - (s.spin ? 2.6 : 0.7) * (1 - span(t, 0, s.spin ? 3.4 : 2.2)) + 0.03 * Math.sin(t * 0.3);
    if (t - this.ball.at > 0.045 || t < this.ball.at) { this.ball.b.paint(lon, 0.86 + 0.14 * Math.sin(t * 3)); this.ball.at = t; }
    blob(c, '#5f9ec9', cx, cy, R * 1.42, 0.5); c.drawImage(this.ball.b.cv, cx - R, cy - R, R * 2, R * 2);
    c.strokeStyle = 'rgba(160,205,235,.5)'; c.lineWidth = 1.6; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke();
    const spot = (lat: number, lo: number, up = 1) => { const q = lo - lon, x = Math.cos(lat) * Math.sin(q), y0 = Math.sin(lat), z0 = Math.cos(lat) * Math.cos(q); return [cx + R * up * x, cy - R * up * (y0 * Math.cos(tilt) - z0 * Math.sin(tilt)), y0 * Math.sin(tilt) + z0 * Math.cos(tilt)] as const; };
    const ping = (g: { lat: number; lon: number }, col: string, from: number) => { if (t < from) return; const [x, y, z] = spot(g.lat, g.lon); if (z < 0) return; const q = (t * 0.8) % 1; c.strokeStyle = col; c.globalAlpha = 1 - q; c.lineWidth = 2.4; c.beginPath(); c.arc(x, y, 6 + q * 26, 0, 7); c.stroke(); c.globalAlpha = 1; c.fillStyle = IVORY; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); };
    if (s.from !== s.to) { // Bogen vom Angreifer zum Ziel
      const n = 40, end = Math.round(n * span(t, 1.6, 3.4)); c.strokeStyle = '#ff8a5e'; c.lineWidth = 4; c.beginPath();
      for (let i = 0; i <= end; i++) { const q = i / n, [x, y] = spot(a.lat + (b.lat - a.lat) * q, a.lon + dl * q, 1 + 0.16 * Math.sin(q * Math.PI)); if (i) c.lineTo(x, y); else c.moveTo(x, y); } if (end) c.stroke();
      ping(b, '#ff8a5e', 3.2);
    }
    ping(a, GOLD, s.spin ? 2.8 : 0.8);
  }

  private arrival(c: Ctx, s: Extract<Shot, { k: 'arrival' }>, t: number, res: number): void {
    this.layer(c, 'field', res, (q) => {
      q.fillStyle = grad(q, 0, 400, '#1b2546', '#5b4663', '#c9725a', '#f5c27c'); q.fillRect(0, 0, FW, 420);
      for (let i = 0; i < 26; i++) { q.save(); q.translate(hash(i * 1.7) * FW, 30 + 230 * hash(i + 3)); q.scale(4.6, 0.42); blob(q, i % 3 ? '#4a3450' : '#ffc98a', 0, 0, 34 + 40 * hash(i * 2.9), 0.16); q.restore(); }
      disc(q, 660, 262, 118, '#fff0c4', '#f3a765', 'rgba(140,60,40,.35)'); skyline(q, 382, 34, 62, '#5a3f56', '#ffdc9a', 5);
      q.fillStyle = '#2b2a42'; q.fillRect(0, 358, 1000, 30); q.fillRect(842, 236, 16, 130); poly(q, 822, 238, 878, 238, 868, 212, 832, 212); q.fillStyle = '#ffe2a4'; poly(q, 830, 234, 870, 234, 864, 217, 836, 217); for (let i = 0; i < 40; i++) { q.globalAlpha = 0.4 + 0.5 * hash(i); q.fillRect(6 + i * 25, 366, 16, 9); } q.globalAlpha = 1;
      q.fillStyle = grad(q, 386, 560, '#4b4258', '#1d2136', '#0b1120'); q.fillRect(0, 386, FW, 180); q.strokeStyle = 'rgba(255,214,150,.25)'; limb(q, 1.4, 0, 388, FW, 388);
      q.fillStyle = 'rgba(255,214,150,.5)'; for (let i = 0; i < 12; i++) q.fillRect(i * 90 + 10, 508, 46, 4);
    });
    const roll = 1 - span(t, 0, 3.2), px = 262 + roll * 560, still = roll < 0.02;
    // Teppich rollt aus, sobald die Maschine steht
    const carpet = span(t, 2.6, 3.8); c.fillStyle = '#a3262b'; poly(c, 372, 442, 372 + 520 * carpet, 442, 372 + 560 * carpet, 462, 360, 462); c.fillStyle = 'rgba(255,220,160,.35)'; c.fillRect(372, 442, 520 * carpet, 1.6);
    at(c, px, 372, 1, () => {
      c.fillStyle = 'rgba(5,8,18,.4)'; c.beginPath(); c.ellipse(0, 74, 300, 10, 0, 0, 7); c.fill();
      const body = grad(c, -56, 40, '#f7ead0', '#d9c6b8', '#6d6480');
      c.fillStyle = '#4e4866'; poly(c, 130, -20, 250, -78, 282, -78, 214, -8); // Leitwerk hinten
      c.save(); c.beginPath(); c.moveTo(168, -34); c.lineTo(246, -142); c.lineTo(292, -142); c.lineTo(272, -20); c.closePath(); c.fillStyle = '#e8dcc6'; c.fill(); c.clip(); flag(c, s.guest, 196, -140, 104, 78, 0, 0); c.restore();
      c.fillStyle = body; c.beginPath(); c.moveTo(-292, 4); c.quadraticCurveTo(-286, -38, -214, -50); c.lineTo(170, -50); c.quadraticCurveTo(268, -44, 300, -26); c.quadraticCurveTo(250, 10, 150, 32); c.lineTo(-214, 36); c.quadraticCurveTo(-290, 34, -292, 4); c.fill();
      c.fillStyle = rgb(s.guest); c.beginPath(); c.moveTo(-291, 8); c.lineTo(228, 2); c.lineTo(196, 14); c.lineTo(-287, 18); c.fill(); c.fillStyle = '#22304c'; poly(c, -276, -22, -246, -34, -236, -22, -268, -12);
      for (let i = 0; i < 20; i++) { c.fillStyle = i % 4 === 1 ? '#5b5870' : '#ffe2a4'; c.beginPath(); c.roundRect(-196 + i * 18.5, -26, 8, 12, 3); c.fill(); }
      c.fillStyle = '#8b8098'; poly(c, -40, 18, 70, 18, 176, 60, 128, 62); c.fillStyle = '#3a3a56'; c.beginPath(); c.roundRect(-14, 34, 76, 26, 12); c.fill(); c.fillStyle = '#c9b9b0'; c.beginPath(); c.ellipse(-12, 47, 7, 12, 0, 0, 7); c.fill();
      c.fillStyle = INK; c.fillRect(-218, 34, 5, 28); c.fillRect(70, 32, 6, 28); for (const [x, y] of [[-215, 66], [66, 66], [82, 66]]) { c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); }
    });
    // Tür, Treppe und Gast; die Tür sitzt am rechten Ende des Rumpfs
    if (still) {
      const up = span(t, 3.1, 3.9), dx = 352; c.fillStyle = '#ffe9b8'; c.beginPath(); c.roundRect(dx - 13, 332, 26, 44 * up, 3); c.fill(); blob(c, '#ffe2a4', dx, 354, 70, 0.4 * up);
      c.globalAlpha = up; c.strokeStyle = '#c8b9b6'; limb(c, 4, dx + 10, 377, dx + 74, 446); limb(c, 2, dx + 14, 346, dx + 78, 414); for (let i = 0; i < 8; i++) { c.fillStyle = '#7d728a'; c.fillRect(dx + 6 + i * 9, 376 + i * 9, 13, 4); c.strokeStyle = '#a89cab'; if (i % 2) limb(c, 1.4, dx + 14 + i * 9, 376 + i * 9, dx + 14 + i * 9, 350 + i * 9); } c.globalAlpha = 1;
      const down = span(t, 4, 5.6), go = Math.max(0, Math.min(1, (t - 5.6) / 4.2)), gx = dx + 6 + 70 * down + go * 190, gy = 376 + 74 * down;
      if (t > 3.8) at(c, gx, gy + 2, 1.12, () => gent(c, '#10182a', t > 9.8 ? 0 : t * 7, t > 9.4 ? 1 : 0, rgb(s.guest)));
    }
    at(c, 694, 454, 1.16, () => gent(c, '#10182a', 0, span(t, 8.6, 9.6), rgb(s.host)), true);
    // Ehrengarde und Flaggen
    for (let i = 0; i < 7; i++) at(c, 500 + i * 66, 438, 0.78, () => soldier(c, '#1a2036', 0, 2, t * 3 + i), true);
    for (const [x, l] of [[760, s.host], [868, s.guest]] as const) { c.fillStyle = '#d8c79a'; c.fillRect(x - 2, 190, 4, 250); c.fillStyle = GOLD; c.beginPath(); c.arc(x, 188, 5, 0, 7); c.fill(); flag(c, l, x + 2, 196, 88, 62, t); }
    for (let i = 0; i < 9; i++) at(c, 420 + i * 62, 556 + 14 * hash(i * 3), 2.1, () => { c.fillStyle = '#070c18'; c.beginPath(); c.ellipse(0, -30, 10, 12, 0, 0, 7); c.fill(); poly(c, -18, 6, 18, 6, 14, -14, -14, -14); if (i % 2) c.fillRect(-9, -46, 18, 11); });
    flashes(c, t, [[482, 462], [606, 458], [730, 466], [854, 460], [545, 476]], 4);
  }

  private table(c: Ctx, s: Extract<Shot, { k: 'table' }>, t: number, res: number, talk: boolean): void {
    const m = s.mood, sky = m > 0.35 ? 2 : m > -0.1 ? 1 : 0;
    const spot = s.at ?? 0, set = (): void => this.layer(c, `venue${spot}_${sky}`, res, (q) => venueSet(q, spot, sky));
    if (spot) { c.save(); c.lineCap = c.lineJoin = 'round'; if (wallLast(spot)) { venueLive(c, spot, sky, t); set(); } else { set(); venueLive(c, spot, sky, t); } c.restore(); }
    else this.layer(c, 'hall' + sky, res, (q) => {
      q.fillStyle = grad(q, 0, FH, '#231b26', '#3a2a2c', '#1a1620'); q.fillRect(0, 0, FW, FH);
      for (let i = 0; i < 10; i++) { const x = i * 104 - 20; q.fillStyle = 'rgba(0,0,0,.22)'; q.fillRect(x, 40, 88, 400); q.strokeStyle = 'rgba(230,185,63,.22)'; q.lineWidth = 1.2; q.strokeRect(x + 8, 52, 72, 376); }
      q.save(); q.beginPath(); q.moveTo(268, 420); q.lineTo(268, 150); q.quadraticCurveTo(500, -70, 732, 150); q.lineTo(732, 420); q.closePath(); q.clip();
      q.fillStyle = sky === 2 ? grad(q, 20, 400, '#4d8bb0', '#a9cfcb', '#f6e6b8') : sky === 1 ? grad(q, 20, 400, '#2a3355', '#a55f4d', '#f3bd6b') : grad(q, 20, 400, '#0b0f1e', '#1f2a44', '#465271'); q.fillRect(260, 0, 480, 430);
      if (sky) disc(q, 500, 214, 120, '#fff3cc', sky === 2 ? '#ffe39c' : '#f0a25e', 'rgba(140,80,40,.3)');
      for (let i = 0; i < 22; i++) { q.save(); q.translate(260 + 480 * hash(i * 2.7), 40 + 200 * hash(i + 9)); q.scale(3.4, 0.6); blob(q, sky === 2 ? '#ffffff' : sky ? '#6b3f4c' : '#10131f', 0, 0, 30 + 40 * hash(i * 1.3), sky === 0 ? 0.6 : 0.24); q.restore(); }
      skyline(q, 420, 40, 120, sky === 2 ? '#5f8794' : sky ? '#5a3b4c' : '#141b2f', '#ffe2a4', 8); q.restore();
      q.strokeStyle = GOLD; q.lineWidth = 5; q.beginPath(); q.moveTo(268, 420); q.lineTo(268, 150); q.quadraticCurveTo(500, -70, 732, 150); q.lineTo(732, 420); q.stroke(); q.lineWidth = 2.4; for (const x of [384, 616]) limb(q, 2.4, x, 420, x, 62); limb(q, 2.4, 268, 210, 732, 210);
      for (const d of [-1, 1]) { q.fillStyle = grad(q, 0, 430, '#6d1f2b', '#43131d'); q.beginPath(); q.moveTo(500 + d * 246, 0); q.quadraticCurveTo(500 + d * 206, 210, 500 + d * 264, 430); q.lineTo(500 + d * 330, 430); q.lineTo(500 + d * 330, 0); q.fill(); q.strokeStyle = 'rgba(0,0,0,.3)'; for (let i = 0; i < 4; i++) limb(q, 3, 500 + d * (262 + i * 18), 0, 500 + d * (258 + i * 18), 430); }
      for (const x of [120, 880]) { blob(q, '#ffd28a', x, 160, 130, 0.6); q.fillStyle = IVORY; poly(q, x - 17, 170, x + 17, 170, x + 10, 136, x - 10, 136); q.fillStyle = GOLD; q.fillRect(x - 2, 170, 4, 26); }
    });
    if (sky === 0 && !spot) { // Gewitter hinter der Scheibe
      c.save(); c.beginPath(); c.moveTo(272, 418); c.lineTo(272, 150); c.quadraticCurveTo(500, -66, 728, 150); c.lineTo(728, 418); c.closePath(); c.clip(); const q = (t % 6.3) / 0.22; if (q < 1) { c.fillStyle = `rgba(205,220,255,${0.5 * (1 - q)})`; c.fillRect(260, 0, 480, 430); }
      c.strokeStyle = 'rgba(190,206,232,.34)'; for (let i = 0; i < 70; i++) { const x = 270 + 470 * hash(i * 1.7), y = ((hash(i * 4.3) + t * (1.5 + hash(i))) % 1) * 440; limb(c, 1.1, x, y, x - 5, y + 19); } c.restore();
    }
    standard(c, s.host, 168, 118, 170, t); at(c, 832, 118, 1, () => standard(c, s.guest, 0, 0, 170, t + 2), true);
    // Begleiter im Halbdunkel
    for (const [x, k] of [[296, 1], [706, 1.06]] as const) at(c, x, 452, 1.5 * k, () => aide(c, '#0f1524', 'rgba(255,214,150,.35)'), x < 500);
    // Gast: atmet, blinzelt, bewegt beim Sprechen Mund und Kopf
    const speak = talk ? Math.max(0, Math.sin(t * 15) * 0.5 + Math.sin(t * 9.3) * 0.5 + 0.15) : 0, b = (t + 1.4) % 4.1, breathe = Math.sin(t * 1.5) * 1.6;
    blob(c, INK, 500, 300, 250, spot ? 0.28 : 0.5);
    at(c, 500 - 42 * 3.9 + Math.sin(t * 0.7) * 3, 82 + breathe, 3.9, () => drawBust(c, s.face.name, s.face.trait, s.face.level, { mood: Math.max(-1, Math.min(1, m)), talk: speak, blink: b < 0.16 ? 1 - Math.abs(b / 0.08 - 1) : 0 }));
    this.layer(c, 'desk' + s.host.tag, res, (q) => {
      q.fillStyle = grad(q, 396, 560, '#6b3d28', '#43241a', '#1f100e'); poly(q, 60, 402, 940, 402, 1120, 562, -120, 562); q.fillStyle = 'rgba(255,214,150,.4)'; q.fillRect(60, 401, 880, 2.4);
      q.fillStyle = 'rgba(255,225,170,.09)'; poly(q, 330, 404, 670, 404, 780, 560, 220, 560);
      for (const x of [356, 644]) { q.strokeStyle = '#15161f'; limb(q, 4, x, 430, x + (x < 500 ? 34 : -34), 372); q.fillStyle = '#0a0b12'; at(q, x + (x < 500 ? 36 : -36), 368, 1, () => { q.beginPath(); q.ellipse(0, 0, 6, 10, x < 500 ? 0.5 : -0.5, 0, 7); q.fill(); }); q.beginPath(); q.ellipse(x, 432, 20, 6, 0, 0, 7); q.fill(); }
      q.fillStyle = IVORY; poly(q, 440, 420, 552, 420, 574, 452, 424, 452); q.fillStyle = 'rgba(20,30,50,.35)'; for (let i = 0; i < 4; i++) q.fillRect(446, 426 + i * 6, 96 + i * 4, 1.6);
      for (const x of [300, 716]) { q.fillStyle = 'rgba(200,225,240,.4)'; poly(q, x - 13, 392, x + 13, 392, x + 10, 438, x - 10, 438); q.fillStyle = 'rgba(240,250,255,.55)'; q.fillRect(x - 12, 408, 24, 2); }
    });
    if (s.slip) drawSlip(c, s.slip, t, m);
  }

  private deal(c: Ctx, s: Extract<Shot, { k: 'deal' }>, t: number, res: number): void {
    const site = pactPlace(s.host.tag, s.guest.tag); if (site) { this.layer(c, 'pact' + site, res, (q) => pactSet(q, site)); pactLive(c, site, t); }
    else this.layer(c, 'press', res, (q) => {
      q.fillStyle = grad(q, 0, FH, '#152544', '#28406a', '#101a30'); q.fillRect(0, 0, FW, FH); disc(q, 500, 214, 190, '#3e639a', '#26436f', 'rgba(244,239,227,.2)');
      q.fillStyle = grad(q, 430, 560, '#7d2430', '#3c1019'); q.fillRect(0, 432, FW, 130); q.fillStyle = 'rgba(255,214,150,.45)'; q.fillRect(0, 431, FW, 2);
      for (const d of [-1, 1]) { q.fillStyle = 'rgba(255,240,205,.07)'; poly(q, 500 + d * 420, 0, 500 + d * 470, 0, 500 + d * 60, 470, 500 - d * 120, 470); }
    });
    for (let i = 0; i < 3; i++) { flag(c, s.host, 60 + i * 118, 74 + i * 10, 112, 84, t * 0.6 + i, 0.6); flag(c, s.guest, 594 + i * 118, 94 - i * 10, 112, 84, t * 0.6 + i + 2, 0.6); }
    const near = span(t, 0, 1.7), shake = t > 2 ? Math.sin(Math.min(t - 2, 1.6) * 11) * 1 * Math.max(0, 1 - (t - 2) / 1.7) : 0, step = t < 1.7 ? t * 7 : 0;
    for (const d of [-1, 1]) { const x = 500 + d * (106 + 170 * (1 - near)); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x, 448, 62, 9, 0, 0, 7); c.fill(); at(c, x, 448, 1.86, () => statesman(c, d < 0 ? '#16233f' : '#2a2433', 'rgba(190,210,240,.4)', d < 0 ? '#d9a983' : '#b9855d', d < 0 ? '#3b2a20' : '#77736d', d < 0 ? rgb(s.host) : rgb(s.guest), span(t, 1.3, 2), step), d > 0); }
    if (t > 1.9) { blob(c, '#ffe7b0', 500, 246 + shake * 4, 90, 0.35 * span(t, 1.9, 2.6)); }
    for (let i = 0; i < 11; i++) at(c, 20 + i * 96, 566 + 12 * hash(i * 3), 2.6, () => { c.fillStyle = '#060a14'; c.beginPath(); c.ellipse(0, -28, 10, 12, 0, 0, 7); c.fill(); poly(c, -20, 8, 20, 8, 15, -13, -15, -13); if (i % 3) { c.fillRect(-10, -46, 20, 13); c.fillStyle = '#26324a'; c.beginPath(); c.arc(0, -39, 4, 0, 7); c.fill(); } });
    flashes(c, t, [[116, 464], [212, 458], [404, 462], [500, 470], [692, 460], [788, 464], [884, 458]], 1.7);
  }

  private leave(c: Ctx, s: Extract<Shot, { k: 'leave' }>, t: number, res: number): void {
    this.layer(c, 'door' + s.guest.tag, res, (q) => {
      q.fillStyle = grad(q, 0, FH, '#161420', '#2a2129', '#0d0c14'); q.fillRect(0, 0, FW, FH); for (let i = 0; i < 10; i++) { q.strokeStyle = 'rgba(230,185,63,.14)'; q.lineWidth = 1.2; q.strokeRect(i * 104 - 12, 40, 72, 340); }
      q.fillStyle = grad(q, 80, 400, '#dfeaf2', '#f6e3b6'); q.fillRect(402, 84, 196, 316); doorView(q, s.guest.tag); blob(q, '#f6e3b6', 500, 250, 330, 0.4); q.strokeStyle = GOLD; q.lineWidth = 5; q.strokeRect(402, 84, 196, 316);
      q.fillStyle = '#3a2420'; poly(q, 402, 84, 330, 60, 330, 432, 402, 400); poly(q, 598, 84, 670, 60, 670, 432, 598, 400);
      q.fillStyle = '#1a141c'; q.fillRect(0, 400, FW, 160); q.fillStyle = 'rgba(246,227,182,.4)'; poly(q, 402, 400, 598, 400, 820, 562, 180, 562);
    });
    const go = Math.min(1, t / 7), k = 4.4 - 2.2 * go; c.fillStyle = 'rgba(5,6,14,.55)'; poly(c, 500 - 9 * k, 452 - 48 * go, 500 + 9 * k, 452 - 48 * go, 500 + 34 * k, 562, 500 - 34 * k, 562);
    at(c, 500 + Math.sin(t * 5) * 2, 456 - 50 * go, k, () => { c.fillStyle = c.strokeStyle = '#0b0e1a'; const a = Math.sin(t * 6) * 2.4; limb(c, 6, -3, -26, -3, -1 + Math.min(0, a)); limb(c, 6, 3, -26, 3, -1 - Math.max(0, a)); poly(c, -8.6, -20, 8.6, -20, 9.6, -44, 4, -49, -4, -49, -9.6, -44); limb(c, 4, -8, -44, -11, -33, -9.6, -23); limb(c, 4, 8, -44, 11, -33, 9.6, -23); c.beginPath(); c.ellipse(0, -55, 5, 5.8, 0, 0, 7); c.fill(); });
    // Leerer Stuhl, zurückgeschobener Tisch und das Fähnchen des Gastes
    c.fillStyle = '#0c0a12'; c.beginPath(); c.roundRect(700, 336, 92, 128, 12); c.fill(); c.fillRect(690, 452, 112, 18); c.fillRect(700, 468, 9, 80); c.fillRect(784, 468, 9, 80); c.strokeStyle = 'rgba(230,185,63,.4)'; c.lineWidth = 2; c.beginPath(); c.roundRect(709, 345, 74, 106, 8); c.stroke();
    c.fillStyle = '#4b291e'; poly(c, 96, 446, 350, 446, 330, 486, 20, 486); c.fillStyle = '#2a1512'; c.fillRect(20, 486, 310, 22); c.fillStyle = '#d8c79a'; c.fillRect(238, 372, 3, 76); flag(c, s.guest, 241, 374, 58, 42, t, 0.8);
  }

  private phone(c: Ctx, s: Extract<Shot, { k: 'phone' }>, t: number, res: number, talk: boolean): void {
    const at0 = s.at ?? 0;
    if (at0) this.layer(c, 'redroom' + at0, res, (q) => roomSet(q, at0)); else this.layer(c, 'room', res, (q) => {
      q.fillStyle = grad(q, 0, FH, '#050a14', '#0d1b2c', '#060b15'); q.fillRect(0, 0, FW, FH);
      for (const [x, y, w, h] of [[40, 66, 216, 132], [40, 214, 216, 132], [744, 66, 216, 132], [744, 214, 216, 132]]) { q.fillStyle = '#0a2032'; q.fillRect(x, y, w, h); q.strokeStyle = '#2b5068'; q.lineWidth = 3; q.strokeRect(x, y, w, h); q.strokeStyle = 'rgba(127,178,201,.22)'; for (let i = 1; i < 6; i++) { limb(q, 1, x + (i * w) / 6, y, x + (i * w) / 6, y + h); if (i < 4) limb(q, 1, x, y + (i * h) / 4, x + w, y + (i * h) / 4); }
        q.fillStyle = 'rgba(127,178,201,.4)'; for (let j = 0; j < 4; j++) { q.beginPath(); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, r = 13 + 17 * hash(i + j * 9 + x + y); q.lineTo(x + 34 + j * 50 + Math.cos(a) * r, y + h * (0.35 + 0.3 * hash(j + x)) + Math.sin(a) * r * 0.7); } q.fill(); } }
      q.fillStyle = '#02050b'; q.fillRect(290, 36, 420, 334);
    });
    const beat = 0.5 + 0.5 * Math.sin(t * (2.4 + s.heat * 1.6));
    c.save(); c.beginPath(); c.rect(302, 48, 396, 310); c.clip(); c.fillStyle = grad(c, 48, 358, s.heat > 1 ? '#4a1518' : '#1d3148', s.heat ? '#a3402c' : '#4f7f96'); c.fillRect(302, 48, 396, 310); flag(c, s.foe, 548, 66, 128, 96, t * 0.6, 0.7);
    const speak = talk ? Math.max(0, Math.sin(t * 15) * 0.5 + Math.sin(t * 9.3) * 0.5 + 0.15) : 0, b = (t + 0.6) % 3.7;
    at(c, 480 - 42 * 3.5, 74 + Math.sin(t * 1.5) * 1.5, 3.5, () => drawBust(c, s.face.name, s.face.trait, s.face.level, { mood: s.calm ? 0.45 : -0.35 - 0.3 * s.heat, talk: speak, blink: b < 0.16 ? 1 - Math.abs(b / 0.08 - 1) : 0 }));
    if (s.tell) drawTell(c, s.tell, t);
    c.fillStyle = 'rgba(4,10,20,.2)'; for (let y = 48; y < 358; y += 5) c.fillRect(302, y, 396, 2); const sweep = 48 + ((t * 70) % 360); c.fillStyle = 'rgba(190,225,240,.08)'; c.fillRect(302, sweep, 396, 34); c.restore();
    c.strokeStyle = '#3c6a84'; c.lineWidth = 5; c.strokeRect(300, 46, 400, 314);
    if (!at0) for (let i = 0; i < 11; i++) { const x = i % 2 ? 60 + 176 * hash(i) : 764 + 176 * hash(i), y = i % 3 ? 84 + 96 * hash(i * 2.2) : 232 + 96 * hash(i * 2.2), q = (t * 0.9 + hash(i * 5)) % 1; c.strokeStyle = i % 4 ? '#7fd0e6' : '#ff7a55'; c.globalAlpha = 1 - q; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 2 + 12 * q, 0, 7); c.stroke(); } c.globalAlpha = 1;
    for (const x of [272, 728]) { c.fillStyle = `rgba(${s.calm ? '120,214,150' : '255,70,48'},${0.35 + 0.65 * beat})`; c.beginPath(); c.arc(x, 34, 9, 0, 7); c.fill(); blob(c, s.calm ? '#78d696' : '#ff4630', x, 34, 170, beat * (0.18 + 0.16 * s.heat)); }
    if (at0) roomFront(c, at0, t); else {
      for (const [x, k] of [[150, 4.3], [858, 4.6]] as const) at(c, x, 560, k * 0.36, () => aide(c, '#04070e', 'rgba(127,178,201,.55)'), x > 500);
      c.fillStyle = '#0a111d'; poly(c, 120, 398, 880, 398, 1060, 562, -60, 562); c.fillStyle = 'rgba(127,178,201,.4)'; c.fillRect(120, 397, 760, 2);
    }
    // Rotes Telefon: klingelt, bis jemand spricht
    const ring = t < 2.4 && t % 1.2 < 0.7 ? Math.sin(t * 60) * 2.4 : 0;
    at(c, 640, 428, 1.18, () => { c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(0, 24, 62, 9, 0, 0, 7); c.fill(); c.fillStyle = grad(c, -16, 26, '#e23b32', '#8a1519'); poly(c, -34, -8, 34, -8, 52, 24, -52, 24); c.fillStyle = '#f3e4d4'; c.beginPath(); c.ellipse(0, 8, 18, 10, 0, 0, 7); c.fill(); c.fillStyle = '#8a1519'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(Math.cos(i * 0.785) * 12, 8 + Math.sin(i * 0.785) * 6.4, 2, 0, 7); c.fill(); } c.strokeStyle = '#d3302a'; at(c, 0, -14 + ring - (ring ? 3 : 0), 1, () => { limb(c, 11, -34, 0, -20, -9, 20, -9, 34, 0); c.fillStyle = '#b3221f'; c.beginPath(); c.ellipse(-38, 3, 12, 9, 0, 0, 7); c.ellipse(38, 3, 12, 9, 0, 0, 7); c.fill(); }); });
    if (s.heat) { const v = c.createRadialGradient(500, 260, 240, 500, 260, 640); v.addColorStop(0, 'rgba(160,20,16,0)'); v.addColorStop(1, `rgba(160,20,16,${(0.14 + 0.12 * beat) * s.heat})`); c.fillStyle = v; c.fillRect(0, 0, FW, FH); }
  }

  private podium(c: Ctx, s: Extract<Shot, { k: 'podium' }>, t: number, res: number): void {
    const q01 = s.crowd / 100;
    const site = s.at ?? 0; if (site) { this.layer(c, 'stage' + site, res, (q) => stageSet(q, site)); stageLive(c, site, t); }
    else this.layer(c, 'square' + (s.war ? 1 : 0), res, (q) => {
      q.fillStyle = s.war ? grad(q, 0, 420, '#0b0d1c', '#3a1f33', '#a5452f') : grad(q, 0, 420, '#16264a', '#5b4a6b', '#e09a5c'); q.fillRect(0, 0, FW, FH);
      for (let i = 0; i < 24; i++) { q.save(); q.translate(hash(i * 1.7) * FW, 30 + 220 * hash(i + 3)); q.scale(4.6, 0.42); blob(q, i % 3 ? '#1d1a30' : '#f0a05e', 0, 0, 34 + 40 * hash(i * 2.9), 0.16); q.restore(); }
      disc(q, 500, 212, 150, '#fbe6b4', s.war ? '#d9603c' : '#f0a25e', 'rgba(120,44,30,.36)'); skyline(q, 400, 36, 70, '#241c33', '#ffd88a', 3); at(q, 500, 402, 1.16, () => parliament(q, '#1a1a30', 'rgba(255,214,150,.6)'));
      q.fillStyle = '#0d1222'; q.fillRect(0, 398, FW, 170);
    });
    for (const [x, d] of [[150, 1], [290, 1], [610, 1], [750, 1]] as const) { c.fillStyle = '#c9b68a'; c.fillRect(x - 2.5, 128, 5, 280); c.fillStyle = '#f3d37b'; c.beginPath(); c.arc(x, 125, 6, 0, 7); c.fill(); flag(c, s.host, x + 3, 134, 104 * d, 66, t * 1.3 + x * 0.01, 1); }
    // Tribüne mit Redner
    c.fillStyle = '#131a2e'; poly(c, 380, 338, 620, 338, 650, 420, 350, 420); c.fillStyle = 'rgba(230,185,63,.7)'; c.fillRect(380, 336, 240, 3); blob(c, '#ffe7b0', 500, 268, 150, 0.55);
    const g = Math.sin(t * 2.1), g2 = Math.sin(t * 1.3 + 1);
    at(c, 500, 352, 2.5, () => { c.strokeStyle = c.fillStyle = '#0c1322'; poly(c, -9, -16, 9, -16, 10.4, -43, 4, -49, -4, -49, -10.4, -43); limb(c, 4.4, -9, -43, -17, -34, -13 - 7 * Math.max(0, g), -29 - 8 * Math.max(0, g)); limb(c, 4.4, 9, -43, 17, -34, 13 + 7 * Math.max(0, g2), -29 - 8 * Math.max(0, g2)); c.fillStyle = '#d3a27c'; c.beginPath(); c.ellipse(0, -55.4, 4.8, 5.8, 0, 0, 7); c.fill(); c.fillStyle = '#231a18'; c.beginPath(); c.ellipse(0, -58.6, 5.2, 3.8, 0, Math.PI, 0); c.fill(); c.fillStyle = IVORY; poly(c, -3, -49, 3, -49, 0, -39); c.fillStyle = rgb(s.host); poly(c, -1.2, -48, 1.2, -48, 0.9, -38, -0.9, -38); });
    c.fillStyle = '#202a45'; poly(c, 456, 296, 544, 296, 534, 352, 466, 352); flag(c, s.host, 480, 306, 40, 30, 0, 0); c.strokeStyle = '#0a0f1c'; for (const x of [476, 490, 510, 524]) limb(c, 2.4, x, 296, x + (500 - x) * 0.3, 276);
    // Menge: je größer der Beifall, desto mehr Arme, Fähnchen und Sprünge
    for (let r = 0; r < 4; r++) {
      const k = 0.74 + r * 0.36, n = Math.round(30 / k), col = ['#2a2740', '#1c1c33', '#111527', '#070b16'][r];
      for (let i = 0; i <= n; i++) {
        const id = r * 71 + i, x = ((i + 0.5 * hash(id)) / n) * FW, up = hash(id * 3.7) < q01 * 0.95 - 0.12, hop = up ? Math.abs(Math.sin(t * (3 + hash(id)) + id)) * 7 * q01 : 0, y = 436 + r * 40 + 8 * hash(id * 1.9) - hop;
        if (up) at(c, x, y + 30 * k, k, () => person(c, col, Math.sin(t * 5 + id)), hash(id * 9) > 0.5); else at(c, x, y + 30 * k, k, () => gent(c, col, 0, 0), hash(id * 9) > 0.5);
        if (up && hash(id * 6.1) > 0.62) flag(c, s.host, x + 8 * k, y - 62 * k + 30 * k, 24 * k, 17 * k, t * 1.6 + id);
      }
    }
    if (s.crowd >= 78) for (let i = 0; i < 80; i++) { const x = (hash(i * 1.3) * FW + Math.sin(t + i) * 20) % FW, y = ((hash(i * 2.9) + t * (0.1 + 0.08 * hash(i))) % 1) * 520; c.fillStyle = [GOLD, IVORY, rgb(s.host), '#7fb2c9'][i % 4]; c.save(); c.translate(x, y); c.rotate(t * 2 + i); c.fillRect(-4, -2, 8, 4 * Math.abs(Math.cos(t * 3 + i))); c.restore(); }
    flashes(c, t, [[180, 470], [420, 478], [610, 468], [840, 474]], 0.6);
    if (s.heckle) drawHeckle(c, s.heckle, t);
  }

  /** Blick vom Feldherrnhügel: links das eigene Heer, rechts der Feind; act zeigt, was dein Befehl bewirkt. */
  private battle(c: Ctx, s: Extract<Shot, { k: 'battle' }>, t: number, b: number, res: number): void {
    const site = s.at ?? 0; if (site) { this.layer(c, 'war' + site, res, (q) => warSet(q, site)); warLive(c, site, t); }
    else this.layer(c, 'field2', res, (q) => {
      q.fillStyle = grad(q, 0, 330, '#1b1f38', '#5c3f56', '#c3664b', '#f2b06f'); q.fillRect(0, 0, FW, 340);
      for (let i = 0; i < 26; i++) { q.save(); q.translate(hash(i * 1.7) * FW, 20 + 220 * hash(i + 3)); q.scale(4.6, 0.42); blob(q, i % 3 ? '#38293f' : '#ffb98a', 0, 0, 34 + 40 * hash(i * 2.9), 0.18); q.restore(); }
      disc(q, 500, 168, 112, '#ffe9b8', '#ef8d58', 'rgba(140,60,40,.32)');
      const hill = (y: number, a: number, k: number, col: string) => { q.fillStyle = col; q.beginPath(); q.moveTo(0, FH); for (let x = 0; x <= FW; x += 10) q.lineTo(x, y - a * (0.6 * Math.sin(x * 0.006 + k) + 0.3 * Math.sin(x * 0.017 + k * 2.3) + 0.1 * Math.sin(x * 0.06 + k))); q.lineTo(FW, FH); q.fill(); };
      hill(218, 24, 1, '#8d5557'); hill(244, 14, 4, '#7a4c54'); q.fillStyle = grad(q, 250, 480, '#94615a', '#6a4652', '#2c2338'); q.fillRect(0, 262, FW, 300);
      for (let i = 0; i < 60; i++) { q.fillStyle = 'rgba(30,18,34,.35)'; q.beginPath(); q.ellipse(hash(i * 1.9) * FW, 284 + 170 * hash(i * 3.1), 8 + 20 * hash(i), 2 + 3 * hash(i + 1), 0, 0, 7); q.fill(); }
    });
    for (const [x, i] of [[90, 1], [905, 2], [610, 3]] as const) for (let j = 0; j < 9; j++) { const q = (j / 9 + t * 0.04 + hash(i)) % 1; blob(c, '#2a2230', x + q * q * 90, 240 - q * 210, 9 + 50 * q, 0.42 * Math.min(1, q * 7) * (1 - q)); }
    const a = s.act, go = a ? span(b, 0.3, 4) : 0, mine = Math.max(0.25, Math.min(0.75, s.share));
    // Wie weit jede Reihe gegen Ende steht: positiv heißt nach rechts
    const push = a === 'pull' ? -330 * go : a === 'reserve' ? 60 * go : a === 'flankWin' ? 90 * go : a === 'flankLose' ? -70 * go : 0, back = a === 'flankWin' ? 230 * go : a === 'reserve' ? 40 * go : a === 'flankLose' ? -80 * go : a === 'pull' ? -90 * go : 0;
    const flash = (x: number, y: number, k: number, id: number, d: number) => { const q = ((t * 0.9 + hash(id * 3.3)) % 1) / 0.13; if (q < 1) { c.globalCompositeOperation = 'lighter'; blob(c, '#ff7a35', x + d * 10 * k, y, 26 * k, 1 - q); blob(c, '#ffe7b0', x + d * 4 * k, y, 11 * k, 1 - q); c.globalCompositeOperation = 'source-over'; } };
    // Umgehung auf dem hinteren Kamm
    if (a === 'flankWin' || a === 'flankLose') for (let i = 0; i < 4; i++) {
      const x = -60 - i * 74 + (a === 'flankWin' ? 960 : 620) * span(b, 0, 4.6), hit = a === 'flankLose' && b > 2.4 + i * 0.35, y = 262 + 3 * Math.sin(x * 0.02);
      at(c, x, y, 0.62, () => tank(c, hit ? '#0d0b14' : '#231d30', hit ? 'rgba(0,0,0,0)' : 'rgba(255,214,150,.5)')); if (!hit) flash(x + 40, y - 14, 0.9, i + 40, 1); else { c.globalCompositeOperation = 'lighter'; blob(c, '#ff7a35', x, y - 16, 34 + 8 * Math.sin(t * 9 + i), 0.8); c.globalCompositeOperation = 'source-over'; for (let j = 0; j < 5; j++) { const q = (j / 5 + t * 0.2) % 1; blob(c, '#17131f', x + q * 26, y - 20 - q * 90, 8 + 22 * q, 0.6 * (1 - q)); } }
    }
    for (let r = 0; r < 3; r++) {
      const y = 312 + r * 48, k = 0.84 + r * 0.22, col = ['#35263a', '#221b2f', '#10101e'][r], light = `rgba(255,214,150,${0.35 + 0.1 * r})`;
      for (const d of [1, -1]) {
        const own = d > 0, n = Math.round((own ? mine : 1 - mine) * 14), edge = 500 - d * (74 + r * 12) + (own ? push : back), run = a === 'pull' ? (own ? -1 : 1) : a ? 1 : 0, turn = (own && a === 'pull') || (!own && a === 'flankWin') ? -d : d;
        for (let i = 0; i < n; i++) {
          const id = r * 50 + i + (own ? 0 : 500), x = edge - d * (i * 34 + 18 * hash(id)), stop = run ? Math.sin(t * 7 + id) : 0;
          if (i === 2) at(c, x, y, k * 0.9, () => tank(c, col, light), turn < 0);
          else if (i === Math.min(4, n - 1) && r === 1) { at(c, x, y, k, () => soldier(c, col, run ? t * 7 : 0, 2, t * 5), turn < 0); flag(c, own ? s.own : s.foe, x - (turn < 0 ? 19 : 27) * k, y - 106 * k, 46 * k, 27 * k, t * 1.4 + r); }
          else if (i !== 3) at(c, x, y, k, () => soldier(c, col, run && go < 1 ? t * 7 + id : 0.6, !run && hash(id * 7) > 0.55 ? 1 : 0), turn < 0);
          if (i < 5 && turn === d && i !== 4) flash(x + d * (i === 2 ? 76 : 36) * k, y - (i === 2 ? 26 : 46 + stop) * k, k * (i === 2 ? 1.5 : 0.7), id, d);
        }
      }
      // Reserven stürmen von links nach vorn
      if (a === 'reserve') for (let i = 0; i < 9; i++) { const x = -40 - i * 44 + (560 - r * 20) * span(b, 0, 4.2); at(c, x, y + 4, k, () => (i === 3 ? tank(c, col, light) : soldier(c, col, t * 8 + i, i === 5 ? 2 : 0, t * 5))); }
    }
    c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const v = t / (1.5 + hash(i)) + hash(i * 3), q = (v % 1) / 0.3, x = 380 + 260 * hash(Math.floor(v) * 1.37 + i * 5), y = 296 + 110 * hash(Math.floor(v) + i); if (q < 1) { blob(c, '#ff7a35', x, y, 50 * (0.6 + q), 0.8 * (1 - q)); blob(c, '#ffe7b0', x, y, 22 * (0.5 + q), 1 - q); } } c.globalCompositeOperation = 'source-over';
    if (s.field) drawField(c, s.field, t);
    // Der Hügel mit dir und deinem Stab im Vordergrund
    c.fillStyle = '#05070f'; c.beginPath(); c.moveTo(-10, FH); c.lineTo(-10, 452); c.quadraticCurveTo(190, 424, 380, 482); c.quadraticCurveTo(470, 516, 590, FH); c.fill();
    at(c, 336, 474, 2.3, () => { gent(c, '#05070f', 0, a && b < 2 ? 1 : 0.25); c.fillStyle = '#05070f'; c.fillRect(-6, -61, 13, 3.4); c.fillRect(-4, -64, 9, 4); }); at(c, 246, 456, 2, () => { gent(c, '#05070f', 0, 0); c.fillRect(-6, -61, 13, 3); }); at(c, 402, 500, 1.9, () => soldier(c, '#05070f', 0, 1));
  }

  /** Kellergewölbe bei Kerzenlicht, durch den Türspalt gesehen. */
  private plot(c: Ctx, s: Extract<Shot, { k: 'plot' }>, t: number, b: number, res: number): void {
    const flick = 0.86 + 0.08 * Math.sin(t * 9) + 0.06 * Math.sin(t * 23.7);
    const den = s.at ?? 0;
    if (den) { this.layer(c, 'hideout' + den, res, (q) => hideoutSet(q, den)); hideoutLive(c, den, t); }
    else this.layer(c, 'cellar', res, (q) => {
      q.fillStyle = '#0d0a10'; q.fillRect(0, 0, FW, FH);
      for (let y = 0; y < 13; y++) for (let x = 0; x < 15; x++) { const v = hash(x * 3.1 + y * 7.7), d = Math.hypot((x * 74 - 500) / 420, (y * 34 - 210) / 260), l = Math.max(0.1, 1 - d * 0.8); q.fillStyle = `rgb(${(74 + 26 * v) * l},${(48 + 16 * v) * l},${(42 + 12 * v) * l})`; q.beginPath(); q.roundRect(x * 74 - (y % 2) * 37, y * 34, 71, 31, 4); q.fill(); }
      q.strokeStyle = '#1a1116'; q.lineWidth = 30; for (const d of [300, 470]) { q.beginPath(); q.ellipse(500, 420, d, d * 0.98, 0, Math.PI, 0); q.stroke(); } q.fillStyle = '#120c12'; q.fillRect(0, 420, FW, 150);
    });
    blob(c, '#ffb35c', 500, 316, 460 * flick, (den ? 0.34 : 0.55) * flick);
    const n = s.foes.length, seat = (i: number) => plotSeat(i, n);
    c.save(); c.beginPath(); c.rect(0, 0, FW, 440); c.clip();
    s.foes.forEach((_, i) => {
      const [x, y] = seat(i), lean = Math.sin(t * 0.8 + i * 2) * 3, side = (x - 500) / 230;
      at(c, x + lean, y + 176, 1.72, () => {
        aide(c, '#0b080e', `rgba(255,190,110,${0.5 * flick})`);
        // Gesicht im Kerzenschein, Hut ins Gesicht gezogen
        c.fillStyle = `rgba(214,150,96,${0.62 * flick})`; c.beginPath(); c.ellipse(-side * 3, -159, 7.4, 7.6, 0, 0, 7); c.fill(); c.fillStyle = '#0b080e'; c.beginPath(); c.ellipse(0, -169, 19, 4.4, 0, 0, 7); c.fill(); c.beginPath(); c.roundRect(-10.5, -185, 21, 17, 5); c.fill(); c.fillStyle = 'rgba(230,185,63,.4)'; c.fillRect(-10.5, -173, 21, 2.4);
        c.fillStyle = '#ffe2a4'; for (const q of [-3, 3]) { c.globalAlpha = Math.sin(t * 0.9 + i * 3) > 0.97 ? 0 : 0.9; c.fillRect(q - side * 4 - 1.2, -162, 2.4, 1.6); } c.globalAlpha = 1;
      });
    });
    c.restore();
    if (s.ear) s.foes.forEach((l, i) => { const [x, y] = seat(i); flag(c, l, x - 22, y - 186 + 3 * Math.sin(t * 1.6 + i), 44, 29, t * 0.5 + i, 0.3); });
    if (s.gone) { const q = span(b, 0.4, 3.4), x = 720 + 300 * q; at(c, x, 556, 1.72, () => aide(c, '#0b080e', 'rgba(255,190,110,.3)')); flag(c, s.gone, x - 26, 390, 52, 36, t, 0.3); }
    // Tisch mit Karte, Dolch, Kerze und den Wimpeln der Runde
    c.fillStyle = '#2b1812'; c.beginPath(); c.ellipse(500, 452, 360, 62, 0, 0, 7); c.fill(); c.fillStyle = `rgba(150,86,46,${0.75 * flick})`; c.beginPath(); c.ellipse(500, 442, 350, 54, 0, 0, 7); c.fill();
    c.fillStyle = '#d9c296'; poly(c, 404, 424, 596, 420, 624, 466, 380, 470); c.strokeStyle = 'rgba(90,50,30,.6)'; limb(c, 1.4, 420, 434, 470, 440, 520, 430, 590, 438); limb(c, 1.4, 410, 456, 480, 452, 540, 460, 606, 452); c.save(); c.translate(462, 434); c.transform(1, 0, -0.16, 0.55, 0, 0); flag(c, s.own, 0, 0, 62, 44, 0, 0); c.restore();
    c.strokeStyle = '#c9d2da'; limb(c, 5, 490, 446, 508, 402); c.strokeStyle = GOLD; limb(c, 5, 500, 400, 518, 408); c.strokeStyle = '#4b291e'; limb(c, 7, 511, 397, 518, 380);
    s.foes.forEach((l, i) => { const [x] = seat(i), px = Math.abs(x - 500) < 50 ? 412 : 500 + (x - 500) * 1.12; c.fillStyle = '#c9a35a'; c.fillRect(px - 1.5, 394, 3, 52); flag(c, l, px + 1, 396, 44, 30, t * 0.4 + i, 0.4); });
    c.fillStyle = '#e8dcc0'; c.fillRect(560, 382, 13, 52); c.globalCompositeOperation = 'lighter'; blob(c, '#ff9a3c', 566, 366, 60 * flick, 0.9); blob(c, '#fff0c4', 566, 368, 20, 1); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fff3cf'; c.beginPath(); c.moveTo(560, 378); c.quadraticCurveTo(558, 368, 566 + 2 * Math.sin(t * 8), 354 - 5 * flick); c.quadraticCurveTo(574, 368, 572, 378); c.fill();
    // Türspalt: du schaust heimlich hinein
    c.fillStyle = '#05040a'; const gap = 70 + 170 * span(t, 0, 2.2); poly(c, -40, 0, 500 - gap * 1.9, 0, 500 - gap * 1.72, FH, -40, FH); poly(c, 500 + gap * 1.9, 0, FW + 40, 0, FW + 40, FH, 500 + gap * 1.72, FH); c.strokeStyle = `rgba(255,170,90,${0.5 * flick})`; limb(c, 2.4, 500 - gap * 1.9, 0, 500 - gap * 1.72, FH); limb(c, 2.4, 500 + gap * 1.9, 0, 500 + gap * 1.72, FH);
  }

  /** Urkunde von oben: Zwei Namen werden unterschrieben, dann kommt das Siegel. */
  private paper(c: Ctx, s: Extract<Shot, { k: 'paper' }>, t: number, res: number): void {
    this.layer(c, 'desk', res, (q) => {
      q.fillStyle = grad(q, 0, FH, '#4a2a1d', '#6b3d28', '#2b1610'); q.fillRect(0, 0, FW, FH); for (let i = 0; i < 26; i++) { q.strokeStyle = `rgba(20,8,4,${0.1 + 0.16 * hash(i)})`; q.lineWidth = 1 + 2 * hash(i + 2); const y = i * 22; q.beginPath(); q.moveTo(0, y); q.bezierCurveTo(300, y + 18 * hash(i), 700, y - 18 * hash(i + 5), FW, y + 8); q.stroke(); }
      blob(q, '#ffdca0', 500, 200, 560, 0.5); q.fillStyle = 'rgba(0,0,0,.4)'; q.fillRect(262, 34, 492, 440); q.fillStyle = grad(q, 26, 460, '#fbf3df', '#eadbb8'); q.fillRect(250, 24, 500, 440); q.strokeStyle = '#b8923a'; q.lineWidth = 2; q.strokeRect(264, 38, 472, 412); q.strokeRect(270, 44, 460, 400);
      q.fillStyle = 'rgba(60,45,40,.55)'; for (let i = 0; i < 9; i++) { let x = 306; while (x < 690 - (i === 8 ? 200 : 0)) { const w = 12 + 34 * hash(x + i * 31); q.fillRect(x, 166 + i * 15, Math.min(w, 694 - x), 3.2); x += w + 7; } }
    });
    flag(c, s.a, 306, 72, 104, 70, t * 0.3, 0.2); flag(c, s.b, 590, 72, 104, 70, t * 0.3 + 1, 0.2); c.strokeStyle = '#b8923a'; limb(c, 2, 440, 108, 560, 108); c.fillStyle = '#b8923a'; c.beginPath(); c.arc(500, 108, 7, 0, 7); c.fill();
    c.strokeStyle = 'rgba(60,45,40,.6)'; limb(c, 1.4, 300, 382, 456, 382); limb(c, 1.4, 544, 382, 700, 382);
    let px = 0, py = 0; const sign = (x: number, from: number, seed: number) => { const q = Math.max(0, Math.min(1, (t - from) / 1.3)), n = Math.round(q * 60); if (!n) return; c.strokeStyle = '#1b2f63'; c.lineWidth = 2.6; c.beginPath(); for (let i = 0; i <= n; i++) { px = x + i * 2.25; py = 370 - 15 * Math.sin(i * 0.52 + seed) * (1 - i / 86) - 9 * Math.sin(i * 0.23 + seed * 2) + (i > 48 ? 8 : 0); if (i) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke(); };
    sign(308, 0.6, hash(s.a.color[0]) * 6); if (t > 2.2) sign(552, 2.2, 1 + hash(s.b.color[1]) * 6);
    if (t < 3.6) { if (!px) { px = 308 - 60 * (1 - span(t, 0, 0.6)); py = 370; } c.save(); c.translate(px, py); c.rotate(-0.9); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(6, 8, 150, 9); c.fillStyle = GOLD; poly(c, 0, 0, 18, -5, 18, 5); c.fillStyle = '#10182a'; c.beginPath(); c.roundRect(18, -7, 140, 14, 7); c.fill(); c.fillStyle = GOLD; c.fillRect(62, -7, 6, 14); c.restore(); }
    const q = span(t, 3.7, 4.05); if (q > 0) at(c, 500, 392, 1 + 1.6 * (1 - q), () => { c.globalAlpha = q; c.fillStyle = '#7d1720'; c.beginPath(); for (let i = 0; i < 26; i++) { const g = (i / 26) * Math.PI * 2, v = 38 + 4 * hash(i * 2.3); c.lineTo(Math.cos(g) * v, Math.sin(g) * v); } c.fill(); c.fillStyle = '#a3262b'; c.beginPath(); c.arc(0, 0, 29, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,214,190,.55)'; c.lineWidth = 1.8; for (const v of [0.4, 0.8]) { c.beginPath(); c.ellipse(0, 0, 20 * v, 20, 0, 0, 7); c.stroke(); } limb(c, 1.8, -20, 0, 20, 0); limb(c, 1.8, 0, -25, 0, 25); c.globalAlpha = 1; });
  }

  private home: { map: Home; a: HTMLCanvasElement; b: HTMLCanvasElement } | null = null;
  /** Bunker: Auf der Wandkarte glüht, was von der Heimat verloren ist. Draußen schlagen Granaten ein. */
  private crisis(c: Ctx, s: Extract<Shot, { k: 'crisis' }>, t: number, res: number): void {
    const hit = t % 3.7, shake = hit < 0.5 ? Math.sin(hit * 70) * 5 * (1 - hit / 0.5) : 0, lamp = Math.sin(t * 1.7) * 0.09 + shake * 0.02;
    c.save(); c.translate(shake * 0.5, shake);
    if (s.at) this.layer(c, 'away' + s.at, res, (q) => awaySet(q, s.at!)); else this.layer(c, 'bunker', res, (q) => {
      q.fillStyle = grad(q, 0, FH, '#1b1f22', '#33352f', '#121416'); q.fillRect(-20, -20, FW + 40, FH + 40);
      for (let y = 0; y < 6; y++) for (let x = 0; x < 9; x++) { q.fillStyle = `rgba(0,0,0,${0.06 + 0.12 * hash(x * 2.3 + y * 5.1)})`; q.fillRect(x * 126 - (y % 2) * 63, y * 76, 124, 74); }
      q.fillStyle = '#14171a'; for (const x of [150, 826]) { q.fillRect(x, 0, 24, 430); q.fillStyle = 'rgba(255,220,160,.12)'; q.fillRect(x, 0, 3, 430); q.fillStyle = '#14171a'; } q.fillRect(0, 18, FW, 20);
      q.fillStyle = '#4a3322'; q.fillRect(262, 52, 476, 324); q.fillStyle = '#24465e'; q.fillRect(272, 62, 456, 304);
    });
    if (this.home?.map !== s.map) {
      const mk = (pick: (v: number, x: number, y: number) => readonly number[] | null) => { const cv = Object.assign(document.createElement('canvas'), { width: s.map.w, height: s.map.h }), q = cv.getContext('2d')!, d = q.createImageData(s.map.w, s.map.h); s.map.px.forEach((v, i) => { const p = pick(v, i % s.map.w, (i / s.map.w) | 0); if (p) d.data.set([p[0], p[1], p[2], 255], i * 4); }); q.putImageData(d, 0, 0); return cv; };
      this.home = { map: s.map, a: mk((v) => (v === 0 ? null : v === 1 ? [126, 122, 104] : v === 3 ? [122, 40, 34] : v === 2 ? [232, 196, 96] : [170, 156, 104])), b: mk((v) => (v === 3 ? [255, 84, 48] : null)) };
    }
    const r = s.map.ratio, mw = Math.min(456, 304 * r), mh = mw / r, mx = 500 - mw / 2, my = 214 - mh / 2;
    c.save(); c.beginPath(); c.rect(272, 62, 456, 304); c.clip(); c.imageSmoothingEnabled = true; c.drawImage(this.home.a, mx, my, mw, mh); c.globalAlpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 3)); c.drawImage(this.home.b, mx, my, mw, mh); c.globalAlpha = 1;
    c.strokeStyle = 'rgba(20,30,40,.28)'; for (let i = 1; i < 8; i++) limb(c, 1, 272 + i * 57, 62, 272 + i * 57, 366); for (let i = 1; i < 5; i++) limb(c, 1, 272, 62 + i * 61, 728, 62 + i * 61); c.restore();
    flag(c, s.own, 40, 96, 92, 64, t * 0.4, 0.4); flag(c, s.foe, 868, 96, 92, 64, t * 0.4 + 1, 0.4); c.strokeStyle = '#d8573c'; limb(c, 6, 872, 92, 956, 164); limb(c, 6, 956, 92, 872, 164);
    // Pendelnde Lampe
    if (s.at) awayLight(c, s.at, t, lamp); else { c.save(); c.translate(500, 0); c.rotate(lamp); c.strokeStyle = '#0a0b0d'; limb(c, 3, 0, 0, 0, 40); c.fillStyle = '#20262b'; poly(c, -12, 38, 12, 38, 40, 62, -40, 62); c.fillStyle = '#fff1c4'; c.beginPath(); c.ellipse(0, 63, 22, 7, 0, 0, 7); c.fill(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,214,140,.1)'; poly(c, -40, 62, 40, 62, 330, 560, -330, 560); blob(c, '#ffd58c', 0, 70, 210, 0.45); c.globalCompositeOperation = 'source-over'; c.restore(); }
    c.fillStyle = 'rgba(214,202,176,.55)'; for (let i = 0; i < 40; i++) { const q = hit / 1.9 - hash(i) * 0.3; if (q > 0 && q < 1) c.fillRect(1000 * hash(i * 3.7), 30 + 420 * q * q, 2, 3 + 5 * q); }
    for (const [x, k, f] of [[232, 1.62, 0], [330, 1.5, 0], [764, 1.66, 1]] as const) at(c, x + Math.sin(t * 0.8 + x) * 2, 524, k, () => aide(c, '#07090d', 'rgba(255,214,150,.42)'), !!f);
    // Kartentisch mit Fähnchen
    c.fillStyle = '#0b0d10'; poly(c, 90, 432, 910, 432, 1080, 562, -80, 562); c.fillStyle = 'rgba(255,214,150,.34)'; c.fillRect(90, 431, 820, 2.4); c.fillStyle = '#b9a678'; poly(c, 392, 438, 612, 438, 640, 474, 362, 474);
    for (let i = 0; i < 9; i++) { const x = 392 + i * 27, y = 446 + 20 * hash(i * 4.1), mine = i < 4; c.strokeStyle = '#1a1a1a'; limb(c, 1.6, x, y, x, y - 18); c.fillStyle = mine ? GOLD : '#d8573c'; poly(c, x, y - 18, x + 11, y - 14, x, y - 10); }
    c.restore();
    if (hit < 0.35) { c.fillStyle = `rgba(255,190,120,${0.16 * (1 - hit / 0.35)})`; c.fillRect(0, 0, FW, FH); }
  }

  /** Gefangener General: der eigene hinter Gittern, der fremde bei uns am Verhörtisch. open schiebt das Gitter auf. */
  private cell(c: Ctx, s: Extract<Shot, { k: 'cell' }>, t: number, b: number, res: number, talk: boolean): void {
    const own = s.side === 'own', free = s.open ? span(b, 0.3, 2.4) : 0;
    const site = jailOf(s.face.name); if (site) { this.layer(c, `cell${s.side}${site}`, res, (q) => jailSet(q, own, site)); jailLive(c, own, site, t); }
    else this.layer(c, 'cell' + s.side, res, (q) => {
      q.fillStyle = own ? '#141a26' : '#1f1d20'; q.fillRect(0, 0, FW, FH);
      for (let y = 0; y < 12; y++) for (let x = 0; x < 11; x++) { const v = hash(x * 2.9 + y * 6.3), l = Math.max(0.24, 1 - Math.hypot((x * 104 - 470) / 560, (y * 44 - 200) / 360) * 0.75); q.fillStyle = own ? `rgb(${(52 + 18 * v) * l},${(64 + 20 * v) * l},${(86 + 22 * v) * l})` : `rgb(${(92 + 16 * v) * l},${(84 + 14 * v) * l},${(74 + 12 * v) * l})`; q.beginPath(); q.roundRect(x * 104 - (y % 2) * 52, y * 44, 100, 40, 5); q.fill(); }
      if (own) { q.fillStyle = grad(q, 50, 170, '#8fb0d8', '#d5e2ee'); q.fillRect(640, 46, 118, 116); blob(q, '#ffffff', 706, 94, 60, 0.7); q.strokeStyle = '#0a0e16'; for (let i = 0; i < 4; i++) limb(q, 7, 658 + i * 28, 46, 658 + i * 28, 162); q.lineWidth = 9; q.strokeRect(640, 46, 118, 116); q.fillStyle = 'rgba(190,212,240,.11)'; poly(q, 640, 162, 758, 162, 560, 560, 250, 560); q.strokeStyle = 'rgba(226,232,240,.5)'; for (let i = 0; i < 13; i++) { const x = 846 + (i % 7) * 11 + (i > 6 ? 20 : 0), y = i > 6 ? 250 : 204; if (i % 7 === 4) limb(q, 2.4, x - 44, y + 24, x - 4, y + 4); else limb(q, 2.4, x, y, x - 2, y + 27); } }
      q.fillStyle = own ? '#0b0f18' : '#141215'; q.fillRect(0, 470, FW, 90);
    });
    const speak = talk ? Math.max(0, Math.sin(t * 15) * 0.5 + Math.sin(t * 9.3) * 0.5 + 0.15) : 0, w = (t + 0.9) % 4.3;
    blob(c, own ? '#0a0e18' : '#120f10', 500, 300, 240, 0.6);
    at(c, 500 - 42 * 3.8 + Math.sin(t * 0.6) * 3, 96 + Math.sin(t * 1.4) * 1.6, 3.8, () => drawBust(c, s.face.name, s.face.trait, s.face.level, { mood: s.open ? 0.5 : -0.5, talk: speak, blink: w < 0.16 ? 1 - Math.abs(w / 0.08 - 1) : 0 }));
    if (own) {
      const glow = grad(c, 0, FH, 'rgba(10,18,40,.42)', 'rgba(10,18,40,.12)', 'rgba(6,10,22,.7)'); if (free < 1) { c.globalAlpha = 1 - free; c.fillStyle = glow; c.fillRect(0, 0, FW, FH); c.globalAlpha = 1; }
      if (free) { c.globalCompositeOperation = 'lighter'; blob(c, '#ffd58c', 860, 220, 560, 0.55 * free); c.globalCompositeOperation = 'source-over'; }
      for (let i = 0; i < 12; i++) { const x = 38 + i * 84 - free * 760; c.fillStyle = '#080b12'; c.fillRect(x - 6, 0, 12, FH); c.fillStyle = 'rgba(160,184,216,.34)'; c.fillRect(x - 5, 0, 2.4, FH); } c.fillStyle = '#080b12'; for (const y of [54, 432]) c.fillRect(-free * 760, y, FW, 15);
      flag(c, s.foe, 60 - free * 760, 84, 84, 58, t * 0.3, 0.2);
    } else {
      this.layer(c, 'celltable', res, (q) => { q.fillStyle = grad(q, 412, 560, '#5a4a3e', '#2a211d'); poly(q, 90, 416, 910, 416, 1080, 562, -80, 562); q.fillStyle = 'rgba(255,226,170,.4)'; q.fillRect(90, 415, 820, 2.4); q.fillStyle = IVORY; poly(q, 420, 430, 530, 430, 542, 466, 402, 466); q.fillStyle = 'rgba(20,30,50,.35)'; for (let i = 0; i < 4; i++) q.fillRect(424, 437 + i * 7, 92 + i * 3, 1.6); });
      c.fillStyle = '#c9a35a'; c.fillRect(662, 372, 3, 66); flag(c, s.foe, 665, 374, 62, 44, t * 0.5, 0.5); c.fillStyle = '#d9dee2'; c.beginPath(); c.roundRect(332, 412, 26, 26, 4); c.fill(); for (let i = 0; i < 3; i++) { const q = (t * 0.35 + i / 3) % 1; blob(c, '#e8ecef', 345 + Math.sin(q * 6 + i) * 8, 406 - 60 * q, 10 + 18 * q, 0.22 * (1 - q)); }
      c.save(); c.translate(500, -10); c.rotate(Math.sin(t * 1.1) * 0.07); c.strokeStyle = '#0a0b0d'; limb(c, 3, 0, 0, 0, 44); c.fillStyle = '#20262b'; poly(c, -10, 42, 10, 42, 36, 64, -36, 64); c.fillStyle = '#fff1c4'; c.beginPath(); c.ellipse(0, 65, 20, 6, 0, 0, 7); c.fill(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,214,140,.12)'; poly(c, -36, 64, 36, 64, 300, 580, -300, 580); blob(c, '#ffd58c', 0, 72, 190, 0.4); c.globalCompositeOperation = 'source-over'; c.restore();
      at(c, 150, 566, 1.9, () => aide(c, '#08090c', 'rgba(255,214,150,.35)'));
    }
  }

  /** Wahlabend im Fernsehstudio: Die Balken zittern, bis nach gut fünf Sekunden das Ergebnis steht. */
  private ballot(c: Ctx, s: Extract<Shot, { k: 'ballot' }>, t: number, res: number): void {
    this.layer(c, 'studio', res, (q) => {
      q.fillStyle = grad(q, 0, FH, '#0a1230', '#1c2c5c', '#0a0f22'); q.fillRect(0, 0, FW, FH);
      for (let i = 0; i < 12; i++) { q.fillStyle = `rgba(120,160,240,${0.03 + 0.05 * hash(i)})`; poly(q, i * 96 - 30, 0, i * 96 + 26, 0, i * 96 + 90, 440, i * 96 - 6, 440); }
      q.fillStyle = '#060a18'; q.beginPath(); q.roundRect(276, 34, 448, 346, 14); q.fill(); q.fillStyle = grad(q, 44, 370, '#16305e', '#0d1d3e'); q.beginPath(); q.roundRect(286, 44, 428, 326, 9); q.fill();
      q.fillStyle = grad(q, 420, 560, '#22376b', '#070b18'); q.beginPath(); q.ellipse(500, 520, 620, 104, 0, 0, 7); q.fill(); q.strokeStyle = 'rgba(230,185,63,.5)'; q.lineWidth = 2; q.beginPath(); q.ellipse(500, 520, 560, 90, 0, 0, 7); q.stroke();
    });
    const near = span(t, 0.6, 5.2), wob = (1 - near) * 13 * Math.sin(t * 2.3) + (near < 1 ? 1.4 * Math.sin(t * 11) * (1 - near) : 0), v = Math.max(2, Math.min(98, 50 + (s.share - 50) * near + wob)), up = span(t, 0.2, 1.3), done = near >= 1, won = s.share >= 50;
    const base = 332, full = 226, bar = (x: number, p: number, a: string, b: string, name: string, lead: boolean) => {
      const h = (full * p * up) / 100; c.fillStyle = grad(c, base - full, base, a, b); c.fillRect(x - 58, base - h, 116, h); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x - 58, base - h, 116, 3);
      c.textAlign = 'center'; c.fillStyle = '#0b1530'; c.font = '700 36px "Barlow Semi Condensed", sans-serif'; if (h > 46) c.fillText(`${Math.round(p)} %`, x, base - 14); c.fillStyle = done && !lead ? 'rgba(244,239,227,.6)' : IVORY; c.font = '600 19px "Barlow Semi Condensed", sans-serif'; c.fillText(name, x, base + 25);
    };
    bar(410, v, '#f3d37b', '#b9862a', s.you, won); bar(590, 100 - v, '#8fa4cc', '#46587f', s.rest, !won);
    c.setLineDash([7, 6]); c.strokeStyle = 'rgba(255,255,255,.55)'; limb(c, 2, 308, base - full / 2, 692, base - full / 2); c.setLineDash([]); c.lineCap = 'round';
    if (done) { const g = 0.6 + 0.4 * Math.sin(t * 5); c.strokeStyle = won ? `rgba(243,211,123,${g})` : `rgba(160,180,220,${g})`; c.lineWidth = 5; c.beginPath(); c.roundRect((won ? 410 : 590) - 70, 62, 140, 300, 10); c.stroke(); }
    flag(c, s.own, 128, 96, 116, 80, t * 0.6, 0.6); flag(c, s.own, 756, 96, 116, 80, t * 0.6 + 2, 0.6);
    // Zuschauer im Dunkeln; bei einem Sieg springen sie auf
    for (let r = 0; r < 2; r++) for (let i = 0; i < 16; i++) { const id = r * 40 + i, joy = done && won && hash(id * 2.1) > 0.3, x = (i + 0.4 * hash(id)) * 66, y = 566 + r * 34 - (joy ? Math.abs(Math.sin(t * 5 + id)) * 16 : 0); at(c, x, y, 1.9 + r * 0.3, () => (joy ? person(c, r ? '#04060e' : '#0a1024', Math.sin(t * 5 + id)) : gent(c, r ? '#04060e' : '#0a1024', 0, 0)), hash(id * 5) > 0.5); }
    if (done && won) for (let i = 0; i < 90; i++) { const q = (t - 5.2) * (0.16 + 0.12 * hash(i)) - hash(i * 3.1) * 0.5; if (q > 0 && q < 1) at(c, 1000 * hash(i * 7.7) + 14 * Math.sin(t * 2 + i), 580 * q - 10, 1, () => { c.fillStyle = [GOLD, IVORY, '#d8573c', '#7fb2c9'][i % 4]; c.fillRect(-3, -5, 6, 10 * Math.abs(Math.cos(t * 4 + i))); }, false, t + i); }
  }

  /** Im Landungsboot: Wellen, Gischt, dann fällt die Rampe, und dahinter liegt der Strand. */
  private ramp(c: Ctx, s: Extract<Shot, { k: 'ramp' }>, t: number, res: number): void {
    const open = span(t, 3, 4.2), bob = Math.sin(t * 1.7) * 9 * (1 - 0.6 * open), roll = Math.sin(t * 1.2) * 0.018;
    c.save(); c.translate(500, 280 + bob); c.rotate(roll); c.scale(1.05, 1.05); c.translate(-500, -280);
    this.layer(c, 'shore', res, (q) => {
      q.fillStyle = grad(q, 0, 300, '#26444c', '#7d8a72', '#e6c37c'); q.fillRect(0, 0, FW, 320); disc(q, 560, 176, 78, '#fbedbd', '#e2b566', 'rgba(84,76,36,.3)');
      q.fillStyle = '#4f6660'; q.beginPath(); q.moveTo(200, 270); for (let i = 0; i <= 30; i++) q.lineTo(200 + i * 20, 232 - 34 * hash(i * 1.9) - 26 * Math.sin(i * 0.3)); q.lineTo(800, 320); q.lineTo(200, 320); q.fill();
      q.fillStyle = grad(q, 262, 340, '#c9a869', '#94794a'); q.fillRect(200, 268, 600, 80); q.fillStyle = grad(q, 316, 470, '#3d5c61', '#1b3138'); q.fillRect(200, 318, 600, 170); q.strokeStyle = 'rgba(240,245,240,.6)'; q.lineWidth = 3; for (let i = 0; i < 3; i++) { q.beginPath(); q.moveTo(200, 320 + i * 22); for (let x = 200; x <= 800; x += 30) q.lineTo(x, 320 + i * 22 + 4 * Math.sin(x * 0.05 + i * 2)); q.stroke(); }
      q.fillStyle = '#1b2422'; for (let i = 0; i < 7; i++) { const x = 330 + i * 56; q.strokeStyle = '#1b2422'; limb(q, 4, x - 11, 318, x + 11, 296); limb(q, 4, x + 11, 318, x - 11, 296); }
    });
    for (let i = 0; i < 6; i++) { const q = (t * 0.7 + hash(i * 3)) % 1, x = 330 + 350 * hash(i * 5 + Math.floor(t * 0.7 + hash(i * 3))); if (q < 0.4) { blob(c, '#ffb45c', x, 256, 34 * (1 - q), 1 - q * 2.4); blob(c, '#2a2a26', x, 240 - 60 * q, 30 + 60 * q, 0.5 * (1 - q * 2)); } }
    c.fillStyle = '#c9b68a'; c.fillRect(618, 196, 3, 74); flag(c, s.foe, 621, 198, 44, 30, t, 1);
    // Rampe klappt nach vorn
    const top = 130 + 262 * open; c.fillStyle = grad(c, top, 430, '#39444a', '#20282d'); poly(c, 290 - 26 * open, top, 710 + 26 * open, top, 742, 440, 258, 440); c.strokeStyle = 'rgba(0,0,0,.4)'; for (let i = 1; i < 7; i++) limb(c, 3, 290 + i * 60, top, 258 + i * 69, 440); c.fillStyle = 'rgba(200,220,225,.35)'; c.fillRect(290 - 26 * open, top, 420 + 52 * open, 3);
    // Bordwände
    for (const d of [-1, 1]) { c.fillStyle = grad(c, 60, 560, '#2d373c', '#10161a'); poly(c, 500 + d * 212, 118, 500 + d * 620, -60, 500 + d * 620, 620, 500 + d * 240, 450); c.strokeStyle = 'rgba(0,0,0,.35)'; for (let i = 1; i < 5; i++) limb(c, 5, 500 + d * (212 + i * 74), 118 - i * 32, 500 + d * (236 + i * 70), 452 + i * 30); c.strokeStyle = 'rgba(200,220,225,.35)'; limb(c, 3, 500 + d * 212, 118, 500 + d * 620, -60); }
    c.fillStyle = '#0e1417'; poly(c, 258, 440, 742, 440, 900, 640, 100, 640); flag(c, s.own, 214, 176, 60, 42, t * 0.8, 0.6);
    // Soldaten von hinten, nach dem Aufklappen laufen sie los
    const run = Math.max(0, t - 4.4);
    for (let i = 0; i < 9; i++) { const row = (i / 3) | 0, col = i % 3, go = Math.max(0, run - (0.3 * row + 0.12 * col)), k = Math.max(0.5, (1.18 + row * 0.42) * (1 - 0.16 * go)), x = 500 + (col - 1) * (92 + row * 40) * Math.max(0.6, 1 - 0.1 * go), y = Math.max(322, 470 + row * 62 - 58 * go); if (go > 4.6) continue; at(c, x + Math.sin(t * 1.3 + i) * 2, y + (go ? Math.abs(Math.sin(t * 9 + i)) * -5 : 0), k, () => { aide(c, '#070b0d', 'rgba(230,214,170,.4)'); c.fillStyle = '#070b0d'; c.beginPath(); c.ellipse(0, -160, 9, 12, 0, 0, 7); c.fill(); c.fillStyle = '#26322b'; c.beginPath(); c.moveTo(-13.6, -158); c.quadraticCurveTo(-15, -184, 0, -184); c.quadraticCurveTo(15, -184, 13.6, -158); c.quadraticCurveTo(0, -152, -13.6, -158); c.fill(); c.strokeStyle = 'rgba(230,214,170,.45)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(4, -183.6); c.quadraticCurveTo(14, -180, 13.6, -159); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.45)'; limb(c, 1.6, -13, -166, 13, -166); c.fillStyle = '#070b0d'; c.strokeStyle = '#070b0d'; limb(c, 6, 20, -96, 34, -176); c.beginPath(); c.roundRect(-17, -136, 34, 44, 7); c.fill(); }); }
    c.restore();
    for (let i = 0; i < 46; i++) { const q = (t * (0.7 + 0.5 * hash(i)) + hash(i * 2.3)) % 1, a = (1 - open * 0.5) * 0.5 * (1 - q); c.fillStyle = `rgba(230,242,245,${a})`; c.beginPath(); c.arc((hash(i * 4.4) < 0.5 ? 60 : 720) + 220 * hash(i * 9.1) + 40 * q, 150 - 150 * Math.sin(q * Math.PI) + 260 * q, 1.6 + 2.6 * hash(i), 0, 7); c.fill(); }
  }

  /** Das Bild zu einer Entscheidung füllt die Bühne; Staub im Licht und eine langsame Fahrt machen es lebendig. */
  private topic(c: Ctx, s: Extract<Shot, { k: 'topic' }>, t: number, res: number): void {
    const a = topicArt(s.kind), z = 1.02 + 0.05 * (1 - Math.exp(-t / 7));
    c.save(); c.translate(500 + 9 * Math.sin(t * 0.17), 262); c.scale(z, z); c.translate(-500, -262);
    this.layer(c, 'topic' + s.kind, res, (q) => { q.fillStyle = grad(q, 0, FH, '#1a2744', '#070c18'); q.fillRect(0, 0, FW, FH); if (a) { const k = FW / a.w; q.translate(0, (520 - a.h * k) / 2); q.scale(k, k); a.draw(q); } });
    c.restore();
    const v = c.createRadialGradient(500, 240, 250, 500, 260, 660); v.addColorStop(0, 'rgba(5,9,18,0)'); v.addColorStop(1, 'rgba(5,9,18,.72)'); c.fillStyle = v; c.fillRect(0, 0, FW, FH);
    for (let i = 0; i < 26; i++) { const q = (t * (0.03 + 0.03 * hash(i)) + hash(i * 2.7)) % 1; blob(c, '#ffe7b0', 1000 * hash(i * 5.3) + 30 * Math.sin(t * 0.3 + i), 560 * (1 - q), 3 + 4 * hash(i * 1.9), 0.34 * Math.sin(q * Math.PI)); }
  }

  /** Sprechstunde: Wer zu Besuch ist, steht vor dem Schreibtisch; darüber schwebt als Bild, worum es geht. */
  private visit(c: Ctx, s: Extract<Shot, { k: 'visit' }>, t: number, res: number, talk: boolean, tall = false): void {
    const view = s.view ?? { se: 2, sky: 1, wet: false }, wins = [30, 830], high = [336, 506]; // im Hochformat sind die Seiten abgeschnitten: dort liegen zwei Fenster über dem Besuch
    this.layer(c, 'visit' + viewKey(view) + (tall ? 'h' : ''), res, (q) => {
      q.fillStyle = grad(q, 0, FH, '#3a2a2c', '#6b4a36', '#2a1c1c'); q.fillRect(0, 0, FW, FH);
      for (let i = 0; i < 11; i++) { q.fillStyle = 'rgba(20,12,14,.22)'; q.fillRect(i * 96 - 8, 0, 5, 420); }
      wins.forEach((x, i) => { q.fillStyle = '#1b2440'; q.fillRect(x, 60, 140, 250); paintView(q, x + 8, 68, 124, 234, view, i); });
      blob(q, '#ffd999', 560, 230, 380, 0.5); q.fillStyle = 'rgba(20,12,14,.4)'; q.fillRect(0, 398, FW, 5);
      if (tall) high.forEach((x, i) => { q.fillStyle = '#1b2440'; q.fillRect(x, 20, 158, 106); q.save(); q.translate(x + 7, 27); q.scale(0.6, 0.6); paintView(q, 0, 0, 240, 153, view, i); q.restore(); });
    });
    wins.forEach((x, i) => { moveView(c, x + 8, 68, 124, 234, view, i, t); c.fillStyle = '#1b2440'; c.fillRect(x + 66, 60, 8, 250); c.fillRect(x, 176, 140, 8); });
    if (tall) high.forEach((x, i) => { c.save(); c.translate(x + 7, 27); c.scale(0.6, 0.6); moveView(c, 0, 0, 240, 153, view, i, t); c.restore(); c.fillStyle = '#1b2440'; c.fillRect(x + 76, 20, 6, 106); });
    standard(c, s.own, 214, 150, 250, t);
    const w = (t + 0.4) % 3.9, speak = talk ? Math.max(0, Math.sin(t * 15) * 0.5 + Math.sin(t * 9.3) * 0.5 + 0.15) : 0, step = 1 - span(t, 0, 0.9);
    const who = s.face; if (who) at(c, 596 - 42 * 3.5 + step * 260 + Math.sin(t * 0.6) * 3, 128 + Math.sin(t * 1.4) * 1.6 + Math.abs(Math.sin(t * 9)) * 7 * step, 3.5, () => drawBust(c, who.name, who.trait, who.level, { mood: s.mood, talk: speak, blink: s.chat?.form === 'tired' && !s.chat.hit ? 0.62 : w < 0.16 ? 1 - Math.abs(w / 0.08 - 1) : 0 }));
    if (s.chat && who) drawChat(c, s.chat, t, t, who.name, who.trait);
    // Worum es geht: ein Bild wie eine Denkblase
    const a = s.put ? null : topicArt(s.kind), z = span(t, 0.7, 1.3);
    if (a && z > 0) {
      c.save(); c.translate(394, 214 + Math.sin(t * 1.1) * 4); c.scale(z * 0.94, z * 0.94); c.fillStyle = IVORY; for (const [x, y, r] of [[96, 84, 11], [120, 104, 6]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
      c.beginPath(); c.roundRect(-104, -72, 208, 144, 26); c.fill(); c.beginPath(); c.roundRect(-97, -65, 194, 130, 20); c.clip(); c.scale(1.55, 1.55); c.translate(-a.w / 2, -a.h / 2); a.draw(c); c.restore();
    }
    // Schreibtisch mit Lampe und Akte
    c.fillStyle = grad(c, 408, 560, '#5b3622', '#24140f'); c.fillRect(0, 416, FW, 150); c.fillStyle = '#8a5a35'; c.fillRect(0, 408, FW, 10);
    if (tall) {c.fillStyle = IVORY; poly(c, 430, 440, 548, 440, 566, 476, 420, 476); c.strokeStyle = 'rgba(12,20,35,.35)'; for (let i = 0; i < 3; i++) limb(c, 2, 442, 450 + i * 8, 540 + i * 4, 450 + i * 8); } // im Querformat steht hier der Untertitel
    blob(c, '#ffe0a0', 316, 386, 120, 0.4); c.strokeStyle = GOLD; limb(c, 5, 316, 440, 316, 392); c.fillStyle = GOLD; c.beginPath(); c.ellipse(316, 442, 26, 6, 0, 0, 7); c.fill(); c.fillStyle = '#2f6b57'; poly(c, 288, 392, 344, 392, 332, 364, 300, 364);
    if (s.pet) drawPet(c, s.pet, 694, 424, 1.15, t, talk ? 'sit' : t % 9 > 5 ? 'sleep' : 'sit', true); // das Palasttier hört zu
    if (s.gifts) drawGifts(c, s.gifts);
    if (s.put) showGift(c, s.put, span(t, 0.5, 1.1));
  }

  /** Weltrat: Im Halbrund leuchtet Platz für Platz auf, vorn zählt die Tafel mit. yes: Anteil der Ja-Stimmen, 0..1. */
  private council(c: Ctx, s: Extract<Shot, { k: 'council' }>, t: number, res: number): void {
    const seats: [number, number, number][] = []; for (let r = 0; r < 4; r++) { const n = 13 + r * 4; for (let i = 0; i < n; i++) { const a = Math.PI * (0.06 + 0.88 * i / (n - 1)); seats.push([500 - Math.cos(a) * (190 + r * 78), 512 - Math.sin(a) * (98 + r * 44), 0.72 + (3 - r) * 0.1]); } }
    this.layer(c, 'rat', res, (q) => {
      q.fillStyle = grad(q, 0, FH, '#0c1734', '#1d2f5a', '#0a1022'); q.fillRect(0, 0, FW, FH);
      for (let i = 0; i < 15; i++) { q.fillStyle = i % 2 ? 'rgba(12,22,50,.5)' : 'rgba(70,98,160,.16)'; q.fillRect(i * 70 - 20, 0, 44, 300); }
      blob(q, '#ffe2a0', 500, 120, 330, 0.34);
      q.strokeStyle = GOLD; q.lineWidth = 4; q.beginPath(); q.arc(500, 112, 72, 0, 7); q.stroke(); q.lineWidth = 2; for (const w of [24, 52]) { q.beginPath(); q.ellipse(500, 112, w, 72, 0, 0, 7); q.stroke(); } for (const y of [-34, 0, 34]) limb(q, 2, 500 - Math.sqrt(5184 - y * y), 112 + y, 500 + Math.sqrt(5184 - y * y), 112 + y);
      for (let r = 3; r >= 0; r--) { q.fillStyle = ['#2b2344', '#262445', '#202342', '#1a1f3c'][r]; q.beginPath(); q.ellipse(500, 540, 232 + r * 78, 118 + r * 44, 0, Math.PI, 0); q.fill(); q.strokeStyle = 'rgba(230,185,63,.35)'; q.lineWidth = 2; q.beginPath(); q.ellipse(500, 540, 232 + r * 78, 118 + r * 44, 0, Math.PI, 0); q.stroke(); }
      q.fillStyle = '#0b1230'; q.beginPath(); q.ellipse(500, 548, 150, 70, 0, Math.PI, 0); q.fill();
    });
    const half = seats.length / 2, yes = s.yes > 0.5 ? Math.max(half + 1, Math.round(seats.length * s.yes)) : Math.min(half, Math.round(seats.length * s.yes)); let y = 0, n = 0;
    // Reihenfolge der Stimmen gemischt, damit es spannend bleibt
    const order = seats.map((_, i) => i).sort((a, b) => hash(a * 3.7) - hash(b * 3.7)), side = seats.map((_, i) => i).sort((a, b) => hash(a * 8.1) - hash(b * 8.1)), votes = new Map(side.map((i, k) => [i, k < yes]));
    const lit = new Set<number>(); order.forEach((i, k) => { if (t > 0.7 + (k / seats.length) * 3.4) { lit.add(i); if (votes.get(i)) y++; else n++; } });
    for (let i = seats.length - 1; i >= 0; i--) { const [x, sy, k] = seats[i], on = lit.has(i), col = votes.get(i) ? '#8fe0a0' : '#ff7a5c'; at(c, x, sy + 26, k * 0.62, () => gent(c, '#070c1c', 0, 0)); if (on) { blob(c, col, x, sy + 22, 26, 0.55); c.fillStyle = col; c.beginPath(); c.arc(x, sy + 22, 5, 0, 7); c.fill(); } }
    c.textAlign = 'center'; for (const [x, v, col, name] of [[390, y, '#8fe0a0', s.labels[0]], [610, n, '#ff7a5c', s.labels[1]]] as const) { c.fillStyle = 'rgba(5,9,20,.82)'; c.beginPath(); c.roundRect(x - 58, 208, 116, 84, 8); c.fill(); c.fillStyle = col; c.font = '700 44px "Barlow Semi Condensed", sans-serif'; c.fillText(String(v), x, 252); c.font = '600 20px "Barlow Semi Condensed", sans-serif'; c.fillText(name, x, 280); }
  }
  /** Silvester über der Hauptstadt: Die Turmuhr rückt auf zwölf, dann steigen die Raketen. */
  private newyear(c: Ctx, s: Extract<Shot, { k: 'newyear' }>, t: number, res: number): void {
    this.layer(c, 'silvester', res, (q) => {
      q.fillStyle = grad(q, 0, 430, '#060a1c', '#141d42', '#3c3462'); q.fillRect(0, 0, FW, FH);
      for (let i = 0; i < 90; i++) { q.fillStyle = `rgba(244,239,227,${0.2 + 0.6 * hash(i)})`; q.fillRect(1000 * hash(i * 3.3), 300 * hash(i * 5.7), 1.6, 1.6); }
      skyline(q, 408, 30, 120, '#10162f', '#ffd88a', 5); at(q, 270, 412, 0.92, () => parliament(q, '#0c1128', 'rgba(255,214,150,.6)'));
      // Uhrturm
      q.fillStyle = grad(q, 60, 412, '#34406f', '#1a2147'); q.fillRect(560, 150, 92, 262); poly(q, 548, 152, 664, 152, 606, 62); q.fillStyle = 'rgba(255,214,150,.3)'; for (let i = 0; i < 4; i++) q.fillRect(600, 272 + i * 32, 12, 18); q.fillStyle = GOLD; q.fillRect(604, 40, 4, 26);
      blob(q, '#ffe7b0', 606, 206, 110, 0.6); q.fillStyle = '#fbf3df'; q.beginPath(); q.arc(606, 206, 38, 0, 7); q.fill(); q.strokeStyle = GOLD; q.lineWidth = 4; q.stroke(); q.strokeStyle = INK; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; limb(q, i % 3 ? 1.6 : 3.4, 606 + Math.cos(a) * 30, 206 + Math.sin(a) * 30, 606 + Math.cos(a) * 34, 206 + Math.sin(a) * 34); }
      q.fillStyle = grad(q, 408, 560, '#0b1230', '#050814'); q.fillRect(0, 408, FW, 160);
    });
    const m = -Math.PI / 2 - 0.42 * (1 - Math.min(1, t / 2.6)); c.strokeStyle = INK; limb(c, 4.4, 606, 206, 606 + Math.cos(-Math.PI / 2 - 0.035) * 19, 206 + Math.sin(-Math.PI / 2 - 0.035) * 19); limb(c, 3, 606, 206, 606 + Math.cos(m) * 28, 206 + Math.sin(m) * 28);
    // Feuerwerk, auch als Schimmer auf dem Wasser
    if (t > 2.6) { c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) {
      const p = 2.3 + hash(i * 1.7), u = t - 2.6 - i * 0.28; if (u < 0) continue; const n = Math.floor(u / p), q = (u % p) / p, id = i * 13 + n * 7, x = 110 + 780 * hash(id), y = 70 + 150 * hash(id * 1.9), col = ['#ffd86b', '#ff7a55', '#8fd3ff', '#c7a2ff', '#a8f0b4'][Math.floor(hash(id * 2.3) * 5)];
      if (q < 0.3) { const r = q / 0.3; c.strokeStyle = 'rgba(255,226,160,.7)'; limb(c, 2, x, 420 - (420 - y) * r, x, 420 - (420 - y) * Math.max(0, r - 0.12)); continue; }
      const r = (q - 0.3) / 0.7, a = 1 - r, R = 96 * (1 - (1 - r) ** 3); blob(c, col, x, y, R * 1.5, a * 0.5); blob(c, col, x, 500, 130, a * 0.2); c.fillStyle = col; c.globalAlpha = a;
      for (let j = 0; j < 30; j++) { const g = j * 0.2094, v = R * (0.62 + 0.38 * hash(j + id)); c.beginPath(); c.arc(x + Math.cos(g) * v, y + Math.sin(g) * v + 26 * r * r, 2.6 * a + 0.6, 0, 7); c.fill(); } c.globalAlpha = 1;
    } c.globalCompositeOperation = 'source-over'; }
    c.fillStyle = '#c9b68a'; c.fillRect(398, 262, 3, 60); flag(c, s.own, 401, 264, 62, 42, t, 1);
    for (let i = 0; i < 22; i++) { const up = t > 2.6 && hash(i * 3.1) > 0.35, x = i * 48 + 14 * hash(i), y = 572 + 14 * hash(i * 2) - (up ? Math.abs(Math.sin(t * 4 + i)) * 9 : 0); at(c, x, y, 1.75, () => (up ? person(c, '#04060f', Math.sin(t * 4 + i)) : gent(c, '#04060f', 0, 0)), hash(i * 7) > 0.5); if (up && hash(i * 9.1) > 0.6) blob(c, '#ffe9b8', x + 14, y - 104, 26, 0.7 + 0.3 * Math.sin(t * 20 + i)); }
  }
}
