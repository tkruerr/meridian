// Volle Kraft: Auf hoher See fahren Schiffe schneller, vor der Küste und bei feindlichen Flotten nicht. Und ein Krieg schläft nicht ein, solange das Heer noch fährt.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, fullSteam, LINER_SPEED, marchDays, tick } from '../src/sim';
import { declareWar, orderMove } from '../src/sim/actions';
import { napStep } from '../src/sim/nap';
import { LINER_MIN, sailDays, speedOf } from '../src/sim/war';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function world() {
  const s = createGame(scn, 14), id = (t: string) => s.countries.findIndex((c) => c.tag === t), gb = (s.player = id('GB1')), foe = id('BHS');
  s.alliances = []; s.day = 100; delete s.storm;
  const a = s.armies.find((x) => x.owner === gb && x.kind !== 'fleet')!;
  a.cell = s.countries[gb].capital; declareWar(s, gb, foe);
  return { s, gb, foe, a, cap: s.countries[foe].capital };
}
it('Weit draußen geht es mit voller Kraft, vor dem Ziel vorsichtig, und die Anzeige rechnet damit', () => {
  const { s, a, cap } = world();
  expect(orderMove(s, a, cap)).toBe(true); expect(fullSteam(s, a)).toBe(false); // noch an Land
  const cells = a.path.length + 1, days = marchDays(s, a)!.days;
  expect(cells).toBeGreaterThan(100); expect(days).toBeLessThan(cells * 0.65); expect(Math.abs(days - sailDays(cells))).toBeLessThan(15);
  while (s.terrain[a.cell] !== 0 || s.terrain[a.next] !== 0) { a.cell = a.next; a.next = a.path.shift()!; }
  const slow = speedOf(s, { ...a, path: a.path.slice(-LINER_MIN + 1) });
  expect(fullSteam(s, a)).toBe(true); expect(speedOf(s, a)).toBeCloseTo(slow * LINER_SPEED);
});
it('Eine feindliche Flotte in der Nähe bremst, eine neutrale nicht', () => {
  const { s, foe, a, cap } = world(), fleet = s.armies.find((x) => x.kind === 'fleet')!;
  orderMove(s, a, cap); while (s.terrain[a.cell] !== 0 || s.terrain[a.next] !== 0) { a.cell = a.next; a.next = a.path.shift()!; }
  s.armies = s.armies.filter((x) => x === a || x === fleet); fleet.cell = a.path[2];
  fleet.owner = s.countries.findIndex((c) => c.tag === 'CHE'); expect(fullSteam(s, a)).toBe(true);
  fleet.owner = foe; expect(fullSteam(s, a)).toBe(false);
});
it('Solange das Heer übers Meer fährt oder sich vor der Küste sammelt, gilt der Krieg nicht als vergessen', () => {
  const nap = (put: (x: ReturnType<typeof world>) => void) => {
    const x = world(); x.s.armies = x.s.armies.filter((q) => q === x.a); put(x); x.s.day = 100 + 141; delete x.s.asked; napStep(x.s); return x.s.nap?.until !== undefined;
  };
  const sail = (x: ReturnType<typeof world>) => { orderMove(x.s, x.a, x.cap); while (x.s.terrain[x.a.cell] !== 0) { x.a.cell = x.a.next; x.a.next = x.a.path.shift()!; } };
  expect(nap(() => {})).toBe(true);
  expect(nap(sail)).toBe(false);
  expect(nap((x) => { sail(x); while (x.a.path.length > 5) { x.a.cell = x.a.next; x.a.next = x.a.path.shift()!; } x.a.path = []; x.a.next = -1; })).toBe(false);
});
it('Mit Ministern nimmt Großbritannien die Bahamas ein', () => {
  const s = createGame(scn, 14), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('GB1')), foe = id('BHS');
  for (const area of ['home', 'army', 'abroad'] as const) applyCommand(s, p, { t: 'deputy', area, on: true });
  for (let d = 0; d < 93; d++) tick(s);
  const cap = s.countries[foe].capital; expect(applyCommand(s, p, { t: 'declareWar', target: foe })).toBe(true);
  let got = false; for (let d = 0; d < 260 && !got; d++) { tick(s); got = s.owner[cap] === p; }
  expect(got).toBe(true);
}, 60000);
