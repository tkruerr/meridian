// Heerführung der KI. Statt jede Armee einzeln aufs nächste Ziel zu schicken, verteilt ein Oberkommando Aufgaben:
// erst das eigene Land verteidigen, dann gemeinsam und nur mit Übermacht angreifen, Schwache ausruhen lassen.
// Alles wird bei jedem Nachdenken neu berechnet; gespeichert werden nur die Marschbefehle.

import { COVER_WEIGHT, coverOf } from './cover';
import { JOINT_NEED, JOINT_WEIGHT, jointAim } from './joint';
import { RIVAL_WAR } from './rival';
import { ARMY_SIZE, DEFENDER_BONUS, LANDING_PENALTY, MIN_RECRUIT } from './balance';
import { canDeclareWar, declareWar, getPathFinder, nearSea, mergeArmies, orderMove } from './actions';
import { NEUTRAL_AWE, defensePower, power } from './ai-diplomacy';
import { breakout } from './ai-front';
import { paramsOf, type AiParams } from './ai-params';
import { citiesOf, fortAt } from './cities';
import { wallAwe } from './wall';
import { deterred } from './cold';
import { drillAwe } from './drill';
import { dragonAwe } from './dragon';
import { ideaAwe } from './ideas';
import { feudBold } from './feud';
import { JAB_BOND } from './jab';
import { defendersOf, linked, wantsBack, relation, vassalsOf } from './diplomacy';
import { COAST_GUARD, COAST_MEN, digCover } from './front';
import { aiUltimatum } from './ultimatum';
import { cellDistance, DIRS8, dxWrap, neighbor } from './grid';
import { rand } from './rng';
import { atWar, enemiesOf, findWar, hasAccess, hasTruce, isCore } from './state';
import { cellWeight } from './wild';
import { NONE, type Army, type GameState, type WarMotive } from './types';
import { isFleet, unit } from './units';

const SEARCH_NEAR = 6000; // Wegsuche in der Nähe
const SEARCH_FAR = 25000; // Übersee: höchstens eine je Nachdenken
export const PATHS = 12, PATHS_EASY = 5; const PATHS_ARMIES = 40, PATHS_PER = 8; // neue Wege je Schritt, sehr große Heere entsprechend mehr: sonst steht der größte Teil still. Einsteiger-Bots bleiben träge
const PATHS_PLAYER = 24; // der Spieler sieht jede müßige Armee, und es rechnet nur ein Land

interface Cluster { cell: number; pow: number; n: number; siege: boolean; inside: boolean; run?: number[] }
/** Um so viel stärker muss eine Landung sein, wenn zwei feindliche Flotten den Nachschub sperren: Sie muss gelingen, bevor die Vorräte leer sind. */
const SHUT_NEED = 1.6;
/** So viele Meeresfelder fährt ein gleich starkes Heer höchstens: Weiter weg schmilzt es unterwegs schneller, als es dort nützt. Wer dreimal so stark ist, fährt überallhin. */
export const SAIL_CELLS = 50, SAIL_FREE = 3;
const SAIL_WAIT = 20;
const WEAK_FOE = 2, COVERED = 4.5; // so nah steht, wer ein Feld deckt
interface Task { cell: number; need: number; value: number; kind: 'defend' | 'attack' | 'land'; run?: number[] }

export function armyPower(s: GameState, a: Army): number {
  const u = unit(a);
  return a.strength * s.countries[a.owner].tech * Math.sqrt(u.atk * u.def) * (0.4 + 0.6 * a.morale) * (1 + 0.2 * (a.xp ?? 0)) * (0.6 + 0.4 * (a.sup ?? 1)) * Math.sqrt(1 / (1 - digCover(a))) * (s.terrain[a.cell] === 0 ? Math.sqrt(LANDING_PENALTY) : 1);
}

const massCache = new WeakMap<Uint8Array, Int32Array>();
/** Nummer der Landmasse einer Zelle (0: Meer). Wer auf eine andere Landmasse will, muss landen und kämpft dabei schlechter. */
export function landmass(s: GameState, cell: number): number {
  let m = massCache.get(s.terrain);
  if (!m) {
    m = new Int32Array(s.W * s.H);
    let id = 0;
    for (let k = 0; k < s.landCells.length; k++) {
      if (m[s.landCells[k]]) continue;
      const part = [s.landCells[k]];
      m[part[0]] = ++id;
      while (part.length) {
        const c = part.pop()!;
        for (const [dx, dy] of DIRS8) { const n = neighbor(c, dx, dy, s.W, s.H); if (n >= 0 && s.terrain[n] !== 0 && !m[n]) { m[n] = id; part.push(n); } }
      }
    }
    massCache.set(s.terrain, m);
  }
  return m[cell];
}

const REMOTE = 90; // Zellen zwischen den Hauptstädten
/** Ferne Gegner, in deren Krieg uns nur ein Bündnis zog: Ohne klare Übermacht lohnt keine Expedition um die halbe Welt. */
const remote = (s: GameState, id: number, e: number): boolean =>
  cellDistance(s.countries[id].capital, s.countries[e].capital, s.W) > REMOTE && !s.stats[id].neighbors.includes(e) && power(s, id) < 1.5 * power(s, e);

const coastCache = new WeakMap<Uint8Array, Int32Array>();
const shoreCache = new WeakMap<GameState, { day: number; set: Set<number> }>();
/** Länder mit eigener Küste (Stand des Tages). */
function shores(s: GameState): Set<number> {
  let coast = coastCache.get(s.terrain);
  if (!coast) { coast = s.landCells.filter((i) => DIRS8.some(([dx, dy]) => { const n = neighbor(i, dx, dy, s.W, s.H); return n >= 0 && s.terrain[n] === 0; })); coastCache.set(s.terrain, coast); }
  let sc = shoreCache.get(s);
  if (!sc || sc.day !== s.day) {
    shoreCache.set(s, (sc = { day: s.day, set: new Set() }));
    const { owner } = s;
    for (let k = 0, last: number = NONE; k < coast.length; k++) { const o = owner[coast[k]]; if (o !== last && o !== NONE) sc.set.add(o); last = o; }
  }
  return sc.set;
}
/** Länder, zu denen Truppen von `id` überhaupt gelangen: über eigenes, feindliches und befreundetes Land oder das Meer. */
function reachable(s: GameState, id: number): Set<number> {
  const may = (o: number) => o === id || atWar(s, id, o) || hasAccess(s, id, o);
  const out = new Set([id]), shore = shores(s);
  let sea = false;
  for (const x of out) {
    if (!sea && shore.has(x)) { sea = true; for (const o of shore) if (may(o)) out.add(o); }
    for (const n of s.stats[x].neighbors) if (may(n)) out.add(n);
  }
  return out;
}

