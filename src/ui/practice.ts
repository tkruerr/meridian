// Abenteuerbuch: Jedes kleine Abenteuer lässt sich jederzeit zum Üben spielen. Gespielt wird auf einer Kopie der Welt, die danach
// verschwindet; die laufende Partie merkt nichts davon. Die besten Sterne bleiben auf diesem Gerät gespeichert.

import { applyCommand, type Command } from '../sim';
import { declareWar, makePeace } from '../sim/actions';
import { SAFE_TRIES } from '../sim/agent';
import { openCipher } from '../sim/cipher';
import { huntFrom } from '../sim/convoy';
import { feastGuests, openFeast } from '../sim/feast';
import { kickScore, openKick } from '../sim/kick';
import { openLander } from '../sim/lander';
import { namesOf } from '../sim/units';
import { openCrane } from '../sim/crane';
import { WONDERS } from '../sim/mods';
import { openBalloon } from '../sim/balloon';
import { openPhoto } from '../sim/photo';
import { summitName } from '../sim/summit';
import { openCrest } from '../sim/crest';
import { museumOpen, noteMuseum, openMuseum } from '../sim/museum';
import { openTown, townOpen } from '../sim/town';
import { openSalvo } from '../sim/salvo';
import { openShred } from '../sim/shred';
import { openCoon } from '../sim/coon';
import { snapsHtml } from './snaps';
import { peekHtml } from './peek';
import { vitrineHtml } from './vitrine';
import { ALBUM_IDS, ALBUM_STAB, albumHave } from '../sim/album';
import { luckHtml } from './luck';
import { openTrain } from '../sim/train';
import { openBoat } from '../sim/boat';
import { openCogs } from '../sim/cogs';
import { openDog } from '../sim/dog';
import { openSock, sockLay } from '../sim/sock';
import { openQuest } from '../sim/quest';
import { openSweep, sweepMap } from '../sim/sweep';
import { openCoin } from '../sim/coin';
import { openVeil, veilNets } from '../sim/veil';
import { glyphRound, openGlyph } from '../sim/glyph';
import { openRaft } from '../sim/raft';
import { openQuiz, quizShape } from '../sim/quiz';
import { openFour } from '../sim/four';
import { openFloe } from '../sim/floe';
import { openStill, stillNeeds } from '../sim/still';
import { openSpan } from '../sim/span';
import { openCurl } from '../sim/curl';
import { openEgg } from '../sim/egg';
import { openGourd } from '../sim/gourd';
import { openSoda } from '../sim/soda';
import { openCargo } from '../sim/cargo';
import { openCave } from '../sim/cave';
import { openFair } from '../sim/fair';
import { castHtml } from './cast';
import { cupHtml } from './cup';
import { DUEL_LEN, GOLD, goldCups, noteGold, noteRival, rivalGold, rivalStars, rivalWins, rivalsDone, RIVALS, SECRET, SECRET_CUPS, type Rival } from './matchday';
import { openJunction } from '../sim/junction';
import { openConga } from '../sim/conga';
import { openMaze } from '../sim/maze';
import { openPong } from '../sim/pong';
import { openMosaic } from '../sim/mosaic';
import { openAnagram } from '../sim/anagram';
import { openOrchard } from '../sim/orchard';
import { SHOW_WALL } from './orchard';
import { openPaddock } from '../sim/paddock';
import { gridParse, GRIDS, openGridlock } from '../sim/gridlock';
import { openRoof } from '../sim/roof';
import { GAVEL_OPEN, openGavel } from '../sim/gavel';
import { openJudge } from '../sim/judge';
import { openRace, raceFoes } from '../sim/worldrace';
import { openGolf } from '../sim/golf';
import { openRope } from '../sim/rope';
import { openCanteen } from '../sim/canteen';
import { openRadio } from '../sim/radio';
import { openGeese } from '../sim/geese';
import { openSoapbox } from '../sim/soapbox';
import { fireworksSky, openFireworks } from '../sim/fireworks';
import { openSuitcase, suitcaseSet } from '../sim/suitcase';
import { openMarbles } from '../sim/marbles';
import { openAtlas } from '../sim/atlas';
import { openPasses } from '../sim/passes';
import { openAngling } from '../sim/angling';
import { openTug } from '../sim/tug';
import { openParcel } from '../sim/parcel';
import { openTower } from '../sim/tower';
import { openShadow } from '../sim/shadow';
import { openZodiac } from '../sim/zodiac';
import { openCake } from '../sim/cake';
import { openMagic } from '../sim/magic';
import { openDive } from '../sim/dive';
import { openMovie } from '../sim/movie';
import { openIncog } from '../sim/incog';
import { openPrank } from '../sim/prank';
import { darkTown, openDark } from '../sim/dark';
import { barterMarket, barterWays, openBarter } from '../sim/barter';
import { loafTown, openLoaf } from '../sim/loaf';
import { circusCast, openCircus } from '../sim/circus';
import { openSheep, sheepField } from '../sim/sheep';
import { bikeRoute, openBike } from '../sim/bike';
import { openMorse } from '../sim/morse';
import { openSeek } from '../sim/seek';
import { openDud } from '../sim/dud';
import { openSnowball, snowballSpot } from '../sim/snowball';
import { openPraline } from '../sim/praline';
import { openPancake } from '../sim/pancake';
import { openHeist } from '../sim/heist';
import { openPenpal } from '../sim/penpal';
import { fleeLevel, openFlee } from '../sim/flee';
import { lampFix, lampSea, lampTurn, openLamp } from '../sim/lamp';
import { openLion } from '../sim/lion';
import { openDuel } from '../sim/tvduel';
import { openRat } from '../sim/rat';
import { openFake } from '../sim/fake';
import { openBand } from '../sim/band';
import { blazeHomes, openBlaze } from '../sim/blaze';
import { gridLit, openOutage } from '../sim/outage';
import { openMole } from '../sim/mole';
import { bridgePath } from '../sim/polar';
import { harborCell } from '../sim/cities';
import { cellDistance } from '../sim/grid';
import { atWar, enemiesOf } from '../sim/state';
import type { GameEvent, GameState } from '../sim/types';
import { later, ready } from './art';
import { dayId, daySeed } from '../sim/daily';
import type { Beat, Film } from './cinema';
import { face, agentFilm, bandFilm, blazeFilm, fakeFilm, landFilm, duelFilm, lionFilm, craneFilm, balloonFilm, photoFilm, crestFilm, museumFilm, townFilm, salvoFilm, shredFilm, coonFilm, trainFilm, boatFilm, cogsFilm, dogFilm, sockFilm, lampFilm, questFilm, questPic, sweepFilm, coinFilm, veilFilm, glyphFilm, raftFilm, fleeFilm, radioFilm, quizFilm, fourFilm, floeFilm, stillFilm, spanFilm, curlFilm, eggFilm, gourdFilm, sodaFilm, cargoFilm, caveFilm, fairFilm, junctionFilm, courtFilm, congaFilm, mazeFilm, pongFilm, mosaicFilm, gridlockFilm, paddockFilm, orchardFilm, anagramFilm, roofFilm, saleFilm, gamesFilm, golfFilm, ropeFilm, canteenFilm, geeseFilm, soapboxFilm, fireworksFilm, suitcaseFilm, marblesFilm, atlasFilm, passesFilm, anglingFilm, tugFilm, parcelFilm, towerFilm, shadowFilm, zodiacFilm, cakeFilm, magicFilm, diveFilm, movieFilm, incogFilm, prankFilm, darkFilm, barterFilm, loafFilm, circusFilm, sheepFilm, bikeFilm, morseFilm, seekFilm, dudFilm, snowballFilm, pralineFilm, pancakeFilm, heistFilm, penpalFilm, ratFilm, bridgeFilm, captiveFilm, cipherFilm, countFilm, feastFilm, forgeFilm, huntFilm, kickFilm, laneFilm, moleFilm, noteOutcome, outageFilm, plotFilm, type Studio } from './films';
import { FilmSet, type Shot } from './filmset';
import { t } from './i18n';
import type { WinCtx } from './windows';

