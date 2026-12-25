// Laufbahn der Generäle: Aufstieg auf Stufe 2 und 4, zweite Begabung oder Ehrung.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, promotion, saveGame, talentChoices } from '../src/sim';
import { genBonus } from '../src/sim/units';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
it('Ein General steigt zweimal auf und lernt dazu', () => {
  let s = createGame(scn, 4);
  const p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
  const id = s.armies.find((a) => a.owner === p)!.id, army = () => s.armies.find((a) => a.id === id)!;
  army().gen = { name: 'Test', trait: 'attack', xp: 24 };
  expect(promotion(s)).toBeUndefined();
  army().gen!.xp = 25;
  expect(promotion(s)).toBe(army());
  const [x, y] = talentChoices(army());
  expect(x).not.toBe(y);
  expect([x, y]).not.toContain('attack');
  expect(applyCommand(s, p, { t: 'promote', id, pick: 'attack' })).toBe(false);
  expect(genBonus(army(), x)).toBe(0);
  expect(applyCommand(s, p, { t: 'promote', id, pick: x })).toBe(true);
  expect(genBonus(army(), x)).toBeGreaterThan(0);
  expect(promotion(s)).toBeUndefined();
  s = loadGame(saveGame(s));
  army().gen!.xp = 225;
  expect(talentChoices(army())).not.toContain(x);
  const stab = s.countries[p].stab ?? 60;
  expect(applyCommand(s, p, { t: 'promote', id, pick: 'honour' })).toBe(true);
  expect(s.countries[p].stab).toBe(stab + 5);
  expect(applyCommand(s, p, { t: 'promote', id, pick: 'honour' })).toBe(false);
});
it('Bots warten auf nichts', () => {
  const s = createGame(scn, 4);
  s.player = s.countries.findIndex((c) => c.tag === 'DEU');
  s.armies.find((a) => a.owner !== s.player)!.gen = { name: 'Bot', trait: 'march', xp: 400 };
  expect(promotion(s)).toBeUndefined();
});
it('Texte in beiden Sprachen', () => { for (const k of ['caText', 'caLearn', 'caHonour', 'caHonourSub', 'caShow', 'ev_promoted', 'ev_honoured']) { expect((deFront as Record<string, string>)[k]).toBeTruthy(); expect((enFront as Record<string, string>)[k]).toBeTruthy(); } });