function around(s: GameState, list: { cell: number; pow: number }[], cell: number, r: number): number {
  let p = 0;
  for (const x of list) if (cellDistance(x.cell, cell, s.W) <= r) p += x.pow;
  return p;
}

const MEET_STEP = 3, MEET_SPARE = 2; // jedes wievielte Feld des Wegs geprüft wird; so viele Felder früher muss man dort sein
/** Wo schneidet man einem marschierenden Feind den Weg ab? Das erste Feld auf seinem Weg, das man vor ihm erreicht, sonst dort, wo er steht. */
function meetAt(s: GameState, from: number, at: number, run?: readonly number[]): number {
  if (!run) return at;
  for (let i = 0; i < run.length; i += MEET_STEP) if (s.terrain[run[i]] !== 0 && cellDistance(from, run[i], s.W) + MEET_SPARE <= i + 1) return run[i];
  return at;
}

/** Nächste eigene Kernzelle ohne Feind in der Nähe (zum Ausruhen und Auffüllen), sonst -1. */
function shelter(s: GameState, id: number, from: number, foes: Cluster[]): number {
  let best = -1, bs = Infinity;
  const look = (c: number) => {
    if (c < 0 || s.owner[c] !== id || !isCore(s, c, id)) return;
    let v = cellDistance(c, from, s.W);
    for (const f of foes) { const d = cellDistance(f.cell, c, s.W); if (d <= 3) return; if (d < 8) v += 8 - d; }
    if (v < bs) { bs = v; best = c; }
  };
  look(s.countries[id].capital);
  for (const c of s.stats[id].samples) look(c);
  for (let r = 1; r <= 5; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.abs(dx) === r || Math.abs(dy) === r) look(neighbor(from, dx, dy, s.W, s.H));
  }
  return best;
}

const STARE = 40, STARE_FULL = 120, DARE = 0.65;
/** Schlafender Krieg: Je länger nichts geschieht, desto weniger Übermacht verlangen Bots für den ersten Schlag. */
function daring(s: GameState, id: number, e: number): number {
  const w = findWar(s, id, e), idle = w ? s.day - (w.hot ?? w.start) : 0;
  return 1 - (1 - DARE) * Math.max(0, Math.min(1, (idle - STARE) / (STARE_FULL - STARE)));
}

/**
 * Aufgaben verteilen und Marschbefehle geben. Für den Spieler nur mit `only`: Es führt dann allein diese Armeen
 * (nur gegen `focus`, falls gesetzt) und legt nichts zusammen; alle übrigen eigenen zählen als Mitstreiter vor Ort.
 */
/** Schwerpunkt „Heimat“: nur Eindringlinge schlagen und eigenes Kernland zurückholen. */
export const HOME = -2;
/** Ein Zwerg mit höchstens so vielen Armeen hält gegen einen so vielfach Stärkeren die Hauptstadt, statt durchs Nachbarland zu spazieren. */
export const DWARF_ARMIES = 2, DWARF_RATIO = 2.5, DWARF_LANDING = 1.5; // Landung bei so einem Zwerg: weniger Aufschlag, er kommt nicht an den Strand
const dwarfed = (s: GameState, id: number, e: number, help: number): boolean =>
  !!s.cities && s.stats[id].armies <= DWARF_ARMIES && s.stats[e].armyStrength > DWARF_RATIO * (s.stats[id].armyStrength + help);
