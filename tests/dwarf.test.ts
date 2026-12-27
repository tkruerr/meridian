// Zwergstaaten bleiben gegen einen viel Stärkeren in der Hauptstadt, statt ihm im leeren Hinterland Felder abzunehmen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, tick } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function war(me: string, foe: string, days: number, mode?: 'attack') {
  const s = createGame(scn, 2), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id(me)), e = id(foe);
  for (let d = 0; d < 60; d++) tick(s);
  if (mode) applyCommand(s, p, { t: 'standing', mode });
  expect(applyCommand(s, p, { t: 'declareWar', target: e })).toBe(true);
  for (let d = 0; d < days; d++) tick(s);
  return { s, p, e };
}
it('Andorra nimmt Spanien kein Land ab und wartet in der Hauptstadt', () => {
  const { s, p, e } = war('ESP', 'AND', 25), w = s.wars.find((x) => x.a === p && x.b === e)!;
  expect(w.takenB).toBe(0);
  for (const a of s.armies.filter((x) => x.owner === e)) expect(a.cell).toBe(s.countries[e].capital);
});
it('Mit „Angreifen“ setzen Armeen gegen einen Zwerg auch über das Meer', () => {
  const { s, p, e } = war('MYS', 'BRN', 75, 'attack');
  expect(!s.countries[e].alive || s.armies.some((a) => a.owner === p && (a.siege || a.battle)) || s.owner[s.countries[e].capital] === p).toBe(true);
});
