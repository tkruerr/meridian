// Der vergessene Krieg (nur Spieler): Fällt lange kein Schuss, schlafen an der Grenze alle, sogar die Eule. Der Spieler schreibt eine Karte und
// schließt Frieden, pokert um Gold, überrascht den Gegner im Schlafanzug oder lässt alle weiterschlafen. Meist trifft es ferne Verbündete
// des Gegners, die mitgezogen sind und nie ankamen. Ohne Zufallsstrom.

import { makePeace } from './actions';
import { power } from './ai-diplomacy';
import { bump } from './counters';
import { addRelation, linked } from './diplomacy';
import { cellDistance } from './grid';
import type { Fx } from './mods';
import { asking } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf, updateStats } from './state';
import type { GameState, NapAct, War } from './types';

export const NAP_ACTS: readonly NapAct[] = ['card', 'gold', 'raid', 'no'];
export const NAP_IDLE = 45, NAP_AGE = 60, NAP_DEEP = 120, NAP_OPEN = 25, NAP_GAP = 8, NAP_REST = 60, NAP_SAME = 150, NAP_PAY = 15, NAP_PAY_MIN = 1, NAP_WEARY = 0.1, NAP_OFF = 20;
export const NAP_CARD = { rel: 20, stab: 3 }, NAP_GOLD = { rel: -5, fail: -10, stab: 2 }, NAP_RAID = { rel: -10, days: 45, morale: 0.7 };
export const NAP_FX: Fx = { dmg: 0.15, speed: 0.3 };

