// Hochwasser: Jede Lage ist zu schaffen, aber nicht ohne Nachdenken; Wertung, Lohn, Ablauf, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, BOAT_DAYS, BOAT_FIRST, BOAT_N, BOAT_STAB, boatRun, boatStep, boatTown, boatWay, boatWays, createGame, loadGame, openBoat, saveGame } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (at: number) => applyCommand(s, p, { t: 'boat', at });
const perms = (l: number[]): number[][] => (l.length < 2 ? [l] : l.flatMap((v) => perms(l.filter((w) => w !== v)).map((r) => [v, ...r]))), ALL = perms([0, 1, 2, 3, 4]);
it('Jede Lage hat ein bis vier Lösungen', () => {
  const ways: number[] = [], seen = new Set<string>(); for (let n = 0; n < 200; n++) { const x = boatTown(n); ways.push(boatWays(x)); seen.add(JSON.stringify(x)); expect(new Set([x.start, ...x.at]).size).toBe(BOAT_N + 1); for (let i = 0; i < 5; i++) expect(boatWay(x.start, x.at[i])).toBeLessThanOrEqual(x.left[i]); }
  expect(Math.min(...ways)).toBeGreaterThan(0); expect(Math.max(...ways)).toBeLessThanOrEqual(4); expect(seen.size).toBeGreaterThan(190);
});
it('Lohn nach geholten Familien', () => {
  for (const want of [5, 4, 3]) { k.stab = 50; openBoat(s, 11); const x = s.boat!, o = ALL.find((l) => boatRun(x, l) === want)!; expect(loadGame(saveGame(s)).boat).toEqual(x); expect(go(5)).toBe(false); expect(go(0.5)).toBe(false); for (const i of o) if (s.boat && !x.gone.includes(i)) expect(go(i)).toBe(true); expect(s.boat).toBeUndefined(); expect(x.got).toHaveLength(want); expect(k.stab).toBe(50 + BOAT_STAB[want - 2]); expect(s.events.at(-1)).toMatchObject({ type: 'boat', how: 'done', n: want - 2 }); }
  const e = s.events.length; openBoat(s, 9); go(-1); expect(s.boat).toBeUndefined(); expect(s.events).toHaveLength(e + 1);
});
it('Kommt von allein und geht nach der Frist', () => {
  s.day = Math.ceil(BOAT_FIRST / 5) * 5 + 2; delete s.boatNext; delete s.asked; delete s.adventure; delete s.tales; s.events.length = 0; boatStep(s); expect(s.boat).toBeDefined(); s.day += BOAT_DAYS + 1; boatStep(s); expect(s.boat).toBeUndefined();
});
