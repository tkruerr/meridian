// Goldenes Zeitalter: kostet Stabilität, bricht ab, wenn die Stimmung kippt, und hinterlässt sonst ein Erbe.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, GOLDEN_BREAK, GOLDEN_COST, GOLDEN_DAYS, GOLDEN_FX, GOLDEN_HOLD, GOLDEN_IDS, GOLDEN_REST, goldenBlock, goldenOpen, HEIR_FX, loadGame, saveGame, type GameState } from '../src/sim';
import { goldenStep } from '../src/sim/golden';
import { mods, refreshMods } from '../src/sim/mods';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const run = (s: GameState, days: number) => { for (let i = 0; i < days; i++) { s.day++; s.events = []; goldenStep(s); } };
function ready() {
  const s = createGame(scn, 5), p = (s.player = s.countries.findIndex((c) => c.tag === 'BRA')), k = s.countries[p];
  k.stab = 95; goldenStep(s);
  expect(goldenBlock(s, 'mind')).toBe('soon');
  run(s, GOLDEN_HOLD);
  return { s, p, k };
}
it('Erst nach zwei ruhigen Monaten kommt die Frage; sie lässt sich verschieben', () => {
  const { s, p, k } = ready();
  expect(s.events.some((e) => e.type === 'golden' && e.how === 'ask')).toBe(true);
  expect(goldenOpen(s)).toBe(true);
  k.stab = 88; expect(goldenBlock(s, 'mind')).toBe('low'); expect(goldenOpen(s)).toBe(false);
  k.stab = 95; expect(applyCommand(s, p, { t: 'golden', id: 'later' })).toBe(true);
  run(s, 100); expect(goldenOpen(s)).toBe(false);
  expect(goldenBlock(s, 'mind')).toBe(''); // im Staatsfenster geht es weiterhin
});
it('Wer durchhält, behält das Erbe; dieselbe Zeit kommt nie zweimal', () => {
  const { s, p, k } = ready();
  refreshMods(s); const before = mods(s, p).research;
  expect(applyCommand(s, p, { t: 'golden', id: 'mind' })).toBe(true);
  expect(k.stab).toBe(95 - GOLDEN_COST);
  expect(goldenBlock(s, 'trade')).toBe('busy');
  refreshMods(s); expect(mods(s, p).research - before).toBeCloseTo(GOLDEN_FX.mind.research!);
  expect(loadGame(saveGame(s)).golden).toEqual(s.golden);
  run(s, GOLDEN_DAYS);
  expect(s.events.some((e) => e.type === 'golden' && e.how === 'won')).toBe(true);
  refreshMods(s); expect(mods(s, p).research - before).toBeCloseTo(HEIR_FX.mind.research!);
  k.stab = 95; expect(goldenBlock(s, 'trade')).toBe('wait');
  run(s, GOLDEN_REST + 1);
  expect(goldenBlock(s, 'mind')).toBe('had'); expect(goldenBlock(s, 'trade')).toBe('');
  s.golden!.done = [...GOLDEN_IDS]; expect(goldenOpen(s)).toBe(false);
});
it('Kippt die Stimmung, bleibt nichts', () => {
  const { s, p, k } = ready();
  applyCommand(s, p, { t: 'golden', id: 'trade' });
  k.stab = GOLDEN_BREAK; run(s, 5); expect(s.golden!.cur).toBe('trade');
  k.stab = GOLDEN_BREAK - 1; run(s, 1);
  expect(s.events.some((e) => e.type === 'golden' && e.how === 'lost')).toBe(true);
  expect(s.golden!.cur).toBeUndefined(); expect(s.golden!.done).toBeUndefined();
  expect(applyCommand(s, p, { t: 'golden', id: 'trade' })).toBe(false);
});
