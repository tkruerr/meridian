// Haushalt der KI: Sie vergleicht alle Ausbauten nach Ertrag je Goldstück und spart auf den besten,
// statt zufällig zu bauen. Dazu Heeresgröße, Steuern, Staatskurs und Forschungsziele.

import { botPrint } from './blueprint';
import { botBorrow } from './loan';
import { dutyCounsel, setDuty } from './duty';
import { AI_MAX_ARMIES, ARMY_SIZE, INVEST_GAIN, MIN_RECRUIT, PROJECT_ACADEMY_TECH, PROJECT_TRADE_GAIN, UPKEEP_PER_1000_PER_DAY } from './balance';
import { canInvest, canRally, canRecruitKind, capitalBesieged, disbandArmy, invest, investCost, mercCost, mercsAvailable, rally, rallyCost, recruit, recruitCost } from './actions';
import { power } from './ai-diplomacy';
import type { AiParams } from './ai-params';
import { grandGoal, GROW_GRAND } from './advice';
import { crewCounsel, hireCrew } from './crew';
import { adCounsel, advertise } from './tourism';
import { buildSlots, buildCost, buildInCity, citiesOf, FULL, harborCell, MAX_LEVEL } from './cities';
import { buildGrand, cityLevels, GRAND_IDS, GRAND_LEVELS, GRANDS, grandBlock, grandCities, grandCost, grandSlots } from './grand';
import { linked, relation } from './diplomacy';
import { COURSE_IDS, COURSES, mods, WONDERS, type Fx } from './mods';
import { PROJECTS, projectCost, startProject } from './projects';
import { canCourse, setCourse, setDraft, setTax } from './realm';
import { rand } from './rng';
import { adminShare } from './state';
import { hasTech, techCost, techPath } from './tech';
import { TECHS, TECH_BY_ID } from './techtree';
import { surplus } from './trade';
import { REPAR_SHARE } from './treaty';
import { UNITS } from './units';
import { ruleOf, RULES } from './vassal';
import { rivalDone, startWonder, WONDER_DAYS, wonderBlock, wonderCost, wonderSize } from './wonders';
import { cellDistance } from './grid';
import type { Army, BuildingId, CourseId, GameState, UnitKind } from './types';

/** Wert eines Bündels von Boni, gemessen in Anteilen des eigenen Einkommens. `war` 0…1: wie kriegerisch das Land denkt. */
export function fxValue(fx: Fx, p: AiParams, war: number): number {
  const m = 0.5 + war;
  return (fx.income ?? 0) - 0.25 * (fx.upkeep ?? 0) + 0.12 * (fx.trade ?? 0) + 0.03 * (fx.slots ?? 0) - 0.12 * (fx.admin ?? 0) - 0.15 * (fx.build ?? 0) +
    m * (p.wDmg * (fx.dmg ?? 0) + p.wDef * (fx.def ?? 0) + 0.15 * (fx.hostile ?? 0) + 0.1 * (fx.siege ?? 0) + 0.1 * (fx.speed ?? 0)) +
    p.wRes * (fx.research ?? 0) + p.wMan * ((fx.manpower ?? 0) + 0.6 * (fx.regen ?? 0)) + p.wStab * (fx.stab ?? 0) - 0.1 * (fx.weary ?? 0) + 0.03 * (fx.food ?? 0) -
    0.02 * (fx.oil ?? 0) + 0.05 * (fx.integrate ?? 0) - 0.05 * (fx.threat ?? 0) + 0.04 * ((fx.spy ?? 0) + (fx.spyDef ?? 0) + (fx.fleet ?? 0) + (fx.air ?? 0) + (fx.shield ?? 0));
}

const UNLOCKS: Record<string, number> = { mech: 1.6, mountain: 1, artillery: 0.7, flight: 0.8, navy: 0.3, missiles: 0.5, nuclear: 0.5 };

