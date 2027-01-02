// Neue Städte und Hauptstadt (nur Spieler): Er gründet auf leerem Kernland eine Stadt. Sie wächst über vier Jahre, bringt in
// drei Schritten mehr Einkommen und bekommt am Ende einen Schwerpunkt. Im Frieden lässt sich auch die Hauptstadt verlegen.

import { cityAt, MAX_LEVEL } from './cities';
import { bump } from './counters';
import { cellDistance, neighbor } from './grid';
import { addStab } from './realm';
import { openTown } from './town';
import { enemiesOf } from './state';
import type { BuildingId, City, CityCharter, GameState, SiteKind } from './types';

export const FOUND_PAY = 45, FOUND_MAX = 3, FOUND_GAP = 730, FOUND_DAYS = [360, 840, 1440], FOUND_GAIN = 0.02, FOUND_STAB = 40;
export const SEAT_PAY = 60, SEAT_GAP = 3650, SEAT_STAB = -8;
const FREE = 4, CLOSE = 2, INLAND = 3, PAINT = 9, MONTH = 30, POP_START = 20, POP_MONTH = 14, SAFE_MAX = 30;
export const CHARTERS: Record<CityCharter, Partial<Record<BuildingId, number>>> = { trade: { factory: 3 }, science: { university: 3 }, fortress: { fort: 2, barracks: 2 } };
export const CHARTER_IDS = Object.keys(CHARTERS) as CityCharter[];

const inc = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
export const foundPay = (s: GameState): number => FOUND_PAY * inc(s);
export const isYoung = (c: City): boolean => c.grow !== undefined && c.grow < FOUND_DAYS[2];
export const foundStage = (c: City): number => FOUND_DAYS.filter((d) => (c.grow ?? 0) >= d).length;
export interface Site { kind: SiteKind; cell: number; res?: number }

