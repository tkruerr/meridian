// Baustellen: Technik und Größe des Landes erlauben mehr auf einmal.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, buildBlock, buildJobs, buildSlots, citiesOf, createGame, tick } from '../src/sim';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const start = (tag: string) => { const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === tag)); s.countries[p].treasury = 1e5; tick(s); return { s, p }; };

it('Kleine Länder beginnen mit drei Baustellen, Technik bringt mehr', () => {
  const { s, p } = start('DEU'), k = s.countries[p];
  k.techs = k.techs?.filter((t) => t !== 'rail' && t !== 'automation');
  expect(buildSlots(s, p)).toBe(3);
  (k.techs ??= []).push('rail');
  expect(buildSlots(s, p)).toBe(4);
  k.techs.push('automation');
  expect(buildSlots(s, p)).toBe(5);
});
it('Große Länder bauen an mehr Orten zugleich, aber nicht beliebig', () => {
  const { s, p } = start('US1'), max = buildSlots(s, p);
  expect(max).toBeGreaterThan(3);
  const own = citiesOf(s, p);
  for (const i of own.slice(0, max)) expect(applyCommand(s, p, { t: 'city', city: i, b: 'factory' })).toBe(true);
  expect(buildJobs(s, p)).toBe(max);
  expect(buildBlock(s, p, own[max], 'factory')).toBe('slots');
  for (const c of s.countries) expect(buildSlots(s, c.id)).toBeLessThanOrEqual(8);
});
