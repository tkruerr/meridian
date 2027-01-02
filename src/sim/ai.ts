// Bot-KI: Jedes Land denkt nur jeden AI_PERIOD-ten Tag nach (verteilt), damit die KI billig bleibt.
// Haushalt in ai-economy.ts, Heerführung und Kriegsplanung in ai-war.ts, Handel und Waffen in ai-world.ts.

import { MAX_ALLIANCES, OVEREXTENSION_LIMIT, THREAT_NOTICE, TRIBUTE_POWER_RATIO, VASSAL_DEMAND_SCORE, WAR_GRACE_DAYS, overextension } from './balance';
import { annex, annexCost, canAnnex, canVassalize, aiAcceptsPeace, stillConfident, standsBy, offerPeace, orderMove, teleportHome, territoryScore, warScore } from './actions';
import { aiDiplomacy, offerDue, power, seekAlliance } from './ai-diplomacy';
import { danger, govern, raiseArmies, spend } from './ai-economy';
import { aiRest } from './rest';
import { MASTER, paramsOf, type AiParams } from './ai-params';
import { alertBy, manBorder } from './ai-alert';
import { garrison, recall } from './garrison';
import { court } from './court';
import { RIVAL_PLANS, rivalStep } from './rival';
import { askPlayer, plea } from './plea';
import { STYLES, styleOf } from './ai-style';
import { HOME, commandArmies, commandParts, dropPlan, warPlan, calmStep } from './ai-war';
import { FEUD_CHANCE } from './feud';
import { alliesOf, relation, vassalsOf } from './diplomacy';
import { rand } from './rng';
import { aiTreaty, aiTreatyParts, rumpLand } from './treaty';
import { canDemandTribute, demandTribute, tributeAnswer } from './tribute';
import { canIncite, incite, inciteCost } from './revolt';
import { canSubsidize, subsidize, subsidyCost } from './subsidy';
import { enemiesOf, findWar, standingOf } from './state';
import type { Army, GameState, War } from './types';
import { aiExtra } from './ai-world';
import { aiFront, stances } from './ai-front';
import { isFleet } from './units';

export const AI_PERIOD = 5;
const MAX_PATHS_PER_COUNTRY = 3;

/** Nur für Werkzeuge: Denkfunktion für Länder ohne Parameter (eingefrorene alte KI). */
let fallback: ((s: GameState, id: number) => void) | null = null;
export function setFallbackAi(f: typeof fallback): void { fallback = f; }

export function aiStep(s: GameState): void {
  for (const _ of aiParts(s)) { /* ohne Pause weiter */ }
}

/** Die Bots denken nacheinander; nach jedem Land ist eine Pause erlaubt. */
export function* aiParts(s: GameState): Generator<void, void> {
  if (s.cities) calmStep(s);
  for (const c of s.countries) {
    if (!c.alive || c.id === s.player) continue;
    const p = paramsOf(s, c.id);
    if ((c.id + s.day) % AI_PERIOD !== 0) {
      // Meister führen ihre Truppen im Krieg auch zwischen den Beratungen
      if (p?.tempo === 2 && (c.id + s.day) % AI_PERIOD % 2 === 0) { yield* command(s, c.id, p); yield; }
      continue;
    }
    if (p) yield* think(s, c.id, p);
    else fallback?.(s, c.id);
    yield;
  }
}

function* command(s: GameState, id: number, p: AiParams): Generator<void, void> {
  const enemies = enemiesOf(s, id);
  if (!enemies.length) return;
  if (s.cities && Math.floor((s.day + id) / AI_PERIOD) % 2 === 0) recall(s, id);
  yield* commandParts(s, id, enemies, p); yield;
  if (s.cities) aiFront(s, id, enemies, p);
}

const HARSH_AFTER = 10, HARSH_AGGR = 0.9;
/**
 * Letztes Angebot vor dem Untergang: Hat der Spieler die Unterwerfung abgelehnt, verlangt der Sieger einmal harte
 * Bedingungen (Gold, Technik, Abrüstung) und lässt ihm dafür ein Drittel des Landes. Die Angriffslustigsten verzichten darauf.
 */
