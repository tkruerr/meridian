// Neue Städte und Umzug der Hauptstadt.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, buildBlock, cityAt, createGame, loadGame, saveGame, stakes, tick, type GameState } from '../src/sim';
import { charterDue, foundCounsel, foundGold, foundPay, FOUND_DAYS, borderGap, foundSites, foundStep, isYoung, newCityBlock, seatBlock } from '../src/sim/found';
import { cellDistance } from '../src/sim/grid';
import { openWar } from '../src/sim/diplomacy';
import { updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(tag = 'KA1') {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id(tag));
  s.countries[p].treasury = 5000;
  return { s, p, id };
}
const grow = (s: GameState, days: number) => { for (let i = 0; i < days; i++) { s.day++; s.events = []; foundStep(s); } };

it('Bauplätze liegen auf eigenem Land mit Abstand zu allen Städten', () => {
  const { s, p } = start('RUS'), list = foundSites(s);
  expect(list.map((x) => x.kind)).toEqual(['mine', 'port', 'heart']);
  for (const x of list) {
    expect(s.owner[x.cell]).toBe(p);
    for (const c of s.cities!) expect(cellDistance(c.cell, x.cell, s.W)).toBeGreaterThan(3);
  }
  const tiny = start('SGP');
  expect(newCityBlock(tiny.s)).toBe('space');
});

it('Kleine Länder bauen vor den Toren einer Stadt, große weiter mit Abstand', () => {
  for (const tag of ['CHE', 'NPL', 'AUT']) {
    const { s, p } = start(tag), list = foundSites(s);
    expect(list.map((x) => x.kind)).toEqual(['near']);
    expect(s.owner[list[0].cell]).toBe(p);
    for (const c of s.cities!) expect(cellDistance(c.cell, list[0].cell, s.W)).toBeGreaterThan(1);
    expect(Math.min(...s.cities!.filter((c) => s.owner[c.cell] === p).map((c) => cellDistance(c.cell, list[0].cell, s.W)))).toBeLessThan(5);
    expect(foundCounsel(s)!.kind).toBe('near');
    expect(applyCommand(s, p, { t: 'found', kind: 'near' })).toBe(true);
    const c = s.cities![s.cities!.length - 1];
    grow(s, FOUND_DAYS[2] + 30);
    expect(c.b.factory).toBe(2);
  }
});

it('Eine Stadt wächst, bringt Einkommen und bekommt einen Schwerpunkt', () => {
  const { s, p } = start(), n = s.cities!.length, kind = foundSites(s)[0].kind;
  updateStats(s);
  const before = s.stats[p].income;
  expect(applyCommand(s, p, { t: 'found', kind })).toBe(true);
  const c = s.cities![n];
  expect(cityAt(s, c.cell)).toBe(n);
  expect(c.de.startsWith('Neu-')).toBe(true);
  expect(buildBlock(s, p, n, 'factory')).toBe('young');
  expect(seatBlock(s, n)).toBe('young');
  expect(newCityBlock(s)).toBe('wait');
  updateStats(s);
  expect(s.stats[p].income).toBeCloseTo(before, 3); // verwässert den Ausbaugrad nicht
  expect(applyCommand(s, p, { t: 'charter', city: n, id: 'trade' })).toBe(false);
  expect(loadGame(saveGame(s)).cities![n]).toEqual(c);
  grow(s, FOUND_DAYS[2] + 30);
  expect(isYoung(c)).toBe(false);
  expect(c.pop).toBeGreaterThan(300);
  updateStats(s);
  expect(s.stats[p].income).toBeGreaterThan(before * 1.03);
  expect(applyCommand(s, p, { t: 'charter', city: n, id: 'trade' })).toBe(true);
  expect(c.b.factory).toBe(3);
  expect(applyCommand(s, p, { t: 'charter', city: n, id: 'science' })).toBe(false);
  for (let i = 0; i < 5; i++) tick(s);
});

it('Die Hauptstadt zieht nur im Frieden um', () => {
  const { s, p, id } = start('DEU'), old = s.countries[p].capital, i = s.cities!.findIndex((c) => s.owner[c.cell] === p && c.cell !== old);
  expect(seatBlock(s, cityAt(s, old))).toBe('here');
  expect(borderGap(s, old)).toBeGreaterThan(0);
  openWar(s, p, id('FR1'));
  expect(seatBlock(s, i)).toBe('war');
  s.wars = []; s.warMatrix.fill(0);
  expect(applyCommand(s, p, { t: 'seat', city: i })).toBe(true);
  expect(s.countries[p].capital).toBe(s.cities![i].cell);
  expect(seatBlock(s, cityAt(s, old))).toBe('wait');
});

it('Der Rat zur neuen Stadt braucht Frieden und übriges Gold und nennt ehrlich, was sie bringt', () => {
  const { s, p, id } = start('DEU'), tip = foundCounsel(s)!;
  expect(foundSites(s).some((x) => x.kind === tip.kind)).toBe(true);
  const x = stakes(s, p).find((q) => q.id === 'found')!;
  expect(x.cost).toBeCloseTo(foundPay(s), 6);
  expect(x.back).toBeGreaterThan(x.cost / x.gain); // sie wächst erst
  s.countries[p].treasury = foundPay(s) + 5 * s.stats[p].income;
  expect(foundCounsel(s)).toBeNull();
  s.countries[p].treasury = 5000;
  updateStats(s);
  const was = s.stats[p].income, gain = foundGold(s);
  expect(applyCommand(s, p, { t: 'found', kind: tip.kind })).toBe(true);
  expect(charterDue(s)).toBe(-1);
  grow(s, FOUND_DAYS[2] + 30); updateStats(s);
  expect((s.stats[p].income - was) / gain).toBeGreaterThan(0.6);
  expect((s.stats[p].income - was) / gain).toBeLessThan(1.6);
  expect(charterDue(s)).toBe(s.cities!.length - 1);
  s.foundNext = 0;
  openWar(s, p, id('FR1'));
  expect(foundCounsel(s)).toBeNull();
});
it('Der Wirtschaftsminister gründet und gibt der fertigen Stadt einen Schwerpunkt', () => {
  const { s, p } = start('DEU');
  applyCommand(s, p, { t: 'deputy', area: 'eco', on: true });
  for (let i = 0; i < 200 && !s.founded; i++) { tick(s); s.countries[p].treasury = 5000; }
  expect(s.founded).toBe(1);
  s.cities![s.cities!.length - 1].grow = FOUND_DAYS[2];
  for (let i = 0; i < 60 && charterDue(s) >= 0; i++) tick(s);
  expect(s.cities![s.cities!.length - 1].charter).toBe('trade');
});
