// Zollpolitik: Freihandel hebt Abkommen beider Seiten, Schutzzölle stärken Fabriken, und Partner merken es.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, dutyCounsel, dutyGain, dutyOf, loadGame, relation, saveGame, type GameState } from '../src/sim';
import { diplomacyStep } from '../src/sim/diplomacy';
import { updateStats } from '../src/sim/state';
import { DUTY, DUTY_DAYS, setDuty } from '../src/sim/duty';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(): { s: GameState; p: number; o: number } {
  const s = createGame(scn, 2), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), o = s.countries.find((c) => c.alive && c.id !== p && c.id > 20)!.id;
  s.trades = [{ a: p, b: o, r: -1 }] as GameState['trades'];
  for (const x of s.cities!) if (s.owner[x.cell] === p) x.b.factory = 1;
  updateStats(s);
  return { s, p, o };
}

it('Die Vorschau stimmt mit dem überein, was der Wechsel wirklich bringt', () => {
  for (const d of [-1, 1] as const) {
    const { s, p } = start(), net = () => s.stats[p].income - s.stats[p].tradeCost!, before = net(), guess = dutyGain(s, p, d);
    expect(applyCommand(s, p, { t: 'duty', v: d })).toBe(true);
    expect(Math.abs(net() - before - guess)).toBeLessThan(0.02 * before);
    expect(Math.sign(net() - before)).toBe(Math.sign(guess));
  }
});
it('Zölle des einen treffen auch den anderen', () => {
  const { s, p, o } = start(), was = s.stats[p].tradeIncome!;
  expect(setDuty(s, o, 1)).toBe(true);
  expect(s.events.at(-1)).toMatchObject({ type: 'duty', country: o, how: 'up' });
  updateStats(s);
  expect(s.stats[p].tradeIncome! / was).toBeCloseTo(1 + DUTY[1].pact, 1);
});
it('Ein Kurs gilt mindestens 180 Tage, Unfug wird abgelehnt', () => {
  const { s, p } = start();
  expect(applyCommand(s, p, { t: 'duty', v: 0 })).toBe(false);
  expect(applyCommand(s, p, { t: 'duty', v: 5 as never })).toBe(false);
  expect(applyCommand(s, p, { t: 'duty', v: 1 })).toBe(true);
  expect(applyCommand(s, p, { t: 'duty', v: 0 })).toBe(false);
  s.day += DUTY_DAYS;
  expect(applyCommand(s, p, { t: 'duty', v: 0 })).toBe(true);
  expect(s.countries[p].duty).toBeUndefined();
});
it('Wer von Fabriken lebt, schützt sie; wer von Abkommen lebt, öffnet sich', () => {
  const { s, p } = start(), st = s.stats[p];
  st.cityIncome = st.income * 0.4; st.tradeCost = 0; s.trades = [];
  expect(dutyCounsel(s, p)).toBe(1);
  const x = start(), big = x.s.countries.filter((c) => c.alive && c.id !== x.p).sort((a, b) => x.s.stats[b.id].income - x.s.stats[a.id].income).slice(0, 12);
  x.s.stats[x.p].cityIncome = 0; x.s.stats[x.p].income = x.s.stats[big[11].id].income;
  x.s.trades = big.map((c) => ({ a: x.p, b: c.id, r: -1 })) as GameState['trades'];
  expect(dutyCounsel(x.s, x.p)).toBe(-1);
});
it('Partner nehmen Schutzzölle übel und mögen Freihandel, und der Spielstand behält den Kurs', () => {
  const after = (d: -1 | 0 | 1) => {
    const { s, p, o } = start();
    if (d) expect(setDuty(s, p, d)).toBe(true);
    for (let i = 1; i <= 20; i++) { s.day = 30 * i; diplomacyStep(s); }
    return relation(s, p, o);
  };
  expect(after(1)).toBeLessThan(after(0));
  expect(after(-1)).toBeGreaterThan(after(0));
  const { s, p } = start();
  setDuty(s, p, 1);
  const t = loadGame(saveGame(s));
  expect(dutyOf(t, p)).toBe(1);
  expect(t.countries[p].nextDuty).toBe(s.countries[p].nextDuty);
});
