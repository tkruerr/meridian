// Fremdes Werben: Ein unzufriedenes Volk weckt Begehrlichkeiten. Feiern, verbieten, zahlen oder zufrieden machen; sonst geht die Region.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, courtLand, createGame, loadGame, saveGame } from '../src/sim';
import { courtStep } from '../src/sim/courted';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
function start(mine: number) {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('ESP')), by = id('PRT');
  s.day = 600; s.countries[p].treasury = 1e5; s.countries[p].stab = mine; for (const n of s.stats[p].neighbors) s.countries[n].stab = 50; s.countries[by].stab = 90;
  return { s, p, by };
}
const run = (s: ReturnType<typeof start>['s'], ok: () => boolean) => { let n = 0; while (!ok() && n++ < 1500) { s.events = []; s.day++; delete s.asked; courtStep(s); } return n; };

it('Wer nichts tut, verliert die Region und darf sie sich zurückholen', () => {
  const { s, p, by } = start(20);
  run(s, () => !!s.stray);
  expect(s.stray!.by).toBe(by);
  const land = courtLand(s);
  expect(land.length).toBeGreaterThan(0);
  expect(loadGame(saveGame(s)).stray).toEqual(s.stray);
  applyCommand(s, p, { t: 'stray', act: 'none' });
  run(s, () => !!s.stray?.again);
  expect(s.owner[land[0]]).toBe(p); // vor dem Verlust wird noch einmal gefragt
  const days = run(s, () => !s.stray);
  expect(days).toBeGreaterThan(30);
  for (const i of land) expect(s.owner[i]).toBe(by);
  expect(s.claims?.some((c) => c.a === p && c.b === by)).toBe(true);
});
it('Feste, Verbote, Gold und Zufriedenheit halten sie', () => {
  const { s, p } = start(20), cells = s.stats[p].cells;
  run(s, () => !!s.stray);
  s.stray!.v = 50;
  expect(applyCommand(s, p, { t: 'stray', act: 'feast' })).toBe(true);
  expect(s.stray!.v).toBe(10);
  expect(applyCommand(s, p, { t: 'stray', act: 'ban' })).toBe(false); // je Anlass eine Antwort
  s.countries[p].stab = 80;
  run(s, () => !s.stray);
  expect(s.stats[p].cells).toBe(cells);
});
it('Ein zufriedenes Volk umwirbt niemand', () => {
  const { s } = start(60);
  run(s, () => !!s.stray);
  expect(s.stray).toBeUndefined();
});
