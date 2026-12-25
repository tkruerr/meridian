// Bots: messbar stärker als die eingefrorene erste KI, planen Kriege, bleiben berechenbar.
import { describe, expect, it } from 'vitest';
import { duels, scenario } from '../tools/arena';
import { createGame, loadGame, saveGame, tick } from '../src/sim';
import { DEFAULT_PARAMS } from '../src/sim/ai-params';
import { warPlan } from '../src/sim/ai-war';
import { atWar } from '../src/sim/state';
import { blocTags } from '../src/sim/blocs';
import { relation } from '../src/sim';

describe('Bots', () => {
  it('gewinnen Zweikämpfe gegen die erste KI deutlich', () => {
    const r = [0, 1].map((flip) => duels(DEFAULT_PARAMS, null, 7, flip, 360));
    expect((r[0].score + r[1].score) / 2).toBeGreaterThan(0.25);
    expect(r[0].capA + r[1].capA).toBeGreaterThan(r[0].capB + r[1].capB);
  }, 60000);

  it('sammeln vor einem Krieg Truppen an der Grenze; der Plan übersteht das Speichern', () => {
    const s = createGame(scenario(), 3, { aiAggression: 0 });
    for (let d = 0; d < 5; d++) tick(s);
    const id = s.countries.find((c) => c.alive && (warPlan(s, c.id, DEFAULT_PARAMS, 1), c.plan))!.id;
    const plan = s.countries[id].plan!;
    expect(s.owner[plan.cell]).toBe(id);
    expect(atWar(s, id, plan.target)).toBe(false);
    expect(loadGame(saveGame(s)).countries[id].plan).toEqual(plan);
  });

  it('warnen den Spieler vor einem Aufmarsch und lassen ihm Zeit', () => {
    const s = createGame(scenario(), 3, { aiAggression: 0 });
    const id = s.countries.find((c) => c.alive && (warPlan(s, c.id, DEFAULT_PARAMS, 1), c.plan))!.id;
    const p = (s.player = s.countries[id].plan!.target);
    let seen = 0, war = 0;
    for (let d = 0; d < 200 && !war; d++) {
      tick(s);
      for (const e of s.events) { if (e.type === 'massing' && e.on && e.from === id) seen ||= s.day; if (e.type === 'war' && e.a === id && e.b === p) war = s.day; }
      if (!s.countries[id].plan) break;
    }
    expect(seen).toBeGreaterThan(0);
    if (war) expect(war - seen).toBeGreaterThanOrEqual(12);
  });

  it('spielen dieselbe Welt immer gleich', () => {
    const run = () => { const s = createGame(scenario(), 11, { aiAggression: 2 }); for (let d = 0; d < 200; d++) tick(s); return [...s.owner].reduce((a, x, i) => (a * 31 + x * (i % 97)) | 0, 7) + '/' + s.countries.map((c) => c.treasury.toFixed(3)).join(); };
    expect(run()).toBe(run());
  }, 60000);

  it('kennen Freunde und Rivalen der heutigen Welt, aber nicht in anderen Startwelten', () => {
    const s = createGame(scenario(), 3, { mode: 'modern' }), e = createGame(scenario(), 3, { mode: 'equal' });
    const id = (t: string) => s.countries.findIndex((c) => c.tag === t);
    expect(blocTags().filter((t) => id(t) < 0)).toEqual([]);
    expect(relation(s, id('US1'), id('CAN'))).toBeGreaterThanOrEqual(25);
    expect(relation(s, id('KOR'), id('PRK'))).toBeLessThanOrEqual(-40);
    expect(Math.abs(relation(e, id('KOR'), id('PRK')))).toBeLessThanOrEqual(20);
  });
});
