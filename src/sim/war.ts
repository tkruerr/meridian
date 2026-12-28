// Bewegung, Kampf und Eroberung – alles, was Armeen pro Spieltag tun.

import {
  CAPITAL_LOOT,
  LOOT_DAYS,
  CAPTURE_RADIUS,
  DEFEND_RADIUS,
  DAMAGE_RATE,
  DEFENDER_BONUS,
  FLIP_NEIGHBORS,
  GUARD_RADIUS,
  MIN_ARMY,
  MORALE_LOSS_FACTOR,
  RECOVER_MORALE,
  RETREAT_SPEED_BONUS,
  SIEGE_DAYS_BASE,
  PROJECT_FORTRESS_SIEGE,
  SIEGE_DAYS_PER_LOG_POP,
  SPEED_HOSTILE,
  SPEED_LAND,
  SPEED_SEA, ROUT_LOSS, RETREAT_DAMAGE, RETREAT_SEARCH, FLANK_BONUS, LANDING_PENALTY } from './balance';
import { homePort, orderMove, teleportHome } from './actions';
import { linked } from './diplomacy';
import { DIRS8, cellDistance, neighbor } from './grid';
import { navalOf, PathFinder } from './path';
import { gateAt } from './strait';
import { paramsOf } from './ai-params';
import { landed } from './beach';
import { stormHit, stormSpeed } from './storm';
import { frostCover, frostHit, frostSpeed } from './frost';
import { wallCover, walled, wallEnter, wallSlow } from './wall';
import { fortAt, onCityTaken } from './cities';
import { hidden, spring, isCut, routMorale } from './front';
import { loreBonus, noteBreach, noteFallen, noteVictory } from './legend';
import { bump } from './counters';
import { noteBattle, noteLoss } from './aftermath';
import { noteCaptive } from './captive';
import { mods } from './mods';
import { depotFactor } from './role';
import { attackFactor, COMBINED_ARMS, damageTaken, genBonus, isFleet, matchup, speedFactor, unit, XP_PER_DAY } from './units';
import { atWar, findWar, isCore } from './state';
import { NONE as NO_ONE, type Army, type GameState } from './types';

const NONE = NO_ONE; // lokal: in den Schleifen über alle Zellen ist ein importierter Wert im Testlauf spürbar langsamer

/** Befreit ein Verbündeter, Vasall oder Lehnsherr Heimatland eines Freundes vom gemeinsamen Feind, gehört es gleich wieder dem Freund. Früher
 *  behielten Helfer es für immer, und wer mit Freunden gewann, hatte danach weniger Land als vorher.
 *  Nur wo der Spieler beteiligt ist: Zwischen Bots gab es damit in drei Probewelten ein Viertel weniger Kriege, weil alte Rechnungen fehlen. */
export function freedFor(s: GameState, cell: number, by: number): number {
  const home = s.core[cell], prev = s.owner[cell];
  return s.cities && (home === s.player || by === s.player) && home !== by && home !== prev && prev !== NONE && s.countries[home]?.alive && atWar(s, home, prev) && linked(s, home, by) ? home : by;
}
/** Übergibt eine Zelle an einen neuen Besitzer und führt die Kriegsbilanz. */
export function captureCell(s: GameState, cell: number, hand: number): void {
  const prev = s.owner[cell], by = freedFor(s, cell, hand);
  if (prev === by || s.terrain[cell] === 0) return;
  s.owner[cell] = by;
  if (s.settled) s.settled[cell] = 0;
  s.ownerVersion++;
  if (prev === NONE) return;
  if (hand === s.player) bump(s, 'cells');
  onCityTaken(s, cell, prev, by);
  const war = findWar(s, by, prev);
  if (war) {
    if (war.a === by) war.takenA++;
    else war.takenB++;
    war.hot = s.day;
  }
  const loser = s.countries[prev];
  if (loser.capital === cell) {
    // Ein gehorteter Staatsschatz macht den Eroberer reich, aber nicht für zehn Jahre sorgenfrei
    const loot = Math.max(0, Math.min(loser.treasury * CAPITAL_LOOT, s.cities ? LOOT_DAYS * Math.max(0.05, s.stats[by].income) : Infinity));
    loser.treasury -= loot;
    s.countries[by].treasury += loot;
    if (loser.capitalName !== null) s.events.push({ type: 'capital', country: prev, by, cell }); // nur die ursprüngliche Hauptstadt melden
    relocateCapital(s, prev);
  }
}

