// Weltmarkt: Rohstoffpreise folgen dem, was die Welt fördert und was ihr fehlt. Alle zehn Tage rückt der Preis ein Stück
// auf den Wert zu, der zur Lage passt. Verträge halten ihren Preis ein Jahr und werden dann zum Tagespreis verlängert.
// Ohne Zufallsstrom, damit der Verlauf einer Partie sonst gleich bleibt.

import type { GameState, Res, Trade } from './types';

export const RES_PRICE = 0.12; // Gold je Einheit und Tag, wenn Angebot und Bedarf sich die Waage halten
export const MARKET_EVERY = 10, MARKET_LOW = 0.4, MARKET_HIGH = 2, MARKET_TOP = 3; // TOP: mit Ölkrise oder Dürre
export const MARKET_PULL = 0.12; // so viel vom Abstand zum passenden Preis holt jeder Schritt auf
export const MARKET_KEEP = 24, MARKET_MONTH = 30; // gemerkte Monate
export const DEAL_DAYS = 365, DEAL_LEAVE = -4; // so lange gilt der Preis; wer vorher aussteigt, verärgert den Partner
export const MARKET_DEAR = 1.5, MARKET_CHEAP = 0.67, MARKET_NEWS = 360;
const REST = 8, WAVE = 0.15; // REST dämpft kleine Mengen, WAVE sind die üblichen Schwankungen, die in jeder Partie anders liegen

/** Was weltweit übrig ist und was fehlt. */
export function marketStock(s: GameState, r: number): { free: number; short: number } {
  let free = 0, short = 0;
  for (const c of s.countries) if (c.alive) { const x = s.stats[c.id], v = Math.floor((x.sup?.[r] ?? 0) - (x.dem?.[r] ?? 0)); if (v > 0) free += v; else short -= v; }
  return { free, short };
}
/** Seltene Erden fehlen niemandem zum Leben, aber wer digital wird, will sie haben: So werden sie im Lauf der Jahrzehnte kostbar. */
function rareStock(s: GameState): { free: number; short: number } {
  let short = 0;
  for (const c of s.countries) if (c.alive && c.techs?.includes('digital')) short += c.techs.includes('automation') ? 2 : 1;
  return { free: s.deposits!.filter(([r]) => r === 3).length, short };
}
/** Der Preis, auf den der Markt zuläuft, als Vielfaches des Grundpreises. */
export function marketGoal(s: GameState, r: number): number {
  const { free, short } = r === 3 ? rareStock(s) : marketStock(s, r);
  const wave = 1 + WAVE * Math.sin(s.day / (75 + 17 * r) + ((s.relSeed ?? 0) % 97) + 2 * r);
  return Math.max(MARKET_LOW, Math.min(MARKET_HIGH, wave * Math.sqrt((short + REST) / (free + REST))));
}
/** Aktueller Preis als Vielfaches des Grundpreises, samt Weltereignis. */
export function marketLevel(s: GameState, r: number): number {
  const w = s.worldEvent?.kind;
  return Math.min(MARKET_TOP, (s.market?.p[r] ?? 1) * ((r === 1 && w === 'oilshock') || (r === 0 && w === 'drought') ? 2 : 1));
}
export const resPrice = (s: GameState, r: number): number => Math.round(RES_PRICE * marketLevel(s, r) * 1000) / 1000;
/** Preis eines laufenden Vertrags. Verträge aus alten Spielständen haben bis zur ersten Verlängerung den Tagespreis. */
export const dealPrice = (s: GameState, t: Trade): number => t.p ?? resPrice(s, t.r);
export const dealUntil = (s: GameState, t: Trade): number => t.since + DEAL_DAYS * (Math.floor(Math.max(0, s.day - t.since) / DEAL_DAYS) + 1);
/** -1 fällt, 0 hält sich, 1 steigt: verglichen mit dem Stand vor drei Monaten. */
export function marketTrend(s: GameState, r: number): -1 | 0 | 1 {
  const h = s.market?.h[r] ?? [], old = h[Math.max(0, h.length - 3)], now = marketLevel(s, r);
  return old === undefined || Math.abs(now / old - 1) < 0.05 ? 0 : now > old ? 1 : -1;
}

export function marketStep(s: GameState): void {
  if (!s.deposits?.length) return;
  for (const t of s.trades ?? []) if (t.r >= 0 && s.day > t.since && (s.day - t.since) % DEAL_DAYS === 0) t.p = resPrice(s, t.r);
  if (s.day % MARKET_EVERY !== 3) return;
  const m = (s.market ??= { p: [1, 1, 1, 1], h: [[], [], [], []], told: [0, 0, 0, 0] });
  for (const r of [0, 1, 2, 3] as Res[]) {
    const old = m.p[r], now = (m.p[r] = Math.round((old + (marketGoal(s, r) - old) * MARKET_PULL) * 1000) / 1000);
    if (s.day % MARKET_MONTH === 3) { m.h[r].push(marketLevel(s, r)); if (m.h[r].length > MARKET_KEEP) m.h[r].shift(); }
    const up = old < MARKET_DEAR && now >= MARKET_DEAR, down = old > MARKET_CHEAP && now <= MARKET_CHEAP;
    if ((up || down) && s.player >= 0 && s.countries[s.player].alive && s.day >= m.told[r]) { m.told[r] = s.day + MARKET_NEWS; s.events.push({ type: 'market', r, up }); }
  }
}
