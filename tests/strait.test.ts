// Meerengen: Besitzer kassieren Zoll, Feinde und Ausgesperrte verlieren Einkommen, der Spieler bestimmt über seine.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, saveGame, tick, type GameState } from '../src/sim';
import { isShut, straitLoss, straitNeed, straitOwner, STRAIT_IDS, STRAITS, straitsOf, straitStep, STRAIT_WAIT } from '../src/sim/strait';
import { updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const id = (s: GameState, tag: string) => s.countries.findIndex((c) => c.tag === tag);
function start(tag: string) {
  const s = createGame(scn, 4), p = (s.player = id(s, tag));
  s.wars = [];
  const step = () => { s.events = []; s.day += 5 - (s.day % 5); straitStep(s); updateStats(s); };
  step();
  return { s, p, step };
}

it('Jede Meerenge gehört anfangs dem richtigen Land', () => {
  const { s } = start('EGY');
  expect(STRAIT_IDS.map((x) => s.countries[straitOwner(s, x)]?.tag)).toEqual(['EGY', 'SGP', 'IRN', 'PAN', 'TUR', 'ESP', 'YEM', 'DN1']);
  expect(STRAIT_IDS.reduce((n, x) => n + STRAITS[x].share, 0)).toBeCloseTo(1);
  for (const x of STRAIT_IDS) for (const c of s.countries) { const v = straitNeed(s, x, c.id); expect(v).toBeGreaterThan(0.1); expect(v).toBeLessThanOrEqual(1); }
});
it('Zoll lässt sich ändern, aber nicht ständig und nur bei eigenen Meerengen', () => {
  const { s, p, step } = start('EGY');
  expect(s.stats[p].toll).toBeGreaterThan(0.05);
  const was = s.stats[p].toll!;
  expect(applyCommand(s, p, { t: 'strait', id: 'panama', mode: 'high' })).toBe(false);
  expect(applyCommand(s, p, { t: 'strait', id: 'suez', mode: 'high' })).toBe(true);
  expect(applyCommand(s, p, { t: 'strait', id: 'suez', mode: 'free' })).toBe(false);
  step();
  expect(s.stats[p].toll!).toBeGreaterThan(was * 1.5);
  s.day += STRAIT_WAIT;
  expect(applyCommand(s, p, { t: 'strait', id: 'suez', mode: 'free' })).toBe(true);
  step();
  expect(s.stats[p].toll).toBe(0);
  expect(loadGame(saveGame(s)).straits).toEqual(s.straits);
});
it('Ausgesperrte verlieren Einkommen und Zuneigung', () => {
  const { s, p, step } = start('EGY'), foe = id(s, 'ITA'), inc = s.stats[foe].income, rel = s.relations[p * s.countries.length + foe];
  expect(applyCommand(s, p, { t: 'bar', id: 'suez', on: foe, yes: true })).toBe(true);
  expect(applyCommand(s, p, { t: 'bar', id: 'suez', on: foe, yes: true })).toBe(false);
  step();
  expect(isShut(s, 'suez', foe)).toBe(true);
  expect(s.stats[foe].income).toBeLessThan(inc);
  expect(s.stats[foe].income).toBeGreaterThan(inc * (1 - straitLoss(s, 'suez', foe) - 0.05));
  expect(s.relations[p * s.countries.length + foe]).toBeLessThan(rel);
  applyCommand(s, p, { t: 'bar', id: 'suez', on: foe, yes: false });
  step();
  expect(isShut(s, 'suez', foe)).toBe(false);
});
it('Wer die Meerenge erobert, bekommt sie; wer verfeindet ist, wird ausgesperrt', () => {
  const { s, p, step } = start('ITA'), egy = id(s, 'EGY');
  s.relations[p * s.countries.length + egy] = s.relations[egy * s.countries.length + p] = -80;
  step();
  expect(isShut(s, 'suez', p)).toBe(true);
  expect(s.events.some((e) => e.type === 'strait' && e.how === 'shut')).toBe(true);
  s.owner[STRAITS.suez.cell] = p;
  step();
  expect(straitsOf(s, p)).toEqual(['suez']);
  expect(isShut(s, 'suez', p)).toBe(false);
  expect(s.events.some((e) => e.type === 'strait' && e.how === 'got')).toBe(true);
  for (let i = 0; i < 60; i++) tick(s);
}, 60000);
