// Weltausstellung: Alle vier Jahre sucht die Welt einen Gastgeber. Länder bieten mit Gold, dazu zählen ihre schönste Stadt, ihr Wissen und ihr Ruf.
// Der Gewinner baut ein halbes Jahr und empfängt dann ein halbes Jahr lang Besucher aus aller Welt; ein Turm bleibt für immer stehen. Wer nicht
// Gastgeber ist, kann dort einen Pavillon zeigen. Die Angebote der anderen folgen aus Tag und Land, ohne Zufallsstrom.

import { cityLevels, grandDone } from './grand';
import { addRelation, relation } from './diplomacy';
import { atWar, enemiesOf } from './state';
import type { GameState } from './types';

export const EXPO_FIRST = 480, EXPO_EVERY = 1100, EXPO_BID = 60, EXPO_BUILD = 180, EXPO_OPEN = 180; // Tage; EXPO_EVERY zählt ab dem Ende
export const EXPO_COST = [5, 12, 25] as const, EXPO_POINTS = [3, 6, 10] as const; // Gebot in Tagen Einkommen und was es zählt
export const EXPO_LEVELS = 4, EXPO_STAB = 45, EXPO_RIVALS = 3; // Ausbaustufen der Stadt, Stabilität, so viele andere Länder bieten mit
export const EXPO_GAIN = 0.05, EXPO_REL = 4, EXPO_LEARN = 0.25; // Gastgeber: Anteil am Einkommen, Beziehung zu allen Gästen, Sprung der laufenden Forschung
export const PAVILION_COST = 3, PAVILION_REL = 8, PAVILION_LEARN = 0.12;

const income = (s: GameState, c: number): number => Math.max(0.05, s.stats[c].income);
const mix = (a: number, b: number): number => { const x = Math.imul(a * 73856093 ^ b * 19349663, 2654435761); return ((x ^ (x >>> 15)) >>> 0) / 4294967296; };
/** Die beste Stadt eines Landes für die Ausstellung: am weitesten ausgebaut, dann die größte. -1: keine geeignete. */
export function expoCity(s: GameState, c: number): number {
  let best = -1, top = -1;
  (s.cities ?? []).forEach((x, i) => {
    if (s.owner[x.cell] !== c) return;
    const v = cityLevels(x) + Math.min(0.99, x.pop / 1e5);
    if (v > top) { top = v; best = i; }
  });
  return top >= EXPO_LEVELS ? best : -1;
}
/** Punkte ohne Gebot: Stadt, Prachtbauten, Wissen, Ruf und Stimmung. */
export function expoPoints(s: GameState, c: number): number {
  const i = expoCity(s, c), n = s.countries.length, k = s.countries[c];
  let rel = 0, m = 0, grand = 0;
  for (let o = 0; o < n; o++) if (o !== c && s.countries[o].alive) { rel += relation(s, c, o); m++; }
  for (const x of s.cities ?? []) if (s.owner[x.cell] === c && grandDone(s, x)) grand++;
  // Eine Weltstadt zieht mehr als ein Städtchen, sonst gewännen beliebte Inselzwerge
  return Math.round((i < 0 ? 0 : cityLevels(s.cities![i]) * 0.8 + 1.5 * Math.log10(Math.max(1, s.cities![i].pop / 50))) + Math.min(3, grand) * 2 + (k.techs?.length ?? 0) * 0.4 + Math.max(-3, Math.min(5, rel / Math.max(1, m) / 6)) + ((k.stab ?? 60) - 50) / 15);
}
const been = (s: GameState, c: number): boolean => !!s.cities?.some((x) => x.expo !== undefined && s.owner[x.cell] === c);
export type ExpoBlock = '' | 'none' | 'had' | 'war' | 'stab' | 'city' | 'bid' | 'gold';
const fit = (s: GameState, c: number): ExpoBlock =>
  !s.countries[c]?.alive ? 'none' : been(s, c) ? 'had' : enemiesOf(s, c).length ? 'war' : (s.countries[c].stab ?? 60) < EXPO_STAB ? 'stab' : expoCity(s, c) < 0 ? 'city' : '';
