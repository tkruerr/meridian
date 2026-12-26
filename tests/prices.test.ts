// Preise auf Ereigniskarten passen zur Größe des Landes
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, dilemmaCost, tick } from '../src/sim';
import { applyEffect, COST_FLOOR, GAIN_FLOOR } from '../src/sim/dilemma-more';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start(tag: string) { const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === tag)); for (let i = 0; i < 5; i++) tick(s); return { s, p, inc: s.stats[p].income }; }
it('Ein armes Land zahlt nach seinem Einkommen und bekommt trotzdem ein spürbares Geschenk', () => {
  const { s, p, inc } = start('TGO');
  expect(inc).toBeLessThan(GAIN_FLOOR);
  expect(dilemmaCost(s, { kind: 'refugees', other: -1, until: s.day + 9 } as never)).toBeCloseTo(15 * Math.max(COST_FLOOR, inc), 5);
  const old = s.countries[p].treasury;
  applyEffect(s, { gold: -10 }, -1); expect(old - s.countries[p].treasury).toBeCloseTo(10 * Math.max(COST_FLOOR, inc), 5);
  const now = s.countries[p].treasury;
  applyEffect(s, { gold: 10 }, -1); expect(s.countries[p].treasury - now).toBeCloseTo(10 * GAIN_FLOOR, 5);
});
it('Für große Länder ändert sich nichts', () => {
  const { s, inc } = start('CH1');
  expect(inc).toBeGreaterThan(GAIN_FLOOR);
  expect(dilemmaCost(s, { kind: 'refugees', other: -1, until: s.day + 9 } as never)).toBeCloseTo(15 * inc, 5);
});
