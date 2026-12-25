// Glaubwürdige Welt: nahe Länder statt ferner, Namen passend zum Land, Kostenloses auch mit Schulden.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, chanceBlock, chanceStep, createGame, type GameState } from '../src/sim';
import { localNames, NAME_TAGS } from '../src/sim/persons';
import { dilemmaStep } from '../src/sim/dilemma';
import { pinchBlock } from '../src/sim/pinch';
import { showdownStep } from '../src/sim/showdown';
import { nearness } from '../src/sim/state';
import { openSummit, summitTones, toneBlock, toneCost } from '../src/sim/summit';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const scn = buildScenario(rd('modern'), rd('modern-extras'));
const tag = (s: GameState, t: string) => s.countries.findIndex((c) => c.tag === t);

it('Nähe: Nachbarn 1, Schweden liegt näher an Deutschland als an Sri Lanka', () => {
  const s = createGame(scn, 3), swe = tag(s, 'SWE');
  expect(nearness(s, swe, tag(s, 'NOR'))).toBe(1);
  expect(nearness(s, swe, tag(s, 'DEU'))).toBeGreaterThan(0.5);
  expect(nearness(s, swe, tag(s, 'LKA'))).toBeLessThan(0.05);
});
it('Einladungen und Machtproben kommen meist aus der Nähe, umkämpfte Länder immer', () => {
  const s = createGame(scn, 3), p = (s.player = tag(s, 'SWE'));
  let near = 0, n = 0;
  for (let k = 0; k < 60; k++) {
    s.day = 400 + 5 * k; Object.assign(s, { chance: undefined, chanceNext: 0, chanceLast: undefined, showdown: undefined, nextShowdown: 0, asked: undefined, events: [] });
    if (k % 2) chanceStep(s); else showdownStep(s);
    const c = s.chance?.on ?? s.showdown?.foe;
    if (c === undefined) continue;
    n++;
    if (nearness(s, p, c) > 0.1) near++;
    if (s.showdown && s.showdown.third >= 0) expect(nearness(s, p, s.showdown.third)).toBeGreaterThan(0.1);
  }
  expect(n).toBeGreaterThan(20);
  expect(near / n).toBeGreaterThan(0.75);
});
it('Mit Schulden bleiben kostenlose Wege offen', () => {
  const s = createGame(scn, 3), p = (s.player = tag(s, 'DEU')), on = tag(s, 'POL');
  s.countries[p].treasury = -50;
  s.chance = { id: 'invite', on, until: s.day + 30 };
  expect([chanceBlock(s, 0), chanceBlock(s, 1)]).toEqual(['', '']);
  s.chance = { id: 'brain', on, until: s.day + 30 };
  expect([chanceBlock(s, 0), chanceBlock(s, 1)]).toEqual(['gold', '']);
  expect([pinchBlock(s, 'yield'), pinchBlock(s, 'wait')]).toEqual([true, false]);
  s.chance = undefined;
  openSummit(s, on, 0);
  for (const x of summitTones(s)) if (!toneCost(s, x)) expect(toneBlock(s, x)).not.toBe('gold');
  expect(applyCommand(s, p, { t: 'summit', act: 'leave' })).toBe(true);
});
it('Jedes Land mit eigenen Namen gibt es, je zwölf verschiedene', () => {
  const tags = new Set(scn.countries.map((c) => c.tag));
  for (const t of NAME_TAGS) { expect(tags.has(t), t).toBe(true); expect(new Set(localNames(t)).size, t).toBe(12); }
});
it('Inselländer streiten nicht um Grenzstädte und Staudämme', () => {
  const s = createGame(scn, 3), p = (s.player = tag(s, 'JPN'));
  for (let k = 0; k < 80; k++) {
    Object.assign(s, { day: 400 + k, dilemma: undefined, nextDilemma: 0, story: undefined, asked: undefined, events: [], seen: [], told: [] });
    dilemmaStep(s);
    expect(['town', 'dam', 'border', 'incident']).not.toContain((s as GameState).dilemma?.kind);
  }
  expect(p).toBeGreaterThan(-1);
});
