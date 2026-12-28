// Der Palastkurier (nur Spieler): Chefredakteurin Rita Rapid legt alle paar Monate drei Meldungen auf den Tisch. Weltnachrichten und eigene
// Erfolge sind wirklich geschehen, dazu kommt Buntes aus dem Land. Der Spieler wählt Meldung und Ton. Ehrlich wächst die Auflage langsam,
// übertrieben schnell, aber wer beim Übertreiben erwischt wird, verliert Leser. Eine hohe Auflage hilft dem Land dauerhaft. Ohne Zufallsstrom.

import { addRelation } from './diplomacy';
import type { Fx } from './mods';
import { debut, dire, quiet } from './pace';
import { addStab } from './realm';
import { atWar } from './state';
import type { GameState, GazetteAct, GazetteTale, GazetteTone } from './types';

export const GAZ_FIRST = 130, GAZ_EVERY = 210, GAZ_PATIENCE = 40, GAZ_OPEN = 25, GAZ_NEWS = 260, GAZ_START = 20, GAZ_MAX = 900, GAZ_FUNS = 14, GAZ_CHECK = 14;
/** Zuwachs der Auflage je Ton, Abschlag für dieselbe Sparte, Verlust beim Erwischtwerden */
export const GAZ_GROW: Record<GazetteTone, number> = { fact: 0.16, side: 0.2, loud: 0.42 }, GAZ_SAME = 0.4, GAZ_OOPS = 0.35, GAZ_BASE = 4;
export const GAZ_RISK = 0.25, GAZ_RISK_MORE = 0.25, GAZ_RISK_MOST = 0.8, GAZ_STAB = 2, GAZ_FINE = 2;
export const GAZ_REL = { fact: 4, loud: -4, help: 14, blame: -10 } as const;
/** Ab so vielen Tausend Lesern hilft die Zeitung dem Land */
export const GAZ_RANKS: readonly { from: number; fx: Fx }[] = [{ from: 50, fx: { stab: 1 } }, { from: 120, fx: { stab: 2, trade: 0.05 } }, { from: 300, fx: { stab: 3, trade: 0.1, weary: -0.1 } }];
/** Meldungen mit Opfer und Täter: Hier kann die Zeitung Partei ergreifen */
const TWO: ReadonlySet<GazetteTale['k']> = new Set(['war', 'fall', 'bond']);

