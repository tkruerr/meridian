// Aufstände: Ein erobertes Land, das noch nicht eingegliedert ist, kann sich wieder erheben.
// Je kriegsmüder und je mehr in Kriege verwickelt der Eroberer ist, desto eher. Das Land ersteht
// mit seinem Kerngebiet beim Eroberer neu, stellt zwei Armeen auf und kämpft um seine Freiheit.
// Eine Bremse gegen Blitzeroberungen: Wer schnell schluckt, muss die Beute auch halten.

import { ARMY_SIZE, INCITE_BONUS, INCITE_COST_DAYS, INCITE_DAYS, REL_INCITE, INTEGRATE_DAYS, REVOLT_BASE, REVOLT_GAP_DAYS, REVOLT_MIN_CELLS, REVOLT_WAR, REVOLT_WEARY, UNREST_DAYS, UNREST_GARRISON } from './balance';
import { addRelation, allied, onWarDeclared, openWar } from './diplomacy';
import { occOf } from './occupation';
import { rand } from './rng';
import { stability } from './mods';
import { UNREST_BELOW } from './realm';
import { relocateCapital } from './war';
import { enemiesOf, updateGeography, updateStats } from './state';
import { NONE as NO_ONE, type GameState } from './types';

const NONE = NO_ONE; // lokal: in den Schleifen über alle Zellen ist ein importierter Wert im Testlauf spürbar langsamer

export const REVOLT_INTERVAL = 30;

/** Wahrscheinlichkeit je Prüfung (alle 30 Tage), dass sich das eroberte Land `x` gegen `holder` erhebt. */
export function revoltChance(s: GameState, holder: number): number {
  const h = s.countries[holder];
  return (s.cities ? occOf(s, holder).revolt : 1) * (REVOLT_BASE + REVOLT_WEARY * (h.weary ?? 0) + (enemiesOf(s, holder).length > 0 ? REVOLT_WAR : 0) +
    ((h.incitedUntil ?? -1) > s.day ? INCITE_BONUS : 0) + Math.max(0, UNREST_BELOW - stability(s, holder)) / 800);
}

/** Eroberte, noch nicht eingegliederte Länder, deren Kerngebiet `holder` großteils hält: dort kann es gären. */
export function restlessLands(s: GameState, holder: number): number[] {
  const n = s.countries.length;
  const open = new Uint8Array(n);
  let any = false;
  for (const x of s.countries) if (!x.alive && x.fellOn !== undefined && s.day - x.fellOn < INTEGRATE_DAYS) { open[x.id] = 1; any = true; }
  if (!any) return [];
  const cnt = new Int32Array(n);
  for (let k = 0; k < s.landCells.length; k++) {
    const i = s.landCells[k], c = s.core[i];
    if (c >= 0 && c < n && open[c] && s.owner[i] === holder) cnt[c]++;
  }
  const out: number[] = [];
  for (let c = 0; c < n; c++) if (cnt[c] >= REVOLT_MIN_CELLS) out.push(c);
  return out;
}

export function inciteCost(s: GameState, by: number): number {
  return Math.max(0.01, s.stats[by].income) * INCITE_COST_DAYS;
}

export function canIncite(s: GameState, by: number, target: number): boolean {
  const a = s.countries[by], b = s.countries[target];
  if (!a || !b || by === target || !a.alive || !b.alive || allied(s, by, target) || b.overlord === by || a.overlord === target) return false;
  if ((b.incitedUntil ?? -1) > s.day || a.treasury < inciteCost(s, by)) return false;
  return restlessLands(s, target).length > 0;
}

/** Aufstände schüren: Gold an Unzufriedene im Reich eines Rivalen; ein Jahr lang deutlich mehr Aufstandsgefahr. */
export function incite(s: GameState, by: number, target: number): boolean {
  if (!canIncite(s, by, target)) return false;
  s.countries[by].treasury -= inciteCost(s, by);
  s.countries[target].incitedUntil = s.day + INCITE_DAYS;
  addRelation(s, by, target, REL_INCITE);
  s.events.push({ type: 'incited', by, target });
  return true;
}

