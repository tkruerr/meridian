// Lotte Häusle, Maklerin für Länder (nur Spieler): Ab und zu hat sie bis zu drei Grundstücke direkt hinter der Grenze im Angebot. Der Preis ist
// Verhandlungssache: Jeder Verkäufer hat eine geheime Schmerzgrenze, und bei jedem Angebot verrät sein Gesicht, wie nah man dran ist. Wer
// zu frech bietet, verärgert ihn. Gekauftes Land gehört sofort dazu, ohne Bedrohung und Unruhe. Ohne Zufallsstrom.

import { landPrice, LAND_TRUCE } from './chance';
import { addRelation, relation } from './diplomacy';
import { cedeLand } from './hearts';
import { debut, asking, grim, quiet } from './pace';
import { atWar, enemiesOf } from './state';
import { borderLand } from './treaty';
import type { BrokerAct, GameState } from './types';

export const BRK_FIRST = 170, BRK_EVERY = 300, BRK_SPREAD = 80, BRK_OPEN = 25, BRK_PATIENCE = 30, BRK_LIST = 3, BRK_CELLS = 3, BRK_REL = 6;
/** Aufschlag auf den Wert, dazu je Feld Gold und Tage des eigenen Einkommens; Spanne der Schmerzgrenze, freches und faires Gebot, Nachlass je Runde und beim Weggehen */
export const BRK_ASK = 1.6, BRK_FIELD = 1, BRK_SHARE = 1.2, BRK_MIN = 0.45, BRK_MAX = 0.85, BRK_LOW = 0.55, BRK_MID = 0.75, BRK_DROP = 0.05, BRK_WALK = 0.12, BRK_MOOD = 4;

