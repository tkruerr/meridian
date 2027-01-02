// Diplomatie: Beziehungen, Bedrohung, Bündnisse, Lehnsverhältnisse.
//
// Beziehungen sind ein Wert −100 … 100 je Länderpaar (symmetrisch). Kriegserklärungen und Eroberung
// verschlechtern sie, gemeinsame Feinde und Bündnisse verbessern sie, sonst nähern sie sich langsam der 0.
// Bedrohung (0 … 100) je Land steigt durch Eroberung und Kriegserklärungen und lässt Nachbarn
// zusammenrücken: erst Bündnisse, ab THREAT_COALITION auch gemeinsame Kriege (siehe ai-diplomacy.ts).

import { dutyMood } from './duty';
import { crestCall } from './crest';
import {
  THREAT_LOSS_FACTOR,
  ALLIANCE_MIN_REL,
  DIPLO_INTERVAL,
  MAX_ALLIANCES,
  MAX_GUARANTEES,
  PAL_REL,
  REL_BREAK_GUARANTEE,
  REL_GUARANTEE,
  REL_ALLY_DRIFT,
  REL_COMMON_ENEMY,
  REL_BASE_SPREAD,
  REL_ENVOY,
  ENVOY_CHANCE,
  ENVOY_RANGE,
  REL_DECAY,
  REL_WAR_ALLY,
  REL_WAR_NEIGHBOR,
  REL_WAR_TARGET,
  THREAT_COALITION,
  THREAT_DECAY_PER_YEAR,
  THREAT_NOTICE,
  THREAT_GROWTH,
  THREAT_WAR,
  RECONQUEST_MIN_CELLS,
} from './balance';
import { blocBonus } from './blocs';
import { cellDistance } from './grid';
import { mods } from './mods';
import { atWar, hasTruce, rebuildAccessMatrix, rebuildWarMatrix } from './state';
import { cellWeight, noteWild } from './wild';
import { NONE as NO_ONE, type GameState, type League, type War } from './types';
import { ruleDrift, ruleOf, RULES } from './vassal';
import { addMen } from './volunteers';

const NONE = NO_ONE; // lokal: in den Schleifen über alle Zellen ist ein importierter Wert im Testlauf spürbar langsamer

// ---------- Beziehungen ----------

export function relation(s: GameState, a: number, b: number): number {
  if (a === b) return 100;
  return s.relations[a * s.countries.length + b];
}

export function addRelation(s: GameState, a: number, b: number, d: number): void {
  if (a === b || a < 0 || b < 0) return;
  const n = s.countries.length;
  const v = Math.max(-100, Math.min(100, Math.round(s.relations[a * n + b] + d)));
  s.relations[a * n + b] = v;
  s.relations[b * n + a] = v;
}

export function addThreat(s: GameState, c: number, d: number): void {
  const k = s.countries[c];
  k.threat = Math.max(0, Math.min(100, k.threat + d));
}

// ---------- Bündnisse und Lehnsverhältnisse ----------

export const leagueOf = (s: GameState, c: number): League | undefined => s.leagues?.find((l) => l.members.includes(c));

/** Ein Mitglied verlässt den Bund. Geht die Führungsmacht, rückt das nächste Mitglied nach; allein bleibt niemand im Bund. */
export function leaveLeague(s: GameState, c: number): boolean {
  const l = leagueOf(s, c);
  if (!l) return false;
  const lead = l.members[0];
  l.members = l.members.filter((m) => m !== c);
  s.events.push({ type: 'league', phase: 'leave', by: lead, country: c });
  if (l.members.length < 2) {
    s.leagues = s.leagues!.filter((x) => x !== l);
    s.events.push({ type: 'league', phase: 'end', by: l.members[0] ?? lead, country: c });
    l.members = [];
  }
  rebuildAccessMatrix(s);
  return true;
}

/** Bündnis oder gemeinsamer Bund. */
export function allied(s: GameState, a: number, b: number): boolean {
  if (s.leagues?.length && a !== b && leagueOf(s, a)?.members.includes(b)) return true;
  return s.alliances.some((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));
}

