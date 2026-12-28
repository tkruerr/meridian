// Exilregierung: Beginn, Rückhalt, Aufstand, Ende, Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, createGame, earned, EXILE_DAYS, loadGame, occupier, saveGame, tick, type GameState } from '../src/sim';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function fallen(victory?: GameState['settings']['victory']) {
  const s = createGame(scn, 5, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('CZE')), foe = id('DEU');
  if (victory) s.settings.victory = victory;
  for (const i of s.landCells) if (s.owner[i] === p) s.owner[i] = foe;
  s.ownerVersion++;
  tick(s);
  return { s, p, foe };
}
it('Statt der Niederlage beginnt das Exil', () => {
  const { s, p, foe } = fallen();
  expect(s.countries[p].alive).toBe(false);
  expect(s.exile).toBeDefined();
  expect(s.result).toBeFalsy();
  expect(occupier(s, p).id).toBe(foe);
  expect(loadGame(saveGame(s)).exile).toEqual(s.exile);
});
it('Eine offene Entscheidung aus der Heimat bleibt nicht im Exil stehen', () => {
  const { s, foe } = fallen();
  s.dilemma = { kind: 'incident', other: foe, until: s.day + 40 };
  tick(s);
  expect(s.exile).toBeDefined(); expect(s.dilemma).toBeUndefined();
});
it('Rückhalt sammeln, zum Aufstand rufen und zurückkehren', () => {
  const { s, p, foe } = fallen();
  expect(applyCommand(s, p, { t: 'exile', act: 'rise' })).toBe(false);
  const v = s.exile!.support;
  expect(applyCommand(s, p, { t: 'exile', act: 'appeal' })).toBe(true);
  expect(s.exile!.support).toBeGreaterThan(v);
  expect(applyCommand(s, p, { t: 'exile', act: 'appeal' })).toBe(false); // Wartezeit
  for (let d = 0; d < 60; d++) tick(s);
  expect(s.exile!.support).toBeGreaterThan(v + 6);
  s.exile!.support = 90; s.exile!.arms = 1;
  expect(applyCommand(s, p, { t: 'exile', act: 'rise' })).toBe(true);
  expect(s.countries[p].alive).toBe(true);
  expect(atWar(s, p, foe)).toBe(true);
  expect(s.armies.filter((a) => a.owner === p).length).toBe(4);
  expect(s.exile).toBeUndefined();
  tick(s);
  expect(s.result).toBeFalsy();
});
it('Aufgeben oder Fristablauf beendet das Spiel, beim Ziel Überleben gibt es kein Exil', () => {
  const a = fallen();
  applyCommand(a.s, a.p, { t: 'exile', act: 'quit' }); tick(a.s);
  expect(a.s.result?.won).toBe(false);
  const b = fallen();
  b.s.exile!.from -= EXILE_DAYS; tick(b.s); tick(b.s);
  expect(b.s.result?.won).toBe(false);
  expect(fallen({ type: 'survival', years: 10 }).s.result?.won).toBe(false);
});
it('Texte in beiden Sprachen', () => { expect(Object.keys(enFront).sort()).toEqual(Object.keys(deFront).sort()); });
it('Im Exil gibt es keinen Orden für volle Kassen', () => {
  const { s, p } = fallen();
  s.day = 500; s.countries[p].treasury = 1e6;
  expect(earned(s)).toEqual([]);
  s.countries[p].alive = true;
  expect(earned(s)).toContain('rich');
});
