// Kassenbuch (nur Spieler): merkt sich einmalige Zahlungen, die im täglichen Haushalt (ui/ledger.ts) nicht stehen.
// Es misst nur, wie sich die Kasse ändert, und greift nirgends ein. Ohne Zufallsstrom.

import { flows } from './flows';
import type { GameState } from './types';

export const CASH_KEYS = ['build', 'army', 'trade', 'world', 'home', 'mission', 'event'] as const;
export type CashKey = (typeof CASH_KEYS)[number];
export const CASH_MONTH = 30, CASH_MONTHS = 12, CASH_LAST = 6;
const CASH_NOISE = 0.3; // Tage Einkommen: kleinere Reste eines Tages sind Rundung oder Kleingeld

/** Wofür ein Befehl Gold bewegt. Alles, was hier fehlt, ist ein Ereignis. */
const OF: Record<Exclude<CashKey, 'mission' | 'event'>, string> = {
  build: 'quarter build expo city night crew invest plan grand found seat charter road wall base wonder space mine store',
  army: 'recruit general weapon strike clash forge drill op refill rest warbond merge split fleetJob',
  trade: 'deal pact tradeUp advert print cancelTrade borrow lend repay claim forgive default bazaar bazaarSneak bazaarBid bazaarFuss broker gavel firm bubble patent bulk',
  world: 'sister improveRelations subsidize demandTribute answerTribute annex incite spy treaty acceptPeace offerPeace surrender summit squeeze squeezeAct squeezeAnswer lobby motion league leagueInvite leagueFund unite mediate talks proxy hearts wedge independence guarantee aid ultimatum answerUltimatum',
  home: 'course rally speech campaign scholar research prize hire fire affair hush role muster warAim house',
};
export const CASH_CMDS = Object.values(OF).flatMap((l) => l.split(' '));
const KEY = new Map<string, CashKey>(Object.entries(OF).flatMap(([k, l]) => l.split(' ').map((t) => [t, k as CashKey] as const)));
export const cashKey = (cmd: string): CashKey => KEY.get(cmd) ?? 'event';

/** Wofür genau: der Befehl, bei einer Entscheidung ihr Titel. Die Oberfläche hat Namen für die häufigsten. */
export const cashTag = (s: GameState, cmd: string): string => (cmd === 'dilemma' && s.dilemma ? `dl_${s.dilemma.kind}` : cmd);

function enter(s: GameState, key: CashKey, gold: number, tag = ''): void {
  if (Math.abs(gold) < 0.005) return;
  const at = Math.floor(s.day / CASH_MONTH), b = (s.cash ??= { sum: 0, m: [], last: [] });
  b.sum += gold;
  let m = b.m[b.m.length - 1];
  if (!m || m.at !== at) { b.m.push((m = { at, v: {} })); b.m = b.m.filter((x) => x.at > at - CASH_MONTHS); }
  const v = (m.v[key] ??= [0, 0]);
  v[gold > 0 ? 0 : 1] += Math.abs(gold);
  if (tag) { const q = ((m.by ??= {})[`${key}:${tag}`] ??= [0, 0]); q[gold > 0 ? 0 : 1] += Math.abs(gold); }
  const same = b.last.find((x) => x[0] === s.day && x[1] === key && (x[3] ?? '') === tag && x[2] > 0 === gold > 0);
  if (same) same[2] += gold; else { b.last.unshift(tag ? [s.day, key, gold, tag] : [s.day, key, gold]); b.last.length = Math.min(b.last.length, CASH_LAST); }
}
/** Führt etwas aus und bucht, was es die Kasse des Spielers gekostet oder ihr gebracht hat. Schon Gebuchtes zählt nicht doppelt. */
export function book<T>(s: GameState, key: CashKey, run: () => T, tag?: string): T {
  const p = s.player;
  if (p < 0 || !s.cities) return run();
  const gold = s.countries[p].treasury, sum = s.cash?.sum ?? 0, out = run();
  if (s.player === p) enter(s, key, s.countries[p].treasury - gold - ((s.cash?.sum ?? 0) - sum), tag);
  return out;
}
/** Beginn eines Spieltags; `closeDay` bucht am Ende, was weder täglicher Posten noch schon gebucht ist. */
export interface CashDay { p: number; gold: number; sum: number; daily: number }
export const openDay = (s: GameState): CashDay | null => (s.player < 0 || !s.cities ? null : { p: s.player, gold: s.countries[s.player].treasury, sum: s.cash?.sum ?? 0, daily: 0 });
export function closeDay(s: GameState, d: CashDay | null): void {
  if (!d || s.player !== d.p || !s.countries[d.p].alive) return;
  const daily = flows(s, d.p).reduce((n, [, v]) => n + v, d.daily) - (s.fillPay ?? 0);
  const rest = s.countries[d.p].treasury - d.gold - ((s.cash?.sum ?? 0) - d.sum) - daily;
  if (Math.abs(rest) >= CASH_NOISE * Math.max(0.1, s.stats[d.p].income)) enter(s, 'event', rest);
}
/** Die größten Posten eines Bereichs in den letzten zwölf Monaten, nach dem, was unterm Strich blieb oder fehlte. */
export function cashParts(s: GameState, key: CashKey): [string, number][] {
  const from = Math.floor(s.day / CASH_MONTH) - CASH_MONTHS, sum = new Map<string, number>();
  for (const x of s.cash?.m ?? []) if (x.at > from) for (const [k, v] of Object.entries(x.by ?? {})) if (k.startsWith(`${key}:`)) { const g = k.slice(key.length + 1); sum.set(g, (sum.get(g) ?? 0) + v![0] - v![1]); }
  return [...sum].sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
}
/** Summen der letzten zwölf Monate, größter Umsatz zuerst. */
export function cashTotals(s: GameState): { key: CashKey; in: number; out: number }[] {
  const from = Math.floor(s.day / CASH_MONTH) - CASH_MONTHS, all = (s.cash?.m ?? []).filter((x) => x.at > from);
  return CASH_KEYS.map((key) => ({ key, in: all.reduce((n, x) => n + (x.v[key]?.[0] ?? 0), 0), out: all.reduce((n, x) => n + (x.v[key]?.[1] ?? 0), 0) }))
    .filter((x) => x.in + x.out > 0).sort((a, b) => b.in + b.out - a.in - a.out);
}
