// Ratgeber (nur Spieler): macht aus „Wähle etwas“ einen begründeten Vorschlag. Welches Reichsziel ist zu schaffen, in welcher
// Disziplin lohnt der Schwerpunkt der Epoche, wie stimmt man im Weltrat zum eigenen Vorteil, und welche Forschung bringt am meisten?
// Alles nur gelesen und ohne Zufall: Die Vorschläge ändern am Spielstand nichts.

import { hasInsight, INSIGHT_SHARE } from './insight';
import { GRAND_IDS, GRAND_LEVELS, GRANDS, cityLevels, grandBlock, grandCities, grandCost } from './grand';
import { scholarBlock, scholarGives, scholarPicks } from './scholar';
import { recruitCost } from './actions';
import { bestTarget, neighborRisk, TARGET_ODDS } from './advice';
import { defensePower, power } from './ai-diplomacy';
import { bestTech, fxValue } from './ai-economy';
import { DEFAULT_PARAMS } from './ai-params';
import { ambitionDef, rivalOf } from './ambition';
import { ARMY_SIZE } from './balance';
import { buildBlock, buildCost, citiesOf } from './cities';
import { lobbyCost, tally } from './council';
import { allianceAnswer, alliesOf, canAlly, linked, relation } from './diplomacy';
import { ERA_TOP, eraRanking, focusBlock, TITLES } from './era';
import { PERKS, type Fx } from './mods';
import { atWar, enemiesOf } from './state';
import { hasTech, researchRate, techCost, techPath } from './tech';
import { TECH_BY_ID, TECHS } from './techtree';
import { pactSlots, pactsOf } from './trade';
import type { BuildingId, GameState, GrandId, TitleId } from './types';
import { wonderCost } from './wonders';

const clamp = (v: number, a = 0.05, b = 0.9): number => Math.max(a, Math.min(b, v));
/** So kriegerisch plant der Rat: im Krieg oder neben einem starken Nachbarn zählt Kampfkraft mehr. */
const mood = (s: GameState, p: number): number => (enemiesOf(s, p).length ? 0.7 : neighborRisk(s, p) ? 0.5 : 0.25);

// ---------- Reichsziel ----------

/** Wie gut ein Reichsziel zu schaffen ist, 0…1. Grobe Schätzung aus Lage, Kasse und Nachbarn. */
export function ambitionOdds(s: GameState, p: number, id: string): number {
  const d = ambitionDef(id);
  if (!d) return 0;
  const st = s.stats[p], k = s.countries[p], inc = Math.max(0.05, st.income), days = 365 * d.years, target = bestTarget(s, p);
  const arg = d.arg ? d.arg(s, p) : -1, goal = d.goal(s, p, arg), left = d.delta ? goal : Math.max(0, goal - d.now(s, p, arg));
  const pay = (gold: number) => clamp(0.85 * Math.min(1, (0.35 * inc * days) / Math.max(1e-9, gold)));
  const levels = (b: BuildingId) => {
    const own = citiesOf(s, p).filter((i) => ['', 'gold', 'busy', 'slots'].includes(buildBlock(s, p, i, b)));
    return own.length ? pay((left * 1.4 * own.reduce((n, i) => n + buildCost(s, p, i, b), 0)) / own.length) : 0.3;
  };
  switch (id) {
    case 'realm': return clamp(target ? 0.35 + (0.4 * s.stats[target.c].cells) / goal : 0.2, 0.05, 0.75);
    case 'rival': { const r = rivalOf(s, p), odds = r < 0 ? 0 : power(s, p) / Math.max(1, defensePower(s, r)); return odds >= TARGET_ODDS ? 0.75 : odds >= 1.3 ? 0.5 : 0.2; }
    case 'sword': return enemiesOf(s, p).length ? 0.6 : target ? 0.45 : 0.2;
    case 'dictate': return target ? 0.45 : 0.2;
    case 'lords': return target ? 0.45 : 0.15;
    case 'league': { let near = 0; for (const x of s.countries) if (near < 3 && x.id !== p && canAlly(s, p, x.id) && allianceAnswer(s, x.id, p).ok) near++; return clamp(0.25 + 0.2 * alliesOf(s, p).length + 0.15 * near); }
    case 'traders': return pactSlots(s, p) >= goal ? 0.85 : hasTech(s, p, 'trade') ? 0.4 : 0.65 + 0.05 * pactsOf(s, p).length;
    case 'savants': {
      const cost = TECHS.filter((x) => !hasTech(s, p, x.id)).map((x) => techCost(s, x.id)).sort((a, b) => a - b).slice(0, goal).reduce((a, b) => a + b, 0);
      return clamp((0.7 * days * researchRate(s, p)) / Math.max(1, cost));
    }
    case 'works': return levels('factory');
    case 'bastion': return levels('fort');
    case 'haven': { const risk = neighborRisk(s, p); return enemiesOf(s, p).length ? 0.1 : !risk ? 0.8 : risk.odds >= 2 ? 0.35 : 0.5; }
    case 'waves': {
      const each = (st.upkeep / Math.max(1, st.armyStrength)) * ARMY_SIZE * 1.4, spare = inc - st.upkeep;
      return Math.min(pay(left * recruitCost(s, p, ARMY_SIZE, 'fleet')), spare > left * each ? 0.75 : 0.3) * (hasTech(s, p, 'navy') ? 1 : 0.8);
    }
    case 'marvel': return pay(wonderCost(s, p)) * ((k.techs?.length ?? 0) >= 6 ? 0.9 : 0.5);
    default: return 0.4;
  }
}
export type Grade = 'easy' | 'fair' | 'hard';
export const gradeOf = (odds: number): Grade => (odds >= 0.65 ? 'easy' : odds >= 0.4 ? 'fair' : 'hard');
/** Das Reichsziel aus dem Angebot, das am besten passt: Aussicht mal Wert des bleibenden Vorteils. */
export function ambitionCounsel(s: GameState): { id: string; grades: Record<string, Grade> } | null {
  const p = s.player;
  if (p < 0 || s.ambition || !s.ambitionOffer?.length) return null;
  const war = mood(s, p), grades: Record<string, Grade> = {};
  let id = '', top = -1;
  for (const x of s.ambitionOffer) {
    const odds = ambitionOdds(s, p, x), v = odds ** 1.5 * (0.05 + Math.max(0, fxValue(PERKS[x] ?? {}, DEFAULT_PARAMS, war)));
    grades[x] = gradeOf(odds);
    if (v > top) { top = v; id = x; }
  }
  return { id, grades };
}