export const DRILL_IDS = ['kick', 'blaze', 'tvduel', 'photo', 'crest', 'museum', 'town', 'salvo', 'shred', 'coon', 'train', 'boat', 'cogs', 'dog', 'sock', 'lamp', 'quest', 'sweep', 'coin', 'veil', 'glyph', 'raft', 'flee', 'radio', 'quiz', 'four', 'floe', 'still', 'span', 'curl', 'egg', 'gourd', 'soda', 'cargo', 'cave', 'fair', 'junction', 'pancake', 'heist', 'penpal', 'praline', 'snowball', 'dud', 'seek', 'morse', 'bike', 'sheep', 'circus', 'loaf', 'barter', 'dark', 'prank', 'incog', 'movie', 'dive', 'magic', 'cake', 'zodiac', 'shadow', 'tower', 'parcel', 'tug', 'angling', 'passes', 'atlas', 'marbles', 'suitcase', 'fireworks', 'soapbox', 'geese', 'canteen', 'rope', 'golf', 'roof', 'conga', 'games', 'gavel', 'judge', 'balloon', 'crane', 'lion', 'lander', 'rat', 'fake', 'band', 'outage', 'feast', 'cipher', 'hunt', 'bridge', 'safe', 'proving', 'lanes', 'count', 'plot', 'mole', 'raid', 'maze', 'pong', 'mosaic', 'gridlock', 'paddock', 'orchard', 'anagram'] as const;
export type DrillId = (typeof DRILL_IDS)[number];
/** Regale im Abenteuerbuch: jedes Abenteuer steht in genau einem. */
export const SHELVES: Record<string, readonly DrillId[]> = {
  fest: ['magic', 'shadow', 'incog', 'movie', 'tvduel', 'photo', 'crest', 'quiz', 'still', 'egg', 'soda', 'pancake', 'band', 'feast', 'four', 'praline', 'snowball', 'sheep', 'circus', 'gavel'],
  quick: ['kick', 'curl', 'fair', 'bike', 'soapbox', 'tug', 'angling', 'fireworks', 'geese', 'canteen', 'rope', 'golf', 'roof', 'conga', 'maze', 'pong', 'games', 'balloon'],
  brain: ['anagram', 'orchard', 'paddock', 'judge', 'mosaic', 'museum', 'town', 'shred', 'coon', 'gridlock', 'train', 'cogs', 'coin', 'glyph', 'raft', 'span', 'gourd', 'cargo', 'crane', 'lion', 'outage', 'cipher', 'safe', 'quest', 'sock', 'fake', 'barter', 'prank', 'dive', 'cake', 'zodiac', 'tower', 'parcel', 'passes', 'atlas', 'marbles', 'suitcase'],
  help: ['blaze', 'boat', 'dog', 'lamp', 'floe', 'junction', 'lander', 'rat', 'sweep', 'cave', 'dud', 'seek'],
  war: ['salvo', 'veil', 'flee', 'radio', 'hunt', 'bridge', 'proving', 'lanes', 'count', 'plot', 'mole', 'raid', 'penpal', 'heist', 'morse', 'loaf', 'dark'],
};
const TABS = ['all', 'fresh', ...Object.keys(SHELVES)];
let shelf = 'all';
/** So viele Abenteuer zeigt das Buch, bevor man es ganz aufschlägt */
const PEEK = 12;
let bookOpen = false, bookQ = '';
export const pickShelf = (i: number): void => { shelf = TABS[i] ?? 'all'; bookOpen = false; bookQ = ''; };
export const openBook = (): void => { bookOpen = !bookOpen; };
export const findDrill = (q: string): void => { bookQ = q; };
const plain = (x: string): string => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** Abenteuer, deren Name oder Beschreibung alle gesuchten Wörter enthält; Treffer im Namen stehen vorn */
export function seekDrills(q: string): DrillId[] {
  const words = plain(q).split(/\s+/).filter(Boolean); if (!words.length) return [];
  const name = (id: DrillId): string => plain(t('prc_' + id)), hit = DRILL_IDS.filter((id) => { const x = name(id) + ' ' + plain(t('prc_' + id + '_s')); return words.every((w) => x.includes(w)); });
  const first = (id: DrillId): number => (words.every((w) => name(id).includes(w)) ? 0 : 1);
  return hit.sort((a, b) => first(a) - first(b));
}
/** Das Abenteuerbuch: Regale, sonst die Treffer der Suche */
export function bookHtml(c: WinCtx): string {
  const { s, esc } = c, seek = bookQ.trim(), all = seek ? seekDrills(seek) : onShelf(shelf), few = !seek && all.length > PEEK + 3, list = few && !bookOpen ? all.slice(0, PEEK) : all;
  const tabs = seek ? '' : `<div class="shelves">${TABS.map((k, i) => `<button data-a="shelf" data-v="${i}" aria-pressed="${k === shelf}" class="${k === shelf ? 'on' : ''}">${esc(t('prc_sh_' + k))}<small>${onShelf(k).length}</small></button>`).join('')}</div>`;
  return `${tabs}${all.length ? '' : `<p class="hint">${esc(t(seek ? 'prc_none' : 'prc_sh_none'))}</p>`}<div class="drills">${list.map((id) => `<button data-a="drill" data-v="${DRILL_IDS.indexOf(id)}"><img alt="" ${thumb(s, id)}><b>${esc(t('prc_' + id))}</b><small>${esc(t('prc_' + id + '_s'))}</small><i aria-label="${esc(t('prc_star', { n: Math.max(0, stars(id)) }))}" class="${stars(id) > 0 ? 'on' : ''}">${stars(id) < 0 ? esc(t('prc_new')) : row(stars(id))}</i></button>`).join('')}</div>${few ? `<button class="wide" data-a="bookAll" aria-expanded="${bookOpen}">${esc(bookOpen ? t('sit_less') : t('prc_all', { n: all.length }))}</button>` : ''}`;
}
const onShelf = (k: string): readonly DrillId[] => (k === 'all' ? DRILL_IDS : k === 'fresh' ? DRILL_IDS.filter((id) => stars(id) < 0) : SHELVES[k]);
type Grade = (events: readonly GameEvent[]) => number;
interface Drill { film: (o: Studio, fresh: boolean) => Film; /** Stellt die Lage her und liefert, wie danach bewertet wird. */ set: (s: GameState, foe: number, n: number) => Grade; pic: (s: GameState) => Shot }
const own = (s: GameState) => ({ tag: s.countries[s.player].tag, color: s.countries[s.player].color });
const other = (s: GameState) => { const c = s.countries[rival(s)]; return { tag: c.tag, color: c.color }; };
const war = (s: GameState, foe: number): void => { if (!atWar(s, s.player, foe)) declareWar(s, s.player, foe); };
/** Gegenüber für die Übung: ein Nachbar, sonst irgendein Land. */
let seat = -1; // auf einer Karte steht das Land im Bild, das einlädt
export function rival(s: GameState): number {
  const ok = (c: number) => c !== s.player && !!s.countries[c]?.alive; if (seat >= 0 && ok(seat)) return seat;
  return s.stats[s.player].neighbors.find(ok) ?? s.countries.findIndex((_, i) => ok(i));
}
const DRILLS: Record<DrillId, Drill> = {
  kick: {
    film: kickFilm, pic: (s) => ({ k: 'kick', me: true, lean: 0, own: own(s), foe: other(s), mine: [true], theirs: [], what: 'kick', at: 2, go: 0 }),
    set: (s, foe, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openKick(s, foe); const m = s.kick!; m.seed = n; return () => { const [a, b] = kickScore(m); return a > b ? 3 : a === b ? 2 : 1; }; },
  },
  blaze: {
    film: blazeFilm, pic: () => ({ k: 'blaze', what: 'drop', drop: [8, 14], x: { round: 1, wind: [1, 1, 1, 1, 1, 1], kind: [0, 0, 0, 0, 2, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 2, 0, 1, 0, 0, 2, 0], st: [2, 1, 0, 0, 0, 0, 3, 2, 1, 0, 0, 0, 3, 2, 1, 0, 0, 0, 2, 0, 0, 0, 0, 0] } }),
    set: (s, _f, n) => { openBlaze(s, n); const x = s.blaze!; return () => blazeHomes(x); },
  },
  band: {
    film: bandFilm, pic: (s) => ({ k: 'band', what: 'end', n: 3, pos: 0, len: 3, round: 0, miss: 0, color: own(s).color }),
    set: (s, _f, n) => { openBand(s, n); const x = s.band!; return () => x.round; },
  },
  tvduel: {
    film: duelFilm, pic: (s) => ({ k: 'tvduel', what: 'jab', color: own(s).color, good: [true, false, true] }),
    set: (s, _f, n) => { s.vote = { on: s.day + 9, foe: { name: namesOf(s.countries[s.player])[n % namesOf(s.countries[s.player]).length], f: 'people' }, plus: {}, all: 0, used: [] }; openDuel(s, n); return (e) => { const x = e.find((q) => q.type === 'tvduel' && q.how === 'done'), k = x?.type === 'tvduel' ? x.n ?? 0 : 0; return k === 5 ? 3 : k >= 3 ? 2 : k === 2 ? 1 : 0; }; },
  },
  crane: {
    film: craneFilm, pic: (s) => ({ k: 'crane', what: 'swing', color: own(s).color, rows: [[0, 200], [-14, 172], [-14, 172]], miss: 1, w: 172 }),
    set: (s, _f, n) => { openCrane(s, WONDERS[n % WONDERS.length].id); return (e) => { const x = e.find((q) => q.type === 'crane' && q.how === 'done'); return x?.type === 'crane' ? x.n ?? 0 : 0; }; },
  },
  balloon: {
    film: balloonFilm, pic: (s) => ({ k: 'balloon', what: 'look', own: own(s).color, foe: other(s).color, x: { wind: [[1, 2, 1, 0, 1, 2, 3, 1, 1, 2, 1, 1, 1, 1], [1, 1, 2, 1, 1, 0, 1, 2, 1, 1, 1, 2, 1, 1], [2, 1, 0, 1, 2, 1, 1, 1, 3, 1, 1, 0, 1, 1]], me: [6, 0], them: [4, 2] } }),
    set: (s, foe, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openBalloon(s, foe, n); return (e) => { const x = e.find((q) => q.type === 'balloon' && q.how === 'done'); return x?.type === 'balloon' ? x.n ?? 0 : 0; }; },
  },
  photo: {
    film: photoFilm, pic: (s) => ({ k: 'photo', what: 'pose', own: own(s), foe: other(s), seed: 1, pic: 0, stars: [], names: [summitName(s, s.player), summitName(s, rival(s))] }),
    set: (s, foe, n) => { openPhoto(s, foe, n); return (e) => { const x = e.find((q) => q.type === 'photo' && q.how === 'done'); return x?.type === 'photo' ? x.n ?? 0 : 0; }; },
  },
  crest: {
    film: crestFilm, pic: (s) => ({ k: 'crest', what: 'cloth', own: own(s), foe: other(s), pick: [2, 5] }),
    set: (s, foe, n) => { openCrest(s, foe, n); return (e) => { const x = e.find((q) => q.type === 'crest' && q.how === 'done'); return x?.type === 'crest' ? x.n ?? 0 : 0; }; },
  },
  museum: {
    film: museumFilm, pic: (s) => ({ k: 'museum', what: 'look', hearts: [6, 2, 5, 9, 8, 5, 6, 3], pack: 0b1000100, foe: other(s) }),
    set: (s, foe, n) => { const i = Math.max(0, s.cities!.findIndex((c) => s.owner[c.cell] === s.player)); delete s.museumNext; noteMuseum(s, i, foe); s.museum!.seed = n; openMuseum(s); if (!museumOpen(s)) delete s.museum; return (e) => { const x = e.find((q) => q.type === 'museum' && q.how === 'done'); return x?.type === 'museum' ? x.n ?? 0 : 0; }; },
  },
  salvo: {
    film: salvoFilm, pic: () => ({ k: 'salvo', what: 'look', seed: 4, i: 0, state: [0, 0, 0, 0, 0, 0] }),
    set: (s, foe, n) => { war(s, foe); const i = Math.max(0, s.cities!.findIndex((c) => s.owner[c.cell] === s.player)); openSalvo(s, foe, i, s.cities![i].cell, n); return (e) => { const x = e.find((q) => q.type === 'salvo' && q.how === 'done'); return x?.type === 'salvo' ? x.n ?? 0 : 0; }; },
  },
  shred: {
    film: shredFilm, pic: () => ({ k: 'shred', what: 'desk', plan: 0, order: [0, 1, 2, 5, 4, 3, 6, 7, 8], held: -1 }),
    set: (s, _f, n) => { openShred(s, n); return (e) => { const x = e.find((q) => q.type === 'shred' && q.how === 'done'); return x?.type === 'shred' ? x.n ?? 0 : 0; }; },
  },
  coon: {
    film: coonFilm, pic: () => ({ k: 'coon', what: 'morning', desk: [1, 5, -1, 9, 11, 0, 12, 8, 10, 4] }),
    set: (s, _f, n) => { openCoon(s, n); return (e) => { const x = e.find((q) => q.type === 'coon' && q.how === 'done'); return x?.type === 'coon' ? x.n ?? 0 : 0; }; },
  },
  train: {
    film: trainFilm, pic: (s) => ({ k: 'train', what: 'yard', yard: [[0, 1], [4, 2], [3]], color: own(s).color, goal: other(s).color }),
    set: (s, foe, n) => { openTrain(s, foe, n); return (e) => { const x = e.find((q) => q.type === 'train' && q.how === 'done'); return x?.type === 'train' ? x.n ?? 0 : 0; }; },
  },
  boat: {
    film: boatFilm, pic: () => ({ k: 'boat', what: 'town', x: { start: 10, at: [1, 3, 7, 9, 13], left: [12, 9, 6, 14, 5], clock: 0, pos: 11, got: [], gone: [] } }),
    set: (s, _f, n) => { openBoat(s, n); return (e) => { const x = e.find((q) => q.type === 'boat' && q.how === 'done'); return x?.type === 'boat' ? x.n ?? 0 : 0; }; },
  },
  cogs: {
    film: cogsFilm, pic: () => ({ k: 'cogs', what: 'bench', seed: 4, step: 3 }),
    set: (s, _f, n) => { openCogs(s, 'automation', n); return (e) => { const x = e.find((q) => q.type === 'cogs' && q.how === 'done'); return x?.type === 'cogs' ? x.n ?? 0 : 0; }; },
  },
  radio: {
    film: radioFilm, pic: () => ({ k: 'radio', what: 'play', seed: 5, r: 1, i: 0 }),
    set: (s, _f, n) => { openRadio(s, n); return (e) => { const x = e.find((q) => q.type === 'radio' && q.how === 'done'); return x?.type === 'radio' ? x.n ?? 0 : 0; }; },
  },
  flee: {
    film: fleeFilm, pic: () => ({ k: 'flee', what: 'map', l: fleeLevel(3, 1), stage: 1, at: 6 * fleeLevel(3, 1).start, step: 2 }),
    set: (s, _f, n) => { openFlee(s, n); return (e) => { const x = e.find((q) => q.type === 'flee'); return x?.type === 'flee' ? x.n : 0; }; },
  },
  penpal: {
    film: penpalFilm, pic: (s) => ({ k: 'penpal', what: 'camp', kind: 'won', gave: [], own: `rgb(${own(s).color.join()})` }),
    set: (s, foe, n) => { war(s, foe); openPenpal(s, n, true); return (e) => { const x = e.find((q) => q.type === 'penpal' && q.how === 'done'); return x?.type === 'penpal' && x.how === 'done' ? x.n : 0; }; },
  },
  heist: {
    film: heistFilm, pic: () => ({ k: 'heist', what: 'gone', seed: 1 }),
    set: (s, _f, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openHeist(s, n, true); return (e) => { const x = e.find((q) => q.type === 'heist' && q.how === 'done'); return x?.type === 'heist' && x.how === 'done' ? x.n : 0; }; },
  },
  pancake: {
    film: pancakeFilm, pic: () => ({ k: 'pancake', what: 'cook' }),
    set: (s, _f, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openPancake(s, n); return (e) => { const x = e.find((q) => q.type === 'pancake' && q.how === 'done'); return x?.type === 'pancake' ? x.n ?? 0 : 0; }; },
  },
  praline: {
    film: pralineFilm, pic: (s) => ({ k: 'praline', what: 'hot', end: 'won', won: 1, own: own(s), foe: other(s), face: { name: '', trait: 'attack', level: 1 } }),
    set: (s, foe, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openPraline(s, foe, n); return (e) => { const x = e.find((q) => q.type === 'praline' && q.how === 'done'); return x?.type === 'praline' ? x.n ?? 0 : 0; }; },
  },
  snowball: {
    film: snowballFilm, pic: (s) => ({ k: 'snowball', what: 'hide', clue: 'stick', spot: snowballSpot(3, 0), round: 5, own: own(s), foe: other(s), face: { name: '', trait: 'attack', level: 1 } }),
    set: (s, foe, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openSnowball(s, foe, n, n & 1); return (e) => { const x = e.find((q) => q.type === 'snowball' && q.how === 'done'); return x?.type === 'snowball' ? x.n ?? 0 : 0; }; },
  },
  dud: {
    film: dudFilm, pic: () => ({ k: 'dud', what: 'park' }),
    set: (s, _f, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openDud(s, n); return (e) => { const x = e.find((q) => q.type === 'dud' && q.how === 'done'); return x?.type === 'dud' ? x.n ?? 0 : 0; }; },
  },
  seek: {
    film: seekFilm, pic: () => ({ k: 'seek', what: 'hall' }),
    set: (s, _f, n) => { openSeek(s, n); return (e) => { const x = e.find((q) => q.type === 'seek' && q.how === 'done'); return x?.type === 'seek' ? x.n ?? 0 : 0; }; },
  },
  morse: {
    film: morseFilm, pic: () => ({ k: 'morse', what: 'hut' }),
    set: (s, _f, n) => { openMorse(s, n); return (e) => { const x = e.find((q) => q.type === 'morse' && q.how === 'done'); return x?.type === 'morse' ? x.n ?? 0 : 0; }; },
  },
  bike: {
    film: bikeFilm, pic: () => ({ k: 'bike', what: 'ride', own: '#d8402f', foe: '#2f6fc0', route: bikeRoute(3), at: 2, lead: 2 }),
    set: (s, foe, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openBike(s, foe, n); return (e) => { const x = e.find((q) => q.type === 'bike' && q.how === 'done'); return x?.type === 'bike' ? x.n ?? 0 : 0; }; },
  },
  sheep: {
    film: sheepFilm, pic: () => ({ k: 'sheep', what: 'field', field: sheepField(3, 1), can: [true, true, true, true] }),
    set: (s, _f, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openSheep(s, n); return (e) => { const x = e.find((q) => q.type === 'sheep' && q.how === 'done'); return x?.type === 'sheep' ? x.n ?? 0 : 0; }; },
  },
  circus: {
    film: circusFilm, pic: () => ({ k: 'circus', what: 'tower', cast: circusCast(3, 1), order: [0, 1] }),
    set: (s, _f, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openCircus(s, n); return (e) => { const x = e.find((q) => q.type === 'circus' && q.how === 'done'); return x?.type === 'circus' ? x.n ?? 0 : 0; }; },
  },
  loaf: {
    film: loafFilm, pic: () => ({ k: 'loaf', what: 'town', town: loafTown(3, 1), path: loafTown(3, 1).way.slice(0, 7) }),
    set: (s, _f, n) => { openLoaf(s, n); return (e) => { const x = e.find((q) => q.type === 'loaf' && q.how === 'done'); return x?.type === 'loaf' ? x.n ?? 0 : 0; }; },
  },
  barter: {
    film: barterFilm, pic: () => ({ k: 'barter', what: 'market', market: barterMarket(3, 1), way: barterWays(barterMarket(3, 1))[0].slice(0, 2) }),
    set: (s, _f, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openBarter(s, n); return (e) => { const x = e.find((q) => q.type === 'barter' && q.how === 'done'); return x?.type === 'barter' ? x.n ?? 0 : 0; }; },
  },
  dark: {
    film: darkFilm, pic: () => ({ k: 'dark', what: 'town', town: darkTown(3, 1) }),
    set: (s, _f, n) => { openDark(s, n); return (e) => { const x = e.find((q) => q.type === 'dark' && q.how === 'done'); return x?.type === 'dark' ? x.n ?? 0 : 0; }; },
  },
  prank: {
    film: prankFilm, pic: () => ({ k: 'prank', what: 'fake', who: 0 }),
    set: (s, _f, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openPrank(s, n); return (e) => { const x = e.find((q) => q.type === 'prank' && q.how === 'done'); return x?.type === 'prank' ? x.n ?? 0 : 0; }; },
  },
  incog: {
    film: incogFilm, pic: () => ({ k: 'incog', what: 'meet', meet: 4, look: 0, sus: 1 }),
    set: (s, _f, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openIncog(s, n); return (e) => { const x = e.find((q) => q.type === 'incog' && q.how === 'done'); return x?.type === 'incog' ? x.n ?? 0 : 0; }; },
  },
  movie: {
    film: movieFilm, pic: () => ({ k: 'movie', what: 'take', scene: 5, how: 0 }),
    set: (s, _f, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openMovie(s, n); return (e) => { const x = e.find((q) => q.type === 'movie' && q.how === 'done'); return x?.type === 'movie' ? x.n ?? 0 : 0; }; },
  },
  dive: {
    film: diveFilm, pic: () => ({ k: 'dive', what: 'find', deep: 3, find: 5, bag: [1] }),
    set: (s, _f, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openDive(s, n); return (e) => { const x = e.find((q) => q.type === 'dive' && q.how === 'done'); return x?.type === 'dive' ? x.n ?? 0 : 0; }; },
  },
  magic: {
    film: magicFilm, pic: () => ({ k: 'magic', what: 'lift', hats: 3, pick: 1, right: 1 }),
    set: (s, _f, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openMagic(s, n); return (e) => { const x = e.find((q) => q.type === 'magic' && q.how === 'done'); return x?.type === 'magic' ? x.n ?? 0 : 0; }; },
  },
  cake: {
    film: cakeFilm, pic: () => ({ k: 'cake', what: 'line', folk: [0, 1, 3], loot: 0 }),
    set: (s, _f, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openCake(s, n); return (e) => { const x = e.find((q) => q.type === 'cake' && q.how === 'done'); return x?.type === 'cake' ? x.n ?? 0 : 0; }; },
  },
  zodiac: {
    film: zodiacFilm, pic: () => ({ k: 'zodiac', what: 'done', seed: 3, round: 1, pos: 7 }),
    set: (s, _f, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openZodiac(s, n); return (e) => { const x = e.find((q) => q.type === 'zodiac' && q.how === 'done'); return x?.type === 'zodiac' ? x.n ?? 0 : 0; }; },
  },
  shadow: {
    film: shadowFilm, pic: () => ({ k: 'shadow', what: 'ask', seed: 3, round: 0 }),
    set: (s, _f, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openShadow(s, n); return (e) => { const x = e.find((q) => q.type === 'shadow' && q.how === 'done'); return x?.type === 'shadow' ? x.n ?? 0 : 0; }; },
  },
  tower: {
    film: towerFilm, pic: () => ({ k: 'tower', what: 'ask', seed: 3, round: 0, order: [] }),
    set: (s, _f, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openTower(s, n); return (e) => { const x = e.find((q) => q.type === 'tower' && q.how === 'done'); return x?.type === 'tower' ? x.n ?? 0 : 0; }; },
  },
  parcel: {
    film: parcelFilm, pic: () => ({ k: 'parcel', what: 'fall', seed: 3, round: 1, at: 420 }),
    set: (s, _f, n) => { openParcel(s, n); return (e) => { const x = e.find((q) => q.type === 'parcel' && q.how === 'done'); return x?.type === 'parcel' ? x.n ?? 0 : 0; }; },
  },
  tug: {
    film: tugFilm, pic: (s) => ({ k: 'tug', what: 'pull', from: 1, at: 3, hit: 3, own: own(s), foe: other(s) }),
    set: (s, foe, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openTug(s, foe, n); return (e) => { const x = e.find((q) => q.type === 'tug' && q.how === 'done'); return x?.type === 'tug' ? x.n ?? 0 : 0; }; },
  },
  angling: {
    film: anglingFilm, pic: () => ({ k: 'angling', what: 'pull', seed: 6, round: 0, hit: 3 }),
    set: (s, _f, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openAngling(s, n); return (e) => { const x = e.find((q) => q.type === 'angling' && q.how === 'done'); return x?.type === 'angling' ? x.n ?? 0 : 0; }; },
  },
  passes: {
    film: passesFilm, pic: () => ({ k: 'passes', what: 'ask', seed: 5, round: 1 }),
    set: (s, _f, n) => { openPasses(s, n); return (e) => { const x = e.find((q) => q.type === 'passes' && q.how === 'done'); return x?.type === 'passes' ? x.n ?? 0 : 0; }; },
  },
  atlas: {
    film: atlasFilm, pic: () => ({ k: 'atlas', what: 'map', seed: 5, round: 1, glad: true }),
    set: (s, _f, n) => { openAtlas(s, n); return (e) => { const x = e.find((q) => q.type === 'atlas' && q.how === 'done'); return x?.type === 'atlas' ? x.n ?? 0 : 0; }; },
  },
  marbles: {
    film: marblesFilm, pic: () => ({ k: 'marbles', what: 'roll', seed: 5, round: 1, hole: 2 }),
    set: (s, _f, n) => { openMarbles(s, n); return (e) => { const x = e.find((q) => q.type === 'marbles' && q.how === 'done'); return x?.type === 'marbles' ? x.n ?? 0 : 0; }; },
  },
  suitcase: {
    film: suitcaseFilm, pic: () => ({ k: 'suitcase', what: 'pack', seed: 5, round: 1, spots: suitcaseSet(5, 1).home.map((v, i) => (i % 3 === 2 ? -1 : v)), held: 2 }),
    set: (s, _f, n) => { openSuitcase(s, n); return (e) => { const x = e.find((q) => q.type === 'suitcase' && q.how === 'done'); return x?.type === 'suitcase' ? x.n ?? 0 : 0; }; },
  },
  fireworks: {
    film: fireworksFilm, pic: () => ({ k: 'fireworks', what: 'sky', seed: 5, round: 1, lit: [], burn: fireworksSky(5, 1).best[0] }),
    set: (s, _f, n) => { openFireworks(s, n); return (e) => { const x = e.find((q) => q.type === 'fireworks' && q.how === 'done'); return x?.type === 'fireworks' ? x.n ?? 0 : 0; }; },
  },
  soapbox: {
    film: soapboxFilm, pic: () => ({ k: 'soapbox', what: 'ride', seed: 5, row: 4, from: 0.6, need: 1.5, lane: 1, was: 1 }),
    set: (s, _f, n) => { openSoapbox(s, n); return (e) => { const x = e.find((q) => q.type === 'soapbox' && q.how === 'done'); return x?.type === 'soapbox' ? x.n ?? 0 : 0; }; },
  },
  geese: {
    film: geeseFilm, pic: () => ({ k: 'geese', what: 'play', seed: 5, from: 9 }),
    set: (s, _f, n) => { openGeese(s, n); return (e) => { const x = e.find((q) => q.type === 'geese' && q.how === 'done'); return x?.type === 'geese' ? x.n ?? 0 : 0; }; },
  },
  canteen: {
    film: canteenFilm, pic: () => ({ k: 'canteen', what: 'play', seed: 5, i: 5, have: [], from: 0.8 }),
    set: (s, _f, n) => { openCanteen(s, n); return (e) => { const x = e.find((q) => q.type === 'canteen' && q.how === 'done'); return x?.type === 'canteen' ? x.n ?? 0 : 0; }; },
  },
  rope: {
    film: ropeFilm, pic: () => ({ k: 'rope', what: 'walk', from: 9, wind: 0.05, lean: { a: 0.12, v: -0.13 } }),
    set: (s, _f, n) => { openRope(s, n); return (e) => { const x = e.find((q) => q.type === 'rope' && q.how === 'done'); return x?.type === 'rope' ? x.n ?? 0 : 0; }; },
  },
  golf: {
    film: golfFilm, pic: () => ({ k: 'golf', what: 'force', seed: 1, i: 0 }),
    set: (s, _f, n) => { openGolf(s, n); return (e) => { const x = e.find((q) => q.type === 'golf' && q.how === 'done'); return x?.type === 'golf' ? x.n ?? 0 : 0; }; },
  },
  gavel: {
    film: saleFilm, pic: (s) => ({ k: 'sale', lot: 'crown', own: own(s), seats: [other(s), own(s), other(s)].map((land, i) => ({ land, mood: (['calm', 'stone', 'sweat'] as const)[i] })), price: '1.200', lead: 3, up: 3 }),
    set: (s, _f, n) => { openGavel(s, n); const unit = s.gavel!.price / GAVEL_OPEN; return (e) => { const x = e.find((q) => q.type === 'gavel' && (q.how === 'won' || q.how === 'lost')); if (x?.type !== 'gavel') return 0; const v = (x.gold ?? 0) / unit; return x.how === 'won' ? (v < 24 ? 3 : 2) : v > 27 ? 3 : v > 17 ? 2 : 1; }; },
  },
  judge: {
    film: courtFilm, pic: (s) => ({ k: 'court', what: 'speak', a: own(s), b: other(s), topic: 0, one: { v: 'cook', says: 1, false: true, salt: 0 } }),
    set: (s, _f, n) => { if (!openJudge(s, n)) return () => 0; const x = s.judge!; return () => (x.verdict === x.truth ? (x.paid ? 1 : 3) : x.verdict === 2 ? 1 : 0); },
  },
  games: {
    film: gamesFilm, pic: (s) => { const c = { ...s }; openRace(c, 1); return { k: 'race', what: 'race', sport: 'cheese', lands: [own(s), ...raceFoes(c).map((f) => ({ tag: s.countries[f.c].tag, color: s.countries[f.c].color }))], marks: [14, 15, 17, 19], from: 7, still: true, run: { x: 0.52, v: 0.07, ph: 1.3, side: -1 } }; },
    set: (s, _f, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openRace(s, n); return (e) => { const x = e.find((q) => q.type === 'worldgames' && q.how === 'medal'); return x?.type === 'worldgames' ? x.n ?? 0 : 0; }; },
  },
  roof: {
    film: roofFilm, pic: () => ({ k: 'roof', what: 'run', seed: 3, from: 2.05, paws: { jump: 1.8, flop: -9, bar: -1 } }),
    set: (s, _f, n) => { openRoof(s, n); return (e) => { const x = e.find((q) => q.type === 'roof' && q.how === 'done'); return x?.type === 'roof' ? x.n ?? 0 : 0; }; },
  },
  anagram: {
    film: anagramFilm, pic: () => ({ k: 'anagram', what: 'scene' }),
    set: (s, _f, n) => { openAnagram(s, n); return (e) => { const x = e.find((q) => q.type === 'anagram' && q.how === 'done'); return x?.type === 'anagram' ? x.n ?? 0 : 0; }; },
  },
  orchard: {
    film: orchardFilm, pic: () => ({ k: 'orchard', what: 'play', wall: SHOW_WALL }),
    set: (s, _f, n) => { openOrchard(s, n); return (e) => { const x = e.find((q) => q.type === 'orchard' && q.how === 'done'); return x?.type === 'orchard' ? x.n ?? 0 : 0; }; },
  },
  paddock: {
    film: paddockFilm, pic: () => ({ k: 'paddock', what: 'play', set: [0, 1, 5, 6, 20, 21, 22, 8, 13, 29, 30, 10, 33, 17], own: [1, 1, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0] }),
    set: (s, _f, n) => { openPaddock(s, n); return (e) => { const x = e.find((q) => q.type === 'paddock' && q.how === 'done'); return x?.type === 'paddock' ? x.n ?? 0 : 0; }; },
  },
  gridlock: {
    film: gridlockFilm, pic: () => ({ k: 'gridlock', what: 'play', board: GRIDS[1][4], at: gridParse(GRIDS[1][4]).start }),
    set: (s, _f, n) => { openGridlock(s, n); return (e) => { const x = e.find((q) => q.type === 'gridlock' && q.how === 'done'); return x?.type === 'gridlock' ? x.n ?? 0 : 0; }; },
  },
  mosaic: {
    film: mosaicFilm, pic: () => ({ k: 'mosaic', what: 'done', pic: 'heart', set: [1, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 22] }),
    set: (s, _f, n) => { openMosaic(s, n); return (e) => { const x = e.find((q) => q.type === 'mosaic' && q.how === 'done'); return x?.type === 'mosaic' ? x.n ?? 0 : 0; }; },
  },
  pong: {
    film: pongFilm, pic: () => ({ k: 'pong', what: 'scene' }),
    set: (s, _f, n) => { openPong(s, n); return (e) => { const x = e.find((q) => q.type === 'pong' && q.how === 'done'); return x?.type === 'pong' ? x.n ?? 0 : 0; }; },
  },
  maze: {
    film: mazeFilm, pic: () => ({ k: 'maze', what: 'above', seed: 3 }),
    set: (s, _f, n) => { openMaze(s, n); return (e) => { const x = e.find((q) => q.type === 'maze' && q.how === 'done'); return x?.type === 'maze' ? x.n ?? 0 : 0; }; },
  },
  conga: {
    film: congaFilm, pic: () => ({ k: 'conga', what: 'dance' }),
    set: (s, _f, n) => { openConga(s, n); return (e) => { const x = e.find((q) => q.type === 'conga' && q.how === 'done'); return x?.type === 'conga' ? x.n ?? 0 : 0; }; },
  },
  junction: {
    film: junctionFilm, pic: () => ({ k: 'junction', what: 'tower' }),
    set: (s, foe, n) => { war(s, foe); openJunction(s, foe, n); return (e) => { const x = e.find((q) => q.type === 'junction' && q.how === 'done'); return x?.type === 'junction' ? x.n ?? 0 : 0; }; },
  },
  fair: {
    film: fairFilm, pic: () => ({ k: 'fair', what: 'gate' }),
    set: (s, _f, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openFair(s, n); return (e) => { const x = e.find((q) => q.type === 'fair' && q.how === 'done'); return x?.type === 'fair' ? x.n ?? 0 : 0; }; },
  },
  cave: {
    film: caveFilm, pic: () => ({ k: 'cave', what: 'end', n: 1 }),
    set: (s, _foe, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openCave(s, n); return (e) => { const x = e.find((q) => q.type === 'cave' && q.how === 'done'); return x?.type === 'cave' ? x.n ?? 0 : 0; }; },
  },
  cargo: {
    film: cargoFilm, pic: (s) => ({ k: 'cargo', what: 'camp', own: own(s) }),
    set: (s, foe, n) => { war(s, foe); openCargo(s, foe, n); return (e) => { const x = e.find((q) => q.type === 'cargo' && q.how === 'done'); return x?.type === 'cargo' ? x.n ?? 0 : 0; }; },
  },
  soda: {
    film: sodaFilm, pic: () => ({ k: 'soda', what: 'end', n: 1 }),
    set: (s, _foe, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openSoda(s, n); return (e) => { const x = e.find((q) => q.type === 'soda' && q.how === 'done'); return x?.type === 'soda' ? x.n ?? 0 : 0; }; },
  },
  gourd: {
    film: gourdFilm, pic: () => ({ k: 'gourd', what: 'end', n: 1 }),
    set: (s, _foe, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openGourd(s, n); return (e) => { const x = e.find((q) => q.type === 'gourd' && q.how === 'done'); return x?.type === 'gourd' ? x.n ?? 0 : 0; }; },
  },
  egg: {
    film: eggFilm, pic: () => ({ k: 'egg', what: 'end', n: 1 }),
    set: (s, _foe, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openEgg(s, n); return (e) => { const x = e.find((q) => q.type === 'egg' && q.how === 'done'); return x?.type === 'egg' ? x.n ?? 0 : 0; }; },
  },
  curl: {
    film: curlFilm, pic: (s) => ({ k: 'curl', what: 'end', n: 1, own: own(s), foe: other(s), face: { name: '', trait: 'attack', level: 1 } }),
    set: (s, foe, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openCurl(s, foe, n); return (e) => { const x = e.find((q) => q.type === 'curl' && q.how === 'done'); return x?.type === 'curl' ? x.n ?? 0 : 0; }; },
  },
  span: {
    film: spanFilm, pic: (s) => ({ k: 'span', what: 'end', n: 1, own: own(s) }),
    set: (s, foe, n) => { war(s, foe); openSpan(s, foe, n); return (e) => { const x = e.find((q) => q.type === 'span' && q.how === 'done'); return x?.type === 'span' ? x.n ?? 0 : 0; }; },
  },
  still: {
    film: stillFilm, pic: (s) => ({ k: 'still', what: 'song', own: own(s), foe: other(s) }),
    set: (s, foe, n) => { war(s, foe); openStill(s, foe, n); const need = stillNeeds(n), picks = s.still!.picks; return () => picks.filter((v, i) => v === need[i]).length; },
  },
  floe: {
    film: floeFilm, pic: (s) => ({ k: 'floe', what: 'end', n: 1, own: own(s), foe: other(s) }),
    set: (s, foe, n) => { openFloe(s, foe, n); return (e) => { const x = e.find((q) => q.type === 'floe' && q.how === 'done'); return x?.type === 'floe' ? x.n ?? 0 : 0; }; },
  },
  four: {
    film: fourFilm, pic: (s) => ({ k: 'four', what: 'line', moves: [3, 3, 2, 4, 4, 2, 3, 5, 1, 3], own: own(s), foe: other(s), face: { name: '', trait: 'attack', level: 1 } }),
    set: (s, foe, n) => { for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); openFour(s, foe, n); return (e) => { const x = e.find((q) => q.type === 'four' && q.how === 'done'); return x?.type === 'four' ? x.n ?? 0 : 0; }; },
  },
  quiz: {
    film: quizFilm, pic: (s) => ({ k: 'quiz', what: 'ask', kind: 'shape', picks: [own(s), other(s), own(s)].slice(0, 2), names: ['', ''], shape: quizShape(s, s.player) }),
    set: (s, _f, n) => { openQuiz(s, n); return (e) => { const x = e.find((q) => q.type === 'quiz' && q.how === 'done'); return x?.type === 'quiz' ? Math.max(0, (x.n ?? 0) - 1) : 0; }; },
  },
  raft: {
    film: raftFilm, pic: () => ({ k: 'raft', what: 'river', cast: 0, side: [0, 0, 0, 0] }),
    set: (s, _f, n) => { openRaft(s, n); return (e) => { const x = e.find((q) => q.type === 'raft' && q.how === 'done'); return x?.type === 'raft' ? x.n ?? 0 : 0; }; },
  },
  glyph: {
    film: glyphFilm, pic: () => ({ k: 'glyph', what: 'wall', r: glyphRound(5, 1) }),
    set: (s, _f, n) => { openGlyph(s, n); return (e) => { const x = e.find((q) => q.type === 'glyph' && q.how === 'done'); return x?.type === 'glyph' ? x.n ?? 0 : 0; }; },
  },
  veil: {
    film: veilFilm, pic: () => ({ k: 'veil', what: 'field', land: 2, car: 0, nets: veilNets(4, 1).nets }),
    set: (s, f, n) => { openVeil(s, f, n); return (e) => { const x = e.find((q) => q.type === 'veil' && q.how === 'done'); return x?.type === 'veil' ? x.n ?? 0 : 0; }; },
  },
  coin: {
    film: coinFilm, pic: () => ({ k: 'coin', what: 'vault', round: 1, l: [0, 2], r: [1, 4], tilt: -1 }),
    set: (s, _f, n) => { openCoin(s, n); return (e) => { const x = e.find((q) => q.type === 'coin' && q.how === 'done'); return x?.type === 'coin' ? x.n ?? 0 : 0; }; },
  },
  sweep: {
    film: sweepFilm, pic: () => { const m = sweepMap(3, 1); return { k: 'sweep', what: 'town', house: m.house, done: [m.start] }; },
    set: (s, _f, n) => { openSweep(s, n); return (e) => { const x = e.find((q) => q.type === 'sweep' && q.how === 'done'); return x?.type === 'sweep' ? x.n ?? 0 : 0; }; },
  },
  quest: {
    film: questFilm, pic: (s) => questPic(s, s.player, 1),
    set: (s, _f, n) => { openQuest(s, n); return (e) => { const x = e.find((q) => q.type === 'quest' && q.how === 'done'); return x?.type === 'quest' ? x.n ?? 0 : 0; }; },
  },
  lamp: {
    film: lampFilm, pic: (s) => { const x = lampSea(5, 1); return { k: 'lamp', what: 'sea', row: x.row, sea: lampTurn(x.sea, lampFix(x) ?? []), saved: 1, color: s.countries[s.player].color }; },
    set: (s, _f, n) => { openLamp(s, n); return (e) => { const x = e.find((q) => q.type === 'lamp' && q.how === 'done'); return x?.type === 'lamp' ? x.n ?? 0 : 0; }; },
  },
  sock: {
    film: sockFilm, pic: (s) => ({ k: 'sock', what: 'room', lay: sockLay(3), won: [], open: [2, 9], color: s.countries[s.player].color }),
    set: (s, _f, n) => { openSock(s, n); return (e) => { const x = e.find((q) => q.type === 'sock' && q.how === 'done'); return x?.type === 'sock' ? x.n ?? 0 : 0; }; },
  },
  dog: {
    film: dogFilm, pic: () => ({ k: 'dog', what: 'wood', at: 22, seen: [10, 29] }),
    set: (s, _f, n) => { openDog(s, n); return (e) => { const x = e.find((q) => q.type === 'dog' && q.how === 'done'); return x?.type === 'dog' ? x.n ?? 0 : 0; }; },
  },
  town: {
    film: townFilm, pic: () => ({ k: 'town', what: 'built', cells: [0, 1, 0, 8, 0, 2, 3, 4, 5], left: [], last: -1 }),
    set: (s, _f, n) => { openTown(s, Math.max(0, s.cities!.findIndex((c) => s.owner[c.cell] === s.player)), n); if (!townOpen(s)) delete s.town; return (e) => { const x = e.find((q) => q.type === 'town' && q.how === 'done'); return x?.type === 'town' ? x.n ?? 0 : 0; }; },
  },
  lion: {
    film: lionFilm, pic: () => ({ k: 'lion', what: 'look', x: { at: 31, trees: [2, 11, 15, 25, 38, 43, 48, 56], bars: [22, 33, 41] } }),
    set: (s, _f, n) => { openLion(s, n); return (e) => { const x = e.find((q) => q.type === 'lion' && q.how === 'done'); return x?.type === 'lion' ? x.n ?? 0 : 0; }; },
  },
  lander: {
    film: landFilm, pic: (s) => ({ k: 'lander', what: 'fly', color: own(s).color, from: [3, 1], at: 0, x: { rock: [1, 0, 0, 2, 1, 3, 1, 0, 1], pad: 7, x: 4, y: 1, vx: 1, vy: 0, way: [[0, 0], [1, 0], [3, 1]] } }),
    set: (s, _f, n) => { openLander(s, n); return (e) => { const x = e.find((q) => q.type === 'lander' && q.how === 'done'); return x?.type === 'lander' ? x.n ?? 0 : 0; }; },
  },
  rat: {
    film: ratFilm, pic: () => ({ k: 'rat', what: 'look', from: 9, flags: [4], x: { mines: [4, 11, 13, 16, 19], open: [0, 1, 2, 3, 6, 7, 8, 9], hit: [] } }),
    set: (s, _f, n) => { openRat(s, n); return (e) => { const x = e.find((q) => q.type === 'rat' && q.how === 'done'); return x?.type === 'rat' ? x.n ?? 0 : 0; }; },
  },
  fake: {
    film: fakeFilm, pic: () => ({ k: 'fake', what: 'look', x: { pic: 0, cells: [1, 4, 6, 9, 11], found: [4, 9], tried: [], miss: 0 } }),
    set: (s, _f, n) => { openFake(s, n); const x = s.fake!; return () => (x.found.length >= 5 ? 3 : x.found.length >= 3 ? 2 : x.found.length ? 1 : 0); },
  },
  outage: {
    film: outageFilm, pic: () => ({ k: 'outage', grid: [6, 10, 12, 6, 13, 6, 9, 9, 3, 9, 5, 3], what: 'plan' }),
    set: (s, _f, n) => { openOutage(s, n); const x = s.outage!; return () => { const l = gridLit(x.grid); return l === 3 ? (x.n <= x.par + 4 ? 3 : 2) : l ? 1 : 0; }; },
  },
  feast: {
    film: feastFilm, pic: (s) => { const g = s.stats[s.player].neighbors.concat(s.countries.map((_, i) => i)).filter((c, i, l) => c !== s.player && s.countries[c]?.alive && l.indexOf(c) === i).slice(0, 5); return { k: 'feast', own: own(s), land: Object.fromEntries(g.map((c) => [c, { tag: s.countries[c].tag, color: s.countries[c].color }])), wishes: [{ k: 'feud', a: g[0], b: g[2] }, { k: 'pal', a: g[1], b: g[2] }], seats: g, next: -1, what: 'dine', wish: 1 }; },
    set: (s) => {
      for (const e of [...enemiesOf(s, s.player)]) makePeace(s, s.player, e); let g = feastGuests(s); if (g.length < 5) g = [...g, ...s.countries.map((_, i) => i).filter((c) => c !== s.player && s.countries[c].alive && !g.includes(c))].slice(0, 5);
      openFeast(s, g); return (e) => { const x = e.find((q) => q.type === 'feast' && q.how === 'done'); return x && x.type === 'feast' ? Math.max(0, (x.n ?? 0) - 1) : 0; };
    },
  },
  cipher: {
    film: cipherFilm, pic: () => ({ k: 'cipher', code: [2, 4, 1], tries: [[0, 1, 2], [2, 1, 4]], cur: [2], what: 'aim' }),
    set: (s, foe) => { war(s, foe); openCipher(s, foe); const x = s.cipher!; return () => (x.tries.at(-1)?.join() === x.code.join() ? [3, 3, 2, 1][x.tries.length - 1] : 0); },
  },
  hunt: {
    film: huntFilm, pic: (s) => ({ k: 'hunt', lane: 1, from: 2, storm: 2, radio: 1, boat: 0, shots: [1, 8, 9], what: 'end', flagOf: other(s) }),
    set: (s, foe, n) => {
      war(s, foe); const p = s.player; if (!s.armies.some((a) => a.owner === p && a.kind === 'fleet')) s.armies.push({ ...s.armies.find((a) => a.owner === p) ?? s.armies[0], id: 1e6 + n, owner: p, kind: 'fleet' });
      const lane = n % 3, storm = (lane + 1 + ((n >> 3) % 2)) % 3, wrong = 3 - lane - storm, x = (s.convoy = { side: 'foe' as const, foe, gold: 12 * Math.max(0.05, s.stats[p].income), until: s.day + 20, lane, storm, radio: (n >> 5) % 3 ? lane : wrong, boat: (n >> 7) % 2 ? lane : wrong } as NonNullable<GameState['convoy']>), from = huntFrom(s);
      return () => (x.shots ?? []).filter((v) => Math.floor(v / 6) === lane && v % 6 >= from && v % 6 < from + 3).length;
    },
  },
  bridge: {
    film: bridgeFilm, pic: () => ({ k: 'bridge', path: [1, 0, 1, 2], steps: [1, 0], what: 'ask' }),
    set: (s, foe, n) => { const x = (s.polar = { phase: 'way', foe, at: 30, foeAt: 20, food: 90, team: 90, pace: 'steady', next: s.day + 10 + n, seen: ['gap'], card: 'gap' } as NonNullable<GameState['polar']>), path = bridgePath(s); return () => { const l = x.bridge ?? [], miss = l.filter((v, i) => v !== path[i]).length; return miss > 1 || l.length < path.length ? 0 : 3 - miss; }; },
  },
  safe: {
    film: agentFilm, pic: () => ({ k: 'safe', at: 7, from: 7, lo: 4, hi: 11, say: 'up' }),
    set: (s, foe) => { const a = (s.agent = { name: s.agent?.name ?? 'Falk', xp: 1, n: 0, ask: s.day }) as NonNullable<GameState['agent']>; s.countries[s.player].spy = { target: foe, op: 'steal', done: s.day + 25 }; return () => { const l = a.safe ?? []; return l.length && l.at(-1) === a.code ? Math.min(3, SAFE_TRIES + 1 - l.length) : 0; }; },
  },
  proving: {
    film: forgeFilm, pic: () => ({ k: 'proving', unit: 'tank', what: 'run', lap: 2 }),
    set: (s, _f, n) => { const f = (s.forge = { kind: (['inf', 'art', 'tank', 'fleet'] as const)[n % 4], pts: [2, 1, 1, 1], name: n % 4, until: s.day + 60 + (n % 97), test: {} }) as NonNullable<GameState['forge']>; return () => (f.broke ? 0 : Math.min(3, f.laps ?? 0)); },
  },
  lanes: {
    film: laneFilm, pic: (s) => ({ k: 'lanes', own: own(s), free: 1, step: 1 }),
    set: (s, land, n) => {
      const home = s.countries[s.player].capital, port = s.cities!.filter((c, i) => { const w = s.owner[c.cell]; return w !== s.player && !!s.countries[w]?.alive && harborCell(s, i) >= 0; }).sort((a, b) => cellDistance(a.cell, home, s.W) - cellDistance(b.cell, home, s.W))[0], foe = port ? s.owner[port.cell] : land; // die nächste fremde Hafenstadt
      war(s, foe); const x = (s.beach = { foe, spots: [{ cell: port?.cell ?? s.countries[foe].capital, days: 3 }], at: 0, feint: -1, ids: [], until: s.day + 20 + (n % 61) }) as NonNullable<GameState['beach']>; return () => (x.steer ?? []).reduce((a, b) => a + b, 0);
    },
  },
  count: {
    film: countFilm, pic: (s) => ({ k: 'countdown', color: s.countries[s.player].color, what: 'ready' }),
    set: (s, _f, n) => { const x = (s.space = { at: n % 4, phase: 'pad', until: 0, foe: -1, foeAt: 0, foeNext: 0, won: [], fails: 0, gain: 0, tests: 0 }) as NonNullable<GameState['space']>; return () => Math.floor((x.count ?? []).reduce((a, b) => a + b, 0) / 2); },
  },
  plot: {
    film: plotFilm, pic: (s) => ({ k: 'plot', own: own(s), foes: [other(s), own(s)].slice(0, 1) }),
    set: (s, foe, n) => {
      const p = s.player, l = s.countries.map((_, i) => i).filter((c) => c !== p && c !== foe && s.countries[c].alive).sort((a, b) => s.stats[b].armyStrength - s.stats[a].armyStrength || a - b).slice(0, 2);
      s.countries[p].threat = 95; s.plot = { members: [foe, ...l], day: s.day + 60, seed: n % 997 }; return (e) => (e.some((x) => x.type === 'plot' && x.what === 'left') ? 3 : 0);
    },
  },
  mole: { film: moleFilm, pic: () => ({ k: 'lineup', roles: ['car', 'cook', 'garden', 'coat'], looks: [1, 6, 3, 4], left: [0, 1, 2, 3] }), set: (s, foe) => { openMole(s, foe); return (e) => (e.some((x) => x.type === 'mole' && x.how === 'caught') ? 3 : 0); } },
  raid: {
    film: captiveFilm, pic: () => ({ k: 'sneak', id: 'dog' }),
    set: (s, foe) => { war(s, foe); s.captives = { own: { gen: { name: 'Greta Lindner', trait: 'attack', xp: 3 }, land: foe, ask: s.day + 40 } }; return (e) => (e.some((x) => x.type === 'captive' && x.how === 'raid') ? 3 : e.some((x) => x.type === 'captive' && x.how === 'pay') ? 1 : 0); },
  },
};

