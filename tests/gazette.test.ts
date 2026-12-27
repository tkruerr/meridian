// Der Palastkurier: Meldungen sammeln, Ton wählen, Auflage, Aufdeckung
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, gazetteAdvice, gazetteFx, gazetteGain, gazetteGroup, gazetteNews, gazetteOpen, gazetteRisk, gazetteStep, loadGame, relation, saveGame, tick, GAZ_CHECK, GAZ_FIRST, GAZ_RANKS, GAZ_REL, type GazetteAct } from '../src/sim';
import { declareWar } from '../src/sim/actions';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start(tag = 'PRT', seed = 4) {
  const s = createGame(scn, seed), p = (s.player = s.countries.findIndex((c) => c.tag === tag));
  tick(s); s.day = 60; delete s.asked; s.events = []; delete s.gazette; gazetteStep(s);
  return { s, p };
}
type Game = ReturnType<typeof start>;
const act = (x: Game, a: GazetteAct, at = 0) => applyCommand(x.s, x.p, { t: 'gazette', act: a, at });
const run = (x: Game, days = 400) => { for (let i = 0; i < days && !gazetteOpen(x.s); i++) { x.s.day++; gazetteStep(x.s); x.s.events = []; } };
const id = (x: Game, tag: string) => x.s.countries.findIndex((c) => c.tag === tag);
it('Echte Kriege landen auf dem Redaktionstisch, und Partei ergreifen hat Folgen', () => {
  const x = start(), a = id(x, 'RUS'), b = id(x, 'UKR');
  x.s.day = GAZ_FIRST - 10; for (const w of [...x.s.wars]) if (w.a === a || w.b === a) x.s.wars.splice(x.s.wars.indexOf(w), 1);
  declareWar(x.s, a, b); gazetteNews(x.s); x.s.events = []; run(x);
  const i = x.s.gazette!.desk!.findIndex((t) => t.k === 'war');
  expect(x.s.gazette!.desk).toHaveLength(3);
  expect(i).toBeGreaterThanOrEqual(0);
  const help = relation(x.s, x.p, b), blame = relation(x.s, x.p, a);
  expect(act(x, 'fact')).toBe(false);
  expect(act(x, 'pick', i)).toBe(true); expect(act(x, 'back')).toBe(true); expect(act(x, 'pick', i)).toBe(true);
  expect(act(x, 'side')).toBe(true);
  expect(relation(x.s, x.p, b)).toBeCloseTo(Math.min(100, help + GAZ_REL.help));
  expect(relation(x.s, x.p, a)).toBeCloseTo(Math.max(-100, blame + GAZ_REL.blame));
  expect(x.s.gazette!.card).toBe('page');
  expect(act(x, 'ok')).toBe(true);
  expect(gazetteOpen(x.s)).toBe(false);
});
it('Laut bringt mehr Leser, dieselbe Sparte weniger, und Lügen in Folge werden riskanter', () => {
  const x = start(); run(x);
  const g = x.s.gazette!, fun = g.desk!.findIndex((t) => t.k === 'fun'), t = g.desk![fun];
  expect(gazetteGain(x.s, t, 'loud')).toBeGreaterThan(gazetteGain(x.s, t, 'fact'));
  const r = gazetteRisk(x.s), first = gazetteGain(x.s, t, 'fact');
  act(x, 'pick', fun); act(x, 'loud');
  expect(gazetteRisk(x.s)).toBeGreaterThan(r);
  g.fans = 20; expect(gazetteGain(x.s, t, 'fact')).toBeLessThan(first);
});
it('Fliegt eine Übertreibung auf, gehen Leser und Stabilität verloren', () => {
  const x = start(); run(x);
  const g = x.s.gazette!; g.fans = 100; g.oops = x.s.day + GAZ_CHECK;
  for (let i = 0; i <= GAZ_CHECK; i++) { x.s.day++; gazetteStep(x.s); }
  expect(x.s.gazette!.fans).toBeLessThan(100);
  expect(x.s.gazette!.oops).toBeUndefined();
  expect(x.s.events.some((e) => e.type === 'gazette' && e.how === 'oops')).toBe(true);
});
it('Viele Leser helfen dem Land, zu wenige nicht mehr', () => {
  const x = start();
  expect(gazetteFx(x.s)).toEqual({});
  x.s.gazette!.fans = GAZ_RANKS[1].from; expect(gazetteFx(x.s)).toEqual(GAZ_RANKS[1].fx);
  x.s.gazette!.fans = GAZ_RANKS[1].from - 1; expect(gazetteFx(x.s)).toEqual(GAZ_RANKS[0].fx);
});
it('Minister drucken ehrlich und abwechselnd, ohne Antwort druckt Rita selbst, und der Stand lässt sich speichern', () => {
  const x = start(), seen: string[] = [];
  for (let i = 0; i < 6; i++) { run(x); for (let j = 0; j < 3; j++) { const [a, at] = gazetteAdvice(x.s); if (a === 'pick') seen.push(gazetteGroup(x.s.gazette!.desk![at])); expect(act(x, a, at)).toBe(true); } }
  expect(x.s.gazette!.n).toBe(6); expect(x.s.gazette!.lies).toBeUndefined(); expect(seen).toHaveLength(6);
  run(x); expect(loadGame(saveGame(x.s)).gazette).toEqual(x.s.gazette);
  for (let i = 0; i < 40 && x.s.gazette!.n === 6; i++) { x.s.day++; gazetteStep(x.s); }
  expect(x.s.gazette!.n).toBe(7);
});
