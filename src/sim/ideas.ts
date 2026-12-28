// Emils Ideenkiste (nur Spieler): Im Frieden hält der Spieler ein paar Ideenkarten auf der Hand und spielt sie aus, wann er will, so wie im
// Krieg Ottos Trickkarten (tricks.ts). Jede gehört zu einer Farbe: Gold, Herz oder Köpfchen. Wer dieselbe Farbe noch einmal legt, baut eine Serie auf,
// und die Karte wirkt stärker. Neue Karten gibt es für fertige Gebäude, Forschung, gehaltene Versprechen und mit der Zeit. Wer viele
// Karten spielt, darf sich Sternkarten für seine Kiste aussuchen: Sie passen zu jeder Farbe und verändern, was die anderen tun. Ohne Zufallsstrom.

import { atWar, enemiesOf } from './state';
import { addRelation, relation } from './diplomacy';
import type { Fx } from './mods';
import { addStab } from './realm';
import { researchRate } from './tech';
import type { GameState, IdeaId, IdeaSuit, StarId } from './types';

export const IDEA_SUITS: Record<IdeaSuit, readonly IdeaId[]> = { gold: ['market', 'boots', 'pig', 'sale'], heart: ['ice', 'party', 'cake', 'open'], brain: ['night', 'contest', 'crane', 'tidy'], star: ['copy', 'magnet', 'alarm', 'scare', 'rainbow', 'gnome', 'jam', 'twin'] };
export const IDEA_IDS: readonly IdeaId[] = [...IDEA_SUITS.gold, ...IDEA_SUITS.heart, ...IDEA_SUITS.brain], STAR_IDS = IDEA_SUITS.star as readonly StarId[];
export const ideaSuit = (id: IdeaId): IdeaSuit => (Object.keys(IDEA_SUITS) as IdeaSuit[]).find((k) => IDEA_SUITS[k].includes(id))!;
/** Karten mit Wirkung auf Zeit: Tage und Boni bei einfacher Stärke */
export const IDEA_FX: Partial<Record<IdeaId, { days: number; fx: Fx }>> = { boots: { days: 45, fx: { income: 0.12 } }, sale: { days: 30, fx: { build: -0.2 } }, contest: { days: 40, fx: { research: 0.25 } }, tidy: { days: 45, fx: { upkeep: -0.15 } }, scare: { days: 90, fx: { def: 0.1 } }, gnome: { days: 180, fx: {} } };
export const IDEA_FIRST = 18, IDEA_START = 3, IDEA_HAND = 4, IDEA_REST = 14, IDEA_EVERY = 45, IDEA_SITES = 2;
/** Jede weitere Karte derselben Farbe wirkt um so viel stärker, bis zur vierten */
export const IDEA_RUN = 0.25, IDEA_RUN_MAX = 4;
export const IDEA_MARKET = 9, IDEA_PIG = 12, IDEA_PIG_DAYS = 60, IDEA_ICE = 4, IDEA_PARTY = 8, IDEA_CAKE = 25, IDEA_WARM = 30, IDEA_SWEET = 60, IDEA_OPEN = 0.12, IDEA_NIGHT = 14, IDEA_CRANE = 25;
/** Sternkarten: nach so vielen gespielten Karten gibt es die nächste Auswahl; Bedenkzeit, Auswahl, Wirkungen */
export const STAR_AT = [4, 10, 18, 28, 40, 54, 70, 88] as const, STAR_DAYS = 30, STAR_PICK = 3, STAR_MAGNET = 2, STAR_FREE = 2, STAR_SCARE = 0.2, STAR_GNOME = 4, STAR_JAM_STAB = 3, STAR_JAM = 6, STAR_TWIN = 2;