export function alliesOf(s: GameState, c: number): number[] {
  const out: number[] = [];
  for (const x of s.alliances) {
    if (x.a === c) out.push(x.b);
    else if (x.b === c) out.push(x.a);
  }
  if (s.leagues?.length) for (const m of leagueOf(s, c)?.members ?? []) if (m !== c && !out.includes(m)) out.push(m);
  return out;
}

export function vassalsOf(s: GameState, c: number): number[] {
  return s.countries.filter((k) => k.alive && k.overlord === c).map((k) => k.id);
}

/** Bündnis oder Lehnsverhältnis zwischen a und b. */
export function linked(s: GameState, a: number, b: number): boolean {
  const ca = s.countries[a], cb = s.countries[b];
  return ca.overlord === b || cb.overlord === a || allied(s, a, b);
}

/** Wer `c` bei einem Angriff beisteht: Verbündete, Lehnsherr und Vasallen. */
/** Wer garantiert die Unabhängigkeit von c? */
export function guarantorsOf(s: GameState, c: number): number[] {
  return (s.guarantees ?? []).filter((g) => g.of === c && s.countries[g.by].alive).map((g) => g.by);
}

/** Wen schützt c mit einer Garantie? */
export function guaranteedBy(s: GameState, c: number): number[] {
  return (s.guarantees ?? []).filter((g) => g.by === c && s.countries[g.of].alive).map((g) => g.of);
}

export function guarantees(s: GameState, by: number, of: number): boolean {
  return (s.guarantees ?? []).some((g) => g.by === by && g.of === of);
}

/** Garantieren geht für kleinere, unabhängige Länder, mit denen man nicht im Krieg ist (höchstens MAX_GUARANTEES). */
export function canGuarantee(s: GameState, by: number, of: number): boolean {
  const a = s.countries[by], b = s.countries[of];
  if (!a || !b || by === of || !a.alive || !b.alive || a.overlord >= 0 || b.overlord >= 0 || a.neutral !== undefined) return false;
  if (atWar(s, by, of) || allied(s, by, of) || guarantees(s, by, of)) return false;
  return guaranteedBy(s, by).length < MAX_GUARANTEES && s.stats[of].cells < s.stats[by].cells;
}

export function guarantee(s: GameState, by: number, of: number): boolean {
  if (!canGuarantee(s, by, of)) return false;
  (s.guarantees ??= []).push({ by, of, since: s.day });
  addRelation(s, by, of, REL_GUARANTEE);
  s.events.push({ type: 'guarantee', by, of, on: true });
  return true;
}

export function revokeGuarantee(s: GameState, by: number, of: number, penalty = -REL_GUARANTEE): boolean {
  if (!guarantees(s, by, of)) return false;
  s.guarantees = (s.guarantees ?? []).filter((g) => !(g.by === by && g.of === of));
  addRelation(s, by, of, penalty);
  s.events.push({ type: 'guarantee', by, of, on: false });
  return true;
}

export function defendersOf(s: GameState, c: number): number[] {
  const out = new Set<number>(alliesOf(s, c));
  for (const g of guarantorsOf(s, c)) out.add(g);
  const o = s.countries[c].overlord;
  if (o >= 0) out.add(o);
  for (const v of vassalsOf(s, c)) out.add(v);
  out.delete(c);
  return [...out].filter((x) => s.countries[x].alive);
}

export function canAlly(s: GameState, a: number, b: number): boolean {
  const ca = s.countries[a], cb = s.countries[b];
  if (!ca || !cb || a === b || !ca.alive || !cb.alive) return false;
  if (ca.overlord >= 0 || cb.overlord >= 0) return false; // Vasallen schließen keine eigenen Bündnisse
  if (ca.neutral !== undefined || cb.neutral !== undefined) return false;
  if (atWar(s, a, b) || allied(s, a, b)) return false;
  return alliesOf(s, a).length < MAX_ALLIANCES && alliesOf(s, b).length < MAX_ALLIANCES;
}

/**
 * Ein gemeinsamer bedrohlicher Nachbar von a und b (oder −1): ein Land mit spürbarer Bedrohung,
 * das an beide grenzt oder mit einem von beiden im Krieg liegt.
 */
