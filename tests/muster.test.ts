// Zu wenig Truppen im Krieg: Hinweis, ein Klick, laufender Nachschub.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, bareLand, createGame, loadGame, saveGame, shortArmies, tick } from '../src/sim';
import { bestTarget } from '../src/sim';
import { recruitCost } from '../src/sim/actions';
import { musterRoom } from '../src/sim/muster';
import { updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const start = (me: string, foe: string) => {
  const s = createGame(scn, 1), id = (t: string) => s.countries.findIndex((c) => c.tag === t);
  s.player = id(me);
  for (let d = 0; d < 10; d++) tick(s);
  expect(shortArmies(s)).toBe(0);
  applyCommand(s, s.player, { t: 'declareWar', target: id(foe) });
  return s;
};

it('sagt, wie viele Armeen fehlen, und sie lassen sich wirklich aufstellen', () => {
  const s = start('IND', 'PAK'), n = shortArmies(s);
  expect(n).toBeGreaterThan(1);
  for (let i = 0; i < n; i++) expect(applyCommand(s, s.player, { t: 'recruit' })).toBe(true);
  expect(shortArmies(s)).toBe(0);
});
it('laufender Nachschub hält das Land und behält eine Reserve', () => {
  const run = (on: boolean) => { let s = start('IND', 'PAK'); if (on) { expect(applyCommand(s, s.player, { t: 'muster', on })).toBe(true); s = loadGame(saveGame(s)); } for (let d = 0; d < 120; d++) tick(s); return s; };
  const a = run(true), b = run(false), p = a.player;
  expect(a.stats[p].cells).toBeGreaterThan(b.stats[p].cells * 1.1);
  expect(a.stats[p].armies).toBeGreaterThan(b.stats[p].armies);
  expect(a.countries[p].treasury).toBeGreaterThan(10 * a.stats[p].income);
});
it('schlägt keinen Zwergstaat vor, wenn ein lohnenderer Gegner da ist', () => {
  const s = createGame(scn, 1), p = (s.player = s.countries.findIndex((c) => c.tag === 'ITA'));
  for (let d = 0; d < 10; d++) tick(s);
  const b = bestTarget(s, p);
  if (b) expect(['VAT', 'MCO', 'SMR']).not.toContain(s.countries[b.c].tag);
});
it('ganz ohne Armee: auch mit wenigen Rekruten lässt sich eine kleine aufstellen, sonst steht der Grund da', () => {
  const s = createGame(scn, 1), p = (s.player = s.countries.findIndex((c) => c.tag === 'FR1')), k = s.countries[p];
  tick(s);
  expect(bareLand(s)).toBe(null);
  s.armies = s.armies.filter((a) => a.owner !== p);
  k.treasury = 400; k.manpower = 5000;
  expect(bareLand(s)).toBe('raise');
  k.treasury = 0;
  expect(bareLand(s)).toBe('gold');
  k.manpower = 1000;
  expect(bareLand(s)).toBe('men');
  k.manpower = 5000; k.treasury = 400;
  expect(applyCommand(s, p, { t: 'recruit' })).toBe(true);
  expect(bareLand(s)).toBe(null);
});
it('Gegen einen stärkeren Feind geht das letzte Gold ins Heer, sonst bleibt eine Rücklage', () => {
  const s = start('DEU', 'FR1'), p = s.player, foe = s.countries.findIndex((c) => c.tag === 'FR1'), k = s.countries[p];
  const room = (men: number) => { for (const a of s.armies) if (a.owner === foe) a.strength = men; updateStats(s); k.treasury = recruitCost(s, p) + 5 * s.stats[p].income; return musterRoom(s); };
  expect(room(40000)).toBe(1);
  expect(room(2000)).toBe(0);
});
