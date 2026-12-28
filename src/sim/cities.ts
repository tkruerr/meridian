// Städte und Rohstoffe: Jede Stadt gehört, wem ihre Zelle gehört. Gebäude wirken nach Ausbaugrad des ganzen Landes
// (Summe der Stufen geteilt durch das Maximum), damit kleine Länder mit einer Stadt genauso viel davon haben wie große.

import { bornName } from './christen';
import { DUTY, dutyOf, pactValue } from './duty';
import { bloomIncome } from './bloom';
import { grandStep, grandTaken } from './grand';
import { noteCapture } from './capture';
import { slumpLoss } from './bubble';
import { branchIncome } from './firm';
import { baseRent } from './base';
import { isYoung } from './found';
import { roadIncome } from './road';
import { visitIncome } from './tourism';
import { wallRent } from './wall';
import { storeRelease } from './store';
import { straitIncome } from './strait';
import { bump } from './counters';
import { cellDistance } from './grid';
import { dealPrice, resPrice } from './market';
import { mods, stability } from './mods';
import { hasTech, RES_BUDGET, setUniShare } from './tech';
import { roleTaken } from './role';
import { atWar } from './state';
import { NONE, type BuildingId, type City, type GameState, type Res } from './types';

export const BUILDINGS: readonly BuildingId[] = ['factory', 'barracks', 'fort', 'university', 'port', 'airbase'];
export const MAX_LEVEL = 3;
export const BUILD_DAYS = 120; // je Stufe 60 Tage mehr
export const BUILD_SLOTS = 3; // so viele Städte können am Anfang gleichzeitig bauen
export const SLOT_CITIES = 15, SLOT_SIZE_MAX = 3, SLOT_TECHS = ['rail', 'automation'] as const; // je so viele Städte und je Technologie eine Baustelle mehr
/** Kosten je Stufe in Tagen Einkommen: `n` wird durch die Zahl der Städte geteilt, `f` ist fest. */
const COST: Record<BuildingId, { n: number; f: number }> = {
  factory: { n: 150, f: 0 }, barracks: { n: 90, f: 0 }, university: { n: 110, f: 0 }, port: { n: 60, f: 4 }, fort: { n: 0, f: 12 }, airbase: { n: 0, f: 18 },
};
export const FULL: Record<'factory' | 'port' | 'barracks', number> = { factory: 0.3, port: 0.15, barracks: 0.4 };

export const FOOD_DIV = 6;
export const IRON_DIV = 3; // Fabriken: ein Drittel der Wurzel aller Stufen, sonst bräuchte die Welt ein Vielfaches ihrer Förderung

const cellMaps = new WeakMap<City[], Map<number, number>>();
/** Index der Stadt auf dieser Zelle oder -1. */
export function cityAt(s: GameState, cell: number): number {
  if (!s.cities) return -1;
  let m = cellMaps.get(s.cities);
  if (!m) cellMaps.set(s.cities, (m = new Map(s.cities.map((c, i) => [c.cell, i]))));
  return m.get(cell) ?? -1;
}

export const cityOwner = (s: GameState, i: number): number => s.owner[s.cities![i].cell];
export function citiesOf(s: GameState, c: number): number[] {
  const out: number[] = [], all = s.cities, owner = s.owner;
  if (all) for (let i = 0; i < all.length; i++) if (owner[all[i].cell] === c) out.push(i);
  return out;
}

