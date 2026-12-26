// Siegziele und Punktzahl. Meridian bleibt im Kern eine Sandbox („Endlos“ ist Standard);
// die übrigen Ziele werden beim Spielstart gewählt und nur für den Spieler ausgewertet.
// Vasallen zählen zum beherrschten Gebiet ihres Lehnsherrn.

import { ARMY_SIZE, CONTINENT_HOLD_DAYS, DOMINATION_HOLD_DAYS, THREAT_COALITION, DOMINATION_SHARE, PROSPERITY_DAYS, SURVIVAL_YEARS, TIME_LIMIT_YEARS } from './balance';
import { challengeState } from './challenge';
import { sagaFall, sagaProgress } from './saga';
import { TECH_BY_ID, TIER_COST } from './techtree';
import { NONE, type Continent, type GameState, type VictoryGoal, type VictoryGoalType } from './types';

/** Punktzahl: Anteil an Fläche, Einwohnern, Einkommen und Truppen der Welt, gleich gewichtet (0 … 100). */
export function scores(s: GameState): number[] {
  const tot = { area: 0, pop: 0, income: 0, army: 0 };
  for (const c of s.countries) {
    if (!c.alive) continue;
    const st = s.stats[c.id];
    tot.area += st.area; tot.pop += st.pop; tot.income += Math.max(0, st.income); tot.army += st.armyStrength;
  }
  const share = (v: number, t: number) => (t > 0 ? v / t : 0);
  return s.countries.map((c) => {
    if (!c.alive) return 0;
    const st = s.stats[c.id];
    return 25 * (share(st.area, tot.area) + share(st.pop, tot.pop) + share(Math.max(0, st.income), tot.income) +
      share(st.armyStrength, tot.army));
  });
}

/** Was etwa fehlt, um ein anderes Land in der Rangliste zu überholen: so viele neue Armeen oder so viel mehr Einkommen am Tag. */
export function rankClimb(s: GameState, c: number, over: number): { armies: number; income: number } {
  const sc = scores(s), gap = Math.max(0, sc[over] - sc[c]) / 25;
  let army = 0, income = 0;
  for (const x of s.countries) if (x.alive) { army += s.stats[x.id].armyStrength; income += Math.max(0, s.stats[x.id].income); }
  // Wer selbst wächst, vergrößert auch die Summe der Welt: deshalb nicht Anteil × Summe, sondern aufgelöst nach dem Zuwachs
  const need = (own: number, foe: number, sum: number) => { const rest = 1 - (own - foe) / Math.max(1e-9, sum) - gap; return rest > 0 ? (gap * sum) / rest : Infinity; };
  const a = s.stats[c], b = s.stats[over];
  return { armies: Math.max(1, Math.ceil(need(a.armyStrength, b.armyStrength, army) / ARMY_SIZE + 1e-6)), income: need(Math.max(0, a.income), Math.max(0, b.income), income) };
}

/** Länder-IDs nach Punktzahl, beste zuerst (nur lebende). */
export function ranking(s: GameState): { id: number; score: number }[] {
  const sc = scores(s);
  return s.countries.filter((c) => c.alive).map((c) => ({ id: c.id, score: sc[c.id] }))
    .sort((a, b) => b.score - a.score || a.id - b.id);
}

export function goalYears(g: VictoryGoal): number {
  return g.years ?? (g.type === 'survival' ? SURVIVAL_YEARS : TIME_LIMIT_YEARS);
}

export function goalContinent(s: GameState, g: VictoryGoal): Continent {
  return g.continent ?? (s.player >= 0 ? s.countries[s.player].continent : 'EU');
}

/** Anteil der Länderzellen (optional nur eines Kontinents), die `c` selbst oder über Vasallen hält. */
export function controlShare(s: GameState, c: number, continent?: Continent): number {
  let total = 0, mine = 0;
  for (let k = 0; k < s.landCells.length; k++) {
    const i = s.landCells[k];
    const core = s.core[i];
    if (core === NONE) continue; // herrenloses Land zählt nicht
    if (continent && s.countries[core].continent !== continent) continue;
    total++;
    const o = s.owner[i];
    if (o !== NONE && (o === c || s.countries[o].overlord === c)) mine++;
  }
  return total ? mine / total : 0;
}

export function hasHighestIncome(s: GameState, c: number): boolean {
  const mine = s.stats[c].income;
  return s.countries.every((k) => !k.alive || k.id === c || s.stats[k.id].income < mine);
}

export const WONDER_GOAL = 3;
/** Anteil des Weges zur Mondbasis: erforschte Voraussetzungen nach ihren Kosten. */
export function spaceProgress(s: GameState, c: number): number {
  const need = new Set<string>();
  const visit = (id: string) => { if (!need.has(id)) { need.add(id); TECH_BY_ID[id].need.forEach(visit); } };
  visit('moonbase');
  let done = 0, all = 0;
  const k = s.countries[c];
  for (const id of need) {
    const cost = TIER_COST[TECH_BY_ID[id].tier];
    all += cost;
    if (k.techs?.includes(id)) done += cost;
    else if (k.research?.id === id) done += cost * (1 - k.research.left / k.research.total);
  }
  return done / all;
}

