import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { BRK_CELLS, BRK_MOOD, brokerAdvice, brokerBids, brokerLand, brokerStep, createGame, meetBroker, tick, type GameState } from '../src/sim';

const read = (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const world = (tag = 'POL'): GameState => {
  const s = createGame(scn, 4); s.player = s.countries.findIndex((c) => c.tag === tag);
  tick(s); delete s.asked; delete s.broker; s.countries[s.player].treasury = 1e7; s.day = 400; s.wars.length = 0; return s;
};
const open = (s: GameState): void => { brokerStep(s); s.broker!.next = s.day - 100; delete s.asked; brokerStep(s); };
describe('Maklerin Lotte Häusle', () => {
  it('bietet Land der Nachbarn an, Kauf gehört sofort dazu', () => {
    const s = world(); open(s);
    expect(s.broker!.card).toBe('list');
    const n = s.broker!.list![0], land = brokerLand(s, n), gold = s.countries[s.player].treasury;
    expect(land.length).toBeGreaterThanOrEqual(BRK_CELLS);
    expect(meetBroker(s, 'pick', -1)).toBe(false);
    expect(meetBroker(s, 'pick', n)).toBe(true);
    const { pay } = brokerBids(s);
    expect(meetBroker(s, 'pay')).toBe(true);
    expect(land.every((i) => s.owner[i] === s.player)).toBe(true);
    expect(s.countries[s.player].treasury).toBeCloseTo(gold - pay);
    expect(s.broker!.won).toBe(true);
    expect(meetBroker(s, 'ok')).toBe(true);
    expect(s.broker!.card).toBeUndefined();
    expect(s.broker!.next).toBeGreaterThan(s.day + 200);
  });
  it('wird nach zu vielen frechen Geboten sauer und verkauft nicht', () => {
    let lost = 0;
    for (let r = 0; r < 12; r++) {
      const s = world(); s.relSeed = r * 77 + 1; open(s); const n = s.broker!.list![0]; meetBroker(s, 'pick', n);
      for (let i = 0; i < BRK_MOOD && s.broker!.card === 'deal'; i++) meetBroker(s, 'low');
      expect(s.broker!.card).toBe('done');
      if (!s.broker!.won) { lost++; expect(brokerLand(s, n).length).toBeGreaterThan(0); }
    }
    expect(lost).toBeGreaterThan(2); expect(lost).toBeLessThan(12);
  });
  it('der Rat des Ministers endet immer und zahlt meist weniger als verlangt', () => {
    let sum = 0, won = 0;
    for (let r = 0; r < 12; r++) {
      const s = world('POL');
      s.countries[s.player].treasury = 1e7; s.relSeed = r * 31 + 5; open(s);
      let i = 0;
      while (s.broker!.card && s.broker!.card !== 'done' && i++ < 12) { const [a, at] = brokerAdvice(s); expect(meetBroker(s, a, at)).toBe(true); }
      expect(i).toBeLessThan(12);
      if (s.broker!.won) { won++; sum += s.broker!.ask! / s.broker!.first!; }
    }
    expect(won).toBeGreaterThan(5); expect(sum / won).toBeLessThan(0.9); console.log('Preis', sum / won, won);
  });
});
