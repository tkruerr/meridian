// KI für die erweiterten Systeme: Generäle, Handel, Flotte, Luftwaffe, Geheimdienst (Haushalt siehe ai-economy.ts).
// Jede Entscheidung hängt an einer kleinen Chance je Nachdenken (alle 5 Tage), damit die KI billig und unberechenbar bleibt.

import { recruit, recruitCost } from './actions';
import { citiesOf, harborCell, resPrice } from './cities';
import { canPropose, propose } from './council';
import { relation } from './diplomacy';
import { cellDistance } from './grid';
import { rand } from './rng';
import { canSpy, SPY_OPS, spyCost, startSpy } from './spy';
import { buyWeapon, strike, strikeBlock, weaponBlock, weaponCost } from './strikes';
import { hasTech } from './tech';
import { goodsBlock, makeDeal, makePact, pactBlock, pactSlots, pactsOf, surplus } from './trade';
import { appoint, canAppoint, generalCost } from './units';
import { NONE, type GameState, type Res, type StrikeKind } from './types';

export function aiExtra(s: GameState, id: number, enemies: number[]): void {
  const c = s.countries[id], st = s.stats[id], inc = Math.max(0.05, st.income);
  const war = enemies.length > 0, days = c.treasury / inc; // Schatz in Tagen Einkommen

  // Generäle
  if (days > 50 && rand(s) < 0.1) {
    const best = s.armies.filter((a) => a.owner === id && !a.gen && a.kind !== 'fleet').sort((a, b) => b.strength - a.strength || a.id - b.id)[0];
    if (best && c.treasury > 2 * generalCost(s, id) && canAppoint(s, id, best.id)) appoint(s, id, best.id);
  }

  // Handel
  if (rand(s) < 0.3) {
    for (const r of [0, 1, 2, 3] as Res[]) {
      if (surplus(s, id, r) >= (r === 3 ? 1 : 0) || (r === 3 && days < 100) || resPrice(s, r) > 0.07 * inc) continue;
      const from = seller(s, id, r);
      if (from >= 0) makeDeal(s, id, from, r, false);
      break;
    }
  }
  if (rand(s) < 0.1 && pactsOf(s, id).length < pactSlots(s, id)) {
    let best = -1, bs = -Infinity;
    for (const o of s.countries) {
      if (o.id === s.player || !o.alive || pactBlock(s, id, o.id) !== '') continue;
      const v = relation(s, id, o.id) + 12 * Math.log10(1 + s.stats[o.id].income);
      if (v > bs) { bs = v; best = o.id; }
    }
    if (best >= 0) makePact(s, id, best);
  }

  // Flotte: Küstenländer mit etwas Geld halten ein bis vier Verbände
  if (rand(s) < 0.03 && hasTech(s, id, 'navy') && days > 90) {
    const want = Math.min(4, Math.floor(citiesOf(s, id).filter((i) => harborCell(s, i) >= 0).length / 2));
    if ((st.kinds?.fleet ?? 0) < want && c.treasury > 2 * recruitCost(s, id, 20000, 'fleet')) recruit(s, id, false, 'fleet');
  }

  // Waffen und Schläge
  if (rand(s) < 0.06) {
    for (const k of ['air', 'missile', 'nuke'] as StrikeKind[]) {
      if (k === 'nuke' && c.aggression < 0.55) continue;
      if (weaponBlock(s, id, k) === '' && c.treasury > weaponCost(s, id, k) * (war ? 1.5 : 3) && (k !== 'missile' || (c.missiles ?? 0) < 2 || war)) { buyWeapon(s, id, k); break; }
    }
  }
  if (war) aiStrikes(s, id, enemies);

  // Geheimdienst und Weltrat
  if (rand(s) < 0.006 && c.treasury > 5 * spyCost(s, id)) {
    let t = -1, worst = -25;
    for (const n of st.neighbors) if (s.countries[n].alive && relation(s, id, n) < worst) { worst = relation(s, id, n); t = n; }
    if (t >= 0 && canSpy(s, id, t)) startSpy(s, id, t, SPY_OPS[Math.floor(rand(s) * SPY_OPS.length)]);
  }
  if (rand(s) < 0.0004 && !s.council) {
    const foe = st.neighbors.find((n) => s.countries[n].threat > 30 && relation(s, id, n) < -30);
    if (foe !== undefined && canPropose(s, id, 'sanction', foe)) propose(s, id, 'sanction', foe);
  }
}

function seller(s: GameState, id: number, r: Res): number {
  let best = -1, bs = -Infinity;
  for (const o of s.countries) {
    if (o.id === id || !o.alive || goodsBlock(s, o.id, id, r, false) !== '') continue;
    if (o.id === s.player && surplus(s, o.id, r) < 2) continue; // dem Spieler bleibt immer eine Einheit Reserve
    const v = relation(s, id, o.id);
    if (v > bs) { bs = v; best = o.id; }
  }
  return best;
}

function aiStrikes(s: GameState, id: number, enemies: number[]): void {
  const c = s.countries[id];
  // Atomwaffen nur als Vergeltung
  if (c.nukes && c.nukedBy !== undefined && enemies.includes(c.nukedBy)) {
    if (strike(s, id, 'nuke', s.countries[c.nukedBy].capital)) { delete c.nukedBy; return; }
  }
  const kinds: StrikeKind[] = [];
  if (c.air && (c.airReady ?? 0) <= s.day) kinds.push('air');
  if (c.missiles && (c.msReady ?? 0) <= s.day) kinds.push('missile');
  if (!kinds.length || rand(s) > 0.5) return;
  let best = -1, bs = -Infinity;
  for (const a of s.armies) {
    if (!enemies.includes(a.owner)) continue;
    const near = s.owner[a.cell] === id ? 40 : 0;
    const v = a.strength / 1000 + near + (a.battle ? 25 : 0) - cellDistance(a.cell, c.capital, s.W) * 0.3;
    if (v > bs && s.owner[a.cell] !== NONE) { bs = v; best = a.cell; }
  }
  if (best < 0) best = s.countries[enemies[0]].capital;
  for (const k of kinds) if (strikeBlock(s, id, k, best) === '') { strike(s, id, k, best); return; }
}
