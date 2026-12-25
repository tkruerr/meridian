// Traditionen: Siege bringen einer Armee Namen und Eigenschaft; ihr Untergang stellt den Spieler vor eine Wahl.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, fallenOpen, loadGame, loreChoices, loreDue, LORE_GREAT, LORE_WINS, OATH_WINS, saveGame } from '../src/sim';
import { legendStep, loreBonus, noteFallen, noteVictory } from '../src/sim/legend';
import { declareWar, makePeace } from '../src/sim/actions';
import { attackFactor, damageTaken } from '../src/sim/units';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function setup() {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t);
  const p = (s.player = id('DEU')), e = id('POL');
  declareWar(s, p, e);
  const a = s.armies.find((x) => x.owner === p && x.kind !== 'fleet')!, foe = s.armies.find((x) => x.owner === e && x.kind !== 'fleet')!;
  foe.cell = a.cell;
  return { s, p, e, a, foe };
}
it('Siege im eigenen Land machen eine Armee zur Wache, der Name wirkt nur dort', () => {
  const { s, p, a, foe } = setup();
  for (let i = 0; i < LORE_WINS; i++) { expect(loreDue(s)).toBeUndefined(); noteVictory(s, foe); }
  expect(loreDue(s)).toBe(a);
  expect(loreChoices(a)).toContain('guard');
  expect(applyCommand(s, p, { t: 'lore', id: a.id, pick: 'breach' })).toBe(false);
  const before = damageTaken(s, a), atk = attackFactor(s, a);
  expect(applyCommand(s, p, { t: 'lore', id: a.id, pick: 'guard' })).toBe(true);
  expect(damageTaken(s, a)).toBeLessThan(before);
  expect(attackFactor(s, a)).toBeCloseTo(atk);
  expect(s.cities![a.lore!.city].cell).toBeGreaterThan(0);
  const b = loreBonus(a, 'guard');
  while (a.lore!.n < LORE_GREAT) noteVictory(s, foe);
  expect(loreBonus(a, 'guard')).toBeGreaterThan(b);
  expect(loadGame(saveGame(s)).armies.find((x) => x.id === a.id)!.lore).toEqual(a.lore);
  a.strength = 20000;
  applyCommand(s, p, { t: 'split', id: a.id });
  expect(s.armies.filter((x) => x.lore).length).toBe(1);
});
it('Nach dem Untergang: Schwur mit Lohn oder Strafe', () => {
  const { s, p, e, a, foe } = setup();
  const lore = { id: 'lion' as const, city: 3, n: 7, since: 0 };
  a.lore = { ...lore };
  noteFallen(s, a, e);
  expect(fallenOpen(s)).toBe(true);
  expect(applyCommand(s, p, { t: 'fallen', act: 'oath' })).toBe(true);
  const st = s.countries[p].stab ?? 60;
  for (let i = 0; i < OATH_WINS; i++) noteVictory(s, foe);
  expect(s.legend!.oath).toBeUndefined();
  expect(s.countries[p].stab).toBeGreaterThan(st);
  noteFallen(s, a, e);
  applyCommand(s, p, { t: 'fallen', act: 'oath' });
  const mid = s.countries[p].stab!;
  makePeace(s, p, e);
  legendStep(s);
  expect(s.legend!.oath).toBeUndefined();
  expect(s.countries[p].stab).toBeLessThan(mid);
});
it('Neu aufstellen gibt den Namen an die stärkste Armee weiter', () => {
  const { s, p, e, a } = setup();
  a.lore = { id: 'storm', city: 3, n: 9, since: 0 };
  s.armies = s.armies.filter((x) => x !== a);
  noteFallen(s, a, e);
  s.countries[p].treasury = 0;
  expect(applyCommand(s, p, { t: 'fallen', act: 'raise' })).toBe(false);
  s.countries[p].treasury = 1e5;
  expect(applyCommand(s, p, { t: 'fallen', act: 'raise' })).toBe(true);
  expect(s.armies.filter((x) => x.owner === p && x.lore?.id === 'storm').length).toBe(1);
  expect(fallenOpen(s)).toBe(false);
});
