import fs from 'node:fs';
import { expect, test } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame } from '../src/sim';
import { addRelation } from '../src/sim/diplomacy';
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
test('Konzert der Mächte: Gute Freunde nebeneinander verdecken sich nicht', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4), id = (tag: string) => s.countries.findIndex((c) => c.tag === tag), p = (s.player = id('FR1'));
  const spots = concertSpots(s, p, concertOf(s, p)), pals = spots.slice(3, 6).map((q) => q.id);
  for (const c of pals) addRelation(s, p, c, 200);
  const now = concertSpots(s, p, spots.map((q) => q.id));
  expect(now.map((q) => q.id)).toEqual(spots.map((q) => q.id));
  for (const a of now) for (const b of now) if (a.id < b.id) expect(Math.abs(a.x - b.x) >= 20 || Math.abs(a.y - b.y) >= 12, `${s.countries[a.id].tag} ${s.countries[b.id].tag}`).toBe(true);
});
