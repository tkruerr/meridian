// Stadt in Gefahr (nur Spieler): Steht ein feindliches Heer vor einer eigenen Großstadt, die niemand verteidigt, bleibt
// kurz Zeit für eine Entscheidung: Entsatz schicken, eine Bürgerwehr aufstellen oder räumen und retten, was zu retten ist.

import { jitter } from './pace';
import { moveArmies, recruitCost } from './actions';
import { ARMY_SIZE } from './balance';
import { citiesOf, damageCity } from './cities';
import { bump } from './counters';
import { cellDistance } from './grid';
import { disarmed } from './treaty';
import { addStab } from './realm';
import { atWar, enemiesOf, updateStats } from './state';
import type { Army, GameState, PerilAct } from './types';
import { speedOf } from './war';

export const PERIL_POP = 1000, PERIL_RANGE = 6, PERIL_SAFE = 3.5, PERIL_DAYS = 14, PERIL_REST = 90, SAVED_DAYS = 45;
export const WATCH_MEN = 0.6, WATCH_GOLD = 0.5, WATCH_STAB = -3, CLEAR_STAB = -2, CLEAR_DAYS = 6, CLEAR_LEVEL = 3;
const RELIEF_WITHIN = 40, RELIEF_MAX = 3; // Tage, Armeen

const inc = (s: GameState): number => Math.max(0.05, s.stats[s.player].income);
const land = (a: Army): boolean => a.kind !== 'fleet' && !a.retreating;
/** Feindliche Landarmeen nahe der Stadt. */
const near = (s: GameState, cell: number): Army[] => s.armies.filter((a) => land(a) && a.owner !== s.player && atWar(s, a.owner, s.player) && cellDistance(a.cell, cell, s.W) <= PERIL_RANGE);
const held = (s: GameState, cell: number): boolean => s.armies.some((a) => land(a) && a.owner === s.player && cellDistance(a.cell, cell, s.W) <= PERIL_SAFE);
/** Großstädte im Kernland, bei kleinen Ländern die drei größten. Die Hauptstadt hat ihre eigene Belagerung. */
function worthy(s: GameState): number[] {
  const p = s.player, l = citiesOf(s, p).filter((i) => s.core[s.cities![i].cell] === p).sort((a, b) => s.cities![b].pop - s.cities![a].pop);
  return l.filter((i, n) => (n < 3 || s.cities![i].pop >= PERIL_POP) && s.cities![i].cell !== s.countries[p].capital);
}
export function perilStep(s: GameState): void {
  if (!s.cities || s.player < 0) return;
  if (s.cleared && (s.day > s.cleared.until || !s.countries[s.player].alive)) delete s.cleared;
  if (s.peril && !perilOpen(s)) delete s.peril;
  if (s.saved) {
    if (s.owner[s.cities[s.saved.city].cell] !== s.player) delete s.saved;
    else if (s.day >= s.saved.until) { delete s.saved; bump(s, 'saved'); }
  }
  if (s.peril || s.day % 2 || (s.perilNext ?? 0) > s.day || !s.countries[s.player].alive || s.exile || !enemiesOf(s, s.player).length) return;
  for (const city of worthy(s)) {
    const cell = s.cities![city].cell, foes = near(s, cell);
    if (!foes.length || held(s, cell)) continue;
    s.peril = { city, foe: foes[0].owner, until: s.day + PERIL_DAYS };
    s.perilNext = s.day + PERIL_REST + jitter(s, 3, 60);
    s.events.push({ type: 'peril', how: 'start', city, foe: foes[0].owner });
    return;
  }
}
export function perilOpen(s: GameState): boolean {
  const x = s.peril;
  if (!x || s.player < 0 || !s.countries[s.player].alive || s.day > x.until) return false;
  const cell = s.cities![x.city].cell;
  return s.owner[cell] === s.player && near(s, cell).length > 0;
}
/** Soldaten des Feindes vor der Stadt. */
export const perilMen = (s: GameState): number => near(s, s.cities![s.peril!.city].cell).reduce((n, a) => n + a.strength, 0);
/** Die nächsten freien Armeen und die Tage, bis die erste eintrifft (Luftlinie, also eine Schätzung). */
export function reliefFor(s: GameState): { ids: number[]; days: number } {
  const cell = s.cities![s.peril!.city].cell, d = (a: Army) => cellDistance(a.cell, cell, s.W) / Math.max(0.01, speedOf(s, a));
  const l = s.armies.filter((a) => land(a) && a.owner === s.player && !a.battle && !a.siege && a.strength > ARMY_SIZE / 4 && d(a) <= RELIEF_WITHIN).sort((a, b) => d(a) - d(b) || a.id - b.id).slice(0, RELIEF_MAX);
  return { ids: l.map((a) => a.id), days: l.length ? Math.max(1, Math.ceil(d(l[0]))) : 0 };
}
export const watchMen = (): number => ARMY_SIZE * WATCH_MEN;
export const watchCost = (s: GameState): number => recruitCost(s, s.player, watchMen()) * WATCH_GOLD;
/** Was sich in Sicherheit bringen lässt: Vorräte und je Ausbaustufe die Maschinen. */
export const clearGold = (s: GameState): number => inc(s) * (CLEAR_DAYS + CLEAR_LEVEL * Object.values(s.cities![s.peril!.city].b).reduce((n: number, v) => n + (v ?? 0), 0));
export function perilBlock(s: GameState, act: PerilAct): '' | 'gold' | 'far' | 'treaty' {
  if (act === 'relief') return reliefFor(s).ids.length ? '' : 'far';
  if (act === 'watch') return disarmed(s, s.player) ? 'treaty' : s.countries[s.player].treasury < watchCost(s) ? 'gold' : '';
  return '';
}
export function meetPeril(s: GameState, act: PerilAct): boolean {
  if (!perilOpen(s) || !['relief', 'watch', 'clear', 'none'].includes(act) || perilBlock(s, act)) return false;
  const { city, foe } = s.peril!, p = s.player, k = s.countries[p], x = s.cities![city];
  if (act === 'relief') {
    if (!moveArmies(s, p, reliefFor(s).ids, x.cell)) return false;
  } else if (act === 'watch') {
    k.treasury -= watchCost(s);
    addStab(s, p, WATCH_STAB);
    s.armies.push({ id: s.nextArmyId++, owner: p, cell: x.cell, next: -1, progress: 0, path: [], strength: watchMen(), morale: 1, battle: false, retreating: false, stance: 'hold', dig: 1 });
  } else if (act === 'clear') {
    k.treasury += clearGold(s);
    addStab(s, p, CLEAR_STAB);
    damageCity(x);
    delete x.job;
    s.cleared = { city, until: s.day + PERIL_REST };
  }
  delete s.peril;
  if (act === 'relief' || act === 'watch') s.saved = { city, until: s.day + SAVED_DAYS };
  if (act !== 'none') s.events.push({ type: 'peril', how: act, city, foe });
  updateStats(s);
  return true;
}