const cache = new WeakMap<GameState, { key: string; list: Site[] }>();
/** Bis zu drei Bauplätze: an einem Rohstoff, an der Küste und tief im Land. Ist das Land dafür zu klein, bleibt ein Platz vor den Toren einer Stadt. */
export function foundSites(s: GameState): Site[] {
  const p = s.player;
  if (!s.cities || p < 0) return [];
  const key = `${s.ownerVersion}.${s.cities.length}.${p}`, hit = cache.get(s);
  if (hit?.key === key) return hit.list;
  // Abstand jeder Zelle zur nächsten Stadt, bis PAINT Zellen
  const { W, H } = s, far = new Uint8Array(W * H).fill(PAINT);
  for (const c of s.cities) for (let dy = 1 - PAINT; dy < PAINT; dy++) for (let dx = 1 - PAINT; dx < PAINT; dx++) {
    const i = neighbor(c.cell, dx, dy, W, H), d = Math.max(Math.abs(dx), Math.abs(dy));
    if (i >= 0 && d < far[i]) far[i] = d;
  }
  const own = Array.from(s.landCells).filter((i) => s.owner[i] === p && s.core[i] === p && far[i] >= CLOSE), free = own.filter((i) => far[i] >= FREE), list: Site[] = [];
  const touch = (i: number, r: number, ok: (c: number) => boolean): boolean => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const c = neighbor(i, dx, dy, W, H); if (c >= 0 && ok(c)) return true; } return false; };
  const take = (kind: SiteKind, from: number[], score: (i: number) => number, res?: (i: number) => number): void => {
    let best = -1, top = -Infinity;
    for (const i of from) { if (list.some((x) => cellDistance(x.cell, i, W) < FREE)) continue; const v = score(i); if (v > top) { top = v; best = i; } }
    if (best >= 0) list.push({ kind, cell: best, ...(res ? { res: res(best) } : {}) });
  };
  // Nahe der eigenen Städte: Sonst gewinnt immer die einsamste Insel am anderen Ende der Welt
  const homes = [s.countries[p].capital, ...s.cities.filter((c) => s.owner[c.cell] === p).map((c) => c.cell)];
  const away = (i: number): number => { let d = Infinity; for (const c of homes) d = Math.min(d, cellDistance(c, i, W)); return Math.max(0, d - PAINT) * 0.5; };
  const dep = new Map((s.deposits ?? []).map(([r, c]) => [c, r])), rich = (i: number): number => Math.log2(1 + s.pop[i] / 1000);
  take('mine', free.filter((i) => dep.has(i)), (i) => dep.get(i)! * 3 + far[i] - away(i), (i) => dep.get(i)!);
  take('port', free.filter((i) => touch(i, 1, (c) => s.terrain[c] === 0)), (i) => far[i] + rich(i) - away(i));
  take('heart', free.filter((i) => !touch(i, INLAND, (c) => s.terrain[c] === 0 || s.owner[c] !== p)), (i) => far[i] * 1.5 + rich(i) - away(i));
  if (!list.length) { const gap = (i: number): number => Math.min(...homes.map((c) => cellDistance(c, i, W))); take('near', own, (i) => rich(i) - 2 * gap(i)); }
  cache.set(s, { key, list });
  return list;
}
export type FoundBlock = '' | 'none' | 'full' | 'wait' | 'war' | 'space' | 'gold';
export function newCityBlock(s: GameState): FoundBlock {
  const p = s.player;
  if (!s.cities || p < 0 || !s.countries[p].alive || s.exile) return 'none';
  if ((s.founded ?? 0) >= FOUND_MAX) return 'full';
  if ((s.foundNext ?? 0) > s.day) return 'wait';
  if (enemiesOf(s, p).length) return 'war';
  if (!foundSites(s).length) return 'space';
  return s.countries[p].treasury < foundPay(s) ? 'gold' : '';
}
/** Mehr Einkommen am Tag, wenn die Stadt ausgewachsen ist: drei Schritte auf alles, was das Kernland selbst einbringt. */
export function foundGold(s: GameState): number {
  const st = s.stats[s.player], own = st.income - (st.tradeIncome ?? 0) - (st.visit ?? 0) - (st.road ?? 0) - (st.toll ?? 0);
  return FOUND_DAYS.length * FOUND_GAIN * Math.max(0, own) * (1 - st.occupied / Math.max(1, st.cells));
}
/** So viele Tage kommt das Geld im Mittel später, weil die Stadt erst wachsen muss. */
export const FOUND_LAG = FOUND_DAYS.reduce((n, d) => n + d, 0) / FOUND_DAYS.length;
export const FOUND_KEEP = 60; // so viele Tage Einkommen bleiben nach dem Rat in der Kasse: Zu früh gegründet, fehlt das Gold für Fabriken
/** Lohnt sich jetzt eine neue Stadt, und wo? Fehlt ein Rohstoff, dann an seinem Vorkommen, sonst tief im Land, wo sie am größten wird. */
export function foundCounsel(s: GameState): { kind: SiteKind; cost: number; gain: number } | null {
  if (s.player < 0) return null;
  // Erst das Billige: Bauplätze zu suchen dauert in großen Ländern Millisekunden
  const st = s.stats[s.player], cost = foundPay(s), k = s.countries[s.player];
  if (k.treasury - cost < FOUND_KEEP * inc(s) || (k.stab ?? 60) < FOUND_STAB || newCityBlock(s) !== '') return null;
  const list = foundSites(s);
  const lacks = list.find((x) => x.res !== undefined && (st.dem?.[x.res] ?? 0) > (st.sup?.[x.res] ?? 0));
  return { kind: (lacks ?? (['heart', 'port', 'mine', 'near'] as const).map((k) => list.find((x) => x.kind === k)).find(Boolean))!.kind, cost, gain: foundGold(s) };
}
/** Die erste ausgewachsene Stadt, die noch keinen Schwerpunkt hat, oder -1. */
export const charterDue = (s: GameState): number => (s.founded ? s.cities?.findIndex((q) => q.grow !== undefined && !isYoung(q) && !q.charter && s.owner[q.cell] === s.player) ?? -1 : -1);
/** Name der neuen Stadt: „Neu-“ und eine der größten Städte des Landes. */
export function foundName(s: GameState): { de: string; en: string } {
  const own = s.cities!.filter((c) => c.grow === undefined && s.owner[c.cell] === s.player).sort((a, b) => b.pop - a.pop || a.cell - b.cell), c = own[(s.founded ?? 0) % Math.max(1, own.length)];
  return c ? { de: `Neu-${c.de}`, en: `New ${c.en}` } : { de: 'Neustadt', en: 'Newtown' };
}
export function foundCity(s: GameState, kind: SiteKind): boolean {
  const site = foundSites(s).find((x) => x.kind === kind);
  if (newCityBlock(s) || !site) return false;
  s.countries[s.player].treasury -= foundPay(s);
  // Neue Liste statt Anhängen: Mehrere Zwischenspeicher hängen an ihr
  s.cities = [...s.cities!, { ...foundName(s), cell: site.cell, pop: POP_START, b: {}, grow: 0, site: kind }];
  s.founded = (s.founded ?? 0) + 1;
  s.foundNext = s.day + FOUND_GAP;
  s.events.push({ type: 'found', how: 'new', city: s.cities.length - 1 });
  openTown(s, s.cities.length - 1);
  return true;
}
export function charter(s: GameState, i: number, id: CityCharter): boolean {
  const c = s.cities?.[i];
  if (!c || s.player < 0 || s.owner[c.cell] !== s.player || c.grow === undefined || isYoung(c) || c.charter || !(id in CHARTERS)) return false;
  c.charter = id;
  for (const [b, n] of Object.entries(CHARTERS[id]) as [BuildingId, number][]) c.b[b] = Math.min(MAX_LEVEL, Math.max(c.b[b] ?? 0, n));
  s.events.push({ type: 'found', how: 'charter', city: i });
  return true;
}
export function foundStep(s: GameState): void {
  const p = s.player;
  if (!s.founded || p < 0 || s.day % MONTH !== 10) return;
  s.cities!.forEach((c, i) => {
    if (!isYoung(c) || s.owner[c.cell] !== p || (s.countries[p].stab ?? 60) < FOUND_STAB || s.exile) return;
    const was = foundStage(c);
    c.grow! += MONTH;
    c.pop += POP_MONTH;
    if (foundStage(c) === was) return;
    let sum = 0;
    for (const k of s.landCells) if (s.owner[k] === p && s.core[k] === p) sum += s.cellIncome[k];
    s.cellIncome[c.cell] += sum * FOUND_GAIN;
    const done = !isYoung(c);
    if (done) {
      bump(s, 'founded');
      if (c.site === 'near') c.b.factory = Math.max(c.b.factory ?? 0, 2); // kurze Wege in die alte Stadt
      if (c.site === 'port') c.b.port = Math.max(c.b.port ?? 0, 2);
      const r = c.site === 'mine' ? s.deposits?.find((d) => d[1] === c.cell)?.[0] : undefined;
      if (r !== undefined) s.deposits!.push([r, c.cell]); // doppelte Förderung
      if (c.site === 'heart') { c.pop *= 2; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const k = neighbor(c.cell, dx, dy, s.W, s.H); if (k >= 0 && s.owner[k] === p && s.terrain[k]) s.pop[k] *= 1.5; } }
    }
    s.events.push({ type: 'found', how: done ? 'done' : 'grown', city: i });
  });
}

