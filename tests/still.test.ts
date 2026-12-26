// Stille Nacht: nur im Dezember eines Krieges, passende Geschenke, Lohn, Krieg geht weiter, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, createGame, dateOf, loadGame, openStill, relation, saveGame, STILL_DAYS, STILL_REL, STILL_STAB, stillNeeds, stillStep } from '../src/sim';
import { declareWar, makePeace } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), foe = s.countries.findIndex((c) => c.tag === 'POL'), k = s.countries[p], go = (pick: number) => applyCommand(s, p, { t: 'still', pick });
it('Kommt nur in der Weihnachtszeit eines laufenden Krieges', () => {
  const dec = [...Array(366).keys()].find((d) => dateOf(s, d).endsWith('-12-24'))!;
  s.day = dec; stillStep(s); expect(s.still).toBeUndefined();
  s.day = dec - 60; declareWar(s, p, foe); stillStep(s); expect(s.still).toBeUndefined();
  s.day = dec; s.events.length = 0; stillStep(s); expect(s.still?.foe).toBe(foe); s.day += STILL_DAYS + 1; stillStep(s); expect(s.still).toBeUndefined();
  s.day = dec; stillStep(s); expect(s.still).toBeUndefined(); // nicht jeden Winter
});
it('Lohn nach passenden Geschenken, der Krieg geht weiter', () => {
  for (let i = 0; i < 60; i++) { const l = stillNeeds(i); expect(new Set(l).size).toBe(3); expect(l.every((x) => x >= 0 && x < 4)).toBe(true); }
  for (const n of [3, 1, 0]) {
    k.stab = 50; k.weary = 0.5; const rel = relation(s, p, foe), need = stillNeeds(7), rest = [0, 1, 2, 3].find((x) => !need.includes(x))!; openStill(s, foe, 7); expect(loadGame(saveGame(s)).still).toEqual(s.still);
    const l = n === 3 ? need : n === 1 ? [need[0], need[2], need[1]] : [need[1], need[2], rest === need[2] ? need[0] : rest]; expect(go(l[0])).toBe(true); expect(go(l[0])).toBe(false); expect(go(4)).toBe(false); go(l[1]); go(l[2]);
    expect(s.still).toBeUndefined(); expect(k.stab).toBe(50 + STILL_STAB[n]); expect(relation(s, p, foe) - rel).toBeCloseTo(STILL_REL[n], 3); expect(k.weary!).toBeLessThan(0.5); expect(atWar(s, p, foe)).toBe(true); expect(s.events.at(-1)).toMatchObject({ type: 'still', how: 'done', n: Math.max(1, n) });
  }
  openStill(s, foe, 3); go(-1); expect(s.still).toBeUndefined(); openStill(s, foe, 3); makePeace(s, p, foe); expect(go(0)).toBe(false); stillStep(s); expect(s.still).toBeUndefined();
});