const coast = new WeakMap<City[], Int32Array>();
const HARBOR_RANGE = 3; // Zellen (≈ 130 km): Flusshäfen wie Hamburg oder London zählen mit
const SEA_MIN = 100; // kleinere Gewässer sind Binnenseen ohne Weg aufs Meer
/** Hafenstädte an Flüssen und Fjorden: Hier legen Seeschiffe an, obwohl das offene Meer ein Stück weg ist */
const RIVER_PORTS = new Set(['Hamburg', 'Bremen', 'London', 'Belém', 'Macapá', 'Matadi', 'Qaanaaq', 'Narsarsuaq', 'Sues', 'Bordeaux', 'Nantes', 'Kalkutta', 'Palembang', 'Port Harcourt', 'Bergen', 'Trondheim', 'Sundsvall', 'Glasgow', 'Washington', 'Portland']);
const SHORE = 1.5; // Zellen (≈ 65 km)
/** Hafen wie bei harborCell, aber nur, wo man wirklich Schiffe sieht: nicht in Mailand, Turin oder Florenz. */
export function seaPort(s: GameState, i: number): number { const h = harborCell(s, i); return h >= 0 && (RIVER_PORTS.has(bornName(s.cities![i])) || cellDistance(h, s.cities![i].cell, s.W) <= SHORE) ? h : -1; }
/** Nächste Meereszelle vor der Stadt oder -1 (Binnenstadt). */
export function harborCell(s: GameState, i: number): number {
  const list = s.cities!;
  let m = coast.get(list);
  if (!m) {
    const sea = openSea(s);
    m = new Int32Array(list.length).fill(-1);
    list.forEach((c, k) => {
      const x = c.cell % s.W, y = (c.cell / s.W) | 0;
      const cos = Math.max(0.2, Math.cos((0.5 - (y + 0.5) / s.H) * Math.PI)); // Zellen werden zu den Polen hin schmaler
      const wide = Math.ceil(HARBOR_RANGE / cos);
      let best = Infinity;
      for (let dy = -HARBOR_RANGE; dy <= HARBOR_RANGE; dy++) for (let dx = -wide; dx <= wide; dx++) {
        if (y + dy < 0 || y + dy >= s.H) continue;
        const j = (y + dy) * s.W + ((x + dx + s.W) % s.W), d = dx * dx * cos * cos + dy * dy;
        if (d < best && d <= HARBOR_RANGE * HARBOR_RANGE && sea[j]) { best = d; m![k] = j; }
      }
    });
    coast.set(list, m);
  }
  return m[i];
}
/** Wasserzellen, die zu einem großen Gewässer gehören. */
const seas = new WeakMap<Uint8Array, Uint8Array>();
function openSea(s: GameState): Uint8Array {
  const old = seas.get(s.terrain);
  if (old) return old;
  const { W, H, terrain } = s, out = new Uint8Array(W * H), seen = new Uint8Array(W * H);
  for (let start = 0; start < W * H; start++) {
    if (terrain[start] || seen[start]) continue;
    const part = [start];
    seen[start] = 1;
    for (let q = 0; q < part.length; q++) {
      const c = part[q], x = c % W, y = (c / W) | 0;
      for (const n of [y * W + ((x + 1) % W), y * W + ((x - 1 + W) % W), y > 0 ? c - W : -1, y < H - 1 ? c + W : -1]) if (n >= 0 && !terrain[n] && !seen[n]) { seen[n] = 1; part.push(n); }
    }
    if (part.length >= SEA_MIN) for (const c of part) out[c] = 1;
  }
  seas.set(s.terrain, out);
  return out;
}

/** Festungsstufe der Stadt auf dieser Zelle. */
export function fortAt(s: GameState, cell: number): number {
  const i = cityAt(s, cell);
  return i < 0 ? 0 : (s.cities![i].b.fort ?? 0);
}

export function buildCost(s: GameState, c: number, i: number, b: BuildingId): number {
  const lvl = s.cities![i].b[b] ?? 0;
  const n = Math.max(1, s.stats[c].cityCount ?? 1);
  const k = COST[b];
  return Math.max(0.5, Math.max(0.05, s.stats[c].income) * (k.n / n + k.f) * (0.8 + 0.2 * (lvl + 1)) * (1 + mods(s, c).build));
}

export function buildJobs(s: GameState, c: number): number {
  let n = 0;
  for (const x of s.cities ?? []) if (x.job && s.owner[x.cell] === c) n++;
  return n;
}

/** Baustellen, die ein Land zugleich betreiben kann: Große Länder und solche mit Schnellbahnen und Automatisierung schaffen mehr, dazu kommen angeworbene Bautrupps. */
export const buildSlots = (s: GameState, c: number): number =>
  BUILD_SLOTS + Math.min(SLOT_SIZE_MAX, Math.floor((s.stats[c].cityCount ?? 0) / SLOT_CITIES)) + SLOT_TECHS.filter((t) => hasTech(s, c, t)).length + (s.countries[c].crews ?? 0);
export type BuildBlock = '' | 'max' | 'busy' | 'slots' | 'gold' | 'coast' | 'tech' | 'war' | 'young';
export function buildBlock(s: GameState, c: number, i: number, b: BuildingId): BuildBlock {
  const x = s.cities?.[i];
  if (!x || s.owner[x.cell] !== c) return 'war';
  if (isYoung(x)) return 'young';
  if ((x.b[b] ?? 0) >= MAX_LEVEL) return 'max';
  if (x.job) return 'busy';
  if (b === 'port' && harborCell(s, i) < 0) return 'coast';
  if (b === 'airbase' && !hasTech(s, c, 'flight')) return 'tech';
  if (buildJobs(s, c) >= buildSlots(s, c)) return 'slots';
  return s.countries[c].treasury < buildCost(s, c, i, b) ? 'gold' : '';
}

export function buildInCity(s: GameState, c: number, i: number, b: BuildingId): boolean {
  if (!BUILDINGS.includes(b) || buildBlock(s, c, i, b) !== '') return false;
  const x = s.cities![i];
  s.countries[c].treasury -= buildCost(s, c, i, b);
  x.job = { b, done: s.day + BUILD_DAYS + 60 * (x.b[b] ?? 0) };
  return true;
}

