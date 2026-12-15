// Aufstände: Ein erobertes Land, das noch nicht eingegliedert ist, kann sich wieder erheben.
// Je kriegsmüder und je mehr in Kriege verwickelt der Eroberer ist, desto eher. Das Land ersteht
// mit seinem Kerngebiet beim Eroberer neu, stellt zwei Armeen auf und kämpft um seine Freiheit.
// Eine Bremse gegen Blitzeroberungen: Wer schnell schluckt, muss die Beute auch halten.

import { ARMY_SIZE, INTEGRATE_DAYS, REVOLT_BASE, REVOLT_GAP_DAYS, REVOLT_MIN_CELLS, REVOLT_WAR, REVOLT_WEARY } from './balance';
import { onWarDeclared, openWar } from './diplomacy';
import { rand } from './rng';
import { relocateCapital } from './war';
import { enemiesOf, updateGeography, updateStats } from './state';
import { NONE, type GameState } from './types';

export const REVOLT_INTERVAL = 30;

/** Wahrscheinlichkeit je Prüfung (alle 30 Tage), dass sich das eroberte Land `x` gegen `holder` erhebt. */
export function revoltChance(s: GameState, holder: number): number {
  const h = s.countries[holder];
  return REVOLT_BASE + REVOLT_WEARY * (h.weary ?? 0) + (enemiesOf(s, holder).length > 0 ? REVOLT_WAR : 0);
}

export function revoltStep(s: GameState): void {
  for (const x of s.countries) {
    if (x.alive || x.fellOn === undefined || s.day - x.fellOn >= INTEGRATE_DAYS) continue;
    // Wer hält das meiste Kerngebiet? (Die letzte Hauptstadt kann auch auf fremdem Boden gelegen haben.)
    const held = new Map<number, number>();
    for (let k = 0; k < s.landCells.length; k++) {
      const i = s.landCells[k];
      if (s.core[i] === x.id && s.owner[i] !== NONE) held.set(s.owner[i], (held.get(s.owner[i]) ?? 0) + 1);
    }
    let holder = -1, n = 0;
    for (const [o, v] of held) if (v > n && s.countries[o]?.alive) { holder = o; n = v; }
    if (holder < 0 || n < REVOLT_MIN_CELLS || (s.countries[holder].lastRevolt ?? -1e9) + REVOLT_GAP_DAYS > s.day) continue;
    if (rand(s) >= revoltChance(s, holder)) continue;
    revolt(s, x.id, holder);
  }
}

/** Lässt `x` im Gebiet von `holder` wieder entstehen und erklärt ihm den Krieg. */
export function revolt(s: GameState, x: number, holder: number): void {
  const k = s.countries[x];
  const held = new Int32Array(s.countries.length);
  for (let j = 0; j < s.landCells.length; j++) {
    const i = s.landCells[j];
    if (s.core[i] !== x) continue;
    if (s.owner[i] === holder) s.owner[i] = x;
    else if (s.owner[i] !== NONE && s.owner[i] !== x) held[s.owner[i]]++;
  }
  s.ownerVersion++;
  s.countries[holder].lastRevolt = s.day;
  k.alive = true;
  if (s.owner[k.capital] !== x) relocateCapital(s, x);
  delete k.fellOn;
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
  openWar(s, x, holder);
  onWarDeclared(s, x, holder, true);
  updateGeography(s);
  s.events.push({ type: 'revolt', country: x, from: holder });
}