const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile;
const income = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
function odd(s: GameState, key: number): number {
  let h = Math.imul((s.relSeed ?? 0) + key * 181 + 5, 0x9e3779b1) ^ Math.imul((s.gazette?.n ?? 0) * 101 + s.player * 13 + key, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export const gazetteOpen = (s: GameState): boolean => !!s.gazette?.card && here(s);
export const gazetteGroup = (x: GazetteTale): 'world' | 'own' | 'fun' => (x.k === 'fun' ? 'fun' : x.k === 'tech' || x.k === 'built' || x.k === 'win' || x.k === 'pride' ? 'own' : 'world');
export const gazetteTones = (x: GazetteTale): readonly GazetteTone[] => (TWO.has(x.k) ? ['fact', 'side', 'loud'] : ['fact', 'loud']);
export const gazetteRank = (s: GameState): number => GAZ_RANKS.filter((r) => (s.gazette?.fans ?? 0) >= r.from).length;
export const gazetteFx = (s: GameState): Fx => GAZ_RANKS[gazetteRank(s) - 1]?.fx ?? {};
/** Wahrscheinlichkeit, dass eine Übertreibung auffliegt: jede weitere in Folge macht es schlimmer */
export const gazetteRisk = (s: GameState): number => Math.min(GAZ_RISK_MOST, GAZ_RISK + GAZ_RISK_MORE * (s.gazette?.lies ?? 0));
export function gazetteGain(s: GameState, x: GazetteTale, tone: GazetteTone): number {
  const g = s.gazette!, same = g.last === gazetteGroup(x) ? GAZ_SAME : 1;
  return Math.max(1, Math.min(GAZ_MAX - g.fans, Math.round((GAZ_BASE + g.fans * GAZ_GROW[tone]) * same * (x.k === 'fun' ? 1.25 : 1))));
}
/** Verkaufserlös einer Ausgabe */
export const gazetteGold = (s: GameState): number => income(s) * (s.gazette!.fans / 40);
/** Wem hilft der Kommentar, wem schadet er? Erst der Schwächere, dann der Angreifer. */
export const gazetteSides = (x: GazetteTale): [help: number, blame: number] => (x.k === 'war' ? [x.b!, x.a!] : [x.a!, x.b!]);

/** Was heute geschah und in die Zeitung passt. Läuft am Ende des Tages, nach den Zügen der anderen Länder. */
export function gazetteNews(s: GameState): void {
  if (!s.gazette || !here(s)) return;
  const g = s.gazette, p = s.player, add = (x: GazetteTale): void => { if (!g.news.some((y) => y.k === x.k && y.a === x.a && y.b === x.b && y.x === x.x)) g.news.unshift(x); };
  for (const e of s.events) {
    if (e.type === 'war' && e.a !== p && e.b !== p) add({ k: 'war', a: e.a, b: e.b, day: s.day });
    else if (e.type === 'peace' && e.a !== p && e.b !== p) add({ k: 'peace', a: Math.min(e.a, e.b), b: Math.max(e.a, e.b), day: s.day });
    else if (e.type === 'allianceFormed' && e.a !== p && e.b !== p) add({ k: 'pact', a: Math.min(e.a, e.b), b: Math.max(e.a, e.b), day: s.day });
    else if (e.type === 'capital' && e.by === p) add({ k: 'win', a: e.country, day: s.day });
    else if (e.type === 'capital' && e.country !== p && e.by >= 0) add({ k: 'fall', a: e.country, b: e.by, day: s.day });
    else if (e.type === 'vassalized' && e.vassal !== p && e.overlord !== p) add({ k: 'bond', a: e.vassal, b: e.overlord, day: s.day });
    else if (e.type === 'independence' && e.vassal !== p && e.overlord !== p) add({ k: 'free', a: e.vassal, day: s.day });
    else if (e.type === 'wonder' && e.done) add(e.country === p ? { k: 'pride', x: e.wonder, day: s.day } : { k: 'marvel', a: e.country, x: e.wonder, day: s.day });
    else if (e.type === 'tech' && e.country === p) add({ k: 'tech', x: e.tech, day: s.day });
    else if (e.type === 'cityBuilt' && e.country === p) add({ k: 'built', city: e.city, x: String(e.city), day: s.day });
  }
  const pacts = g.news.filter((x) => x.k === 'pact').slice(0, 3); // Bündnisse gibt es viele, sie sollen nichts verdrängen
  g.news = g.news.filter((x) => s.day - x.day <= GAZ_NEWS && (x.k !== 'pact' || pacts.includes(x))).slice(0, 14);
}
const valid = (s: GameState, x: GazetteTale): boolean => (x.a === undefined || (s.countries[x.a].alive && x.a !== s.player)) && (x.b === undefined || (s.countries[x.b].alive && x.b !== s.player)) && (x.k !== 'war' || atWar(s, x.a!, x.b!)) && (x.k !== 'peace' || !atWar(s, x.a!, x.b!));
function desk(s: GameState): GazetteTale[] {
  const g = s.gazette!, news = g.news.filter((x) => valid(s, x)), near = (x: GazetteTale): number => (x.k === 'pact' ? 0 : ['marvel', 'free'].includes(x.k) ? 2 : 1) + (x.a !== undefined && s.countries[x.a].continent === s.countries[s.player].continent ? 2 : 0) + (x.day - s.day) / GAZ_NEWS + 1.5 * odd(s, 60 + (x.a ?? 0) + x.k.length * 300);
  const world = news.filter((x) => gazetteGroup(x) === 'world').sort((a, b) => near(b) - near(a))[0], own = news.filter((x) => gazetteGroup(x) === 'own').sort((a, b) => Number(b.k === 'win' || b.k === 'pride') - Number(a.k === 'win' || a.k === 'pride') || b.day - a.day)[0];
  const out = [world, own].filter((x): x is GazetteTale => !!x);
  for (let i = 0; out.length < 3; i++) out.push({ k: 'fun', x: String((Math.floor(odd(s, 3) * GAZ_FUNS) + g.n * 3 + i) % GAZ_FUNS), day: s.day });
  return out;
}
/** Rat für Minister: Abwechslung, und nur ehrlich */
export function gazetteAdvice(s: GameState): [GazetteAct, number] {
  const g = s.gazette!;
  if (g.card === 'tone') return ['fact', 0];
  if (g.card === 'page') return ['ok', 0];
  let best = 0;
  g.desk!.forEach((x, i) => { if (gazetteGain(s, x, 'fact') > gazetteGain(s, g.desk![best], 'fact')) best = i; });
  return ['pick', best];
}
function print(s: GameState, tone: GazetteTone): void {
  const g = s.gazette!, p = s.player, x = g.desk![g.pick!], was = gazetteRank(s), own = gazetteGroup(x) === 'own', gain = gazetteGain(s, x, tone), risk = gazetteRisk(s);
  const rel = (c: number | undefined, v: number): void => { if (c !== undefined && s.countries[c].alive && !atWar(s, p, c)) addRelation(s, p, c, v); };
  g.gain = gain; g.fans += gain; g.gold = gazetteGold(s); g.tone = tone; g.last = gazetteGroup(x); g.card = 'page'; g.until = s.day + GAZ_OPEN;
  s.countries[p].treasury += g.gold;
  if (own) addStab(s, p, tone === 'loud' ? GAZ_STAB * 2 : GAZ_STAB);
  if (tone === 'side') { const [help, blame] = gazetteSides(x); rel(help, GAZ_REL.help); rel(blame, GAZ_REL.blame); }
  else for (const c of [x.a, x.b]) if (x.k !== 'win') rel(c, GAZ_REL[tone]);
  if (tone === 'loud') { g.lies = (g.lies ?? 0) + 1; if (odd(s, 9) < risk) g.oops = s.day + GAZ_CHECK; } else delete g.lies;
  g.news = g.news.filter((y) => y !== x && !(y.k === x.k && y.a === x.a && y.b === x.b && y.x === x.x));
  if (gazetteRank(s) > was) s.events.push({ type: 'gazette', how: 'rank', n: gazetteRank(s) });
}
export function meetGazette(s: GameState, act: GazetteAct, at = 0): boolean {
  if (!gazetteOpen(s)) return false;
  const g = s.gazette!;
  if (g.card === 'desk') { if (act !== 'pick' || !g.desk![at]) return false; g.pick = at; g.card = 'tone'; return true; }
  if (g.card === 'tone') {
    if (act === 'back') { delete g.pick; g.card = 'desk'; return true; }
    if ((act !== 'fact' && act !== 'side' && act !== 'loud') || !gazetteTones(g.desk![g.pick!]).includes(act)) return false;
    print(s, act); return true;
  }
  if (act !== 'ok') return false;
  s.gazette = { n: g.n + 1, next: s.day + GAZ_EVERY, fans: g.fans, news: g.news, ...(g.last ? { last: g.last } : {}), ...(g.lies ? { lies: g.lies } : {}), ...(g.oops ? { oops: g.oops } : {}) };
  return true;
}
export function gazetteStep(s: GameState): void {
  if (!here(s)) { delete s.gazette; return; }
  if (!s.gazette) { if (s.day < 5) return; s.gazette = { n: 0, next: debut(s, 'gazette', Math.max(s.day + 20, GAZ_FIRST)), fans: GAZ_START, news: [] }; }
  const g = s.gazette, p = s.player;
  if (g.oops && s.day >= g.oops) { // Erwischt: Gegendarstellung auf Seite eins
    const lost = Math.round(g.fans * GAZ_OOPS); g.fans = Math.max(5, g.fans - lost); delete g.oops;
    addStab(s, p, -GAZ_FINE); s.events.push({ type: 'gazette', how: 'oops', n: lost });
  }
  if (g.card) { // Keine Antwort: Rita druckt etwas Buntes, ganz ehrlich
    if (s.day < g.until!) return;
    if (g.card === 'page') { meetGazette(s, 'ok'); return; }
    if (g.card === 'desk') g.pick = g.desk!.findIndex((x) => x.k === 'fun');
    print(s, 'fact'); meetGazette(s, 'ok');
    return;
  }
  if (s.day < g.next || dire(s) || (s.day < g.next + GAZ_PATIENCE && !quiet(s))) return;
  g.desk = desk(s); g.card = 'desk'; g.until = s.day + GAZ_OPEN;
  s.events.push({ type: 'gazette', how: 'open' });
}
