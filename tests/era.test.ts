// Epochen: Schwerpunkt, Titel, Erbe, Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, eraRanking, loadGame, mods, saveGame, TITLES, type TitleId } from '../src/sim';
import { ERA_DAYS, ERA_PICK, eraStep } from '../src/sim/era';
import { refreshMods } from '../src/sim/mods';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function setup(focus?: TitleId) {
  const s = createGame(scn, 5, { aiAggression: 0 }), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
  eraStep(s);
  if (focus) expect(applyCommand(s, p, { t: 'eraFocus', id: focus })).toBe(true);
  return { s, p };
}
it('Schwerpunkt nur einmal und nur im ersten Jahr', () => {
  const { s, p } = setup('lore');
  expect(applyCommand(s, p, { t: 'eraFocus', id: 'fame' })).toBe(false);
  const x = setup();
  x.s.day += ERA_PICK + 1;
  expect(applyCommand(x.s, x.p, { t: 'eraFocus', id: 'fame' })).toBe(false);
});
it('Der Beste bekommt Titel und Erbe, beides übersteht das Speichern', () => {
  const { s, p } = setup('lore');
  s.countries[p].techs = Array.from({ length: 30 }, (_, i) => 'x' + i);
  refreshMods(s);
  const before = mods(s, p).research;
  expect(eraRanking(s, 'lore')[0].id).toBe(p);
  s.day += ERA_DAYS; eraStep(s); refreshMods(s);
  expect(s.era!.titles!.lore).toBe(p);
  expect(s.era!.legacy).toEqual(['lore']);
  expect(s.era!.focus).toBeUndefined();
  expect(applyCommand(s, p, { t: 'eraFocus', id: 'lore' })).toBe(false);
  const extra = mods(s, p).research - before;
  expect(extra).toBeCloseTo(0.23);
  const x = loadGame(saveGame(s)); refreshMods(x);
  expect(mods(x, p).research).toBeCloseTo(before + 0.23);
});
it('Weit verfehlt kostet Stabilität', () => {
  const { s, p } = setup('lore'), stab = s.countries[p].stab ?? 60;
  s.countries[p].techs = [];
  for (const c of s.countries) if (c.id !== p) c.techs = ['a', 'b'];
  s.day += ERA_DAYS; eraStep(s);
  expect(s.countries[p].stab).toBe(stab - 5);
  expect(s.era!.legacy).toBeUndefined();
});
it('Jede Disziplin hat eine Rangliste und Texte', () => {
  const { s } = setup();
  for (const id of TITLES) {
    const l = eraRanking(s, id);
    expect(l.length).toBeGreaterThan(10);
    expect(l[0].v).toBeGreaterThanOrEqual(l[1].v);
    expect(deFront).toHaveProperty('er_' + id);
  }
  expect(Object.keys(enFront).sort()).toEqual(Object.keys(deFront).sort());
});
