import { forgeFx } from './forge';
import { emptyCells } from './wild';
import { REST_UPKEEP } from './rest';
import { startNavies } from './seapower';
import { SETTLED, SETTLED_INCOME, occOf } from './occupation';
import {
  KM_PER_DEG,
  START_TREASURY_DAYS,
  START_ARMIES_MAX,
  ARMY_SIZE,
  MIN_ARMY,
  ADMIN_MAX,
  ADMIN_PER_DOUBLING,
  BASE_INCOME,
  MERC_UPKEEP_FACTOR,
  UPKEEP_PER_1000_PER_DAY,
  OCCUPIED_INCOME,
  INTEGRATE_DAYS,
  WEARY_MAX_COST,
  PROJECT_LEVY_MANPOWER,
  PROJECT_REFORM_ADMIN,
  cellIncomeOf,
  costFactorFromDev,
  manpowerCapFromPop,
  techFromDev,
  COLD_BOTS, COLD_DAYS,
} from './balance';
import { cellDistance, cellLat, wrapX } from './grid';
import { continentOf } from './continents';
import { hashString } from './rng';
import { relBaseline } from './diplomacy';
import { worldIncomeFactor } from './worldevents';
import { applyWorldStats } from './cities';
import { mods, refreshMods } from './mods';
import { unit } from './units';
import { attachWorld } from './world';
import { applyStartMode } from './startmode';
import {
  NONE as NO_ONE,
  SCN_EMPTY_LAND,
  SCN_WATER,
  type Country,
  type CountryStats,
  type GameState,
  type Scenario,
  type Settings, type StandingId } from './types';

const NONE = NO_ONE; // lokal: in den Schleifen über alle Zellen ist ein importierter Wert im Testlauf spürbar langsamer

export const SAVE_VERSION = 2;

function emptyStats(): CountryStats {
  return {
    cells: 0, occupied: 0, pop: 0, area: 0, income: 0, upkeep: 0, manpowerCap: 0, armyStrength: 0, armies: 0,
    labelX: 0, labelY: 0, labelW: 0, labelCells: 0, samples: [], neighbors: [],
  };
}

