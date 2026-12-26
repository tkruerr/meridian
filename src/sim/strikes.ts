// Fernschläge: Luftgeschwader, Raketen und Atomwaffen.

import { ARMY_SIZE, MIN_ARMY, RECRUIT_COST_PER_1000 } from './balance';
import { baseCells } from './base';
import { heatUp } from './cold';
import { cityAt, damageCity } from './cities';
import { bump } from './counters';
import { addRelation, addThreat } from './diplomacy';
import { cellDistance, neighbor } from './grid';
import { mods } from './mods';
import { addStab } from './realm';
import { salvoHold } from './salvo';
import { rand } from './rng';
import { atWar } from './state';
import { hasTech } from './tech';
import { NONE, type GameState, type StrikeKind } from './types';

export const AIR_RANGE = 32; // Zellen (≈ 1400 km) von einem Flugplatz
export const AIR_RANGE_CAPITAL = 16;
export const MISSILE_RANGE = 120;
export const AIR_COOLDOWN = 14;
export const MISSILE_COOLDOWN = 7;
export const NUKE_RADIUS = 2;
export const MISSILE_MAX = 6;
export const NUKE_MAX = 5;

const unitGold = (s: GameState, c: number) => (ARMY_SIZE / 1000) * RECRUIT_COST_PER_1000 * s.countries[c].costFactor;
export function airCap(s: GameState, c: number): number {
  let n = 1;
  for (const x of s.cities ?? []) if (s.owner[x.cell] === c) n += x.b.airbase ?? 0;
  return Math.min(12, n);
}
export type WeaponBlock = '' | 'tech' | 'max' | 'gold' | 'ban';
export function weaponCost(s: GameState, c: number, k: StrikeKind): number {
  const inc = Math.max(0.05, s.stats[c].income);
  return k === 'air' ? unitGold(s, c) * 1.5 + inc * 6 : k === 'missile' ? unitGold(s, c) * 0.5 + inc * 10 : unitGold(s, c) * 3 + inc * 120;
}
export function weaponBlock(s: GameState, c: number, k: StrikeKind): WeaponBlock {
  const x = s.countries[c];
  if (!hasTech(s, c, k === 'air' ? 'flight' : k === 'missile' ? 'missiles' : 'nuclear')) return 'tech';
  if (k === 'nuke' && (s.resolutions ?? []).some((r) => r.kind === 'nonuke')) return 'ban';
  if (k === 'air' ? (x.air ?? 0) >= airCap(s, c) : k === 'missile' ? (x.missiles ?? 0) >= MISSILE_MAX : (x.nukes ?? 0) >= NUKE_MAX) return 'max';
  return x.treasury < weaponCost(s, c, k) ? 'gold' : '';
}
export function buyWeapon(s: GameState, c: number, k: StrikeKind): boolean {
  if (weaponBlock(s, c, k) !== '') return false;
  const x = s.countries[c];
  x.treasury -= weaponCost(s, c, k);
  if (k === 'air') x.air = (x.air ?? 0) + 1;
  else if (k === 'missile') x.missiles = (x.missiles ?? 0) + 1;
  else x.nukes = (x.nukes ?? 0) + 1;
  return true;
}

export type StrikeBlock = '' | 'none' | 'wait' | 'range' | 'peace';
export function strikeBlock(s: GameState, c: number, k: StrikeKind, cell: number): StrikeBlock {
  const x = s.countries[c];
  if (!(k === 'air' ? x.air : k === 'missile' ? x.missiles : x.nukes)) return 'none';
  if (((k === 'air' ? x.airReady : x.msReady) ?? 0) > s.day) return 'wait';
  if (strikeVictim(s, c, cell) < 0) return 'peace';
  if (k === 'nuke') return '';
  if (cellDistance(x.capital, cell, s.W) <= (k === 'missile' ? MISSILE_RANGE : AIR_RANGE_CAPITAL)) return '';
  for (const y of s.cities ?? []) if ((k === 'missile' || y.b.airbase) && s.owner[y.cell] === c && cellDistance(y.cell, cell, s.W) <= (k === 'missile' ? MISSILE_RANGE : AIR_RANGE)) return '';
  for (const y of baseCells(s, c)) if (cellDistance(y, cell, s.W) <= (k === 'missile' ? MISSILE_RANGE : AIR_RANGE)) return '';
  return 'range';
}
/** Wen träfe ein Schlag auf diese Zelle? Feindliches Land oder eine feindliche Armee; -1: niemanden. */
export function strikeVictim(s: GameState, c: number, cell: number): number {
  const o = s.owner[cell];
  if (o !== NONE && atWar(s, c, o)) return o;
  for (const a of s.armies) if (atWar(s, c, a.owner) && cellDistance(a.cell, cell, s.W) < 2) return a.owner;
  return -1;
}

