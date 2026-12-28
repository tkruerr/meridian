// Taktik an der Front: Haltung, Eingraben, Nachschub mit Kesseln und Operationen gegen Befehlspunkte.
// Gilt nur in Welten mit Kartenzusätzen (s.cities); ältere Spielstände laufen unverändert weiter.

import { landed } from './beach';
import { ARMY_SIZE, RETREAT_MORALE } from './balance';
import { bump } from './counters';
import { noteFallen, noteVictory } from './legend';
import { noteCaptive } from './captive';
import { DIRS8, cellDistance, neighbor } from './grid';
import { atWar, enemiesOf, hasAccess } from './state';
import { hasTech } from './tech';
import { isFleet } from './units';
import { NONE as NO_ONE, type Army, type GameState, type OpId, type Stance } from './types';

const NONE = NO_ONE; // lokal: in den Schleifen über alle Zellen ist ein importierter Wert im Testlauf spürbar langsamer

// ---------- Haltung ----------
export interface StanceFx { atk: number; taken: number; speed: number; rout: number; dig: number }
/** Faktoren je Haltung; rout ist die Moral, bei der die Armee flieht, dig die größte Deckung durch Eingraben. */
export const STANCES: Record<Stance, StanceFx> = {
  assault: { atk: 1.2, taken: 1.15, speed: 1, rout: 0.2, dig: 0 },
  hold: { atk: 0.85, taken: 0.9, speed: 0.6, rout: 0.15, dig: 0.35 },
  mobile: { atk: 0.85, taken: 1.05, speed: 1.35, rout: 0.4, dig: 0 },
};
export const STANCE_IDS = Object.keys(STANCES) as Stance[];
export const DIG_NORMAL = 0.15; // Deckung ohne besondere Haltung
export const DIG_DAYS = 20; // so lange dauert das volle Eingraben, beim Halten halb so lang
export const ART_VS_DIG = 0.5; // Artillerie hebt so viel der Deckung auf

export const digMax = (a: Army): number => (a.stance ? STANCES[a.stance].dig : DIG_NORMAL);
/** Weniger Schaden durch Stellungen (0…0.35). */
export const digCover = (a: Army): number => digMax(a) * (a.dig ?? 0);
export const routMorale = (a: Army): number => (a.op?.id === 'laststand' ? 0 : a.stance ? STANCES[a.stance].rout : RETREAT_MORALE);

// ---------- Nachschub ----------
export const SUPPLY_INTERVAL = 3;
export const SUPPLY_ENOUGH = 150; // so viele zusammenhängende eigene Felder versorgen sich selbst
export const SUPPLY_LOSS = 0.05; // je Tag ohne Verbindung: nach 20 Tagen ist alles verbraucht
const SUPPLY_GAIN = 0.2;
const STARVE = 0.012; // täglicher Verlust ohne jeden Nachschub
export const POCKET_MORE = 25; // so viel länger hält ein Kessel mit halben Portionen durch
export const POCKET_DAYS = 40; // danach ergibt sich ein Kessel, wenn der Feind davorsteht
/** Feindliche Flotten in diesem Umkreis sperren den Nachschub über See. Ein Rest nach einer Seeschlacht sperrt nichts mehr; eine einzelne Flotte lässt nachts Boote durch. */
export const COAST_GUARD = 5, COAST_MEN = 4000, THIN_SUP = 0.5;
const SEA_MIN = 200; // kleinere Gewässer sind Seen ohne Seeweg

const seaCache = new WeakMap<Uint8Array, Uint8Array>();
/** Felder, die zu einem echten Meer gehören (hängt nur am Gelände, wird einmal berechnet). */
function openSea(s: GameState): Uint8Array {
  const hit = seaCache.get(s.terrain);
  if (hit) return hit;
  const N = s.W * s.H, out = new Uint8Array(N), seen = new Uint8Array(N), q = new Int32Array(N);
  for (let i = 0; i < N; i++) {
    if (seen[i] || s.terrain[i] !== 0) continue;
    let h = 0, t = 0;
    q[t++] = i; seen[i] = 1;
    while (h < t) {
      const c = q[h++];
      for (const [dx, dy] of DIRS8) { const n = neighbor(c, dx, dy, s.W, s.H); if (n >= 0 && !seen[n] && s.terrain[n] === 0) { seen[n] = 1; q[t++] = n; } }
    }
    if (t >= SEA_MIN) for (let k = 0; k < t; k++) out[q[k]] = 1;
  }
  seaCache.set(s.terrain, out);
  return out;
}

