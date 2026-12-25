// KI für die erweiterten Systeme: Truppengattungen, Stadtausbau, Generäle, Staatskurs, Handel, Luftwaffe, Geheimdienst.
// Jede Entscheidung hängt an einer kleinen Chance je Nachdenken (alle 5 Tage), damit die KI billig und unberechenbar bleibt.

import { canRecruitKind, recruit, recruitCost } from '../../src/sim/actions';
import { buildBlock, buildCost, buildInCity, citiesOf, harborCell, MAX_LEVEL, resPrice } from '../../src/sim/cities';
import { canPropose, propose } from '../../src/sim/council';
import { relation } from '../../src/sim/diplomacy';
import { cellDistance } from '../../src/sim/grid';
import { WONDERS } from '../../src/sim/mods';
import { canCourse, setCourse, setDraft, setTax } from '../../src/sim/realm';
import { rand } from '../../src/sim/rng';
import { canSpy, SPY_OPS, spyCost, startSpy } from '../../src/sim/spy';
import { buyWeapon, strike, strikeBlock, weaponBlock, weaponCost } from '../../src/sim/strikes';
import { hasTech } from '../../src/sim/tech';
import { goodsBlock, makeDeal, makePact, pactBlock, pactSlots, pactsOf, surplus } from '../../src/sim/trade';
import { appoint, canAppoint, generalCost } from '../../src/sim/units';
import { startWonder, wonderBlock, wonderCost } from '../../src/sim/wonders';
import { NONE, type BuildingId, type CourseId, type GameState, type Res, type StrikeKind, type UnitKind } from '../../src/sim/types';

/** Welche Gattung stellt die KI als Nächstes auf? Ein Gemisch, das Öl und Eisen nicht überfordert. */
export function aiUnitKind(s: GameState, c: number): UnitKind {
  const st = s.stats[c], k = st.kinds ?? {}, land = st.armies - (k.fleet ?? 0);
  if (land < 2) return 'inf';
  const rich = s.countries[c].treasury > recruitCost(s, c) * 4;
  if (rich && canRecruitKind(s, c, 'tank') && (k.tank ?? 0) * 3 < land && surplus(s, c, 1) >= 0) return 'tank';
  if (rich && canRecruitKind(s, c, 'art') && (k.art ?? 0) * 4 < land) return 'art';
  if (canRecruitKind(s, c, 'mtn') && (k.mtn ?? 0) * 5 < land) return 'mtn';
  return 'inf';
}

export function aiExtra(s: GameState, id: number, enemies: number[]): void {
  const c = s.countries[id], st = s.stats[id], inc = Math.max(0.05, st.income);
  const war = enemies.length > 0, days = c.treasury / inc; // Schatz in Tagen Einkommen

  // Staat
  if (rand(s) < 0.05) {
    const stab = c.stab ?? 60;
    const tax = stab < 35 ? -1 : (c.treasury < 0 || war) && stab > 55 ? 1 : stab < 50 ? Math.min(0, c.tax ?? 0) : 0;
    if (tax !== (c.tax ?? 0)) setTax(s, id, tax);
    else setDraft(s, id, war && c.manpower < st.manpowerCap * 0.15 && stab > 45 ? 1 : 0);
  }
  if (rand(s) < 0.004) {
    const stab = c.stab ?? 60;
    const want: CourseId = stab < 40 ? 'welfare' : c.aggression > 0.8 ? 'expansion' : c.aggression > 0.6 ? 'military' : c.dev > 30 ? 'science' : c.aggression < 0.35 ? 'isolation' : 'trade';
    if (canCourse(s, id, want)) setCourse(s, id, want);
  }
  c.resBudget = days > 260 ? 2 : days > 110 ? 1 : days < 40 ? 0 : c.resBudget ?? 0;

  // Generäle
  if (days > 50 && rand(s) < 0.1) {
    const best = s.armies.filter((a) => a.owner === id && !a.gen && a.kind !== 'fleet').sort((a, b) => b.strength - a.strength || a.id - b.id)[0];
    if (best && c.treasury > 2 * generalCost(s, id) && canAppoint(s, id, best.id)) appoint(s, id, best.id);
  }

  // Städte
  if (!war || days > 200) {
    if (rand(s) < 0.12 && days > 60) aiBuild(s, id);
    if (rand(s) < 0.01 && c.treasury > 1.6 * wonderCost(s, id)) {
      const w = WONDERS.find((x) => wonderBlock(s, id, x.id) === '');
      if (w) startWonder(s, id, w.id);
    }
  }

  // Handel
  if (rand(s) < 0.12) {
    for (const r of [0, 1, 2, 3] as Res[]) {
      if (surplus(s, id, r) >= (r === 3 ? 1 : 0) || (r === 3 && days < 100) || resPrice(s, r) > 0.07 * inc) continue;
      const from = seller(s, id, r);
      if (from >= 0) makeDeal(s, id, from, r, false);
      break;
    }
  }
  if (rand(s) < 0.02 && pactsOf(s, id).length < pactSlots(s, id)) {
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

function aiBuild(s: GameState, id: number): void {
  const list = citiesOf(s, id), c = s.countries[id];
  if (!list.length) return;
  const r = rand(s);
  const want: BuildingId = r < 0.35 ? 'factory' : r < 0.55 ? 'university' : r < 0.7 ? 'barracks' : r < 0.85 ? 'port' : r < 0.95 ? 'fort' : 'airbase';
  // Festungen gehören an die größten Städte, alles andere dorthin, wo noch am wenigsten steht
  let best = -1, bs = Infinity;
  for (const i of list) {
    const x = s.cities![i], lvl = x.b[want] ?? 0;
    if (lvl >= MAX_LEVEL || buildBlock(s, id, i, want) !== '') continue;
    const v = want === 'fort' || want === 'airbase' ? -x.pop + lvl * 3000 : lvl * 1e5 - x.pop;
    if (v < bs) { bs = v; best = i; }
  }
  if (best >= 0 && c.treasury > 2 * buildCost(s, id, best, want)) buildInCity(s, id, best, want);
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
