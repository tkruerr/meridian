// Bewegung, Kampf und Eroberung – alles, was Armeen pro Spieltag tun.

import {
  CAPITAL_LOOT,
  CAPTURE_RADIUS,
  DAMAGE_RATE,
  DEFENDER_BONUS,
  FLIP_NEIGHBORS,
  MIN_ARMY,
  MORALE_LOSS_FACTOR,
  RECOVER_MORALE,
  RETREAT_MORALE,
  RETREAT_SPEED_BONUS,
  SPEED_LAND,
  SPEED_SEA,
} from './balance';
import { orderMove, teleportHome } from './actions';
import { DIRS8, neighbor } from './grid';
import { PathFinder } from './path';
import { atWar, findWar } from './state';
import { NONE, type Army, type GameState } from './types';

/** Übergibt eine Zelle an einen neuen Besitzer und führt die Kriegsbilanz. */
export function captureCell(s: GameState, cell: number, by: number): void {
  const prev = s.owner[cell];
  if (prev === by || s.terrain[cell] === 0) return;
  s.owner[cell] = by;
  s.ownerVersion++;
  if (prev === NONE) return;
  const war = findWar(s, by, prev);
  if (war) {
    if (war.a === by) war.takenA++;
    else war.takenB++;
  }
  const loser = s.countries[prev];
  if (loser.capital === cell) {
    const loot = Math.max(0, loser.treasury * CAPITAL_LOOT);
    loser.treasury -= loot;
    s.countries[by].treasury += loot;
    if (loser.capitalName !== null) s.events.push({ type: 'capital', country: prev, by }); // nur die ursprüngliche Hauptstadt melden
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
    const d = dx * dx + dy * dy + (s.core[i] === c ? 0 : 400);
    if (d < bestD) { bestD = d; best = i; }
  }
  if (best >= 0) {
    country.capital = best;
    country.capitalName = null;
  }
}

function speedOf(s: GameState, a: Army): number {
  const sea = s.terrain[a.next] === 0 || s.terrain[a.cell] === 0;
  return (sea ? SPEED_SEA : SPEED_LAND) * (a.retreating ? RETREAT_SPEED_BONUS : 1);
}

/** Armeen bewegen sich entlang ihres Weges. Armeen im Kampf stehen still (außer beim Rückzug). */
export function moveStep(s: GameState): void {
  for (const a of s.armies) {
    if (a.next < 0) continue;
    if (a.battle && !a.retreating) continue;
    if (!PathFinder.passable(s, a.next, a.owner)) {
      a.next = -1; a.path = []; a.progress = 0;
      continue;
    }
    a.progress += speedOf(s, a);
    while (a.progress >= 1 && a.next >= 0) {
      a.progress -= 1;
      a.cell = a.next;
      if (!a.retreating) occupyAround(s, a);
      const nx = a.path.shift();
      a.next = nx === undefined ? -1 : nx;
      if (a.next >= 0 && !PathFinder.passable(s, a.next, a.owner)) {
        a.next = -1; a.path = [];
      }
    }
    if (a.next < 0) {
      a.progress = 0;
      if (a.retreating && s.owner[a.cell] === a.owner) a.retreating = false;
    }
  }
}

