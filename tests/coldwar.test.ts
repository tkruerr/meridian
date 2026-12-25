import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, coldGold, createGame, crisisOpen, deterred, EAST, leagueOf, loadGame, saveGame, sideOf, TALK_HEAT, tick, WEST } from '../src/sim';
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
  it('Am Abgrund: vermitteln, Treue zeigen oder heraushalten', () => {
    const brink = (who: string) => { const g = fresh(who); g.s.cold!.heat = 74.99; g.s.cold!.next = 0; g.s.day = 11; for (let i = 0; i < 40 && !g.s.cold!.crisis; i++) { g.s.cold!.heat = 74.99; g.s.cold!.next = g.s.day; coldStep(g.s); g.s.day++; } expect(crisisOpen(g.s)).toBe(true); return g; };
    const a = brink('CHE'), h = a.s.cold!.heat;
    expect(applyCommand(a.s, a.p, { t: 'brink', act: 'mediate' })).toBe(true);
    expect(a.s.cold!.heat).toBeCloseTo(h - 25);
    expect(applyCommand(a.s, a.p, { t: 'brink', act: 'mediate' })).toBe(false);
    const b = brink('DEU'), n = b.s.armies.filter((x) => x.owner === b.p).length;
    expect(applyCommand(b.s, b.p, { t: 'brink', act: 'loyal' })).toBe(true);
    expect(b.s.armies.filter((x) => x.owner === b.p).length).toBe(n + 1);
    const c = brink('DEU');
    expect(applyCommand(c.s, c.p, { t: 'brink', act: 'out' })).toBe(true);
    expect(sideOf(c.s, c.p)).toBe(-1);
    c.s.cold!.heat = 100;
    coldStep(c.s);
    expect(c.s.cold!.hot).toBe(true);
    expect(atWar(c.s, c.p, c.ru)).toBe(false);
    const u = brink('US1');
    expect(applyCommand(u.s, u.p, { t: 'brink', act: 'out' })).toBe(false);
  });
  it('Steht so im Spielstand', () => {
    const { s } = fresh();
    for (let i = 0; i < 5; i++) tick(s);
    expect(loadGame(saveGame(s)).cold).toEqual(s.cold);
  });
});
