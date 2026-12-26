// Passt der Ton? Keine lustigen Abenteuer, während der Feind im Land steht, und keine Wunder von Zwergstaaten.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick } from '../src/sim';
import { DEMANDS, factionStep } from '../src/sim/faction';
import { kickFoe } from '../src/sim/kick';
import { adventure, grim } from '../src/sim/pace';
import { wonderSize } from '../src/sim/wonders';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(rd('modern'), rd('modern-extras'));
const id = (s: ReturnType<typeof createGame>, t: string) => s.countries.findIndex((c) => c.tag === t);

it('Steht der Feind im Land, pausieren die kleinen Abenteuer', () => {
  const s = createGame(scn, 3), p = (s.player = id(s, 'POL')), foe = id(s, 'CZE');
  s.day = 200;
  expect(adventure(s, 'lamp')).toBe(true);
  const home = Array.from(s.landCells).filter((i) => s.core[i] === p);
  for (const i of home.slice(0, Math.ceil(home.length * 0.2))) s.owner[i] = foe;
  expect(grim(s)).toBe(false); // ohne Krieg geht das Leben weiter
  s.wars.push({ a: foe, b: p, start: s.day } as (typeof s.wars)[number]);
  expect(grim(s)).toBe(true);
  expect(adventure(s, 'lamp')).toBe(false);
});
it('Nach einem Krieg lädt der alte Gegner nicht gleich zum Freundschaftsspiel', () => {
  const s = createGame(scn, 3), p = (s.player = id(s, 'PRT')), n = s.stats[p].neighbors[0] ?? id(s, 'ESP');
  const foes = () => new Set(Array.from({ length: 40 }, (_, d) => { s.day = 100 + d; return kickFoe(s); }));
  expect(foes().has(n)).toBe(true);
  s.truces.push({ a: p, b: n, until: 900 });
  expect(foes().has(n)).toBe(false);
});
it('Nur Länder mit genug Wirtschaft bauen als Bot ein Weltwunder', () => {
  const s = createGame(scn, 3);
  tick(s);
  for (const t of ['US1', 'CH1', 'DEU', 'JPN']) expect(wonderSize(s, id(s, t)), t).toBe(true);
  for (const t of ['TUV', 'PLW', 'SMR', 'DJI', 'SLB']) if (id(s, t) >= 0) expect(wonderSize(s, id(s, t)), t).toBe(false);
});
it('Steht der Feind im Land, verlangt niemand mehr Handelsverträge oder Universitäten', () => {
  const s = createGame(scn, 3), p = (s.player = id(s, 'POL')), foe = id(s, 'CZE');
  s.wars.push({ a: foe, b: p, start: 0 } as (typeof s.wars)[number]);
  const home = Array.from(s.landCells).filter((i) => s.core[i] === p);
  for (const i of home.slice(0, Math.ceil(home.length * 0.2))) s.owner[i] = foe;
  let n = 0;
  for (let d = 100; d < 160; d++) {
    s.day = d; s.factions = { mood: { army: 90, trade: 10, people: 10, science: 10 }, next: 0 };
    factionStep(s);
    const q = s.factions?.demand;
    if (q) { n++; expect(DEMANDS.find((x) => x.id === q.id)!.f === 'army' || q.id === 'peace', q.id).toBe(true); }
  }
  expect(n).toBeGreaterThan(0);
});