const near = (v: number): number => Math.round(v * 10) / 10;
const income = (s: GameState): number => Math.max(0.1, s.stats[s.player].income);
const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile;
function odd(s: GameState, key: number): number {
  let h = Math.imul((s.relSeed ?? 0) + key * 193 + 31, 0x9e3779b1) ^ Math.imul(s.player * 23 + key, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export const ideasOpen = (s: GameState): boolean => !!s.ideas && here(s) && !enemiesOf(s, s.player).length;
export const ideaNow = (s: GameState): { id: IdeaId; until: number; m: number }[] => (s.ideas?.fx ?? []).filter((x) => x.until > s.day);
export const scaled = (fx: Fx, m: number): Fx => Object.fromEntries(Object.entries(fx).map(([k, v]) => [k, v * m])) as Fx;
export const ideaFx = (s: GameState): Fx[] => ideaNow(s).map((x) => scaled(IDEA_FX[x.id]!.fx, x.m));
/** Die wievielte Karte derselben Farbe wäre das? */
export function ideaRun(s: GameState, id: IdeaId): number {
  const x = s.ideas, k = ideaSuit(id);
  return x?.wild ? IDEA_RUN_MAX : x?.suit && (k === x.suit || k === 'star') ? Math.min(IDEA_RUN_MAX, (x.run ?? 0) + 1) : 1;
}
export const ideaPower = (s: GameState, id: IdeaId): number => (1 + IDEA_RUN * (ideaRun(s, id) - 1)) * (s.ideas?.twin ? STAR_TWIN : 1);
/** Vogelscheuchen in Uniform: So viel stärker wirkt das Land auf Angreifer */
export const ideaAwe = (s: GameState, c: number): number => (c === s.player && s.ideas ? 1 + STAR_SCARE * Math.min(2, ideaNow(s).find((x) => x.id === 'scare')?.m ?? 0) : 1);
/** Alle Nachbarn, mit denen kein Krieg herrscht, der grimmigste zuerst */
export const ideaNeighbors = (s: GameState): number[] => s.stats[s.player].neighbors.filter((c) => s.countries[c].alive && !atWar(s, s.player, c)).sort((a, b) => relation(s, s.player, a) - relation(s, s.player, b) || a - b);
const sites = (s: GameState): { b: string; done: number }[] => (s.cities ?? []).flatMap((x) => (x.job && s.owner[x.cell] === s.player ? [x.job] : []));
/** Was die Karte jetzt bringt: Gold, Tage, Punkte oder Männer */
export function ideaGain(s: GameState, id: IdeaId): number {
  const m = ideaPower(s, id), p = s.player;
  switch (id) {
    case 'market': return near(Math.max(3, income(s) * IDEA_MARKET * m));
    case 'pig': return near(ideaPig(s) + Math.max(4, income(s) * IDEA_PIG * m));
    case 'ice': return Math.round(IDEA_ICE * m);
    case 'party': return Math.round(IDEA_PARTY * m);
    case 'cake': return Math.round(IDEA_CAKE * m);
    case 'open': return Math.round(s.stats[p].manpowerCap * IDEA_OPEN * m);
    case 'night': return Math.round(IDEA_NIGHT * m);
    case 'crane': return Math.round(IDEA_CRANE * m);
    case 'jam': return near(Math.max(2, income(s) * STAR_JAM * m));
    case 'gnome': return near(Math.max(1, income(s) * STAR_GNOME * m));
    case 'copy': return s.ideas?.base ? ideaGain(s, s.ideas.base) : 0;
    default: return 0;
  }
}
/** Geheime Kombis: zwei bestimmte Karten direkt nacheinander, gleich in welcher Reihenfolge. Lohn: Tage Einkommen, Stabilität, Beziehung zu allen Nachbarn, Tage Forschung, Anteil Rekruten */
export type MixKind = 'gold' | 'stab' | 'rel' | 'lab' | 'men';
export const MIXES: readonly { pair: readonly [IdeaId, IdeaId]; kind: MixKind; v: number }[] = [
  { pair: ['ice', 'party'], kind: 'stab', v: 4 }, { pair: ['cake', 'ice'], kind: 'rel', v: 6 }, { pair: ['pig', 'market'], kind: 'gold', v: 8 }, { pair: ['boots', 'night'], kind: 'gold', v: 9 }, { pair: ['crane', 'party'], kind: 'stab', v: 5 },
  { pair: ['contest', 'ice'], kind: 'lab', v: 12 }, { pair: ['sale', 'open'], kind: 'men', v: 0.1 }, { pair: ['tidy', 'market'], kind: 'gold', v: 9 }, { pair: ['cake', 'night'], kind: 'lab', v: 12 }, { pair: ['boots', 'open'], kind: 'men', v: 0.1 },
];
/** Die Entdeckung zählt doppelt und bringt eine neue Karte */
export const MIX_FIRST = 2, MIX_DAYS = 20;
export const mixOf = (a: IdeaId | undefined, b: IdeaId): number => MIXES.findIndex((x) => a !== undefined && a !== b && x.pair.includes(a) && x.pair.includes(b));
export function mixGain(s: GameState, i: number, first = false): number {
  const { kind, v } = MIXES[i], m = first ? MIX_FIRST : 1;
  return kind === 'gold' ? near(Math.max(2, income(s) * v) * m) : kind === 'men' ? Math.round(s.stats[s.player].manpowerCap * v * m) : Math.round(v * m);
}
export const mixOpen = (s: GameState): boolean => !!s.ideas?.mix && here(s);
export function closeMix(s: GameState): boolean { if (!mixOpen(s)) return false; delete s.ideas!.mix; return true; }
/** Feste und Kuchen machen freundlich, aber nicht beliebig: Wer dich schon so sehr mag, den ändert keine Karte mehr. Sonst hätte bald niemand mehr Grund zum Streit. */
const warm = (s: GameState, c: number, n: number, top: number): void => { const v = Math.min(n, top - relation(s, s.player, c)); if (v > 0) addRelation(s, s.player, c, v); };
function mixUp(s: GameState, i: number): void {
  const x = s.ideas!, p = s.player, k = s.countries[p], first = !x.found?.includes(i), n = mixGain(s, i, first), kind = MIXES[i].kind;
  if (kind === 'gold') k.treasury += n;
  else if (kind === 'stab') addStab(s, p, n);
  else if (kind === 'rel') for (const c of ideaNeighbors(s)) warm(s, c, n, IDEA_WARM);
  else if (kind === 'lab') { if (k.research) k.research.left = Math.max(0.01, k.research.left - n * researchRate(s, p)); }
  else k.manpower = Math.min(Math.max(k.manpower, s.stats[p].manpowerCap), k.manpower + n);
  if (first) { (x.found ??= []).push(i); x.mix = { i, v: n, until: s.day + MIX_DAYS }; drawIdea(s); }
  s.events.push({ type: 'idea', how: 'mix', n: i });
}
/** Einsatz fürs Sparschwein */
export const ideaPig = (s: GameState): number => near(Math.max(4, income(s) * IDEA_PIG));
export function ideaBlock(s: GameState, id: IdeaId): '' | 'none' | 'war' | 'rest' | 'gold' | 'lab' | 'site' | 'land' | 'full' | 'friends' | 'blank' {
  if (!s.ideas?.hand.includes(id)) return 'none';
  if (!ideasOpen(s)) return 'war';
  return s.day < s.ideas.next ? 'rest' : unfit(s, id);
}
function unfit(s: GameState, id: IdeaId): '' | 'gold' | 'lab' | 'site' | 'land' | 'full' | 'friends' | 'blank' {
  const p = s.player, k = s.countries[p];
  if (id === 'copy') return s.ideas!.base ? unfit(s, s.ideas!.base) : 'blank';
  if (id === 'pig') return s.ideas!.pig ? 'full' : k.treasury < ideaPig(s) ? 'gold' : '';
  if (id === 'night') return k.research ? '' : 'lab';
  if (id === 'crane') return sites(s).length ? '' : 'site';
  if (id === 'party' || id === 'cake') { const c = ideaNeighbors(s)[0]; return c === undefined ? 'land' : relation(s, p, c) >= (id === 'party' ? IDEA_WARM : IDEA_SWEET) ? 'friends' : ''; } // der grimmigste Nachbar entscheidet
  if (id === 'open') return k.manpower < s.stats[p].manpowerCap * 0.98 ? '' : 'full';
  return '';
}
/** Eine Karte ziehen: keine, die schon auf der Hand liegt oder gerade gespielt wurde */
export function drawIdea(s: GameState): boolean {
  const x = s.ideas;
  if (!x || x.hand.length >= IDEA_HAND) return false;
  const pool = [...IDEA_IDS, ...(x.stars ?? []), ...(x.stars ?? [])].filter((id) => !x.hand.includes(id) && id !== x.last); // Sternkarten liegen doppelt in der Kiste
  x.hand.push(pool[Math.floor(odd(s, 5 + x.n) * pool.length)]); x.n++;
  return true;
}
/** Karte ausspielen, oder mit swap gegen eine neue tauschen: Auch das kostet die Pause, lässt die Serie aber stehen */
export function playIdea(s: GameState, id: IdeaId, swap = false): boolean {
  const x = s.ideas, b = ideaBlock(s, id);
  if (!x || b === 'none' || b === 'war' || b === 'rest' || (b && !swap)) return false;
  const p = s.player, k = s.countries[p], run = ideaRun(s, id), m = ideaPower(s, id), n = ideaGain(s, id), star = ideaSuit(id) === 'star', garden = ideaNow(s).find((y) => y.id === 'gnome');
  x.hand.splice(x.hand.indexOf(id), 1);
  if (swap) { x.next = s.day + IDEA_REST; x.last = id; drawIdea(s); return true; }
  if (x.free) { x.next = s.day; if (!--x.free) delete x.free; } else x.next = s.day + IDEA_REST;
  delete x.wild; delete x.twin;
  const who = effect(s, id === 'copy' ? x.base! : id, n, m);
  if (garden) k.treasury += near(Math.max(1, income(s) * STAR_GNOME * garden.m));
  const mix = star ? -1 : mixOf(x.base, id);
  x.last = id; if (!star) { x.suit = ideaSuit(id); x.base = id; } if (x.suit) { x.run = run; x.best = Math.max(x.best ?? 0, run); }
  x.played = (x.played ?? 0) + 1;
  s.events.push({ type: 'idea', how: 'play', id, n, run, ...(who >= 0 ? { c: who } : {}) });
  if (mix >= 0) mixUp(s, mix);
  offerStars(s);
  return true;
}
/** Was die Karte tut; gibt das Land zurück, um das es geht */
function effect(s: GameState, id: IdeaId, n: number, m: number): number {
  const x = s.ideas!, p = s.player, k = s.countries[p], t = IDEA_FX[id];
  let who = -1;
  if (t) x.fx = [...ideaNow(s).filter((y) => y.id !== id), { id, until: s.day + t.days, m }];
  else if (id === 'market') k.treasury += n;
  else if (id === 'pig') { k.treasury -= ideaPig(s); x.pig = { due: s.day + IDEA_PIG_DAYS, v: n }; }
  else if (id === 'ice') addStab(s, p, n);
  else if (id === 'party') for (const c of ideaNeighbors(s)) warm(s, c, n, IDEA_WARM);
  else if (id === 'cake') { who = ideaNeighbors(s)[0]; warm(s, who, n, IDEA_SWEET); }
  else if (id === 'open') k.manpower = Math.min(Math.max(k.manpower, s.stats[p].manpowerCap), k.manpower + n);
  else if (id === 'night') k.research!.left = Math.max(0.01, k.research!.left - n * researchRate(s, p));
  else if (id === 'crane') for (const j of sites(s)) j.done = Math.max(s.day + 1, j.done - n);
  else if (id === 'jam') { k.treasury += n; addStab(s, p, Math.round(STAR_JAM_STAB * m)); if (k.research) k.research.left = Math.max(0.01, k.research.left - STAR_JAM * m * researchRate(s, p)); }
  else if (id === 'magnet') for (let i = 0; i < STAR_MAGNET; i++) drawIdea(s);
  else if (id === 'alarm') { x.free = STAR_FREE; x.next = s.day; }
  else if (id === 'rainbow') x.wild = true;
  else if (id === 'twin') x.twin = true;
  return who;
}
/** Nach genug gespielten Karten stehen drei Sternkarten zur Wahl */
function offerStars(s: GameState): void {
  const x = s.ideas!, g = x.gifts ?? 0;
  if (x.offer || g >= STAR_AT.length || x.played! < STAR_AT[g]) return;
  const left = STAR_IDS.filter((id) => !x.stars?.includes(id)), ids: StarId[] = [];
  for (let i = 0; i < STAR_PICK && left.length; i++) ids.push(left.splice(Math.floor(odd(s, 301 + g * 7 + i) * left.length), 1)[0]);
  x.gifts = g + 1;
  if (ids.length) { x.offer = { ids, until: s.day + STAR_DAYS }; s.events.push({ type: 'idea', how: 'gift' }); }
}
export const starsOpen = (s: GameState): boolean => !!s.ideas?.offer && here(s);
/** Sternkarte aussuchen: Sie kommt gleich auf die Hand und bleibt für immer in der Kiste */
export function pickStar(s: GameState, id: StarId): boolean {
  const x = s.ideas;
  if (!starsOpen(s) || !x!.offer!.ids.includes(id)) return false;
  (x!.stars ??= []).push(id); x!.hand.push(id); delete x!.offer;
  return true;
}
/** Ergäbe die Karte jetzt eine Kombi, die schon im Buch steht? */
export const known = (s: GameState, id: IdeaId): boolean => { const i = mixOf(s.ideas?.base, id); return i >= 0 && !!s.ideas!.found?.includes(i); };
/** Rat für den Wirtschaftsminister: Er wartet lieber auf eine Serie, aber nicht, wenn die Hand voll ist */
export function ideaAdvice(s: GameState): IdeaId | null {
  if (!ideasOpen(s) || s.day < s.ideas!.next) return null;
  const can = s.ideas!.hand.filter((id) => !ideaBlock(s, id)).sort((a, b) => Number(known(s, b)) - Number(known(s, a)) || ideaRun(s, b) - ideaRun(s, a) || IDEA_IDS.indexOf(a) - IDEA_IDS.indexOf(b));
  return can.length && (known(s, can[0]) || ideaRun(s, can[0]) > 1 || s.ideas!.hand.length >= IDEA_HAND || s.ideas!.run === undefined) ? can[0] : null;
}
export function ideasStep(s: GameState): void {
  if (!here(s)) { delete s.ideas; return; }
  if (!s.ideas) {
    if (s.day < IDEA_FIRST || enemiesOf(s, s.player).length) return;
    s.ideas = { hand: [], n: 0, next: s.day, at: s.day };
    while (s.ideas.hand.length < IDEA_START && drawIdea(s));
    s.events.push({ type: 'idea', how: 'start' });
    return;
  }
  if (s.ideas.mix && s.day >= s.ideas.mix.until) delete s.ideas.mix;
  if (s.ideas.offer && s.day >= s.ideas.offer.until) pickStar(s, s.ideas.offer.ids[0]);
  const g = s.ideas.pig;
  if (g && s.day >= g.due) { s.countries[s.player].treasury += g.v; delete s.ideas.pig; s.events.push({ type: 'idea', how: 'pay', n: g.v }); }
}
/** Was der Tag gebracht hat: Läuft am Ende des Tages, damit nichts verloren geht */
export function ideasNews(s: GameState): void {
  const x = s.ideas, p = s.player;
  if (!x || !ideasOpen(s)) return;
  let got = 0;
  for (const e of s.events) {
    if (e.type === 'tech' && e.country === p) got++;
    else if (e.type === 'demand' && e.how === 'kept') got++;
    else if (e.type === 'cityBuilt' && e.country === p && (x.sites = (x.sites ?? 0) + 1) % IDEA_SITES === 0) got++;
  }
  if (!got && s.day - x.at >= IDEA_EVERY) got = 1;
  if (!got) return;
  x.at = s.day;
  if (drawIdea(s)) s.events.push({ type: 'idea', how: 'draw', id: x.hand[x.hand.length - 1] });
}
export const ideaWait = (s: GameState): number => Math.max(0, (s.ideas?.next ?? 0) - s.day);