/** Verlegt die Hauptstadt in die nächstgelegene eigene Zelle (bevorzugt Kerngebiet). */
export function relocateCapital(s: GameState, c: number): void {
  const country = s.countries[c];
  const old = country.capital;
  const W = s.W;
  const ox = old % W, oy = Math.floor(old / W);
  let best = -1, bestD = Infinity;
  for (let k = 0; k < s.landCells.length; k++) {
    const i = s.landCells[k];
    if (s.owner[i] !== c) continue;
    let dx = Math.abs((i % W) - ox);
    if (dx > W / 2) dx = W - dx;
    const dy = Math.floor(i / W) - oy;
    const d = dx * dx + dy * dy + (isCore(s, i, c) ? 0 : 400);
    if (d < bestD) { bestD = d; best = i; }
  }
  if (best >= 0) {
    country.capital = best;
    country.capitalName = null;
  }
}

export const TRAIN_YEAR = 1860, TRAIN_MIN = 6, TRAIN_FOE = 8, TRAIN_SPEED = 1.8, TRAIN_FAST = 2.6;
/** Bahnfahrt: Auf längeren Wegen durchs eigene Kernland, weit weg vom Feind, steigen Truppen in den Zug. Schnellbahnen machen ihn noch schneller. */
export function byTrain(s: GameState, a: Army): boolean {
  if (!s.cities || a.next < 0 || a.path.length + 1 < TRAIN_MIN || a.retreating || a.battle || isFleet(a) || Number(s.startDate.slice(0, 4)) + s.day / 365 < TRAIN_YEAR) return false;
  for (const c of [a.cell, a.next]) if (s.terrain[c] === 0 || s.owner[c] !== a.owner || !isCore(s, c, a.owner)) return false;
  return !s.wars.some((w) => w.a === a.owner || w.b === a.owner) || !s.armies.some((b) => b.kind !== 'fleet' && cellDistance(a.cell, b.cell, s.W) <= TRAIN_FOE && atWar(s, a.owner, b.owner));
}
export const LINER_MIN = 10, LINER_FOE = 6, LINER_SPEED = 2.2;
/** Hohe See: Weit vom Ziel und ohne feindliche Flotte in der Nähe fahren Schiffe mit voller Kraft. Die letzten Felder vor der Küste geht es vorsichtig weiter. */
export function fullSteam(s: GameState, a: Army): boolean {
  if (!s.cities || a.next < 0 || a.path.length + 1 <= LINER_MIN || a.retreating || a.battle || s.terrain[a.cell] !== 0 || s.terrain[a.next] !== 0 || Number(s.startDate.slice(0, 4)) + s.day / 365 < TRAIN_YEAR) return false;
  return !s.wars.some((w) => w.a === a.owner || w.b === a.owner) || !s.armies.some((b) => b.kind === 'fleet' && cellDistance(a.cell, b.cell, s.W) <= LINER_FOE && atWar(s, a.owner, b.owner));
}
/** Ungefähre Fahrzeit für so viele Felder übers Meer. */
export const sailDays = (cells: number): number => (Math.min(cells, LINER_MIN) + Math.max(0, cells - LINER_MIN) / LINER_SPEED) / SPEED_SEA;
export const trainSpeed = (s: GameState, a: Army): number => (byTrain(s, a) ? (s.countries[a.owner].techs?.includes('rail') ? TRAIN_FAST : TRAIN_SPEED) : 1);
export function speedOf(s: GameState, a: Army, taken = false): number {
  const sea = s.terrain[a.next] === 0 || s.terrain[a.cell] === 0;
  if (sea) return stormSpeed(s, a) * SPEED_SEA * (fullSteam(s, a) ? LINER_SPEED : 1) * (a.retreating ? RETREAT_SPEED_BONUS : 1) * (isFleet(a) ? speedFactor(s, a, false) : 1);
  if (a.retreating) return stormSpeed(s, a) * SPEED_LAND * RETREAT_SPEED_BONUS * speedFactor(s, a, false);
  // In Feindesland muss jede Zelle erst besetzt werden – das kostet Zeit.
  const hostile = !taken && atWar(s, a.owner, s.owner[a.next]);
  return (hostile ? SPEED_HOSTILE : SPEED_LAND) * speedFactor(s, a, hostile) * (hostile ? wallSlow(s, a) : trainSpeed(s, a)) * frostSpeed(s, a) * stormSpeed(s, a);
}

