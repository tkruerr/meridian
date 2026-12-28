// Bauliste: vormerken, der Reihe nach von selbst beginnen, Hinfälliges vergessen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, buildBlock, buildJobs, buildSlots, canPlan, citiesOf, createGame, loadGame, saveGame, workStep, WORK_MAX, type GameState } from '../src/sim';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function full(): { s: GameState; p: number; own: number[]; n: number } {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'RUS')), own = citiesOf(s, p), n = buildSlots(s, p);
  s.countries[p].treasury = 1e5;
  for (const i of own) { delete s.cities![i].job; s.cities![i].b = {}; }
  for (let i = 0; i < n; i++) expect(applyCommand(s, p, { t: 'city', city: own[i], b: 'factory' })).toBe(true);
  return { s, p, own, n };
}
it('Ein vorgemerkter Ausbau kostet erst beim Baubeginn und startet, sobald eine Baustelle frei ist', () => {
  const { s, p, own, n } = full(), gold = s.countries[p].treasury;
  expect(buildBlock(s, p, own[n], 'university')).toBe('slots');
  expect(applyCommand(s, p, { t: 'plan', city: own[n], b: 'university' })).toBe(true);
  expect(s.countries[p].treasury).toBe(gold);
  workStep(s);
  expect(s.works).toHaveLength(1);
  expect(loadGame(saveGame(s)).works).toEqual(s.works);
  delete s.cities![own[0]].job;
  workStep(s);
  expect(s.works).toBeUndefined();
  expect(s.cities![own[n]].job?.b).toBe('university');
  expect(s.countries[p].treasury).toBeLessThan(gold);
  expect(buildJobs(s, p)).toBe(n);
});
it('Fehlt Gold für den ersten Punkt, drängelt sich keiner vor; baut die Stadt noch, geht es woanders weiter', () => {
  const { s, p, own, n } = full();
  applyCommand(s, p, { t: 'plan', city: own[0], b: 'barracks' }); // diese Stadt baut noch
  applyCommand(s, p, { t: 'plan', city: own[n], b: 'factory' });
  applyCommand(s, p, { t: 'plan', city: own[n + 1], b: 'factory' });
  delete s.cities![own[1]].job; delete s.cities![own[2]].job;
  s.countries[p].treasury = 0;
  workStep(s);
  expect(s.works).toHaveLength(3);
  s.countries[p].treasury = 1e5;
  workStep(s);
  expect(s.works).toEqual([{ city: own[0], b: 'barracks' }]);
});
it('Höchstens drei Stufen und zwölf Punkte, verlorene Städte fallen weg, nur der Spieler plant', () => {
  const { s, p, own, n } = full(), plan = (city: number, b: 'factory' | 'barracks') => applyCommand(s, p, { t: 'plan', city, b });
  expect([plan(own[0], 'factory'), plan(own[0], 'factory'), plan(own[0], 'factory')]).toEqual([true, true, false]); // eine Stufe läuft schon
  for (const i of own.slice(n)) plan(i, 'factory');
  for (const i of own.slice(n)) plan(i, 'barracks');
  expect(s.works!.length).toBeLessThanOrEqual(WORK_MAX);
  if (s.works!.length === WORK_MAX) expect(canPlan(s, own[1], 'barracks')).toBe(false);
  const o = s.countries.find((c) => c.alive && c.id !== p)!.id, was = s.works!.length;
  expect(applyCommand(s, o, { t: 'plan', city: own[0], b: 'barracks' })).toBe(false);
  s.owner[s.cities![own[0]].cell] = o;
  workStep(s);
  expect(s.works!.some((x) => x.city === own[0])).toBe(false);
  expect(applyCommand(s, p, { t: 'unplan', at: 0 })).toBe(true);
  expect(applyCommand(s, p, { t: 'unplan', at: 99 })).toBe(false);
  expect(s.works!.length).toBeLessThan(was - 1);
});