const SAIL_FAR = 40, HOME_WATCH = 0.35, EXPOSED = 0.15;
/** Wohin eine Armee unterwegs ist. */
const headed = (a: Army): number => (a.path.length ? a.path[a.path.length - 1] : a.next >= 0 ? a.next : a.cell);
/** Hat das Land einen Nachbarn auf der eigenen Landmasse, der ein leeres Kernland nehmen könnte? */
const exposed = (s: GameState, id: number): boolean => {
  const home = landmass(s, s.countries[id].capital), mine = power(s, id);
  return s.stats[id].neighbors.some((n) => s.countries[n]?.alive && !linked(s, id, n) && power(s, n) > EXPOSED * mine && landmass(s, s.countries[n].capital) === home);
};
const WILD_LURE = 0.15; // leeres Land lockt kaum ein Heer an
const DRAINED = 3; // so wenige Tage Einkommen in der Kasse: Armeen füllen sich kaum noch auf
export function commandArmies(s: GameState, id: number, enemies: number[], p: AiParams, only?: (a: Army) => boolean, focus?: number): void {
  for (const _ of commandParts(s, id, enemies, p, only, focus)) { /* ohne Pause weiter */ }
}
/** Dasselbe in kleinen Stücken: Wegsuchen sind teuer, nach jeder darf die Oberfläche ein Bild zeichnen. */
export function* commandParts(s: GameState, id: number, enemies: number[], p: AiParams, only?: (a: Army) => boolean, focus?: number): Generator<void, void> {
  const c = s.countries[id], W = s.W;
  const isEnemy = new Set(enemies);
  const own: { a: Army; cell: number; pow: number }[] = [];
  const friends: { cell: number; pow: number }[] = []; // Mitstreiter gegen dieselben Gegner
  const clusters: Cluster[] = [], watch = focus === HOME; // nur die Heimatwache des Spielers schneidet Wege ab, Bots drängen lieber nach vorn
  // Freund oder unbeteiligt? Je Land einmal gefragt; Kampfkraft nur für Armeen, die hier mitspielen
  const ally = new Map<number, boolean>();
  const helps = (o: number): boolean => { let v = ally.get(o); if (v === undefined) ally.set(o, (v = enemies.some((e) => atWar(s, o, e)) && !atWar(s, id, o))); return v; };
  const patrol: number[] = []; // feindliche Flotten: Wo sie liegen, kommt nach einer Landung kein Nachschub an
  for (const a of s.armies) {
    if (isFleet(a)) { if (isEnemy.has(a.owner) && !a.retreating && a.strength >= COAST_MEN) patrol.push(a.cell); continue; }
    if (a.owner === id) own.push({ a, cell: a.cell, pow: armyPower(s, a) });
    else if (isEnemy.has(a.owner)) {
      const pow = armyPower(s, a);
      const inside = s.owner[a.cell] === id || s.core[a.cell] === id;
      const near = clusters.find((k) => cellDistance(k.cell, a.cell, W) <= 2.5);
      if (near) { near.pow += pow; near.n++; near.siege ||= !!a.siege; near.inside ||= inside; if (watch && a.path.length > (near.run?.length ?? 0)) near.run = a.path; }
      else clusters.push({ cell: a.cell, pow, n: 1, siege: !!a.siege, inside, ...(watch && a.path.length ? { run: a.path } : {}) });
    } else if (!a.retreating && helps(a.owner)) friends.push({ cell: a.cell, pow: armyPower(s, a) });
  }
  if (!own.length) return;

  // Reste gleicher Gattung am selben Ort zusammenlegen: das spart Führung und hält die Verbände stark
  // Der Spieler behält seine Armeen, solange sie sich auffüllen können: ohne Gold oder Rekruten rücken nur Reste zusammen, die selbst vorrücken
  const drained = c.treasury < DRAINED * Math.max(0.05, s.stats[id].income) || c.manpower < MIN_RECRUIT, weak = only ? 0.45 : 0.6;
  for (const x of only && !drained ? [] : own) {
    if (x.a.battle || x.a.retreating || x.a.siege || x.a.strength > ARMY_SIZE * weak || (only && (!x.a.auto || x.a.lore))) continue;
    const y = own.find((o) => o !== x && (!only || (o.a.auto && !o.a.lore && o.a.strength <= ARMY_SIZE * weak)) && !o.a.battle && !o.a.retreating && !o.a.siege && (o.a.kind ?? 'inf') === (x.a.kind ?? 'inf') && !o.a.merc === !x.a.merc &&
      o.a.strength + x.a.strength <= ARMY_SIZE * 1.1 && cellDistance(o.cell, x.cell, W) <= (only ? 2.5 : 2));
    if (y && mergeArmies(s, id, [x.a.id, y.a.id])) {
      if (only) s.events.push({ type: 'regroup', owner: id });
      own.splice(0, own.length, ...own.filter((o) => s.armies.includes(o.a)).map((o) => ({ ...o, pow: armyPower(s, o.a) }))); break; }
  }

  const might = own.reduce((v, x) => v + x.pow, 0) / Math.max(1, clusters.reduce((v, k) => v + k.pow, 0)), sails = only || might >= SAIL_FREE ? Infinity : SAIL_CELLS * Math.max(0.6, might);
  let paths = only ? PATHS_PLAYER : (p.tempo === 0 ? PATHS_EASY : PATHS) + Math.ceil(Math.max(0, s.stats[id].armies - PATHS_ARMIES) / PATHS_PER), far = 1;
  const dead: number[] = []; // Ziele, zu denen gerade kein Weg gefunden wurde: die Kameraden suchen dort nicht noch einmal
  /** Marschbefehl; steht schon einer in diese Gegend, bleibt er bestehen. */
  const send = (a: Army, cell: number): boolean => {
    const end = a.path.length ? a.path[a.path.length - 1] : a.next;
    if (a.next >= 0 && end >= 0 && cellDistance(end, cell, W) <= 1.5) return true;
    if (a.next < 0 && a.cell === cell) return true;
    if (paths <= 0) return false;
    if (!dead.some((x) => cellDistance(x, cell, W) <= 3)) {
      paths--;
      if (orderMove(s, a, cell, far > 0 ? SEARCH_FAR : SEARCH_NEAR)) {
        if (s.owner[cell] === id || a.path.length <= sails || a.path.reduce((n, x) => n + (s.terrain[x] === 0 ? 1 : 0), 0) <= sails) return true;
        // Zu weit übers Meer: Wer schon fährt, kehrt heim, die übrigen bleiben für Näheres da
        a.path = [];
        dead.push(cell);
        const back = s.terrain[a.cell] === 0 ? shelter(s, id, a.cell, clusters) : -1;
        if (back >= 0) return orderMove(s, a, back, SEARCH_FAR);
        a.wait = s.day + SAIL_WAIT;
        return false;
      }
      if (far > 0) far--;
      dead.push(cell);
    }
    a.wait = s.day + 30 + Math.floor(rand(s) * 30); // unerreichbar: die Suche ist teuer
    return false;
  };

  // 1. Wer ist frei? Kämpfende und Fliehende nicht; Belagerer nur, wenn eine Übermacht anrückt.
  const free: { a: Army; cell: number; pow: number }[] = [];
  for (const x of own) {
    const a = x.a;
    if (a.retreating || a.battle || (only && !only(a))) continue;
    const foe = around(s, clusters, x.cell, 3.5);
    if (foe > 0) {
      const mine = around(s, own, x.cell, 3) + around(s, friends, x.cell, 3);
      const home = isCore(s, x.cell, id) ? DEFENDER_BONUS : 1;
      if (mine * home < foe * p.fleeRatio && cellDistance(x.cell, c.capital, W) > 2) {
        const t = shelter(s, id, x.cell, clusters);
        if (t >= 0) { send(a, t); yield; continue; }
      }
    }
    if (a.siege) continue;
    // Im Kessel: ausbrechen, solange noch Kraft da ist (ein Belagerer der Hauptstadt hält durch)
    if (a.cut) {
      // Steht nebenan nur ein kleiner Trupp, räumt man den weg, statt davonzulaufen
      const k = clusters.find((q) => (q.inside || focus === undefined) && cellDistance(q.cell, x.cell, W) <= COVERED && s.terrain[q.cell] !== 0 && q.pow * WEAK_FOE < x.pow);
      if (k && send(a, k.cell)) { yield; continue; }
      if (a.next < 0 && (a.wait ?? 0) <= s.day && !breakout(s, a)) a.wait = s.day + 10;
      continue;
    }
    if ((a.wait ?? 0) > s.day) continue;
    const homeCell = s.owner[x.cell] === id && isCore(s, x.cell, id);
    if (a.morale < p.restMorale || (a.strength < ARMY_SIZE * p.restStrength && !drained)) {
      if (!homeCell) { const t = shelter(s, id, x.cell, clusters); if (t >= 0) send(a, t); yield; }
      continue;
    }
    free.push(x);
  }

  // Wer auf See ist, bleibt bei seinem Ziel, solange dort noch der Feind oder das eigene Land liegt: Sonst kehrten ganze Heere mitten
  // auf dem Meer mehrmals um, schmolzen dort weg und kamen nie an
  if (!only) for (let i = free.length - 1; i >= 0; i--) {
    const a = free[i].a, end = a.path.length ? a.path[a.path.length - 1] : -1;
    if (s.terrain[a.cell] === 0 && end >= 0 && s.terrain[end] !== 0 && (isEnemy.has(s.owner[end]) || s.owner[end] === id)) free.splice(i, 1);
  }

  yield;
  // 2. Aufgaben sammeln. Kleine Trupps im Land sind lästig, aber kein Grund, das ganze Heer hinterherzuschicken.
  const total = own.reduce((v, x) => v + x.pow, 0), foeTotal = clusters.reduce((v, k) => v + k.pow, 0);
  const unitPow = total / own.length, edge = Math.max(0.5, Math.min(2.2, total / Math.max(1, foeTotal)));
  const tasks: Task[] = [];
  let capitalFoe = 0;
  const friend = coverOf(s, id);
  for (const k of clusters) {
    const dCap = cellDistance(k.cell, c.capital, W), dGoal = k.inside && k.run ? Math.min(dCap, cellDistance(k.run[k.run.length - 1], c.capital, W)) : dCap;
    if (dCap <= p.homeGuard) capitalFoe = Math.max(capitalFoe, k.pow);
    if (k.inside) {
      const near = k.siege || dGoal < 3 ? 2.5 : dGoal < p.homeGuard ? 1.4 : 1;
      tasks.push({ cell: k.cell, need: k.pow * (s.core[k.cell] === id ? p.defRatio : p.attRatio), value: p.wDefend * near * (k.siege ? 1 : Math.max(p.smallFoe, Math.min(1.2, k.pow / unitPow))), kind: 'defend', ...(k.run ? { run: k.run } : {}) });
    } else if (friend >= 0 && (s.owner[k.cell] === friend || s.core[k.cell] === friend)) {
      tasks.push({ cell: k.cell, need: k.pow * p.defRatio, value: p.wDefend * COVER_WEIGHT * (k.siege ? 2 : 1), kind: 'defend' });
    } else if (!(!only && s.countries[s.owner[k.cell]] && atWar(s, id, s.owner[k.cell]) && dwarfed(s, id, s.owner[k.cell], 0)) && (focus === undefined || s.owner[k.cell] === focus) && s.owner[k.cell] !== NONE && s.terrain[k.cell] !== 0 && (atWar(s, id, s.owner[k.cell]) || hasAccess(s, id, s.owner[k.cell]))) tasks.push({ cell: k.cell, need: k.pow * p.attRatio, value: p.wHunt, kind: 'attack' });
  }
  // Verteidiger am Ziel zählen voll, solche in Marschweite zum Teil
  const guard = (cell: number) => { let v = 0; for (const k of clusters) { const d = cellDistance(k.cell, cell, W); if (d <= 4) v += k.pow; else if (d <= 11) v += k.pow * p.relief; } return v; };
  const open = reachable(s, id);
  const help = only ? 0 : new Set(s.armies.filter((a) => !isFleet(a) && a.owner !== id && helps(a.owner)).map((a) => a.owner)), aid = help ? [...help].reduce((v, o) => v + s.stats[o].armyStrength, 0) : 0;
  let stay = !only && enemies.length > 0;
  for (const e of focus === undefined || focus === HOME ? enemies : [focus]) {
    if (focus === HOME) {
      const back = [...(s.cities ? citiesOf(s, e).map((i) => s.cities![i].cell) : []), ...s.stats[e].samples];
      for (const cell of back) if (s.core[cell] === id && s.owner[cell] === e) tasks.push({ cell, need: guard(cell) * p.attRatio, value: p.wLand * 2.5, kind: 'land' });
      continue;
    }
    if (!only && dwarfed(s, id, e, aid)) {
      for (const cell of [...(s.cities ? citiesOf(s, e).map((i) => s.cities![i].cell) : []), ...s.stats[e].samples]) if (s.core[cell] === id && s.owner[cell] === e) tasks.push({ cell, need: guard(cell) * p.attRatio, value: p.wLand * 2.5, kind: 'land' });
      continue;
    }
    stay = false;
    if (!open.has(e) || (focus === undefined && remote(s, id, e))) continue;
    const cap = s.countries[e].capital, dare = only ? 1 : daring(s, id, e);
    const small = Math.min(2, 0.7 + s.stats[id].income / Math.max(0.1, s.stats[e].income) * 0.3); // lohnendes, schaffbares Ziel zuerst
    tasks.push({ cell: cap, need: guard(cap) * p.attRatio * dare * DEFENDER_BONUS * (1 + 0.12 * fortAt(s, cap)), value: p.wCapital * small * edge, kind: 'attack' });
    if (s.cities) for (const i of citiesOf(s, e)) {
      const cell = s.cities[i].cell;
      if (cell === cap) continue;
      tasks.push({ cell, need: guard(cell) * p.attRatio * dare * DEFENDER_BONUS, value: p.wCity * (s.core[cell] === id ? 2 : 1), kind: 'land' });
    }
    for (const cell of s.stats[e].samples) if (s.owner[cell] === e) tasks.push({ cell, need: guard(cell) * p.attRatio * dare * DEFENDER_BONUS, value: p.wLand * (s.core[cell] === id ? 2.5 : Math.max(WILD_LURE, cellWeight(s, s.core[cell]))), kind: 'land' });
  }

  // Gemeinsames Ziel mit dem Spieler: Dorthin zieht alles, was daheim nicht gebraucht wird
  const aim = jointAim(s, id);
  if (aim >= 0) { const top = Math.max(0, ...tasks.filter((t) => t.kind !== 'defend').map((t) => t.value)); for (const t of tasks) if (t.cell === aim && t.kind !== 'defend') { t.value = top * JOINT_WEIGHT; t.need *= JOINT_NEED; } }

  yield;
  // 3. Wache: steht ein Feind nahe der Hauptstadt, bleiben genug Truppen dort
  if (capitalFoe > 0 && free.length) {
    let have = around(s, own.filter((x) => !free.includes(x)), c.capital, 2.5);
    free.sort((a, b) => cellDistance(a.cell, c.capital, W) - cellDistance(b.cell, c.capital, W));
    const strongest = Math.max(...tasks.filter((t) => t.kind === 'defend').map((t) => t.need), 0);
    const ready = free.reduce((v, x) => v + x.pow, 0);
    // Können wir den Eindringling schlagen, tun wir das; sonst sammeln sich alle an der Hauptstadt
    // Steht er nur jenseits der Grenze und wir sind klar stärker, ist Angriff die bessere Wache: Sonst starren sich kleine Nachbarn jahrelang an
    if (strongest > ready || (strongest === 0 && ready < capitalFoe * p.attRatio * (only ? 1 : Math.min(...enemies.map((e) => daring(s, id, e)))))) {
      while (free.length && have < capitalFoe * p.defRatio) {
        const x = free.shift()!;
        have += x.pow;
        if (cellDistance(x.cell, c.capital, W) > 1.5) { send(x.a, c.capital); yield; }
      }
    }
  }

  // 4. Aufgaben verteilen, die wertvollste (nach Nähe) zuerst
  const homeland = landmass(s, c.capital), ownPow = own.reduce((v, x) => v + x.pow, 0), watchful = !!s.cities && own.length > 2 && exposed(s, id);
  while (free.length && tasks.length) {
    let bi = -1, bs = 0;
    for (let i = 0; i < tasks.length; i++) {
      const t = tasks[i];
      let d = Infinity;
      for (const x of free) { const q = cellDistance(x.cell, meetAt(s, x.cell, t.cell, t.run), W), end = x.a.path.length ? x.a.path[x.a.path.length - 1] : x.a.next; d = Math.min(d, end >= 0 && cellDistance(end, t.cell, W) <= 3 ? q * p.persist : q); }
      const v = t.value / (p.distBase + d);
      if (v > bs) { bs = v; bi = i; }
    }
    if (bi < 0) break;
    const t = tasks.splice(bi, 1)[0];
    if (t.run) { let q = Infinity, to = t.cell; for (const x of free) { const m = meetAt(s, x.cell, t.cell, t.run), v = cellDistance(x.cell, m, W); if (v < q) { q = v; to = m; } } t.cell = to; }
    const helpers = around(s, friends, t.cell, 4);
    free.sort((a, b) => cellDistance(a.cell, t.cell, W) - cellDistance(b.cell, t.cell, W));
    const landing = landmass(s, free[0].cell) !== landmass(s, t.cell);
    const need = Math.max(0, t.need - helpers) * (landing ? (only && s.countries[s.owner[t.cell]] && dwarfed(s, s.owner[t.cell], id, 0) ? Math.min(p.landing, DWARF_LANDING) : p.landing) * (patrol.filter((c) => cellDistance(c, t.cell, W) <= COAST_GUARD).length > 1 ? SHUT_NEED : 1) : 1);
    const team: typeof free = [];
    let sum = around(s, own.filter((x) => x.a.battle && !x.a.retreating), t.cell, 3);
    for (const x of free) {
      if (team.length && sum >= need) break;
      if (t.kind === 'defend' && cellDistance(x.cell, t.cell, W) > 45) break;
      team.push(x); sum += x.pow;
    }
    if (!team.length || sum < need) continue; // nicht zu schaffen: nächste Aufgabe
    // Weit übers Meer geht nie das ganze Heer: Daheim bleibt eine Wache, sonst nimmt der Nachbar das leere Kernland
    if (landing && watchful && t.kind !== 'defend' && cellDistance(c.capital, t.cell, W) > SAIL_FAR) {
      const left = own.reduce((v, x) => v + (team.includes(x) || landmass(s, headed(x.a)) !== homeland ? 0 : x.pow), 0);
      if (left < HOME_WATCH * ownPow) continue;
    }
    // Schon dort, und trotzdem gehört das Feld dem Feind: Ein Trupp nebenan deckt es. Der muss weg, sonst wartet man hier ewig
    if (t.kind !== 'defend' && team[0].cell === t.cell && s.countries[s.owner[t.cell]]?.capital !== t.cell && atWar(s, id, s.owner[t.cell])) {
      const k = clusters.filter((q) => cellDistance(q.cell, t.cell, W) <= COVERED && s.terrain[q.cell] !== 0).sort((a, b) => cellDistance(a.cell, t.cell, W) - cellDistance(b.cell, t.cell, W))[0];
      if (!k || sum < k.pow * p.defRatio) continue;
      t.cell = k.cell;
    }
    for (const x of team) free.splice(free.indexOf(x), 1);
    // Gemeinsam losschlagen: wer vorn steht, wartet auf die anderen
    const lead = team[0], leadD = cellDistance(lead.cell, t.cell, W);
    const alone = lead.pow >= need;
    const spread = Math.max(...team.map((x) => cellDistance(x.cell, lead.cell, W)));
    if (!alone && spread > p.gather && leadD < 14) {
      for (const x of team) {
        if (x === lead) { if (x.a.next >= 0) { x.a.path = []; } }
        else if (cellDistance(x.cell, lead.cell, W) > 1.5) { send(x.a, lead.cell); yield; }
      }
    } else for (const [i, x] of team.entries()) {
      const side = team.length === 1 || p.spreadOut < 0.5 ? t.cell : flank(s, id, lead.cell, t.cell, i), o = s.owner[side];
      send(x.a, focus === undefined || o === focus || o === id || o === NONE ? side : t.cell); // nicht ins Land eines anderen Gegners ausweichen
      yield;
    }
    // benachbarte Ziele nicht doppelt anlaufen
    for (let i = tasks.length - 1; i >= 0; i--) if (tasks[i].kind === 'land' && cellDistance(tasks[i].cell, t.cell, W) < 4) tasks.splice(i, 1);
  }
  if (stay) for (const x of free) if (cellDistance(x.cell, c.capital, W) > 0) { send(x.a, c.capital); yield; }
}

