// Vorschläge für einen eigenen Staatenbund.
import fs from 'node:fs';
import { expect, it, vi } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { allianceAnswer, applyCommand, atWar, createGame, pactBlock, tick } from '../src/sim';
import { partners } from '../src/ui/league';
import { pactGain } from '../src/ui/windows';

vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' })); // Flaggen brauchen einen Browser

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('schlägt zuerst Länder vor, die ein Bündnis annehmen, und nie einen Gegner', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'IDN'));
  for (let d = 0; d < 30; d++) tick(s);
  const list = partners(s, p), yes = s.countries.filter((k) => k.id !== p && k.alive && allianceAnswer(s, k.id, p).ok);
  expect(list).toHaveLength(3);
  expect(list.filter((c) => allianceAnswer(s, c, p).ok)).toHaveLength(Math.min(3, yes.length));
  applyCommand(s, p, { t: 'declareWar', target: list[0] });
  expect(atWar(s, p, list[0])).toBe(true);
  expect(partners(s, p)).not.toContain(list[0]);
});
it('nennt beim Handelsabkommen den Gewinn, der danach wirklich eintrifft', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'POL'));
  for (let d = 0; d < 5; d++) tick(s);
  const o = s.countries.filter((k) => k.id !== p && pactBlock(s, p, k.id) === '').sort((a, b) => s.stats[b.id].income - s.stats[a.id].income)[0].id;
  const want = pactGain(s, p, o), before = s.stats[p].tradeIncome ?? 0;
  expect(applyCommand(s, p, { t: 'pact', target: o })).toBe(true);
  expect(want).toBeGreaterThan(0);
  expect(((s.stats[p].tradeIncome ?? 0) - before) / want).toBeCloseTo(1, 0);
});
