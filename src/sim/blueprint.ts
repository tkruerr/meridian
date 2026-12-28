// Baupläne: Wissen als Ware. Wer eine Technologie kann, verkauft ihre Pläne; der Käufer hat damit 40 % der Forschung schon hinter sich.
// Bots mit übervoller Kasse kaufen auch untereinander. Ohne Zufallsstrom.

import { addRelation, relation } from './diplomacy';
import { PRINT_SHARE } from './insight';
import { atWar, lacks } from './state';
import { canResearch, hasTech, researchRate, techCost } from './tech';
import { TECHS } from './techtree';
import { scholarMate } from './scholar';
import type { GameState } from './types';

export const PRINT_REL = 15; // so gut muss die Beziehung sein, damit ein Land seine Pläne hergibt
export const PRINT_PAY = 0.35, PRINT_MATE = 0.5; // Tage Einkommen je gespartem Forschungstag; im Forschungsbund die Hälfte
export const PRINT_CAP = 15, PRINT_WAIT = 90; // Verkauf durch den Spieler: höchstens so viele Tage eigenes Einkommen, dann so lange Pause
export const PRINT_WARM = 4; // Beziehung für den Verkäufer
const BOT_RICH = 3, BOT_YEAR = 360, BOT_WINDOW = 10; // Bots kaufen, wenn die Kasse das Dreifache hergibt, höchstens einmal im Jahr

const income = (s: GameState, c: number): number => Math.max(0.05, s.stats[c].income);
/** Forschungstage, die der Plan dem Käufer spart. */
export function printDays(s: GameState, to: number, id: string): number {
  const now = s.countries[to].research, total = now?.id === id ? now.total : techCost(s, id);
  return Math.min(now?.id === id ? now.left : Infinity, total * PRINT_SHARE) / Math.max(0.01, researchRate(s, to, id));
}
export function printPrice(s: GameState, from: number, to: number, id: string): number {
  const mate = s.player >= 0 && scholarMate(s) >= 0 && [from, to].every((c) => c === s.player || c === scholarMate(s));
  const full = PRINT_PAY * printDays(s, to, id) * income(s, to) * (mate ? PRINT_MATE : 1);
  return from === s.player ? Math.min(full, PRINT_CAP * income(s, from)) : full;
}
export type PrintBlock = '' | 'war' | 'tech' | 'relation' | 'wait' | 'gold';
/** Darf `to` den Plan von `from` kaufen? */
export function printBlock(s: GameState, from: number, to: number, id: string): PrintBlock {
  const a = s.countries[from], b = s.countries[to];
  if (!s.cities || from === to || !a?.alive || !b?.alive || s.exile || atWar(s, from, to)) return 'war';
  if (!hasTech(s, from, id) || !canResearch(s, to, id) || b.prints?.includes(id)) return 'tech';
  if (relation(s, from, to) < PRINT_REL) return 'relation';
  if (from === s.player && s.day < (s.printNext ?? 0)) return 'wait';
  return lacks(s, to, printPrice(s, from, to, id)) ? 'gold' : '';
}
export function sellPrint(s: GameState, from: number, to: number, id: string): boolean {
  if (printBlock(s, from, to, id) !== '') return false;
  const b = s.countries[to], gold = printPrice(s, from, to, id);
  b.treasury -= gold; s.countries[from].treasury += gold;
  (b.prints ??= []).push(id);
  if (b.research?.id === id) b.research.left = Math.max(0, b.research.left - b.research.total * PRINT_SHARE);
  addRelation(s, from, to, PRINT_WARM);
  if (from === s.player) s.printNext = s.day + PRINT_WAIT;
  if (from === s.player || to === s.player) s.events.push({ type: 'print', from, to, tech: id, gold });
  return true;
}
export interface PrintDeal { from: number; to: number; id: string; gold: number; days: number }
const deal = (s: GameState, from: number, to: number, id: string): PrintDeal => ({ from, to, id, gold: printPrice(s, from, to, id), days: printDays(s, to, id) });
/** Der Verkäufer für `id`: der Partner im Forschungsbund, sonst der beste Freund. -1: niemand. */
function sellerOf(s: GameState, to: number, id: string): number {
  let best = -1, bv = -Infinity;
  for (const k of s.countries) {
    if (!k.alive || k.id === to || k.id === s.player || !k.techs?.includes(id) || relation(s, k.id, to) < PRINT_REL || atWar(s, k.id, to)) continue;
    const v = relation(s, k.id, to) + (to === s.player && scholarMate(s) === k.id ? 1000 : 0);
    if (v > bv) { bv = v; best = k.id; }
  }
  return best;
}
/** Was der Spieler kaufen kann: zuerst, woran er arbeitet, dann Vorgemerktes, dann das mit den meisten gesparten Tagen. */
export function printOffers(s: GameState, n = 3): PrintDeal[] {
  const p = s.player, k = s.countries[p];
  if (!k?.alive || !s.cities) return [];
  const rank = (id: string): number => (k.research?.id === id ? 2 : k.resQueue?.includes(id) ? 1 : 0);
  return TECHS.filter((x) => canResearch(s, p, x.id) && !k.prints?.includes(x.id))
    .flatMap((x) => { const from = sellerOf(s, p, x.id); return from < 0 ? [] : [deal(s, from, p, x.id)]; })
    .sort((a, b) => rank(b.id) - rank(a.id) || b.days - a.days).slice(0, n);
}
/** Wer dem Spieler einen Plan abkaufen würde und das Gold dafür hat: je Land der beste Preis, höchster zuerst. */
export function printBuyers(s: GameState, n = 3): PrintDeal[] {
  const p = s.player, own = s.countries[p]?.alive && s.cities ? s.countries[p].techs ?? [] : [];
  if (!own.length) return [];
  return s.countries.flatMap((k) => {
    if (k.id === p || !k.alive || atWar(s, p, k.id) || relation(s, p, k.id) < PRINT_REL) return [];
    const all = own.filter((id) => canResearch(s, k.id, id) && !k.prints?.includes(id)).map((id) => deal(s, p, k.id, id)).filter((x) => k.treasury >= x.gold);
    return all.sort((a, b) => b.gold - a.gold || a.days - b.days).slice(0, 1);
  }).sort((a, b) => b.gold - a.gold || relation(s, p, b.to) - relation(s, p, a.to) || a.to - b.to).slice(0, n);
}
/** Bot mit übervoller Kasse kauft den Plan für das, woran er gerade forscht. */
export function botPrint(s: GameState, id: number): void {
  const k = s.countries[id], cur = k.research?.id;
  if (!cur || (s.day + id * 11) % BOT_YEAR >= BOT_WINDOW || k.prints?.includes(cur) || !canResearch(s, id, cur)) return;
  const from = sellerOf(s, id, cur);
  if (from >= 0 && k.treasury > BOT_RICH * printPrice(s, from, id, cur)) sellPrint(s, from, id, cur);
}
