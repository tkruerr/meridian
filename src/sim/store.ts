// Vorratslager (nur Spieler): Was das Land selbst nicht braucht, wandert ins Lager, bis es voll ist. Fehlt später etwas, springt das Lager
// ein, solange es reicht. Bei niedrigen Preisen lässt es sich am Weltmarkt auffüllen, bei hohen verkaufen. Ohne Zufallsstrom.

import { marketLevel, marketTrend, MARKET_CHEAP, resPrice } from './market';
import { lacks, updateStats } from './state';
import type { GameState, Res, StoreAct } from './types';

export const STORE_ROOM: readonly number[] = [0, 90, 180, 270]; // Tagesmengen je Rohstoff und Stufe
export const STORE_DAYS: readonly number[] = [15, 25, 40]; // Kosten der nächsten Stufe in Tagen Einkommen
export const STORE_CUT = 0.7, STORE_WAIT = 180, STORE_WARN = 30; // Verkauf: Anteil vom Tagespreis, Tage bis zum nächsten; Warnung bei so vielen Tagen Rest
export const STORE_PUSH = 0.9; // so stark drückt ein voller Verkauf den Weltmarktpreis
export const STORE_RES: readonly Res[] = [0, 1, 2];

export const storeRoom = (s: GameState): number => STORE_ROOM[s.store?.lv ?? 0];
export const storeHas = (s: GameState, r: number): number => s.store?.v[r] ?? 0;
export const storeCost = (s: GameState): number => (STORE_DAYS[s.store?.lv ?? 0] ?? 0) * Math.max(0.05, s.stats[s.player].income);
export const fillCost = (s: GameState, r: number): number => Math.max(0, storeRoom(s) - storeHas(s, r)) * resPrice(s, r);
export const sellGain = (s: GameState, r: number): number => storeHas(s, r) * resPrice(s, r) * STORE_CUT;
/** So viel gibt das Lager gerade jeden Tag ab. */
export const storeUse = (s: GameState, r: number): number => s.stats[s.player].rel?.[r] ?? 0;
/** Tage, die das Lager beim heutigen Verbrauch noch reicht; Infinity, wenn nichts fehlt. */
export const storeLeft = (s: GameState, r: number): number => (storeUse(s, r) > 0 ? storeHas(s, r) / storeUse(s, r) : Infinity);

export type StoreBlock = '' | 'none' | 'top' | 'gold' | 'full' | 'empty' | 'use' | 'wait';
export function storeBlock(s: GameState, act: StoreAct, r = 0): StoreBlock {
  const p = s.player, x = s.store;
  if (p < 0 || !s.deposits || !s.countries[p]?.alive || s.exile) return 'none';
  if (act === 'build') return (x?.lv ?? 0) >= STORE_DAYS.length ? 'top' : lacks(s, p, storeCost(s)) ? 'gold' : '';
  if (!x || !(STORE_RES as readonly number[]).includes(r)) return 'none';
  if (act === 'fill') return x.v[r] >= storeRoom(s) - 1 ? 'full' : lacks(s, p, fillCost(s, r)) ? 'gold' : '';
  return x.v[r] < 1 ? 'empty' : storeUse(s, r) > 0 ? 'use' : s.day < x.next[r] ? 'wait' : '';
}
export function storeAct(s: GameState, act: StoreAct, r: Res = 0): boolean {
  if (storeBlock(s, act, r) !== '') return false;
  const k = s.countries[s.player];
  if (act === 'build') {
    k.treasury -= storeCost(s);
    s.store ??= { lv: 0, v: [0, 0, 0], next: [0, 0, 0] };
    s.store.lv++;
    s.events.push({ type: 'store', how: 'build', r: 0, n: s.store.lv });
    return true;
  }
  const x = s.store!, gold = act === 'fill' ? fillCost(s, r) : sellGain(s, r);
  if (act === 'fill') { k.treasury -= gold; x.v[r] = storeRoom(s); }
  else {
    k.treasury += gold;
    if (s.market) s.market.p[r] *= 1 - (1 - STORE_PUSH) * (x.v[r] / STORE_ROOM[STORE_ROOM.length - 1]);
    x.v[r] = 0;
  }
  x.next[r] = s.day + STORE_WAIT; // auch nach dem Auffüllen: Das Lager ist kein Spielcasino
  s.events.push({ type: 'store', how: act, r, n: Math.round(gold * 10) / 10 });
  updateStats(s);
  return true;
}

export const STORE_DEAR = 1.3, STORE_KEEP = 30; // ab diesem Preis lohnt der Verkauf; so viele Tage Einkommen bleiben beim Einkauf in der Kasse
/** Was sich im Lager gerade lohnt: verkaufen, wenn der Preis hoch ist und nicht weiter steigt; auffüllen, wenn er niedrig ist, nicht weiter fällt und nichts von selbst nachkommt. */
export interface StoreTip { act: 'fill' | 'sell'; r: Res; gold: number }
export function storeCounsel(s: GameState): StoreTip | null {
  if (!s.store || s.player < 0) return null;
  const inc = Math.max(0.05, s.stats[s.player].income), gold = s.countries[s.player].treasury, st = s.stats[s.player];
  const list = STORE_RES.flatMap((r): StoreTip[] => {
    const v = marketLevel(s, r), up = marketTrend(s, r);
    if (v >= STORE_DEAR && up <= 0 && storeHas(s, r) >= storeRoom(s) / 2 && storeBlock(s, 'sell', r) === '') return [{ act: 'sell', r, gold: sellGain(s, r) }];
    const own = (st.sup?.[r] ?? 0) - (st.dem?.[r] ?? 0) >= 1; // füllt sich von selbst
    if (v <= MARKET_CHEAP && up >= 0 && !own && storeHas(s, r) < storeRoom(s) / 2 && storeBlock(s, 'fill', r) === '' && gold >= fillCost(s, r) + STORE_KEEP * inc) return [{ act: 'fill', r, gold: fillCost(s, r) }];
    return [];
  });
  return list.sort((a, b) => Number(b.act === 'sell') - Number(a.act === 'sell') || b.gold - a.gold)[0] ?? null;
}

/** Teil von applyWorldStats: Fehlt dem Spieler etwas, legt das Lager es dazu. Ändert den Bestand nicht, das macht storeStep einmal am Tag. */
export function storeRelease(s: GameState): void {
  const st = s.stats[s.player];
  if (!st) return;
  delete st.rel;
  if (!s.store || !st.sup || !st.dem || !s.countries[s.player].alive) return;
  st.rel = STORE_RES.map((r) => { const n = Math.min(Math.ceil(Math.max(0, st.dem![r] - st.sup![r])), Math.floor(s.store!.v[r])); st.sup![r] += n; return n; });
}
export function storeStep(s: GameState): void {
  const x = s.store, st = s.stats[s.player];
  if (!x || !st?.sup || !st.dem || !s.countries[s.player].alive) return;
  for (const r of STORE_RES) {
    const use = storeUse(s, r), old = x.v[r], room = storeRoom(s);
    if (use > 0) {
      x.v[r] = Math.max(0, old - use);
      const left = x.v[r] / use;
      if (left < 1) s.events.push({ type: 'store', how: 'empty', r, n: 0 });
      else if (left <= STORE_WARN && old / use > STORE_WARN) s.events.push({ type: 'store', how: 'low', r, n: Math.floor(left) });
    } else if (old < room) x.v[r] = Math.min(room, old + Math.max(0, Math.floor(st.sup[r] - st.dem[r])));
  }
}