/** Platz des i-ten Verbands beim gemeinsamen Angriff: nebeneinander statt übereinander, denn Angriffe aus mehreren Richtungen treffen härter. */
function flank(s: GameState, id: number, from: number, to: number, i: number): number {
  const W = s.W, far = cellDistance(from, to, W);
  if (far < 1.5) return far < 1 || i > 0 ? to : from;
  const ux = Math.sign(Math.round((dxWrap(from % W, to % W, W) / far) * 1.3)), uy = Math.sign(Math.round(((Math.floor(to / W) - Math.floor(from / W)) / far) * 1.3));
  const side = [0, 1, -1][i % 3];
  // Reihe vor dem Ziel: Mitte, links, rechts (bei schrägem Anmarsch über Eck)
  const dx = ux && uy ? (side > 0 ? 0 : -ux) : ux ? -ux : side, dy = ux && uy ? (side < 0 ? 0 : -uy) : uy ? -uy : side;
  const c = neighbor(to, dx, dy, W, s.H);
  if (c < 0 || s.terrain[c] === 0) return to;
  const o = s.owner[c];
  return o === id || o === NONE || atWar(s, id, o) ? c : to;
}

// ---------- Kriegsplanung ----------

const CALM_WARS = 3, CALM_START = 365, CALM_UP = 1 / 900, CALM_DOWN = 1 / 450;
const FEUD_WARM = 15, FEUD_AID = 60, FEUD_FAR = 0.35;
const CALM_BOLD = 0.5; // so viel stärkere Gegner nimmt man nach langer Ruhe höchstens in Kauf
/**
 * Täglich: Herrscht jahrelang Frieden auf der Welt, werden die Länder mutiger. Sonst gäbe es dort, wo alle gleich stark sind
 * („Gleiche Chancen“), nie einen Krieg. Mit den ersten Kriegen kehrt die Vorsicht langsam zurück.
 */
