// Neue Viertel: Zwergstaaten bauen ihre Hauptstadt um, weil keine zweite Stadt hineinpasst.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, foundPay, loadGame, mods, newCityBlock, QUARTER_DAYS, QUARTER_IDS, quarterBlock, quarterCounsel, quarterStep, saveGame, type GameState } from '../src/sim';
import { refreshMods } from '../src/sim/mods';
import { updateStats } from '../src/sim/state';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(tag = 'SGP') {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id(tag)), k = s.countries[p];
  k.treasury = 5000; k.stab = 65;
  updateStats(s);
  return { s, p, k, id };
}
const grow = (s: GameState, days: number) => { for (let i = 0; i < days; i++) { s.day++; quarterStep(s); } };

it('Nur wer keinen Platz für eine Stadt hat, baut Viertel, und immer eines nach dem anderen', () => {
  const { s, p, k } = start(), pay = foundPay(s);
  expect(newCityBlock(s)).toBe('space');
  expect(quarterBlock(start('BRA').s)).toBe('none');
  expect(quarterCounsel(s)!.id).toBe('bank');
  const was = s.stats[p].income;
  expect(applyCommand(s, p, { t: 'quarter', id: 'bank' })).toBe(true);
  expect(k.treasury).toBeCloseTo(5000 - pay);
  expect(applyCommand(s, p, { t: 'quarter', id: 'old' })).toBe(false);
  expect(quarterBlock(s)).toBe('busy');
  expect(loadGame(saveGame(s)).countries[p].quarter).toEqual(k.quarter);
  s.events = [];
  grow(s, QUARTER_DAYS[2] + 30);
  expect(k.quarter).toBeUndefined();
  expect(k.quarters).toEqual(['bank']);
  expect(s.events.filter((e) => e.type === 'quarter').map((e) => (e as { how: string }).how)).toEqual(['grown', 'grown', 'done']);
  refreshMods(s); updateStats(s);
  expect(s.stats[p].income).toBeGreaterThan(was * 1.06);
  expect(applyCommand(s, p, { t: 'quarter', id: 'bank' })).toBe(false); // jedes Viertel nur einmal
});
it('Drei Viertel, dann ist Schluss; der Vorteil gilt für immer', () => {
  const { s, p, k } = start('MLT');
  const lab = mods(s, p).research;
  for (const id of QUARTER_IDS) { expect(applyCommand(s, p, { t: 'quarter', id })).toBe(true); grow(s, QUARTER_DAYS[2] + 30); }
  expect(quarterBlock(s)).toBe('full');
  expect(quarterCounsel(s)).toBeNull();
  refreshMods(s);
  expect(mods(s, p).research).toBeCloseTo(lab + 0.15);
  expect(k.quarters).toHaveLength(3);
});
it('Kein Bau im Krieg, kein Wachstum bei Unruhe, und jeder Text ist da', () => {
  const { s, p, k, id } = start();
  k.stab = 30;
  expect(applyCommand(s, p, { t: 'quarter', id: 'old' })).toBe(true);
  grow(s, 200);
  expect(k.quarter!.grow).toBe(0);
  delete k.quarter;
  expect(applyCommand(s, p, { t: 'declareWar', target: id('MYS') })).toBe(true);
  expect(quarterBlock(s)).toBe('war');
  for (const x of QUARTER_IDS) for (const d of [deFront, enFront] as Record<string, string>[]) for (const e of ['', '_s']) expect(d[`qu_${x}${e}`]).toBeTruthy();
});
