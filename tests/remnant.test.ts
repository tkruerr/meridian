// Ein geschlagenes Land ohne Heer gibt seinen letzten Rest auf, und der Außenminister bricht gewonnene Kriege nicht ab.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, findWar, inTrouble, peaceSteps, REMNANT_CELLS, REMNANT_DAYS, REMNANT_EVERY, tick } from '../src/sim';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
/** Deutschland greift die Niederlande an, sonst mischt sich niemand ein. */
const start = () => {
  const s = createGame(scn, 7), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), foe = id('NL1');
  s.alliances = []; s.leagues = []; s.guarantees = []; s.truces = []; s.countries[p].treasury = 500;
  expect(applyCommand(s, p, { t: 'declareWar', target: foe })).toBe(true);
  s.armies = s.armies.filter((a) => a.owner !== foe);
  return { s, p, foe };
};
const run = (left: number) => {
  const { s, p, foe } = start(), cells = s.landCells.filter((i) => s.owner[i] === foe);
  s.countries[foe].manpower = 0; s.countries[foe].treasury = 0;
  for (const i of cells.slice(left)) s.owner[i] = p;
  s.ownerVersion++;
  s.countries[foe].capital = cells[0];
  for (const a of s.armies) if (a.owner === p) a.stance = 'hold';
  const alive: boolean[] = [];
  for (let d = 0; d <= REMNANT_DAYS + REMNANT_EVERY; d++) { tick(s); s.armies = s.armies.filter((a) => a.owner !== foe); s.countries[foe].manpower = 0; alive.push(s.countries[foe].alive); }
  return { s, p, foe, alive, cells };
};
it('Der letzte Rest eines geschlagenen Landes fällt an den Sieger, aber nicht sofort', () => {
  const { s, p, foe, alive, cells } = run(REMNANT_CELLS);
  expect(alive[REMNANT_DAYS - 2]).toBe(true);
  expect(s.countries[foe].alive).toBe(false);
  expect(cells.every((i) => s.owner[i] === p)).toBe(true);
  expect(findWar(s, p, foe)).toBeUndefined();
});
it('Wer noch mehr Land hat, gibt nicht auf', () => {
  const { s, foe } = run(REMNANT_CELLS + 9);
  expect(s.countries[foe].alive).toBe(true);
});
it('Der Außenminister bricht einen eigenen Angriff nicht ab, solange das Heer klar stärker ist', () => {
  const { s, p, foe } = start(), w = findWar(s, p, foe)!, peace = () => [...peaceSteps(s)].some((x) => x.act === 'peace');
  s.day += 30;
  // Ein paar Grenzfelder verloren: Der Krieg sieht schlecht aus, ist es aber nicht
  let n = 0;
  for (const i of s.landCells) if (s.owner[i] === p && n < 0.08 * s.stats[p].cells) { s.owner[i] = foe; n++; }
  s.ownerVersion++; w.takenB = n;
  expect(inTrouble(s)).toBe(true);
  expect(peace()).toBe(false);
  // Nach einem Jahr ohne Erfolg sucht er wieder Frieden
  s.day += 365;
  expect(peace()).toBe(true);
});
it('Ist der Krieg gewonnen und geht nichts mehr voran, schließt der Außenminister Frieden und verlangt etwas dafür', () => {
  const { s, p, foe } = start(), w = findWar(s, p, foe)!, step = () => [...peaceSteps(s)].find((x) => x.act === 'peace');
  let n = 0;
  for (const i of s.landCells) if (s.owner[i] === foe && n < 0.4 * s.stats[foe].cells) { s.owner[i] = p; n++; }
  s.ownerVersion++; w.takenA = n;
  s.day += 100; expect(step()).toBeUndefined();
  s.day += 500; const x = step(); expect(x).toBeDefined();
  expect(applyCommand(s, p, x!.cmds[0])).toBe(true); expect(findWar(s, p, foe)).toBeUndefined();
});
it('Hat der Freund, dem wir halfen, längst Frieden, kämpfen wir nicht allein weiter', () => {
  const { s, p, foe } = start(), w = findWar(s, p, foe)!; w.help = s.countries.findIndex((c) => c.tag === 'BEL'); w.takenA = 5;
  s.day += 130; expect([...peaceSteps(s)].some((x) => x.act === 'peace')).toBe(true);
});
