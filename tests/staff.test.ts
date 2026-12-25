import fs from 'node:fs';
import { expect, test } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame } from '../src/sim';
import { dutyOf, posts, theatre } from '../src/ui/staff';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
test('Lage des Heeres: jede eigene Armee steht in genau einer Zeile, das Dringende zuerst', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), own = s.armies.filter((a) => a.owner === p);
  expect(own.length).toBeGreaterThan(1);
  const list = posts(s, p);
  expect(list.flatMap((x) => x.ids).sort((a, b) => a - b)).toEqual(own.map((a) => a.id).sort((a, b) => a - b));
  expect(list.reduce((n, x) => n + x.men, 0)).toBeCloseTo(own.reduce((n, a) => n + a.strength, 0));
  expect(list.every((x) => x.foes === 0 && x.duty !== 'front')).toBe(true);
  const last = own[own.length - 1];
  last.battle = true; last.strength = 1;
  expect(posts(s, p)[0]).toMatchObject({ duty: 'fight', ids: [last.id] });
  last.battle = false; last.next = last.cell + 1; last.path = [last.cell + 2, last.cell + 3];
  expect(dutyOf(s, last)).toBe('march');
  expect(posts(s, p).find((x) => x.ids.includes(last.id))!.to).toBe(last.cell + 3);
  expect(theatre(s, posts(s, p), 0).length).toBeGreaterThan(0);
});
