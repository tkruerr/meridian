import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { BLOCKADE_PER_FLEET, RAID_HURT, applyCommand, createGame, escort, tick, type GameState } from '../src/sim';
import { harborCell } from '../src/sim/cities';
import { blockadeStep } from '../src/sim/navy';
import { attackFactor } from '../src/sim/units';
import { declareWar } from '../src/sim/actions';
import { relation } from '../src/sim/diplomacy';
import { updateStats } from '../src/sim/state';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
function game() {
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3);
  const id = (t: string) => s.countries.findIndex((c) => c.tag === t);
  const de = id('JPN'), gb = id('KOR');
  s.player = de;
  if (!declareWar(s, de, gb)) throw new Error('kein Krieg');
  const port = (c: number) => harborCell(s, s.cities!.findIndex((x, i) => s.owner[x.cell] === c && harborCell(s, i) >= 0));
  let n = 90000;
  const fleet = (o: number, cell: number, job?: 'raid' | 'guard') => { const a = { id: n++, owner: o, cell, next: -1, progress: 0, path: [], strength: 20000, morale: 1, battle: false, retreating: false, kind: 'fleet' as const, ...(job ? { job } : {}) }; s.armies.push(a); return a; };
  s.armies = s.armies.filter((a) => a.kind !== 'fleet');
  return { s, de, gb, port, fleet };
}
const run = (s: GameState) => { blockadeStep(s); updateStats(s); };

describe('Aufträge für Flotten', () => {
  it('Kaperfahrt bringt Beute und schadet dem Feind, Geleit hält sie ab', () => {
    const { s, de, gb, port, fleet } = game();
    run(s);
    const before = s.stats[de].income;
    const a = fleet(de, port(gb), 'raid');
    run(s);
    expect(s.countries[gb].blockade).toBeCloseTo(RAID_HURT);
    const loot = s.countries[de].prey!;
    expect(loot).toBeGreaterThan(0);
    expect(s.stats[de].income).toBeGreaterThan(before);
    expect(s.stats[de].income).toBeLessThanOrEqual(before * 1.16);
    fleet(gb, port(gb), 'guard');
    expect(escort(s, gb)).toBeCloseTo(0.4);
    run(s);
    expect(s.countries[de].prey!).toBeLessThan(loot * 0.7);
    delete (a as { job?: string }).job;
    run(s);
    expect(s.countries[de].prey).toBeUndefined();
    expect(s.countries[gb].blockade).toBeCloseTo(BLOCKADE_PER_FLEET * 0.6);
  });
  it('Handelspartner des Opfers verübeln die Kaperfahrt', () => {
    const { s, de, gb, port, fleet } = game();
    const us = s.countries.findIndex((c) => c.tag === 'VNM');
    s.trades = [{ a: gb, b: us, r: -1 } as never];
    fleet(de, port(gb), 'raid');
    s.day = 30;
    const rel = relation(s, us, de);
    const threat = s.countries[de].threat;
    blockadeStep(s);
    expect(s.countries[de].threat).toBeGreaterThan(threat);
    expect(relation(s, us, de)).toBeLessThan(rel);
  });
  it('Befehl gilt nur für eigene Flotten und schickt sie selbst los', () => {
    const { s, de, gb, port, fleet } = game();
    const a = fleet(de, port(de)), b = fleet(gb, port(gb)), land = s.armies.find((x) => x.owner === de && x.kind !== 'fleet')!;
    expect(applyCommand(s, de, { t: 'fleetJob', ids: [a.id, b.id, land.id], job: 'raid' })).toBe(true);
    expect(s.armies.find((x) => x.id === a.id)!.job).toBe('raid');
    expect((b as { job?: string }).job).toBeUndefined();
    expect(land.job).toBeUndefined();
    expect(applyCommand(s, de, { t: 'fleetJob', ids: [a.id], job: 'x' as never })).toBe(false);
    const raid = attackFactor(s, a as never);
    applyCommand(s, de, { t: 'fleetJob', ids: [a.id], job: 'guard' });
    expect(attackFactor(s, a as never)).toBeGreaterThan(raid);
    applyCommand(s, de, { t: 'fleetJob', ids: [a.id], job: 'raid' });
    s.armies = s.armies.filter((x) => x.owner !== gb);
    let best = 0;
    for (let i = 0; i < 80 && !best; i++) { tick(s); best = s.countries[de].prey ?? 0; }
    expect(best).toBeGreaterThan(0);
  });
});
