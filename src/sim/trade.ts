// Handel: Abkommen (beide verdienen) und Rohstoffverträge (eine Einheit je Vertrag gegen Gold am Tag).

import { bump } from './counters';
import { addRelation, relation } from './diplomacy';
import { mods } from './mods';
import { atWar, updateStats } from './state';
import type { GameState, Res, Trade } from './types';

export const PACT_REL = 5; // so gut müssen die Beziehungen für ein Abkommen sein
export const GOODS_REL = -25; // für Rohstoffe
export const MAX_IMPORTS = 12;

export const pactSlots = (s: GameState, c: number): number => Math.max(1, 2 + Math.round(mods(s, c).slots));
export const pactsOf = (s: GameState, c: number): Trade[] => (s.trades ?? []).filter((t) => t.r < 0 && (t.a === c || t.b === c));
/** Freie Einheiten eines Rohstoffs nach Eigenbedarf und Ausfuhr. */
export function surplus(s: GameState, c: number, r: number): number {
  const st = s.stats[c];
  return Math.floor((st.sup?.[r] ?? 0) - (st.dem?.[r] ?? 0));
}
const sanctioned = (s: GameState, c: number) => (s.resolutions ?? []).some((r) => r.kind === 'sanction' && r.target === c);

/** In Handelskrieg und Handelssperre ist zwischen beiden Märkten Schluss. */
const cutOff = (s: GameState, a: number, b: number) => [s.squeeze?.foe, s.pinch?.by].some((x) => x !== undefined && ((a === s.player && b === x) || (b === s.player && a === x)));

export type TradeBlock = '' | 'war' | 'sanction' | 'have' | 'slots' | 'slotsOther' | 'relation' | 'supply' | 'demand' | 'imports';
export function pactBlock(s: GameState, a: number, b: number): TradeBlock {
  if (a === b || !s.countries[a]?.alive || !s.countries[b]?.alive || atWar(s, a, b)) return 'war';
  if (sanctioned(s, a) || sanctioned(s, b) || cutOff(s, a, b)) return 'sanction';
  if (pactsOf(s, a).some((t) => t.a === b || t.b === b)) return 'have';
  if (pactsOf(s, a).length >= pactSlots(s, a)) return 'slots';
  if (pactsOf(s, b).length >= pactSlots(s, b)) return 'slotsOther';
  return relation(s, a, b) < PACT_REL ? 'relation' : '';
}
/** Verkauft `a` eine Einheit von r an `b`? `need`: der Käufer muss sie wirklich brauchen (KI als Käufer). */
export function goodsBlock(s: GameState, a: number, b: number, r: number, need: boolean): TradeBlock {
  if (a === b || !s.countries[a]?.alive || !s.countries[b]?.alive || atWar(s, a, b)) return 'war';
  if (sanctioned(s, a) || sanctioned(s, b) || cutOff(s, a, b)) return 'sanction';
  if (relation(s, a, b) < GOODS_REL) return 'relation';
  if (surplus(s, a, r) < 1) return 'supply';
  if (need && surplus(s, b, r) >= 0 && !(r === 3 && (s.stats[b].sup?.[3] ?? 0) < 2)) return 'demand';
  return (s.trades ?? []).filter((t) => t.b === b && t.r >= 0).length >= MAX_IMPORTS ? 'imports' : '';
}

function sign(s: GameState, a: number, b: number, r: Res | -1): void {
  (s.trades ??= []).push({ a, b, r, since: s.day });
  if (r < 0) addRelation(s, a, b, 8);
  if (a === s.player || b === s.player) { bump(s, 'trades'); s.events.push({ type: 'trade', a, b, r, on: true }); }
  // Angebot und Bedarf sofort nachführen, damit derselbe Überschuss nicht zweimal verkauft wird
  if (r >= 0) { const A = s.stats[a], B = s.stats[b]; if (A.sup && B.sup) { A.sup[r]--; B.sup[r]++; } }
}

export function makePact(s: GameState, a: number, b: number): boolean {
  if (pactBlock(s, a, b) !== '') { s.events.push({ type: 'tradeRejected', from: a, to: b }); return false; }
  sign(s, a, b, -1);
  if (a === s.player) updateStats(s);
  return true;
}
/** `who` kauft (sell = false) oder verkauft eine Einheit von r. */
export function makeDeal(s: GameState, who: number, other: number, r: Res, sell: boolean): boolean {
  if (![0, 1, 2, 3].includes(r)) return false;
  const a = sell ? who : other, b = sell ? other : who;
  if (goodsBlock(s, a, b, r, b !== s.player) !== '') { if (who === s.player) s.events.push({ type: 'tradeRejected', from: who, to: other }); return false; }
  sign(s, a, b, r);
  if (who === s.player) updateStats(s);
  return true;
}
/** Kündigt einen Vertrag mit `other`; Abkommen zu brechen kostet Beziehungen. */
export function cancelTrade(s: GameState, who: number, other: number, r: number): boolean {
  const i = (s.trades ?? []).findIndex((t) => t.r === r && ((t.a === who && t.b === other) || (t.b === who && t.a === other)));
  if (i < 0) return false;
  const [t] = s.trades!.splice(i, 1);
  if (r < 0) addRelation(s, who, other, -12);
  s.events.push({ type: 'trade', a: t.a, b: t.b, r, on: false });
  updateStats(s);
  return true;
}

/** Alle 10 Tage: hinfällige Verträge enden (Krieg, Untergang, Zerwürfnis, Sanktionen, kein Überschuss mehr). */
export function tradeStep(s: GameState): void {
  if (!s.trades?.length) return;
  const debt = new Map<string, number>();
  s.trades = s.trades.filter((t) => {
    let keep = s.countries[t.a].alive && s.countries[t.b].alive && !atWar(s, t.a, t.b) && relation(s, t.a, t.b) > -45 && !sanctioned(s, t.a) && !sanctioned(s, t.b);
    if (keep && t.r >= 0) {
      const key = `${t.a}:${t.r}`;
      const left = (debt.get(key) ?? surplus(s, t.a, t.r));
      if (left < 0) { keep = false; debt.set(key, left + 1); } else debt.set(key, left);
      // KI-Käufer kündigen, was sie nicht mehr brauchen
      if (keep && t.b !== s.player && t.r !== 3 && surplus(s, t.b, t.r) > 1) { keep = false; s.stats[t.b].sup![t.r]--; }
    }
    if (!keep && (t.a === s.player || t.b === s.player)) s.events.push({ type: 'trade', a: t.a, b: t.b, r: t.r, on: false });
    return keep;
  });
}