export function commonThreat(s: GameState, a: number, b: number): number {
  let best = -1, bestT = THREAT_NOTICE - 1;
  const na = s.stats[a].neighbors, nb = s.stats[b].neighbors;
  for (const x of na) {
    if (x === b || !s.countries[x].alive) continue;
    const near = nb.includes(x) || atWar(s, b, x) || atWar(s, a, x);
    // der Erzrivale des einen zählt wie eine kleine Bedrohung
    if (near && best < 0 && (s.countries[a].rival === x || s.countries[b].rival === x)) best = x;
    if (near && s.countries[x].threat > bestT) { bestT = s.countries[x].threat; best = x; }
  }
  return best;
}

/** Antwort der KI auf ein Bündnisangebot mit dem ausschlaggebenden Grund (für die Anzeige vor dem Angebot). */
export type AllianceAnswer =
  | { ok: true; why: 'relation'; rel: number }
  | { ok: true; why: 'commonThreat'; rel: number; threat: number }
  | { ok: false; why: 'impossible' | 'vassal' | 'full' | 'fullSelf' | 'threat' | 'relation'; rel: number; need: number };

export function allianceAnswer(s: GameState, ai: number, from: number): AllianceAnswer {
  const rel = relation(s, ai, from);
  const ca = s.countries[ai], cb = s.countries[from];
  if (!ca || !cb || ai === from || !ca.alive || !cb.alive || atWar(s, ai, from) || allied(s, ai, from) || ca.neutral !== undefined || cb.neutral !== undefined) return { ok: false, why: 'impossible', rel, need: 0 };
  if (ca.overlord >= 0 || cb.overlord >= 0) return { ok: false, why: 'vassal', rel, need: 0 };
  if (alliesOf(s, from).length >= MAX_ALLIANCES) return { ok: false, why: 'fullSelf', rel, need: MAX_ALLIANCES };
  if (alliesOf(s, ai).length >= MAX_ALLIANCES) return { ok: false, why: 'full', rel, need: MAX_ALLIANCES };
  if (cb.threat >= THREAT_COALITION) return { ok: false, why: 'threat', rel, need: THREAT_COALITION };
  if (rel >= ALLIANCE_MIN_REL) return { ok: true, why: 'relation', rel };
  const threat = commonThreat(s, ai, from);
  if (rel >= 0 && threat >= 0) return { ok: true, why: 'commonThreat', rel, threat };
  return { ok: false, why: 'relation', rel, need: ALLIANCE_MIN_REL };
}

/** Nimmt die KI `ai` ein Bündnis mit `from` an? */
export function aiAcceptsAlliance(s: GameState, ai: number, from: number): boolean {
  return allianceAnswer(s, ai, from).ok;
}

export function formAlliance(s: GameState, a: number, b: number): boolean {
  if (!canAlly(s, a, b)) return false;
  s.alliances.push({ a, b, since: s.day });
  rebuildAccessMatrix(s);
  s.events.push({ type: 'allianceFormed', a, b });
  crestCall(s, a, b);
  return true;
}

export function breakAlliance(s: GameState, a: number, b: number, by: number, penalty: number): boolean {
  // Im selben Bund: Die Führungsmacht schließt aus, sonst tritt aus, wer kündigt (bzw. a, wenn ein Dritter es erzwingt)
  const l = leagueOf(s, a);
  if (l?.members.includes(b)) {
    leaveLeague(s, by === l.members[0] ? (by === a ? b : a) : by === b ? b : a);
    addRelation(s, a, b, penalty);
    return true;
  }
  const before = s.alliances.length;
  s.alliances = s.alliances.filter((x) => !((x.a === a && x.b === b) || (x.a === b && x.b === a)));
  if (s.alliances.length === before) return false;
  addRelation(s, a, b, penalty);
  rebuildAccessMatrix(s);
  s.events.push({ type: 'allianceBroken', a, b, by });
  return true;
}

/** Zusätzliche Bedrohung für den Angriff auf ein neutrales Land. */
export const NEUTRAL_OUTRAGE = 12;

