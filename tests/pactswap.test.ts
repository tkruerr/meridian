// Handelsabkommen: Ein volles Land kündigt für den Spieler sein schwächstes Abkommen, wenn es ihn mag.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, pactBlock, pactsOf, pactSlots, pactSwap, SWAP_FRIEND, SWAP_REL } from '../src/sim';
import { bestPact } from '../src/sim/advice';
import { addRelation, relation } from '../src/sim/diplomacy';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function full() {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), b = id('POL');
  const rel = (v: number) => addRelation(s, p, b, v - relation(s, p, b));
  s.trades = ['CZE', 'US1', 'JPN', 'CH1', 'IND'].slice(0, pactSlots(s, b)).map((t) => ({ a: b, b: id(t), r: -1 as const, since: 0 }));
  return { s, p, b, id, rel };
}
it('Erst wer beliebt ist, verdrängt einen kleineren Partner', () => {
  const { s, p, b, id, rel } = full();
  rel(SWAP_REL - 2);
  expect(pactBlock(s, p, b)).toBe('slotsOther');
  rel(SWAP_REL + 2);
  expect(pactSwap(s, b)).toBe(id('CZE'));
  expect(bestPact(s, p)).not.toBe(b);
  const before = relation(s, p, id('CZE')), n = pactsOf(s, b).length;
  expect(applyCommand(s, p, { t: 'pact', target: b })).toBe(true);
  expect(pactsOf(s, b).length).toBe(n);
  expect(pactsOf(s, id('CZE')).length).toBe(0);
  expect(pactsOf(s, p).some((t) => t.a === b || t.b === b)).toBe(true);
  expect(relation(s, p, id('CZE'))).toBeLessThan(before);
  expect(s.events.some((e) => e.type === 'pactSwap' && e.out === id('CZE'))).toBe(true);
});
it('Reichere Partner weichen nur echter Freundschaft, und Bots verdrängen niemanden', () => {
  const { s, b, id, rel } = full();
  s.trades = s.trades!.map((t, i) => ({ ...t, b: [id('US1'), id('CH1'), id('JPN'), id('IND')][i] }));
  rel(SWAP_REL + 5);
  expect(pactSwap(s, b)).toBe(-1);
  rel(SWAP_FRIEND + 5);
  expect(pactSwap(s, b)).toBeGreaterThanOrEqual(0);
  addRelation(s, id('CZE'), b, 80);
  expect(pactBlock(s, id('CZE'), b)).toBe('slotsOther');
});
