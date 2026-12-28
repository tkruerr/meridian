// Eroberte Großstadt: plündern, verschonen oder Arsenale beschlagnahmen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, captureOpen, createGame, loadGame, saveGame, type GameState } from '../src/sim';
import { declareWar, makePeace } from '../src/sim/actions';
import { captureCell } from '../src/sim/war';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function setup(): { s: GameState; p: number; f: number; cap: number } {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t);
  const p = (s.player = id('DEU')), f = id('POL');
  s.countries[p].treasury = 1e4;
  declareWar(s, p, f);
  return { s, p, f, cap: s.countries[f].capital };
}
it('Fragt nach dem Fall der Hauptstadt und bringt Gold beim Plündern', () => {
  let { s, p, cap } = setup();
  captureCell(s, cap, p);
  s = loadGame(saveGame(s));
  expect(captureOpen(s)).toBe(true);
  expect(s.capture!.capital).toBe(true);
  const gold = s.countries[p].treasury, threat = s.countries[p].threat;
  expect(applyCommand(s, p, { t: 'capture', id: 'plunder' })).toBe(true);
  expect(s.countries[p].treasury).toBeGreaterThan(gold);
  expect(s.countries[p].threat).toBeGreaterThan(threat);
  expect(captureOpen(s)).toBe(false);
  expect(applyCommand(s, p, { t: 'capture', id: 'mercy' })).toBe(false);
});
it('Verschonen macht den Gegner müde und das Land schneller eigen', () => {
  const { s, p, f, cap } = setup();
  captureCell(s, cap, p);
  const w = s.countries[f].weary ?? 0;
  expect(applyCommand(s, p, { t: 'capture', id: 'mercy' })).toBe(true);
  expect(s.countries[f].weary).toBeCloseTo(w + 0.12);
  expect(s.settled![cap]).toBe(120);
});
it('Arsenale versorgen nur nahe Armeen und nie über die Sollstärke', () => {
  const { s, p, cap } = setup();
  const own = s.armies.filter((a) => a.owner === p);
  own[0].cell = cap; own[0].strength = 5000; own[0].morale = 0.3; own[0].sup = 0.2;
  own[1].strength = 5000;
  const far = own[1].cell !== cap && Math.abs((own[1].cell % s.W) - (cap % s.W)) > 12;
  captureCell(s, cap, p);
  expect(applyCommand(s, p, { t: 'capture', id: 'arms' })).toBe(true);
  expect(own[0].strength).toBe(11000);
  expect(own[0].sup).toBeUndefined();
  if (far) expect(own[1].strength).toBe(5000);
});
it('Keine Frage bei Rückeroberung eigener Städte und nach Verlust der Stadt', () => {
  const { s, p, f, cap } = setup(), home = s.countries[p].capital;
  captureCell(s, cap, p);
  captureCell(s, cap, f);
  expect(captureOpen(s)).toBe(false);
  captureCell(s, home, f);
  captureCell(s, home, p);
  expect(captureOpen(s)).toBe(false);
});
it('Texte in beiden Sprachen', () => {
  const de = deFront as Record<string, string>, en = enFront as Record<string, string>;
  for (const k of Object.keys(de).filter((x) => /^(cp|ev_cp)/.test(x))) expect(en[k], k).toBeTruthy();
});
it('Nach dem Frieden fragt niemand mehr, und eine unbeantwortete Karte blockiert keine spätere Stadt', () => {
  const { s, p, f, cap } = setup();
  captureCell(s, cap, p);
  expect(captureOpen(s)).toBe(true);
  s.day += 200; // Frist verpasst
  const next = s.cities!.find((c) => c.cell !== cap && s.owner[c.cell] === f && s.core[c.cell] === f)!;
  next.pop = 2000;
  captureCell(s, next.cell, p);
  expect(captureOpen(s)).toBe(true);
  expect(s.cities![s.capture!.city]).toBe(next);
  makePeace(s, p, f);
  expect(captureOpen(s)).toBe(false);
});