function odd(s: GameState, key: number): number {
  let h = Math.imul(key ^ 0x2a7f1, 0x9e3779b1) ^ Math.imul(s.player * 977 + s.day, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
const fit = (s: GameState): boolean => !!s.cities && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile;
export const napOpen = (s: GameState): boolean => fit(s) && s.nap?.until !== undefined;
/** Hält der Gegner noch zu einem Freund, der ebenfalls gegen uns kämpft? Dann schließt er allein keinen Frieden. */
export const napPal = (s: GameState, foe: number): number => enemiesOf(s, s.player).find((e) => e !== foe && linked(s, foe, e) && !dozing(s, s.wars.find((w) => pair(w, s.player, e))!)) ?? -1;
export const napPay = (s: GameState, foe: number): number => Math.max(0, Math.min(s.countries[foe].treasury, s.stats[foe].income * NAP_PAY));
/** Wie sicher rückt der Gegner das Gold heraus? */
export const napChance = (s: GameState, foe: number): number => { const a = power(s, s.player), b = power(s, foe); return Math.max(0.15, Math.min(0.85, a / Math.max(1, a + b))); };
export function napBlock(s: GameState, act: NapAct): '' | 'none' | 'pal' | 'poor' | 'far' | 'men' {
  if (!napOpen(s)) return 'none';
  const foe = s.nap!.foe!;
  if (act === 'raid') return !s.stats[s.player].neighbors.includes(foe) ? 'far' : s.armies.some((a) => a.owner === s.player && a.kind !== 'fleet') ? '' : 'men';
  if (act === 'no') return '';
  if (napPal(s, foe) >= 0) return 'pal';
  return act === 'gold' && napPay(s, foe) < NAP_PAY_MIN ? 'poor' : '';
}
export function napAct(s: GameState, act: NapAct): boolean {
  if (!NAP_ACTS.includes(act) || napBlock(s, act) !== '') return false;
  const p = s.player, x = s.nap!, foe = x.foe!; let how: NapAct | 'fail' = act, n = 0;
  if (act === 'gold') { if (odd(s, foe) < napChance(s, foe)) n = napPay(s, foe); else how = 'fail'; }
  close(s);
  if (how === 'fail') addRelation(s, p, foe, NAP_GOLD.fail);
  else if (act === 'raid') {
    addRelation(s, p, foe, NAP_RAID.rel); x.raid = s.day + NAP_RAID.days; x.on = foe;
    for (const a of s.armies) if (a.owner === foe) a.morale *= NAP_RAID.morale;
  } else if (act !== 'no') {
    const w = act === 'card' ? NAP_CARD : NAP_GOLD;
    s.countries[foe].treasury -= n; s.countries[p].treasury += n;
    makePeace(s, p, foe); addRelation(s, p, foe, w.rel); addStab(s, p, w.stab); bump(s, 'nap');
    for (const c of [p, foe]) s.countries[c].weary = Math.max(0, (s.countries[c].weary ?? 0) - NAP_WEARY);
    updateStats(s);
  }
  s.events.push({ type: 'nap', how, foe, n });
  return true;
}
/** Solange der Überraschungsangriff wirkt. */
export const napFx = (s: GameState): Fx | undefined => (s.nap?.raid !== undefined && s.day < s.nap.raid && atWar(s, s.player, s.nap.on!) ? NAP_FX : undefined);
function close(s: GameState): void {
  const x = s.nap!;
  x.had = x.foe; x.day = s.day; x.next = s.day + NAP_REST;
  delete x.until; delete x.foe;
}
const pair = (w: War, a: number, b: number): boolean => (w.a === a && w.b === b) || (w.a === b && w.b === a);
/** Ist das Heer des Spielers noch auf dem Meer zu diesem Gegner unterwegs, oder sammelt es sich vor seiner Küste? Dann schläft der Krieg nicht:
 *  Früher schloss der Minister nach monatelanger Fahrt kurz vor der Landung Frieden. */
function sailing(s: GameState, foe: number): boolean {
  const goals = [s.countries[foe].capital, ...s.stats[foe].samples];
  return s.armies.some((a) => {
    if (a.owner !== s.player || a.kind === 'fleet' || a.retreating || s.terrain[a.cell] !== 0) return false;
    const end = a.path.at(-1) ?? (a.next >= 0 ? a.next : a.cell);
    return s.terrain[end] === 1 ? s.owner[end] === foe : goals.some((c) => c >= 0 && cellDistance(end, c, s.W) <= NAP_OFF);
  });
}
/** Schläft der Krieg? Lange kein Kampf, niemand steht im Land des anderen und niemand ist dorthin unterwegs. Nach NAP_DEEP Tagen zählt auch das nicht mehr. */
function dozing(s: GameState, w: War): boolean {
  const still = s.day - (w.hot ?? w.start);
  if (s.day - w.start < NAP_AGE || still < NAP_IDLE) return false;
  if (sailing(s, w.a === s.player ? w.b : w.a)) return false;
  if (still >= NAP_DEEP) return true;
  return !s.armies.some((a) => (a.owner === w.a || a.owner === w.b) && [a.cell, a.path.at(-1) ?? a.next].some((i) => i >= 0 && s.terrain[i] === 1 && s.owner[i] === (a.owner === w.a ? w.b : w.a)));
}
export function napStep(s: GameState): void {
  if (!fit(s)) return;
  const p = s.player, x = s.nap;
  if (x?.raid !== undefined && (s.day >= x.raid || !atWar(s, p, x.on!))) { delete x.raid; delete x.on; }
  if (x?.until !== undefined) { if (s.day >= x.until || !atWar(s, p, x.foe!)) close(s); return; }
  if (s.day % 4 !== 1 || s.day < (x?.next ?? 0) || !enemiesOf(s, p).length || s.day - (s.asked ?? 0) < NAP_GAP) return;
  const lord = s.countries[p].overlord;
  for (const w of s.wars) {
    const foe = w.a === p ? w.b : w.b === p ? w.a : -1;
    if (foe < 0 || !s.countries[foe].alive || (lord >= 0 && atWar(s, lord, foe)) || (x?.had === foe && s.day < (x.day ?? 0) + NAP_SAME) || !dozing(s, w)) continue;
    s.nap = { ...x, next: s.day, foe, until: s.day + NAP_OPEN }; asking(s);
    s.events.push({ type: 'nap', how: 'start', foe, n: s.day - (w.hot ?? w.start) });
    return;
  }
}