let stamp = new Int32Array(0), mark = 0;
/** Ein zusammenhängendes Gebiet aus Sicht eines Landes: versorgt oder nicht, und wie viele Felder dafür gezählt wurden. */
interface Patch { me: number; ok: boolean; size: number; thin?: boolean }
/** Was ein Durchgang über alle Armeen schon weiß: Kameraden im selben Gebiet teilen sich das Ergebnis. */
interface SupplyMap { from: number; patches: Patch[]; fleets: Map<number, Army[]> }
export function supplyMap(s: GameState): SupplyMap {
  if (stamp.length !== s.W * s.H) { stamp = new Int32Array(s.W * s.H); mark = 0; }
  return { from: mark + 1, patches: [], fleets: new Map() };
}
/** So viele feindliche Flotten sperren dieses Seefeld für die Boote von `me`. */
function guards(s: GameState, me: number, cell: number, m: SupplyMap): number {
  let l = m.fleets.get(me);
  if (!l) m.fleets.set(me, (l = s.armies.filter((b) => b.kind === 'fleet' && !b.retreating && b.strength >= COAST_MEN && atWar(s, me, b.owner))));
  let n = 0;
  for (const f of l) if (cellDistance(f.cell, cell, s.W) <= COAST_GUARD) n++;
  return n;
}
const flood: number[] = [];
/** Gebiet um `start` für die Armeen von `me`: versorgt, wenn es die Hauptstadt, eine freie Küste oder genug Hinterland hat. */
function patchOf(s: GameState, me: number, start: number, m: SupplyMap): Patch {
  const known = (c: number): Patch | undefined => { const g = stamp[c] - m.from; return g >= 0 && m.patches[g].me === me ? m.patches[g] : undefined; };
  const old = known(start);
  if (old) return old;
  const sea = openSea(s), cap = s.countries[me].capital, { W, H, owner, terrain } = s, q = flood;
  const patch: Patch = { me, ok: false, size: 0 }, id = ++mark;
  m.patches[id - m.from] = patch;
  q.length = 0;
  q.push(start); stamp[start] = id;
  for (let h = 0; h < q.length; h++) {
    const c = q[h];
    if ((c === cap && owner[c] === me) || h >= SUPPLY_ENOUGH) { patch.ok = true; break; }
    for (const [dx, dy] of DIRS8) {
      const n = neighbor(c, dx, dy, W, H);
      if (n < 0 || stamp[n] === id) continue;
      if (sea[n]) { const by = guards(s, me, n, m); if (!by) { patch.ok = true; return patch; } if (by === 1) patch.thin = true; continue; }
      const o = owner[n];
      if (terrain[n] === 0 || (o !== me && (o === NONE || !hasAccess(s, me, o)))) continue;
      const other = known(n); // stößt an ein Gebiet, das schon jemand geprüft hat: dasselbe Gebiet
      if (other) { m.patches[id - m.from] = other; return other; }
      stamp[n] = id;
      q.push(n);
    }
  }
  patch.size = q.length;
  return patch;
}
/** Hat die Armee über eigenes oder verbündetes Land Verbindung zur Hauptstadt, zum Hinterland oder zu einer freien Küste? */
export const supplied = (s: GameState, a: Army, m = supplyMap(s)): boolean => supplyOf(s, a, m) === 'ok';
/** ok: versorgt, thin: Nur eine Flotte liegt davor, ein Teil kommt durch, none: abgeschnitten */
function supplyOf(s: GameState, a: Army, m: SupplyMap): 'ok' | 'thin' | 'none' {
  if (isFleet(a) || s.terrain[a.cell] === 0) return 'ok';
  const me = a.owner, seen = new Set<Patch>(), sea = openSea(s);
  let sum = 0, boats = Infinity;
  for (let k = -1; k < 8; k++) {
    const c = k < 0 ? a.cell : neighbor(a.cell, DIRS8[k][0], DIRS8[k][1], s.W, s.H);
    // Wer selbst am Strand steht, wird von Schiffen versorgt, auch wenn ihm dort noch kein Feld gehört (etwa vor einer Hafenstadt)
    if (c >= 0 && sea[c]) { boats = Math.min(boats, guards(s, me, c, m)); if (!boats) return 'ok'; }
    if (c < 0 || s.terrain[c] === 0) continue;
    const o = s.owner[c];
    if (o !== me && (o === NONE || !hasAccess(s, me, o))) continue;
    const x = patchOf(s, me, c, m);
    if (x.ok) return 'ok';
    if (seen.has(x)) continue;
    seen.add(x);
    sum += x.size;
  }
  return sum > SUPPLY_ENOUGH ? 'ok' : boats === 1 || [...seen].some((x) => x.thin) ? 'thin' : 'none';
}