const lands: { W: number; terrain: Uint8Array }[] = [];
/** Haben zwei Felder denselben Inhalt? */
function same(a: Uint8Array | Uint16Array, b: Uint8Array | Uint16Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
/**
 * Dasselbe Gelände nur einmal im Speicher: Es ändert sich im Spiel nie, und was sich daraus ergibt (Landmassen, Meere, Küsten), hängt an diesem
 * Feld. So rechnet eine neue Partie oder ein geladener Spielstand es nicht noch einmal aus.
 */
export function sharedLand(terrain: Uint8Array, W: number): Uint8Array {
  const old = lands.find((x) => x.W === W && same(x.terrain, terrain));
  if (old) return old.terrain;
  lands.push({ W, terrain });
  if (lands.length > LAND_KEEP) lands.shift();
  return terrain;
}
const LAND_KEEP = 3;

export function createGame(scn: Scenario, seed = 1, settings: Partial<Settings> = {}): GameState {
  const W = scn.width;
  const H = scn.height;
  const N = W * H;
  const terrain = new Uint8Array(N);
  const owner = new Uint16Array(N).fill(NONE);
  const land: number[] = [];
  for (let i = 0; i < N; i++) {
    const v = scn.grid[i];
    if (v === SCN_WATER) continue;
    terrain[i] = 1;
    land.push(i);
    if (v !== SCN_EMPTY_LAND) owner[i] = v;
  }
  const core = owner.slice();
  const pop = new Float32Array(N);
  const cellIncome = new Float32Array(N);

  const countries: Country[] = scn.countries.map((c, id) => {
    const dev = c.pop > 0 ? (c.gdp * 1e6) / c.pop / 1000 : 1;
    const h = hashString(c.tag);
    return {
      id,
      tag: c.tag,
      name: { de: c.de, en: c.en },
      color: c.color,
      capital: c.capital,
      capitalName: c.capitalName,
      treasury: 0,
      manpower: 0,
      tech: techFromDev(dev),
      dev,
      costFactor: costFactorFromDev(dev),
      aggression: 0.2 + (h % 1000) / 1250, // 0.2 … 1.0
      alive: true,
      continent: continentOf(c.tag),
      overlord: -1,
      threat: 0,
      foreignCells: 0,
      nextImprove: 0,
    };
  });

  const cellCount = new Uint32Array(countries.length);
  for (const i of land) if (owner[i] !== NONE) cellCount[owner[i]]++;
  for (const i of land) {
    const o = owner[i];
    if (o === NONE) continue;
    pop[i] = scn.countries[o].pop / cellCount[o];
    cellIncome[i] = cellIncomeOf(pop[i], countries[o].dev);
  }

  const n = countries.length;
  const s: GameState = {
    version: SAVE_VERSION,
    scenarioId: scn.id,
    startDate: scn.startDate,
    W, H,
    day: 0,
    rng: seed | 0,
    terrain: sharedLand(terrain, W),
    landCells: Int32Array.from(land),
    owner,
    core,
    pop,
    cellIncome,
    countries,
    stats: countries.map(emptyStats),
    armies: [],
    nextArmyId: 1,
    wars: [],
    truces: [],
    alliances: [],
    relations: new Int8Array(n * n),
    warMatrix: new Uint8Array(n * n),
    accessMatrix: new Uint8Array(n * n),
    result: null,
    prosperityDays: 0,
    player: -1,
    settings: { aiAggression: 1, victory: { type: 'endless' }, ...settings },
    events: [],
    ownerVersion: 0,
    warVersion: 0,
    relSeed: seed | 0,
  };
  attachWorld(s, scn);
  // Grundhaltungen: Manche Länder sind sich von Anfang an zugeneigt, andere misstrauen sich
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const v = relBaseline(s, a, b); s.relations[a * n + b] = v; s.relations[b * n + a] = v; }
  updateStats(s);
  updateGeography(s);
  if (s.cities) { applyStartMode(s); updateStats(s); }
  for (const c of countries) {
    const st = s.stats[c.id];
    c.manpower = st.manpowerCap * 0.5;
    c.treasury = st.income * START_TREASURY_DAYS;
    // Jedes Land beginnt mit einem stehenden Heer an der Hauptstadt, je nach Größe 1 bis 4 Armeen
    if (!c.alive || c.capital < 0) continue;
    const count = Math.min(START_ARMIES_MAX, 1 + Math.floor(Math.log2(1 + st.pop / 1e6) / 2));
    const size = Math.min(ARMY_SIZE, st.manpowerCap * 0.5);
    if (size < MIN_ARMY * 2) continue;
    for (let k = 0; k < count; k++) s.armies.push({ id: s.nextArmyId++, owner: c.id, cell: c.capital, next: -1, progress: 0, path: [], strength: size, morale: 1, battle: false, retreating: false });
  }
  startNavies(s);
  updateStats(s);
  return s;
}

/**
 * Zählt die Zelle für `o` als eigenes Kerngebiet? Ja, wenn sie es von Anfang an war oder wenn
 * `o` sie hält und das ursprüngliche Land nicht mehr existiert: ganz eroberte Länder werden eingegliedert.
 */
export function isCore(s: GameState, i: number, o: number): boolean {
  const c = s.core[i];
  return c === o || (c !== NONE && s.owner[i] === o && !s.countries[c].alive);
}

export function atWar(s: GameState, a: number, b: number): boolean {
  if (a === NONE || b === NONE || a === b) return false;
  return s.warMatrix[a * s.countries.length + b] === 1;
}

export function rebuildWarMatrix(s: GameState): void {
  const n = s.countries.length;
  s.warMatrix.fill(0);
  for (const w of s.wars) {
    s.warMatrix[w.a * n + w.b] = 1;
    s.warMatrix[w.b * n + w.a] = 1;
  }
  s.warVersion++;
}

/** Durchmarschrecht: Verbündete sowie Lehnsherr und Vasall dürfen das Land des anderen betreten. */
/** Was Armeen des Spielers ohne eigenen Befehl im Krieg tun. Hat er nichts gewählt, greifen sie an: Das schließt die Verteidigung ein. Als sie nur
 *  daheim warteten, verloren sie auch gegen Schwächere Land (je 40 Probekriege: als Angreifer −7 % statt +31 %, überfallen −5 % statt +37 %). */
export const standingOf = (s: GameState): StandingId => s.standing ?? (s.cities ? 'attack' : 'guard');
export function hasAccess(s: GameState, a: number, b: number): boolean {
  if (a === NONE || b === NONE || a === b) return false;
  return s.accessMatrix[a * s.countries.length + b] === 1;
}

