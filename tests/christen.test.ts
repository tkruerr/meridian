// Städte umbenennen: Der Name gilt überall, der alte bleibt gemerkt, Häfen und Wahrzeichen hängen am ursprünglichen Namen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, bornName, CITY_NAME_MAX, createGame, loadGame, saveGame } from '../src/sim';
import { seaPort } from '../src/sim/cities';
import { cleanName } from '../src/sim/christen';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
it('Neuer Name, Spielstand und zurück zum alten', () => {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), i = s.cities!.findIndex((x) => x.de === 'Hamburg'), port = seaPort(s, i), en = s.cities![i].en;
  expect(applyCommand(s, p, { t: 'cityName', city: i, name: '  Möwen  Stadt ' })).toBe(true);
  expect(s.cities![i]).toMatchObject({ de: 'Möwen Stadt', en: 'Möwen Stadt' });
  expect(bornName(s.cities![i])).toBe('Hamburg');
  expect(seaPort(s, i)).toBe(port);
  expect(applyCommand(s, p, { t: 'cityName', city: i, name: 'Fischbrötchen' })).toBe(true);
  expect(loadGame(saveGame(s)).cities![i].was).toEqual({ de: 'Hamburg', en });
  expect(applyCommand(s, p, { t: 'cityName', city: i, name: '' })).toBe(true);
  expect(s.cities![i]).toMatchObject({ de: 'Hamburg', en });
  expect(s.cities![i].was).toBeUndefined();
  expect(applyCommand(s, p, { t: 'cityName', city: i, name: ' ' })).toBe(false);
});
it('Fremde Städte und Sonderzeichen gehen nicht', () => {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
  expect(applyCommand(s, p, { t: 'cityName', city: s.cities!.findIndex((x) => x.de === 'Paris'), name: 'Neu' })).toBe(false);
  expect(cleanName('<b>{{c}}</b>$t(x)')).toBe('bcbtx');
  expect(cleanName('a'.repeat(60))).toHaveLength(CITY_NAME_MAX);
});
