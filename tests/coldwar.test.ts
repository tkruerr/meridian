import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, coldGold, createGame, deterred, EAST, leagueOf, loadGame, saveGame, sideOf, TALK_HEAT, tick, WEST } from '../src/sim';
import { coldStep } from '../src/sim/cold';
import { relation } from '../src/sim/diplomacy';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const sc = buildScenario(rd('modern'), rd('modern-extras'));
const fresh = (who = 'CHE') => {
  const s = createGame(sc, 3, { mode: 'cold' }), id = (t: string) => s.countries.findIndex((c) => c.tag === t);
  s.player = id(who);
  s.countries[s.player].treasury = 500;
  return { s, id, p: s.player, us: id('US1'), ru: id('RUS') };
};
describe('Startwelt Kalter Krieg', () => {
  it('Zwei Bünde stehen sich gegenüber und schrecken sich ab', () => {
    const { s, id, p, us, ru } = fresh();
    expect(WEST.every((x) => sideOf(s, id(x)) === 0) && EAST.every((x) => sideOf(s, id(x)) === 1)).toBe(true);
    expect(sideOf(s, p)).toBe(-1);
    expect(relation(s, us, ru)).toBeLessThan(-20);
    expect(relation(s, us, id('GB1'))).toBeGreaterThan(25);
    expect(deterred(s, us, ru)).toBe(true);
    expect(createGame(sc, 3).cold).toBeUndefined();
  });
  it('Gespräche senken die Spannung, Waffen bringen Gold und treiben sie hoch', () => {
    const a = fresh(), h = a.s.cold!.heat;
    expect(applyCommand(a.s, a.p, { t: 'cold', act: 'talk' })).toBe(true);
    expect(a.s.cold!.heat).toBeCloseTo(h + TALK_HEAT);
    expect(applyCommand(a.s, a.p, { t: 'cold', act: 'arms' })).toBe(false); // erst wieder nach der Pause
    const b = fresh(), gold = coldGold(b.s, 'arms');
    applyCommand(b.s, b.p, { t: 'cold', act: 'arms' });
    expect(b.s.countries[b.p].treasury).toBeCloseTo(500 + gold);
    expect(b.s.cold!.heat).toBeGreaterThan(h);
  });
  it('Bei 100 ziehen beide Blöcke in den Krieg, auch der Spieler in seinem Bund', () => {
    const { s, p, us, ru } = fresh('DEU');
    s.cold!.heat = 100;
    coldStep(s);
    expect(s.cold!.hot).toBe(true);
    expect(atWar(s, us, ru) && atWar(s, p, ru)).toBe(true);
    s.wars = []; s.warMatrix.fill(0);
    coldStep(s);
    expect(s.cold!.hot).toBeUndefined();
  });
  it('Bei 0 kommt das Tauwetter, und ein zerfallener Bund entscheidet den Kalten Krieg', () => {
    const { s, p } = fresh(), gold = s.countries[p].treasury;
    s.cold!.talks = 1;
    s.wars = [];
    s.cold!.heat = 1;
    applyCommand(s, p, { t: 'cold', act: 'talk' });
    s.cold!.next = 99;
    s.cold!.heat = 0;
    coldStep(s);
    expect(s.cold).toBeUndefined();
    expect(s.countries[p].treasury).toBeGreaterThan(gold);
    const b = fresh();
    leagueOf(b.s, b.ru)!.members = [];
    b.s.leagues = b.s.leagues!.filter((l) => l.members.length);
    coldStep(b.s);
    expect(b.s.cold).toBeUndefined();
    expect(b.s.events.some((e) => e.type === 'cold' && e.how === 'fall' && e.on === b.ru)).toBe(true);
  });
  it('Steht so im Spielstand', () => {
    const { s } = fresh();
    for (let i = 0; i < 5; i++) tick(s);
    expect(loadGame(saveGame(s)).cold).toEqual(s.cold);
  });
});
