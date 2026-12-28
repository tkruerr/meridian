import { expect, it } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { cityAt, createGame, tick } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { captureCell } from '../src/sim/war';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
it('Fällt eine Hauptstadt, nennt das Ereignis ihren alten Ort, obwohl sie schon verlegt ist', () => {
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 1), id = (t: string) => s.countries.findIndex((c) => c.tag === t), ru = id('RUS'), pl = id('POL');
  tick(s); declareWar(s, pl, ru); s.events.length = 0;
  const cell = s.countries[ru].capital;
  captureCell(s, cell, pl);
  expect(s.events.find((e) => e.type === 'capital')).toMatchObject({ country: ru, by: pl, cell });
  expect(s.countries[ru].capital).not.toBe(cell);
  expect(s.cities![cityAt(s, cell)].de).toBe('Moskau');
});