/** Eine stehende Armee erobert feindliche Zellen in ihrer Umgebung. */
export function occupyAround(s: GameState, a: Army): void {
  if (s.terrain[a.cell] === 0) return;
  const { W, H } = s;
  for (let dy = -CAPTURE_RADIUS; dy <= CAPTURE_RADIUS; dy++) {
    for (let dx = -CAPTURE_RADIUS; dx <= CAPTURE_RADIUS; dx++) {
      const c = neighbor(a.cell, dx, dy, W, H);
      if (c < 0 || s.terrain[c] === 0) continue;
      const o = s.owner[c];
      if (o === a.owner) continue;
      if (o === NONE || atWar(s, a.owner, o)) captureCell(s, c, a.owner);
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
  for (const a of s.armies) {
    if (a.retreating) continue;
    const foes: Army[] = [];
    for (let k = -1; k < DIRS8.length; k++) {
      const c = k < 0 ? a.cell : neighbor(a.cell, DIRS8[k][0], DIRS8[k][1], W, H);
      if (c < 0) continue;
      const l = byCell.get(c);
      if (l) for (const b of l) if (b.owner !== a.owner && atWar(s, a.owner, b.owner)) foes.push(b);
    }
    if (foes.length === 0) continue;
    a.battle = true;
    const c = s.countries[a.owner];
    const defending = s.core[a.cell] === a.owner ? DEFENDER_BONUS : 1;
    const out = a.strength * DAMAGE_RATE * c.tech * (0.4 + 0.6 * a.morale) * defending;
    const total = foes.reduce((x, f) => x + f.strength, 0);
    for (const f of foes) {
      f.battle = true;
      dmg.set(f, (dmg.get(f) ?? 0) + (out * f.strength) / total);
    }
  }
  for (const [a, d] of dmg) {
    const loss = Math.min(a.strength, d);
    a.morale = Math.max(0, a.morale - (loss / Math.max(1, a.strength)) * MORALE_LOSS_FACTOR);
    a.strength -= loss;
  }
  // Moral erholt sich außerhalb des Kampfes, schneller im eigenen Land.
  for (const a of s.armies) {
    if (a.battle) continue;
    const home = s.owner[a.cell] === a.owner;
    a.morale = Math.min(1, a.morale + (home ? 0.04 : 0.015));
  }
  // Rückzug bei gebrochener Moral
  for (const a of s.armies) {
    if (!a.retreating && a.battle && a.morale < RETREAT_MORALE && a.strength >= MIN_ARMY) startRetreat(s, a);
    if (a.retreating && a.morale >= RECOVER_MORALE && s.owner[a.cell] === a.owner) a.retreating = false;
  }
  // Vernichtete Armeen entfernen
  s.armies = s.armies.filter((a) => {
    if (a.strength >= MIN_ARMY) return true;
    s.events.push({ type: 'armyDestroyed', owner: a.owner, armyId: a.id });
    return false;
  });
}

export function startRetreat(s: GameState, a: Army): void {
  a.retreating = true;
  a.next = -1;
  a.path = [];
  a.progress = 0;
  if (!orderMove(s, a, s.countries[a.owner].capital)) teleportHome(s, a);
}

/**
 * Frontglättung: feindliche Zellen, die fast ganz vom Gegner umschlossen sind, wechseln den Besitzer.
 * So entstehen keine ausgefransten Linien und Enklaven verschwinden mit der Zeit.
 */
export function flipStep(s: GameState): void {
  if (s.wars.length === 0) return;
  const { W, H } = s;
  const n = s.countries.length;
  const fighting = new Uint8Array(n);
  for (const w of s.wars) { fighting[w.a] = 1; fighting[w.b] = 1; }
  const changes: number[] = [];
  const nbOwner = new Int32Array(8);
  for (let k = 0; k < s.landCells.length; k++) {
    const i = s.landCells[k];
    const o = s.owner[i];
    if (o === NONE || !fighting[o]) continue;
    let land = 0, m = 0;
    for (const [dx, dy] of DIRS8) {
      const j = neighbor(i, dx, dy, W, H);
      if (j < 0 || s.terrain[j] === 0) continue;
      land++;
      const oj = s.owner[j];
      if (oj !== o && oj !== NONE && atWar(s, o, oj)) nbOwner[m++] = oj;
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
      if (s.countries[o].capital === i && bestN < land) continue; // Hauptstadt fällt nur durch Truppen oder Einkesselung
      changes.push(i, bestOwner);
    }
  }
  for (let k = 0; k < changes.length; k += 2) captureCell(s, changes[k], changes[k + 1]);
}
