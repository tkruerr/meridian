import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, buyCost, CALL_TERM, createGame, helper, loomFoe, loomHolds, shieldsOf, type LoomAct } from '../src/sim';
import { power } from '../src/sim/ai-diplomacy';
import { wouldAttack } from '../src/sim/ai-war';
import { shieldStep } from '../src/sim/shield';
import { hasTruce } from '../src/sim/state';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const sc = buildScenario(rd('modern'), rd('modern-extras'));
const fresh = () => {
  const s = createGame(sc, 3), tag = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = tag('PRT')), e = tag('ESP'), n = s.countries.length;
  s.countries[p].treasury = 500;
  s.relations[p * n + e] = s.relations[e * n + p] = -60;
  s.countries[e].plan = { target: p, cell: s.countries[e].capital, until: 200, seen: 0 };
  return { s, p, e };
};
const go = (act: LoomAct) => { const g = fresh(); expect(applyCommand(g.s, g.p, { t: 'loom', act })).toBe(true); return g; };
describe('Aufmarsch an der Grenze', () => {
  it('Wer zahlt, bekommt ein Jahr Ruhe', () => {
    const f = fresh(), v = buyCost(f.s, f.e), { s, p, e } = go('buy');
    expect(loomFoe(f.s)).toBe(f.e);
    expect(s.countries[p].treasury).toBeCloseTo(500 - v);
    expect(hasTruce(s, p, e)).toBe(true);
    expect(s.countries[e].plan).toBeUndefined();
  });
  it('Eine Schutzmacht hilft zwei Jahre lang', () => {
    const f = fresh(), by = helper(f.s, f.e);
    expect(power(f.s, by)).toBeGreaterThan(0.5 * power(f.s, f.e));
    const before = JSON.stringify(f.s.guarantees);
    expect(typeof loomHolds(f.s, 'call')).toBe('boolean');
    expect(JSON.stringify(f.s.guarantees)).toBe(before); // die Schätzung ändert nichts
    const { s, p } = go('call');
    expect(shieldsOf(s, p)).toEqual([by]);
    s.day += CALL_TERM;
    shieldStep(s);
    expect(shieldsOf(s, p)).toEqual([]);
  });
  it('Stärke zeigen startet ein Manöver, und die Karte kommt nur einmal', () => {
    const { s, p, e } = go('show');
    expect(s.drill?.id).toBe('show');
    expect(loomFoe(s)).toBe(-1);
    expect(applyCommand(s, p, { t: 'loom', act: 'none' })).toBe(false);
    if (wouldAttack(s, e)) expect(s.countries[e].plan).toBeDefined();
  });
});