/** Reine Auskunft für die Anzeige: Tage bis zum Ziel, wenn nichts dazwischenkommt, und ob der Weg durch Feindesland führt. */
export function marchDays(s: GameState, a: Army): { days: number; to: number; hostile: boolean } | null {
  if (a.next < 0) return null;
  const way = [a.next, ...a.path];
  let days = 0, cell = a.cell, hostile = false;
  for (let i = 0; i < way.length; i++) {
    const c = way[i], foe = s.terrain[c] !== 0 && atWar(s, a.owner, s.owner[c]);
    // Offenes Feindesland nimmt die Armee schon von der Nachbarzelle aus ein, siehe occupyAround; dort bremst es sie nicht mehr
    const taken = i > 0 && foe && s.terrain[cell] !== 0 && s.countries[s.owner[c]].capital !== c && !isGuarded(s, c) && !fortAt(s, c) && !walled(s, c);
    days += (i ? 1 : 1 - a.progress) / Math.max(0.01, speedOf(s, { ...a, cell, next: c, path: way.slice(i + 1) }, taken));
    hostile ||= foe;
    cell = way[i];
  }
  return { days: Math.max(1, Math.ceil(days)), to: cell, hostile };
}

// Kontrollzonen: Für jede Zelle merken wir, ob eine (nicht fliehende) Armee ihres Besitzers
// im Umkreis von GUARD_RADIUS steht. Solche Zellen können weder besetzt noch umgeklappt werden –
// wer Land will, muss erst die Armee schlagen. Die Werte gelten für den aktuellen Spieltag.
let guardStamp = new Int32Array(0);
let guardOwner = new Uint16Array(0);
let guardTick = 0;

export function updateGuard(s: GameState): void {
  const N = s.W * s.H;
  if (guardStamp.length !== N) {
    guardStamp = new Int32Array(N);
    guardOwner = new Uint16Array(N);
  }
  guardTick++;
  if (s.wars.length === 0) return;
  const { W, H } = s;
  const fighting = new Uint8Array(s.countries.length);
  for (const w of s.wars) { fighting[w.a] = 1; fighting[w.b] = 1; }
  for (const a of s.armies) {
    if (a.retreating || a.kind === 'fleet' || !fighting[a.owner]) continue; // ohne Krieg wird ohnehin nichts erobert
    for (let dy = -GUARD_RADIUS; dy <= GUARD_RADIUS; dy++) {
      for (let dx = -GUARD_RADIUS; dx <= GUARD_RADIUS; dx++) {
        const c = neighbor(a.cell, dx, dy, W, H);
        if (c < 0 || s.owner[c] !== a.owner) continue;
        guardStamp[c] = guardTick;
        guardOwner[c] = a.owner;
      }
    }
  }
}

/** Steht eine Armee des Besitzers in der Nähe dieser Zelle? */
export function isGuarded(s: GameState, cell: number): boolean {
  return guardStamp.length === s.W * s.H && guardStamp[cell] === guardTick && guardOwner[cell] === s.owner[cell];
}

export function siegeDays(s: GameState, c: number): number {
  const fort = s.countries[c].projects?.includes('fortress') ? PROJECT_FORTRESS_SIEGE : 1;
  return Math.round((SIEGE_DAYS_BASE + SIEGE_DAYS_PER_LOG_POP * Math.log2(1 + s.stats[c].pop / 1e6)) * fort * (1 + 0.2 * fortAt(s, s.countries[c].capital)));
}
export const FORT_SIEGE_DAYS = 12; // je Festungsstufe einer Stadt, die nicht Hauptstadt ist
/** So viele Tage Belagerung hält diese Zelle stand (0: fällt im Vorbeimarsch). */
export function siegeNeed(s: GameState, cell: number): number {
  const o = s.owner[cell];
  if (o === NONE) return 0;
  return s.countries[o].capital === cell ? siegeDays(s, o) : FORT_SIEGE_DAYS * fortAt(s, cell);
}