const heldCache = new WeakMap<GameState, { v: number; owner: GameState['owner']; n: Uint32Array }>();
/** Zellen je Kernland c und Besitzer o an Stelle c * n + o. Zählt nur neu, wenn sich Besitz geändert hat (ownerVersion). */
export function heldCells(s: GameState): Uint32Array {
  let h = heldCache.get(s);
  if (h && h.v === s.ownerVersion && h.owner === s.owner) return h.n;
  const n = s.countries.length;
  if (!h) heldCache.set(s, (h = { v: 0, owner: s.owner, n: new Uint32Array(n * n) }));
  h.v = s.ownerVersion; h.owner = s.owner;
  h.n.fill(0);
  // Nebeneinander liegende Zellen haben meist denselben Besitzer und denselben Kern: solche Läufe zählt eine lokale Variable
  const { landCells, core, owner } = s, m = h.n, end = landCells.length;
  let c = -1, o = -1, run = 0;
  for (let k = 0; k < end; k++) {
    const i = landCells[k], a = core[i], b = owner[i];
    if (a === c && b === o) { run++; continue; }
    if (run && c >= 0 && c < n && o >= 0 && o < n) m[c * n + o] += run;
    c = a; o = b; run = 1;
  }
  if (run && c >= 0 && c < n && o >= 0 && o < n) m[c * n + o] += run;
  return h.n;
}

export function rebuildAccessMatrix(s: GameState): void {
  const n = s.countries.length;
  s.accessMatrix.fill(0);
  const set = (a: number, b: number) => { s.accessMatrix[a * n + b] = 1; s.accessMatrix[b * n + a] = 1; };
  for (const al of s.alliances) set(al.a, al.b);
  for (const l of s.leagues ?? []) for (const a of l.members) for (const b of l.members) if (a < b) set(a, b);
  for (const c of s.countries) if (c.overlord >= 0) set(c.id, c.overlord);
  // Gastländer lassen die Truppen des Spielers durch, aber nicht umgekehrt (base.ts)
  for (const b of s.bases ?? []) if (b.ready <= s.day && s.player >= 0) s.accessMatrix[s.player * n + b.host] = 1;
  for (const k of s.transit ?? []) s.accessMatrix[k] = 1; // Wegerecht für Eingeschlossene (corridor.ts), nur in eine Richtung
  s.warVersion++; // Karte zeichnet Verbündete neu
}

export function hasTruce(s: GameState, a: number, b: number): boolean {
  return s.truces.some((t) => ((t.a === a && t.b === b) || (t.a === b && t.b === a)) && t.until > s.day);
}

export function enemiesOf(s: GameState, c: number): number[] {
  const out: number[] = [];
  for (const w of s.wars) {
    if (w.a === c) out.push(w.b);
    else if (w.b === c) out.push(w.a);
  }
  return out;
}

/** Eingeschlafener Krieg: seit vielen Monaten hat niemand gekämpft oder Land gewonnen. */
export const coldWar = (s: GameState, w: GameState['wars'][number]): boolean => !!s.cities && s.day - (w.hot ?? w.start) > (w.a === s.player || w.b === s.player ? COLD_DAYS : COLD_BOTS);
export function findWar(s: GameState, a: number, b: number) {
  return s.wars.find((w) => (w.a === a && w.b === b) || (w.a === b && w.b === a));
}

let rowAreaCache: Float64Array | null = null;
/** Fläche einer Zelle (km²) je Rasterzeile. */
export function rowAreas(W: number, H: number): Float64Array {
  if (rowAreaCache && rowAreaCache.length === H) return rowAreaCache;
  const eq = (KM_PER_DEG * (360 / W)) ** 2;
  rowAreaCache = new Float64Array(H);
  for (let y = 0; y < H; y++) rowAreaCache[y] = eq * Math.cos((cellLat(y, H) * Math.PI) / 180);
  return rowAreaCache;
}

// Fläche jeder Landzelle in der Reihenfolge von landCells (ändert sich nie)
const areaCache = new WeakMap<object, Float64Array>();
function landAreas(s: GameState): Float64Array {
  let a = areaCache.get(s.landCells);
  if (!a) { const row = rowAreas(s.W, s.H); areaCache.set(s.landCells, (a = Float64Array.from(s.landCells, (i) => row[(i / s.W) | 0]))); }
  return a;
}