const here = (s: GameState): boolean => !!s.cities && s.player >= 0 && s.countries[s.player].alive && !s.exile;
function odd(s: GameState, key: number): number {
  let h = Math.imul((s.relSeed ?? 0) + key * 173 + 41, 0x9e3779b1) ^ Math.imul(s.player * 29 + key, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca77); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export const brokerOpen = (s: GameState): boolean => !!s.broker?.card && here(s);
/** Kann n gerade Land verkaufen? */
const sells = (s: GameState, n: number): boolean => s.countries[n]?.alive && !atWar(s, s.player, n) && s.countries[n].overlord !== s.player && relation(s, s.player, n) >= -10 && s.stats[n].cells >= 30 && borderLand(s, s.player, n).length >= BRK_CELLS;
export const brokerLand = (s: GameState, n: number): number[] => borderLand(s, s.player, n);
export const brokerWorth = (s: GameState, n: number): number => landPrice(s, n) * BRK_ASK + brokerLand(s, n).length * (BRK_FIELD + s.stats[s.player].income * BRK_SHARE);
/** Aktueller Preis und was die drei Gebote kosten */
export const brokerBids = (s: GameState): { low: number; mid: number; pay: number } => { const a = s.broker!.ask!; return { low: a * BRK_LOW, mid: a * BRK_MID, pay: a }; };
const floor = (s: GameState): number => s.broker!.first! * (BRK_MIN + (BRK_MAX - BRK_MIN) * odd(s, s.broker!.n * 11 + s.broker!.pick! + 3));

function rest(s: GameState): void { const b = s.broker!; s.broker = { n: b.n + 1, next: s.day + BRK_EVERY + Math.floor(odd(s, b.n * 11 + 1) * BRK_SPREAD), bought: b.bought }; }
export function meetBroker(s: GameState, act: BrokerAct, at = -1): boolean {
  if (!brokerOpen(s)) return false;
  const b = s.broker!, p = s.player, k = s.countries[p];
  if (b.card === 'done') { if (act !== 'ok') return false; rest(s); return true; }
  if (act === 'no') { rest(s); return true; }
  if (b.card === 'list') {
    if (act !== 'pick' || !b.list!.includes(at) || !sells(s, at)) return false;
    Object.assign(b, { card: 'deal', pick: at, ask: brokerWorth(s, at), first: brokerWorth(s, at), mood: BRK_MOOD, until: s.day + BRK_OPEN });
    return true;
  }
  const on = b.pick!, low = floor(s);
  if (act === 'low' || act === 'mid' || act === 'pay') {
    const bid = brokerBids(s)[act];
    if (k.treasury < bid) return false;
    if (act !== 'pay' && bid < low) {
      b.mood! -= act === 'low' ? 2 : 1; b.face = bid / low > 0.88 ? 'near' : bid / low > 0.7 ? 'mid' : 'far';
      b.ask! *= 1 - BRK_DROP;
      if (b.mood! <= 0) end(s, false);
      return true;
    }
    const land = brokerLand(s, on);
    if (land.length < BRK_CELLS) { rest(s); return true; }
    k.treasury -= bid; s.countries[on].treasury += bid; b.ask = bid;
    b.cells = land.length;
    cedeLand(s, p, land);
    addRelation(s, p, on, BRK_REL);
    s.truces.push({ a: p, b: on, until: s.day + LAND_TRUCE });
    end(s, true);
    return true;
  }
  if (act === 'tea' && !b.tea && !b.walk) { b.tea = true; b.mood = Math.min(BRK_MOOD, b.mood! + 1); b.face = low / b.first! < 0.6 ? 'soft' : low / b.first! < 0.73 ? 'calm' : 'hard'; return true; }
  if (act === 'walk' && !b.walk && !b.tea) { // so tun, als ginge man: Wer verkaufen will, läuft hinterher
    b.walk = true;
    if (low / b.first! > 0.73) { b.mood! -= 1; b.face = 'cold'; if (b.mood! <= 0) end(s, false); } else { b.ask! *= 1 - BRK_WALK; b.face = 'back'; }
    return true;
  }
  return false;
}
function end(s: GameState, won: boolean): void {
  const b = s.broker!;
  b.card = 'done'; b.until = s.day + BRK_OPEN; b.won = won; if (won) b.bought = (b.bought ?? 0) + 1;
  s.events.push({ type: 'broker', how: won ? 'sold' : 'lost', c: b.pick!, n: b.cells ?? 0 });
}
/** Tee (sicherer Hinweis) oder Gehen (gewagter Nachlass): nur eins von beiden je Verkäufer. Rat für den Minister: das beste Stück, dann Tee und faire Gebote, bis es passt */
export function brokerAdvice(s: GameState): [BrokerAct, number] {
  const b = s.broker!, gold = s.countries[s.player].treasury;
  if (b.card === 'done') return ['ok', 0];
  if (b.card === 'list') { const l = b.list!.filter((n) => sells(s, n) && brokerWorth(s, n) * BRK_MID < gold).sort((x, y) => brokerWorth(s, x) / brokerLand(s, x).length - brokerWorth(s, y) / brokerLand(s, y).length || x - y); return l.length ? ['pick', l[0]] : ['no', 0]; }
  if (!b.tea && !b.walk) return ['tea', 0];
  const { low, mid, pay } = brokerBids(s);
  if (b.face === 'soft' && gold >= low) return ['low', 0];
  if (b.mood! > 1 && gold >= mid) return ['mid', 0];
  return gold >= pay * 1.5 ? ['pay', 0] : ['no', 0];
}
export function brokerStep(s: GameState): void {
  if (!here(s)) { delete s.broker; return; }
  if (!s.broker) { if (s.day < 5) return; s.broker = { n: 0, next: debut(s, 'broker', Math.max(s.day + 25, BRK_FIRST + Math.floor(odd(s, 2) * BRK_SPREAD))) }; }
  const b = s.broker;
  if (b.card) {
    if (s.day >= b.until! || (b.card === 'deal' && !sells(s, b.pick!)) || (b.card === 'list' && !b.list!.some((n) => sells(s, n)))) rest(s);
    return;
  }
  if (s.day < b.next || enemiesOf(s, s.player).length || grim(s) || (s.day < b.next + BRK_PATIENCE && !quiet(s))) return;
  const gold = s.countries[s.player].treasury, list = s.stats[s.player].neighbors.filter((n) => sells(s, n) && brokerWorth(s, n) * BRK_MID <= gold)
    .sort((x, y) => brokerLand(s, y).length - brokerLand(s, x).length || brokerWorth(s, x) - brokerWorth(s, y) || x - y).slice(0, BRK_LIST);
  if (!list.length) { b.next = s.day + 60; return; }
  Object.assign(b, { card: 'list', list, until: s.day + BRK_OPEN });
  asking(s);
  s.events.push({ type: 'broker', how: 'open', c: list[0], n: list.length });
}
