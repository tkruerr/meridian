import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, drillBlock, DRILL_DAYS, tick, type DrillKind } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { DEFAULT_PARAMS } from '../src/sim/ai-params';
import { warAppeal } from '../src/sim/ai-war';
import { formAlliance, relation } from '../src/sim/diplomacy';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const sc = buildScenario(rd('modern'), rd('modern-extras'));
const fresh = () => {
  const s = createGame(sc, 3), tag = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = tag('POL'));
  s.countries[p].treasury = 500;
  return { s, p, tag };
};
const run = (id: DrillKind) => {
  const g = fresh(), cze = g.tag('CZE');
  if (id === 'joint') formAlliance(g.s, g.p, cze);
  const rel = relation(g.s, g.p, g.tag('LTU'));
  expect(applyCommand(g.s, g.p, { t: 'drill', id })).toBe(true);
  expect(applyCommand(g.s, g.p, { t: 'drill', id })).toBe(false);
  const after = relation(g.s, g.p, g.tag('LTU'));
  for (let i = 0; i <= DRILL_DAYS && g.s.drill; i++) { g.s.wars = []; tick(g.s); }
  const xp = (c: number) => Math.max(...g.s.armies.filter((a) => a.owner === c).map((a) => a.xp ?? 0));
  return { ...g, cze, xp, drop: after - rel };
};
describe('Manöver', () => {
  it('Jede Art bringt etwas anderes', () => {
    const quiet = run('quiet'), show = run('show'), joint = run('joint');
    expect(quiet.xp(quiet.p)).toBeGreaterThan(show.xp(show.p));
    expect(quiet.drop).toBe(0);
    expect(show.drop).toBeLessThan(0);
    expect(joint.xp(joint.cze)).toBeGreaterThan(0.1);
    expect(show.s.drillAwe?.id).toBe('show');
    expect(drillBlock(quiet.s, 'quiet')).toBe('wait');
  });
  it('Eine Machtprobe schreckt Angreifer ab', () => {
    const { s, p, tag } = fresh(), r = tag('DEU'), n = s.countries.length;
    s.relations[p * n + r] = s.relations[r * n + p] = -60;
    const par = { ...DEFAULT_PARAMS, warRatio: 50, warThreat: 0 }, before = warAppeal(s, r, p, par);
    s.drillAwe = { id: 'show', until: s.day + 100 };
    expect(before).toBeGreaterThan(0);
    expect(warAppeal(s, r, p, par)).toBeLessThan(before);
  });
  it('Ohne Verbündete kein gemeinsames Manöver, im Krieg gar keines', () => {
    const { s, p, tag } = fresh();
    expect(drillBlock(s, 'joint')).toBe('ally');
    expect(applyCommand(s, p, { t: 'drill', id: 'quiet' })).toBe(true);
    declareWar(s, p, tag('LTU'));
    expect(s.wars.length).toBeGreaterThan(0);
    tick(s);
    expect(s.drill).toBeUndefined();
    expect(drillBlock(s, 'quiet')).toBe('war');
  });
});
