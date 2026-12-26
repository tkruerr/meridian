// Jahresbilanz: Vergleich, Losung, keine Wiederholung, Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, mods, mottoOpen, OMENS, omenAt, omenGold, omenOpen, omenPicks, OMEN_STAB, saveGame } from '../src/sim';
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

it('Bleigießen: drei offene Deutungen, ein Jahr Zeit, Lohn nur bei Erfolg', () => {
  for (const win of [true, false]) {
    const s = createGame(scn, 5), p = (s.player = s.countries.findIndex((c) => c.tag === 'POL')), k = s.countries[p];
    s.day = 1; yearStep(s); expect(omenOpen(s)).toBe(false);
    s.day = 365; yearStep(s);
    const l = omenPicks(s); expect(new Set(l).size).toBe(3); for (const id of l) expect(omenAt(s, id).ok, id).toBe(false);
    const no = OMENS.find((x) => !l.includes(x))!; expect(applyCommand(s, p, { t: 'omen', id: no })).toBe(false);
    s.year!.omen = undefined; k.stab = 50; k.treasury = 0;
    const id = 'clover' as const; if (!omenPicks(s).includes(id)) s.year!.omen = id; else expect(applyCommand(s, p, { t: 'omen', id })).toBe(true);
    expect(omenOpen(s)).toBe(false); expect(applyCommand(s, p, { t: 'omen', id: l[0] })).toBe(false);
    const x = loadGame(saveGame(s)), c = x.countries[p]; expect(x.year!.omen).toBe(id);
    if (win) c.treasury = 1e4; const gold = c.treasury, stab = c.stab!, pay = omenGold(x);
    x.day = 730; yearStep(x); expect(x.year!.told).toEqual({ id, won: win }); expect(x.year!.omen).toBeUndefined();
    expect(c.treasury - gold).toBeCloseTo(win ? pay : 0); expect(c.stab! - stab).toBeCloseTo(win ? OMEN_STAB : 0);
    expect(omenPicks(x)).not.toContain(id);
  }
});