export function calmStep(s: GameState): void {
  if (s.day < CALM_START) return;
  const v = Math.max(0, Math.min(1, (s.calm ?? 0) + (s.wars.length < CALM_WARS ? CALM_UP : -CALM_DOWN)));
  if (v > 0) s.calm = v; else if (s.calm !== undefined) delete s.calm;
}

/** Wie verlockend ist ein Krieg gegen n? 0 oder weniger: lieber nicht. */
export function warAppeal(s: GameState, id: number, n: number, p: AiParams): number {
  if (!canDeclareWar(s, id, n) || deterred(s, id, n)) return 0;
  const c = s.countries[id], t = s.countries[n], feud = s.feud?.foe === id && n === s.player;
  let mine = power(s, id);
  for (const v of vassalsOf(s, id)) mine += 0.5 * power(s, v);
  let theirs = power(s, n) * drillAwe(s, n) * dragonAwe(s, n) * ideaAwe(s, n) * wallAwe(s, id, n);
  for (const d of defendersOf(s, n)) if (d !== id && !hasTruce(s, d, id)) theirs += power(s, d) * (enemiesOf(s, d).length ? 0.4 : 0.8) * (feud && !s.stats[id].neighbors.includes(d) && cellDistance(s.countries[d].capital, c.capital, s.W) > FEUD_AID ? FEUD_FAR : 1);
  if (s.countries[n].neutral !== undefined) theirs *= NEUTRAL_AWE;
  let busy = 0;
  for (const e of enemiesOf(s, n)) busy += power(s, e);
  theirs *= 1 - p.warBusy * Math.min(1, busy / Math.max(1, theirs));
  // Ein Widersacher lässt sich nicht mit Geschenken besänftigen, nur mit Respekt (jab.ts); auf Helfer vom anderen Ende der Welt gibt er wenig
  const rel = feud && (s.feud!.jab?.hits ?? 0) < JAB_BOND ? Math.min(FEUD_WARM, relation(s, id, n)) : relation(s, id, n);
  // Verlorenes Kernland zurückzuholen lohnt mehr und beunruhigt niemanden (die Prüfung ist teuer, daher erst jetzt)
  const back = (theirs / Math.max(1, mine)) * 0.75 < p.warRatio * (1 + CALM_BOLD) && wantsBack(s, id, n);
  const ratio = (theirs / Math.max(1, mine)) * (back ? 0.75 : 1);
  const limit = p.warRatio * (1 + CALM_BOLD * (s.calm ?? 0));
  if (ratio >= limit) return 0;
  if (rel > 35 && !back) return 0;
  const dist = cellDistance(c.capital, t.capital, s.W);
  const gain = Math.min(1.5, Math.max(0.05, s.stats[n].income) / Math.max(0.05, s.stats[id].income));
  let v = (1 - ratio / limit) * (0.4 + p.warGain * gain) * (1 - rel / 120) / (1 + (p.warDist * dist) / 60);
  v *= Math.max(0, 1 - (p.warThreat * c.threat) / 50);
  if (c.rival === n) v *= RIVAL_WAR;
  return back ? v * 1.6 : v;
}

