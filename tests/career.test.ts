// Laufbahn der Generäle: Aufstieg auf Stufe 2 und 4, zweite Begabung oder Ehrung.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, promotion, saveGame, talentChoices } from '../src/sim';
import { aiCareer, wanted } from '../src/sim/career';
import { openWar } from '../src/sim/diplomacy';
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
it('Bots geben ihren Generälen die Begabung, die zum Krieg passt', () => {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), b = id('POL'), a = s.armies.find((x) => x.owner === b)!;
  s.player = id('DEU');
  a.gen = { name: 'Bot', trait: 'march', xp: 25 };
  const pick = (press: boolean) => [...talentChoices(a)].sort((x, y) => wanted(press).indexOf(x) - wanted(press).indexOf(y))[0], first = pick(true);
  aiCareer(s, b, true);
  expect(a.gen.extra).toEqual([first]);
  expect(s.events.some((e) => e.type === 'promoted')).toBe(false); // geht den Spieler im Frieden nichts an
  aiCareer(s, b, true);
  expect(a.gen.extra).toHaveLength(1); // jede Stufe zählt einmal
  openWar(s, s.player, b);
  a.gen.xp = 225;
  const second = pick(false);
  aiCareer(s, b, false);
  expect(a.gen.extra).toEqual([first, second]);
  expect(s.events).toContainEqual({ type: 'promoted', name: 'Bot', pick: second, by: b });
});