let acc = new Float64Array(0), alive = new Uint8Array(0), integ = new Float64Array(0), integSpeed = new Float64Array(0);

/** Die Schleife über alle Landzellen aus updateStats, für sich allein, damit sie sauber übersetzt wird. */
function countLand(s: GameState, area: Float64Array, cities: boolean, occInc: number[]): void {
  const owner = s.owner, core = s.core, pop = s.pop, inc = s.cellIncome, cells = s.landCells, settled = s.settled;
  const sum = acc, on = alive, grade = integ, pace = integSpeed;
  // Importierte Werte lokal: In der Schleife über alle Landzellen sind sie im Testlauf spürbar langsamer
  const OCC = OCCUPIED_INCOME, SET = SETTLED_INCOME, FULL = SETTLED, NO = NONE;
  // Nebeneinander liegende Zellen gehören meist demselben Land: dessen vier Hauptzähler laufen in lokalen Variablen mit
  let last = -1, nCells = 0, nPop = 0, nArea = 0, nInc = 0;
  for (let k = 0; k < cells.length; k++) {
    const i = cells[k];
    const o = owner[i];
    if (o === NO) continue;
    const b = o * 8;
    if (o !== last) {
      if (last >= 0) { const q = last * 8; sum[q] = nCells; sum[q + 1] = nPop; sum[q + 2] = nArea; sum[q + 6] = nInc; }
      last = o; nCells = sum[b]; nPop = sum[b + 1]; nArea = sum[b + 2]; nInc = sum[b + 6];
    }
    nCells++;
    nPop += pop[i];
    nArea += area[k];
    const c = core[i];
    if (c === o) { nInc += inc[i]; continue; } // eigenes Kernland: der Normalfall
    const set = settled !== undefined ? settled[i] / FULL : 0;
    const own = c !== NO && on[c] === 0;
    let f = 1;
    if (!own) { sum[b + 3] += 1 - 0.8 * set; f = OCC + SET * set; } // Eingelebtes überdehnt kaum noch
    else {
      // Gebiet eines eroberten Landes: Einkommen steigt über INTEGRATE_DAYS von „besetzt“ auf voll
      const g = grade[c] < 0 ? -1 : grade[c] * pace[o];
      if (g >= 0 && g < 1) { f = Math.max(OCC + (1 - OCC) * g, OCC + SET * set); sum[b + 4]++; sum[b + 5] += g; }
    }
    if (f < 1 && cities) f = Math.min(1, f * occInc[o]);
    const v = inc[i] * f;
    nInc += v;
    if (f < 1) sum[b + 7] += v;
  }
  if (last >= 0) { const q = last * 8; sum[q] = nCells; sum[q + 1] = nPop; sum[q + 2] = nArea; sum[q + 6] = nInc; }
}

