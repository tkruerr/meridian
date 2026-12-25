import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { annexDay, applyCommand, createGame, RULES, ruleDrift, tick, type VassalRule } from '../src/sim';
import { vassalize } from '../src/sim/actions';
import { relation } from '../src/sim/diplomacy';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const sc = buildScenario(rd('modern'), rd('modern-extras'));
/** Ein Jahr mit Litauen als Vasall Polens unter einer Linie. */
function year(id: VassalRule, days = 300) {
  const s = createGame(sc, 3), tag = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = tag('POL')), v = tag('LTU'), k = s.countries[p];
  vassalize(s, v, p);
  const n = s.countries.length;
  s.relations[p * n + v] = s.relations[v * n + p] = 30;
  const since = annexDay(s, p, v);
  if (id !== 'normal') expect(applyCommand(s, p, { t: 'rule', target: v, id })).toBe(true);
  k.treasury = 500; k.manpower = 0;
  let got = 0;
  for (let i = 0; i < days; i++) { const g = s.countries[v].treasury; tick(s); got += s.countries[v].treasury - g; s.wars = []; }
  return { s, p, v, k, rel: relation(s, p, v), got, since, men: k.manpower };
}
describe('Vasallen führen', () => {
  it('Jede Linie tauscht etwas anderes ein', () => {
    const n = year('normal'), tax = year('tax'), levy = year('levy'), free = year('free'), bind = year('bind');
    expect(tax.rel).toBeLessThan(n.rel);
    expect(tax.got).toBeLessThan(n.got);
    expect(levy.men).toBeGreaterThan(n.men);
    expect(free.rel).toBeGreaterThan(n.rel);
    expect(annexDay(bind.s, bind.p, bind.v)).toBeLessThanOrEqual(bind.since - 290);
    expect(annexDay(n.s, n.p, n.v)).toBe(n.since);
  });
  it('Nur eigene Vasallen, mit Frist, und nach dem Abfall ist die Linie weg', () => {
    const { s, p, v } = year('tax', 5);
    expect(applyCommand(s, p, { t: 'rule', target: v, id: 'free' })).toBe(false);
    s.day += 130;
    expect(applyCommand(s, p, { t: 'rule', target: v, id: 'free' })).toBe(true);
    expect(applyCommand(s, p, { t: 'rule', target: s.countries.findIndex((c) => c.tag === 'DEU'), id: 'free' })).toBe(false);
    s.countries[v].overlord = -1;
    tick(s);
    expect(s.countries[v].rule).toBeUndefined();
  });
  it('Die Beziehung läuft auf das Ziel der Linie zu und bleibt dort', () => {
    for (const id of ['tax', 'levy', 'bind', 'free'] as const) { let r = id === 'free' ? 0 : 60; for (let i = 0; i < 40; i++) r = ruleDrift(r, id); expect(r).toBe(RULES[id].rel); }
    expect(ruleDrift(70, 'normal')).toBe(70);
  });
});
