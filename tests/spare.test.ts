// Schonzeit für Einsteiger: niemand greift an, bis der Spieler selbst einen Krieg erklärt oder drei Jahre um sind.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, canDeclareWar, createGame } from '../src/sim';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Schonzeit', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 5), id = (t: string) => s.countries.findIndex((c) => c.tag === t);
  const p = (s.player = id('AUT')), foe = id('ITA');
  expect(canDeclareWar(s, foe, p)).toBe(true);
  s.settings.aiSkill = 0;
  expect(canDeclareWar(s, foe, p)).toBe(false);
  expect(canDeclareWar(s, p, foe)).toBe(true);
  s.day = 3 * 365;
  expect(canDeclareWar(s, foe, p)).toBe(true);
  s.day = 10;
  expect(applyCommand(s, p, { t: 'declareWar', target: id('SVN') })).toBe(true);
  expect(canDeclareWar(s, foe, p)).toBe(true);
});
