// Fini, die Praktikantin: Lektionen, Aufträge und der erste Posten
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, finiFit, finiJobFx, finiLesson, finiOdds, finiOpen, finiStep, FINI_AGAIN, FINI_FIRST, FINI_LEARN, FINI_LESSONS, FINI_PLAN, FINI_START, loadGame, mods, saveGame, tick, type FiniJob } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start(seed = 4) {
  const s = createGame(scn, seed), p = (s.player = s.countries.findIndex((c) => c.tag === 'PRT'));
  tick(s); s.day = 60; delete s.asked; finiStep(s); s.events = [];
  return { s, p };
}
type Game = ReturnType<typeof start>;
const act = (x: Game, a: FiniJob | 'yes' | 'no') => applyCommand(x.s, x.p, { t: 'fini', act: a });
const run = (x: Game, days: number) => { for (let i = 0; i < days && !finiOpen(x.s); i++) { x.s.day++; finiStep(x.s); } };
/** Spielt das ganze Praktikum mit den Antworten der Reihe nach durch. */
function school(x: Game, l: FiniJob[]): number[] {
  const seen: number[] = [];
  run(x, FINI_FIRST); act(x, 'yes');
  for (let i = 0; i < FINI_PLAN.length - 1; i++) { run(x, 200); if (x.s.fini!.card === 'lesson') seen.push(finiLesson(x.s)); expect(act(x, l[i % l.length])).toBe(true); }
  run(x, 200);
  return seen;
}
it('Eine Schülerin mit Schwerpunkt bekommt einen starken Posten, und er gilt für immer', () => {
  const x = start(), seen = school(x, ['wit']);
  expect(new Set(seen).size).toBe(FINI_LESSONS); // keine Lektion doppelt
  expect(x.s.fini!.card).toBe('job');
  expect(x.s.fini!.wit).toBe(FINI_START + FINI_LEARN * (FINI_PLAN.length - 1));
  expect(finiFit(x.s, 'vice')).toBe(false);
  expect(act(x, 'vice')).toBe(false);
  expect(finiJobFx(x.s, 'wit').research!).toBeGreaterThan(finiJobFx(x.s, 'brave').dmg!);
  tick(x.s); const before = mods(x.s, x.p).research;
  expect(act(x, 'wit')).toBe(true);
  tick(x.s);
  expect(mods(x.s, x.p).research - before).toBeCloseTo(finiJobFx(x.s, 'wit').research!, 5);
  run(x, 400);
  expect(finiOpen(x.s)).toBe(false);
});
it('Wer alles ein wenig fördert, bekommt eine Vizepräsidentin', () => {
  const x = start(); school(x, ['wit', 'brave', 'heart']);
  expect(finiFit(x.s, 'vice')).toBe(true);
  expect(act(x, 'vice')).toBe(true);
});
it('Aufträge gelingen öfter, je mehr sie kann, und ein Fehlschlag kostet nichts', () => {
  const x = start(); run(x, FINI_FIRST); act(x, 'yes'); run(x, 200); act(x, 'heart'); run(x, 200); act(x, 'heart'); run(x, 200);
  expect(x.s.fini!.card).toBe('quest');
  expect(finiOdds(x.s, 'heart')).toBeGreaterThan(finiOdds(x.s, 'brave'));
  const stab = x.s.countries[x.p].stab ?? 60, gold = x.s.countries[x.p].treasury;
  act(x, 'heart');
  expect(x.s.countries[x.p].stab ?? 60).toBeGreaterThanOrEqual(stab);
  expect(x.s.countries[x.p].treasury).toBe(gold);
  expect(x.s.fini!.heart).toBe(FINI_START + 3 * FINI_LEARN);
});
it('Wer ablehnt, wird nach gut einem Jahr noch einmal gefragt', () => {
  const x = start(); run(x, FINI_FIRST); act(x, 'no');
  const d = x.s.day; run(x, 600);
  expect(x.s.fini!.card).toBe('meet');
  expect(x.s.day - d).toBeGreaterThanOrEqual(FINI_AGAIN);
  expect(loadGame(saveGame(x.s)).fini).toEqual(x.s.fini);
});