function harshTerms(s: GameState, w: War, id: number): boolean {
  if (w.terms || w.lastOffer <= w.start || s.day - w.lastOffer < HARSH_AFTER || s.countries[id].aggression >= HARSH_AGGR) return false;
  if (warScore(s, w, id) < VASSAL_DEMAND_SCORE) return false;
  w.terms = true;
  if (!aiTreaty(s, id, s.player) || !w.deal) return false;
  w.deal.rump = true;
  // Wer Land zurückgibt, verlangt nicht gleichzeitig welches
  if (rumpLand(s, id).length) w.deal.list = w.deal.list.filter((c) => c !== 'border' && !c.startsWith('city'));
  return true;
}

function* think(s: GameState, id: number, p: AiParams): Generator<void, void> {
  const c = s.countries[id];
  const st = s.stats[id];
  if (s.cities) rivalStep(s, id);
  const acted = aiDiplomacy(s, id); yield;
  const enemies = enemiesOf(s, id), war = enemies.length > 0;
  if (war && c.plan) { if (enemies.includes(c.plan.target)) delete c.plan; else dropPlan(s, id); }

  // 1. Heer und Haushalt
  govern(s, id, enemies, p);
  const foe = s.cities && !war ? alertBy(s, id) : -1;
  raiseArmies(s, id, enemies, !!c.plan || foe >= 0, p); yield;
  if (foe >= 0 && c.overlord < 0 && alliesOf(s, id).length < MAX_ALLIANCES && rand(s) < 0.4) seekAlliance(s, id, foe);
  if (s.cities) aiExtra(s, id, enemies);
  spend(s, id, war, p); yield;

  // Wer nicht klar gewinnt, bittet Verbündete um Hilfe (den Spieler höchstens einmal im Jahr)
  if (war && rand(s) < 0.015) {
    const foe = enemies.find((e) => power(s, e) > 0.7 * power(s, id));
    if (foe !== undefined) for (const a of alliesOf(s, id)) if (a === s.player ? askPlayer(s, id, foe) : plea(s, id, a, foe)) break;
  }

  // 2. Kleine Machtspiele: Tribut, Aufstände, Kriegshilfe, Eingliederung
  schemes(s, id, war); yield;

  // 3. Frieden: wer verliert oder an mehreren Fronten kämpft, sucht ihn früh; wer genug hat, auch
  for (const e of enemies) {
    const w = findWar(s, id, e);
    if (w && s.cities && e === s.player && harshTerms(s, w, id)) continue;
    if (!w || !offerDue(s, w, e, 60, 60) || standsBy(s, w, id)) continue;
    const score = warScore(s, w, id), age = s.day - w.start, terr = territoryScore(w, id);
    // Fast besiegt: lieber die Unterwerfung abwarten (aiDiplomacy fordert sie), statt mit einem Stück Land zufrieden zu sein
    if (score >= VASSAL_DEMAND_SCORE && age < 500 && canVassalize(s, id, e)) continue;
    const front = enemies.length > 1 ? 0.1 : 0;
    const enough = terr >= p.peaceGoal || (age > 540 && terr > 0.05) || age > 1100;
    const losing = !stillConfident(s, w, id) && (score < p.peaceLosing + front || (age > 360 && score < 0.05) || (age > 120 && (c.weary ?? 0) > 0.5 && score < 0.25));
    if (!enough && !losing && !(age > 400 && aiAcceptsPeace(s, id, e))) continue;
    w.lastOffer = s.day;
    if (s.cities) yield* aiTreatyParts(s, id, e); else offerPeace(s, id, e);
  }

  yield;
  // 4. Krieg planen: überdehnte und müde Länder müssen erst verdauen
  const own = () => s.armies.filter((a) => a.owner === id && !isFleet(a));
  if (enemiesOf(s, id).length === 0) {
    if (s.cities) aiRest(s, id, danger(s, id), foe >= 0 || !!c.plan);
    const oe = overextension(st.cells, st.occupied);
    const agg = c.aggression * s.settings.aiAggression * Math.max(0, 1 - oe / OVEREXTENSION_LIMIT) * (1 - (c.weary ?? 0));
    if (!acted && c.overlord < 0 && s.day > WAR_GRACE_DAYS && warPlan(s, id, p, WAR_CHANCE * agg * STYLES[styleOf(s, id)].war * (c.rival !== undefined ? RIVAL_PLANS : 1) * (s.feud?.foe === id ? FEUD_CHANCE : 1))) return;
    yield;
    if (s.cities) aiFront(s, id, [], p);
    if (foe >= 0) { manBorder(s, id, foe); return; }
    // Frieden: heimkehren, wenn außerhalb des eigenen Landes
    let paths = 0;
    for (const a of own()) {
      if (paths >= MAX_PATHS_PER_COUNTRY) break;
      if (s.owner[a.cell] !== id && a.next < 0 && (a.wait ?? 0) <= s.day) {
        // Kein Weg nach Hause (Insel, Enklave): die Truppen werden heimgeholt statt alle 60 Tage teuer neu zu suchen
        if (!orderMove(s, a, c.capital, 20000)) teleportHome(s, a);
        yield;
        paths++;
      }
    }
    if (s.cities && !c.plan && Math.floor((s.day + id) / AI_PERIOD) % 6 === 0) { recall(s, id); garrison(s, id); }
    return;
  }
  if (p.tempo === 0 && Math.floor((s.day + id) / AI_PERIOD) % 4 !== 0) return; // Einsteiger: nur jedes vierte Mal
  yield* commandParts(s, id, enemiesOf(s, id), p); yield;
  if (s.cities) aiFront(s, id, enemiesOf(s, id), p);
}

