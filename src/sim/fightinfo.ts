// Auskunft über ein laufendes Gefecht: Verluste am Tag, wer zuerst weicht und warum. Ändert nichts am Spielstand;
// tests/fightinfo.test.ts vergleicht sie mit battleStep, damit beide nicht auseinanderlaufen.

import { DAMAGE_RATE, DEFENDER_BONUS, FLANK_BONUS, LANDING_PENALTY, MORALE_LOSS_FACTOR, RETREAT_DAMAGE } from './balance';
import { landed } from './beach';
import { digCover, routMorale, STANCES } from './front';
import { frostCover, frostHit } from './frost';
import { DIRS8, neighbor } from './grid';
import { loreBonus } from './legend';
import { atWar, isCore } from './state';
import { stormHit } from './storm';
import type { Army, GameState } from './types';
import { attackFactor, COMBINED_ARMS, damageTaken, genBonus, isFleet, matchup, RELIEF_DEF } from './units';
import { FORT_COVER, hasOtherArm, nearFort } from './war';
import { wallCover } from './wall';

export type FightWhy = 'men' | 'tech' | 'morale' | 'home' | 'land' | 'weather' | 'arms' | 'supply' | 'stance' | 'dig' | 'relief' | 'fort' | 'flank' | 'match' | 'lead';
export interface FightInfo {
  /** Verluste der gewählten Armeen und die Verluste, die sie dem Gegner zufügen, je Tag. */
  take: number; deal: number;
  /** Tage, bis die Moral der einen oder anderen Seite bricht, wenn alles so bleibt. */
  own: number; foe: number;
  /** Was den Ausschlag gibt: über 1 spricht es für uns, unter 1 dagegen. */
  why: { k: FightWhy; v: number }[];
}

type Parts = Partial<Record<FightWhy, number>>;
const reliefTaken = (s: GameState, a: Army) => (s.relief && a.kind !== 'fleet' ? 1 - RELIEF_DEF[s.relief[a.cell]] * (a.kind === 'mtn' && s.relief[a.cell] === 1 ? 1.6 : 1) : 1);

export function fightInfo(s: GameState, ids: Set<number>): FightInfo | null {
  const ours = s.armies.filter((a) => ids.has(a.id) && a.battle && !a.retreating && a.strength > 0);
  if (!ours.length) return null;
  const byCell = new Map<number, Army[]>();
  for (const a of s.armies) { const l = byCell.get(a.cell); if (l) l.push(a); else byCell.set(a.cell, [a]); }
  const foesOf = (a: Army): Army[] => {
    const out: Army[] = [];
    for (let k = -1; k < DIRS8.length; k++) {
      const c = k < 0 ? a.cell : neighbor(a.cell, DIRS8[k][0], DIRS8[k][1], s.W, s.H);
      if (c >= 0) for (const b of byCell.get(c) ?? []) if (b.owner !== a.owner && atWar(s, a.owner, b.owner)) out.push(b);
    }
    return out;
  };
  const near = new Map<Army, Army[]>(), foes = (a: Army): Army[] => { let l = near.get(a); if (!l) near.set(a, (l = foesOf(a))); return l; };
  const theirs = [...new Set(ours.flatMap(foes))];
  if (!theirs.length) return null;
  const hit = (a: Army): Parts => {
    const supply = 0.5 + 0.5 * (a.sup ?? 1), stance = a.stance ? STANCES[a.stance].atk : 1;
    return {
      men: a.strength, tech: s.countries[a.owner].tech, morale: 0.4 + 0.6 * a.morale, home: isCore(s, a.cell, a.owner) ? DEFENDER_BONUS : 1,
      land: s.terrain[a.cell] === 0 && !isFleet(a) && !landed(s, a) ? LANDING_PENALTY : 1, weather: frostHit(s, a) * stormHit(s, a),
      arms: hasOtherArm(s, a, byCell) ? 1 + COMBINED_ARMS : 1, supply, stance, lead: attackFactor(s, a) / (supply * stance),
    };
  };
  const taken = (a: Army): Parts => {
    const dirs = new Set(foes(a).filter((f) => !f.retreating).map((f) => f.cell)).size || 1;
    const stance = a.stance ? STANCES[a.stance].taken : 1, dig = 1 - digCover(a), relief = reliefTaken(s, a);
    return { stance, dig, relief, weather: frostCover(s, a), fort: (1 - FORT_COVER * nearFort(s, a)) * wallCover(s, a), flank: 1 + Math.min(2, dirs - 1) * FLANK_BONUS, lead: damageTaken(s, a) / (stance * dig * relief) };
  };
  const all = (p: Parts) => Object.values(p).reduce((x, y) => x * y, 1);
  const pair = (a: Army, f: Army) => {
    const total = foes(a).reduce((x, y) => x + y.strength, 0);
    return a.retreating || !total ? 0 : ((all(hit(a)) * DAMAGE_RATE * f.strength) / total) * (f.retreating ? RETREAT_DAMAGE : 1) * matchup(s, a, f) * all(taken(f));
  };
  const loss = (a: Army, by: Army[]) => Math.min(a.strength, by.reduce((x, f) => x + pair(f, a), 0));
  /** Tage bis zum Rückzug einer Seite, nach Truppen gewichtet. */
  const until = (list: Army[]) => {
    let men = 0, days = 0;
    for (const a of list) {
      const rate = (loss(a, foes(a)) / Math.max(1, a.strength)) * MORALE_LOSS_FACTOR * (1 - genBonus(a, 'morale')) * (1 - loreBonus(a, 'lion'));
      days += Math.min(999, Math.max(0, a.morale - routMorale(a)) / Math.max(1e-6, rate)) * a.strength; men += a.strength;
    }
    return men ? days / men : 0;
  };
  // Vergleich der beiden Seiten je Einfluss: Treffer mal Schutz, nach Truppen gewichtet
  const facing = theirs.filter((f) => !f.retreating), side = (list: Army[]): Parts => {
    const sum: Parts = {}, men = list.reduce((x, a) => x + a.strength, 0);
    for (const a of list) {
      const h = hit(a), g = taken(a);
      for (const k of new Set([...Object.keys(h), ...Object.keys(g)]) as Set<FightWhy>) if (k !== 'men') sum[k] = (sum[k] ?? 0) + (((h[k] ?? 1) / (g[k] ?? 1)) * a.strength) / men;
    }
    return { ...sum, men };
  };
  const why: FightInfo['why'] = [];
  if (facing.length) {
    const a = side(ours), b = side(facing), mean = (x: Army[], y: Army[]) => { let n = 0, v = 0; for (const p of x) for (const q of y) if (foes(p).includes(q)) { n++; v += matchup(s, p, q); } return n ? v / n : 1; };
    a.match = mean(ours, facing); b.match = mean(facing, ours);
    for (const k of Object.keys(a) as FightWhy[]) { const v = a[k]! / Math.max(1e-6, b[k] ?? 1); if (v >= 1.08 || v <= 0.926) why.push({ k, v }); }
    why.sort((x, y) => Math.abs(Math.log(y.v)) - Math.abs(Math.log(x.v)));
  }
  return { take: ours.reduce((x, a) => x + loss(a, foes(a)), 0), deal: theirs.reduce((x, f) => x + loss(f, foes(f).filter((a) => ours.includes(a))), 0), own: until(ours), foe: until(facing.length ? facing : theirs), why };
}