/** Tägliche Kennzahlen: Fläche, Bevölkerung, Einkommen, Unterhalt. */
export function updateStats(s: GameState): void {
  refreshMods(s);
  const st = s.stats;
  for (const x of st) {
    x.kinds = {};
    x.cells = 0; x.occupied = 0; x.pop = 0; x.area = 0; x.income = 0; x.upkeep = 0; x.armyStrength = 0; x.armies = 0; x.integrating = 0; x.integration = 0; x.incOther = 0; x.upMerc = 0; delete x.asleep;
  }
  const n = s.countries.length;
  const area = landAreas(s);
  // Zähler in typisierten Puffern statt in Objekten: diese Schleife läuft täglich über alle Landzellen.
  if (acc.length !== n * 8) { acc = new Float64Array(n * 8); alive = new Uint8Array(n); integ = new Float64Array(n); integSpeed = new Float64Array(n); }
  acc.fill(0);
  for (let c = 0; c < n; c++) {
    const cc = s.countries[c];
    alive[c] = cc.alive ? 1 : 0;
    integSpeed[c] = 1 + mods(s, c).integrate;
    // Integrationsgrad eines eroberten Landes (-1: nicht mehr in Integration)
    const fell = cc.fellOn;
    integ[c] = fell !== undefined && s.day - fell < INTEGRATE_DAYS ? Math.max(0, (s.day - fell) / INTEGRATE_DAYS) : -1;
  }
  countLand(s, area, !!s.cities, s.countries.map((c) => occOf(s, c.id).income));
  for (let c = 0; c < n; c++) {
    const x = st[c], b = c * 8;
    x.cells = acc[b]; x.pop = acc[b + 1]; x.area = acc[b + 2]; x.occupied = Math.round(acc[b + 3]);
    x.integrating = acc[b + 4]; x.integration = acc[b + 5]; x.income = acc[b + 6]; x.incOther = acc[b + 7];
  }
  for (const a of s.armies) {
    const x = st[a.owner];
    x.armies++;
    if (a.kind) x.kinds![a.kind] = (x.kinds![a.kind] ?? 0) + 1;
    if (a.kind !== 'fleet') x.armyStrength += a.strength; // Schiffe zählen nicht zur Landmacht
    const up = (a.strength / 1000) * UPKEEP_PER_1000_PER_DAY * s.countries[a.owner].costFactor * (a.merc ? MERC_UPKEEP_FACTOR : 1) * unit(a).upkeep * (a.rest === -1 ? REST_UPKEEP : 1) * forgeFx(s, a.owner, a.kind, 3);
    if (a.rest && a.kind !== 'fleet') x.asleep = (x.asleep ?? 0) + a.strength;
    x.upkeep += up;
    if (a.merc) x.upMerc = (x.upMerc ?? 0) + up;
  }
  for (const c of s.countries) {
    const x = st[c.id];
    x.manpowerCap = manpowerCapFromPop(x.pop) * (c.projects?.includes('levy') ? PROJECT_LEVY_MANPOWER : 1);
    if (x.cells > x.occupied) x.income += BASE_INCOME * c.costFactor;
    x.income *= worldIncomeFactor(s, c.id);
    if (c.air) x.upkeep += c.air * 20 * UPKEEP_PER_1000_PER_DAY * c.costFactor;
    x.pay = x.upkeep;
    x.upkeep *= Math.max(0.3, 1 + mods(s, c.id).upkeep);
  }
  applyWorldStats(s);
  for (const c of s.countries) {
    const x = st[c.id];
    if (x.integrating) x.integration = (x.integration ?? 0) / x.integrating;
    x.admin = x.income * adminShare(s, c.id);
    x.upkeep += x.admin;
    x.weary = x.income * (c.weary ?? 0) * WEARY_MAX_COST;
    x.upkeep += x.weary;
  }
}

// Zellen des Ursprungslandes je Land (Kerngebiete ändern sich nie, daher einmal je Spielstand)
const coreCounts = new WeakMap<GameState, Int32Array>();
export function coreCount(s: GameState, c: number): number {
  let cc = coreCounts.get(s);
  if (!cc || cc.length !== s.countries.length) {
    cc = new Int32Array(s.countries.length);
    for (let k = 0; k < s.landCells.length; k++) { const o = s.core[s.landCells[k]]; if (o >= 0 && o < cc.length) cc[o]++; }
    coreCounts.set(s, cc);
  }
  return cc[c];
}

/** Anteil des Einkommens, den die Verwaltung eines über sein Ursprungsland hinaus gewachsenen Reiches kostet. */
export function adminShare(s: GameState, c: number): number {
  const base = Math.max(1, coreCount(s, c)), cells = s.stats[c].cells - emptyCells(s, c);
  if (cells <= base) return 0;
  const reform = s.countries[c].projects?.includes('reform') ? PROJECT_REFORM_ADMIN : 1;
  return Math.min(ADMIN_MAX, ADMIN_PER_DOUBLING * Math.log2(cells / base)) * reform * Math.max(0.2, 1 + mods(s, c).admin);
}

// Wiederverwendete Puffer für updateGeography (vermeidet ~5 MB Neuanlage je Aufruf)
let geoSeen = new Uint8Array(0);
let geoUx = new Float64Array(0);
let geoQueue = new Int32Array(0);
const GEO_DX = [-1, 0, 1, -1, 1, -1, 0, 1];
const GEO_DY = [-1, -1, -1, 0, 0, 1, 1, 1];

export const SEA_REACH = 6; // so viele Meeresfelder (je ~45 km) trennen Seenachbarn höchstens
const SEA_PAIRS_PER_CORE = 3;
const seaPairCache = new WeakMap<GameState, Int32Array>();
const pairsOf: { terrain: Uint8Array; core: Uint16Array; n: number; pairs: Int32Array }[] = []; // die letzten Ergebnisse, für neue und geladene Partien mit derselben Karte

