// Einfache Bot-KI: rekrutieren, Kriege erklären, Armeen schicken, Frieden schließen.
// Jedes Land denkt nur jeden AI_PERIOD-ten Tag nach (verteilt), damit die KI billig bleibt.

import { MIN_RECRUIT, WAR_GRACE_DAYS } from './balance';
import { canDeclareWar, declareWar, aiAcceptsPeace, offerPeace, orderMove, recruit, recruitCost } from './actions';
import { aiDiplomacy, defensePower } from './ai-diplomacy';
import { relation } from './diplomacy';
import { cellDistance } from './grid';
import { rand } from './rng';
import { enemiesOf, findWar } from './state';
import type { Army, GameState } from './types';

export const AI_PERIOD = 5;
const MAX_PATHS_PER_COUNTRY = 3;
const AI_EXPAND = 6000; // KI sucht nur nahe Ziele, sonst wird es teuer

export function aiStep(s: GameState): void {
  for (const c of s.countries) {
    if (!c.alive || c.id === s.player) continue;
    if ((c.id + s.day) % AI_PERIOD !== 0) continue;
    think(s, c.id);
  }
}

function power(s: GameState, c: number): number {
  return (s.stats[c].armyStrength + s.countries[c].manpower * 0.3) * s.countries[c].tech;
}

function think(s: GameState, id: number): void {
  const c = s.countries[id];
  const st = s.stats[id];
  const acted = aiDiplomacy(s, id);
  const enemies = enemiesOf(s, id);

  // 1. Rekrutieren: solange Geld und Unterhalt es zulassen
  const net = st.income - st.upkeep;
  const wantArmies = Math.min(
    enemies.length > 0 ? 2 + Math.floor(st.cells / 120) : 1 + Math.floor(st.cells / 300),
    12,
  );
  if (
    st.armies < wantArmies &&
    c.manpower >= MIN_RECRUIT &&
    c.treasury > recruitCost(s, id) * (enemies.length > 0 ? 1.1 : 2) &&
    net > st.income * 0.15
  ) {
    recruit(s, id);
  }

  // 2. Frieden
  for (const e of enemies) {
    const war = findWar(s, id, e)!;
    if (s.day - war.start < 120 || s.day - war.lastOffer < 180) continue;
    if (aiAcceptsPeace(s, id, e)) {
      war.lastOffer = s.day;
      offerPeace(s, id, e);
    }
  }

  // 3. Krieg erklären
  const agg = c.aggression * s.settings.aiAggression;
  if (!acted && enemies.length === 0 && s.day > WAR_GRACE_DAYS && st.armies > 0 && rand(s) < 0.004 * agg) {
    const mine = power(s, id);
    let best = -1, bestRatio = 0.75;
    for (const n of st.neighbors) {
      if (!canDeclareWar(s, id, n)) continue;
      // Verbündete des Ziels schrecken ab, gute Beziehungen auch
      const ratio = (defensePower(s, n) / Math.max(1, mine)) * (1 + relation(s, id, n) / 200);
      if (ratio < bestRatio) { bestRatio = ratio; best = n; }
    }
    if (best >= 0) declareWar(s, id, best);
  }

  // 4. Armeen führen
  const own = s.armies.filter((a) => a.owner === id);
  let paths = 0;
  if (enemies.length === 0) {
    // Frieden: heimkehren, wenn außerhalb des eigenen Landes
    for (const a of own) {
      if (paths >= MAX_PATHS_PER_COUNTRY) break;
      if (s.owner[a.cell] !== id && a.next < 0 && (a.wait ?? 0) <= s.day) {
        if (!orderMove(s, a, c.capital)) a.wait = s.day + 60;
        paths++;
      }
    }
    return;
  }
  const targets = targetCells(s, id, enemies);
  if (targets.length === 0) return;
  for (const a of own) {
    if (paths >= MAX_PATHS_PER_COUNTRY) break;
    if (a.retreating || a.battle || a.next >= 0 || (a.wait ?? 0) > s.day) continue;
    if (a.morale < 0.7 && s.owner[a.cell] === id) continue; // erst erholen
    const t = pickTarget(s, a, targets);
    if (t < 0) continue;
    paths++;
    if (!orderMove(s, a, t, AI_EXPAND)) a.wait = s.day + 20 + Math.floor(rand(s) * 20);
  }
}

/** Mögliche Ziele: feindliche Armeen im eigenen Land, feindliche Zellen, feindliche Hauptstädte. */
function targetCells(s: GameState, id: number, enemies: number[]): number[] {
  const out: number[] = [];
  for (const a of s.armies) if (enemies.includes(a.owner) && s.owner[a.cell] === id) out.push(a.cell);
  for (const e of enemies) {
    out.push(s.countries[e].capital);
    for (const c of s.stats[e].samples) if (s.owner[c] === e) out.push(c);
  }
  return out;
}

function pickTarget(s: GameState, a: Army, targets: number[]): number {
  let best = -1, bestD = Infinity;
  for (const t of targets) {
    const d = cellDistance(a.cell, t, s.W) * (0.8 + 0.4 * rand(s));
    if (d < bestD) { bestD = d; best = t; }
  }
  return best;
}