export const WAR_CHANCE = 0.006; // je Nachdenken, mal Angriffslust

function schemes(s: GameState, id: number, war: boolean): void {
  const c = s.countries[id], st = s.stats[id];
  // Schwache Nachbarn zur Kasse bitten
  if (!war && rand(s) < 0.003 * c.aggression * s.settings.aiAggression) {
    for (const n of st.neighbors) {
      if (canDemandTribute(s, id, n) && tributeAnswer(s, id, n).ratio < TRIBUTE_POWER_RATIO * 0.8 && relation(s, id, n) < 20) { demandTribute(s, id, n); break; }
    }
  }
  // Reiche Länder schüren Aufstände beim Erzfeind
  if (rand(s) < 0.003 * STYLES[styleOf(s, id)].spy && c.treasury > 3 * inciteCost(s, id)) {
    for (const n of st.neighbors) if (relation(s, id, n) <= (n === c.rival ? -20 : -40) && canIncite(s, id, n)) { incite(s, id, n); break; }
  }
  if (war) return;
  if (s.cities && c.rival !== undefined && rand(s) < 0.02) court(s, id);
  // Reiche Länder helfen mit Gold: Verbündeten, die allein Krieg führen, und als Stellvertreter
  // jedem, der gegen einen bedrohlichen, verhassten Nachbarn kämpft (bremst Großreiche ohne eigenen Krieg)
  if (rand(s) < 0.01 && c.treasury > 3 * subsidyCost(s, id)) {
    const cands = alliesOf(s, id);
    for (const n of st.neighbors) {
      if (n !== c.rival && (s.countries[n].threat < THREAT_NOTICE || relation(s, id, n) > -30)) continue;
      for (const e of enemiesOf(s, n)) if (e !== id) cands.push(e);
    }
    for (const a of cands) if (canSubsidize(s, id, a)) { subsidize(s, id, a); break; }
  }
  // Langjährige Vasallen eingliedern, sobald das Gold reicht
  for (const v of vassalsOf(s, id)) {
    if (v !== s.player && s.stats[v].cells * 2 < st.cells && canAnnex(s, id, v) && c.treasury > 1.5 * annexCost(s, v) && rand(s) < 0.02) { annex(s, id, v); break; }
  }
}

/**
 * Armeen des Spielers, denen er nichts befohlen hat: Sie schlagen gemeinsam Eindringlinge und holen eigenes Land zurück
 * (guard) oder greifen auch an (attack). „Halten“ und Kaserne gelten als Befehl, ein Marsch des Spielers sowieso.
 */
