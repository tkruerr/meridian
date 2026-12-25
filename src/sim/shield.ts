// Überleben als kleines Land: eine Schutzmacht bezahlen oder sich für neutral erklären.
// Schutz ist eine Garantie (siehe diplomacy.ts) gegen einen täglichen Anteil am Einkommen: Wer dich angreift, bekommt es
// auch mit der Schutzmacht zu tun, und die KI rechnet deren Stärke vor einem Angriff mit.
// Neutrale verteidigen sich besser und handeln mehr, dürfen aber weder Krieg erklären noch Bündnisse schließen.

import { power } from './ai-diplomacy';
import { ENVOY_RANGE, MAX_GUARANTEES } from './balance';
import { alliesOf, guaranteedBy, guarantees, linked, relation, vassalsOf } from './diplomacy';
import { cellDistance } from './grid';
import { atWar, enemiesOf, updateStats } from './state';
import type { GameState } from './types';

export const SHIELD_FEE = 0.08; // Anteil am Einkommen je Schutzmacht
export const SHIELD_MAX = 2;
export const SHIELD_REL = 5;
export const SHIELD_RATIO = 2; // so viel stärker muss die Schutzmacht sein
export const SHIELD_BREAK_REL = -10;
export const SHIELD_ADVANCE = 60; // so viele Tage Schutzgeld muss die Kasse zu Beginn hergeben
export const SHIELD_DEBT = 20; // Schulden in Tagen Einkommen, ab denen der Schutz endet
export const NEUTRAL_DAYS = 365; // so lange bindet die Erklärung, danach ebenso lange keine neue

export const isNeutral = (s: GameState, c: number): boolean => s.countries[c]?.neutral !== undefined;

export type NeutralBlock = '' | 'war' | 'bound' | 'wait';
/** Warum sich die Neutralität gerade nicht erklären (on) oder beenden lässt; '' = geht. */
export function neutralBlock(s: GameState, c: number, on: boolean): NeutralBlock {
  const k = s.countries[c];
  if (!on) return k.neutral !== undefined && s.day - k.neutral < NEUTRAL_DAYS ? 'wait' : '';
  if (enemiesOf(s, c).length) return 'war';
  if (k.overlord >= 0 || alliesOf(s, c).length || vassalsOf(s, c).length || guaranteedBy(s, c).length) return 'bound';
  return (k.nextNeutral ?? 0) > s.day ? 'wait' : '';
}
export function setNeutral(s: GameState, c: number, on: boolean): boolean {
  const k = s.countries[c];
  if (!s.cities || on === isNeutral(s, c) || neutralBlock(s, c, on) !== '') return false;
  if (on) k.neutral = s.day;
  else { delete k.neutral; k.nextNeutral = s.day + NEUTRAL_DAYS; }
  s.events.push({ type: 'neutral', country: c, on });
  updateStats(s);
  return true;
}

export type ShieldWhy = 'ok' | 'impossible' | 'full' | 'weak' | 'far' | 'relation' | 'busy' | 'poor';
/** Würde `by` das Land `c` gegen Bezahlung schützen? */
export function shieldAnswer(s: GameState, c: number, by: number): ShieldWhy {
  const a = s.countries[c], b = s.countries[by];
  if (!s.cities || !a || !b || c === by || !a.alive || !b.alive || a.overlord >= 0 || b.overlord >= 0 || atWar(s, c, by) || linked(s, c, by) || guarantees(s, by, c) || isNeutral(s, by)) return 'impossible';
  if (shieldsOf(s, c).length >= SHIELD_MAX) return 'full';
  if (power(s, by) < SHIELD_RATIO * power(s, c)) return 'weak';
  if (!s.stats[c].neighbors.includes(by) && cellDistance(a.capital, b.capital, s.W) > ENVOY_RANGE) return 'far';
  if (relation(s, c, by) < SHIELD_REL) return 'relation';
  // Wer schon im Krieg steht oder genug Schützlinge hat, übernimmt keine weiteren
  return enemiesOf(s, by).length || guaranteedBy(s, by).length >= MAX_GUARANTEES || enemiesOf(s, c).length ? 'busy' : a.treasury < shieldCost(s, c) * SHIELD_ADVANCE ? 'poor' : 'ok';
}
export const shieldsOf = (s: GameState, c: number): number[] => (s.guarantees ?? []).filter((g) => g.of === c && g.fee && s.countries[g.by].alive).map((g) => g.by);
export function buyShield(s: GameState, c: number, by: number): boolean {
  if (shieldAnswer(s, c, by) !== 'ok') return false;
  (s.guarantees ??= []).push({ by, of: c, since: s.day, fee: SHIELD_FEE });
  s.events.push({ type: 'guarantee', by, of: c, on: true });
  return true;
}
export function endShield(s: GameState, c: number, by: number): boolean {
  const n = s.guarantees?.length ?? 0;
  s.guarantees = (s.guarantees ?? []).filter((g) => !(g.by === by && g.of === c && g.fee));
  if (s.guarantees.length === n) return false;
  s.events.push({ type: 'guarantee', by, of: c, on: false });
  return true;
}
export const shieldCost = (s: GameState, c: number): number => Math.max(0, s.stats[c].income) * SHIELD_FEE;

/** Mögliche Schutzmächte in Reichweite, die stärksten Zusagen zuerst. */
export function shieldOffers(s: GameState, c: number): { id: number; why: ShieldWhy }[] {
  return s.countries.map((k) => ({ id: k.id, why: shieldAnswer(s, c, k.id) }))
    .filter((x) => x.why === 'ok' || x.why === 'relation' || x.why === 'busy' || x.why === 'poor')
    .sort((a, b) => Number(b.why === 'ok') - Number(a.why === 'ok') || power(s, b.id) - power(s, a.id) || a.id - b.id);
}

/** Täglich: Schutzgeld zahlen. Zerstrittene, Bankrotte und Vasallen verlieren den Schutz. */
export function shieldStep(s: GameState): void {
  for (const k of s.countries) if (k.neutral !== undefined && (!k.alive || k.overlord >= 0)) delete k.neutral;
  for (const g of [...(s.guarantees ?? [])]) {
    if (!g.fee) continue;
    const c = s.countries[g.of], by = s.countries[g.by];
    if ((g.until ?? Infinity) <= s.day || !c.alive || !by.alive || c.overlord >= 0 || by.overlord >= 0 || atWar(s, g.of, g.by) || c.treasury < -SHIELD_DEBT * Math.max(0.01, s.stats[g.of].income) || relation(s, g.of, g.by) < SHIELD_BREAK_REL) { endShield(s, g.of, g.by); continue; }
    const pay = Math.max(0, s.stats[g.of].income) * g.fee;
    c.treasury -= pay;
    by.treasury += pay;
  }
}
