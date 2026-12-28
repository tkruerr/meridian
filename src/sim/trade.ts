// Handel: Abkommen (beide verdienen) und Rohstoffverträge (eine Einheit je Vertrag gegen Gold am Tag).

import { bump } from './counters';
import { addRelation, linked, relation } from './diplomacy';
import { pactEarn } from './duty';
import { DEAL_LEAVE, dealPrice, resPrice } from './market';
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
export const SWAP_REL = 25, SWAP_FRIEND = 50, SWAP_HATE = -12;
/**
 * Ein Land ohne freien Platz kündigt für den Spieler sein schwächstes Abkommen: wenn es ihn gern hat und an ihm mehr verdient,
 * oder aus echter Freundschaft. Sonst wäre nach dem ersten Jahr niemand mehr zu haben, weil die Bots alle Plätze untereinander füllen.
 * Liefert, wer weichen muss, sonst -1.
 */
export function pactSwap(s: GameState, b: number): number {
  const p = s.player, list = pactsOf(s, b);
  if (p < 0 || b === p || !s.countries[b]?.alive || list.length < pactSlots(s, b) || relation(s, p, b) < SWAP_REL) return -1;
  const weak = list.map((t) => (t.a === b ? t.b : t.a)).filter((c) => c !== p).sort((x, y) => s.stats[x].income - s.stats[y].income || x - y)[0];
  return weak === undefined || (s.stats[p].income <= s.stats[weak].income && relation(s, p, b) < SWAP_FRIEND) ? -1 : weak;
}
/** `room`: so tun, als hätte `a` noch Platz. */
export function pactBlock(s: GameState, a: number, b: number, room = false): TradeBlock {
  if (a === b || !s.countries[a]?.alive || !s.countries[b]?.alive || atWar(s, a, b)) return 'war';
  if (sanctioned(s, a) || sanctioned(s, b) || cutOff(s, a, b)) return 'sanction';
  const mine = pactsOf(s, a);
  if (mine.some((t) => t.a === b || t.b === b)) return 'have';
  if (!room && mine.length >= pactSlots(s, a)) return 'slots';
  if (pactsOf(s, b).length >= pactSlots(s, b) && (a !== s.player || pactSwap(s, b) < 0)) return 'slotsOther';
  return relation(s, a, b) < PACT_REL ? 'relation' : '';
}
export const UPGRADE_MORE = 1.25, UPGRADE_MIN = 0.01; // so viel mehr muss der neue Partner bringen, und mindestens diesen Anteil am Einkommen
/** Alle Plätze belegt: Lohnt es sich, das schwächste Abkommen (nicht mit Verbündeten) gegen ein besseres zu tauschen? `gentle`: ohne dass der neue Partner dafür jemand anderem kündigt. */
export function pactUpgrade(s: GameState, c: number, gentle = false): { out: number; by: number; gain: number } | null {
  const list = pactsOf(s, c);
  if (!s.countries[c]?.alive || !list.length || list.length < pactSlots(s, c)) return null;
  const out = list.map((x) => (x.a === c ? x.b : x.a)).filter((o) => !linked(s, c, o)).map((o) => ({ o, v: pactEarn(s, c, o) })).sort((x, y) => x.v - y.v || x.o - y.o)[0];
  if (!out) return null;
  let by = -1, top = Math.max(out.v * UPGRADE_MORE, out.v + UPGRADE_MIN * s.stats[c].income);
  for (const x of s.countries) {
    if (!x.alive || x.id === c) continue;
    const v = pactEarn(s, c, x.id);
    if (v > top && pactBlock(s, c, x.id, true) === '' && (!gentle || pactSwap(s, x.id) < 0)) { top = v; by = x.id; }
  }
  return by < 0 ? null : { out: out.o, by, gain: top - out.v };
}
/** Ein Abkommen kündigen und dafür ein anderes schließen, in einem Schritt. */
export function tradeUp(s: GameState, c: number, out: number, by: number): boolean {
  if (!pactsOf(s, c).some((x) => x.a === out || x.b === out) || pactBlock(s, c, by, true) !== '') return false;
  return cancelTrade(s, c, out, -1) && makePact(s, c, by);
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
  (s.trades ??= []).push(r < 0 ? { a, b, r, since: s.day } : { a, b, r, since: s.day, p: resPrice(s, r) }); // der Preis gilt ein Jahr (market.ts)
  if (r < 0) addRelation(s, a, b, 8);
  if (a === s.player || b === s.player) { bump(s, 'trades'); s.events.push({ type: 'trade', a, b, r, on: true }); }
  // Angebot und Bedarf sofort nachführen, damit derselbe Überschuss nicht zweimal verkauft wird
  if (r >= 0) { const A = s.stats[a], B = s.stats[b]; if (A.sup && B.sup) { A.sup[r]--; B.sup[r]++; } }
}