/** Fortschritt einer Belagerung je Tag. */
const siegeRate = (s: GameState, a: Army): number => unit(a).siege * (1 + mods(s, a.owner).siege + genBonus(a, 'siege') + loreBonus(a, 'breach'));
/** Hauptstadt oder Festungsstadt, die diese Armee von hier aus belagern kann, sonst -1. held: auch solche mit Verteidigern in der Nähe. */
function siegeTarget(s: GameState, a: Army, held: boolean): number {
  if (s.terrain[a.cell] === 0) return -1;
  let target = -1;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const c = neighbor(a.cell, dx, dy, s.W, s.H);
      if (c < 0) continue;
      const o = s.owner[c];
      if (o === NONE || o === a.owner || !atWar(s, a.owner, o) || (s.countries[o].capital !== c && !fortAt(s, c))) continue;
      if (!held && isGuarded(s, c)) continue; // Verteidiger in der Nähe verhindern den Beginn, Entsatz muss angreifen
      if (target < 0 || s.countries[o].capital === c) target = c; // die Hauptstadt geht vor
    }
  }
  return target;
}
export interface SiegeInfo { cell: number; /** Tage, die es insgesamt dauert und noch fehlen. */ total: number; left: number; /** Was den Beginn verhindert. */ block: '' | 'guard' | 'march' }
/** Auskunft über die Belagerung dieser Armee; null, wenn neben ihr nichts zu belagern ist. Ändert nichts am Spielstand. */
export function siegeInfo(s: GameState, a: Army): SiegeInfo | null {
  if (a.retreating || isFleet(a)) return null;
  const free = siegeTarget(s, a, !!a.siege), cell = free >= 0 ? free : siegeTarget(s, a, true);
  if (cell < 0) return null;
  const rate = Math.max(0.05, siegeRate(s, a)), need = siegeNeed(s, cell);
  return { cell, total: Math.ceil(need / rate), left: Math.max(1, Math.ceil((need - (a.siege ?? 0)) / rate)), block: a.next >= 0 ? 'march' : free < 0 || (a.battle && !a.siege) ? 'guard' : '' };
}

/**
 * Belagerung: Eine Hauptstadt fällt nicht im Vorbeimarsch. Eine Armee muss neben oder auf ihr stehen,
 * ohne dass Verteidiger in der Nähe sind, bis die Belagerungszeit um ist. Entsatzangriffe halten sie
 * nicht auf, solange der Belagerer standhält; Abziehen oder Rückzug beendet sie.
 */
export function siegeStep(s: GameState): void {
  const fighting = new Uint8Array(s.countries.length);
  for (const w of s.wars) { fighting[w.a] = 1; fighting[w.b] = 1; }
  for (const a of s.armies) {
    // Eine laufende Belagerung geht auch während Kämpfen weiter, solange der Belagerer standhält.
    const target = fighting[a.owner] && !a.retreating && (!a.battle || a.siege) && a.next < 0 ? siegeTarget(s, a, !!a.siege) : -1;
    if (target < 0) {
      if (a.siege !== undefined) delete a.siege;
      continue;
    }
    a.siege = (a.siege ?? 0) + siegeRate(s, a);
    if (a.siege >= siegeNeed(s, target)) {
      delete a.siege;
      noteBreach(s, a);
      captureCell(s, target, a.owner);
    }
  }
}

/** Armeen bewegen sich entlang ihres Weges. Armeen im Kampf stehen still (außer beim Rückzug). */
export function moveStep(s: GameState): void {
  updateGuard(s);
  for (const a of s.armies) {
    if (a.next < 0) continue;
    if ((a.battle || a.rest) && !a.retreating) continue;
    if (!PathFinder.passable(s, a.next, isFleet(a) ? navalOf(a.owner) : a.owner)) {
      a.next = -1; a.path = []; a.progress = 0;
      continue;
    }
    a.progress += speedOf(s, a);
    while (a.progress >= 1 && a.next >= 0) {
      a.progress -= 1;
      a.cell = a.next;
      if (!a.retreating) { wallEnter(s, a); occupyAround(s, a); }
      const nx = a.path.shift();
      a.next = nx === undefined ? -1 : nx;
      if (a.next >= 0 && !PathFinder.passable(s, a.next, isFleet(a) ? navalOf(a.owner) : a.owner)) {
        a.next = -1; a.path = [];
      }
    }
    if (a.next < 0) {
      a.progress = 0;
      if (a.retreating && (s.owner[a.cell] === a.owner || isFleet(a))) a.retreating = false;
    }
  }
}