export type SeatBlock = '' | 'none' | 'here' | 'war' | 'young' | 'wait' | 'gold';
export const seatPay = (s: GameState): number => SEAT_PAY * inc(s);
/** Darf die Hauptstadt in diese Stadt umziehen? */
export function seatBlock(s: GameState, i: number): SeatBlock {
  const c = s.cities?.[i], p = s.player;
  if (!c || p < 0 || s.owner[c.cell] !== p || s.core[c.cell] !== p || !s.countries[p].alive || s.exile) return 'none';
  if (s.countries[p].capital === c.cell) return 'here';
  if (enemiesOf(s, p).length) return 'war';
  if (isYoung(c)) return 'young';
  if ((s.seatNext ?? 0) > s.day) return 'wait';
  return s.countries[p].treasury < seatPay(s) ? 'gold' : '';
}
export function moveSeat(s: GameState, i: number): boolean {
  if (seatBlock(s, i)) return false;
  const k = s.countries[s.player];
  k.treasury -= seatPay(s);
  k.capital = s.cities![i].cell;
  s.seatNext = s.day + SEAT_GAP;
  addStab(s, s.player, SEAT_STAB);
  s.events.push({ type: 'found', how: 'seat', city: cityAt(s, k.capital) });
  return true;
}
/** Abstand einer eigenen Zelle zum nächsten fremden Land in Zellen (höchstens SAFE_MAX). */
export function borderGap(s: GameState, cell: number): number {
  for (let r = 1; r < SAFE_MAX; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx += Math.abs(dy) === r ? 1 : 2 * r) {
    const c = neighbor(cell, dx, dy, s.W, s.H);
    if (c >= 0 && s.terrain[c] !== 0 && s.owner[c] !== s.owner[cell]) return r;
  }
  return SAFE_MAX;
}
