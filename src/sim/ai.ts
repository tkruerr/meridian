// Einfache Bot-KI: rekrutieren, Kriege erklären, Armeen schicken, Frieden schließen.
// Jedes Land denkt nur jeden AI_PERIOD-ten Tag nach (verteilt), damit die KI billig bleibt.

import { AI_MAX_ARMIES, MIN_RECRUIT, OVEREXTENSION_LIMIT, THREAT_NOTICE, TRIBUTE_POWER_RATIO, WAR_GRACE_DAYS, overextension } from './balance';
import { aiTreaty } from './treaty';
import { aiUltimatum } from './ultimatum';
import { combatTech, canRally, rally, rallyCost, annex, annexCost, canAnnex, canInvest, invest, investCost, canDeclareWar, declareWar, aiAcceptsPeace, aiWarGoalReached, offerPeace, orderMove, recruit, recruitCost, teleportHome } from './actions';
import { aiDiplomacy, defensePower } from './ai-diplomacy';
import { alliesOf, isReconquest, relation, vassalsOf } from './diplomacy';
import { cellDistance } from './grid';
import { rand } from './rng';
import { PROJECTS, projectCost, startProject } from './projects';
import { canDemandTribute, demandTribute, tributeAnswer } from './tribute';
import { canIncite, incite, inciteCost } from './revolt';
import { canSubsidize, subsidize, subsidyCost } from './subsidy';
import { enemiesOf, findWar } from './state';
import { NONE, type Army, type GameState } from './types';
import { aiExtra, aiUnitKind } from './ai-world';
import { aiFront, breakout } from './ai-front';
import { isFleet } from './units';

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
  return (s.stats[c].armyStrength + s.countries[c].manpower * 0.3) * combatTech(s, c);
}

