// Gleiches Gelände nur einmal: Neue und geladene Partien teilen sich Meere, Küsten und Seenachbarn, ohne sich gegenseitig zu verändern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, loadGame, saveGame, tick } from '../src/sim';
import { seaPairs, sharedLand } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
it('Neue Partien und geladene Spielstände nutzen dasselbe Gelände, alles andere bleibt getrennt', () => {
  const a = createGame(scn, 1), b = createGame(scn, 1), c = loadGame(saveGame(a));
  expect(b.terrain).toBe(a.terrain); expect(c.terrain).toBe(a.terrain); expect(seaPairs(c)).toBe(seaPairs(a));
  expect(b.owner).not.toBe(a.owner);
  for (let i = 0; i < 5; i++) { tick(a); tick(b); tick(c); }
  expect(saveGame(b)).toBe(saveGame(a)); expect(saveGame(c)).toBe(saveGame(a));
});
it('Andere Kerngebiete ergeben eigene Seenachbarn, andere Karten eigenes Gelände', () => {
  const a = createGame(scn, 1), json = JSON.parse(saveGame(a)), id = (t: string) => a.countries.findIndex((c) => c.tag === t), gb = id('GB1'), fr = id('FR1');
  const core = a.core.map((o) => (o === gb ? fr : o));
  const b = loadGame(JSON.stringify({ ...json, core: Buffer.from(core.buffer).toString('base64') }));
  expect(b.terrain).toBe(a.terrain); expect(seaPairs(b)).not.toEqual(seaPairs(a));
  const x = Uint8Array.from([0, 1, 1, 0]);
  expect(sharedLand(x, 2)).toBe(x); expect(sharedLand(x.slice(), 2)).toBe(x); expect(sharedLand(x.slice(), 4)).not.toBe(x); expect(sharedLand(Uint8Array.from([1, 1, 1, 0]), 2)).not.toBe(x);
});
