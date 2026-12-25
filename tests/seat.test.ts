import fs from 'node:fs';
import { expect, test } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame } from '../src/sim';
import { seatOf } from '../src/ui/seat';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
test('Stadtbild eines Landes: Hauptstadt, dann größte eigene, dann größte besetzte Stadt', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4), c = s.countries.findIndex((k) => k.tag === 'DEU'), own = s.cities!.filter((x) => s.owner[x.cell] === c).sort((a, b) => b.pop - a.pop);
  const cap = s.cities!.find((x) => x.cell === s.countries[c].capital)!, city = () => s.cities![seatOf(s, c)];
  expect(city()).toBe(cap);
  s.countries[c].capital = -1; // Regierungssitz auf freiem Feld
  s.owner[cap.cell] = c + 1;
  expect(city()).toBe(own.filter((x) => x !== cap)[0]);
  for (const x of own) s.owner[x.cell] = c + 1;
  expect(city()).toBe(own[0]);
  s.cities = [];
  expect(seatOf(s, c)).toBe(-1);
});