// ---------- Kriege ----------

/** Legt einen Krieg an, ohne Bedingungen zu prüfen. */
export function openWar(s: GameState, a: number, b: number, rel?: number): War {
  const war: War = {
    a, b, start: s.day, takenA: 0, takenB: 0,
    cellsA0: s.stats[a].cells, cellsB0: s.stats[b].cells, lastOffer: s.day,
    capA0: s.countries[a].capital, capB0: s.countries[b].capital,
  };
  s.wars.push(war);
  rebuildWarMatrix(s);
  s.events.push(rel === undefined ? { type: 'war', a, b } : { type: 'war', a, b, rel });
  return war;
}

function mayJoin(s: GameState, j: number, enemy: number): boolean {
  return j !== enemy && s.countries[j].alive && !atWar(s, j, enemy) && !hasTruce(s, j, enemy) && !linked(s, j, enemy);
}

/** Wer würde b beistehen, wenn a ihm jetzt den Krieg erklärt? (Vorschau für die Oberfläche) */
export function warJoiners(s: GameState, a: number, b: number): number[] {
  return defendersOf(s, b).filter((j) => j !== a && mayJoin(s, j, a) && !staysOut(s, j, a, b) && !tooFar(s, j, a, b) && !tooWeak(s, j, a, b) && !sendsMen(s, j, b, a) && !giftsMen(s, j, b, a));
}
const CORPS_NEAR = 45, CORPS_PART = 0.08, CORPS_MEN = 0.3, GIFT_MEN = 0.3;
/** Ein kleiner oder ferner Vasall zieht nicht selbst in den Krieg seines Herrn: Er käme nie an die Front und schickt ihm lieber Männer.
 *  Die Vasallen des Spielers kämpfen eher selbst mit, wenn sie an sein Land grenzen. */
export function sendsMen(s: GameState, j: number, lord: number, foe: number): boolean {
  if (!s.cities || j === s.player || s.countries[j].overlord !== lord || s.stats[j].neighbors.includes(foe)) return false;
  const far = (x: number): boolean => cellDistance(s.countries[j].capital, s.countries[x].capital, s.W) > CORPS_NEAR;
  return s.stats[j].armyStrength < CORPS_PART * s.stats[foe].armyStrength || (far(foe) && (!s.stats[j].neighbors.includes(lord) || (lord !== s.player && !topArmy(s, j))));
}
/** Auch schwache und ferne Verbündete stehen dem Opfer nur mit Männern bei: Ihre Kriegserklärung bliebe auf dem Papier, denn gekämpft wird nie. Dem Spieler stehen alle selbst bei. */
export function giftsMen(s: GameState, j: number, friend: number, foe: number): boolean {
  if (!s.cities || s.player < 0 || friend === s.player || j === s.player || j === foe || s.countries[j].overlord === friend || s.countries[friend].overlord === j || s.stats[j].neighbors.includes(foe)) return false;
  return s.stats[j].armyStrength < JOIN_PART * s.stats[foe].armyStrength || (cellDistance(s.countries[j].capital, s.countries[foe].capital, s.W) > JOIN_NEAR && !topArmy(s, j));
}
/** Wer dem Opfer b nur Männer schickt, wenn a es angreift. */
export const warGivers = (s: GameState, a: number, b: number): number[] => defendersOf(s, b).filter((j) => j !== a && mayJoin(s, j, a) && !staysOut(s, j, a, b) && giftsMen(s, j, b, a));
const topArmy = (s: GameState, j: number): boolean => s.countries.filter((k) => k.alive && s.stats[k.id].armyStrength > s.stats[j].armyStrength).length < JOIN_BIG;
/** Die Hilfstruppen dieser Vasallen gehen in die Reserve des Lehnsherrn. */
function corps(s: GameState, lord: number, foe: number): void {
  let men = 0;
  for (const j of vassalsOf(s, lord)) {
    if (!mayJoin(s, j, foe) || !sendsMen(s, j, lord, foe)) continue;
    const n = Math.floor(Math.max(0, s.countries[j].manpower) * CORPS_MEN);
    s.countries[j].manpower -= n; men += n;
  }
  for (const j of warGivers(s, foe, lord)) {
    const n = Math.floor(Math.max(0, s.countries[j].manpower) * GIFT_MEN);
    s.countries[j].manpower -= n; men += n;
  }
  addMen(s.countries[lord], men);
  if (lord === s.player && men >= 1000) s.events.push({ type: 'corps', men, foe });
}
/** Wer weiter weg ist und nicht zu den stärksten Heeren zählt, kann in fremden Kriegen nichts ausrichten und bleibt zu Hause: Sonst wird aus
 *  einem Angriff mehrerer Länder ein Krieg jeder gegen jeden. Dem Spieler stehen alle bei, Vasallen und Lehnsherren gelten immer; für seine Partner gilt dasselbe wie für Bots. */