/**
 * Heimatverteidigung: Eine Armee ohne Befehl, die im eigenen Land steht, greift feindliche Armeen an,
 * die im Umkreis von DEFEND_RADIUS in ihr Kerngebiet eingedrungen sind (Belagerer der Hauptstadt
 * immer). Ist kein Feind in der Nähe, befreit sie besetztes Kerngebiet in diesem Umkreis.
 * Gilt für den Spieler; KI-Länder führt das Oberkommando in ai-war.ts. Ein eigener Befehl hat immer Vorrang.
 */
export function defendStep(s: GameState): void {
  if (s.wars.length === 0) return;
  const { W, H } = s;
  const n = s.countries.length;
  const fighting = new Uint8Array(n);
  for (const w of s.wars) { fighting[w.a] = 1; fighting[w.b] = 1; }
  // Eindringlinge je Land vorab sammeln, damit nicht jede Armee alle Armeen durchsucht
  const intruders = new Map<number, Army[]>();
  for (const b of s.armies) {
    const victim = s.core[b.cell];
    if (victim === NONE || victim === b.owner || !atWar(s, victim, b.owner)) continue;
    let l = intruders.get(victim);
    if (!l) intruders.set(victim, (l = []));
    l.push(b);
  }
  for (const a of s.armies) {
    if (!fighting[a.owner] || (a.owner !== s.player && paramsOf(s, a.owner)) || a.next >= 0 || a.retreating || a.battle || a.morale < 0.6) continue;
    if (a.owner === s.player && (a.auto || (s.cities && s.standing !== 'near'))) continue; // führt das Oberkommando (autoStep)
    if (a.stance === 'hold' && a.owner === s.player) continue; // „Halten“ heißt für den Spieler: Stellung nicht verlassen
    if ((a.wait ?? 0) > s.day) continue;
    if (s.owner[a.cell] !== a.owner || s.terrain[a.cell] === 0) continue;
    const capital = s.countries[a.owner].capital;
    let target = -1, bestD = DEFEND_RADIUS + 0.5;
    for (const b of intruders.get(a.owner) ?? []) {
      const d = b.siege ? 0 : cellDistance(a.cell, b.cell, W);
      if (d < bestD || (b.siege && cellDistance(b.cell, capital, W) < 2)) { bestD = d; target = b.cell; }
    }
    if (target < 0) {
      // besetztes Kerngebiet in der Nähe befreien (nächste Zelle)
      for (let r = 1; r <= DEFEND_RADIUS && target < 0; r++) {
        for (let dy = -r; dy <= r && target < 0; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
            const c = neighbor(a.cell, dx, dy, W, H);
            if (c < 0 || s.core[c] !== a.owner) continue;
            const o = s.owner[c];
            if (o !== a.owner && o !== NONE && atWar(s, a.owner, o)) { target = c; break; }
          }
        }
      }
    }
    if (target >= 0 && target !== a.cell && !orderMove(s, a, target, 3000)) a.wait = s.day + 30;
  }
}

/**
 * Eine vorrückende Armee besetzt feindliche Zellen in ihrer Umgebung – außer Hauptstädten
 * (die werden belagert) und Zellen, die eine gegnerische Armee schützt.
 */
export function occupyAround(s: GameState, a: Army): void {
  if (s.terrain[a.cell] === 0 || isFleet(a)) return;
  const { W, H } = s, here = s.owner[a.cell];
  if (gateAt(s, a.cell) && here !== NONE && here !== a.owner && !atWar(s, a.owner, here)) return; // nur auf der Durchfahrt
  for (let dy = -CAPTURE_RADIUS; dy <= CAPTURE_RADIUS; dy++) {
    for (let dx = -CAPTURE_RADIUS; dx <= CAPTURE_RADIUS; dx++) {
      const c = neighbor(a.cell, dx, dy, W, H);
      if (c < 0 || s.terrain[c] === 0) continue;
      const o = s.owner[c];
      if (o === a.owner) continue;
      if (o === NONE) { captureCell(s, c, a.owner); continue; }
      if (!atWar(s, a.owner, o) || s.countries[o].capital === c || isGuarded(s, c) || fortAt(s, c) || (c !== a.cell && walled(s, c))) continue;
      captureCell(s, c, a.owner);
    }
  }
}

