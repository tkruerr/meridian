// Erst aufmarschieren: Das Heer sammelt sich an der Grenze, dann fällt die Entscheidung.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { amassBlock, amassOpen, applyCommand, atWar, createGame, loadGame, relation, saveGame, tick } from '../src/sim';
import { cellDistance } from '../src/sim/grid';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start(me = 'POL', foe = 'LTU') {
  const s = createGame(scn, 4, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id(me)), e = id(foe);
  tick(s);
  return { s, p, e };
}
const ready = (s: ReturnType<typeof start>['s']) => { for (let d = 0; d < 45 && !amassOpen(s); d++) tick(s); };
it('Das Heer zieht an die Grenze, und auf ein Wort beginnt der Krieg', () => {
  const { s, p, e } = start(), cap = s.countries[e].capital, rel = relation(s, p, e);
  const a = s.armies.find((x) => x.owner === p)!; a.auto = true;
  const far = () => Math.min(...s.armies.filter((x) => s.amass?.ids.includes(x.id)).map((x) => cellDistance(x.cell, cap, s.W)));
  expect(applyCommand(s, p, { t: 'amass', foe: e })).toBe(true);
  expect(applyCommand(s, p, { t: 'amass', foe: e })).toBe(false);
  expect(relation(s, p, e)).toBeLessThan(rel);
  expect(applyCommand(s, p, { t: 'amassAct', act: 'go' })).toBe(false); // erst wenn alle da sind
  const before = far(); ready(s);
  expect(amassOpen(s)).toBe(true); expect(far()).toBeLessThan(before); expect(atWar(s, p, e)).toBe(false);
  for (const x of s.armies) if (x.owner === p) expect(s.owner[x.cell]).toBe(p);
  expect(loadGame(saveGame(s)).amass).toEqual(s.amass);
  expect(applyCommand(s, p, { t: 'amassAct', act: 'go' })).toBe(true);
  expect(atWar(s, p, e)).toBe(true); expect(s.standing).toBe('attack'); expect(s.amass).toBeUndefined(); expect(a.auto).toBe(true);
});
it('Warten und Abblasen gehen auch, und ohne Antwort gehen alle nach Hause', () => {
  const { s, p, e } = start(); applyCommand(s, p, { t: 'amass', foe: e }); ready(s);
  expect(applyCommand(s, p, { t: 'amassAct', act: 'wait' })).toBe(true); expect(amassOpen(s)).toBe(false);
  ready(s); expect(amassOpen(s)).toBe(true);
  for (let d = 0; d < 25 && s.amass; d++) tick(s);
  expect(s.amass).toBeUndefined(); expect(atWar(s, p, e)).toBe(false);
});
it('Übers Meer oder zu Verbündeten gibt es keinen Aufmarsch', () => {
  const { s, p } = start('GB1', 'ISL'), id = (t: string) => s.countries.findIndex((c) => c.tag === t);
  expect(amassBlock(s, id('ISL'))).toBe('sea'); expect(amassBlock(s, p)).toBe('none');
});
