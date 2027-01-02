// Der Besiegte klopft an (nur Spieler): Hält er Heimatland eines anderen, kommt nach einigen Monaten ein Gesandter und bittet darum. Verkaufen,
// gegen ein Bündnis tauschen, verschenken oder ablehnen. Gegenstück zum eigenen Schwur (regain.ts), ohne Zufallsstrom.

import { recruit } from './actions';
import { bump } from './counters';
import { addRelation, addThreat, allied, canAlly, formAlliance, relation } from './diplomacy';
import { cellDistance } from './grid';
import { cedeLand } from './hearts';
import { weighty } from './pace';
import { addStab } from './realm';
import { atWar, enemiesOf, updateStats } from './state';
import type { GameState, GivebackAct } from './types';

export const GIVEBACK_ACTS: readonly GivebackAct[] = ['sell', 'ally', 'gift', 'no'];
export const GB_WAIT = 120, GB_OPEN = 30, GB_AGAIN = 900, GB_REST = 150, GB_CELLS = 5, GB_MOST = 12;
export const GB_PRICE = 6, GB_PURSE = 0.7; // Tage Einkommen des Bittstellers je Feld, höchstens dieser Teil seiner Kasse
export const GB_SELL_REL = 25, GB_ALLY_REL = 50, GB_GIFT_REL = 70, GB_GIFT_ALL = 5, GB_NO_REL = -15;
export const GB_SELL_THREAT = -6, GB_ALLY_THREAT = -8, GB_GIFT_THREAT = -20, GB_GIFT_STAB = 3, GB_NO_STAB = 2;

const fit = (s: GameState): boolean => !!s.cities && s.player >= 0 && !!s.countries[s.player]?.alive && !s.exile && s.countries[s.player].overlord < 0;
/** Merkzettel je Spielstand: Karte und Minister fragen oft, die Weltkarte wird aber nur einmal je Tag und Grenzänderung durchsucht. */
const memo = new WeakMap<GameState, { key: string; land: number[] }>();
/** Alle Heimatfelder von foe in Spielerhand außer der eigenen Hauptstadt, nächste an der Hauptstadt des Bittstellers zuerst. */
function homeland(s: GameState, foe: number): number[] {
  const p = s.player, own = s.countries[p].capital, to = s.countries[foe].capital, key = [s.day, s.ownerVersion, p, foe, own, to].join(), old = memo.get(s);
  if (old?.key === key) return old.land;
  const land: number[] = [];
  for (const i of s.landCells) if (s.core[i] === foe && s.owner[i] === p && i !== own) land.push(i);
  land.sort((a, b) => cellDistance(a, to, s.W) - cellDistance(b, to, s.W) || a - b);
  memo.set(s, { key, land });
  return land;
}
const may = (s: GameState, c: number): boolean => !!s.countries[c]?.alive && s.countries[c].overlord < 0 && !atWar(s, s.player, c) && homeland(s, c).length >= GB_CELLS;
export const givebackOpen = (s: GameState): boolean => fit(s) && s.giveback?.until !== undefined && s.giveback.until >= s.day && may(s, s.giveback.foe!);
/** Um diese Felder geht es: die, die der Hauptstadt des Bittstellers am nächsten liegen, nie die eigene Hauptstadt. */
export const givebackLand = (s: GameState): number[] => homeland(s, s.giveback!.foe!).slice(0, GB_MOST);
export const givebackGold = (s: GameState): number => {
  const foe = s.giveback!.foe!;
  return Math.max(0, Math.min(GB_PURSE * s.countries[foe].treasury, givebackLand(s).length * GB_PRICE * Math.max(0.05, s.stats[foe].income)));
};
/** poor: Die Kasse des Bittstellers ist leer, ally: ein Bündnis ist gerade nicht möglich oder besteht schon. */
export const givebackBlock = (s: GameState, act: GivebackAct): '' | 'none' | 'poor' | 'ally' =>
  !givebackOpen(s) || !GIVEBACK_ACTS.includes(act) ? 'none' : act === 'sell' && givebackGold(s) < 1 ? 'poor' : act === 'ally' && !canAlly(s, s.player, s.giveback!.foe!) ? 'ally' : '';
export function givebackAct(s: GameState, act: GivebackAct): boolean {
  if (givebackBlock(s, act)) return false;
  const p = s.player, x = s.giveback!, foe = x.foe!, land = givebackLand(s), gold = act === 'sell' ? givebackGold(s) : 0;
  if (act === 'no') { addRelation(s, p, foe, GB_NO_REL); addStab(s, p, GB_NO_STAB); recruit(s, foe); }
  else {
    s.countries[foe].treasury -= gold; s.countries[p].treasury += gold;
    cedeLand(s, foe, land); s.warVersion++;
    addRelation(s, p, foe, act === 'sell' ? GB_SELL_REL : act === 'ally' ? GB_ALLY_REL : GB_GIFT_REL);
    addThreat(s, p, act === 'sell' ? GB_SELL_THREAT : act === 'ally' ? GB_ALLY_THREAT : GB_GIFT_THREAT);
    if (act === 'ally') formAlliance(s, p, foe);
    if (act === 'gift') {
      addStab(s, p, GB_GIFT_STAB); bump(s, 'gaveback');
      for (const n of s.stats[p].neighbors) if (n !== foe && s.countries[n].alive) addRelation(s, p, n, GB_GIFT_ALL);
    }
  }
  delete x.until; delete x.foe; x.next = s.day + GB_REST;
  s.events.push({ type: 'giveback', how: act, foe, n: act === 'no' ? 0 : land.length, gold });
  updateStats(s);
  return true;
}
export function givebackStep(s: GameState): void {
  if (!s.cities || s.player < 0 || s.day % 3 !== 0) return;
  const x = s.giveback, p = s.player;
  if (x?.until !== undefined && !givebackOpen(s)) { delete x.until; delete x.foe; x.next = s.day + GB_REST; }
  if (!fit(s) || s.giveback?.until !== undefined || (x?.next ?? 0) > s.day || s.day % 15) return;
  // Ein Durchgang über die Karte zählt für alle Länder zugleich, sonst ruckelt das Spiel
  const held = new Map<number, number>();
  const { owner, core, landCells } = s, home = s.countries[p].capital;
  for (let k = 0; k < landCells.length; k++) {
    const i = landCells[k];
    if (owner[i] === p && core[i] !== p && core[i] >= 0 && i !== home) held.set(core[i], (held.get(core[i]) ?? 0) + 1);
  }
  let best = -1, most = 0;
  for (const c of s.countries) {
    const n = held.get(c.id) ?? 0;
    if (n < GB_CELLS || !c.alive || c.overlord >= 0 || allied(s, p, c.id) || atWar(s, p, c.id)) continue;
    const at = ((s.giveback ??= { at: {} }).at[c.id] ??= s.day + GB_WAIT);
    if (s.day >= at && (n > most || (n === most && relation(s, p, c.id) > relation(s, p, best)))) { best = c.id; most = n; }
  }
  if (best < 0 || enemiesOf(s, p).length || !weighty(s)) return;
  const g = s.giveback!;
  g.foe = best; g.until = s.day + GB_OPEN; g.at[best] = s.day + GB_AGAIN;
  s.events.push({ type: 'giveback', how: 'start', foe: best, n: most, gold: 0 });
}
