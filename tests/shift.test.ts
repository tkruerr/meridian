// Einkommen seit einem Monat: Die Gründe ergeben zusammen genau den Unterschied, und der richtige steht vorn.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, incomeDrop, incomeShift, incomeSnap, loadGame, saveGame, shiftParts, shiftStep, SHIFT_DROP, SHIFT_KEEP, tick, type GameState } from '../src/sim';
import { refreshMods } from '../src/sim/mods';
import { updateStats } from '../src/sim/state';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(tag = 'KEN') {
  const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === tag));
  s.countries[p].stab = 60;
  fresh(s);
  return { s, p, k: s.countries[p] };
}
const fresh = (s: GameState) => { refreshMods(s); updateStats(s); };
const sum = (l: [string, number][]) => l.reduce((n, x) => n + x[1], 0);

it('Ein einzelner Grund steht mit seinem ganzen Betrag da', () => {
  const { s, k } = start();
  s.day = 10; shiftStep(s);
  expect(s.snaps).toHaveLength(1);
  expect(incomeShift(s)).toBeNull();
  k.tax = -1; s.day = 40; fresh(s);
  const x = incomeShift(s)!;
  expect(x.from).toBe(10);
  expect(x.parts[0][0]).toBe('law');
  expect(x.parts[0][1]).toBeCloseTo(-0.12 * s.stats[s.player].gross!, 6);
  expect(incomeDrop(s)!.why).toBe('law');
});

it('Weltkrise, Stabilität und Forschung werden getrennt genannt', () => {
  const { s, k } = start();
  s.day = 10; shiftStep(s);
  s.worldEvent = { kind: 'crisis', until: 999 }; k.stab = 40; k.techs = [...k.techs ?? [], 'industry']; s.day = 40; fresh(s);
  const parts = Object.fromEntries(incomeShift(s)!.parts);
  expect(parts.world).toBeLessThan(0);
  expect(parts.calm).toBeLessThan(0);
  expect(parts.tech).toBeGreaterThan(0);
  expect(incomeDrop(s)!.part).toBeGreaterThanOrEqual(SHIFT_DROP);
});

it('Im laufenden Spiel geht die Rechnung immer auf, und der Vergleich bleibt im Spielstand', () => {
  const { s, p } = start('BRA');
  for (const area of ['eco', 'science', 'home', 'abroad'] as const) applyCommand(s, p, { t: 'deputy', area, on: true });
  let old = incomeSnap(s), seen = 0;
  while (s.day < 400) {
    tick(s);
    if (s.day % 30) continue;
    const now = incomeSnap(s), diff = now.income - old.income;
    expect(sum(shiftParts(old, now))).toBeCloseTo(diff, 6);
    if (Math.abs(diff) > 0.001) seen++;
    old = now;
  }
  expect(seen).toBeGreaterThan(5);
  expect(s.snaps).toHaveLength(SHIFT_KEEP);
  expect(loadGame(saveGame(s)).snaps).toEqual(s.snaps);
});

it('Jeder Grund hat einen Namen und eine Erklärung', () => {
  const x = incomeSnap(start().s);
  for (const key of ['land', 'world', 'city', ...Object.keys(x.fx), ...Object.keys(x.add)]) for (const l of [deFront, enFront] as unknown as Record<string, string>[]) {
    expect(l['ish_' + key], key).toBeTruthy();
    expect(l['ish_h_' + key], key).toBeTruthy();
  }
});