export interface GoalProgress {
  type: VictoryGoalType;
  value: number; // erreicht (Anteil 0…1 bzw. Tage)
  target: number;
  rank?: number; // Platz in der Rangliste (Zeitlimit)
  until?: number; // letzter Tag (Herausforderung)
  hold?: number; // Tage, die das Ziel schon gehalten wird
  chapter?: number; // Kapitel der Kampagne
  holdTarget?: number; // so lange muss es gehalten werden
}

export function goalProgress(s: GameState): GoalProgress | null {
  const p = s.player;
  if (p < 0) return null;
  const g = s.settings.victory;
  switch (g.type) {
    case 'endless': return null;
    case 'domination': return { type: g.type, value: controlShare(s, p), target: DOMINATION_SHARE, hold: s.holdDays ?? 0, holdTarget: DOMINATION_HOLD_DAYS };
    case 'continent': return { type: g.type, value: controlShare(s, p, goalContinent(s, g)), target: 1, hold: s.holdDays ?? 0, holdTarget: CONTINENT_HOLD_DAYS };
    case 'prosperity': return { type: g.type, value: s.prosperityDays, target: PROSPERITY_DAYS };
    case 'space': return { type: g.type, value: spaceProgress(s, p), target: 1 };
    case 'wonders': return { type: g.type, value: s.countries[p].wonders?.length ?? 0, target: WONDER_GOAL };
    case 'challenge': { const c = challengeState(s); return c && { type: g.type, value: c.have, target: c.goal, until: c.until, hold: s.holdDays ?? 0, holdTarget: c.hold }; }
    case 'campaign': { const q = sagaProgress(s); return { type: g.type, value: q?.have ?? 0, target: q?.goal ?? 0, until: q ? s.day + q.left : undefined, chapter: s.saga?.ch ?? 1 }; }
    case 'survival': return { type: g.type, value: s.day, target: goalYears(g) * 365 };
    case 'timeLimit': {
      const rank = ranking(s).findIndex((r) => r.id === p) + 1;
      return { type: g.type, value: s.day, target: goalYears(g) * 365, rank };
    }
  }
}

function finish(s: GameState, won: boolean): void {
  const goal = s.settings.victory.type;
  s.result = { won, goal, day: s.day };
  s.events.push({ type: 'victory', won, goal });
}

/** Der Spieler gibt auf: Niederlage mit Bilanz, das Land spielt weiter (als KI oder zum Zuschauen). */
export function resign(s: GameState): boolean {
  if (s.player < 0 || s.result || !s.countries[s.player].alive) return false;
  s.result = { won: false, goal: s.settings.victory.type, day: s.day, resigned: true };
  s.events.push({ type: 'victory', won: false, goal: s.result.goal });
  return true;
}

/** Täglich: Ziel erreicht oder eigenes Land verloren? Setzt s.result genau einmal. */
export function checkVictory(s: GameState): void {
  const p = s.player;
  if (p < 0 || s.result) return;
  if (s.exile) return;
  if (!s.countries[p].alive) { sagaFall(s); return finish(s, false); }
  const g = s.settings.victory;
  switch (g.type) {
    case 'endless': return;
    case 'domination':
      if (s.day % 5 !== 0) return;
      if (controlShare(s, p) >= DOMINATION_SHARE) {
        s.holdDays = (s.holdDays ?? 0) + 5;
        // Die Welt merkt, wer nach der Herrschaft greift: Bedrohung bleibt hoch, Koalitionen bilden sich
        s.countries[p].threat = Math.max(s.countries[p].threat, THREAT_COALITION + 10);
        if (s.holdDays >= DOMINATION_HOLD_DAYS) finish(s, true);
      } else s.holdDays = 0;
      return;
    case 'continent':
      if (s.day % 5 !== 0) return;
      if (controlShare(s, p, goalContinent(s, g)) >= 1) {
        s.holdDays = (s.holdDays ?? 0) + 5;
        if (s.holdDays >= CONTINENT_HOLD_DAYS) finish(s, true);
      } else s.holdDays = 0;
      return;
    case 'prosperity':
      s.prosperityDays = hasHighestIncome(s, p) ? s.prosperityDays + 1 : 0;
      if (s.prosperityDays >= PROSPERITY_DAYS) finish(s, true);
      return;
    case 'space':
      if (s.spaceWinner !== undefined) finish(s, s.spaceWinner === p);
      return;
    case 'wonders':
      if ((s.countries[p].wonders?.length ?? 0) >= WONDER_GOAL) finish(s, true);
      return;
    case 'challenge': {
      if (s.day % 5) return;
      const c = challengeState(s);
      if (!c) return;
      if (c.fail) finish(s, false);
      s.holdDays = c.have >= c.goal ? (s.holdDays ?? 0) + 5 : 0;
      if (s.result) return;
      if (c.have >= c.goal && s.holdDays >= c.hold) finish(s, true);
      else if (s.day > c.until + 10) finish(s, false);
      return;
    }
    case 'campaign':
      if (s.saga?.end) finish(s, s.saga.end !== 'zero');
      return;
    case 'survival':
      if (s.day >= goalYears(g) * 365) finish(s, true);
      return;
    case 'timeLimit':
      if (s.day >= goalYears(g) * 365) finish(s, ranking(s)[0]?.id === p);
      return;
  }
}
