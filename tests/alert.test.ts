// Aufmarsch an der Grenze: Das ruhende Heer tritt an, „Lage“ rät zu Truppen, und der Außenminister antwortet nach acht Tagen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loomFoe, peaceSteps, shortArmies } from '../src/sim';
import { deputyStep, LOOM_WAIT } from '../src/sim/deputy';
import { openWar } from '../src/sim/diplomacy';
import { purseRemedy } from '../src/sim/remedy';
import { resting, restStep, setRest } from '../src/sim/rest';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function setup() {
  const s = createGame(scn, 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('PRT')), foe = id('ESP'), n = s.countries.length;
  s.countries[p].treasury = 500;
  s.relations[p * n + foe] = s.relations[foe * n + p] = -60;
  return { s, p, foe };
}
it('Ein entdeckter Aufmarsch weckt das Heer einmal und lässt es nicht wieder einschlafen', () => {
  const { s, p, foe } = setup(), own = () => s.armies.filter((a) => a.owner === p);
  setRest(s, p, true); expect(own().some(resting)).toBe(true);
  restStep(s); expect(own().some(resting)).toBe(true); // ohne Gefahr bleibt es liegen
  expect(shortArmies(s)).toBe(0);
  s.countries[foe].plan = { target: p, cell: s.countries[foe].capital, until: 200, seen: s.day };
  s.events = []; restStep(s);
  expect(own().some(resting)).toBe(false);
  expect(s.events.filter((e) => e.type === 'rest' && e.how === 'warn').length).toBe(1);
  expect(shortArmies(s)).toBeGreaterThan(0);
  s.countries[p].tax = 1; for (const a of own()) delete a.rest;
  expect(purseRemedy(s, p)).toBeNull();
});
it('Der Außenminister lässt dem Spieler den Vortritt und zahlt kein Schutzgeld', () => {
  const { s, p, foe } = setup();
  applyCommand(s, p, { t: 'deputy', area: 'abroad', on: true });
  s.countries[foe].plan = { target: p, cell: s.countries[foe].capital, until: 200, seen: s.day };
  deputyStep(s); expect(loomFoe(s)).toBe(foe);
  s.day += LOOM_WAIT; deputyStep(s);
  expect(s.truces.some((t) => (t.a === p && t.b === foe) || (t.a === foe && t.b === p))).toBe(false);
  const did = s.deputy!.log.find((x) => x.topic === 'loom');
  expect(loomFoe(s)).toBe(did ? -1 : foe);
  if (did) expect(['show', 'call']).toContain(did.act);
});
it('Einen festgefahrenen Krieg ohne Gewinn beendet er', () => {
  const { s, p } = setup(), far = s.countries.findIndex((c) => c.tag === 'BHS');
  openWar(s, p, far);
  const w = s.wars.find((x) => x.a === p && x.b === far)!;
  const free = () => [...peaceSteps(s)].some((x) => x.act === 'peace' && x.c === far);
  expect(free()).toBe(false);
  s.day += 239; expect(s.day - w.start).toBeLessThan(240);
  s.day += 1; w.start = s.day - 240;
  expect(free()).toBe(true);
});
it('Den eigenen Krieg gegen ein Land mit großem Freund beendet er nicht nach drei Tagen', () => {
  const s = createGame(scn, 6), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('COL')), foe = id('NL1'), big = id('FR1'); s.truces = []; s.alliances = []; s.guarantees = [];
  openWar(s, p, foe); openWar(s, big, p); const w = s.wars.find((x) => x.a === p && x.b === foe)!, ends = () => [...peaceSteps(s)].some((x) => x.act === 'peace' && x.c === foe);
  s.day += 3; expect(ends()).toBe(false); w.start = s.day - 61; expect(ends()).toBe(true);
});