function standingStep(s: GameState, p: number, enemies: number[]): void {
  const mode = standingOf(s);
  if (!s.cities || mode === 'near' || !enemies.length) { for (const a of s.armies) if (a.led) delete a.led; return; }
  const free = (a: Army): boolean => a.owner === p && !a.auto && !isFleet(a) && !a.rest && (a.stance !== 'hold' || !!a.ownStance) && (a.led || (a.next < 0 && !a.path.length && !a.siege))
    && (mode === 'attack' || !!a.led || s.owner[a.cell] === p || s.core[a.cell] === p);
  const list = new Set(s.armies.filter(free));
  if (!list.size) return;
  commandArmies(s, p, enemies, MASTER, (a) => list.has(a), mode === 'attack' ? undefined : HOME);
  for (const a of list) if (a.next >= 0 || a.path.length) a.led = true; else delete a.led;
}
/** Führt der Armeeminister das Heer, verlegt er alle, denen du nicht „Halten“ befohlen hast; sonst nur die selbstständigen. */
const staffArmy = (s: GameState) => (a: Army): boolean => !!a.auto || (!!s.deputy?.on.includes('army') && !a.rest && (a.stance !== 'hold' || !!a.ownStance));
/**
 * Frieden: Armeen des Spielers, die selbst gehandelt haben, kommen aus fremdem Land und vom Meer zurück, wie bei den Bots.
 * Sonst stünden sie beim nächsten Krieg noch auf der anderen Seite der Welt. Wer im Gastland eines Stützpunkts steht, bleibt.
 */
function homeStep(s: GameState, p: number): void {
  const cap = s.countries[p].capital;
  if (s.owner[cap] !== p) return;
  const mine = staffArmy(s);
  let paths = 0;
  for (const a of s.armies) {
    const o = s.owner[a.cell];
    if (a.owner !== p || !(mine(a) || a.led) || isFleet(a) || o === p || a.next >= 0 || a.path.length || s.bases?.some((b) => b.host === o)) continue;
    if (!orderMove(s, a, cap, 20000)) teleportHome(s, a);
    if (++paths >= MAX_PATHS_PER_COUNTRY) return;
  }
  if (s.day % 20 < 2) garrison(s, p, mine);
}
/** Handelt die Armee gerade nach dem Dauerbefehl, oder wartet sie auf ihn? */
const waits = (s: GameState, a: Army): boolean => !!a.led || (s.standing !== 'near' && !a.rest && !a.siege && a.next < 0 && !a.path.length);
/** Wie viele Armeen gerade ohne Befehl des Spielers handeln. */
export const ledArmies = (s: GameState): number => s.armies.reduce((n, a) => n + (a.owner === s.player && a.led ? 1 : 0), 0);

/**
 * Selbstständiges Vorrücken für Spielerarmeen („auto“): dasselbe Oberkommando wie bei den Bots, aber nur für die
 * freigegebenen Armeen. Armeen mit Schwerpunkt greifen nur dieses Land an (und Feinde im eigenen Land).
 */
export function autoStep(s: GameState): void {
  const p = s.player;
  if (p < 0 || !s.countries[p].alive || (s.day + p) % AI_PERIOD % 2) return;
  const enemies = enemiesOf(s, p);
  if (s.cities && !enemies.length) homeStep(s, p);
  if (s.cities) recall(s, p, staffArmy(s));
  standingStep(s, p, enemies);
  for (const a of s.armies) if (a.ownStance && a.owner === p && (!(a.auto || waits(s, a)) || !enemies.length)) { delete a.stance; delete a.ownStance; }
  if (enemies.length === 0) return;
  // Auch wer nach dem Dauerbefehl handelt, wählt seine Haltung, solange der Spieler keine vorgibt
  if (s.cities) { const led = s.armies.filter((a) => a.owner === p && !a.auto && !isFleet(a) && waits(s, a) && (!a.stance || a.ownStance)); stances(s, p, led, MASTER); for (const a of led) if (a.stance) a.ownStance = true; else delete a.ownStance; }
  const groups = new Set<number | undefined>();
  for (const a of s.armies) {
    if (a.owner !== p || !a.auto || isFleet(a)) continue;
    // Der Schwerpunkt endet mit dem Krieg gegen dieses Land
    if (a.focus !== undefined && !enemies.includes(a.focus)) delete a.focus;
    groups.add(a.focus);
  }
  for (const f of groups) commandArmies(s, p, enemies, MASTER, (a) => !!a.auto && a.focus === f, f);
  // Auch die Haltung wählen sie selbst, solange der Spieler keine vorgibt
  if (!s.cities) return;
  const free = s.armies.filter((a) => a.owner === p && a.auto && !isFleet(a) && (!a.stance || a.ownStance));
  stances(s, p, free, MASTER);
  for (const a of free) if (a.stance) a.ownStance = true; else delete a.ownStance;
}