const HATE_REL = -40, WEAK_POWER = 0.5;
/** Der wichtigste Grund, aus dem `id` das Land `n` angreifen will. Die Reihenfolge folgt dem Gewicht in `warAppeal`. */
export function warMotive(s: GameState, id: number, n: number): WarMotive {
  if (wantsBack(s, id, n)) return 'land';
  if (s.countries[id].rival === n) return 'rival';
  const theirs = power(s, n);
  if (enemiesOf(s, n).reduce((v, e) => v + power(s, e), 0) > theirs * 0.5) return 'busy';
  if (relation(s, id, n) < HATE_REL) return 'hate';
  return theirs < WEAK_POWER * power(s, id) ? 'weak' : 'gain';
}

const SEA_RANGE = 55, SEA_CELLS = 6, SEA_RATIO = 0.6; // Reichweite einer Landung (Zellen zwischen den Hauptstädten); Zwerginseln lohnen nicht; nötige Übermacht, kleiner ist strenger
/** Ziele übers Meer: nahe Länder auf einer anderen Landmasse (Inseln und ihre Gegenküsten). */
export function seaTargets(s: GameState, id: number): number[] {
  if (!s.cities || !shores(s).has(id)) return [];
  const cap = s.countries[id].capital, home = landmass(s, cap);
  return s.countries.filter((x) => x.alive && x.id !== id && s.stats[x.id].cells >= SEA_CELLS && !s.stats[id].neighbors.includes(x.id) && cellDistance(cap, x.capital, s.W) <= SEA_RANGE && landmass(s, x.capital) !== home && shores(s).has(x.id)).map((x) => x.id);
}
/** Wie `warAppeal`, übers Meer aber nur mit klarer Übermacht: Landungen sind schwer. */
const appeal = (s: GameState, id: number, n: number, p: AiParams): number =>
  warAppeal(s, id, n, s.stats[id].neighbors.includes(n) && s.feud?.foe !== id ? p : { ...p, warRatio: p.warRatio * (s.stats[id].neighbors.includes(n) ? 1 : SEA_RATIO) * feudBold(s, id, n) });