/**
 * Kampf: Armeen verfeindeter Länder, die auf derselben oder einer benachbarten Zelle stehen,
 * kämpfen. Schaden hängt von Stärke, Technik, Moral und Verteidigerbonus ab.
 */
export function battleStep(s: GameState): void {
  const { W, H } = s;
  const byCell = new Map<number, Army[]>();
  for (const a of s.armies) {
    a.battle = false;
    let l = byCell.get(a.cell);
    if (!l) byCell.set(a.cell, (l = []));
    l.push(a);
  }
  const dmg = new Map<Army, number>();
  const mainFoe = new Map<Army, Army>(); // stärkster Gegner, der diese Armee angreift
  const fromCells = new Map<Army, Set<number>>(); // aus wie vielen Richtungen eine Armee angegriffen wird
  const fighting = new Uint8Array(s.countries.length);
  for (const w of s.wars) { fighting[w.a] = 1; fighting[w.b] = 1; }
  for (const a of s.armies) {
    if (a.retreating || !fighting[a.owner]) continue;
    const foes: Army[] = [];
    for (let k = -1; k < DIRS8.length; k++) {
      const c = k < 0 ? a.cell : neighbor(a.cell, DIRS8[k][0], DIRS8[k][1], W, H);
      if (c < 0) continue;
      const l = byCell.get(c);
      if (l) for (const b of l) if (b.owner !== a.owner && atWar(s, a.owner, b.owner)) foes.push(b);
    }
    if (foes.length === 0) continue;
    a.battle = true;
    if (hidden(a)) spring(s, a, foes);
    const c = s.countries[a.owner];
    const defending = isCore(s, a.cell, a.owner) ? DEFENDER_BONUS : 1;
    const landing = s.terrain[a.cell] === 0 && !isFleet(a) && !landed(s, a) ? LANDING_PENALTY : 1;
    const out = a.strength * DAMAGE_RATE * c.tech * (0.4 + 0.6 * a.morale) * defending * landing * attackFactor(s, a) * frostHit(s, a) * stormHit(s, a) * (hasOtherArm(s, a, byCell) ? 1 + COMBINED_ARMS : 1);
    if (s.cities) {
      a.xp = Math.min(1, (a.xp ?? 0) + XP_PER_DAY);
      if (a.gen) a.gen.xp++;
    }
    const total = foes.reduce((x, f) => x + f.strength, 0);
    for (const f of foes) {
      f.battle = true;
      // Fliehende lösen sich vom Feind: sie erleiden nur noch einen Teil des Schadens
      dmg.set(f, (dmg.get(f) ?? 0) + ((out * f.strength) / total) * (f.retreating ? RETREAT_DAMAGE : 1) * matchup(s, a, f));
      let fc = fromCells.get(f);
      if (!fc) fromCells.set(f, (fc = new Set()));
      fc.add(a.cell);
      const m = mainFoe.get(f);
      if (!m || a.strength > m.strength) mainFoe.set(f, a);
    }
  }
  for (const [a, d0] of dmg) {
    // Umfassung: aus mehreren Richtungen angegriffen zu werden, kostet mehr
    const dirs = fromCells.get(a)?.size ?? 1;
    const d = d0 * (1 + Math.min(2, dirs - 1) * FLANK_BONUS) * damageTaken(s, a) * (1 - FORT_COVER * nearFort(s, a)) * wallCover(s, a) * frostCover(s, a);
    const loss = Math.min(a.strength, d);
    a.morale = Math.max(0, a.morale - (loss / Math.max(1, a.strength)) * MORALE_LOSS_FACTOR * (1 - genBonus(a, 'morale')) * (1 - loreBonus(a, 'lion')));
    a.strength -= loss;
    const by = mainFoe.get(a);
    if (by && (a.owner === s.player || by.owner === s.player)) noteLoss(s, a.owner, by.owner, loss);
  }
  // Moral erholt sich außerhalb des Kampfes, schneller im eigenen Land.
  for (const a of s.armies) {
    if (a.battle) continue;
    const home = s.owner[a.cell] === a.owner || isFleet(a);
    a.morale = Math.min(1, a.morale + (home ? 0.04 : 0.015) * depotFactor(s, a) * (a.sup ?? 1));
  }
  // Rückzug bei gebrochener Moral
  for (const a of s.armies) {
    if (!a.retreating && a.battle && a.morale < routMorale(a) && a.strength >= MIN_ARMY && (a.wait ?? 0) <= s.day) {
      // Geschlagen: Verfolgung kostet Truppen, dann Rückzug weg vom Feind
      const lost = a.strength * ROUT_LOSS;
      a.strength -= lost;
      const w = mainFoe.get(a);
      const fight = w && findWar(s, a.owner, w.owner);
      if (fight) fight.hot = s.day;
      if (w && w.owner === s.player) { bump(s, 'battles'); noteVictory(s, a); }
      if (w && (a.owner === s.player || w.owner === s.player)) { noteLoss(s, a.owner, w.owner, lost); noteBattle(s, w.owner, a.owner); }
      if (w && (a.owner === s.player || w.owner === s.player)) s.events.push({ type: 'battle', winner: w.owner, loser: a.owner, cell: a.cell, lost: Math.round(lost) });
      startRetreat(s, a);
    }
    if (a.retreating && a.morale >= RECOVER_MORALE && (s.owner[a.cell] === a.owner || isFleet(a))) a.retreating = false;
  }
  // Vernichtete Armeen entfernen
  s.armies = s.armies.filter((a) => {
    if (a.strength >= MIN_ARMY) return true;
    noteCaptive(s, a, mainFoe.get(a)?.owner ?? -1);
    noteFallen(s, a, mainFoe.get(a)?.owner ?? -1);
    s.events.push({ type: 'armyDestroyed', owner: a.owner, armyId: a.id });
    return false;
  });
}

