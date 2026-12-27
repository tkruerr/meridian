// Kriegsziele (nur Spieler): Zu Beginn eines Krieges verspricht der Spieler seinem Land, was er erreichen will. Das Ziel
// hilft den Truppen auf dem Weg dorthin. Erreicht er es rechtzeitig, zählt das im Friedensvertrag; danach darf er
// nachsetzen und setzt damit alles bisher Gewonnene aufs Spiel. Verpasst er die Frist, ist das Land enttäuscht.

import { bump } from './counters';
import type { Fx } from './mods';
import { addStab } from './realm';
import { atWar, enemiesOf, findWar } from './state';
import type { GameState, WarAim, WarAimId } from './types';

export const WAR_AIMS: readonly WarAimId[] = ['land', 'capital', 'army', 'hold'];
export const AIM_FX: Record<WarAimId, Fx> = { land: { hostile: 0.15 }, capital: { siege: 0.3 }, army: { dmg: 0.06 }, hold: { def: 0.1 } };
export const AIM_DAYS: Record<WarAimId, number> = { land: 365, capital: 540, army: 365, hold: 365 };
export const AIM_CREDIT: Record<WarAimId, number> = { land: 15, capital: 20, army: 15, hold: 15 };
export const AIM_PICK = 60; // so lange nach Kriegsbeginn (oder nach einem Erfolg) lässt sich ein Ziel wählen
export const AIM_STAB = 6;
export const AIM_FAIL_STAB = -8;
const AIM_WEARY = 0.2;
const LAND_SHARE = 0.2, ARMY_LEFT = 0.3, ARMY_MIN = 15000, HOLD_LOSS = 0.1;

const aims = (s: GameState): WarAim[] => (s.waraims ??= []);
export const aimOf = (s: GameState, foe: number): WarAim | undefined => s.waraims?.find((x) => x.foe === foe);
const theirs = (s: GameState, foe: number) => { const w = findWar(s, s.player, foe)!; return w.a === foe ? { cells: w.cellsA0, cap: w.capA0 ?? -1, taken: w.takenB } : { cells: w.cellsB0, cap: w.capB0 ?? -1, taken: w.takenA }; };
const mine = (s: GameState, foe: number) => { const w = findWar(s, s.player, foe)!; return w.a === s.player ? { cells: w.cellsA0, cap: w.capA0 ?? -1 } : { cells: w.cellsB0, cap: w.capB0 ?? -1 }; };
/** Eigenes Kernland, das dieser Feind besetzt hält. */
function lost(s: GameState, foe: number): number {
  let n = 0;
  for (let k = 0; k < s.landCells.length; k++) { const i = s.landCells[k]; if (s.core[i] === s.player && s.owner[i] === foe) n++; }
  return n;
}

/** Zahl, die für das Ziel nötig ist: Felder, Truppen, die dem Feind höchstens bleiben, oder Tage. */
export function aimNeed(s: GameState, foe: number, id: WarAimId): number {
  if (id === 'land') return Math.max(6, Math.min(150, Math.round(theirs(s, foe).cells * LAND_SHARE)));
  if (id === 'army') return Math.round(s.stats[foe].armyStrength * ARMY_LEFT);
  return id === 'hold' ? AIM_DAYS.hold : 1;
}
/** Ziele, die gegen diesen Feind gerade möglich sind und noch nicht erreicht wurden. */
export function aimOptions(s: GameState, foe: number): WarAimId[] {
  if (!s.cities || s.player < 0 || !atWar(s, s.player, foe)) return [];
  const done = aimOf(s, foe)?.done ?? [], th = theirs(s, foe), us = mine(s, foe), defends = findWar(s, s.player, foe)!.b === s.player;
  return WAR_AIMS.filter((x) => !done.includes(x) && (
    x === 'capital' ? th.cap >= 0 && s.owner[th.cap] === foe
      : x === 'army' ? s.stats[foe].armyStrength >= ARMY_MIN
        : x === 'hold' ? defends && us.cap >= 0 && s.owner[us.cap] === s.player && lost(s, foe) <= us.cells * HOLD_LOSS : true));
}
/** Lässt sich gegen diesen Feind gerade ein Ziel wählen? */
export function aimOpen(s: GameState, foe: number): boolean {
  if (!s.cities || s.player < 0 || !s.countries[s.player]?.alive || s.exile || !atWar(s, s.player, foe)) return false;
  const x = aimOf(s, foe), from = x ? x.since : findWar(s, s.player, foe)!.start;
  return (!x || x.state === 'won') && s.day <= from + AIM_PICK && aimOptions(s, foe).length > 0;
}
/** Feind, für dessen Krieg gerade ein Ziel zu wählen ist, oder -1. */
export function aimAsk(s: GameState): number {
  if (!s.cities || s.player < 0 || !s.countries[s.player]?.alive || s.exile) return -1;
  const open = enemiesOf(s, s.player).filter((foe) => aimOpen(s, foe)), more = open.find((foe) => aimOf(s, foe));
  if (more !== undefined) return more;
  // Kommen mehrere Kriege auf einmal, wird nur einmal gefragt, nach dem Hauptgegner. Für die anderen lässt sich ein Ziel im Länderfenster wählen
  const start = (foe: number) => findWar(s, s.player, foe)!.start, asked = (s.waraims ?? []).filter((x) => atWar(s, s.player, x.foe)).map((x) => start(x.foe));
  const fresh = open.filter((foe) => !asked.some((d) => Math.abs(d - start(foe)) <= AIM_PICK));
  const main = (foe: number) => (findWar(s, s.player, foe)!.help === undefined ? 1e9 : 0) + s.stats[foe].armyStrength;
  return fresh.sort((a, b) => main(b) - main(a) || a - b)[0] ?? -1;
}
export function setWarAim(s: GameState, foe: number, id: WarAimId | 'none'): boolean {
  if (!aimOpen(s, foe)) return false;
  const old = aimOf(s, foe);
  if (id === 'none') {
    if (old) old.state = 'over'; else aims(s).push({ foe, state: 'over', since: s.day, credit: 0 });
    return true;
  }
  if (!aimOptions(s, foe).includes(id)) return false;
  const next: WarAim = { foe, id, state: 'run', since: s.day, until: s.day + AIM_DAYS[id], need: aimNeed(s, foe, id), base: id === 'land' ? theirs(s, foe).taken : 0, credit: old?.credit ?? 0, done: old?.done };
  s.waraims = [...aims(s).filter((x) => x.foe !== foe), next];
  s.events.push({ type: 'warAim', how: 'set', foe, id });
  return true;
}