const KEY = 'meridian.stars';
let best: Partial<Record<DrillId, number>> = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } })();
export const stars = (id: DrillId): number => best[id] ?? -1;
function note(id: DrillId, n: number): boolean {
  if (n <= stars(id)) return false;
  best = { ...best, [id]: n };
  try { localStorage.setItem(KEY, JSON.stringify(best)); } catch { /* egal */ }
  return true;
}
const row = (n: number): string => '★'.repeat(Math.max(0, n)) + '☆'.repeat(3 - Math.max(0, n));

/** Eine Runde in einer Kopie der Partie; `mark` sagt, wo man ist */
function round(o: Studio, id: DrillId, n: number, mark: string): { next: () => Beat | null; last: () => Beat | null; score: () => number } {
  const events: GameEvent[] = [], c = structuredClone(o.s()), p = c.player; let last: Beat | null = null; c.cupOff = true; c.day = Math.max(1, c.day) + (n % 300); c.countries[p].treasury = Math.max(1e4, c.countries[p].treasury);
  for (const k of ['kick', 'photo', 'crest', 'museum', 'town', 'salvo', 'shred', 'coon', 'train', 'boat', 'cogs', 'dog', 'sock', 'lamp', 'quest', 'sweep', 'coin', 'veil', 'glyph', 'raft', 'flee', 'radio', 'quiz', 'four', 'floe', 'still', 'span', 'curl', 'egg', 'gourd', 'soda', 'cargo', 'cave', 'fair', 'junction', 'pancake', 'heist', 'penpal', 'praline', 'snowball', 'dud', 'seek', 'morse', 'bike', 'sheep', 'circus', 'loaf', 'barter', 'dark', 'prank', 'incog', 'movie', 'dive', 'magic', 'cake', 'zodiac', 'shadow', 'tower', 'parcel', 'tug', 'angling', 'passes', 'atlas', 'marbles', 'suitcase', 'fireworks', 'soapbox', 'geese', 'canteen', 'rope', 'golf', 'roof', 'conga', 'maze', 'pong', 'mosaic', 'gridlock', 'paddock', 'orchard', 'anagram', 'gavel', 'judge', 'balloon', 'crane', 'lion', 'lander', 'rat', 'fake', 'band', 'blaze', 'outage', 'feast', 'cipher', 'convoy', 'mole', 'plot', 'captives', 'forge', 'beach', 'space', 'polar', 'exile', 'vote'] as const) delete c[k];
  const grade: Grade = DRILLS[id].set(c, rival(c), n); c.events.length = 0;
  const run = (cmd: Command): void => { applyCommand(c, p, cmd); for (const e of c.events.splice(0)) { events.push(e); noteOutcome(e); } };
  const film = DRILLS[id].film({ ...o, press: undefined, win: undefined, past: undefined, heard: undefined, s: () => c, run }, false);
  return { next: () => { const b = film.next(); if (!b) return null; last = b; return { ...b, chap: b.chap ? `${mark} · ${b.chap}` : mark }; }, last: () => last, score: () => (events.some((e) => 'how' in e && e.how === 'paid') ? 0 : Math.max(0, Math.min(3, grade(events)))) }; // wer sich freikauft, hat nicht gespielt
}
/** Ein Abenteuer zum Üben; am Ende gibt es Sterne und die Frage nach einer weiteren Runde. */
export function practiceFilm(o: Studio, id: DrillId, seed = () => Math.floor(Math.random() * 1e6), noted: () => void = () => {}): Film {
  let r = round(o, id, seed(), t('prc_tag')), over = false, again = false, match: Film | null = null;
  return {
    playable: true,
    next: () => {
      if (match) return match.next();
      if (over) { if (!again) return null; over = again = false; r = round(o, id, seed(), t('prc_tag')); }
      const b = r.next(); if (b) return b;
      over = true; const last = r.last(); if (!last) return null;
      const n = r.score(), top = note(id, n), foe = n > 1 ? RIVALS[rivalsDone()] : undefined; noted(); // wer gut spielt, bekommt eine Herausforderung aus der Palastliga
      return { shot: last.shot, chap: t('prc_tag'), title: row(n), text: t('prc_n' + n) + (top && n ? ' ' + t('prc_top') : ''), sound: n === 3 ? 'triumph' : n ? 'cheer' : 'notify', picks: [{ icon: 'RefreshCw', label: t('prc_again'), go: () => { again = true; } }, { icon: 'Check', cls: 'quiet', label: t('prc_done'), go: () => {} }, ...(foe ? [{ icon: 'Trophy', label: t('plg_dare', { c: t('plg_n_' + foe.id) }), sub: t('plg_hint'), go: () => { match = matchFilm(o, RIVALS.indexOf(foe), undefined, noted); } }] : [])] };
    },
  };
}