export const isCut = (a: Army): boolean => (a.cut ?? 0) > 0;

// ---------- Operationen ----------
export const CP_MAX = 100;
export const CP_START = 40;
export const CP_PEACE = 0.12;
export const CP_WAR = 0.4;
export const CP_GENERAL = 0.04; // je General
export const OP_ARMIES = 6; // so viele Armeen führt eine Operation höchstens
export interface Op { cost: number; days: number; tech?: string; target?: 'country' }
export const OPS: Record<OpId, Op> = {
  blitz: { cost: 35, days: 20 },
  barrage: { cost: 25, days: 0, tech: 'artillery' },
  laststand: { cost: 20, days: 20 },
  regroup: { cost: 25, days: 0 },
  ambush: { cost: 20, days: 40 },
  airlift: { cost: 25, days: 25, tech: 'flight' },
  partisans: { cost: 35, days: 0, target: 'country' },
  feint: { cost: 30, days: 0, target: 'country' },
};
export const OP_IDS = Object.keys(OPS) as OpId[];
export const cpOf = (s: GameState, c: number): number => s.countries[c].cp ?? CP_START;
export function cpRate(s: GameState, c: number): number {
  let gens = 0;
  for (const a of s.armies) if (a.owner === c && a.gen) gens++;
  return (enemiesOf(s, c).length ? CP_WAR : CP_PEACE) + gens * CP_GENERAL;
}

// Hinterhalt: Wer still steht, tarnt sich mit Zweigen. Den ersten Gegner, der daneben tritt, trifft es unvorbereitet.
export const AMBUSH_LOSS = 0.1, AMBUSH_MORALE = 0.3, AMBUSH_CHEER = 0.1;
export const hidden = (a: Army): boolean => a.op?.id === 'ambush';
const canHide = (s: GameState, a: Army): boolean => a.next < 0 && !a.battle && !a.retreating && s.terrain[a.cell] !== 0 && !s.cities!.some((c) => c.cell === a.cell);
/** Die Falle schnappt zu (aus battleStep): trifft höchstens zwei Armeen, die stärksten zuerst. */
export function spring(s: GameState, a: Army, foes: Army[]): void {
  const hit = foes.filter((f) => !isFleet(f) && !f.retreating).sort((x, y) => y.strength - x.strength || x.id - y.id).slice(0, 2); if (!hit.length) return;
  let men = 0;
  for (const f of hit) { const lost = f.strength * AMBUSH_LOSS; men += lost; f.strength -= lost; f.morale = Math.max(0.1, f.morale - AMBUSH_MORALE); if (hidden(f)) delete f.op; }
  a.morale = Math.min(1, a.morale + AMBUSH_CHEER); delete a.op;
  if (a.owner === s.player) bump(s, 'ambush');
  if (a.owner === s.player || hit[0].owner === s.player) s.events.push({ type: 'ambush', by: a.owner, on: hit[0].owner, n: Math.round(men) });
}