export const JOIN_NEAR = 120, JOIN_BIG = 12;
export function tooFar(s: GameState, j: number, a: number, b: number): boolean {
  if (!s.cities || s.player < 0 || [a, b].includes(s.player) || s.countries[j].overlord === b || s.countries[b].overlord === j) return false;
  const near = (x: number): boolean => s.stats[j].neighbors.includes(x) || cellDistance(s.countries[j].capital, s.countries[x].capital, s.W) <= JOIN_NEAR;
  return !near(a) && !near(b) && !topArmy(s, j);
}
/** Niemand zieht für einen anderen in einen Krieg, in dem er nur untergeht: wenn sein Heer neben dem des Angreifers kaum zählt oder er schon
 *  gegen mehrere kämpft. Dem Spieler stehen alle bei, Vasallen und Lehnsherren gelten immer; für seine Partner gilt dasselbe wie für Bots. */
export const JOIN_PART = 0.12, JOIN_BUSY = 2;
export function tooWeak(s: GameState, j: number, a: number, b: number): boolean {
  if (!s.cities || [a, b].includes(s.player) || s.countries[j].overlord === b || s.countries[b].overlord === j) return false;
  return s.stats[j].armyStrength < JOIN_PART * s.stats[a].armyStrength || s.wars.filter((w) => w.a === j || w.b === j).length >= JOIN_BUSY;
}
export const FRIEND_OUT = 50; // ab dieser Beziehung zieht niemand für einen Dritten gegen den Spieler in den Krieg
/** Ein Land, das den Spieler schätzt, hält sich heraus, wenn er dessen Verbündeten angreift. Vasallen und Lehnsherren stehen in der Pflicht. */
export const staysOut = (s: GameState, j: number, a: number, b: number): boolean => a === s.player && !!s.cities && s.countries[j].overlord !== b && s.countries[b].overlord !== j && relation(s, j, a) >= FRIEND_OUT;

/**
 * Folgen einer Kriegserklärung von a an b: Beziehungen, Bedrohung und Beistand.
 * Verbündete, Lehnsherr und Vasallen von b treten dem Krieg gegen a bei; Vasallen von a kämpfen für a.
 * Beitritte lösen keine weiteren Beitritte aus, damit kein Weltkrieg aus einem Grenzkonflikt wird.
 */
/** Kernfelder von `a`, die `b` hält: ein Kriegsgrund, der niemanden beunruhigt. */
export function heldCoreCells(s: GameState, a: number, b: number): number {
  let n = 0;
  for (let k = 0; k < s.landCells.length; k++) { const i = s.landCells[k]; if (s.core[i] === a && s.owner[i] === b) n++; }
  return n;
}
export function isReconquest(s: GameState, a: number, b: number): boolean {
  return heldCoreCells(s, a, b) >= RECONQUEST_MIN_CELLS;
}
// Zählung für alle Länderpaare auf einmal, gültig bis zur nächsten Grenzänderung (die KI fragt sehr oft)
const heldCache = new WeakMap<GameState, { key: number; n: Uint16Array }>();
/** Wie isReconquest, aber schnell und mit Zwischenspeicher. */
export function wantsBack(s: GameState, a: number, b: number): boolean {
  const n = s.countries.length, key = s.day; // ein Stand je Tag genügt für Entscheidungen
  let h = heldCache.get(s);
  if (!h || h.key !== key) {
    h = { key, n: h?.n ?? new Uint16Array(n * n) };
    h.n.fill(0);
    const { landCells, core, owner } = s, m = h.n;
    for (let k = 0; k < landCells.length; k++) { const i = landCells[k], c = core[i], o = owner[i]; if (c !== o && c !== NONE && o !== NONE) m[c * n + o]++; }
    heldCache.set(s, h);
  }
  return h.n[a * n + b] >= RECONQUEST_MIN_CELLS;
}

