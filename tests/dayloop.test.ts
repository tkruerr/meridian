import { describe, expect, it } from 'vitest';
import { createGame, tick, type GameState } from '../src/sim';
import { DayLoop } from '../src/ui/dayloop';
import { buildScenario } from '../src/data/scenario';
import fs from 'node:fs';

const json = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));

/** Uhr, die bei jeder Abfrage eine Millisekunde weiterläuft. */
const ticking = () => { let t = 0; return () => ++t; };
describe('Spieltag in Teilen', () => {
  it('ergibt dieselbe Welt wie am Stück gerechnet', () => {
    const scn = buildScenario(json('modern'), json('modern-extras')), a = createGame(scn, 7), b = createGame(scn, 7), loop = new DayLoop(ticking());
    for (let d = 0; d < 25; d++) {
      tick(a);
      let turns = 1;
      while (!loop.run(b, 0)) turns++;
      expect(turns).toBeGreaterThan(20);
      expect(loop.busy).toBe(false);
    }
    expect(b.day).toBe(a.day);
    expect(b.rng).toBe(a.rng);
    expect(Buffer.from(b.owner.buffer).equals(Buffer.from(a.owner.buffer))).toBe(true);
    expect(JSON.stringify([b.armies, b.countries, b.wars])).toBe(JSON.stringify([a.armies, a.countries, a.wars]));
  });

  it('hält sich an die Zeit, rechnet auf Wunsch zu Ende und verwirft beim Laden', () => {
    let left = 0;
    const s = {} as GameState, loop = new DayLoop(ticking(), function* () { for (left = 100; left > 0; left--) yield; });
    expect(loop.run(s, 10)).toBe(false);
    expect(loop.busy).toBe(true);
    expect(left).toBeGreaterThan(80);
    expect(loop.run(s, Infinity)).toBe(true);
    expect(loop.busy).toBe(false);
    loop.run(s, 0);
    loop.drop();
    expect(loop.busy).toBe(false);
  });

  it('lässt je Bild Platz fürs Zeichnen', () => {
    const loop = new DayLoop();
    loop.cost = 60;
    expect(loop.budget(20, 16.7)).toBeLessThanOrEqual(9);
    expect(loop.budget(20, 100)).toBeLessThanOrEqual(16);
    loop.cost = 5;
    expect(loop.budget(2, 16.7)).toBe(4);
  });
});