export function makePact(s: GameState, a: number, b: number): boolean {
  if (pactBlock(s, a, b) !== '') { s.events.push({ type: 'tradeRejected', from: a, to: b }); return false; }
  const out = a === s.player ? pactSwap(s, b) : -1;
  if (out >= 0) {
    s.trades = s.trades!.filter((t) => !(t.r < 0 && ((t.a === b && t.b === out) || (t.a === out && t.b === b))));
    addRelation(s, a, out, SWAP_HATE);
    addRelation(s, b, out, SWAP_HATE);
    s.events.push({ type: 'pactSwap', by: b, out });
  }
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
/** Kündigt einen Vertrag mit `other`, bei mehreren gleichen den ungünstigsten. Das kostet Beziehungen, bei einem Abkommen mehr. */
export function cancelTrade(s: GameState, who: number, other: number, r: number): boolean {
  const worth = (t: Trade) => (t.r < 0 ? 0 : t.a === who ? dealPrice(s, t) : -dealPrice(s, t));
  let i = -1;
  (s.trades ?? []).forEach((t, k) => { if (t.r === r && ((t.a === who && t.b === other) || (t.b === who && t.a === other)) && (i < 0 || worth(t) < worth(s.trades![i]))) i = k; });
  if (i < 0) return false;
  const [t] = s.trades!.splice(i, 1);
  addRelation(s, who, other, r < 0 ? -12 : DEAL_LEAVE);
  s.events.push({ type: 'trade', a: t.a, b: t.b, r, on: false });
  updateStats(s);
  return true;
}

export const RENEW_REL = 10, RENEW_GAP = 90, RENEW_MIN = 0.1; // so gut müssen die Beziehungen sein; so lange muss ein Preis stehen; so viel besser muss der Tagespreis sein
export type RenewBlock = '' | 'none' | 'price' | 'soon' | 'relation';
/** Verträge über denselben Rohstoff mit demselben Land zum Tagespreis neu abschließen: Geht das, und was bringt es am Tag? */
export function renewDeal(s: GameState, who: number, other: number, r: number): { why: RenewBlock; gain: number; list: Trade[] } {
  const all = r < 0 ? [] : (s.trades ?? []).filter((t) => t.r === r && ((t.a === who && t.b === other) || (t.b === who && t.a === other))), now = r < 0 ? 0 : resPrice(s, r);
  const worth = (t: Trade): number => (t.a === who ? now - dealPrice(s, t) : dealPrice(s, t) - now);
  const good = all.filter((t) => worth(t) >= RENEW_MIN * now), list = good.filter((t) => s.day - t.since >= RENEW_GAP);
  const why = !all.length ? 'none' : !good.length ? 'price' : !list.length ? 'soon' : relation(s, who, other) < RENEW_REL ? 'relation' : '';
  return { why, gain: (list.length ? list : good).reduce((n, t) => n + worth(t), 0), list };
}
/** Der neue Preis gilt wieder ein Jahr. Der Partner verliert dabei und nimmt es etwas übel. */
export function renew(s: GameState, who: number, other: number, r: number): boolean {
  const x = renewDeal(s, who, other, r);
  if (x.why) return false;
  for (const t of x.list) { t.p = resPrice(s, r); t.since = s.day; }
  addRelation(s, who, other, DEAL_LEAVE);
  updateStats(s);
  return true;
}
/** Der Vertrag, bei dem Neuverhandeln am meisten bringt. */
export function renewCounsel(s: GameState): { c: number; r: Res; gain: number } | null {
  const p = s.player;
  let best: { c: number; r: Res; gain: number } | null = null;
  for (const t of s.trades ?? []) {
    if (t.r < 0 || (t.a !== p && t.b !== p)) continue;
    const c = t.a === p ? t.b : t.a, x = renewDeal(s, p, c, t.r);
    if (!x.why && x.gain > (best?.gain ?? 0)) best = { c, r: t.r as Res, gain: x.gain };
  }
  return best;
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
