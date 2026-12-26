// Krisen im Spätspiel: Ab dem achten Jahr stellt etwa alle drei bis vier Jahre etwas Großes die Weltordnung in Frage.
// Klimakrise: Alle zahlen in einen Fonds oder niemand profitiert. Zerfall: Eroberte Völker erheben sich gemeinsam.
// Vormacht: Die Welt verbündet sich gegen das größte Eroberungsreich. Alles deterministisch über rand(s).

import { INTEGRATE_DAYS, REVOLT_MIN_CELLS, UNREST_DAYS } from './balance';
import { addRelation, addThreat, relation } from './diplomacy';
import { addStab } from './realm';
import { rand } from './rng';
import { enemiesOf } from './state';
import type { CrisisKind, GameState } from './types';

export const CRISIS_FROM = 2555, CRISIS_GAP = 1095;
export const AID_SHARE = [0, 0.05, 0.12];
export const AID_FRIEND = 20; // ab dieser Beziehung zahlt ein Land so viel wie der Spieler
export const CLIMATE_DAYS = 730, HEGEMON_DAYS = 1095, UPRISING_DAYS = 365;
const CLIMATE_NEED = 0.028; // Anteil des Welteinkommens, der über die Laufzeit zusammenkommen muss
const CLIMATE_LOSS = 0.08; // dauerhafter Einkommensverlust, wenn der Fonds scheitert
const HEGEMON_SHARE = 0.35, HEGEMON_FALL = 0.75, UPRISING_LANDS = 4;

/** Höhe des täglichen Beitrags zum Klimafonds: 0 nichts, 1 Beitrag, 2 Vorreiter. */
export function setAid(s: GameState, c: number, level: number): boolean {
  if (s.crisis?.kind !== 'climate' || ![0, 1, 2].includes(level)) return false;
  s.countries[c].aid = level;
  return true;
}
export const aidCost = (s: GameState, c: number, level: number): number => Math.max(0, s.stats[c].income) * AID_SHARE[level];

/** Untergegangene Länder, deren Kernland `holder` noch größtenteils hält, das größte zuerst. */
export function conquered(s: GameState): Map<number, number[]> {
  const n = s.countries.length, cnt = new Map<number, number>();
  for (let k = 0; k < s.landCells.length; k++) {
    const i = s.landCells[k], c = s.core[i], o = s.owner[i];
    if (c < n && o < n && !s.countries[c].alive && s.countries[c].fellOn !== undefined) cnt.set(o * n + c, (cnt.get(o * n + c) ?? 0) + 1);
  }
  const out = new Map<number, number[]>();
  for (const [key, v] of [...cnt].sort((a, b) => b[1] - a[1] || a[0] - b[0])) {
    if (v < REVOLT_MIN_CELLS) continue;
    const o = Math.floor(key / n);
    if (!out.has(o)) out.set(o, []);
    out.get(o)!.push(key % n);
  }
  return out;
}

/** Das Land mit dem meisten eroberten Boden, wenn dieser einen spürbaren Teil seines Reiches ausmacht. */
export function hegemon(s: GameState): number {
  let best = -1, bestV = 0;
  for (const c of s.countries) {
    if (!c.alive || c.overlord >= 0) continue;
    const v = Math.max(c.heldForeign ?? 0, 0);
    if (v > bestV && v >= HEGEMON_SHARE * s.stats[c.id].cells && s.stats[c.id].cells >= 200) { bestV = v; best = c.id; }
  }
  return best;
}

