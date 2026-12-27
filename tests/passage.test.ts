// Durchfahrt: Truppen, die durch eine Meerenge fahren, kommen auf der anderen Seite an und werden nicht heimgeschickt.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, gateOpen, tick } from '../src/sim';
import { orderMove } from '../src/sim/actions';
import { GATES } from '../src/sim/strait';
import { expelStep } from '../src/sim/tick';
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
it('Ägypten fährt durch das Rote Meer in den Indischen Ozean', () => {
  const s = createGame(scn, 2), egy = s.countries.findIndex((c) => c.tag === 'EGY'); tick(s);
  const gate = GATES.bab![0], a = s.armies.find((x) => x.owner === egy)!; expect(gateOpen(s, 'bab', egy)).toBe(true); expect(s.owner[gate]).not.toBe(egy);
  // Vor der Enge im Roten Meer, Ziel dahinter im Golf von Aden
  a.cell = gate - 1; a.next = -1; a.path = []; expect(s.terrain[a.cell]).toBe(0); const goal = gate + 900 * 2 + 5; expect(s.terrain[goal]).toBe(0);
  expect(orderMove(s, a, goal, 40000)).toBe(true); expect(a.next === gate || a.path.includes(gate)).toBe(true);
  for (let d = 0; d < 25; d++) { a.stance = 'hold'; tick(s); expect(a.cell).not.toBe(s.countries[egy].capital); if (a.cell === goal) break; }
  expect(a.cell).toBe(goal);
  // Wer dort stehen bleibt, muss weiterhin heim
  a.cell = gate; a.next = -1; a.path = []; expelStep(s); expect(a.cell).toBe(s.countries[egy].capital);
});