/** Lohnendstes Forschungsziel ohne Zufall, für Ratschläge an den Spieler. `skip` läuft schon und zählt nicht mehr. */
export function bestTech(s: GameState, id: number, p: AiParams, war: number, skip?: string): string | null {
  // Neue Truppen zählen nur, wo sie etwas nützen: Gebirgsjäger in den Bergen, Schiffe an der Küste
  let hills = 0, land = 0;
  if (s.relief && !hasTech(s, id, 'mountain')) for (const i of s.landCells) if (s.owner[i] === id) { land++; if (s.relief[i] === 1) hills++; }
  const use: Record<string, number> = { mountain: Math.min(1, (3 * hills) / Math.max(1, land)), navy: citiesOf(s, id).some((i) => harborCell(s, i) >= 0) ? 1 : 0 };
  let best: string | null = null, bs = 0;
  for (const t of TECHS) {
    const path = t.id === skip ? [] : techPath(s, id, t.id).filter((x) => x !== skip);
    let v = 0, g = 0;
    for (const x of path) { v += fxValue(TECH_BY_ID[x].fx, p, war) + (UNLOCKS[x] ?? 0) * (use[x] ?? 1) * p.wUnlock * (0.5 + war); g += techCost(s, x); }
    if (g > 0 && v / g > bs) { bs = v / g; best = t.id; }
  }
  return best;
}

/** Forschungsziel mit dem besten Verhältnis von Nutzen zu Kosten, samt allen Voraussetzungen; liefert den ersten Schritt. */
export function pickTech(s: GameState, id: number, p: AiParams): string | null {
  const war = s.countries[id].aggression;
  const cost: Record<string, number> = {};
  let best: string | null = null, bs = -Infinity;
  for (const t of TECHS) {
    const path = techPath(s, id, t.id);
    if (!path.length) continue;
    let v = 0, g = 0;
    for (const x of path) { v += fxValue(TECH_BY_ID[x].fx, p, war) + (UNLOCKS[x] ?? 0) * p.wUnlock * (0.5 + war); g += cost[x] ??= techCost(s, x); }
    const r = (v / g) * (0.9 + 0.2 * rand(s));
    if (r > bs) { bs = r; best = path[0]; }
  }
  return best;
}

/** Unterhalt einer Infanteriearmee am Tag. */
export const armyUpkeep = (s: GameState, id: number): number =>
  (ARMY_SIZE / 1000) * UPKEEP_PER_1000_PER_DAY * s.countries[id].costFactor * Math.max(0.3, 1 + mods(s, id).upkeep);

/** Gefahr 0…1 durch den stärksten unfreundlichen Nachbarn. */
export function danger(s: GameState, id: number): number {
  const mine = Math.max(1, power(s, id));
  let worst = 0;
  for (const n of s.stats[id].neighbors) {
    if (!s.countries[n].alive || linked(s, id, n)) continue;
    const r = relation(s, id, n);
    if (r > 25) continue;
    worst = Math.max(worst, (power(s, n) / mine - 0.6) * (r < -15 ? 1 : 0.6));
  }
  return Math.max(0, Math.min(1, worst));
}

export function pickKind(s: GameState, id: number, p: AiParams): UnitKind {
  if (!s.cities) return 'inf';
  const st = s.stats[id], k = st.kinds ?? {}, land = Math.max(1, st.armies - (k.fleet ?? 0)), gold = s.countries[id].treasury;
  const ok = (x: UnitKind, share: number) => (k[x] ?? 0) < share * land && canRecruitKind(s, id, x) && gold > recruitCost(s, id, ARMY_SIZE, x) * 1.3;
  if (land >= 2 && ok('tank', p.tankShare) && surplus(s, id, 1) >= 0) return 'tank';
  if (ok('mtn', p.mtnShare)) return 'mtn';
  if (land >= 2 && ok('art', p.artShare)) return 'art';
  return 'inf';
}

const BROKE_SHARE = 0.9; // wer pleite ist und mehr als diesen Anteil fürs Heer braucht, wird kleiner
/** Was vom Einkommen wirklich bleibt: ohne Tribut und Reparationen, die das Land zahlt, mit denen, die es bekommt. */
export function netIncome(s: GameState, id: number): number {
  const own = Math.max(0, s.stats[id].income);
  let net = own;
  if (s.countries[id].overlord >= 0) net -= own * RULES[ruleOf(s, id)].share;
  for (const v of s.countries) if (v.alive && v.overlord === id) net += Math.max(0, s.stats[v.id].income) * RULES[ruleOf(s, v.id)].share;
  for (const x of s.treaties ?? []) {
    if (x.kind !== 'repar') continue;
    if (x.on === id) net -= own * REPAR_SHARE;
    else if (x.by === id) net += Math.max(0, s.stats[x.on].income) * REPAR_SHARE;
  }
  return Math.max(0, net);
}