export function cityStep(s: GameState): void {
  if (!s.cities) return;
  for (let i = 0; i < s.cities.length; i++) {
    const x = s.cities[i];
    if (x.grand) grandStep(s, i);
    if (!x.job || x.job.done > s.day) continue;
    const { b } = x.job;
    delete x.job;
    const level = (x.b[b] = Math.min(MAX_LEVEL, (x.b[b] ?? 0) + 1));
    const o = s.owner[x.cell];
    if (o === s.player) bump(s, 'built');
    if (o !== NONE) s.events.push({ type: 'cityBuilt', country: o, city: i, b, level });
  }
}

/** Eine Stadt wechselt den Besitzer: Baustellen gehen verloren, jedes Gebäude verliert eine Stufe. */
export function onCityTaken(s: GameState, cell: number, from: number, by: number): void {
  const i = cityAt(s, cell);
  if (i < 0) return;
  const x = s.cities![i];
  delete x.job;
  if (s.cleared?.city === i) delete s.cleared; else damageCity(x); // geräumt: Die Anlagen sind schon fort
  if (by === s.player) bump(s, 'cities');
  s.events.push({ type: 'cityTaken', city: i, from, by });
  roleTaken(s, i, from, by);
  grandTaken(s, i, from, by);
  noteCapture(s, i, from, by);
}
export function damageCity(x: City): void {
  for (const k of BUILDINGS) if (x.b[k]) { x.b[k] = x.b[k]! - 1; if (!x.b[k]) delete x.b[k]; }
}

/** Bedarf an Nahrung: wächst mit der Wurzel der Einwohnerzahl, Kleinstaaten versorgen sich selbst. */
export const foodNeed = (pop: number): number => Math.floor(Math.sqrt(pop / 1e6) / FOOD_DIV);

export { resPrice };

/** Versorgungsgrad 0…1 eines Rohstoffs (1 = genug), Stand des letzten Wirtschaftstags. */
export function supplyRatio(s: GameState, c: number, r: Res): number {
  return s.countries[c].supply?.[r] ?? 1;
}
/** Teil von economyStep: Versorgungsgrade festhalten, damit Speichern und Laden nichts am Kampf ändert. */
export function recordSupply(s: GameState): void {
  if (!s.deposits) return;
  for (const c of s.countries) {
    const st = s.stats[c.id];
    if (!c.alive || !st.dem) { delete c.supply; continue; }
    const v = [0, 1, 2].map((r) => (st.dem![r] > 0 ? Math.max(0, Math.min(1, st.sup![r] / st.dem![r])) : 1));
    if (v.every((x) => x === 1)) delete c.supply; else c.supply = v;
  }
}

/** Was eine weitere Stufe eines Gebäudes im ganzen Land bringt, als Anteil (0: wirkt nur vor Ort). */
export function stepGain(s: GameState, c: number, b: BuildingId): number {
  const full = b === 'university' ? 0.6 : b === 'factory' || b === 'port' || b === 'barracks' ? FULL[b] : 0;
  return full / Math.max(1, (s.stats[c].cityCount ?? 0) * MAX_LEVEL);
}
const CITY_FIELDS = 8;
/**
 * Teil von updateStats: Städte, Rohstoffe, Handel, Stabilität, Sanktionen und Blockaden auf Einkommen, Unterhalt
 * und Rekruten anrechnen. `x.income` enthält bis hierher das Einkommen der Gebiete.
 */