export function onWarDeclared(s: GameState, a: number, b: number, independence = false, alone = false): void {
  const helpers = alone ? [] : warJoiners(s, a, b);
  addRelation(s, a, b, REL_WAR_TARGET);
  // Wer ein Land angreift, das er selbst garantiert, bricht sein Wort
  if (guarantees(s, a, b)) revokeGuarantee(s, a, b, REL_BREAK_GUARANTEE);
  if (!independence && !isReconquest(s, a, b) && !(s.claims ?? []).some((x) => x.a === a && x.b === b) && !(a === s.player && s.scheme?.foe === b && s.scheme.done.includes('cause'))) {
    addThreat(s, a, THREAT_WAR * Math.max(0.2, 1 + mods(s, a).threat));
    for (const al of alliesOf(s, b)) addRelation(s, a, al, REL_WAR_ALLY);
    for (const n of s.stats[b].neighbors) if (n !== a) addRelation(s, a, n, REL_WAR_NEIGHBOR);
    // Ein Angriff auf Neutrale empört die Welt
    if (s.countries[b].neutral !== undefined) addThreat(s, a, NEUTRAL_OUTRAGE);
  }
  // Vor dem Beziehungsschaden bestimmt: Es zählt, wer den Angreifer am Tag davor geschätzt hat
  for (const j of helpers) {
    openWar(s, j, a).help = b;
    s.events.push({ type: 'callToArms', ally: j, helps: b, against: a });
  }
  if (s.cities && !alone) { corps(s, a, b); corps(s, b, a); }
  // Der Spieler erfährt, warum er diesmal nicht mitzieht; wer doch helfen will, erklärt dem Angreifer selbst den Krieg
  const p = s.player;
  if (!alone && p >= 0 && p !== a && !helpers.includes(p) && defendersOf(s, b).includes(p) && mayJoin(s, p, a)) s.events.push({ type: 'homeStay', ally: b, foe: a, far: tooFar(s, p, a, b) });
  for (const j of vassalsOf(s, a)) {
    if (!mayJoin(s, j, b) || sendsMen(s, j, a, b)) continue;
    openWar(s, j, b).help = a;
    s.events.push({ type: 'callToArms', ally: j, helps: a, against: b });
  }
}


/** Ein ausgeschiedenes Land verlässt alle Bündnisse; seine Vasallen werden frei. */
export function onEliminated(s: GameState, c: number): void {
  s.alliances = s.alliances.filter((x) => x.a !== c && x.b !== c);
  leaveLeague(s, c);
  if (s.guarantees) s.guarantees = s.guarantees.filter((g) => g.by !== c && g.of !== c);
  for (const k of s.countries) if (k.overlord === c) k.overlord = -1;
  s.countries[c].overlord = -1;
  rebuildAccessMatrix(s);
}

// ---------- Täglich und periodisch ----------

export function diplomacyStep(s: GameState): void {
  // Tribut der Vasallen und Abbau der Bedrohung: täglich
  for (const c of s.countries) {
    if (!c.alive) continue;
    if (c.threat > 0) c.threat = Math.max(0, c.threat - THREAT_DECAY_PER_YEAR / 365);
    if (c.overlord < 0) continue;
    const tribute = Math.max(0, s.stats[c.id].income) * RULES[ruleOf(s, c.id)].share;
    c.treasury -= tribute;
    s.countries[c.overlord].treasury += tribute;
  }
  if (s.day % DIPLO_INTERVAL === 0) {
    threatStep(s);
    relationsStep(s);
  }
}