const HOARD_DAYS = 400;
/** Womit das Land planen darf: das bleibende Einkommen oder, bei einem großen Schatz, was dieser auf Dauer hergibt. */
const means = (s: GameState, id: number): number => Math.max(netIncome(s, id), s.countries[id].treasury / HOARD_DAYS);

const RICH_INCOME = 10, RICH_STEP = 3, RICH_ARMIES = 25, REFIT_DAYS = 45;
/** So viele Landarmeen führt ein Bot höchstens. Reiche Großmächte dürfen mehr, sonst liegen Geld und Rekruten brach. */
export const armyCap = (s: GameState, id: number): number =>
  AI_MAX_ARMIES + (s.cities ? Math.max(0, Math.min(RICH_ARMIES, Math.floor((netIncome(s, id) - RICH_INCOME) / RICH_STEP))) : 0);

/** Reiche Länder rüsten im Frieden um: Eine alte Infanterie geht nach Hause, dafür kommen Panzer, Geschütze oder Gebirgsjäger. */
function refit(s: GameState, id: number, spare: number, p: AiParams): void {
  const c = s.countries[id], cap = c.capital, kind = pickKind(s, id, p);
  if (kind === 'inf' || c.manpower < ARMY_SIZE || UNITS[kind].upkeep * armyUpkeep(s, id) > spare || c.treasury < recruitCost(s, id, ARMY_SIZE, kind) + REFIT_DAYS * means(s, id)) return;
  let old: Army | undefined, bd = Infinity;
  for (const a of s.armies) {
    if (a.owner !== id || (a.kind ?? 'inf') !== 'inf' || a.battle || a.gen || a.lore || a.retreating || s.owner[a.cell] !== id) continue;
    const d = cellDistance(a.cell, cap, s.W); // die nächste an der Hauptstadt, die Grenze bleibt besetzt
    if (d < bd) { bd = d; old = a; }
  }
  if (old && disbandArmy(s, id, old.id)) recruit(s, id, false, kind);
}

/** Heer auf die Größe bringen, die sich das Land leisten will. `prep`: ein Krieg steht bevor. */
export function raiseArmies(s: GameState, id: number, enemies: number[], prep: boolean, p: AiParams): void {
  const c = s.countries[id], st = s.stats[id], war = enemies.length > 0;
  const land = st.armies - (st.kinds?.fleet ?? 0);
  const inc = Math.max(0.01, means(s, id)), days = c.treasury / inc;
  const share = war || prep ? p.armyWar + days / p.burn : p.armyPeace * (0.7 + 0.6 * c.aggression) + p.armyDanger * danger(s, id);
  let up = armyUpkeep(s, id) * land;
  if (st.kinds) for (const k in st.kinds) if (k !== 'fleet') up += (UNITS[k as UnitKind].upkeep - 1) * st.kinds[k as UnitKind]! * armyUpkeep(s, id);
  const reserve = war ? 0 : inc * 15;
  const most = armyCap(s, id);
  if (s.cities && !war && !prep && land >= AI_MAX_ARMIES / 2 && (land >= most || up + armyUpkeep(s, id) > share * inc)) refit(s, id, share * inc * 1.3 - up, p);
  for (let k = 0, n = land; k < (war ? 3 : 1); k++) {
    if (n >= most || c.manpower < MIN_RECRUIT * (war ? 1 : 4) || (n > 0 && up + armyUpkeep(s, id) > share * inc)) break;
    // Im Krieg lieber volle Verbände als viele Splitter, außer in der Not
    if (n > 1 && c.manpower < ARMY_SIZE * 0.5) break;
    const kind = pickKind(s, id, p);
    if (c.treasury - reserve < recruitCost(s, id, Math.min(ARMY_SIZE, c.manpower), kind) * 1.05) break;
    if (!recruit(s, id, false, kind)) break;
    n++; up += armyUpkeep(s, id) * UNITS[kind].upkeep;
  }
  // Not: Hauptstadt belagert und keine Rekruten mehr, dann eben Söldner
  if (war && c.manpower < MIN_RECRUIT && mercsAvailable(s, id) > 0 && c.treasury > 1.2 * mercCost(s, id) && capitalBesieged(s, id)) recruit(s, id, true);
  // Pleite droht: schwächste Armee auflösen, bevor alle desertieren
  if (!war && land > 1 && c.treasury < inc * 5 && inc * BROKE_SHARE < st.upkeep) {
    const weak = s.armies.filter((a) => a.owner === id && !a.battle && a.kind !== 'fleet').sort((a, b) => a.strength - b.strength || a.id - b.id)[0];
    if (weak) disbandArmy(s, id, weak.id);
  }
}