export function applyWorldStats(s: GameState): void {
  const n = s.countries.length;
  const acc = new Float64Array(n * CITY_FIELDS); // Zahl, Fabrik, Kaserne, Universität, Hafen, Flugplatz, Einwohner jetzt und am Anfang
  for (const x of s.cities ?? []) {
    const o = s.owner[x.cell];
    if (o === NONE || isYoung(x)) continue; // im Aufbau: zählt noch nicht zum Ausbaugrad
    const k = o * CITY_FIELDS;
    acc[k]++;
    acc[k + 1] += x.b.factory ?? 0; acc[k + 2] += x.b.barracks ?? 0; acc[k + 3] += x.b.university ?? 0; acc[k + 4] += x.b.port ?? 0; acc[k + 5] += x.b.airbase ?? 0; acc[k + 6] += x.pop; acc[k + 7] += x.from ?? x.pop;
  }
  const uni = new Float64Array(n);
  const sanctioned = new Set((s.resolutions ?? []).filter((r) => r.kind === 'sanction').map((r) => r.target));
  for (const c of s.countries) {
    const x = s.stats[c.id], k = c.id * CITY_FIELDS, m = mods(s, c.id);
    const cap = Math.max(1, acc[k] * MAX_LEVEL);
    x.cityCount = acc[k];
    uni[c.id] = acc[k + 3] / cap;
    const base = x.income;
    const port = (acc[k + 4] / cap) * FULL.port * (s.worldEvent?.kind === 'pirates' ? 0 : 1);
    const duty = DUTY[dutyOf(s, c.id)];
    x.cityIncome = base * ((acc[k + 1] / cap) * FULL.factory + port) * (1 + duty.city) + base * (acc[k + 7] > 0 ? bloomIncome(acc[k + 6] / acc[k + 7] - 1) : 0);
    let f = 1 + m.income + duty.income + (stability(s, c.id) - 60) * 0.0025 - (c.blockade ?? 0);
    if (sanctioned.has(c.id)) f -= 0.12;
    if (s.slump) f -= slumpLoss(s, c.id);
    if (s.pinch) f -= c.id === s.player ? s.pinch.loss : c.id === s.pinch.by ? s.pinch.back ?? 0 : 0;
    if (s.straits?.loss) f -= s.straits.loss[c.id] ?? 0; // gesperrte Meerengen (strait.ts)
    if (s.squeeze) f -= c.id === s.squeeze.foe ? s.squeeze.grip : c.id === s.player ? s.squeeze.cost : 0; // Handelskrieg
    x.gross = base + x.cityIncome;
    x.income = x.gross * Math.max(0.3, f);
    x.manpowerCap *= Math.max(0.3, 1 + m.manpower + (acc[k + 2] / cap) * FULL.barracks);
    x.tradeIncome = 0; x.tradeCost = 0; x.resCost = 0; x.toll = 0; x.road = 0;
    const kinds = x.kinds ?? {};
    const motor = (kinds.tank ?? 0) + (kinds.fleet ?? 0) + (c.air ?? 0);
    const oil = Math.floor((motor * Math.max(0.1, 1 + m.oil)) / 2);
    x.dem = [s.deposits ? foodNeed(x.pop) : 0, oil, Math.floor(((kinds.tank ?? 0) + (kinds.art ?? 0) + (kinds.fleet ?? 0)) / 3 + Math.sqrt(acc[k + 1]) / IRON_DIV), 0];
    x.sup = [0, 0, 0, 0];
  }
  setUniShare(s, uni);
  for (const [r, cell] of s.deposits ?? []) {
    const o = s.owner[cell];
    if (o === NONE) continue;
    const f = r === 0 ? (1 + mods(s, o).food) * (s.worldEvent?.kind === 'drought' ? 0.6 : 1) : 1;
    s.stats[o].sup![r] += f;
  }
  for (const t of s.trades ?? []) {
    if (!s.countries[t.a].alive || !s.countries[t.b].alive || atWar(s, t.a, t.b)) continue;
    const A = s.stats[t.a], B = s.stats[t.b];
    if (t.r < 0) {
      // Handelsabkommen: beide verdienen am kleineren der beiden Märkte, höchstens 6 % des eigenen Einkommens
      A.tradeIncome! += pactValue(s, t.a, t.b, A.income, B.income);
      B.tradeIncome! += pactValue(s, t.b, t.a, B.income, A.income);
    } else {
      const p = dealPrice(s, t);
      A.tradeIncome! += p; A.sup![t.r]--;
      B.tradeCost! += p * (1 + DUTY[dutyOf(s, t.b)].goods); B.sup![t.r]++;
    }
  }
  storeRelease(s);
  if (s.firms?.length && s.player >= 0) s.stats[s.player].tradeIncome! += branchIncome(s); // Filialen heimischer Firmen (firm.ts)
  visitIncome(s);
  const loans = (s.loans ?? []).filter((l) => s.countries[l.a].alive && s.countries[l.b].alive && !(l.seized && atWar(s, l.a, l.b)));
  for (const c of s.countries) {
    const x = s.stats[c.id];
    x.income += x.tradeIncome! + x.visit!;
    if (c.prey) x.income += Math.min(c.prey, Math.max(0, x.income) * 0.15); // Beute der Kaperflotten, höchstens 15 %
    x.resCost = Math.max(0, x.income) * RES_BUDGET[c.resBudget ?? 0].cost;
    x.upkeep += x.tradeCost! + x.resCost;
  }
  straitIncome(s);
  roadIncome(s);
  // Raten zuletzt, damit sie weder Handel noch Forschungsbudget verändern
  if (s.walls) s.stats[s.player].upkeep += wallRent(s); // Unterhalt der Grenzbefestigungen
  for (const b of s.bases ?? []) { const v = baseRent(s); s.stats[b.host].income += v; s.stats[s.player].upkeep += v; } // Miete für Stützpunkte
  for (const l of loans) { s.stats[l.a].income += l.pay; s.stats[l.b].upkeep += l.pay; }
}