export const MISSILE_FORCE = 0.2;
/** Einschlag mit Wirkung `force`: Truppen, Städte und Kasse. Liefert die Verluste. raze: beschädigt auch Städte. */
export function strikeHit(s: GameState, c: number, v: number, k: StrikeKind, cell: number, force: number, raze = true): number {
  const y = s.countries[v], r = k === 'nuke' ? NUKE_RADIUS : 1;
  let lost = 0;
  for (const a of s.armies) {
    if (!atWar(s, c, a.owner) || cellDistance(a.cell, cell, s.W) >= r + 1) continue;
    const d = a.strength * force;
    a.strength -= d; lost += d;
    a.morale = Math.max(0, a.morale - (k === 'nuke' ? 0.8 : 0.15));
  }
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const i = neighbor(cell, dx, dy, s.W, s.H);
    if (i < 0 || s.terrain[i] === 0) continue;
    const city = cityAt(s, i), o = s.owner[i];
    const hit = o === v || (o !== NONE && atWar(s, c, o));
    if (!hit && k !== 'nuke') continue;
    if (city >= 0 && raze) {
      if (k === 'nuke') { s.cities![city].b = {}; delete s.cities![city].job; }
      else if (k === 'missile' || rand(s) < force * 2) damageCity(s.cities![city]);
    }
    if (k === 'nuke') { s.pop[i] *= 0.4; s.cellIncome[i] *= 0.3; }
  }
  if (k !== 'nuke' && s.owner[cell] === v) y.treasury -= Math.max(0, Math.min(y.treasury * 0.1, s.stats[v].income * 4));
  s.armies = s.armies.filter((a) => {
    if (a.strength >= MIN_ARMY) return true;
    s.events.push({ type: 'armyDestroyed', owner: a.owner, armyId: a.id });
    return false;
  });
  return lost;
}
export function strike(s: GameState, c: number, k: StrikeKind, cell: number): boolean {
  if (strikeBlock(s, c, k, cell) !== '') return false;
  const x = s.countries[c], v = strikeVictim(s, c, cell), y = s.countries[v];
  let shot = false, force: number;
  if (k === 'air') {
    const wings = x.air ?? 0, foe = (y.air ?? 0) * (1 + mods(s, v).air);
    x.airReady = s.day + AIR_COOLDOWN;
    const mine = wings * (1 + mods(s, c).air);
    const cover = foe / (foe + mine); // Anteil, den die Abwehr abfängt
    force = Math.min(0.24, 0.04 + 0.03 * mine) * (1 - 0.7 * cover);
    if (rand(s) < 0.06 + 0.4 * cover) { x.air = wings - 1; shot = true; }
    if ((y.air ?? 0) > 0 && rand(s) < 0.3 * (1 - cover)) y.air = y.air! - 1;
  } else {
    if (k === 'missile') x.missiles = x.missiles! - 1; else x.nukes = x.nukes! - 1;
    x.msReady = s.day + (k === 'missile' ? MISSILE_COOLDOWN : 30);
    if (k === 'missile' && salvoHold(s, c, v, cell)) { heatUp(s, 8); return true; } // der Spieler wehrt selbst ab (salvo.ts)
    shot = rand(s) < Math.min(0.8, mods(s, v).shield);
    force = shot ? 0 : k === 'missile' ? MISSILE_FORCE : 0.85;
  }
  const lost = force > 0 ? strikeHit(s, c, v, k, cell, force) : 0;
  if (c === s.player) bump(s, k);
  heatUp(s, k === 'nuke' ? 40 : k === 'missile' ? 8 : 2);
  s.events.push({ type: 'strike', kind: k, by: c, on: v, cell, lost: Math.round(lost), shot });
  if (k === 'nuke') {
    // Die Welt wendet sich ab
    y.nukedBy = c;
    if (!shot) addStab(s, v, -20);
    addStab(s, c, -10);
    addThreat(s, c, 60);
    for (const o of s.countries) if (o.alive && o.id !== c) addRelation(s, c, o.id, o.id === v ? -100 : -35);
    if ((s.resolutions ?? []).every((q) => q.kind !== 'sanction' || q.target !== c)) {
      (s.resolutions ??= []).push({ kind: 'sanction', target: c, until: s.day + 730 });
      s.events.push({ type: 'resolution', kind: 'sanction', target: c, passed: true, yes: 1 });
    }
  }
  return true;
}