/** Alle möglichen Ausbauten vergleichen und den besten bezahlen (oder darauf sparen). */
export function spend(s: GameState, id: number, war: boolean, p: AiParams): void {
  if (Math.floor(s.day / 5) % 2) return; // alle zehn Tage genügt
  const c = s.countries[id], st = s.stats[id], inc = Math.max(0.05, means(s, id));
  const free = c.treasury - inc * (war ? p.reserveWar : p.reservePeace);
  if (free <= 0) return;
  const mind = c.aggression, core = 1 - st.occupied / Math.max(1, st.cells);
  let best = 0, cost = 0, run: (() => void) | null = null;
  const offer = (gain: number, price: number, f: () => void) => {
    const v = (gain * inc) / price;
    if (v > best && v > p.payback && price < p.saveMax * inc) { best = v; cost = price; run = f; }
  };
  if ((c.nextInvest ?? 0) <= s.day) offer(INVEST_GAIN * core, investCost(s, id), () => { if (canInvest(s, id)) invest(s, id); });
  if (!c.building) {
    const price = projectCost(s, id);
    for (const x of PROJECTS) {
      if (c.projects?.includes(x)) continue;
      const g = x === 'trade' ? PROJECT_TRADE_GAIN * core : x === 'academy' ? PROJECT_ACADEMY_TECH * p.wDmg * 2 * (0.5 + mind) : x === 'reform' ? 0.5 * adminShare(s, id) : x === 'levy' ? 0.25 * p.wMan : 0.02 + 0.03 * p.wDef;
      offer(g, price, () => startProject(s, id, x));
    }
  }
  if (s.cities) {
    const list = citiesOf(s, id), n = Math.max(1, list.length) * MAX_LEVEL;
    let jobs = 0;
    for (const i of list) if (s.cities[i].job) jobs++;
    if (jobs < buildSlots(s, id)) {
      const gains: [BuildingId, number][] = [
        ['factory', FULL.factory / n], ['port', FULL.port / n], ['university', (0.6 * p.wRes) / n], ['barracks', (FULL.barracks * p.wMan) / n],
      ];
      const goal = grandGoal(s, id);
      for (const [b, g] of gains) {
        // Gleiche Stufe kostet überall gleich viel: niedrigste Stufe zuerst, dann die größte Stadt
        let pick = -1, bv = Infinity;
        for (const i of list) {
          const x = s.cities[i], lvl = x.b[b] ?? 0, v = lvl * 1e6 - x.pop;
          if (v < bv && lvl < MAX_LEVEL && !x.job && (b !== 'port' || harborCell(s, i) >= 0)) { bv = v; pick = i; }
        }
        if (pick >= 0) offer(g, buildCost(s, id, pick, b), () => buildInCity(s, id, pick, b));
        // Eine Stadt wächst gezielt, bis ein Prachtbau hineinpasst
        if (goal >= 0 && !s.cities[goal].job && (s.cities[goal].b[b] ?? 0) < MAX_LEVEL && (b !== 'port' || harborCell(s, goal) >= 0)) offer(g + GROW_GRAND, buildCost(s, id, goal, b), () => buildInCity(s, id, goal, b));
      }
      // Festung an der Hauptstadt und den größten Städten, wenn Gefahr droht; Flugplatz an einer davon
      const dng = war ? 1 : danger(s, id), air = hasTech(s, id, 'flight');
      for (const i of list.sort((x, y) => s.cities![y].pop - s.cities![x].pop || x - y).slice(0, 3)) {
        const x = s.cities[i];
        if (x.job) continue;
        if ((x.b.fort ?? 0) < MAX_LEVEL) offer((x.cell === c.capital ? 0.03 : 0.012) * p.wDef * 2 * (0.4 + dng) / (1 + (x.b.fort ?? 0)), buildCost(s, id, i, 'fort'), () => buildInCity(s, id, i, 'fort'));
        if (air && (x.b.airbase ?? 0) < MAX_LEVEL) offer(0.012 * p.wDmg * (0.5 + mind) / (1 + (x.b.airbase ?? 0)), buildCost(s, id, i, 'airbase'), () => buildInCity(s, id, i, 'airbase'));
      }
    }
    const own = grandCities(s, id);
    if (own.length < grandSlots(s, id)) {
      let at = -1;
      for (const i of list) if (!s.cities[i].grand && cityLevels(s.cities[i]) >= GRAND_LEVELS && (at < 0 || s.cities[i].pop > s.cities[at].pop || (s.cities[i].cell === c.capital))) at = i;
      const fav = GRAND_IDS[(id * 7 + own.length) % GRAND_IDS.length]; // jedes Land hat seinen Geschmack, sonst stünde überall eine Börse
      if (at >= 0) for (const g of GRAND_IDS) { const b = grandBlock(s, id, at, g, own); if (b === '' || b === 'gold') offer(fxValue(GRANDS[g], p, mind) * (g === fav ? 6 : 1), grandCost(s, id), () => buildGrand(s, id, at, g)); }
    }
    if (!c.wonder && wonderSize(s, id)) for (const w of WONDERS) {
      if (!hasTech(s, id, w.tech)) continue;
      const b = wonderBlock(s, id, w.id);
      // Aussichtslose Wettläufe lässt die KI bleiben, knappe Rückstände nimmt sie an
      if ((b === '' || b === 'gold') && rivalDone(s, id, w.id) > s.day + WONDER_DAYS - 100) offer(0.8 * fxValue(w.fx, p, mind), wonderCost(s, id), () => startWonder(s, id, w.id));
    }
  }
  if (run && free >= cost) (run as () => void)();
}

