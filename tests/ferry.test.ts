import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, FERRY_REL, ferryOpen, ferryStep, gateOpen, isShut, loadGame, PASS_DAYS, passCost, relation, saveGame, straitOwner, straitStep, tick } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const sc = buildScenario(rd('modern'), rd('modern-extras'));
function game(tag: string) {
  const s = createGame(sc, 3), t = (x: string) => s.countries.findIndex((c) => c.tag === x), p = (s.player = t(tag));
  s.day = 5 * 40; straitStep(s); s.countries[p].treasury = 5000;
  return { s, p, t };
}
/** Großbritannien greift Tunesien an und muss durch Gibraltar. */
function asked() {
  const g = game('ESP'), gb = g.t('GB1'), tn = g.t('TUN');
  declareWar(g.s, gb, tn);
  g.s.wars = g.s.wars.filter((w) => w.a === gb && w.b === tn);
  g.s.day = 203; g.s.events.length = 0;
  ferryStep(g.s);
  return { ...g, gb, tn };
}
describe('Bitte um Durchfahrt', () => {
  it('Wer durch die eigene Meerenge in den Krieg will, fragt', () => {
    const { s, gb, tn } = asked();
    expect(ferryOpen(s)).toBe(true);
    expect(s.ferry).toMatchObject({ id: 'gibraltar', who: gb, foe: tn });
    expect(loadGame(saveGame(s)).ferry).toEqual(s.ferry);
  });
  it('Gebühr bringt Gold, Sperre hält ein Jahr', () => {
    const a = asked(), gold = a.s.countries[a.p].treasury;
    expect(applyCommand(a.s, a.p, { t: 'ferry', act: 'fee' })).toBe(true);
    expect(a.s.countries[a.p].treasury).toBeGreaterThan(gold);
    expect(gateOpen(a.s, 'gibraltar', a.gb)).toBe(true);
    const b = asked(), rel = relation(b.s, b.tn, b.p);
    expect(applyCommand(b.s, b.p, { t: 'ferry', act: 'block' })).toBe(true);
    expect(relation(b.s, b.tn, b.p)).toBeCloseTo(Math.min(100, rel + FERRY_REL.block[1]), 0);
    b.s.day = 205; straitStep(b.s);
    expect(gateOpen(b.s, 'gibraltar', b.gb)).toBe(false);
    b.s.day = 600; straitStep(b.s);
    expect(isShut(b.s, 'gibraltar', b.gb)).toBe(false);
  });
  it('Ohne Antwort verfällt die Bitte', () => {
    const { s } = asked();
    s.day += 40; ferryStep(s);
    expect(s.ferry).toBeUndefined();
  });
  it('Eine gesperrte Meerenge lässt sich für ein Jahr öffnen', () => {
    const { s, p, t } = game('FR1'), es = t('ESP');
    s.relations[p * s.countries.length + es] = s.relations[es * s.countries.length + p] = -70;
    s.day = 205; straitStep(s);
    expect(isShut(s, 'gibraltar', p)).toBe(true);
    const gold = s.countries[p].treasury, v = passCost(s, 'gibraltar');
    expect(applyCommand(s, p, { t: 'pass', id: 'gibraltar' })).toBe(true);
    expect(s.countries[p].treasury).toBeCloseTo(gold - v);
    s.day = 210; straitStep(s);
    expect(gateOpen(s, 'gibraltar', p)).toBe(true);
    s.day = 210 + PASS_DAYS; straitStep(s);
    expect(isShut(s, 'gibraltar', p)).toBe(relation(s, es, p) <= -45);
    expect(straitOwner(s, 'gibraltar')).toBe(es);
    expect(() => tick(s)).not.toThrow();
  });
});
