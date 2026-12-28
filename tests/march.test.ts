// Ankunft im Armeepanel: Die Auskunft muss zu dem passen, was die Armee dann wirklich braucht.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, citiesOf, createGame, marchDays, type GameState } from '../src/sim';
import { moveStep } from '../src/sim/war';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const walk = (s: GameState, id: number): number => { const a = s.armies.find((x) => x.id === id)!; let n = 0; while (a.next >= 0 && n < 900) { moveStep(s); s.day++; n++; } return n; };

it('nennt die Ankunft für nahe und ferne Ziele im eigenen Land auf den Tag genau', () => {
  for (const tag of ['DEU', 'US1']) {
    const s = createGame(scn, 7), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), a = s.armies.find((x) => x.owner === p && x.kind !== 'fleet')!;
    delete a.rest;
    expect(marchDays(s, a)).toBeNull();
    for (const i of citiesOf(s, p).slice(1, 4)) {
      const cell = s.cities![i].cell;
      applyCommand(s, p, { t: 'move', ids: [a.id], cell });
      const m = marchDays(s, a);
      if (!m) continue;
      expect(m.hostile).toBe(false);
      expect(m.to).toBe(cell);
      const real = walk(s, a.id);
      expect(Math.abs(real - m.days), `${tag} ${real} ${m.days}`).toBeLessThanOrEqual(1);
      expect(a.cell).toBe(cell);
    }
  }
});