export const FORT_COVER = 0.12; // je Festungsstufe weniger Schaden für Verteidiger in oder neben der Stadt
export function nearFort(s: GameState, a: Army): number {
  if (!s.cities || isFleet(a)) return 0;
  let best = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const c = neighbor(a.cell, dx, dy, s.W, s.H);
    if (c >= 0 && s.owner[c] === a.owner) best = Math.max(best, fortAt(s, c));
  }
  return best;
}
/** Steht eine eigene Landarmee anderer Gattung auf derselben oder einer Nachbarzelle? */
export function hasOtherArm(s: GameState, a: Army, byCell: Map<number, Army[]>): boolean {
  if (!s.cities || isFleet(a)) return false;
  for (let k = -1; k < DIRS8.length; k++) {
    const c = k < 0 ? a.cell : neighbor(a.cell, DIRS8[k][0], DIRS8[k][1], s.W, s.H);
    for (const b of byCell.get(c) ?? []) if (b.owner === a.owner && !isFleet(b) && (b.kind ?? 'inf') !== (a.kind ?? 'inf')) return true;
  }
  return false;
}

export function startRetreat(s: GameState, a: Army): void {
  a.retreating = true;
  a.next = -1;
  a.path = [];
  a.progress = 0;
  if (isFleet(a)) {
    const port = homePort(s, a.owner, a.cell);
    if (port < 0 || port === a.cell || !orderMove(s, a, port, 20000)) { a.retreating = false; a.wait = s.day + 10; }
    return;
  }
  const safe = retreatCell(s, a);
  if (safe >= 0 && orderMove(s, a, safe, 4000)) return;
  const cap = s.countries[a.owner].capital;
  if (cap !== a.cell && !foeNear(s, a.owner, cap, 2) && orderMove(s, a, cap, 4000)) return;
  // Kein sicherer Ort erreichbar (eingeschlossen, Hauptstadt belagert): letztes Gefecht statt endloser Flucht
  // (eine Weile nicht erneut nach einem Fluchtweg suchen, das kostet sonst jeden Tag Rechenzeit)
  if (s.owner[a.cell] === a.owner || isCut(a)) { a.retreating = false; a.wait = s.day + 10; return; }
  teleportHome(s, a);
}

/** Feindliche Armee im Umkreis r (Schachbrettabstand) um die Zelle? */
function foeNear(s: GameState, who: number, cell: number, r: number): boolean {
  for (const b of s.armies) if (b.owner !== who && b.kind !== 'fleet' && atWar(s, who, b.owner) && cellDistance(b.cell, cell, s.W) <= r) return true;
  return false;
}