/**
 * Zellpaare (Küste, Küste) verschiedener Ursprungsländer, die höchstens SEA_REACH Meeresfelder trennen.
 * Hängt nur von Gelände und Kerngebieten ab, wird also einmal je Spielstand berechnet. Je Länderpaar
 * genügen wenige Vertreter; der aktuelle Besitzer dieser Zellen macht Länder zu Seenachbarn.
 */
export function seaPairs(s: GameState): Int32Array {
  const hit = seaPairCache.get(s);
  if (hit) return hit;
  const { W, H, terrain, core } = s;
  const old = pairsOf.find((x) => x.terrain === terrain && x.n === s.countries.length && same(x.core, core));
  if (old) { seaPairCache.set(s, old.pairs); return old.pairs; }
  const N = W * H, n = s.countries.length;
  const stamp = new Int32Array(N), depth = new Uint8Array(N), queue = new Int32Array(N);
  const per = new Uint8Array(n * n);
  const out: number[] = [];
  let mark = 0;
  for (let k = 0; k < s.landCells.length; k++) {
    const i = s.landCells[k], ca = core[i];
    if (ca === NONE || ca >= n) continue;
    const x0 = i % W, y0 = (i / W) | 0;
    mark++;
    let head = 0, tail = 0;
    // Startfelder: angrenzendes Meer
    for (let d = 0; d < 8; d++) {
      const ny = y0 + GEO_DY[d];
      if (ny < 0 || ny >= H) continue;
      let nx = x0 + GEO_DX[d];
      if (nx < 0) nx += W; else if (nx >= W) nx -= W;
      const j = ny * W + nx;
      if (terrain[j] === 0 && stamp[j] !== mark) { stamp[j] = mark; depth[j] = 1; queue[tail++] = j; }
    }
    while (head < tail) {
      const j = queue[head++];
      const x = j % W, y = (j / W) | 0;
      for (let d = 0; d < 8; d++) {
        const ny = y + GEO_DY[d];
        if (ny < 0 || ny >= H) continue;
        let nx = x + GEO_DX[d];
        if (nx < 0) nx += W; else if (nx >= W) nx -= W;
        const m = ny * W + nx;
        if (stamp[m] === mark) continue;
        stamp[m] = mark;
        if (terrain[m] === 0) {
          if (depth[j] < SEA_REACH) { depth[m] = depth[j] + 1; queue[tail++] = m; }
          continue;
        }
        const cb = core[m];
        if (cb === NONE || cb >= n || cb === ca) continue;
        const key = ca < cb ? ca * n + cb : cb * n + ca;
        if (per[key] >= SEA_PAIRS_PER_CORE) continue;
        per[key]++;
        out.push(i, m);
      }
    }
  }
  const res = Int32Array.from(out);
  seaPairCache.set(s, res);
  pairsOf.push({ terrain, core: core.slice(), n, pairs: res });
  if (pairsOf.length > LAND_KEEP) pairsOf.shift();
  return res;
}

/**
 * Seltenere, teurere Auswertung: größte zusammenhängende Fläche (für die Beschriftung),
 * Stichprobe eigener Zellen und Landnachbarn je Land.
 */