// ---------- Epoche ----------

/** Der Schwerpunkt mit dem besten Platz, dessen Erbe noch fehlt. null: nichts zu wählen. */
export function eraCounsel(s: GameState): { id: TitleId; place: number; top: boolean } | null {
  const p = s.player;
  if (p < 0 || focusBlock(s, p) !== '') return null;
  let best: { id: TitleId; place: number; top: boolean } | null = null;
  for (const id of TITLES) {
    if (s.era!.legacy?.includes(id)) continue;
    const place = eraRanking(s, id).findIndex((x) => x.id === p) + 1;
    if (place && (!best || place < best.place)) best = { id, place, top: place <= ERA_TOP };
  }
  return best;
}

// ---------- Weltrat ----------

export type VoteWhy = 'me' | 'friend' | 'foe' | 'threat' | 'gain' | 'poor' | 'far' | 'army' | 'calm' | 'bomb' | 'safe';
/** Wie man über den laufenden Antrag am besten abstimmt. `worth`: was das Ergebnis wert ist, in Tagen Einkommen. */
export function voteCounsel(s: GameState): { yes: boolean; why: VoteWhy; worth: number } | null {
  const p = s.player, m = s.council;
  if (p < 0 || !m || !s.countries[p].alive) return null;
  const k = s.countries[p], st = s.stats[p], x = m.target, load = st.upkeep / Math.max(0.05, st.income);
  switch (m.kind) {
    case 'sanction':
      if (x === p) return { yes: false, why: 'me', worth: 90 };
      if (atWar(s, p, x)) return { yes: true, why: 'foe', worth: 45 };
      return linked(s, p, x) || relation(s, p, x) > 25 ? { yes: false, why: 'friend', worth: 15 } : { yes: true, why: 'threat', worth: st.neighbors.includes(x) ? 30 : 5 };
    case 'aid':
      if (x === p) return { yes: true, why: 'me', worth: 60 };
      if (atWar(s, p, x)) return { yes: false, why: 'foe', worth: 15 };
      if (k.treasury < 0.2 * st.income * 30) return { yes: false, why: 'poor', worth: 2 };
      return linked(s, p, x) || relation(s, p, x) > 25 ? { yes: true, why: 'friend', worth: 5 } : { yes: false, why: 'far', worth: 2 };
    case 'freetrade': return { yes: true, why: 'gain', worth: 30 };
    case 'science': return { yes: true, why: 'gain', worth: 20 };
    case 'health': return { yes: true, why: 'gain', worth: 10 };
    case 'disarm': return enemiesOf(s, p).length || load > 0.3 ? { yes: false, why: 'army', worth: Math.min(90, 0.2 * load * 540) } : { yes: true, why: 'calm', worth: 10 };
    case 'nonuke': return hasTech(s, p, 'nuclear') ? { yes: false, why: 'bomb', worth: 20 } : { yes: true, why: 'safe', worth: 10 };
  }
}
export const LOBBY_MAX = 3, LOBBY_RESERVE = 10;
/** Geht die Abstimmung gegen die eigene Stimme aus, und lässt sie sich mit Werben noch drehen? Nur wenn es den Preis wert ist. */
export function lobbyCounsel(s: GameState): { n: number; cost: number; yes: number; no: number } | null {
  const p = s.player, m = s.council, view = voteCounsel(s);
  if (!m?.vote || !view || view.yes !== m.vote > 0) return null;
  const now = tally(s), price = lobbyCost(s, p), inc = Math.max(0.05, s.stats[p].income);
  if (now.yes > now.no === m.vote > 0) return null;
  for (let n = 1; n <= LOBBY_MAX - Math.abs(m.lobby ?? 0); n++) {
    if ((n * price) / inc > view.worth || s.countries[p].treasury - n * price < LOBBY_RESERVE * inc) return null;
    const v = tally({ ...s, council: { ...m, lobby: (m.lobby ?? 0) + n * m.vote } });
    if (v.yes > v.no === m.vote > 0) return { n, cost: n * price, yes: now.yes, no: now.no };
  }
  return null;
}

