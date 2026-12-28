// Partnerstädte (nur Spieler): Eine eigene Stadt schließt Freundschaft mit einer ähnlich großen Stadt eines anderen Landes. Beide wachsen etwas
// schneller, beide Länder bekommen Besuch, und die Beziehung wird mit den Jahren besser. Krieg, Zerwürfnis und Eroberung beenden sie. Ohne Zufallsstrom.

import { addRelation, relation } from './diplomacy';
import { isYoung } from './found';
import { atWar, enemiesOf, lacks } from './state';
import { NONE, type GameState, type Sister } from './types';

export const SISTER_MAX = 3, SISTER_COST = 4, SISTER_REL = 10, SISTER_END = -10; // Höchstzahl, Preis in Tagen Einkommen, nötige Beziehung, darunter ist Schluss
export const SISTER_WARM = 4, SISTER_YEAR = 3, SISTER_EVERY = 180, SISTER_TOP = 60, SISTER_LEAVE = -8; // Beziehung: bei Beginn, je halbem Jahr bis zu dieser Höhe, bei Austritt
export const SISTER_RESERVE = 20; // Tage Einkommen, die beim Rat in der Kasse bleiben

const at = (s: GameState, i: number): number => s.owner[s.cities![i].cell];
export const sisterCost = (s: GameState): number => SISTER_COST * Math.max(0.05, s.stats[s.player].income);
export type SisterBlock = '' | 'war' | 'full' | 'have' | 'relation' | 'gold';
export function sisterBlock(s: GameState, mine: number, theirs: number): SisterBlock {
  const p = s.player, a = s.cities?.[mine], b = s.cities?.[theirs], list = s.sisters ?? [];
  if (!a || !b || p < 0 || s.exile || at(s, mine) !== p || isYoung(a) || isYoung(b)) return 'war';
  const c = at(s, theirs);
  if (c === NONE || c === p || !s.countries[c].alive || s.core[b.cell] !== c || atWar(s, p, c)) return 'war';
  if (list.length >= SISTER_MAX) return 'full';
  if (list.some((x) => x.mine === mine || at(s, x.theirs) === c)) return 'have';
  return relation(s, p, c) < SISTER_REL ? 'relation' : lacks(s, p, sisterCost(s)) ? 'gold' : '';
}
/** Vorschläge: die größte freie eigene Stadt und je befreundetem Land die Stadt, die ihr an Größe am nächsten kommt. Reiche Länder zuerst. */
export function sisterPicks(s: GameState, n = 4): Sister[] {
  const p = s.player, list = s.sisters ?? [];
  if (!s.cities || p < 0 || list.length >= SISTER_MAX) return [];
  let mine = -1;
  const best = new Map<number, number>();
  s.cities.forEach((x, i) => { if (at(s, i) === p && !isYoung(x) && !list.some((q) => q.mine === i) && (mine < 0 || x.pop > s.cities![mine].pop)) mine = i; });
  if (mine < 0) return [];
  const gap = (i: number): number => Math.abs(Math.log(s.cities![i].pop / s.cities![mine].pop));
  s.cities.forEach((_, i) => {
    const c = at(s, i), was = best.get(c);
    if (c === p || c === NONE || (was !== undefined && gap(i) >= gap(was))) return;
    if (['', 'gold'].includes(sisterBlock(s, mine, i))) best.set(c, i);
  });
  return [...best].sort((a, b) => s.stats[b[0]].income - s.stats[a[0]].income || a[0] - b[0]).slice(0, n).map(([, theirs]) => ({ mine, theirs, since: s.day }));
}
export function sisterJoin(s: GameState, mine: number, theirs: number): boolean {
  if (sisterBlock(s, mine, theirs) !== '') return false;
  s.countries[s.player].treasury -= sisterCost(s);
  (s.sisters ??= []).push({ mine, theirs, since: s.day });
  addRelation(s, s.player, at(s, theirs), SISTER_WARM);
  s.events.push({ type: 'sister', how: 'on', mine, theirs });
  return true;
}
export function sisterLeave(s: GameState, mine: number): boolean {
  const x = s.sisters?.find((q) => q.mine === mine);
  if (!x) return false;
  addRelation(s, s.player, at(s, x.theirs), SISTER_LEAVE);
  s.sisters = s.sisters!.filter((q) => q !== x);
  s.events.push({ type: 'sister', how: 'off', mine, theirs: x.theirs });
  return true;
}
/** Einmal am Tag: hinfällige Partnerschaften enden, bestehende bringen die Länder einander näher. */
export function sisterStep(s: GameState): void {
  if (!s.sisters?.length) return;
  const p = s.player;
  s.sisters = s.sisters.filter((x) => {
    const c = at(s, x.theirs);
    if (p < 0 || s.exile || at(s, x.mine) !== p || c === NONE || c === p || s.core[s.cities![x.theirs].cell] !== c || atWar(s, p, c) || relation(s, p, c) < SISTER_END) {
      s.events.push({ type: 'sister', how: 'lost', mine: x.mine, theirs: x.theirs });
      return false;
    }
    if (s.day > x.since && (s.day - x.since) % SISTER_EVERY === 0 && relation(s, p, c) < SISTER_TOP) addRelation(s, p, c, SISTER_YEAR);
    return true;
  });
}
export const isSister = (s: GameState, i: number): boolean => !!s.sisters?.some((x) => x.mine === i || x.theirs === i);
/** Lohnt sich im Frieden immer, wenn Gold übrig ist. */
export function sisterCounsel(s: GameState): Sister | null {
  const p = s.player;
  if (p < 0 || enemiesOf(s, p).length || (s.sisters?.length ?? 0) >= SISTER_MAX || s.countries[p].treasury < sisterCost(s) + SISTER_RESERVE * Math.max(0.05, s.stats[p].income)) return null;
  return sisterPicks(s, 1)[0] ?? null;
}
