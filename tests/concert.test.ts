import fs from 'node:fs';
import { expect, test } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame } from '../src/sim';
import { concertOf, concertSpots } from '../src/ui/concertplan';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
test('Konzert der Mächte: Verbündete sind dabei, jeder steht im Bild und keiner auf dem anderen', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4), id = (tag: string) => s.countries.findIndex((c) => c.tag === tag), p = (s.player = id('DEU'));
  const friend = id('LUX');
  s.alliances.push({ a: p, b: friend } as (typeof s.alliances)[number]);
  const ids = concertOf(s, p), spots = concertSpots(s, p, ids);
  expect(ids).toContain(friend);
  expect(ids).not.toContain(p);
  expect(new Set(ids).size).toBe(10);
  for (const a of spots) {
    expect(a.x).toBeGreaterThan(5); expect(a.x).toBeLessThan(95); expect(a.y).toBeGreaterThan(5); expect(a.y).toBeLessThan(95);
    for (const b of spots) if (a.id < b.id) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(8);
  }
});