const BARRAGE_RANGE = 2;
const FEINT_DAYS = 15;
/** Armeen, auf die die Operation wirkt (leer: geht nicht). */
export function opArmies(s: GameState, c: number, op: OpId, ids: readonly number[] = [], target = -1): Army[] {
  if (op === 'partisans') return s.armies.filter((a) => a.owner === target && !isFleet(a) && s.core[a.cell] === c);
  if (op === 'feint') return s.armies.filter((a) => a.owner === target && !isFleet(a) && !a.battle && !a.retreating && a.next >= 0);
  const own = s.armies.filter((a) => a.owner === c && ids.includes(a.id) && !isFleet(a) && !a.retreating).slice(0, OP_ARMIES);
  if (op === 'barrage') {
    const guns = own.filter((a) => a.kind === 'art');
    return s.armies.filter((b) => !isFleet(b) && atWar(s, c, b.owner) && guns.some((g) => cellDistance(g.cell, b.cell, s.W) < BARRAGE_RANGE + 0.5));
  }
  if (op === 'regroup') return own.filter((a) => !a.battle && (a.morale < 0.95 || a.strength < ARMY_SIZE));
  if (op === 'ambush') return own.filter((a) => !a.op && canHide(s, a));
  return own.filter((a) => !a.op);
}
/** Warum die Operation nicht geht ('' = sie geht). */
export function opBlock(s: GameState, c: number, op: OpId, ids: readonly number[] = [], target = -1): '' | 'tech' | 'cp' | 'peace' | 'none' {
  const o = OPS[op], k = s.countries[c];
  if (!s.cities || !o || !k?.alive) return 'none';
  if (o.tech && !hasTech(s, c, o.tech)) return 'tech';
  if (!enemiesOf(s, c).length) return 'peace';
  if (o.target && (!s.countries[target]?.alive || !atWar(s, c, target))) return 'none';
  if (!opArmies(s, c, op, ids, target).length) return 'none';
  return cpOf(s, c) < o.cost ? 'cp' : '';
}
export function startOp(s: GameState, c: number, op: OpId, ids: readonly number[] = [], target = -1): boolean {
  if (opBlock(s, c, op, ids, target) !== '') return false;
  const list = opArmies(s, c, op, ids, target), k = s.countries[c];
  k.cp = cpOf(s, c) - OPS[op].cost;
  for (const a of list) {
    switch (op) {
      case 'blitz': case 'laststand': case 'airlift': case 'ambush': a.op = { id: op, until: s.day + OPS[op].days }; break;
      case 'barrage': if (hidden(a)) delete a.op; delete a.dig; a.morale = Math.max(0, a.morale - 0.12); a.strength *= 0.97; break;
      case 'regroup': {
        a.morale = Math.min(1, a.morale + 0.35);
        const men = Math.max(0, Math.min(ARMY_SIZE - a.strength, ARMY_SIZE * 0.15, k.manpower));
        a.strength += men; k.manpower -= men;
        break;
      }
      case 'partisans': a.strength *= 0.94; a.morale = Math.max(0, a.morale - 0.15); a.sup = Math.max(0, (a.sup ?? 1) - 0.5); break;
      case 'feint': a.path = []; a.wait = s.day + FEINT_DAYS; break;
    }
  }
  if (c === s.player) bump(s, 'ops');
  s.events.push({ type: 'op', by: c, op, target: OPS[op].target ? target : op === 'barrage' ? list[0].owner : -1, n: list.length });
  return true;
}

export function setStance(s: GameState, c: number, ids: readonly number[], stance: Stance | ''): boolean {
  if (stance && !STANCES[stance]) return false;
  let ok = false;
  for (const a of s.armies) {
    if (a.owner !== c || !ids.includes(a.id) || isFleet(a)) continue;
    if (stance) a.stance = stance; else delete a.stance;
    delete a.ownStance;
    ok = true;
  }
  return ok;
}

// ---------- Wirkung im Kampf ----------
export function frontAttack(a: Army): number {
  return (a.stance ? STANCES[a.stance].atk : 1) * (0.5 + 0.5 * (a.sup ?? 1)) * (a.op?.id === 'blitz' ? 1.1 : 1);
}
export function frontTaken(a: Army): number {
  return (a.stance ? STANCES[a.stance].taken : 1) * (1 - digCover(a)) * (a.op?.id === 'laststand' ? 0.75 : 1);
}
export function frontSpeed(a: Army, hostile: boolean): number {
  return (a.stance ? STANCES[a.stance].speed : 1) * (hostile && a.op?.id === 'blitz' ? 1.6 : 1) * (0.7 + 0.3 * (a.sup ?? 1));
}

