// Tourismus: Sehenswertes bringt Gäste, Krieg vertreibt sie, Werbung lohnt sich nur mit Sehenswertem.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { adBlock, adCost, adCounsel, adGain, AD_DAYS, applyCommand, cashTotals, createGame, loadGame, saveGame, tick, visitOf, VISIT_CAP } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { updateStats } from '../src/sim/state';
import { ledger } from '../src/ui/ledger';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(sights = true) {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'BRA'));
  tick(s);
  s.countries[p].treasury = 1e6;
  if (sights) { s.countries[p].wonders = ['test']; const x = s.cities!.find((q) => s.owner[q.cell] === p)!; x.grand = { id: 'fair', done: 1 }; x.b.port = 1; }
  updateStats(s);
  return { s, p };
}
it('Sehenswertes bringt Gold, das im Haushalt einen eigenen Posten hat', () => {
  const none = start(false), { s, p } = start(), v = s.stats[p].visit!;
  expect(v).toBeGreaterThan(none.s.stats[none.p].visit!);
  expect(visitOf(s, p).sights.slice(0, 3).map(([, n]) => n)).toEqual([1, 1, 1]);
  expect(visitOf(s, p).guests).toBeGreaterThan(1e6);
  expect(ledger(s, p).inc.find(([k]) => k === 'visit')?.[1]).toBeCloseTo(v, 6);
  s.countries[p].wonders = Array.from({ length: 9 }, (_, i) => `w${i}`);
  expect(visitOf(s, p)).toMatchObject({ share: VISIT_CAP, full: true });
});
it('Im Krieg bleiben die meisten Gäste weg und Werbung ist nicht möglich', () => {
  const { s, p } = start(), before = visitOf(s, p).share, foe = s.countries.find((c) => c.alive && c.id !== p)!.id;
  declareWar(s, p, foe);
  expect(visitOf(s, p).share).toBeLessThan(before / 2);
  expect(adBlock(s, p)).toBe('war');
  expect(applyCommand(s, p, { t: 'advert' })).toBe(false);
});
it('Werbung verdoppelt die Gäste, läuft aus und bleibt im Spielstand', () => {
  const { s, p } = start(), cost = adCost(s, p), gain = adGain(s, p), v = s.stats[p].visit!, gold = s.countries[p].treasury;
  expect(adCounsel(s, p)).toEqual({ cost, gain });
  expect(applyCommand(s, p, { t: 'advert' })).toBe(true);
  expect(gold - s.countries[p].treasury).toBeCloseTo(cost, 6);
  expect(cashTotals(s).find((x) => x.key === 'trade')?.out).toBeCloseTo(cost, 6);
  updateStats(s);
  expect(s.stats[p].visit!).toBeCloseTo(2 * v, 6);
  expect(gain).toBeCloseTo(v * AD_DAYS, 6);
  expect(applyCommand(s, p, { t: 'advert' })).toBe(false);
  expect(adBlock(loadGame(saveGame(s)), p)).toBe('runs');
  s.day += AD_DAYS;
  expect(adBlock(s, p)).toBe('');
});
it('Ohne Sehenswertes rät niemand zur Werbung', () => {
  const { s, p } = start(false);
  s.trades = []; for (const x of s.cities!) delete x.b.port;
  updateStats(s);
  expect(adGain(s, p)).toBe(0);
  expect(adCounsel(s, p)).toBeNull();
});
