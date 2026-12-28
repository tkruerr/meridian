import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, TRAIL_BAD, TRAIL_GOOD, trailFree, TRAILS, clashOpen, clashSides, clashStep, createGame, FIELD_IDS, FIELDS, flankChance, reserveMen, reserveMorale, snowTime, type Army } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { neighbor } from '../src/sim/grid';
import { clueOf, clueSafe } from '../src/ui/scout';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
function game(own = 60000, their = 50000) {
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t);
  const p = (s.player = id('POL')), foe = id('DEU'), cell = s.countries[p].capital;
  if (!declareWar(s, p, foe)) throw new Error('kein Krieg');
  const mk = (n: number, owner: number, c: number, strength: number): Army => ({ id: n, owner, cell: c, next: -1, progress: 0, path: [], strength, morale: 0.9, battle: true, retreating: false });
  s.armies = [mk(1, p, cell, own), mk(2, foe, neighbor(cell, 1, 0, s.W, s.H), their)];
  s.countries[p].treasury = 5000; s.countries[p].manpower = 50000;
  s.events.length = 0;
  return { s, p, foe };
}

describe('Große Schlacht', () => {
  it('kommt nur bei ähnlich starken großen Heeren und dann eine Weile nicht mehr', () => {
    for (const [a, b, open] of [[60000, 50000, true], [25000, 25000, true], [12000, 12000, false], [100000, 30000, false]] as const) {
      const { s } = game(a, b);
      clashStep(s);
      expect(clashOpen(s)).toBe(open);
      if (!open) continue;
      expect(applyCommand(s, s.player, { t: 'clash', act: 'x' as never })).toBe(false);
      expect(applyCommand(s, s.player, { t: 'clash', act: 'go' })).toBe(true);
      clashStep(s);
      expect(clashOpen(s)).toBe(false);
    }
  });
  it('Reserven kosten Rekruten und Gold und stärken das Heer', () => {
    const { s, p } = game();
    clashStep(s);
    const men = reserveMen(s), gold = s.countries[p].treasury;
    expect(men).toBe(18000);
    expect(applyCommand(s, p, { t: 'clash', act: 'reserve' })).toBe(true);
    expect(s.armies[0].strength).toBeCloseTo(78000);
    expect(s.countries[p].manpower).toBe(32000);
    expect(s.countries[p].treasury).toBeLessThan(gold);
    const poor = game();
    poor.s.countries[poor.p].treasury = 0;
    clashStep(poor.s);
    expect(applyCommand(poor.s, poor.p, { t: 'clash', act: 'reserve' })).toBe(false);
  });
  it('Flanke trifft die Moral einer Seite, Generäle helfen, Rückzug löst vom Feind', () => {
    const { s, p } = game();
    clashStep(s);
    const v = flankChance(s);
    s.armies[0].gen = { name: 'Falk', trait: 'attack', xp: 0 } as never;
    expect(flankChance(s)).toBeGreaterThan(v);
    applyCommand(s, p, { t: 'clash', act: 'flank' });
    expect(Math.min(s.armies[0].morale, s.armies[1].morale)).toBeLessThan(0.8);
    expect(Math.max(s.armies[0].morale, s.armies[1].morale)).toBeCloseTo(0.9);
    const b = game();
    clashStep(b.s);
    applyCommand(b.s, b.p, { t: 'clash', act: 'pull' });
    expect(clashSides(b.s, b.s.countries[b.p].capital, b.foe).mine).toHaveLength(0);
    expect(b.s.armies[0].strength).toBe(60000);
  });
  it('Jeder Tag auf dem Feld ist anders und verschiebt Flanke und Moral', () => {
    const seen = new Set<string>(), { s } = game(), day = s.day; // eine Welt für alle Tage, eine neue kostet viel Zeit
    for (let d = 0; d < 400; d += 3) {
      s.day = day + d; delete s.clash; delete s.clashNext; clashStep(s); const f = s.clash!.field!; seen.add(f);
      if (f === 'snow') expect(snowTime(s, s.clash!.cell)).toBe(true);
    }
    expect([...seen].sort()).toEqual([...FIELD_IDS].sort());
    for (const id of FIELD_IDS) {
      const { s, p } = game(); clashStep(s); delete s.clash!.field; const v = flankChance(s), m = reserveMorale(s);
      s.clash!.field = id; expect(flankChance(s) - v).toBeCloseTo(FIELDS[id].flank); expect(reserveMorale(s) - m).toBeCloseTo(FIELDS[id].morale);
      s.armies[0].morale = 0.5; const w = reserveMorale(s); applyCommand(s, p, { t: 'clash', act: 'reserve' }); expect(s.armies[0].morale).toBeCloseTo(0.5 + w);
    }
  });
});

describe('Schleichweg zur Flanke', () => {
  it('Der freie Weg hilft, ein bewachter schadet, und gewählt wird nur einmal', () => {
    const { s, p } = game(), go = (n: number) => applyCommand(s, p, { t: 'clash', act: 'path', n }); expect(go(0)).toBe(false); clashStep(s); const was = flankChance(s), free = trailFree(s);
    for (const n of [3, -2, 0.5, NaN]) expect(go(n)).toBe(false);
    expect(go(free)).toBe(true); expect(go(free)).toBe(false); expect(flankChance(s)).toBeCloseTo(Math.min(0.85, was + TRAIL_GOOD));
    delete s.clash!.path; go((free + 1) % TRAILS); expect(flankChance(s)).toBeCloseTo(Math.max(0.15, was - TRAIL_BAD)); delete s.clash!.path; go(-1); expect(flankChance(s)).toBeCloseTo(was); expect(applyCommand(s, p, { t: 'clash', act: 'flank' })).toBe(true);
  });
  it('Genau ein Weg zeigt ein harmloses Bild, und kein Bild kommt doppelt vor', () => {
    for (let seed = 0; seed < 24; seed++) for (let f = 0; f < TRAILS; f++) { const l = Array.from({ length: TRAILS }, (_, i) => clueOf(f, i, seed)); expect(l.map(clueSafe)).toEqual(l.map((_, i) => i === f)); expect(new Set(l).size).toBe(TRAILS); }
  });
});
