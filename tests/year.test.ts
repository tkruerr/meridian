// Jahresbilanz: Vergleich, Losung, keine Wiederholung, Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, mods, mottoOpen, saveGame } from '../src/sim';
import { refreshMods } from '../src/sim/mods';
import { yearStep } from '../src/sim/year';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
it('Jedes Jahr eine Bilanz und eine neue Losung', () => {
  const s = createGame(scn, 5), p = (s.player = s.countries.findIndex((c) => c.tag === 'POL'));
  s.day = 1; yearStep(s);
  expect(mottoOpen(s)).toBe(false);
  s.day = 365; yearStep(s);
  expect(mottoOpen(s)).toBe(true);
  refreshMods(s);
  const before = mods(s, p).income;
  expect(applyCommand(s, p, { t: 'motto', id: 'work' })).toBe(true);
  expect(applyCommand(s, p, { t: 'motto', id: 'mind' })).toBe(false);
  const x = loadGame(saveGame(s));
  refreshMods(x);
  expect(mods(x, p).income).toBeCloseTo(before + 0.05);
  x.day = 730; yearStep(x);
  expect(applyCommand(x, p, { t: 'motto', id: 'work' })).toBe(false);
  expect(applyCommand(x, p, { t: 'motto', id: 'none' })).toBe(true);
  expect(mottoOpen(x)).toBe(false);
  x.day = 1095; yearStep(x);
  expect(applyCommand(x, p, { t: 'motto', id: 'work' })).toBe(false); // auch nach einem Jahr ohne Losung
  x.day = 1095 + 61;
  expect(mottoOpen(x)).toBe(false);
});
it('Texte in beiden Sprachen', () => { for (const k of Object.keys(deFront).filter((x) => /^(yr|ev_year)/.test(x))) expect((enFront as Record<string, string>)[k], k).toBeTruthy(); });
