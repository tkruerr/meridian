// Spieltempo für den Spieler: Entscheidungen sollen weder im Pulk kommen noch monatelang ausbleiben. Jede Frage an den
// Spieler wird vermerkt; alles, was warten kann, hält danach Abstand, und nach langer Stille kommt die nächste früher.

import { CAPTURE_DAYS } from './capture';
import { homeShare } from './need';
import type { GameEvent, GameState } from './types';

/** Tage Ruhe nach einer Frage und ab wann es zu still ist, je nach Wunsch des Spielers: selten, normal, oft. */
export const ASK_GAPS = [40, 20, 12] as const, ASK_IDLES = [110, 60, 50] as const, IDLE_PULL = 60;
export const rate = (s: GameState): 0 | 1 | 2 => s.settings.asks ?? 1;

/** Tage Spiel um einen festen Abstand, je Partie anders und ohne Zufallsstrom: Sonst kommt alles nach dem Kalender. */
export function jitter(s: GameState, key: number, span: number): number {
  let h = Math.imul(s.day + key * 7919, 0x9e3779b1) ^ Math.imul((s.relSeed ?? 0) + key, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  return ((h ^ (h >>> 13)) >>> 0) % (span + 1);
}
export function asks(e: GameEvent, p: number, s?: GameState): boolean {
  switch (e.type) {
    case 'dilemma': case 'motion': return true;
    case 'saga': return e.how === 'scene';
    case 'finale': return e.how === 'open' || e.how === 'twist';
    case 'demand': return e.how === 'new';
    case 'mole': case 'cipher': case 'kick': case 'feast': case 'outage': case 'blaze': case 'band': case 'fake': case 'rat': case 'lander': case 'tvduel': case 'lion': case 'crane': case 'train': case 'boat': case 'cogs': case 'dog': case 'sock': case 'lamp': case 'quest': case 'sweep': case 'coin': case 'veil': case 'glyph': case 'raft': case 'quiz': case 'four': case 'floe': case 'still': case 'span': case 'curl': case 'egg': case 'gourd': case 'soda': case 'cargo': case 'cave': case 'fair': case 'junction': case 'conga': case 'maze': case 'pong': case 'mosaic': case 'gridlock': case 'paddock': case 'orchard': case 'anagram': case 'roof': case 'golf': case 'rope': case 'radio': case 'canteen': case 'geese': case 'soapbox': case 'fireworks': case 'suitcase': case 'marbles': case 'atlas': case 'passes': case 'angling': case 'tug': case 'parcel': case 'tower': case 'shadow': case 'zodiac': case 'cake': case 'magic': case 'dive': case 'movie': case 'incog': case 'prank': case 'dark': case 'barter': case 'loaf': case 'circus': case 'sheep': case 'bike': case 'morse': case 'seek': case 'dud': case 'snowball': case 'praline': case 'pancake': case 'heist': case 'penpal': case 'balloon': case 'photo': case 'crest': case 'museum': case 'town': case 'salvo': case 'shred': case 'coon': return e.how === 'start';
    case 'speech': case 'showdown': case 'need': case 'plot': case 'clash': return ('how' in e ? e.how : e.what) === 'start';
    case 'chance': return e.how === 'open';
    case 'proxy': return e.how === 'foe' || e.how === 'us';
    case 'stray': return e.how === 'start' || e.how === 'again';
    case 'hearts': return e.how === 'protest' || e.how === 'vote';
    case 'feud': return e.how === 'start';
    case 'cabal': return e.how === 'start';
    case 'fall': return e.how === 'start';
    case 'jab': return e.how === 'start';
    // Die Tippfrage ist ein Klick und wartet drei Wochen: Sie nimmt den großen Entscheidungen keinen Platz weg. Ebenso Grummel (grum.ts), der über zwei Wochen Zeit lässt
    case 'oracle': return e.how === 'end';
    case 'gears': return e.how === 'ask' || e.how === 'theirs';
    case 'idea': return e.how === 'gift' || e.how === 'mix';
    case 'dragon': return e.how === 'egg' || e.how === 'grown' || e.how === 'duel';
    case 'alien': return e.how !== 'home' && e.how !== 'sold';
    case 'broker': return e.how === 'open';
    case 'nextdoor': return e.how === 'start';
    case 'amass': return e.how === 'ready';
    case 'regain': return e.how === 'start' || e.how === 'chance';
    case 'spoils': return e.how === 'cut';
    case 'giveback': return e.how === 'start';
    case 'tide': return e.how === 'start';
    case 'nap': return e.how === 'start';
    case 'phoenix': return e.how === 'start';
    case 'hands': return e.how === 'open';
    case 'last': return e.how === 'start';
    case 'kessel': return e.how === 'in' || e.how === 'foe';
    case 'clock': return e.how === 'meet';
    case 'baron': return e.how === 'plan';
    case 'judge': return e.how === 'case';
    case 'gazette': return e.how === 'open';
    case 'thief': return e.how === 'offer';
    case 'voyage': return e.how === 'offer';
    case 'fini': return e.how === 'meet' || e.how === 'lesson' || e.how === 'quest' || (e.how === 'job' && !e.job);
    case 'worldgames': return e.how === 'bid' || e.how === 'train' || e.how === 'start';
    case 'ladder': return e.how === 'top' || e.how === 'ask' || e.how === 'debt';
    case 'liege': return e.how === 'start';
    case 'warbond': return e.how === 'start';
    case 'yoke': return e.how === 'ask' || e.how === 'doubt' || e.how === 'found';
    case 'giant': return e.how === 'start' || e.how === 'round' || e.how === 'last';
    case 'golden': return e.how === 'ask';
    case 'coup': return e.how === 'start' || e.how === 'night';
    case 'upset': return e.how === 'out' || e.how === 'won';
    case 'massing': return e.on && e.to === p; // Karte zum Aufmarsch (loom.ts)
    case 'squeeze': return e.how === 'hit' || e.how === 'leak';
    case 'bubble': return e.how === 'start' || e.how === 'sign';
    case 'captive': return e.how === 'lost' || e.how === 'caught';
    case 'lore': return e.how === 'lost';
    case 'forge': return e.how === 'test';
    case 'convoy': return e.how === 'start' || e.how === 'spotted';
    case 'wedge': return e.how === 'start';
    case 'pinch': return e.how === 'start';
    case 'peril': case 'ferry': case 'call': case 'dry': case 'gavel': return e.how === 'start';
    case 'ring': return e.how === 'out';
    case 'polar': return e.how === 'offer' || e.how === 'card' || e.how === 'pole' || e.how === 'second';
    case 'frost': return e.how === 'ask';
    case 'road': return e.how === 'ask';
    case 'cold': return e.how === 'brink';
    case 'cabinet': return e.how === 'affair';
    case 'agent': return e.how === 'ask' || e.how === 'caught';
    case 'war': return e.a === p || e.b === p;
    case 'cityTaken': return e.by === p && (!s || s.capture?.until === s.day + CAPTURE_DAYS); // kleine Städte fallen ohne Rückfrage
    default: return false;
  }
}
/** Wurde der Spieler heute etwas gefragt? Läuft mehrmals am Tag, damit auch Fragen vom selben Tag zählen. */
export function paceStep(s: GameState): void {
  if (s.player >= 0 && s.bigAsk !== s.day && s.events.some((e) => big(e) && asks(e, s.player, s))) s.bigAsk = s.day;
  if (s.player < 0 || s.asked === s.day || !s.events.some((e) => asks(e, s.player, s))) return;
  if (s.asked === undefined) delete s.askedWas; else s.askedWas = s.asked;
  s.asked = s.day;
}
/** Hat ein Minister alles beantwortet, was heute gefragt wurde, war es für den Spieler ein stiller Tag. */
export function forgetAsk(s: GameState, done: readonly GameEvent['type'][]): void {
  if (s.asked !== s.day || s.events.some((e) => !done.includes(e.type) && asks(e, s.player, s))) return;
  if (s.askedWas === undefined) delete s.asked; else s.asked = s.askedWas;
}
/** Ist seit der letzten Frage genug Zeit vergangen? */
export const quiet = (s: GameState): boolean => s.asked === undefined || s.day - s.asked >= ASK_GAPS[rate(s)];
/** Große Entscheidungen mit Folgen haben Vorfahrt: Sie warten nur halb so lange wie alles andere, sonst käme ihnen jedes Mal ein kleines Abenteuer zuvor. Untereinander halten sie den vollen Abstand. */
export const BIG_SHARE = 0.5;
export const weighty = (s: GameState): boolean => (s.asked === undefined || s.day - s.asked >= ASK_GAPS[rate(s)] * BIG_SHARE) && (s.bigAsk === undefined || s.day - s.bigAsk >= ASK_GAPS[rate(s)]);
const big = (e: GameEvent): boolean => {
  switch (e.type) {
    case 'dilemma': return true;
    case 'chance': return e.how === 'open';
    case 'giveback': return e.how === 'start';
    case 'regain': return e.how === 'start' || e.how === 'chance';
    case 'demand': return e.how === 'new';
    case 'showdown': case 'giant': case 'cabal': case 'feud': case 'coup': return e.how === 'start';
    case 'cabinet': return e.how === 'affair';
    case 'hearts': return e.how === 'protest' || e.how === 'vote';
    case 'stray': return e.how === 'start' || e.how === 'again';
    case 'squeeze': return e.how === 'hit' || e.how === 'leak';
    default: return false;
  }
};
export const idle = (s: GameState): boolean => s.day - (s.asked ?? 0) >= ASK_IDLES[rate(s)];
/** Der Anfang einer Partie: erste Tage von Entscheidung, Kabinett, Gelegenheit, Forderung und Fini, je Partie versetzt um 0 bis span Tage.
 *  Mit festen Tagen lief jedes erste Halbjahr gleich ab. Nur in den ersten Tagen gewürfelt, laufende Partien behalten ihren Plan. */
export const first = (s: GameState, day: number, key: number, early: number, span: number): number => (s.cities && s.day <= OPENING ? day - early + jitter(s, key, span) : day);
export const OPENING = 6;
/** Die acht langen Geschichten. Früher begannen alle in jedem ersten Jahr, und jede Partie fing gleich an. Jetzt lost jede Partie die Hälfte davon
 *  aus, die gleich beginnt. Die übrigen folgen ab dem zweiten Jahr der Reihe nach, bis dahin haben die seltenen kleinen Abenteuer Platz. */
export const SAGAS = ['gazette', 'fini', 'dragon', 'clock', 'worldgames', 'voyage', 'broker', 'judge'] as const;
export const SAGA_NOW = 4, SAGA_LATER = 300, SAGA_STEP = 70;
export function debut(s: GameState, id: (typeof SAGAS)[number], day: number): number {
  if (!s.cities || s.day > OPENING || s.relSeed === undefined) return day;
  const at = (x: string): number => roll(s.relSeed! + 11, 3, x), rank = SAGAS.filter((x) => at(x) < at(id)).length;
  return rank < SAGA_NOW ? day : day + SAGA_LATER + (rank - SAGA_NOW) * SAGA_STEP;
}
/** Kleine Abenteuer (Elfmeterschießen, Waldbrand, Maulwurf …) haben ihren eigenen Takt: Sonst kämen ihnen Entscheidungen immer zuvor. */
export const ADV_GAPS = [110, 36, 24] as const, ADV_AGAIN = 45;
/** Steht der Feind im eigenen Land, ist niemandem nach Socken und Seifenkisten: So viel vom Kernland muss im Krieg noch frei sein. */
export const GRIM_SHARE = 0.93;
export const grim = (s: GameState): boolean => s.player >= 0 && s.wars.some((w) => w.a === s.player || w.b === s.player) && homeShare(s) < GRIM_SHARE;
/** Hält der Feind schon fast die Hälfte der Heimat, zählt nur noch der Krieg: Zeitung, Zirkus und Zeppelin warten. */
export const DIRE_SHARE = 0.6;
export const dire = (s: GameState): boolean => s.player >= 0 && s.wars.some((w) => w.a === s.player || w.b === s.player) && homeShare(s) < DIRE_SHARE;
/** Los je Partie, Abenteuer und bisheriger Zahl der Abenteuer, 0 bis 1: Sonst käme in jeder Partie dasselbe zuerst. */
const lot = (s: GameState, id: string): number => roll((s.relSeed ?? 0) + 11, (s.adventure ?? 0) + 7, id);
function roll(a: number, b: number, id: string): number {
  let h = Math.imul(a, 0x9e3779b1) ^ Math.imul(b, 0xc2b2ae35);
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
/** Anteil der Abenteuer, die gleich dürfen, und wie viele je Wartetag dazukommen: Nach gut drei Wochen darf jedes. */
export const LOT_START = 0.1, LOT_DAY = 0.035;
/** Curling und Schneeballschlacht gehen nur im Winter, das Zahnradspiel nur nach einer Erfindung: Ihr Los zählt weniger, sonst kämen sie fast nie dran. */
export const RARE: readonly string[] = ['curl', 'snowball', 'cogs'], RARE_LOT = 0.2;
/** Tage, an denen ohnehin eine andere Frage im Weg stand, zählen kaum: Sonst dürften danach alle auf einmal, und der Wochentag entschiede. */
export const LOT_HELD = 0.2;
/** Ostereier, Limonadenstand und Riesenkürbis gibt es nur zu ihrer Jahreszeit. Jedes Jahr entscheidet das Los neu, welche davon stattfinden. */
export const FESTIVE = 0.5;
export function festive(s: GameState, id: string): boolean {
  if (s.relSeed === undefined) return true;
  return roll(s.relSeed + 11, new Date(Date.parse(s.startDate + 'T00:00:00Z') + s.day * 864e5).getUTCFullYear(), id) < FESTIVE;
}
/** Diese Abenteuer gibt es nur im Krieg, und Kriege sind kurz: Dann haben sie Vorrang und einen schnelleren Takt, alle anderen warten länger. */
export const WAR_TALES: readonly string[] = ['span', 'junction', 'cargo', 'veil', 'seek', 'morse', 'loaf', 'dark', 'parcel', 'passes', 'atlas', 'canteen'], WAR_PACE = 0.5, WAR_EASE = 10, WAR_BACK = 25;
/** Darf Abenteuer id jetzt beginnen? Sie warten nach einer Frage etwas kürzer als alles andere, sonst sind Karten jedes Mal schneller. Was der
 *  Spieler schon kennt, wartet länger: So kommt zuerst, was er noch nie gesehen hat. Wer von den übrigen zuerst darf, entscheidet das Los. */
export function adventure(s: GameState, id: string): boolean {
  if ((s.asked !== undefined && s.day - s.asked < ASK_GAPS[rate(s)] * 0.7) || s.events.some((e) => (((e.type === 'guest' || e.type === 'pet' || e.type === 'capsule') && e.how === 'start') || (e.type === 'capsule' && e.how === 'due')))) return false;
  const start = s.wars.reduce((d, w) => (w.a === s.player || w.b === s.player ? Math.min(d, w.start) : d), Infinity), war = start < Infinity, own = war && WAR_TALES.includes(id), last = s.adventure ?? -35, gap = ADV_GAPS[rate(s)];
  const free = s.asked === undefined ? Infinity : s.day - s.asked - ASK_GAPS[rate(s)] * 0.7, from = (own ? Math.max(last + gap * WAR_PACE, start + WAR_EASE) : war ? Math.max(last + gap, start + WAR_BACK) + WAR_BACK : last + gap) + (s.tales?.includes(id) ? ADV_AGAIN * (own ? WAR_PACE : 1) : 0), wait = s.day - from;
  return wait >= 0 && lot(s, id) * (RARE.includes(id) ? RARE_LOT : 1) < LOT_START + LOT_DAY * (own ? wait : Math.min(wait, free) + Math.max(0, wait - free) * LOT_HELD) && !grim(s);
}
/** Ein Abenteuer beginnt: Danach halten alle anderen Fragen Abstand. */
export function began(s: GameState, id: string): void { s.adventure = s.day; if (!s.tales?.includes(id)) (s.tales ??= []).push(id); asking(s); }
/** Sofort vermerken, dass heute gefragt wird: paceStep läuft erst später, und bis dahin käme womöglich eine zweite Frage dazu. */
export function asking(s: GameState): void {
  if (s.asked === s.day) return;
  if (s.asked === undefined) delete s.askedWas; else s.askedWas = s.asked;
  s.asked = s.day;
}