const LAND_HOPE = 1.15; // Nachschub kommt noch dazu
/**
 * Lässt sich dort etwas erobern? An mindestens einem Ort muss die Kraft gegen die Verteidiger reichen, und übers Meer braucht es
 * einen Seeweg, den die Truppen auch finden. Sonst erklärt das Land einen Krieg, den es nie führt.
 */
export function canLand(s: GameState, id: number, n: number, p: AiParams, land = false): boolean {
  const W = s.W, cap = s.countries[id].capital, foes: { cell: number; pow: number }[] = [];
  let own = 0;
  for (const a of s.armies) if (!isFleet(a)) { if (a.owner === id) own += armyPower(s, a); else if (a.owner === n) foes.push({ cell: a.cell, pow: armyPower(s, a) }); }
  const guard = (cell: number) => { let v = 0; for (const k of foes) { const d = cellDistance(k.cell, cell, W); if (d <= 4) v += k.pow; else if (d <= 11) v += k.pow * p.relief; } return v; };
  const weak = [...citiesOf(s, n).map((i) => s.cities![i].cell), ...s.stats[n].samples].filter((c) => s.owner[c] === n && guard(c) * p.attRatio * DEFENDER_BONUS * (land ? 1 : p.landing) <= own * LAND_HOPE)
    .sort((a, b) => cellDistance(a, cap, W) - cellDistance(b, cap, W) || a - b);
  if (land) return weak.length > 0;
  if (!weak.length || !shores(s).has(n)) return false;
  const beach = coastCache.get(s.terrain)!.filter((c) => s.owner[c] === n);
  for (const c of weak.slice(0, 3)) {
    const sea = nearSea(s, beach.reduce((a, b) => (cellDistance(b, c, W) < cellDistance(a, c, W) ? b : a)));
    if (sea >= 0 && getPathFinder(s).find(s, cap, sea, id, SEARCH_FAR)) return true;
  }
  return false;
}

/** Lockt der geplante Krieg noch, wenn wir das Ziel um `awe` stärker einschätzen? */
export function wouldAttack(s: GameState, id: number, awe = 1): boolean {
  const n = s.countries[id].plan?.target, p = paramsOf(s, id);
  if (n === undefined || !p) return false;
  return appeal(s, id, n, { ...p, warRatio: p.warRatio / awe }) > 0;
}

const SHARE_MIN = 0.35, SHARE_MAX = 0.65, SHARE_ODDS = 2; // Anteil des Heeres, der vor dem Angriff bereitstehen muss; nötige Übermacht am Sammelplatz
const SHARE_SPARE = 0.15, MARCH_DAYS = 90, STUCK_DAYS = 45, SHUN_DAYS = 730;
const PLAN_DAYS = 120, WARN_DAYS = 20; // so lange vor dem Angriff bemerkt der Spieler den Aufmarsch mindestens

/** Echte Landgrenze? Als Nachbarn gelten auch Länder auf der anderen Seite einer schmalen Bucht: Dorthin braucht es Schiffe und einen Strand. */
export function touches(s: GameState, id: number, n: number): boolean {
  if (!s.stats[id].neighbors.includes(n)) return false;
  const [a, b] = s.stats[id].cells < s.stats[n].cells ? [id, n] : [n, id];
  let left = s.stats[a].cells;
  for (const i of s.landCells) if (s.owner[i] === a) { for (const [dx, dy] of DIRS8) { const k = neighbor(i, dx, dy, s.W, s.H); if (k >= 0 && s.owner[k] === b) return true; } if (--left <= 0) break; }
  return false;
}
/** Nur ein Krieg, in dem wenigstens ein Ort zu nehmen ist, lohnt die Erklärung; sonst das Ziel ein Jahr vergessen. */
function landable(s: GameState, id: number, n: number, p: AiParams): boolean {
  if (!s.cities || canLand(s, id, n, p, touches(s, id, n))) return true;
  s.countries[id].shun = { who: n, until: s.day + SHUN_DAYS / 2 };
  return false;
}