/**
 * Bedrohung aus Wachstum: Zunahme an gehaltenem fremdem Kerngebiet seit dem letzten Durchlauf,
 * gemessen an der eigenen Größe. Netto gerechnet, damit hin und her wechselnde Frontzellen nicht zählen.
 */
function threatStep(s: GameState): void {
  noteWild(s);
  const foreign = new Float64Array(s.countries.length), weight = s.countries.map((c) => cellWeight(s, c.id));
  const held = new Float64Array(s.countries.length); // auch Kerngebiet untergegangener Länder
  const { landCells, owner, core } = s, NO = NONE, alive = Uint8Array.from(s.countries, (c) => (c.alive ? 1 : 0));
  for (let k = 0; k < landCells.length; k++) {
    const i = landCells[k], o = owner[i], c = core[i];
    if (c === o || o === NO || c === NO) continue;
    held[o] += weight[c];
    foreign[o] += alive[c] * weight[c];
  }
  for (const c of s.countries) {
    const now = Math.round(foreign[c.id]);
    const gain = c.foreignCells >= 0 ? now - c.foreignCells : 0;
    c.foreignCells = now;
    if (gain > 0 && c.alive) addThreat(s, c.id, ((THREAT_GROWTH * gain) / Math.max(50, s.stats[c.id].cells - gain)) * Math.max(0.2, 1 + mods(s, c.id).threat));
    // Wer Erobertes wieder verliert, wirkt weniger bedrohlich: so endet eine Koalition, wenn sie ihr Ziel erreicht.
    // Gezählt wird alles gehaltene fremde Kerngebiet, damit der Untergang eines Landes nicht als Verlust gilt.
    const loss = c.heldForeign !== undefined ? c.heldForeign - Math.round(held[c.id]) : 0;
    c.heldForeign = Math.round(held[c.id]);
    if (loss > 0 && c.alive && c.threat > 0) addThreat(s, c.id, -(THREAT_LOSS_FACTOR * THREAT_GROWTH * loss) / Math.max(50, s.stats[c.id].cells + loss));
  }
}

