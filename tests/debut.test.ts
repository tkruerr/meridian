// Jede Partie beginnt anders: Nur die Hälfte der langen Geschichten startet im ersten Jahr, die übrigen folgen später.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame } from '../src/sim';
import { debut, SAGA_LATER, SAGA_NOW, SAGA_STEP, SAGAS } from '../src/sim/pace';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
it('Vier Geschichten gleich, vier später, je Partie andere', () => {
  const s = createGame(scn, 5), sets = new Set<string>(), early = new Map<string, number>(); s.day = 5;
  for (let g = 0; g < 200; g++) {
    s.relSeed = 1000 + g * 7919;
    const now = SAGAS.filter((id) => debut(s, id, 100) === 100), later = SAGAS.map((id) => debut(s, id, 100) - 100).filter((d) => d > 0).sort((a, b) => a - b);
    expect(now).toHaveLength(SAGA_NOW); expect(later).toEqual(later.map((_, i) => SAGA_LATER + i * SAGA_STEP));
    sets.add(now.join()); for (const id of now) early.set(id, (early.get(id) ?? 0) + 1);
  }
  expect(sets.size).toBeGreaterThan(40);
  for (const id of SAGAS) { expect(early.get(id)!).toBeGreaterThan(60); expect(early.get(id)!).toBeLessThan(140); }
});
it('Laufende Partien behalten ihren Plan', () => {
  const s = createGame(scn, 5); s.day = 300;
  for (const id of SAGAS) expect(debut(s, id, 400)).toBe(400);
});
