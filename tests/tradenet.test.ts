import fs from 'node:fs';
import { expect, test } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame } from '../src/sim';
import { tradeNet } from '../src/ui/tradenet';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
test('Handelsnetz: jeder Partner ist im Ausschnitt, auch viele Nachbarn liegen nicht aufeinander', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4), id = (tag: string) => s.countries.findIndex((c) => c.tag === tag), p = (s.player = id('DEU'));
  const near = ['FRA', 'POL', 'AUT', 'CZE', 'DNK', 'BEL', 'CHE'].map(id).filter((x) => x >= 0);
  expect(near.length).toBeGreaterThan(4);
  s.trades = [{ a: p, b: near[0], r: -1 }, { a: near[1], b: p, r: 1 }, { a: p, b: near[0], r: 0 }] as typeof s.trades;
  for (const offers of [near, [...near, ...['BRA', 'JPN', 'AUS'].map(id).filter((x) => x >= 0)]]) {
    const n = tradeNet(s, p, offers);
    expect(n.partners.find((q) => q.id === near[0])!.kinds).toEqual(['pact', 'sell']);
    expect(n.partners.find((q) => q.id === near[1])!.kinds).toEqual(['buy']);
    expect(n.x).toBeGreaterThanOrEqual(0); expect(n.x + n.w).toBeLessThanOrEqual(s.W + 0.01);
    for (const a of n.partners) {
      expect(a.x).toBeGreaterThan(n.x); expect(a.x).toBeLessThan(n.x + n.w); expect(a.y).toBeGreaterThan(n.y); expect(a.y).toBeLessThan(n.y + n.h);
      for (const b of n.partners) if (a.id < b.id) expect(Math.abs(a.fx - b.fx) > n.w * 0.05 || Math.abs(a.fy - b.fy) > n.h * 0.1).toBe(true);
    }
  }
  expect(tradeNet(s, p, near).w).toBeLessThan(300); // nur Nachbarn: nah heran
});