export function updateGeography(s: GameState): void {
  for (const _ of geographyParts(s)) { /* ohne Pause weiter */ }
}
const GEO_PART = 45000; // so viele Landzellen je Teil
/** Dasselbe in Teilen: Nach jedem yield darf ein Bild gezeichnet werden. Die Ergebnisse erscheinen erst am Ende. */
export function* geographyParts(s: GameState): Generator<void, void> {
  const { W, H, owner } = s;
  const N = W * H;
  const n = s.countries.length;
  if (geoSeen.length !== N) {
    geoSeen = new Uint8Array(N);
    geoUx = new Float64Array(N);
    geoQueue = new Int32Array(N);
  } else geoSeen.fill(0);
  const seen = geoSeen, ux = geoUx, queue = geoQueue;
  const bCells = new Int32Array(n), bSx = new Float64Array(n), bSy = new Float64Array(n), bMinX = new Float64Array(n), bMaxX = new Float64Array(n);
  const nb = new Uint8Array(n * n);
  const sampleStep = new Uint32Array(n);
  for (const c of s.countries) sampleStep[c.id] = Math.max(1, Math.floor(s.stats[c.id].cells / 24));
  const sampleCount = new Uint32Array(n);
  const picked: number[][] = s.stats.map(() => []);
  let todo = GEO_PART;

  for (let k = 0; k < s.landCells.length; k++) {
    const start = s.landCells[k];
    const o = owner[start];
    if (o === NONE || seen[start]) continue;
    let head = 0, tail = 0;
    queue[tail++] = start;
    seen[start] = 1;
    ux[start] = start % W;
    let cells = 0, sx = 0, sy = 0, minX = Infinity, maxX = -Infinity;
    if (todo <= 0) { todo = GEO_PART; yield; }
    const samples = picked[o];
    const step = sampleStep[o];
    const row = o * n;
    while (head < tail) {
      const i = queue[head++];
      cells++;
      const x = ux[i];
      const y = (i / W) | 0;
      const rx = i - y * W;
      sx += x; sy += y;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (sampleCount[o]++ % step === 0 && samples.length < 32) samples.push(i);
      // Mitten im Land (der Normalfall): keine Grenze möglich, nur die vier direkten Nachbarn vormerken
      if (rx > 0 && rx < W - 1 && y > 0 && y < H - 1 && owner[i - W - 1] === o && owner[i - W] === o && owner[i - W + 1] === o && owner[i - 1] === o && owner[i + 1] === o && owner[i + W - 1] === o && owner[i + W] === o && owner[i + W + 1] === o) {
        if (!seen[i - W]) { seen[i - W] = 1; ux[i - W] = x; queue[tail++] = i - W; }
        if (!seen[i - 1]) { seen[i - 1] = 1; ux[i - 1] = x - 1; queue[tail++] = i - 1; }
        if (!seen[i + 1]) { seen[i + 1] = 1; ux[i + 1] = x + 1; queue[tail++] = i + 1; }
        if (!seen[i + W]) { seen[i + W] = 1; ux[i + W] = x; queue[tail++] = i + W; }
        continue;
      }
      for (let d = 0; d < 8; d++) {
        const ny = y + GEO_DY[d];
        if (ny < 0 || ny >= H) continue;
        let nx = rx + GEO_DX[d];
        if (nx < 0) nx += W; else if (nx >= W) nx -= W;
        const j = ny * W + nx;
        const oj = owner[j];
        if (oj === o) {
          if (!seen[j] && (GEO_DX[d] === 0 || GEO_DY[d] === 0)) {
            seen[j] = 1;
            ux[j] = x + GEO_DX[d];
            queue[tail++] = j;
          }
        } else if (oj !== NONE) {
          nb[row + oj] = 1;
        }
      }
    }
    todo -= cells;
    if (cells > bCells[o]) { bCells[o] = cells; bSx[o] = sx; bSy[o] = sy; bMinX[o] = minX; bMaxX[o] = maxX; }
  }
  // Nachbarn über schmale Meerengen: sonst führten Inselstaaten nie einen Krieg und fänden keine Partner
  const sp = seaPairs(s);
  for (let k = 0; k < sp.length; k += 2) {
    const a = owner[sp[k]], b = owner[sp[k + 1]];
    if (a !== b && a !== NONE && b !== NONE) { nb[a * n + b] = 1; nb[b * n + a] = 1; }
  }
  for (const c of s.countries) {
    const st = s.stats[c.id];
    const id = c.id;
    st.samples = picked[id];
    st.labelCells = bCells[id];
    if (bCells[id] > 0) {
      st.labelX = wrapX(bSx[id] / bCells[id] + 0.5, W);
      st.labelY = bSy[id] / bCells[id] + 0.5;
      st.labelW = bMaxX[id] - bMinX[id] + 1;
    }
    st.neighbors = [];
    for (let j = 0; j < n; j++) if (nb[id * n + j]) st.neighbors.push(j);
  }
}
/** Fehlt das Gold für einen Preis? Was nichts kostet, geht auch mit Schulden. */
export const lacks = (s: GameState, c: number, cost: number): boolean => cost > 0 && s.countries[c].treasury < cost;
/** Wie nah zwei Länder einander sind: Nachbarn 1, sonst nach dem Abstand der Hauptstädte bis fast 0. */
export function nearness(s: GameState, a: number, b: number): number {
  if (s.stats[a].neighbors.includes(b)) return 1;
  const x = s.countries[a].capital, y = s.countries[b].capital;
  return x < 0 || y < 0 ? 0 : 1 / (1 + (cellDistance(x, y, s.W) / NEAR_CELLS) ** 3);
}
const NEAR_CELLS = 35;
