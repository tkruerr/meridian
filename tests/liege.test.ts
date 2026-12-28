// Unter einem Lehnsherrn: Forderungen, Vertrauen und Mut, zwei Wege in die Freiheit
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, enemiesOf, liegeActs, liegeBlock, liegeOpen, liegeStep, LIEGE_IDS, LIEGE_TRUST, loadGame, saveGame, tick, type LiegeAct } from '../src/sim';
import { vassalize } from '../src/sim/actions';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start(tag = 'CZE', by = 'DEU') {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id(tag)), lord = id(by);
  tick(s);
  vassalize(s, p, lord); liegeStep(s);
  s.countries[p].treasury = 5000; s.events = [];
  return { s, p, lord, id };
}
type Game = ReturnType<typeof start>;
const act = (x: Game, a: LiegeAct) => applyCommand(x.s, x.p, { t: 'liege', act: a });
function next(x: Game) { for (let i = 0; i < 400 && !liegeOpen(x.s); i++) { x.s.day++; liegeStep(x.s); } expect(liegeOpen(x.s)).toBe(true); return x.s.liege!.card!; }
it('Forderungen kommen von selbst und wiederholen sich erst nach allen zwölf', () => {
  const x = start(), seen: string[] = [];
  for (let i = 0; i < LIEGE_IDS.length; i++) { seen.push(next(x)); x.s.liege!.trust = 50; x.s.liege!.nerve = 10; act(x, 'bow'); }
  expect(new Set(seen).size).toBe(LIEGE_IDS.length);
});
it('Wer brav mitmacht, wird ohne Krieg frei', () => {
  for (const how of ['friend', 'own'] as const) {
    const x = start();
    let n = 0;
    while (next(x) !== 'free' && n++ < 12) expect(act(x, 'bow')).toBe(true);
    expect(liegeActs(x.s)).toEqual(['friend', 'own']);
    expect(act(x, how)).toBe(true);
    expect(x.s.countries[x.p].overlord).toBe(-1);
    expect(enemiesOf(x.s, x.p)).toEqual([]);
    expect(x.s.liege).toBeUndefined();
  }
});
it('Wer sich wehrt, zahlt Strafe und kann am Ende zum Aufstand rufen', () => {
  const x = start();
  let n = 0;
  while (next(x) !== 'rise' && n++ < 20) act(x, 'refuse');
  expect(x.s.events.some((e) => e.type === 'liege' && e.how === 'fine')).toBe(true);
  const men = x.s.countries[x.p].manpower;
  expect(act(x, 'rise')).toBe(true);
  expect(x.s.countries[x.p].manpower).toBeGreaterThan(men);
  expect(enemiesOf(x.s, x.p)).toContain(x.lord);
});
it('Freikaufen braucht ein Heer, das man ernst nimmt', () => {
  const x = start('MLT', 'US1');
  next(x); x.s.liege!.card = 'rise';
  expect(liegeBlock(x.s, 'talk')).toBe('weak');
  expect(act(x, 'wait')).toBe(true);
  expect(x.s.liege!.nerve).toBe(70);
});
it('Ohne Antwort geht es weiter, und der Spielstand behält die Forderung', () => {
  const x = start(); next(x);
  expect(liegeOpen(loadGame(saveGame(x.s)))).toBe(true);
  for (let i = 0; i < 26; i++) { x.s.day++; liegeStep(x.s); }
  expect(liegeOpen(x.s)).toBe(false);
  expect(x.s.liege!.trust).toBe(LIEGE_TRUST - 5);
});
it('Beim Aufstand bleiben die Verbündeten des Lehnsherrn zu Hause', () => {
  const x = start('CZE', 'DEU'), pol = x.id('POL');
  x.s.alliances.push({ a: Math.min(x.lord, pol), b: Math.max(x.lord, pol), since: x.s.day });
  next(x); x.s.liege!.card = 'rise';
  expect(act(x, 'rise')).toBe(true);
  expect(enemiesOf(x.s, x.p)).toEqual([x.lord]);
});
