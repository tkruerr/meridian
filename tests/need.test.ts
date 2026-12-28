// Stunde der Not: Auslöser, drei Wege, höchstens einmal in fünf Jahren.
import fs from 'node:fs';
import { expect, it, vi } from 'vitest';
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, homeShare, loadGame, needOpen, relation, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { mods, refreshMods } from '../src/sim/mods';
import { needStep } from '../src/sim/need';
import { needCounsel } from '../src/ui/need';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function setup(share: number) {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t);
  const p = (s.player = id('DEU')), f = id('FR1');
  declareWar(s, f, p);
  const home = s.landCells.filter((i) => s.core[i] === p);
  for (const i of home.slice(0, Math.round(home.length * share))) s.owner[i] = f;
  s.day = 502;
  needStep(s);
  return { s, p, f };
}
it('Kommt erst, wenn mehr als ein Drittel der Heimat fehlt', () => {
  expect(needOpen(setup(0.2).s)).toBe(false);
  let { s, f } = setup(0.4);
  s = loadGame(saveGame(s));
  expect(needOpen(s)).toBe(true);
  expect(s.need!.foe).toBe(f);
  expect(homeShare(s)).toBeLessThan(0.67);
});
it('Volk bewaffnen bringt Rekruten und Verteidigung, aber nur einmal', () => {
  const { s, p } = setup(0.4), men = s.countries[p].manpower;
  refreshMods(s);
  const def = mods(s, p).def;
  expect(applyCommand(s, p, { t: 'need', id: 'levy' })).toBe(true);
  expect(s.countries[p].manpower).toBeGreaterThan(men);
  refreshMods(s);
  expect(mods(s, p).def).toBeGreaterThan(def + 0.3);
  expect(applyCommand(s, p, { t: 'need', id: 'gamble' })).toBe(false);
  s.day += 365;
  needStep(s);
  expect(needOpen(s)).toBe(false);
});
it('Hilferuf wendet Nachbarn gegen den Angreifer, Gegenangriff füllt Armeen', () => {
  const a = setup(0.4), n = a.s.stats[a.f].neighbors.find((x) => x !== a.p && !a.s.alliances.some((y) => (y.a === x && y.b === a.f) || (y.b === x && y.a === a.f)))!;
  const rel = relation(a.s, n, a.f);
  expect(applyCommand(a.s, a.p, { t: 'need', id: 'world' })).toBe(true);
  expect(relation(a.s, n, a.f)).toBeLessThan(rel);
  const b = setup(0.4), army = b.s.armies.find((x) => x.owner === b.p)!;
  army.strength = 5000;
  expect(applyCommand(b.s, b.p, { t: 'need', id: 'gamble' })).toBe(true);
  expect(army.strength).toBe(13000);
});
it('Texte in beiden Sprachen', () => {
  const de = deFront as Record<string, string>, en = enFront as Record<string, string>;
  for (const k of Object.keys(de).filter((x) => /^(ne[A-Z_]|ev_need)/.test(x))) expect(en[k], k).toBeTruthy();
});

it('Ottos Rat passt zur Lage', () => {
  const { s, p, f } = setup(0.4), k = s.countries[p];
  s.stats[f].armyStrength = 100000; k.stab = 60; k.manpower = 90000; k.treasury = 9999;
  s.stats[p].armyStrength = 90000; expect(needCounsel(s)).toEqual({ id: 'gamble', why: 'even' });
  s.stats[p].armyStrength = 30000; expect(needCounsel(s)).toEqual({ id: 'levy', why: 'weak' });
  k.treasury = 0; expect(needCounsel(s)).toEqual({ id: 'world', why: 'gold' });
  k.manpower = 0; expect(needCounsel(s)).toEqual({ id: 'levy', why: 'men' });
  k.stab = 10; expect(needCounsel(s).id).toBe('world'); // ein Aufgebot würde das Volk noch mehr aufbringen
});