/** Krieg vorbereiten: Ziel wählen, Truppen an der Grenze sammeln und erst dann losschlagen. Gibt true zurück, solange ein Plan läuft. */
export function warPlan(s: GameState, id: number, p: AiParams, chance: number): boolean {
  const c = s.countries[id];
  if (!c.plan) {
    if (!s.armies.some((a) => a.owner === id && !isFleet(a)) || rand(s) >= chance) return false;
    let best = -1, bv = 0.04;
    for (const n of [...s.stats[id].neighbors, ...seaTargets(s, id)]) {
      if (c.shun && c.shun.who === n && c.shun.until > s.day) continue;
      const v = appeal(s, id, n, p) * (n === s.player && s.feud?.foe === id ? 5 : 1); if (v > bv) { bv = v; best = n; } }
    if (best < 0) return false;
    if (!landable(s, id, best, p)) return false;
    const cell = stagingCell(s, id, best);
    if (cell < 0) return false;
    c.plan = { target: best, cell, until: s.day + PLAN_DAYS };
  }
  const plan = c.plan, start = plan.until - PLAN_DAYS;
  const own = s.armies.filter((a) => a.owner === id && !isFleet(a)).map((a) => ({ a, d: cellDistance(a.cell, plan.cell, s.W) })).sort((x, y) => x.d - y.d || x.a.id - y.a.id);
  const coming = own.some((x) => x.a.next >= 0 && x.a.path.length > 0 && cellDistance(x.a.path[x.a.path.length - 1], plan.cell, s.W) <= 4);
  // Wer noch unterwegs ist, darf ankommen: In großen Reichen dauert der Marsch länger als die übliche Frist
  if ((s.day > plan.until && (!coming || s.day > plan.until + MARCH_DAYS)) || s.owner[plan.cell] !== id || appeal(s, id, plan.target, p) <= 0) { dropPlan(s, id); return false; }
  // Ein großes Reich muss nicht sein halbes Heer versammeln: Es genügt, was den Gegner sicher schlägt
  // Gegen den Spieler marschiert weiterhin die Hauptmacht auf: Der Aufmarsch bleibt lange genug sichtbar, um zu reagieren
  const share = plan.target === s.player ? SHARE_MAX : Math.max(SHARE_MIN, Math.min(SHARE_MAX, (SHARE_ODDS * defensePower(s, plan.target)) / Math.max(1, power(s, id))));
  let near = 0, all = 0, sent = 0, stuck = 0, paths = 3;
  for (const x of own) all += x.a.strength;
  for (const { a, d } of own) {
    if (d <= 4) { near += a.strength; sent += a.strength; continue; }
    if ((a.wait ?? 0) > s.day) { stuck += a.strength; continue; }
    if (sent >= all * (share + SHARE_SPARE)) continue; // die Übrigen bleiben, wo sie sind
    sent += a.strength;
    if (a.next < 0 && !a.battle && !a.retreating && paths-- > 0 && !orderMove(s, a, plan.cell, 20000)) a.wait = s.day + 60;
  }
  // Findet das halbe Heer keinen Weg, ist der Sammelplatz unerreichbar: dieses Ziel vorerst vergessen
  if (s.day > start + STUCK_DAYS && near < all * SHARE_MIN && stuck > all * 0.5) { c.shun = { who: plan.target, until: s.day + SHUN_DAYS }; dropPlan(s, id); return false; }
  const target = plan.target;
  if (target === s.player && plan.seen === undefined && near >= all * 0.35) {
    plan.seen = s.day;
    plan.until = Math.max(plan.until, s.day + 2 * WARN_DAYS);
    s.events.push({ type: 'massing', from: id, to: target, on: true, why: warMotive(s, id, target) });
  }
  if (near < all * share || (target === s.player && s.day - (plan.seen ?? s.day) < WARN_DAYS)) return true;
  // Truppen stehen an der Grenze: jetzt wirkt ein Ultimatum am stärksten. Bis zur Antwort bleiben sie dort
  if ((s.ultimata ?? []).some((u) => u.from === id && u.to === target)) return true;
  if (aiUltimatum(s, id, target)) { plan.until = Math.max(plan.until, s.day + 60); return true; }
  if (!landable(s, id, target, p)) { dropPlan(s, id); return false; }
  delete c.plan;
  declareWar(s, id, target);
  return true;
}

/** Plan aufgeben; hatte der Spieler den Aufmarsch bemerkt, erfährt er auch vom Abzug. */
export function dropPlan(s: GameState, id: number): void {
  const plan = s.countries[id].plan;
  if (plan?.seen !== undefined && plan.target === s.player) s.events.push({ type: 'massing', from: id, to: plan.target, on: false });
  delete s.countries[id].plan;
}

/**
 * Sammelplatz: eigene Zelle, die der Hauptstadt des Ziels am nächsten liegt, möglichst auf der Landmasse der eigenen
 * Hauptstadt. Außenbesitz jenseits der Meere taugt nur, wenn dort auch Truppen stehen. -1: Der Krieg wäre zu weit weg.
 */
function stagingCell(s: GameState, id: number, target: number): number {
  const t = s.countries[target].capital, home = landmass(s, s.countries[id].capital);
  let best = -1, bd = Infinity, near = -1, nd = Infinity;
  for (let k = 0; k < s.landCells.length; k++) {
    const i = s.landCells[k];
    if (s.owner[i] !== id) continue;
    const d = cellDistance(i, t, s.W);
    if (d < bd) { bd = d; best = i; }
    if (d < nd && landmass(s, i) === home) { nd = d; near = i; }
  }
  if (best < 0 || best === near || landmass(s, best) === home) return best;
  const there = landmass(s, best);
  let men = 0, all = 0;
  for (const a of s.armies) if (a.owner === id && !isFleet(a)) { all += a.strength; if (landmass(s, a.cell) === there) men += a.strength; }
  if (men >= all * SHARE_MAX) return best;
  return near >= 0 && nd <= SEA_RANGE ? near : -1;
}