// ---------- Forschung ----------

/** Das lohnendste Forschungsziel mit allen Schritten dorthin. null: Es ist schon etwas vorgemerkt oder alles erforscht. */
export function techCounsel(s: GameState): { id: string; steps: number; days: number; fx: Fx } | null {
  const p = s.player, k = s.countries[p];
  if (p < 0 || !s.cities || k.resQueue?.length) return null;
  const goal = bestTech(s, p, DEFAULT_PARAMS, mood(s, p), k.research?.id);
  if (!goal) return null;
  const path = techPath(s, p, goal).filter((x) => x !== k.research?.id), fx: Fx = {};
  for (const x of path) for (const [key, v] of Object.entries(TECH_BY_ID[x].fx) as [keyof Fx, number][]) fx[key] = (fx[key] ?? 0) + v;
  // Jeder Schritt mit seinem eigenen Tempo: Forschungsbund und Geistesblitz helfen nicht bei allem gleich
  const time = (points: number, x?: string): number => points / Math.max(0.01, researchRate(s, p, x));
  const days = path.reduce((n, x) => n + time(techCost(s, x) * (hasInsight(s, p, x) ? 1 - INSIGHT_SHARE : 1), x), k.research ? time(k.research.left) : 0);
  return { id: goal, steps: path.length, days: Math.ceil(days), fx };
}
/** Prachtbau, der jetzt geht: die größte Stadt, die weit genug ist, und die Art, die am meisten bringt. */
export function grandCounsel(s: GameState): { city: number; id: GrandId; cost: number } | null {
  const p = s.player;
  if (p < 0 || !s.cities || !s.countries[p]?.alive) return null;
  let city = -1;
  s.cities.forEach((x, i) => { if (!x.grand && s.owner[x.cell] === p && cityLevels(x) >= GRAND_LEVELS && (city < 0 || x.pop > s.cities![city].pop)) city = i; });
  if (city < 0) return null;
  const own = grandCities(s, p), id = GRAND_IDS.filter((g) => grandBlock(s, p, city, g, own) === '').sort((a, b) => fxValue(GRANDS[b], DEFAULT_PARAMS, 0.4) - fxValue(GRANDS[a], DEFAULT_PARAMS, 0.4))[0];
  return id ? { city, id, cost: grandCost(s, p) } : null;
}
export const SCHOLAR_WORTH = 2; // so viele neue Technologien muss ein Partner mitbringen, damit ihn jemand empfiehlt
export function scholarCounsel(s: GameState): number {
  const p = s.player, c = p < 0 || !s.countries[p]?.alive ? undefined : scholarPicks(s, 1)[0];
  return c !== undefined && scholarBlock(s, c) === '' && scholarGives(s, c, p) >= SCHOLAR_WORTH ? c : -1;
}
