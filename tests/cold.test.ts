import { expect, it } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { coldWar, createGame, findWar } from '../src/sim';
import { aiAcceptsPeace, declareWar } from '../src/sim/actions';
import { COLD_DAYS } from '../src/sim/balance';
import { captureCell } from '../src/sim/war';
import { wearyStep } from '../src/sim/tick';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
it('Ein Krieg ohne Kämpfe schläft ein: Frieden ist möglich und die Müdigkeit steigt langsamer', () => {
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), a = (s.player = id('DEU')), b = id('POL');
  s.wars = [];
  declareWar(s, a, b);
  s.wars = s.wars.filter((x) => x.a === a && x.b === b);
  const w = findWar(s, a, b)!;
  w.takenB = 200; // Polen liegt klar vorn
  s.day += COLD_DAYS - 1;
  captureCell(s, s.cities!.find((c) => s.owner[c.cell] === a && c.cell !== s.countries[a].capital)!.cell, b);
  expect(w.hot).toBe(s.day);
  s.day += 5;
  expect(aiAcceptsPeace(s, b, a)).toBe(false);
  const tired = () => { s.countries[a].weary = 0; wearyStep(s); return s.countries[a].weary!; }, warm = tired();
  s.day += COLD_DAYS;
  expect(coldWar(s, w)).toBe(true);
  expect(aiAcceptsPeace(s, b, a)).toBe(true);
  expect(tired()).toBeLessThan(warm / 2);
});