/**
 * Rückzugsziel: eigenes Land in der Nähe, möglichst weit weg von feindlichen Armeen,
 * eher Kernland und nicht zu weit. Früher ging es stur zur Hauptstadt, oft mitten in den Feind.
 */
function retreatCell(s: GameState, a: Army): number {
  const { W, H } = s;
  const foes: number[] = [];
  for (const b of s.armies) if (b.owner !== a.owner && !b.retreating && atWar(s, a.owner, b.owner) && cellDistance(b.cell, a.cell, W) <= RETREAT_SEARCH + 6) foes.push(b.cell);
  let best = -1, bestScore = -Infinity;
  for (let dy = -RETREAT_SEARCH; dy <= RETREAT_SEARCH; dy++) {
    for (let dx = -RETREAT_SEARCH; dx <= RETREAT_SEARCH; dx++) {
      const c = neighbor(a.cell, dx, dy, W, H);
      if (c < 0 || s.terrain[c] === 0 || s.owner[c] !== a.owner) continue;
      let near = 12;
      for (const f of foes) near = Math.min(near, cellDistance(f, c, W));
      if (near <= 2) continue;
      const score = near + (s.core[c] === a.owner ? 1.5 : 0) - 0.25 * Math.max(Math.abs(dx), Math.abs(dy));
      if (score > bestScore) { bestScore = score; best = c; }
    }
  }
  return best;
}

/**
 * Frontglättung: feindliche Zellen, die fast ganz vom Gegner umschlossen sind, wechseln den Besitzer.
 * So entstehen keine ausgefransten Linien und Enklaven verschwinden mit der Zeit.
 */
const FLIP_DX = DIRS8.map((d) => d[0]);
const FLIP_DY = DIRS8.map((d) => d[1]);

export function flipStep(s: GameState): void {
  if (s.wars.length === 0) return;
  updateGuard(s);
  const { W, H } = s;
  const n = s.countries.length;
  const fighting = new Uint8Array(n);
  for (const w of s.wars) { fighting[w.a] = 1; fighting[w.b] = 1; }
  const changes: number[] = [];
  const nbOwner = new Int32Array(8);
  // Heiße Schleife (alle Landzellen kriegführender Länder): Nachbarn und Kriegsmatrix direkt, Reihenfolge wie DIRS8
  const owner = s.owner, terrain = s.terrain, wm = s.warMatrix;
  for (let k = 0; k < s.landCells.length; k++) {
    const i = s.landCells[k];
    const o = owner[i];
    if (o === NONE || !fighting[o] || isGuarded(s, i)) continue;
    const y = (i / W) | 0, x = i - y * W, row = o * n;
    // mitten im Land: kein Gegner nebenan
    if (x > 0 && x < W - 1 && y > 0 && y < H - 1 && owner[i - W - 1] === o && owner[i - W] === o && owner[i - W + 1] === o && owner[i - 1] === o && owner[i + 1] === o && owner[i + W - 1] === o && owner[i + W] === o && owner[i + W + 1] === o) continue;
    let land = 0, m = 0;
    for (let d = 0; d < 8; d++) {
      const ny = y + FLIP_DY[d];
      if (ny < 0 || ny >= H) continue;
      let nx = x + FLIP_DX[d];
      if (nx < 0) nx += W; else if (nx >= W) nx -= W;
      const j = ny * W + nx;
      if (terrain[j] === 0) continue;
      land++;
      const oj = owner[j];
      if (oj !== o && oj !== NONE && wm[row + oj] === 1) nbOwner[m++] = oj;
    }
    if (m === 0) continue;
    // häufigster Gegner unter den Nachbarn
    let bestOwner = -1, bestN = 0;
    for (let a = 0; a < m; a++) {
      let c = 0;
      for (let b = 0; b < m; b++) if (nbOwner[b] === nbOwner[a]) c++;
      if (c > bestN) { bestN = c; bestOwner = nbOwner[a]; }
    }
    if (bestN >= FLIP_NEIGHBORS || bestN === land) {
      if (s.countries[o].capital === i) continue; // Hauptstädte fallen nur durch Belagerung
      if (bestN !== land && (fortAt(s, i) || walled(s, i))) continue; // befestigte Städte halten stand, solange sie nicht ganz abgeschnitten sind
      changes.push(i, bestOwner);
    }
  }
  for (let k = 0; k < changes.length; k += 2) captureCell(s, changes[k], changes[k + 1]);
}
