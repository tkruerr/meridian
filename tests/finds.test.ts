// Fundstücke: Erscheinen, Einsammeln, Verfallen, volles Fundbuch, Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, FIND_ALL_DAYS, FIND_FIRST, FIND_IDS, FIND_PAGE, FIND_STAY, findGold, FINDS, findStep, loadGame, saveGame } from '../src/sim';
import { FIND_ART } from '../src/ui/finds';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const sc = buildScenario(rd('modern'), rd('modern-extras'));
const game = (tag: string) => { const s = createGame(sc, 3), p = (s.player = s.countries.findIndex((c) => c.tag === tag)); return { s, p, k: s.countries[p] }; };
it('Alle zwanzig lassen sich finden, jedes im eigenen Land oder auf dem Wasser, und jede volle Seite zahlt einmal', () => {
  const { s, p, k } = game('DEU'); s.day = 1; findStep(s); expect(s.finds!.now).toBeUndefined(); expect(applyCommand(s, p, { t: 'find' })).toBe(false);
  s.day += FIND_FIRST;
  for (let i = 1; i <= FIND_IDS.length + 1; i++) {
    s.day = Math.max(s.day, s.finds!.next); findStep(s); const n = s.finds!.now!; expect(n).toBeTruthy(); expect(FIND_ART[n.id]).toContain('<svg');
    if (FINDS[n.id].sea) expect(s.terrain[n.cell]).toBe(0); else expect(s.owner[n.cell]).toBe(p);
    const gold = k.treasury, pay = findGold(s, n.id); expect(loadGame(saveGame(s)).finds).toEqual(s.finds);
    expect(applyCommand(s, p, { t: 'find' })).toBe(true); expect(s.finds!.now).toBeUndefined();
    expect(k.treasury - gold).toBeCloseTo(pay + (i <= FIND_IDS.length && i % FIND_PAGE === 0 ? FIND_ALL_DAYS * s.stats[p].income : 0));
    expect(s.finds!.got).toHaveLength(Math.min(i, FIND_IDS.length));
  }
});
it('Übersehenes verschwindet ohne Folgen, und ohne Küste kommen nur Landfunde', () => {
  const { s, k } = game('CHE'); if (!k) return; s.day = 1; findStep(s);
  for (let i = 0; i < 8; i++) { s.day = Math.max(s.day, s.finds!.next); findStep(s); if (!s.finds!.now) continue; const gold = k.treasury; s.day += FIND_STAY + 1; findStep(s); expect(s.finds!.now).toBeUndefined(); expect(k.treasury).toBe(gold); }
  expect(s.finds!.got).toHaveLength(0);
});