/** Täglich: eingraben, Nachschub, Operationen und die Aufgabe eingeschlossener Armeen. */
export function frontStep(s: GameState): void {
  const check = s.day % SUPPLY_INTERVAL === 0, map = supplyMap(s);
  const fighting = new Uint8Array(s.countries.length);
  for (const w of s.wars) { fighting[w.a] = 1; fighting[w.b] = 1; }
  const gens = new Uint16Array(s.countries.length);
  const fallen: { a: Army; by: number }[] = [];
  for (const a of s.armies) {
    if (a.gen) gens[a.owner]++;
    if (hidden(a) && (a.next >= 0 || a.retreating)) delete a.op; // ein Busch, der läuft, fällt auf
    if (a.op && a.op.until <= s.day) {
      if (a.op.id === 'blitz') a.morale = Math.max(0.1, a.morale - 0.2); // nach dem Sturmlauf erschöpft
      delete a.op;
    }
    if (isFleet(a)) continue;
    // Eingraben: nur stehend, an Land und nicht auf der Flucht
    if (a.next >= 0 || a.retreating || s.terrain[a.cell] === 0) { if (a.dig !== undefined) delete a.dig; }
    else if (fighting[a.owner] && (a.dig ?? 0) < 1) a.dig = Math.min(1, (a.dig ?? 0) + (a.stance === 'hold' ? 2 : 1) / DIG_DAYS);
    if (!fighting[a.owner]) { delete a.cut; delete a.sup; delete a.thin; if (a.dig !== undefined) delete a.dig; continue; }
    // Nachschub
    if (check) {
      const by = supplyOf(s, a, map);
      if (by === 'thin') a.thin = 1; else if (a.thin) delete a.thin;
      if (by !== 'none') delete a.cut;
      else if (!a.cut) { a.cut = 1; s.events.push({ type: 'pocket', owner: a.owner, cell: a.cell, men: Math.round(a.strength), by: -1 }); }
    }
    if (a.cut) a.cut++;
    const fed = !a.cut || a.op?.id === 'airlift' || landed(s, a);
    if (fed && a.thin && a.op?.id !== 'airlift' && !landed(s, a)) { const v = a.sup ?? 1; a.sup = v > THIN_SUP ? Math.max(THIN_SUP, v - SUPPLY_LOSS) : Math.min(THIN_SUP, v + SUPPLY_GAIN); }
    else if (fed) { if (a.sup !== undefined) { a.sup += SUPPLY_GAIN; if (a.sup >= 1) delete a.sup; } }
    else {
      a.sup = Math.max(0, (a.sup ?? 1) - SUPPLY_LOSS * (a.ration ? 0.5 : 1));
      if (a.sup === 0) {
        a.strength *= 1 - STARVE;
        if (a.cut! >= POCKET_DAYS + (a.ration ? POCKET_MORE : 0)) { const by = foeBeside(s, a); if (by >= 0) fallen.push({ a, by }); }
      }
    }
  }
  if (fallen.length) {
    const gone = new Set(fallen.map((f) => f.a));
    s.armies = s.armies.filter((a) => !gone.has(a));
    for (const { a, by } of fallen) {
      noteCaptive(s, a, by);
      noteFallen(s, a, by);
      if (by === s.player) { bump(s, 'pockets'); noteVictory(s, a); }
      s.events.push({ type: 'pocket', owner: a.owner, cell: a.cell, men: Math.round(a.strength), by });
      if (a.owner === s.player) s.events.push({ type: 'armyDestroyed', owner: a.owner, armyId: a.id });
    }
  }
  for (const k of s.countries) if (k.alive) k.cp = Math.min(CP_MAX, (k.cp ?? CP_START) + (fighting[k.id] ? CP_WAR : CP_PEACE) + gens[k.id] * CP_GENERAL);
}

/** Stärkste feindliche Landarmee im Umkreis von zwei Feldern (-1: keine). */
function foeBeside(s: GameState, a: Army): number {
  let best = -1, men = 0;
  for (const b of s.armies) if (!isFleet(b) && !b.retreating && b.strength > men && atWar(s, a.owner, b.owner) && cellDistance(a.cell, b.cell, s.W) < 2.9) { men = b.strength; best = b.owner; }
  return best;
}