function think(s: GameState, id: number): void {
  const c = s.countries[id];
  const st = s.stats[id];
  const acted = aiDiplomacy(s, id);
  const enemies = enemiesOf(s, id);

  // 1. Rekrutieren: solange Geld, Reserve und Unterhalt es zulassen. Große Länder dürfen mehr Armeen
  // halten; im Krieg bis zu zwei neue pro Nachdenken, damit Reserven nicht ungenutzt liegen bleiben.
  const net = st.income - st.upkeep;
  const coreCells = st.cells - st.occupied; // Eroberungen bringen keine zusätzlichen Armeen
  const wantArmies = Math.min(
    enemies.length > 0 ? 2 + Math.floor(coreCells / 80) : 1 + Math.floor(coreCells / 250),
    AI_MAX_ARMIES,
  );
  for (let k = 0, armies = st.armies - (st.kinds?.fleet ?? 0); k < (enemies.length > 0 ? 2 : 1); k++) {
    if (
      armies < wantArmies &&
      c.manpower >= MIN_RECRUIT &&
      c.treasury > recruitCost(s, id) * (enemies.length > 0 ? 1.1 : 2) &&
      net > st.income * 0.15
    ) {
      if (recruit(s, id, false, s.cities ? aiUnitKind(s, id) : 'inf')) armies++;
    }
  }

  if (s.cities) { aiExtra(s, id, enemies); aiFront(s, id, enemies); }

  // 1b. Im Frieden überschüssiges Gold in die Wirtschaft stecken (eine Reserve für Armeen bleibt)
  if (enemies.length === 0 && canInvest(s, id) && c.treasury > 2 * investCost(s, id)) invest(s, id);

  // 1b'. Kriegsmüdigkeit mit Gold senken, wenn reichlich vorhanden
  if ((c.weary ?? 0) > 0.5 && canRally(s, id) && c.treasury > 3 * rallyCost(s, id)) rally(s, id);

  // 1b''. Reiche Länder im Frieden stecken Gold in Großprojekte
  if (enemies.length === 0 && !c.building && rand(s) < 0.02 && c.treasury > 1.5 * projectCost(s, id)) {
    const open = PROJECTS.filter((p) => !c.projects?.includes(p));
    if (open.length) startProject(s, id, open[Math.floor(rand(s) * open.length)]);
  }

  // 1b'''. Schwache Nachbarn zur Kasse bitten
  if (enemies.length === 0 && rand(s) < 0.003 * c.aggression * s.settings.aiAggression) {
    for (const n of st.neighbors) {
      if (canDemandTribute(s, id, n) && tributeAnswer(s, id, n).ratio < TRIBUTE_POWER_RATIO * 0.8 && relation(s, id, n) < 20) { demandTribute(s, id, n); break; }
    }
  }

  // 1b''''. Reiche Länder schüren Aufstände beim Erzfeind
  if (rand(s) < 0.004 && c.treasury > 3 * inciteCost(s, id)) {
    for (const n of st.neighbors) if (relation(s, id, n) <= -40 && canIncite(s, id, n)) { incite(s, id, n); break; }
  }

  // 1b'''''. Reiche Länder helfen mit Gold: Verbündeten, die allein Krieg führen, und als Stellvertreter
  // jedem, der gegen einen bedrohlichen, verhassten Nachbarn kämpft (bremst Großreiche ohne eigenen Krieg)
  if (enemies.length === 0 && rand(s) < 0.01 && c.treasury > 4 * subsidyCost(s, id)) {
    const cands = alliesOf(s, id);
    for (const n of st.neighbors) {
      if (s.countries[n].threat < THREAT_NOTICE || relation(s, id, n) > -30) continue;
      for (const e of enemiesOf(s, n)) if (e !== id) cands.push(e);
    }
    for (const a of cands) if (canSubsidize(s, id, a)) { subsidize(s, id, a); break; }
  }

  // 1c. Langjährige Vasallen gelegentlich eingliedern, wenn genug Gold übrig ist
  if (enemies.length === 0) {
    for (const v of vassalsOf(s, id)) {
      if (v !== s.player && s.stats[v].cells * 2 < s.stats[id].cells && canAnnex(s, id, v) && c.treasury > 5 * annexCost(s, v) && rand(s) < 0.01) { annex(s, id, v); break; }
    }
  }

  // 2. Frieden
  for (const e of enemies) {
    const war = findWar(s, id, e)!;
    if (s.day - war.start < 120 || s.day - war.lastOffer < 180) continue;
    if (aiAcceptsPeace(s, id, e) || aiWarGoalReached(s, id, e)) {
      war.lastOffer = s.day;
      if (s.cities) aiTreaty(s, id, e); else offerPeace(s, id, e);
    }
  }

  // 3. Krieg erklären – überdehnte Länder müssen ihre Eroberungen erst verdauen.
  const oe = overextension(st.cells, st.occupied);
  const agg = c.aggression * s.settings.aiAggression * Math.max(0, 1 - oe / OVEREXTENSION_LIMIT) * (1 - (c.weary ?? 0));
  if (!acted && enemies.length === 0 && s.day > WAR_GRACE_DAYS && st.armies > 0 && rand(s) < 0.004 * agg) {
    const mine = power(s, id);
    let best = -1, bestRatio = 0.75;
    for (const n of st.neighbors) {
      if (!canDeclareWar(s, id, n)) continue;
      // Verbündete des Ziels schrecken ab, gute Beziehungen auch
      const ratio = (defensePower(s, n) / Math.max(1, mine)) * (1 + relation(s, id, n) / 200) * (isReconquest(s, id, n) ? 0.7 : 1);
      if (ratio < bestRatio) { bestRatio = ratio; best = n; }
    }
    if (best >= 0 && !aiUltimatum(s, id, best)) declareWar(s, id, best);
  }

  // 4. Armeen führen
  const own = s.armies.filter((a) => a.owner === id && !isFleet(a));
  let paths = 0;
  if (enemies.length === 0) {
    // Frieden: heimkehren, wenn außerhalb des eigenen Landes
    for (const a of own) {
      if (paths >= MAX_PATHS_PER_COUNTRY) break;
      if (s.owner[a.cell] !== id && a.next < 0 && (a.wait ?? 0) <= s.day) {
        // Kein Weg nach Hause (Insel, Enklave): die Truppen werden heimgeholt statt alle 60 Tage teuer neu zu suchen
        if (!orderMove(s, a, c.capital, 20000)) teleportHome(s, a);
        paths++;
      }
    }
    return;
  }
  const targets = targetCells(s, id, enemies);
  if (targets.length === 0) return;
  for (const a of own) {
    if (paths >= MAX_PATHS_PER_COUNTRY) break;
    if (a.retreating || a.battle || a.next >= 0 || (a.wait ?? 0) > s.day || (s.cities && a.siege)) continue;
    if (a.cut) { paths++; if (!breakout(s, a)) a.wait = s.day + 20; continue; }
    if (a.morale < 0.7 && s.owner[a.cell] === id) continue; // erst erholen
    const t = pickTarget(s, a, targets);
    if (t < 0) continue;
    paths++;
    if (!orderMove(s, a, t, AI_EXPAND)) a.wait = s.day + 60 + Math.floor(rand(s) * 30); // unerreichbar: länger warten, die Suche ist teuer
  }
}

