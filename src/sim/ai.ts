// Bot-KI: Jedes Land denkt nur jeden AI_PERIOD-ten Tag nach (verteilt), damit die KI billig bleibt.
// Haushalt in ai-economy.ts, Heerführung und Kriegsplanung in ai-war.ts, Handel und Waffen in ai-world.ts.

import { OVEREXTENSION_LIMIT, THREAT_NOTICE, TRIBUTE_POWER_RATIO, VASSAL_DEMAND_SCORE, WAR_GRACE_DAYS, overextension } from './balance';
import { annex, annexCost, canAnnex, canVassalize, aiAcceptsPeace, offerPeace, orderMove, teleportHome, territoryScore, warScore } from './actions';
import { aiDiplomacy, offerDue } from './ai-diplomacy';
import { govern, raiseArmies, spend } from './ai-economy';
import { paramsOf, type AiParams } from './ai-params';
import { commandArmies, dropPlan, warPlan } from './ai-war';
import { alliesOf, relation, vassalsOf } from './diplomacy';
import { cellDistance } from './grid';
import { rand } from './rng';
import { aiTreaty } from './treaty';
import { canDemandTribute, demandTribute, tributeAnswer } from './tribute';
import { canIncite, incite, inciteCost } from './revolt';
import { canSubsidize, subsidize, subsidyCost } from './subsidy';
import { enemiesOf, findWar } from './state';
import { NONE, type GameState } from './types';
import { aiExtra } from './ai-world';
import { aiFront, breakout } from './ai-front';
import { isFleet } from './units';

export const AI_PERIOD = 5;
const MAX_PATHS_PER_COUNTRY = 3;
const AI_EXPAND = 6000; // selbstständige Armeen suchen erst nahe Ziele, sonst wird es teuer

/** Nur für Werkzeuge: Denkfunktion für Länder ohne Parameter (eingefrorene alte KI). */
let fallback: ((s: GameState, id: number) => void) | null = null;
export function setFallbackAi(f: typeof fallback): void { fallback = f; }

export function aiStep(s: GameState): void {
  for (const c of s.countries) {
    if (!c.alive || c.id === s.player) continue;
    if ((c.id + s.day) % AI_PERIOD !== 0) continue;
    const p = paramsOf(s, c.id);
    if (p) think(s, c.id, p);
    else fallback?.(s, c.id);
  }
}

function think(s: GameState, id: number, p: AiParams): void {
  const c = s.countries[id];
  const st = s.stats[id];
  const acted = aiDiplomacy(s, id);
  const enemies = enemiesOf(s, id), war = enemies.length > 0;
  if (war && c.plan) { if (enemies.includes(c.plan.target)) delete c.plan; else dropPlan(s, id); }

  // 1. Heer und Haushalt
  govern(s, id, enemies, p);
  raiseArmies(s, id, enemies, !!c.plan, p);
  if (s.cities) aiExtra(s, id, enemies);
  spend(s, id, war, p);

  // 2. Kleine Machtspiele: Tribut, Aufstände, Kriegshilfe, Eingliederung
  schemes(s, id, war);

  // 3. Frieden: wer verliert oder an mehreren Fronten kämpft, sucht ihn früh; wer genug hat, auch
  for (const e of enemies) {
    const w = findWar(s, id, e);
    if (!w || !offerDue(s, w, e, 60, 60)) continue;
    const score = warScore(s, w, id), age = s.day - w.start, terr = territoryScore(w, id);
    // Fast besiegt: lieber die Unterwerfung abwarten (aiDiplomacy fordert sie), statt mit einem Stück Land zufrieden zu sein
    if (score >= VASSAL_DEMAND_SCORE && age < 500 && canVassalize(s, id, e)) continue;
    const front = enemies.length > 1 ? 0.1 : 0;
    const enough = terr >= p.peaceGoal || (age > 540 && terr > 0.05) || age > 1100;
    const losing = score < p.peaceLosing + front || (age > 360 && score < 0.05) || (age > 120 && (c.weary ?? 0) > 0.5 && score < 0.25);
    if (!enough && !losing && !(age > 400 && aiAcceptsPeace(s, id, e))) continue;
    w.lastOffer = s.day;
    if (s.cities) aiTreaty(s, id, e); else offerPeace(s, id, e);
  }

  // 4. Krieg planen: überdehnte und müde Länder müssen erst verdauen
  const own = () => s.armies.filter((a) => a.owner === id && !isFleet(a));
  if (enemiesOf(s, id).length === 0) {
    const oe = overextension(st.cells, st.occupied);
    const agg = c.aggression * s.settings.aiAggression * Math.max(0, 1 - oe / OVEREXTENSION_LIMIT) * (1 - (c.weary ?? 0));
    if (!acted && c.overlord < 0 && s.day > WAR_GRACE_DAYS && warPlan(s, id, p, WAR_CHANCE * agg)) return;
    if (s.cities) aiFront(s, id, [], p);
    // Frieden: heimkehren, wenn außerhalb des eigenen Landes
    let paths = 0;
    for (const a of own()) {
      if (paths >= MAX_PATHS_PER_COUNTRY) break;
      if (s.owner[a.cell] !== id && a.next < 0 && (a.wait ?? 0) <= s.day) {
        // Kein Weg nach Hause (Insel, Enklave): die Truppen werden heimgeholt statt alle 60 Tage teuer neu zu suchen
        if (!orderMove(s, a, c.capital, 20000)) teleportHome(s, a);
        paths++;
      }
    }
    return;
  }
  if (p.tempo === 0 && Math.floor((s.day + id) / AI_PERIOD) % 4 !== 0) return; // Einsteiger: nur jedes vierte Mal
  commandArmies(s, id, enemiesOf(s, id), p);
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
  if (rand(s) < 0.004 && c.treasury > 3 * inciteCost(s, id)) {
    for (const n of st.neighbors) if (relation(s, id, n) <= -40 && canIncite(s, id, n)) { incite(s, id, n); break; }
  }
  if (war) return;
  // Reiche Länder helfen mit Gold: Verbündeten, die allein Krieg führen, und als Stellvertreter
  // jedem, der gegen einen bedrohlichen, verhassten Nachbarn kämpft (bremst Großreiche ohne eigenen Krieg)
  if (rand(s) < 0.01 && c.treasury > 3 * subsidyCost(s, id)) {
    const cands = alliesOf(s, id);
    for (const n of st.neighbors) {
      if (s.countries[n].threat < THREAT_NOTICE || relation(s, id, n) > -30) continue;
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