/** Stand des laufenden Ziels: `have` von `need`. Beim Heer zählt `have` herunter. */
export function aimProgress(s: GameState, x: WarAim): { have: number; need: number; ok: boolean } {
  const need = x.need ?? 1;
  if (!x.id || !atWar(s, s.player, x.foe)) return { have: 0, need, ok: false };
  if (x.id === 'land') { const have = Math.max(0, theirs(s, x.foe).taken - (x.base ?? 0)); return { have, need, ok: have >= need }; }
  if (x.id === 'capital') { const have = s.owner[theirs(s, x.foe).cap] === s.player ? 1 : 0; return { have, need, ok: have > 0 }; }
  if (x.id === 'army') { const have = Math.round(s.stats[x.foe].armyStrength); return { have, need, ok: have <= need }; }
  const have = s.day - x.since;
  return { have, need, ok: have >= need };
}
const broken = (s: GameState, x: WarAim) => { const us = mine(s, x.foe); return s.owner[us.cap] !== s.player || (s.day % 5 === 0 && lost(s, x.foe) > us.cells * HOLD_LOSS); };

export function warAimStep(s: GameState): void {
  if (!s.waraims?.length) return;
  const p = s.player, k = s.countries[p];
  s.waraims = s.waraims.filter((x) => p >= 0 && k?.alive && atWar(s, p, x.foe)); // Friede oder Untergang: Das Ziel ist hinfällig
  for (const x of s.waraims) {
    if (x.state !== 'run' || !x.id) continue;
    if (x.id === 'hold' ? broken(s, x) : s.day > x.until! && !aimProgress(s, x).ok) {
      x.state = 'over'; x.credit = 0;
      addStab(s, p, AIM_FAIL_STAB);
      s.events.push({ type: 'warAim', how: 'lost', foe: x.foe, id: x.id });
    } else if (aimProgress(s, x).ok) {
      x.state = 'won'; x.since = s.day; x.credit += AIM_CREDIT[x.id]; x.done = [...(x.done ?? []), x.id];
      addStab(s, p, AIM_STAB);
      k.weary = Math.max(0, (k.weary ?? 0) - AIM_WEARY);
      bump(s, 'aims');
      s.events.push({ type: 'warAim', how: 'won', foe: x.foe, id: x.id });
    }
  }
}
/** Punkte, die erreichte Kriegsziele im Friedensvertrag des Spielers wert sind. */
export const aimCredit = (s: GameState, by: number, on: number): number => (by === s.player ? aimOf(s, on)?.credit ?? 0 : 0);
/** Dasselbe Ziel gegen mehrere Feinde hilft den Truppen nur einmal. */
export function* aimFx(s: GameState): Generator<Fx> { for (const id of new Set((s.waraims ?? []).filter((x) => x.state === 'run' && x.id).map((x) => x.id!))) yield AIM_FX[id]; }
