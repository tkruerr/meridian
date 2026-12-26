// Garnisonen: Steht das ganze Heer am falschen Ende des Reichs, verteilt es sich im Frieden auf Hauptstadt und gefährdete Grenzen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, farArmies, posts } from '../src/sim';
import { autoStep } from '../src/sim/ai';
import { openWar } from '../src/sim/diplomacy';
import { garrison, GARRISON_FAR } from '../src/sim/garrison';
import { cellDistance } from '../src/sim/grid';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Das Heer verteilt sich, aber nur Armeen ohne eigenen Befehl', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4), id = s.countries.findIndex((c) => c.tag === 'RUS'), cap = s.countries[id].capital;
  const at = posts(s, id);
  expect(at.length).toBeGreaterThan(2);
  expect(at[0].cell).toBe(cap);
  expect(at.reduce((v, x) => v + x.w, 0)).toBeCloseTo(1);
  // Alle Armeen weit weg im Osten
  let east = cap;
  for (const i of s.landCells) if (s.owner[i] === id && i % s.W < s.W * 0.95 && cellDistance(i, cap, s.W) > cellDistance(east, cap, s.W)) east = i;
  const mine = s.armies.filter((a) => a.owner === id && a.kind !== 'fleet');
  while (mine.length < 8) { const a = { ...mine[0], id: s.nextArmyId++, path: [] }; s.armies.push(a); mine.push(a); }
  for (const a of mine) { a.cell = east; a.next = -1; a.path = []; }
  const west = s.stats[id].neighbors.find((n) => s.countries[n].tag === 'UKR')!;
  expect(farArmies(s, id, west).share).toBe(1);
  expect(farArmies(s, id, west).days).toBeGreaterThan(30);
  garrison(s, id, () => false);
  expect(mine.every((a) => a.next < 0)).toBe(true);
  for (let k = 0; k < 8; k++) garrison(s, id);
  const on = mine.filter((a) => a.next >= 0), goals = on.map((a) => a.path[a.path.length - 1]);
  expect(on.length).toBeGreaterThan(3);
  expect(goals.some((c) => cellDistance(c, cap, s.W) < GARRISON_FAR)).toBe(true);
  expect(new Set(goals).size).toBeGreaterThan(1);
});
it('Ohne Gold legen geschwächte Armeen zusammen, statt ewig auf Verstärkung zu warten', () => {
  for (const gold of [0, 1e6]) {
    const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4), id = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), cap = s.countries[id].capital;
    openWar(s, s.countries.findIndex((c) => c.tag === 'CZE'), id);
    const mine = s.armies.filter((a) => a.owner === id && a.kind !== 'fleet');
    while (mine.length < 5) { const a = { ...mine[0], id: s.nextArmyId++, path: [] }; s.armies.push(a); mine.push(a); }
    mine.forEach((a, k) => { a.cell = cap; a.strength = 5000; a.kind = undefined; a.path = []; a.next = -1; delete a.lore; if (k) a.auto = true; else delete a.auto; });
    s.countries[id].treasury = gold;
    let n = 0;
    for (let d = 0; d < 4; d++) { s.events = []; autoStep(s); n += s.events.filter((e) => e.type === 'regroup').length; s.day++; }
    expect(s.armies).toContain(mine[0]); // vom Spieler geführte Armeen bleiben, wie sie sind
    expect(mine[0].strength).toBe(5000);
    if (gold) expect(n).toBe(0); else expect(n).toBeGreaterThan(0);
  }
});
