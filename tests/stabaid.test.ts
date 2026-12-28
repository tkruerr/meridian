// Der Rat unter der Stabilität nennt den größten Abzug und passt zur Lage.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, stabTarget } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { HELP } from '../src/ui/help';
import { stabAid } from '../src/ui/stabaid';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Der Rat zur Stabilität passt zum größten Abzug', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 3), tag = (x: string) => s.countries.findIndex((c) => c.tag === x);
  const p = (s.player = tag('POL')), k = s.countries[p];
  expect(stabTarget(s, p).value).toBeGreaterThanOrEqual(60);
  expect(stabAid(s, p)).toBeNull();
  k.weary = 0.5;
  expect(stabAid(s, p)).toMatchObject({ part: 'weary', key: 'sth_weary0' });
  declareWar(s, p, tag('DEU'));
  expect(stabAid(s, p)?.key).toBe('sth_weary');
  k.treasury = -5; k.weary = 0.2;
  const aid = stabAid(s, p)!;
  expect(aid.part).toBe('debt');
  expect(HELP.some((x) => x.id === aid.topic)).toBe(true);
  k.treasury = 50; k.weary = 0.05; // kleiner Abzug: kein Rat
  expect(stabAid(s, p)).toBeNull();
});