function mix(a: number, b: number): number {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Feste Grundhaltung zweier Länder (−20 … +20, in der heutigen Welt plus Bündnisblöcke, siehe blocs.ts): Freundschaften und Rivalitäten, zu denen Beziehungen zurückkehren. */
export function relBaseline(s: GameState, a: number, b: number): number {
  if (a === b) return 0;
  const lo = Math.min(a, b), hi = Math.max(a, b);
  return Math.round((mix(lo * 4099 + hi, s.relSeed ?? 0) - 0.5) * 2 * REL_BASE_SPREAD) + blocBonus(s, a, b);
}

/** Gesandte: Ein freundliches Land sucht die Nähe des Spielers, ein verfeindeter Nachbar verurteilt ihn öffentlich. */
function envoyStep(s: GameState): void {
  const p = s.player;
  if (p < 0 || !s.countries[p]?.alive) return;
  if (mix(s.day, p + 101) >= ENVOY_CHANCE) return;
  const nb = new Set(s.stats[p].neighbors);
  // Gesandte kommen aus der Nachbarschaft oder aus höchstens rund 2000 km Entfernung (Hauptstädte)
  const cap = s.countries[p].capital;
  const near = (c: number) => nb.has(c) || cellDistance(cap, s.countries[c].capital, s.W) <= ENVOY_RANGE;
  const cand: { id: number; good: boolean }[] = [];
  for (const c of s.countries) {
    if (!c.alive || c.id === p || linked(s, c.id, p) || atWar(s, c.id, p)) continue;
    const r = relation(s, c.id, p);
    if (r >= 15 && r < 60 && near(c.id)) cand.push({ id: c.id, good: true });
    else if (r <= -15 && nb.has(c.id)) cand.push({ id: c.id, good: false });
  }
  if (!cand.length) return;
  const x = cand[Math.floor(mix(s.day + 7, p) * cand.length)];
  addRelation(s, x.id, p, x.good ? REL_ENVOY : -REL_ENVOY);
  s.events.push({ type: 'envoy', from: x.id, to: p, good: x.good });
}

/** Grundhaltung aller Paare: ändert sich in einer Partie nicht und wird deshalb nur einmal gerechnet. */
const baseCache = new WeakMap<GameState['countries'], { seed: number; mode: string; m: Int8Array }>();
function baselines(s: GameState): Int8Array {
  const n = s.countries.length, seed = s.relSeed ?? 0, mode = s.settings.mode ?? '';
  let h = baseCache.get(s.countries);
  if (!h || h.seed !== seed || h.mode !== mode || h.m.length !== n * n) {
    h = { seed, mode, m: new Int8Array(n * n) };
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) h.m[a * n + b] = relBaseline(s, a, b);
    baseCache.set(s.countries, h);
  }
  return h.m;
}
function relationsStep(s: GameState): void {
  const n = s.countries.length;
  const R = s.relations;
  const alive = s.countries.map((c) => c.alive), bases = baselines(s);
  // Wer mit wem verbunden ist (wie linked), einmal für alle Paare
  const link = new Uint8Array(n * n), tie = (a: number, b: number) => { if (a >= 0 && b >= 0) { link[a * n + b] = 1; link[b * n + a] = 1; } };
  for (const c of s.countries) tie(c.id, c.overlord);
  for (const x of s.alliances) tie(x.a, x.b);
  for (const l of s.leagues ?? []) for (const a of l.members) for (const b of l.members) tie(a, b);
  // Zölle zwischen Handelspartnern (duty.ts)
  const mood = new Map<number, number>();
  for (const t of s.trades ?? []) if (t.r < 0) { const v = dutyMood(s, t.a, t.b); if (v) mood.set(Math.min(t.a, t.b) * n + Math.max(t.a, t.b), v); }
  const p = s.player;
  // Drift: Partner Richtung +50, alle anderen Richtung 0
  for (let a = 0; a < n; a++) {
    if (!alive[a]) continue;
    for (let b = a + 1; b < n; b++) {
      if (!alive[b]) continue;
      const r = R[a * n + b];
      let v = r;
      const v0 = b === p && s.countries[a].overlord === p && s.countries[a].rule ? a : a === p && s.countries[b].overlord === p && s.countries[b].rule ? b : -1;
      if (v0 >= 0) v = ruleDrift(r, ruleOf(s, v0));
      else if (link[a * n + b] === 1) v = r < 50 ? Math.min(50, r + REL_ALLY_DRIFT) : r;
      else {
        const base = bases[a * n + b] + (mood.get(a * n + b) ?? 0) + (s.pals && ((a === p && s.pals.includes(b)) || (b === p && s.pals.includes(a))) ? PAL_REL : 0);
        if (r > base) v = Math.max(base, r - REL_DECAY);
        else if (r < base) v = Math.min(base, r + REL_DECAY);
      }
      if (v !== r) { R[a * n + b] = v; R[b * n + a] = v; }
    }
  }
  // Bedrohung: Nachbarn misstrauen dem Bedroher und rücken untereinander zusammen
  for (const x of s.countries) {
    if (!x.alive || x.threat < THREAT_NOTICE) continue;
    const nbs = s.stats[x.id].neighbors.filter((k) => alive[k] && s.countries[k].overlord !== x.id);
    const hit = -Math.round(x.threat / 10);
    for (const k of nbs) addRelation(s, k, x.id, hit);
    for (let i = 0; i < nbs.length; i++)
      for (let j = i + 1; j < nbs.length; j++) addRelation(s, nbs[i], nbs[j], REL_COMMON_ENEMY);
  }
  // Gemeinsamer Kriegsgegner verbindet
  const enemies = new Map<number, number[]>();
  for (const w of s.wars) {
    (enemies.get(w.a) ?? enemies.set(w.a, []).get(w.a)!).push(w.b);
    (enemies.get(w.b) ?? enemies.set(w.b, []).get(w.b)!).push(w.a);
  }
  for (const [, side] of enemies) {
    for (let i = 0; i < side.length; i++)
      for (let j = i + 1; j < side.length; j++) addRelation(s, side[i], side[j], REL_COMMON_ENEMY);
  }
  envoyStep(s);
}