export function revoltStep(s: GameState): void {
  // Ein Durchlauf über die Karte für alle noch nicht eingegliederten Länder zusammen
  const n = s.countries.length;
  const held: (Map<number, number> | undefined)[] = new Array(n);
  let any = false;
  for (const x of s.countries) {
    if (x.alive || x.fellOn === undefined || s.day - x.fellOn >= INTEGRATE_DAYS) continue;
    held[x.id] = new Map();
    any = true;
  }
  if (!any) return;
  for (let k = 0; k < s.landCells.length; k++) {
    const i = s.landCells[k], c = s.core[i], o = s.owner[i];
    if (c < 0 || c >= n || o === NONE) continue;
    const m = held[c];
    if (m) m.set(o, (m.get(o) ?? 0) + 1);
  }
  for (const x of s.countries) {
    const m = held[x.id];
    // Ein Aufstand weiter vorn in dieser Runde kann den Zustand geändert haben
    if (!m || x.alive || (s.exile && x.id === s.player)) continue; // im Exil entscheidet der Spieler
    // Angekündigter Aufstand: nach der Frist bricht er los, außer der Eroberer hält dort Truppen
    if (x.unrestUntil !== undefined) {
      if (s.day < x.unrestUntil) continue;
      const from = x.unrestFrom ?? -1;
      delete x.unrestUntil;
      delete x.unrestFrom;
      s.warVersion++; // Karte zeichnet die Unruhestreifen neu
      if (from < 0 || !s.countries[from]?.alive || (m.get(from) ?? 0) < REVOLT_MIN_CELLS) continue;
      if (garrison(s, x.id, from) >= ARMY_SIZE * UNREST_GARRISON) {
        s.countries[from].lastRevolt = s.day;
        s.events.push({ type: 'revoltQuelled', country: x.id, from });
        continue;
      }
      revolt(s, x.id, from);
      continue;
    }
    // Wer hält das meiste Kerngebiet? (Die letzte Hauptstadt kann auch auf fremdem Boden gelegen haben.)
    let holder = -1, cnt = 0;
    for (const [o, v] of m) if (v > cnt && s.countries[o]?.alive) { holder = o; cnt = v; }
    if (holder < 0 || cnt < REVOLT_MIN_CELLS || (s.countries[holder].lastRevolt ?? -1e9) + REVOLT_GAP_DAYS > s.day) continue;
    if (rand(s) >= revoltChance(s, holder)) continue;
    // Erst gärt es: Der Eroberer wird gewarnt und kann Truppen ins Gebiet schicken
    x.unrestUntil = s.day + UNREST_DAYS;
    x.unrestFrom = holder;
    s.warVersion++;
    s.countries[holder].lastRevolt = s.day;
    s.events.push({ type: 'unrest', country: x.id, from: holder, until: x.unrestUntil });
  }
}

/** Truppenstärke von `holder` im Kerngebiet von `x` (ohne fliehende Armeen). */
export function garrison(s: GameState, x: number, holder: number): number {
  let sum = 0;
  for (const a of s.armies) if (a.owner === holder && !a.retreating && s.core[a.cell] === x) sum += a.strength;
  return sum;
}

/** Lässt `x` im Gebiet von `holder` wieder entstehen: frei, mit zwei Armeen an der Hauptstadt. */
export function restore(s: GameState, x: number, holder: number): void {
  const k = s.countries[x];
  const held = new Int32Array(s.countries.length);
  for (let j = 0; j < s.landCells.length; j++) {
    const i = s.landCells[j];
    if (s.core[i] !== x) continue;
    if (s.owner[i] === holder) s.owner[i] = x;
    else if (s.owner[i] !== NONE && s.owner[i] !== x) held[s.owner[i]]++;
  }
  s.ownerVersion++;
  k.alive = true;
  if (s.owner[k.capital] !== x) relocateCapital(s, x);
  delete k.fellOn;
  delete k.unrestUntil;
  delete k.unrestFrom;
  k.overlord = -1;
  k.threat = 0;
  delete k.weary;
  k.treasury = Math.max(k.treasury, 0);
  // Wer sonst noch Kerngebiet des Landes hält, bekommt dafür keine plötzliche Bedrohung
  for (const c of s.countries) if (held[c.id] && c.foreignCells >= 0) c.foreignCells += held[c.id];
  // Armeen des Eroberers im befreiten Gebiet ziehen sich zurück; zwei Aufstandsarmeen an der Hauptstadt
  for (let i = 0; i < 2; i++) {
    s.armies.push({ id: s.nextArmyId++, owner: x, cell: k.capital, next: -1, progress: 0, path: [], strength: ARMY_SIZE, morale: 1, battle: false, retreating: false });
  }
  updateStats(s);
}

/** Aufstand: `x` ersteht im Gebiet von `holder` neu und erklärt ihm den Krieg. */
export function revolt(s: GameState, x: number, holder: number): void {
  restore(s, x, holder);
  s.countries[holder].lastRevolt = s.day;
  openWar(s, x, holder);
  onWarDeclared(s, x, holder, true);
  updateGeography(s);
  s.events.push({ type: 'revolt', country: x, from: holder });
}
