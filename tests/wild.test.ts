// Leeres Land zählt weniger: Wer Dänemark samt Grönland besiegt, gilt nicht als Weltreich und zahlt nicht für die Verwaltung von Eis.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { adminShare, createGame, loadGame, saveGame, tick } from '../src/sim';
import { updateGeography, updateStats } from '../src/sim/state';
import { cellWeight, emptyCells, noteWild } from '../src/sim/wild';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
/** Großbritannien hält seit gestern alles Kernland von `tag`, höchstens `max` Felder. */
function takes(tag: string, max = Infinity) {
  const s = createGame(scn, 15), id = (t: string) => s.countries.findIndex((c) => c.tag === t), gb = id('GB1'), foe = id(tag);
  s.player = gb; for (let i = 0; i < 40; i++) tick(s);
  s.countries[gb].threat = 0; let n = 0;
  for (const c of s.landCells) if (s.owner[c] === foe && c !== s.countries[foe].capital && n < max) { s.owner[c] = gb; n++; }
  s.ownerVersion++; updateStats(s); updateGeography(s);
  return { s, gb, foe, n, days: (d: number) => { for (let i = 0; i < d; i++) tick(s); } };
}
it('Grönland, die Mongolei und Kanada gelten als leer, Island und Norwegen nicht', () => {
  const s = createGame(scn, 1), w = (t: string) => cellWeight(s, s.countries.findIndex((c) => c.tag === t));
  expect(w('DN1')).toBe(1); noteWild(s);
  expect(w('DN1')).toBeLessThan(0.05); expect(w('MNG')).toBeLessThan(0.3); expect(w('CAN')).toBeLessThan(0.6);
  for (const t of ['ISL', 'NOR', 'RUS', 'DEU', 'SWE']) expect(w(t), t).toBe(1);
});
it('Eis macht kaum Angst und kostet kaum Verwaltung, bewohntes Land wie bisher', () => {
  const ice = takes('DN1'), land = takes('SWE', 300);
  expect(ice.n).toBeGreaterThan(4000); expect(emptyCells(ice.s, ice.gb)).toBeGreaterThan(3900); expect(emptyCells(land.s, land.gb)).toBe(0);
  expect(adminShare(ice.s, ice.gb)).toBeLessThan(adminShare(land.s, land.gb));
  ice.days(31); land.days(31);
  expect(ice.s.countries[ice.gb].threat).toBeLessThan(20); expect(land.s.countries[land.gb].threat).toBeGreaterThan(20);
});
it('Für das Land selbst zählt jedes Feld, und Speichern ändert nichts', () => {
  const x = takes('SWE', 50);
  expect(emptyCells(x.s, x.s.countries.findIndex((c) => c.tag === 'DN1'))).toBe(0);
  const y = loadGame(saveGame(x.s)); x.days(15); for (let i = 0; i < 15; i++) tick(y);
  expect(saveGame(y)).toBe(saveGame(x.s));
});
