// Auswege aus einem Krieg, der für den Spieler schlecht läuft: der billigste Frieden, den der Gegner annimmt, oder ein
// erkaufter Frieden gegen Land, Gold oder Abrüstung. Ohne Zufallsstrom.

import { aiAcceptsPeace, capitalBesieged, combatTech, warScore } from './actions';
import { addStab } from './realm';
import { enemiesOf, findWar, heldCells } from './state';
import { yieldBlock } from './surrender';
import { clauseCost, clauseOptions, fairSwap, signTreaty, treatyBudget, treatyRest, type Clause } from './treaty';
import type { GameState } from './types';

export const LOST_BAD = 0.06; // ab so viel besetztem Kernland steht es schlecht

/** Anteil des eigenen Kernlands, den Kriegsgegner besetzt halten. */
export function lostShare(s: GameState): number {
  const p = s.player, held = heldCells(s), n = s.countries.length;
  let lost = 0;
  for (const e of enemiesOf(s, p)) lost += held[p * n + e];
  return lost / Math.max(1, lost + held[p * n + p]);
}
/** Wie viel stärker sind alle Gegner zusammen (Stärke mal Technik)? */
export function foeRatio(s: GameState): number {
  const p = s.player, v = (c: number) => s.stats[c].armyStrength * combatTech(s, c);
  return enemiesOf(s, p).reduce((n, e) => n + v(e), 0) / Math.max(1, v(p));
}
/** Wer kämpft gerade mit uns gegen dieselben Feinde? */
export const helpersOf = (s: GameState): number[] => [...new Set(enemiesOf(s, s.player).flatMap((e) => enemiesOf(s, e)))].filter((x) => x !== s.player);
/** Wie foeRatio, aber die Mitstreiter zählen auf unserer Seite. */
export function sideRatio(s: GameState): number {
  const v = (l: readonly number[]) => l.reduce((n, c) => n + s.stats[c].armyStrength * combatTech(s, c), 0);
  return v(enemiesOf(s, s.player)) / Math.max(1, v([s.player, ...helpersOf(s)]));
}
export const STRONG = 0.5, STRONG_LOST = 0.35;
/** Läuft es schlecht? Dann zeigt die Oberfläche die Auswege statt der Vorschläge für den Frieden. */
export function inTrouble(s: GameState): boolean {
  const p = s.player;
  if (!s.cities || p < 0 || !s.countries[p].alive || s.exile) return false;
  const foes = enemiesOf(s, p);
  // Wer doppelt so stark ist, holt verlorene Grenzfelder zurück: Das ist noch keine Notlage
  if (foes.length && foeRatio(s) < STRONG && lostShare(s) < STRONG_LOST && !capitalBesieged(s, p)) return false;
  return foes.length > 0 && (capitalBesieged(s, p) || lostShare(s) >= LOST_BAD || foes.some((e) => warScore(s, findWar(s, p, e)!, p) < -0.15));
}
/** Der billigste Frieden, den `foe` jetzt unterschriebe: ohne Klauseln, gegen Geld oder gegen besetztes Land. null: keiner.
 *  Gäbe er umsonst auch die besetzte Heimat zurück, gehört das dazu: Früher vergaß der Minister, danach zu fragen. */
export function cheapPeace(s: GameState, foe: number): Clause[] | null {
  const p = s.player;
  if (aiAcceptsPeace(s, foe, p)) return fits(s, foe, ['back']) ? ['back'] : [];
  const can = (['pay', 'land'] as Clause[]).filter((c) => clauseCost(s, p, foe, c) >= 0);
  const tries = [...can.map((c) => [c]), ...(can.length > 1 ? [can] : [])];
  return tries.find((l) => treatyRest(s, p, foe, l) >= 0) ?? null;
}
const fits = (s: GameState, foe: number, list: Clause[]): boolean => !!s.cities && list.every((c) => clauseCost(s, s.player, foe, c) >= 0) && treatyRest(s, s.player, foe, list) >= 0;
/** Ein Frieden, nach dem kein Stück Heimat beim Gegner bleibt: gegen Gold oder im Tausch gegen etwa gleich viel besetztes Land. */
export function homePeace(s: GameState, foe: number): Clause[] | null {
  const tries: Clause[][] = [['back', 'pay'], ...(fairSwap(s, s.player, foe) ? [['back', 'land']] : [])];
  return tries.find((l) => fits(s, foe, l)) ?? null;
}

// Frieden erkaufen: Der Unterlegene gibt Land, Geld oder Waffen. Je früher er fragt, desto weniger kostet es.
export type SueKind = 'land' | 'gold' | 'arms';
export const SUE_KINDS: readonly SueKind[] = ['land', 'gold', 'arms'];
export const SUE_DAYS = 20, SUE_BASE = 30, SUE_STEP = 0.35, SUE_STAB = -6, SUE_GREED = 1.4;
const SUE_GROUPS: Record<SueKind, string[]> = { land: ['border', 'city'], gold: ['repar', 'gold', 'tech'], arms: ['disarm', 'humble', 'allies'] };
/** Erzrivalen und verhasste Eroberer wollen eigentlich alles: Sie verlangen mehr. */
export const greedy = (s: GameState, foe: number): boolean => s.countries[foe].rival === s.player || yieldBlock(s, s.player, foe) === 'greedy';
/** So viele Punkte müssen die Zugeständnisse an `foe` wert sein. */
export const suePrice = (s: GameState, foe: number): number => (SUE_BASE + SUE_STEP * Math.max(0, -treatyBudget(s, s.player, foe))) * (greedy(s, foe) ? SUE_GREED : 1);
export function sueBlock(s: GameState, foe: number): '' | 'impossible' | 'early' {
  const p = s.player, w = p < 0 ? undefined : findWar(s, p, foe);
  if (!w || !s.cities || s.exile || s.countries[p].overlord >= 0) return 'impossible';
  return s.day - w.start < SUE_DAYS ? 'early' : '';
}
/** Was müsste der Spieler geben? Erst aus der gewählten Gruppe, dann, was sonst noch fehlt. null: reicht nicht. */
export function sueList(s: GameState, foe: number, kind: SueKind): Clause[] | null {
  const p = s.player, price = suePrice(s, foe), base = (c: Clause) => c.split(':')[0];
  const opt = clauseOptions(s, foe, p), out: Clause[] = [];
  let worth = 0;
  for (const g of [kind, ...SUE_KINDS.filter((x) => x !== kind && x !== 'land'), ...(kind === 'land' ? [] : ['land' as const])]) for (const id of SUE_GROUPS[g]) {
    const c = opt.find((x) => base(x) === id); // höchstens eine Stadt
    if (!c || worth >= price) continue;
    out.push(c);
    worth += clauseCost(s, foe, p, c);
  }
  return worth >= price ? out : null;
}
/** Der Feind, der das meiste eigene Land hält, sonst der stärkste. */
export function worstFoe(s: GameState): number {
  const p = s.player, held = heldCells(s), n = s.countries.length;
  return enemiesOf(s, p).sort((a, b) => held[p * n + b] - held[p * n + a] || s.stats[b].armyStrength - s.stats[a].armyStrength || a - b)[0] ?? -1;
}
export function sue(s: GameState, foe: number, kind: SueKind): boolean {
  if (!SUE_KINDS.includes(kind) || sueBlock(s, foe) !== '') return false;
  const list = sueList(s, foe, kind);
  if (!list) return false;
  addStab(s, s.player, SUE_STAB);
  signTreaty(s, foe, s.player, list);
  return true;
}