export function govern(s: GameState, id: number, enemies: number[], p: AiParams): void {
  const c = s.countries[id], st = s.stats[id], war = enemies.length > 0;
  const inc = Math.max(0.05, st.income), days = c.treasury / inc, stab = c.stab ?? 60;
  if ((c.weary ?? 0) > 0.35 && canRally(s, id) && c.treasury > (war ? 1.5 : 3) * rallyCost(s, id)) rally(s, id);
  if (!s.cities) return;
  botBorrow(s, id, war);
  if (!war) { botPrint(s, id); if (Math.floor(s.day / 5) % 6 === id % 6 && crewCounsel(s, id) !== null) hireCrew(s, id); if (Math.floor(s.day / 5) % 12 === id % 12 && adCounsel(s, id)) advertise(s, id); }
  if ((c.nextPolicy ?? 0) <= s.day) {
    const now = c.tax ?? 0;
    const tax = stab < 30 ? -1 : now === 1 ? (stab < p.taxHigh - 17 ? 0 : 1) : stab > p.taxHigh ? 1 : 0;
    const draft = war && c.manpower < st.manpowerCap * 0.2 && stab > 42 ? 1 : 0;
    if (tax !== now) setTax(s, id, tax);
    else if (draft !== (c.draft ?? 0)) setDraft(s, id, draft);
  }
  c.resBudget = war ? (days > p.res2 ? 1 : 0) : days > p.res2 ? 2 : days > p.res1 ? 1 : 0;
  // Zölle: alle drei Monate nachrechnen, jedes Land an einem anderen Tag
  if ((s.day + id * 7) % 90 < 10 && (c.nextDuty ?? 0) <= s.day) { const d = dutyCounsel(s, id); if (d !== null) setDuty(s, id, d); }
  if ((c.nextCourse ?? 0) <= s.day && rand(s) < 0.05) {
    // Kurs nach Lage und Wesen: Kriegerische schätzen Kampfkraft, Friedliche Handel und Forschung
    let best: CourseId = c.course ?? 'balance', bv = fxValue(COURSES[best], p, c.aggression + (war ? 0.4 : 0)) + 0.02;
    for (const x of COURSE_IDS) {
      const v = fxValue(COURSES[x], p, c.aggression + (war ? 0.4 : 0)) + (stab < 40 ? 0.01 * (COURSES[x].stab ?? 0) : 0);
      if (v > bv && canCourse(s, id, x)) { bv = v; best = x; }
    }
    if (best !== (c.course ?? 'balance')) setCourse(s, id, best);
  }
}
