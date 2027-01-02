// Großaufträge (nur Spieler mit Vorratslager): Etwa alle acht Monate bittet ein Land um eine große Lieferung aus dem Lager. Sie bringt gutes Gold
// und etwas Freundschaft, oder als Geschenk viel Freundschaft. Wer nicht liefert, verliert nichts. Ohne Zufallsstrom: Land und Rohstoff folgen aus dem Tag.

import { addRelation, relation } from './diplomacy';
import { resPrice } from './market';
import { atWar } from './state';
import { STORE_RES, storeHas, storeRoom } from './store';
import type { Bulk, GameState, Res } from './types';

export const BULK_FIRST = 45, BULK_EVERY = 240, BULK_DAYS = 120; // Tage nach dem Bau des Lagers, zwischen zwei Aufträgen, Lieferfrist
export const BULK_PART = 0.6, BULK_SMALL = 10, BULK_PAY = 3, BULK_STEP = 2; // Menge als Teil des Lagers; Preis in Tagen Einkommen: Grundwert und je Stufe des Lagers
export const BULK_REL = 6, BULK_GIFT = 16, BULK_MIN = -10; // Beziehung bei Bezahlung und als Geschenk; so schlecht darf sie höchstens sein

export const bulkPay = (s: GameState): number => (BULK_PAY + BULK_STEP * (s.store?.lv ?? 0)) * Math.max(0.05, s.stats[s.player].income);
/** Was die nächste Stufe des Lagers am Tag etwa mehr bringt: der erste Bau den ganzen Auftrag, jede weitere den höheren Preis. */
export const bulkGain = (s: GameState): number => ((s.store ? 0 : BULK_PAY) + BULK_STEP) * Math.max(0.05, s.stats[s.player].income) / (BULK_EVERY + BULK_DAYS / 4);
const fine = (s: GameState, c: number): boolean => c !== s.player && s.countries[c].alive && !atWar(s, s.player, c) && relation(s, s.player, c) >= BULK_MIN;
const mix = (a: number, b: number): number => { const x = Math.imul(a * 73856093 ^ b * 19349663, 2654435761); return ((x ^ (x >>> 15)) >>> 0) / 4294967296; };
/** Wer bittet: Länder, denen der Rohstoff fehlt, zuerst, dann größere; der Tag bringt Abwechslung. */
function ask(s: GameState): Bulk | null {
  const r = STORE_RES[Math.floor(mix(s.day, 7) * STORE_RES.length)] as Res;
  let best = -1, top = -1;
  for (const k of s.countries) {
    if (!fine(s, k.id)) continue;
    const st = s.stats[k.id], v = ((st.dem?.[r] ?? 0) > (st.sup?.[r] ?? 0) ? 1 : 0) + Math.min(0.5, 0.1 * Math.log10(1 + st.pop)) + mix(s.day, k.id + 11);
    if (v > top) { top = v; best = k.id; }
  }
  // Kleine Länder bekommen kleinere Aufträge: Die Ware darf höchstens die Hälfte des Preises wert sein
  return best < 0 ? null : { c: best, r, n: Math.max(BULK_SMALL, Math.min(Math.round(storeRoom(s) * BULK_PART), Math.floor(bulkPay(s) / 2 / resPrice(s, r)))), until: s.day + BULK_DAYS };
}
export type BulkBlock = '' | 'none' | 'short';
export const bulkBlock = (s: GameState): BulkBlock => (!s.bulk || !s.store || s.exile || s.day >= s.bulk.until ? 'none' : storeHas(s, s.bulk.r) < s.bulk.n ? 'short' : '');
export function bulkSend(s: GameState, gift: boolean): boolean {
  if (bulkBlock(s) !== '') return false;
  const x = s.bulk!, gold = gift ? 0 : bulkPay(s);
  s.store!.v[x.r] -= x.n;
  s.countries[s.player].treasury += gold;
  addRelation(s, s.player, x.c, gift ? BULK_GIFT : BULK_REL);
  s.events.push({ type: 'bulk', how: gift ? 'gift' : 'sent', c: x.c, r: x.r, n: x.n, gold });
  delete s.bulk;
  return true;
}
/** Einmal am Tag: neue Aufträge und abgelaufene. */
export function bulkStep(s: GameState): void {
  if (s.player < 0 || !s.store || s.exile || !s.countries[s.player].alive) { delete s.bulk; return; }
  if (s.bulk) {
    const x = s.bulk;
    if (s.day < x.until && s.countries[x.c].alive && !atWar(s, s.player, x.c)) return;
    s.events.push({ type: 'bulk', how: 'gone', c: x.c, r: x.r, n: x.n, gold: 0 });
    delete s.bulk;
    return;
  }
  s.bulkNext ??= s.day + BULK_FIRST;
  if (s.day < s.bulkNext) return;
  const x = ask(s);
  s.bulkNext = s.day + (x ? BULK_EVERY : 30);
  if (!x) return;
  s.bulk = x;
  s.events.push({ type: 'bulk', how: 'ask', c: x.c, r: x.r, n: x.n, gold: bulkPay(s) });
}