export function startCrisis(s: GameState, kind: CrisisKind): boolean {
  if (s.crisis) return false;
  if (kind === 'climate') {
    let world = 0;
    for (const c of s.countries) {
      if (!c.alive) continue;
      world += Math.max(0, s.stats[c.id].income);
      if (c.id === s.player) c.aid = 0;
      else c.aid = c.course === 'welfare' || c.course === 'science' ? 2 : c.aggression < 0.6 ? 1 : 0;
    }
    s.crisis = { kind, since: s.day, until: s.day + CLIMATE_DAYS, fund: 0, goal: world * CLIMATE_NEED * CLIMATE_DAYS };
  } else if (kind === 'uprising') {
    const lands = conquered(s);
    if (!lands.size) return false;
    for (const [holder, list] of lands) {
      for (const x of list.slice(0, UPRISING_LANDS)) {
        const k = s.countries[x];
        if (k.unrestUntil !== undefined) continue;
        // Auch längst eingegliederte Völker besinnen sich wieder; mit genug Truppen vor Ort bleibt es ruhig (siehe revolt.ts)
        k.fellOn = Math.max(k.fellOn!, s.day - Math.floor(INTEGRATE_DAYS / 2));
        k.unrestUntil = s.day + UNREST_DAYS;
        k.unrestFrom = holder;
        s.events.push({ type: 'unrest', country: x, from: holder, until: k.unrestUntil });
      }
      addStab(s, holder, -8);
    }
    s.warVersion++;
    s.crisis = { kind, since: s.day, until: s.day + UPRISING_DAYS };
  } else {
    const h = hegemon(s);
    if (h < 0 || (h === s.player && ((s.pax ?? 0) > s.day || s.finale))) return false;
    s.crisis = { kind, since: s.day, until: s.day + HEGEMON_DAYS, arg: h, goal: s.stats[h].cells };
    addThreat(s, h, 40);
    for (const c of s.countries) if (c.alive && c.id !== h && c.overlord !== h) addRelation(s, h, c.id, -30);
  }
  s.events.push({ type: 'crisis', kind, phase: 'start', arg: s.crisis.arg ?? -1 });
  return true;
}

export function crisisStep(s: GameState): void {
  const x = s.crisis;
  if (!x) {
    if (s.day < CRISIS_FROM || s.day < (s.nextCrisis ?? 0) || s.day % 90 !== 40 || rand(s) >= 0.4) return;
    const kinds: CrisisKind[] = ['climate', 'uprising', 'hegemon'];
    const pool = kinds.filter((k) => k !== s.lastCrisis);
    const first = Math.floor(rand(s) * pool.length);
    // Passt eine Krise nicht zur Lage (keine Eroberer), kommt die andere
    if (!startCrisis(s, pool[first])) startCrisis(s, pool[1 - first] ?? 'climate');
    return;
  }
  let end = s.day >= x.until, won = true;
  if (x.kind === 'climate') {
    const p = s.player, lead = p >= 0 ? s.countries[p].aid ?? 0 : 0;
    for (const c of s.countries) {
      // Freunde des Spielers folgen seinem Beispiel
      const level = Math.max(c.aid ?? 0, lead > 0 && c.id !== p && relation(s, p, c.id) >= AID_FRIEND ? lead : 0);
      const g = c.alive && level ? aidCost(s, c.id, level) : 0;
      if (g <= 0 || c.treasury < g) continue;
      c.treasury -= g;
      x.fund = (x.fund ?? 0) + g;
    }
    won = x.fund! >= x.goal!;
    end ||= won;
    if (end) climateEnd(s, won);
  } else if (x.kind === 'hegemon') {
    const h = x.arg!, k = s.countries[h];
    won = !k.alive || s.stats[h].cells < HEGEMON_FALL * x.goal!;
    end ||= won;
    if (end && won) for (const c of enemiesOf(s, h)) { addStab(s, c, 8); s.countries[c].treasury += Math.max(0, s.stats[c].income) * 60; }
    // Wer der ganzen Welt standhält, geht gestärkt daraus hervor
    if (end && !won) { addStab(s, h, 15); addThreat(s, h, -40); }
  }
  if (!end) return;
  s.events.push({ type: 'crisis', kind: x.kind, phase: won ? 'won' : 'lost', arg: x.arg ?? -1 });
  s.lastCrisis = x.kind;
  s.nextCrisis = s.day + CRISIS_GAP;
  delete s.crisis;
}

function climateEnd(s: GameState, won: boolean): void {
  if (!won) for (let k = 0; k < s.landCells.length; k++) s.cellIncome[s.landCells[k]] *= 1 - CLIMATE_LOSS;
  const p = s.player;
  for (const c of s.countries) {
    if (c.alive) {
      if (!won) addStab(s, c.id, -8);
      if (c.aid) { addThreat(s, c.id, -5 * c.aid); addStab(s, c.id, 3 * c.aid); }
      // Alle merken sich, ob der Spieler geholfen oder nur zugesehen hat
      if (p >= 0 && c.id !== p && c.aid) addRelation(s, p, c.id, [-15, 6, 12][s.countries[p].aid ?? 0]);
    }
  }
  for (const c of s.countries) delete c.aid;
}