export const expoCost = (s: GameState, tier: number): number => EXPO_COST[tier] * income(s, s.player);
/** Was hindert den Spieler an einer Bewerbung? */
export function expoBlock(s: GameState, tier = 0): ExpoBlock {
  const x = s.expo, p = s.player;
  if (!x || x.phase !== 'bid' || p < 0 || s.exile) return 'none';
  if (x.mine) return 'bid';
  return fit(s, p) || (s.countries[p].treasury < expoCost(s, tier) ? 'gold' : '');
}
export function bidExpo(s: GameState, tier: number): boolean {
  if (![0, 1, 2].includes(tier) || expoBlock(s, tier) !== '') return false;
  const gold = expoCost(s, tier);
  s.countries[s.player].treasury -= gold;
  s.expo!.mine = { tier, gold };
  return true;
}
/** Aussicht mit diesem Gebot. Die anderen bieten verdeckt und gleich oft klein, mittel oder groß. */
export function expoChance(s: GameState, tier: number): number {
  const me = expoPoints(s, s.player) + EXPO_POINTS[tier];
  return (s.expo?.rivals ?? []).reduce((v, c) => v * (fit(s, c) ? 1 : EXPO_POINTS.filter((q) => expoPoints(s, c) + q < me).length / EXPO_POINTS.length), 1);
}
export const pavilionCost = (s: GameState): number => PAVILION_COST * income(s, s.player);
export type PavilionBlock = '' | 'none' | 'done' | 'war' | 'gold';
export function pavilionBlock(s: GameState): PavilionBlock {
  const x = s.expo, p = s.player;
  if (!x || x.phase !== 'build' || x.host === undefined || x.host === p || p < 0 || s.exile) return 'none';
  if (x.guest) return 'done';
  if (atWar(s, p, x.host)) return 'war';
  return s.countries[p].treasury < pavilionCost(s) ? 'gold' : '';
}
export function buildPavilion(s: GameState): boolean {
  if (pavilionBlock(s) !== '') return false;
  s.countries[s.player].treasury -= pavilionCost(s);
  s.expo!.guest = true;
  return true;
}
/** Zusätzliche Gäste des Gastgebers, solange die Ausstellung läuft. */
export const expoShare = (s: GameState, c: number): number => (s.expo?.phase === 'open' && s.expo.host === c ? EXPO_GAIN : 0);
const learn = (s: GameState, c: number, part: number): void => { const r = s.countries[c].research; if (r) r.left = Math.max(0, r.left - r.total * part); };
function finish(s: GameState): void { delete s.expo; s.expoNext = s.day + EXPO_EVERY; }

/** Einmal am Tag: ausschreiben, vergeben, eröffnen, schließen. */
export function expoStep(s: GameState): void {
  if (!s.cities) return;
  const x = s.expo, p = s.player;
  if (!x) {
    if (s.day < (s.expoNext ??= EXPO_FIRST)) return;
    const rivals = s.countries.filter((k) => k.id !== p && fit(s, k.id) === '').map((k) => [k.id, expoPoints(s, k.id)]).sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, EXPO_RIVALS).map((v) => v[0]);
    if (!rivals.length) { s.expoNext = s.day + 90; return; }
    s.expo = { phase: 'bid', until: s.day + EXPO_BID, rivals };
    if (p >= 0 && fit(s, p) !== 'had') s.events.push({ type: 'expo', how: 'call', c: rivals[0] });
    return;
  }
  if (x.phase !== 'bid') { // Krieg im Land oder der Verlust der Stadt beendet alles
    const h = x.host!;
    if (!s.countries[h].alive || s.owner[s.cities[x.city!].cell] !== h || enemiesOf(s, h).length) { s.events.push({ type: 'expo', how: 'off', c: h, city: x.city }); finish(s); return; }
  }
  if (s.day < x.until) return;
  if (x.phase === 'bid') {
    const bids = x.rivals.filter((c) => fit(s, c) === '').map((c) => ({ c, v: expoPoints(s, c) + EXPO_POINTS[Math.floor(mix(x.until, c + 3) * EXPO_POINTS.length)] }));
    const mine = p >= 0 && x.mine && fit(s, p) === '' ? { c: p, v: expoPoints(s, p) + EXPO_POINTS[x.mine.tier] } : null;
    if (mine) bids.push(mine);
    bids.sort((a, b) => b.v - a.v || a.c - b.c);
    // Bei Gleichstand geht der Spieler leer aus, so wie es die Aussicht sagt
    const best = bids.find((b) => b !== mine || !bids.some((o) => o !== mine && o.v === mine.v));
    if (x.mine && p >= 0 && best?.c !== p) { s.countries[p].treasury += x.mine.gold; s.events.push({ type: 'expo', how: 'lost', c: best?.c ?? p }); }
    if (!best) { finish(s); return; }
    s.expo = { phase: 'build', until: s.day + EXPO_BUILD, rivals: [], host: best.c, city: expoCity(s, best.c) };
    if (best.c === p || !x.mine) s.events.push({ type: 'expo', how: best.c === p ? 'won' : 'host', c: best.c, city: s.expo.city });
  } else if (x.phase === 'build') {
    x.phase = 'open'; x.until = s.day + EXPO_OPEN;
    const h = x.host!;
    s.cities[x.city!].expo = s.day;
    for (const k of s.countries) if (k.alive && k.id !== h && !atWar(s, h, k.id)) addRelation(s, h, k.id, EXPO_REL + (x.guest && k.id === p ? PAVILION_REL : 0));
    learn(s, h, EXPO_LEARN);
    if (x.guest && p >= 0) learn(s, p, PAVILION_LEARN);
    s.events.push({ type: 'expo', how: 'open', c: h, city: x.city });
  } else { s.events.push({ type: 'expo', how: 'close', c: x.host!, city: x.city }); finish(s); }
}
/** Der Rat: das kleinste Gebot mit der besten Aussicht je Goldstück, sofern sie gut genug ist. */
export function expoCounsel(s: GameState): { tier: number; cost: number; chance: number } | null {
  let best: { tier: number; cost: number; chance: number } | null = null, top = 0;
  for (const tier of [0, 1, 2]) {
    if (expoBlock(s, tier) !== '') continue;
    const chance = expoChance(s, tier), v = chance * (30 - EXPO_COST[tier]); // so viele Tage Einkommen ist die Ausstellung mit allem, was bleibt, etwa wert
    if (chance >= 0.3 && v > top) { top = v; best = { tier, cost: expoCost(s, tier), chance }; }
  }
  return best;
}
