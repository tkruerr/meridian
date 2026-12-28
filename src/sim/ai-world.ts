// KI für die erweiterten Systeme: Generäle, Handel, Flotte, Luftwaffe, Geheimdienst (Haushalt siehe ai-economy.ts).
// Jede Entscheidung hängt an einer kleinen Chance je Nachdenken (alle 5 Tage), damit die KI billig und unberechenbar bleibt.

import { STYLES, styleOf } from './ai-style';
import { recruit, recruitCost, warScore } from './actions';
import { aiCareer, wanted } from './career';
import { citiesOf, harborCell, resPrice } from './cities';
import { canPropose, propose } from './council';
import { relation } from './diplomacy';
import { cellDistance } from './grid';
import { rand } from './rng';
import { canSpy, spyChance, spyCost, startSpy } from './spy';
import { buyWeapon, strike, strikeBlock, weaponBlock, weaponCost } from './strikes';
import { findWar } from './state';
import { hasTech } from './tech';
import { growMine } from './mine';
import { goodsBlock, makeDeal, makePact, pactBlock, pactSlots, pactsOf, surplus } from './trade';
import { appoint, canAppoint, generalCost } from './units';
import { type GameState, type Res, type SpyOp, type StrikeKind } from './types';

export function aiExtra(s: GameState, id: number, enemies: number[]): void {
  const c = s.countries[id], st = s.stats[id], inc = Math.max(0.05, st.income);
  const war = enemies.length > 0, days = c.treasury / inc; // Schatz in Tagen Einkommen

  // Generäle: Begabungen nach Lage und Wesen
  const press = war ? enemies.reduce((v, e) => v + warScore(s, findWar(s, id, e)!, id), 0) >= 0 : c.aggression >= 0.5;
  if (days > 50 && rand(s) < 0.1) {
    const best = s.armies.filter((a) => a.owner === id && !a.gen && a.kind !== 'fleet').sort((a, b) => b.strength - a.strength || a.id - b.id)[0];
    if (best && c.treasury > 2 * generalCost(s, id) && canAppoint(s, id, best.id)) appoint(s, id, best.id, wanted(press)[rand(s) < 0.5 ? 0 : 1 + Math.floor(rand(s) * 4)]);
  }
  if (war) aiCareer(s, id, press);

  // Handel
  if (rand(s) < 0.3) {
    for (const r of [0, 1, 2, 3] as Res[]) {
      if (surplus(s, id, r) >= (r === 3 ? 1 : 0) || (r === 3 && days < 100)) continue;
      const dear = resPrice(s, r) > (r === 0 ? 0.15 : 0.07) * (days > MINE_KEEP ? 3 : 1) * inc; // Hunger kostet mehr als das Korn, und eine volle Kasse darf helfen
      const from = dear ? -1 : seller(s, id, r);
      // Zu teuer oder niemand verkauft: Wer Geld hat, baut wie der Spieler das eigene Vorkommen aus. Geht beides nicht, ist der nächste Rohstoff dran
      if (from >= 0 ? makeDeal(s, id, from, r, false) : r !== 3 && !war && days > MINE_KEEP && growMine(s, id, r)) break;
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
  if (rand(s) < (war ? 0.2 : 0.06)) {
    for (const k of ['air', 'missile', 'nuke'] as StrikeKind[]) {
      if (k === 'nuke' && c.aggression < 0.55) continue;
      if (weaponBlock(s, id, k) === '' && c.treasury > weaponCost(s, id, k) * (war ? 1.5 : 3) && (k !== 'missile' || (c.missiles ?? 0) < 2 || war)) { buyWeapon(s, id, k); break; }
    }
  }
  if (war) aiStrikes(s, id, enemies);

  // Geheimdienst und Weltrat
  if (rand(s) < 0.004 * STYLES[styleOf(s, id)].spy && c.treasury > 4 * spyCost(s, id)) espionage(s, id, enemies);
  if (rand(s) < 0.0004 && !s.council) {
    const foe = st.neighbors.find((n) => s.countries[n].threat > 30 && relation(s, id, n) < -30);
    if (foe !== undefined && canPropose(s, id, 'sanction', foe)) propose(s, id, 'sanction', foe);
  }
}

const MINE_KEEP = 60; // ab so vielen Tagen Einkommen kauft ein Land auch teuer ein oder baut ein Vorkommen aus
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
  if (!kinds.length) return;
  // Wert eines Ziels: alle Truppen im Umkreis des Einschlags, mehr bei laufender Schlacht und auf eigenem Boden
  const foes = s.armies.filter((a) => enemies.includes(a.owner) && a.kind !== 'fleet');
  const list = foes.map((a) => {
    let men = 0;
    for (const b of foes) if (cellDistance(a.cell, b.cell, s.W) < 2) men += b.strength;
    return { cell: a.cell, v: men * (a.battle ? 1.6 : 1) * (s.core[a.cell] === id ? 1.5 : 1) };
  }).sort((a, b) => b.v - a.v || a.cell - b.cell);
  for (const e of enemies) list.push({ cell: s.countries[e].capital, v: 0 });
  for (const k of kinds) {
    // Raketen sind teuer: nur auf lohnende Ziele; Geschwader fliegen, sobald sie bereit sind
    const x = list.slice(0, 12).concat(list.slice(-enemies.length)).find((y) => (k === 'air' || y.v > 8000) && strikeBlock(s, id, k, y.cell) === '');
    if (x) { strike(s, id, k, x.cell); return; }
  }
}

/** Im Krieg den Gegner schwächen, sonst dem verhasstesten Nachbarn schaden oder von Fortgeschrittenen Technik stehlen. */
function espionage(s: GameState, id: number, enemies: number[]): void {
  let t = -1, op: SpyOp = 'unrest';
  if (enemies.length) { t = enemies[Math.floor(rand(s) * enemies.length)]; op = rand(s) < 0.5 ? 'unrest' : 'sabotage'; }
  else {
    const has = s.countries[id].techs?.length ?? 0;
    let best = 0;
    for (const o of s.countries) {
      const r = relation(s, id, o.id), near = s.stats[id].neighbors.includes(o.id);
      if (o.id === id || !o.alive || r > (near ? 10 : 0) || (o.id === s.player && r > -20)) continue;
      const lead = (o.techs?.length ?? 0) - has, steal = lead > 1 ? lead * spyChance(s, id, o.id) * (1 - r / 100) : 0;
      const harm = o.id === s.countries[id].rival ? 2 - r / 20 : near && r < -25 ? -r / 20 : 0;
      if (Math.max(steal, harm) > best) { best = Math.max(steal, harm); t = o.id; op = steal >= harm ? 'steal' : o.threat > 20 ? 'smear' : rand(s) < 0.5 ? 'unrest' : 'sabotage'; }
    }
  }
  if (t >= 0 && canSpy(s, id, t)) startSpy(s, id, t, op);
}