/**
 * Selbstständiges Vorrücken für Spielerarmeen („auto“): wie die KI, aber ohne Zufall.
 * Untätige Armeen suchen das nächste Ziel (Eindringlinge im eigenen Land zuerst) und verteilen sich
 * auf verschiedene Ziele. Belagernde Armeen bleiben stehen, bis die Hauptstadt fällt.
 */
export function autoStep(s: GameState): void {
  const p = s.player;
  if (p < 0 || !s.countries[p].alive) return;
  const enemies = enemiesOf(s, p);
  if (enemies.length === 0) return;
  let targets: number[] | null = null;
  const focused = new Map<number, number[]>(); // Ziele je Schwerpunktland
  let bigSearches = 2;
  const claimed = new Map<number, number>(); // Ziel → so viele Armeen sind schon dorthin unterwegs
  for (const a of s.armies) {
    if (a.owner === p && a.auto && a.next >= 0 && a.path.length) { const t = a.path[a.path.length - 1]; claimed.set(t, (claimed.get(t) ?? 0) + 1); }
  }
  for (const a of s.armies) {
    if (a.owner !== p || !a.auto || isFleet(a) || (a.id + s.day) % AI_PERIOD !== 0) continue;
    if (a.retreating || a.battle || a.next >= 0 || a.siege || (a.wait ?? 0) > s.day) continue;
    if (a.cut) { if (!breakout(s, a)) a.wait = s.day + 20; continue; }
    if (a.morale < 0.6) continue; // erst erholen
    // Schwerpunkt: nur gegen dieses Land (und Feinde im eigenen Land); endet mit dem Krieg gegen es
    if (a.focus !== undefined && !enemies.includes(a.focus)) delete a.focus;
    let list: number[];
    if (a.focus !== undefined) {
      const f = a.focus;
      if (!focused.has(f)) focused.set(f, targetCells(s, p, enemies).filter((t) => s.owner[t] === f || s.owner[t] === p));
      list = focused.get(f)!;
    } else list = targets ??= targetCells(s, p, enemies);
    if (list.length === 0) continue;
    let best = -1, bestD = Infinity;
    for (const t of list) {
      if (t === a.cell) continue;
      // Hauptstädte entscheiden Kriege: sie zählen wie halb so weit entfernt
      const o = s.owner[t];
      const cap = o !== NONE && s.countries[o].capital === t ? 0.5 : 1;
      const d = cellDistance(a.cell, t, s.W) * cap + 15 * (claimed.get(t) ?? 0);
      if (d < bestD) { bestD = d; best = t; }
    }
    if (best < 0) continue;
    claimed.set(best, (claimed.get(best) ?? 0) + 1);
    if (orderMove(s, a, best, AI_EXPAND)) continue;
    // Ferne Ziele (Übersee) brauchen eine längere Wegsuche; begrenzt, damit das Spiel nicht stockt
    if (bigSearches > 0) { bigSearches--; if (orderMove(s, a, best)) continue; }
    a.wait = s.day + 20;
  }
}

/** Mögliche Ziele: feindliche Armeen im eigenen Land, feindliche Zellen, feindliche Hauptstädte. */
function targetCells(s: GameState, id: number, enemies: number[]): number[] {
  const out: number[] = [];
  for (const a of s.armies) if (enemies.includes(a.owner) && !isFleet(a) && s.owner[a.cell] === id) out.push(a.cell);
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