// ---------- Fünf Abenteuer hintereinander ----------
export const TOUR_LEN = 5;
const TOUR_KEY = 'meridian.tour';
/** day: Tag der letzten Tagesrunde und ihr bestes Ergebnis, top: beste Runde überhaupt, runs: beendete Runden, row: Tagesrunden an aufeinanderfolgenden Tagen */
interface TourBook { day?: string; row?: number; score?: number; top?: number; runs?: number }
let tour: TourBook = (() => { try { return JSON.parse(localStorage.getItem(TOUR_KEY) || '{}'); } catch { return {}; } })();
export const tourBook = (): Readonly<TourBook> => tour;
/** Fünf verschiedene Abenteuer aus einem Zufallswert */
export function tourIds(seed: number): DrillId[] { const l: DrillId[] = [...DRILL_IDS], out: DrillId[] = []; let h = (seed ^ 0x2f6e2b1) >>> 0; while (out.length < TOUR_LEN) { h = (Math.imul(h ^ (h >>> 15), 0x9e3779b1) + 0x6d2b79f5) >>> 0; out.push(...l.splice((h >>> 8) % l.length, 1)); } return out; }
/** Tagesrunde: für alle am selben Datum dieselben fünf Abenteuer */
export const tourToday = (now = new Date()): string => dayId(now);
/** Schließt der Tag b direkt an den Tag a an? Beide enden auf JJJJ-MM-TT. */
const follows = (a: string | undefined, b: string): boolean => { const [y, m, d] = b.slice(-10).split('-').map(Number); return !!a && a.slice(-10) === dayId(new Date(y, m - 1, d), 1).slice(-10); };
/** Serie der Tagesrunden; sie gilt, solange die letzte von heute oder gestern ist */
export const tourStreak = (day = tourToday()): number => (tour.day && (tour.day.slice(-10) === day.slice(-10) || follows(tour.day, day)) ? tour.row ?? 1 : 0);
/** day: Tagesrunde dieses Datums, sonst eine zufällige Runde */
export function tourFilm(o: Studio, seed: number, day?: string, noted: () => void = () => {}): Film {
  const ids = tourIds(seed), names = ids.map((id) => t('prc_' + id)), got: number[] = [], sum = () => got.reduce((a, b) => a + b, 0), chap = t(day ? 'tour_day' : 'tour_free'), board = (now = -1): Shot => ({ k: 'tour', names, got: [...got], now });
  const film = (function* (): Generator<Beat, void, undefined> {
    let stop = false;
    for (let i = 0; i < TOUR_LEN; i++) {
      const mark = t('tour_mark', { n: i + 1, m: TOUR_LEN });
      yield { shot: board(i), chap, text: `${i ? t('tour_n' + got[i - 1], { n: sum() }) : t('tour_in')} ${t(i === TOUR_LEN - 1 ? 'tour_last' : 'tour_next', { what: names[i] })}`, sound: i ? (got[i - 1] === 3 ? 'triumph' : got[i - 1] ? 'cheer' : 'notify') : 'curtain', picks: [{ icon: 'Play', label: t('tour_go'), sub: t(`prc_${ids[i]}_s`), go: () => {} }, { icon: 'X', cls: 'quiet', label: t('tour_stop'), go: () => { stop = true; } }] };
      if (stop) return;
      const r = round(o, ids[i], (seed + i * 7919) % 1e6, mark); for (let b = r.next(); b; b = r.next()) yield b;
      got.push(r.score()); note(ids[i], got[i]); noted();
    }
    const n = sum(), top = n > (tour.top ?? 4), again = day && tour.day === day ? tour.score ?? 0 : 0, row = day ? (tour.day === day ? tour.row ?? 1 : tourStreak(day) + 1) : 0;
    tour = { ...tour, runs: (tour.runs ?? 0) + 1, top: Math.max(n, tour.top ?? 0), ...(day ? { day, score: Math.max(n, again), row } : {}) }; try { localStorage.setItem(TOUR_KEY, JSON.stringify(tour)); } catch { /* egal */ } noted();
    yield { shot: board(TOUR_LEN), chap, title: t('tour_sum', { n, m: TOUR_LEN * 3 }), text: t(n >= 13 ? 'tour_r3' : n >= 9 ? 'tour_r2' : n >= 5 ? 'tour_r1' : 'tour_r0') + (top ? ' ' + t('tour_top') : '') + (row > 1 ? ' ' + t('tour_row', { n: row }) : ''), sound: n >= 9 ? 'triumph' : 'cheer' };
  })();
  return { playable: true, next: () => film.next().value ?? null };
}
// ---------- Palastliga: drei Abenteuer gegen eine Figur ----------
/** Zwei Abenteuer zur Wahl: eines aus dem Lieblingsfach der Figur und eines aus einem anderen Regal */
export function matchPicks(r: Rival, seed: number, had: readonly DrillId[]): [DrillId, DrillId] {
  const free = (l: readonly DrillId[]) => l.filter((id) => !had.includes(id)), home = free(SHELVES[r.best]), away = free(DRILL_IDS.filter((id) => !SHELVES[r.best].includes(id)));
  return [away[(seed >>> 3) % away.length], home[(seed >>> 7) % home.length]];
}
export function matchFilm(o: Studio, i: number, seed: () => number = () => Math.floor(Math.random() * 1e9), noted: () => void = () => {}): Film {
  const r = RIVALS[i] ?? SECRET, name = t('plg_n_' + r.id), chap = t('plg_vs', { c: name }), who = { name, face: castHtml(r.id, 'big') }, say = (k: string) => t(`plg_${r.id}_${k}`);
  const film = (function* (): Generator<Beat, void, undefined> {
    for (let again = true, first = true; again; first = false) {
      again = false; const mine: number[] = [], theirs: number[] = [], plus: boolean[] = [], had: DrillId[] = [], own = face(o.s(), o.s().player), total = (l: number[]) => l.reduce((a, b) => a + b, 0), talk = { up: 0, dn: 0 };
      const board = (end?: 'won' | 'lost'): Shot => ({ k: 'match', id: r.id, name, you: t('plg_you'), face: own, mine: [...mine], theirs: [...theirs], plus: [...plus], end, gold: end === 'won' && total(mine) >= GOLD });
      if (first) yield { shot: board(), chap, grip: true, who: { ...who, sub: t('plg_w_' + r.id) }, text: say(rivalWins(r.id) ? 'hi2' : 'hi'), sound: 'curtain' };
      for (let n = 0; n < DUEL_LEN; n++) {
        const h = seed(), two = matchPicks(r, h, had); let at = -1;
        yield { shot: board(), grip: true, chap: `${chap} · ${t('plg_round', { n: n + 1, m: DUEL_LEN })}`, text: t('plg_pick' + n), sound: 'select', picks: [...two.map((id, k): NonNullable<Beat['picks']>[number] => ({ icon: k ? 'Star' : 'Play', label: t('prc_' + id), sub: k ? t('plg_home', { c: name }) : t(`prc_${id}_s`), go: () => { at = k; } })), { icon: 'X', cls: 'quiet', label: t('plg_stop'), go: () => {} }] };
        if (at < 0) return;
        const id = two[at], q = round(o, id, h % 1e6, t('plg_round', { n: n + 1, m: DUEL_LEN })); had.push(id); for (let b = q.next(); b; b = q.next()) yield b;
        const a = q.score(), b = rivalStars(r, at === 1, h); note(id, a); noted(); mine.push(a + at); theirs.push(b); plus.push(at === 1);
        const d = a + at - b, side = d < 0 ? 'up' : 'dn', res = t('plg_res', { a: a + at, b, c: name }); if (n < DUEL_LEN - 1) yield { shot: board(), chap, grip: true, who, text: `${res} ${d ? say(side + ((talk[side]++ % 2) + 1)) : t('plg_even')}`, sound: d < 0 ? 'notify' : 'cheer' };
      }
      const won = total(mine) >= total(theirs), tie = total(mine) === total(theirs), fresh = won && noteRival(r.id), next = r === SECRET ? undefined : RIVALS[rivalsDone()], all = fresh && !next && r !== SECRET, gold = won && total(mine) >= GOLD && noteGold(r.id); noted();
      yield { shot: board(won ? 'won' : 'lost'), chap, grip: true, title: t(won ? 'plg_e_won' : 'plg_e_lost'), who, text: [gold ? t('plg_gold', { n: total(mine) }) : tie ? t('plg_tie') : '', say(won ? 'won' : 'lost'), won ? (gold && r !== SECRET && goldCups() === SECRET_CUPS ? t('plg_secret') : fresh && next ? t('plg_next', { c: t('plg_n_' + next.id) }) : '') : t('plg_retry')].filter(Boolean).join(' '), sound: won ? 'triumph' : 'notify', picks: all ? [{ icon: 'Trophy', label: t('plg_party'), go: () => {} }] : [{ icon: 'RefreshCw', label: t('plg_again'), go: () => { again = true; } }, { icon: 'Check', cls: 'quiet', label: t('plg_done'), go: () => {} }] };
      if (all) yield { shot: { k: 'champs', you: t('plg_you'), face: own }, chap: t('plg_t'), grip: true, text: t('plg_party_t') + ' ' + t('plg_champ') + ' ' + t('plg_party_s'), sound: 'triumph', score: 'end' };
    }
  })();
  return { playable: true, next: () => film.next().value ?? null };
}
/** Acht Figuren in einer Reihe: geschlagen, als Nächstes dran oder noch gesperrt */
function leagueHtml(c: WinCtx): string {
  const { esc } = c, n = rivalsDone(), cups = goldCups(), open = cups >= SECRET_CUPS;
  return `<h3>${esc(t('plg_t'))} · ${n} / ${RIVALS.length}</h3><p class="hint">${esc(t(n < RIVALS.length ? 'plg_about' : 'plg_all') + (n ? ' ' + t(cups < RIVALS.length ? 'plg_cups' : 'plg_cups_all', { n: cups, m: RIVALS.length, k: GOLD }) : ''))}</p><div class="rivals">${(n ? [...RIVALS, SECRET] : RIVALS).map((r, i) => { if (r === SECRET && !open) return `<button disabled>${castHtml('unknown')}<b>???</b><small>${esc(t('plg_need', { n: SECRET_CUPS }))}</small></button>`; const name = t('plg_n_' + r.id), w = rivalWins(r.id), sub = i > n && r !== SECRET ? t('plg_lock') : w ? t('plg_won', { n: w }) : t('plg_new'); return `<button data-a="rival" data-v="${i}" class="${i < n || (r === SECRET && w) ? 'done' : i === n || r === SECRET ? 'on' : ''}" ${i > n && r !== SECRET ? 'disabled' : ''} aria-label="${esc(`${t('plg_dare', { c: name })}, ${sub}${rivalGold(r.id) ? ', ' + t('plg_cup') : ''}`)}">${castHtml(r.id)}${rivalGold(r.id) ? `<i class="cup">${c.icon('Trophy')}</i>` : ''}<b>${esc(name)}</b><small>${esc(sub)}</small></button>`; }).join('')}</div>`;
}
/** Knöpfe für Tagesrunde und Zufallsrunde */
function tourHtml(c: WinCtx): string {
  const { esc } = c, day = tourToday(), did = tour.day === day, ids = tourIds(daySeed(day)), row = tourStreak(day);
  return `<div class="tourbar"><button data-a="tour" data-v="1">${c.icon('Trophy')}<span><b>${esc(t('tour_day'))}</b><small>${esc(did ? t('tour_did', { n: tour.score ?? 0, m: TOUR_LEN * 3 }) : ids.map((id) => t('prc_' + id)).join(', '))}</small>${row > 1 ? `<small class="daysrow">${c.icon('Flame')}${esc(t('dayStreak', { n: row }))}</small>` : ''}</span></button><button data-a="tour" data-v="0">${c.icon('Play')}<span><b>${esc(t('tour_free'))}</b><small>${esc(tour.top !== undefined ? t('tour_best', { n: tour.top, m: TOUR_LEN * 3 }) : t('tour_free_s'))}</small></span></button><button data-a="bookGo">${c.icon('Search')}<span><b>${esc(t('prc_pick'))}</b><small>${esc(t('prc_pick_s', { n: DRILL_IDS.length }))}</small></span></button></div>`;
}
let painter: FilmSet | null = null, eye: IntersectionObserver | null = null;
/** Bilder, die noch gemalt werden müssen; gemalt wird erst, was gleich zu sehen ist. */
const todo = new Map<string, () => void>();
function watch(): void {
  if (typeof IntersectionObserver === 'undefined') return;
  eye?.disconnect();
  eye = new IntersectionObserver((list) => { for (const x of list) if (x.isIntersecting) { eye!.unobserve(x.target); todo.get((x.target as HTMLElement).dataset.thumb ?? '')?.(); } }, { rootMargin: '300px' });
  for (const e of document.querySelectorAll('img[data-thumb]')) eye.observe(e);
}
let due = false;
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
/** Vorschaubild; was noch fehlt, wird nebenbei gemalt und dann eingesetzt, damit das Fenster sofort aufgeht */
const thumb = (s: GameState, id: DrillId): string => photo(`prc-${id}-${own(s).tag}-${rival(s)}`, () => DRILLS[id].pic(s), id === 'kick' ? 0.92 : 1);
function photo(key: string, make: () => Shot, b = 1): string {
  const w = 264, h = 150, k = 2, url = ready(key); if (url) return `src="${url}"`;
  const pic = make();
  if (!due) { due = true; setTimeout(() => { due = false; watch(); }); }
  todo.set(key, () => later(key, w, h, k, (c) => { (painter ??= new FilmSet()).paint(c, pic, { w, h, k, talk: false, t: 2.4, b, still: false }); painter.clear(); }, (u) => { for (const e of document.querySelectorAll<HTMLImageElement>(`img[data-thumb="${key}"]`)) { e.src = u; e.removeAttribute('data-thumb'); } todo.delete(key); }));
  return `src="${BLANK}" data-thumb="${key}"`;
}
/** Szene eines Abenteuers für die Karte, die dazu einlädt */
export function drillShot(s: GameState, id: string, foe = -1): Shot { seat = foe; try { return DRILLS[id as DrillId].pic(s); } finally { seat = -1; } }
/** Jahreszeiten-Album: eingeklebte Bilder mit Datum, sonst ein leerer Platz */
function albumHtml(c: WinCtx): string {
  const { s, esc } = c, have = albumHave(s), n = have.length;
  return `<h3>${esc(t('ja_t'))} · ${n} / ${ALBUM_IDS.length}</h3><div class="album">${ALBUM_IDS.map((id) => `<figure class="${have.includes(id) ? 'on' : ''}">${have.includes(id) ? `<img alt="" ${thumb(s, id)}>` : '<i aria-hidden="true">?</i>'}<figcaption><b>${esc(t('ja_' + id))}</b><small>${esc(have.includes(id) ? c.fdate(s.album!.got[id]!) : t('ja_when_' + id))}</small></figcaption></figure>`).join('')}</div><p class="hint">${esc(t('ja_hint', { a: ALBUM_STAB }))}</p>`;
}
/** Fotoalbum für die Seite „Erfolge“ */
export const albumPage = (c: WinCtx): string => snapsHtml(c.esc, (key, pic) => photo(key, () => pic)) + peekHtml(c.esc);
/** Abenteuerbuch mit Suchfeld */
function shelfHtml(c: WinCtx, hint = true): string {
  const { esc } = c, sum = DRILL_IDS.reduce((n, id) => n + Math.max(0, stars(id)), 0);
  if (typeof document !== 'undefined' && !document.querySelector('[data-drill]')) bookQ = ''; // frisch geöffnet: Das Suchfeld ist leer
  return `<h3>${esc(t('prc_t'))} · ${sum} / ${DRILL_IDS.length * 3} ★</h3>${hint ? `<p class="hint">${esc(t('prc_in'))}</p>` : ''}<label class="find">${c.icon('Search')}<input type="search" data-drill enterkeyhint="search" autocomplete="off" placeholder="${esc(t('prc_find'))}" aria-label="${esc(t('prc_find'))}"></label><div class="drillbook">${bookHtml(c)}</div>`;
}
/** Abenteuer vom Startbildschirm aus, ganz ohne laufende Partie. Sterne, Tagesrunde und Palastliga zählen überall gleich. */
export const arcadeHtml = (c: WinCtx): string => `<div class="saves arcade" role="dialog" aria-label="${c.esc(t('arc_t'))}"><h2>${c.icon('Footprints')}${c.esc(t('arc_t'))}<span class="grow"></span><button data-a="arcadeOff" aria-label="${c.esc(t('close'))}">${c.icon('X')}</button></h2><div class="arc"><p class="hint">${c.esc(t('arc_in'))}</p>${tourHtml(c)}${leagueHtml(c)}${shelfHtml(c, false)}</div></div>`;
export function practiceHtml(c: WinCtx): string {
  const { s, esc } = c; if (!s.cities || s.player < 0 || s.exile || !s.countries[s.player]?.alive) return '';
  return `<h3>${esc(t('tour_h'))}</h3>${tourHtml(c)}${leagueHtml(c)}${luckHtml(c)}${cupHtml(c)}${vitrineHtml(c)}${albumHtml(c)}${shelfHtml(c)}`;
}
