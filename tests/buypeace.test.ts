// Der Verlierer eines Krieges sieht, welches Zugeständnis dem Gegner reicht.
import fs from 'node:fs';
import { expect, it, vi } from 'vitest';
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
import { buildScenario } from '../src/data/scenario';
import { clauseOptions, createGame, findWar, isGive, treatyBudget, treatyRest } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { updateStats } from '../src/sim/state';
import { buyTerms } from '../src/ui/peace';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Das vorgeschlagene Zugeständnis reicht dem Gegner und ist nicht größer als nötig', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 3), tag = (x: string) => s.countries.findIndex((c) => c.tag === x);
  const p = (s.player = tag('POL')), foe = tag('DEU');
  expect(buyTerms(s, foe)).toBeNull(); // kein Krieg
  declareWar(s, p, foe);
  expect(findWar(s, p, foe)).toBeTruthy();
  let some = 0, none = 0;
  // Der Gegner hält ein Stück von uns und wir eines von ihm
  const take = (from: number, to: number, n: number) => { for (const i of s.landCells) if (n > 0 && s.owner[i] === from && s.core[i] === from && s.countries[from].capital !== i) { s.owner[i] = to; n--; } };
  take(foe, p, 6); take(p, foe, 6); updateStats(s);
  for (const gold of [0, 5, 20, 60, 400]) for (const days of [0, 200, 800]) for (const weary of [0, 0.6, 1]) {
    s.countries[p].treasury = gold; s.countries[foe].weary = weary; findWar(s, p, foe)!.start = s.day - days;
    const got = buyTerms(s, foe), gives = clauseOptions(s, p, foe).filter(isGive);
    if (treatyBudget(s, p, foe) >= 0) { expect(got).toBeNull(); continue; }
    if (got) { some++; expect(treatyRest(s, p, foe, got)).toBeGreaterThanOrEqual(0); if (got.length > 1) for (const x of got) expect(treatyRest(s, p, foe, [x])).toBeLessThan(0); }
    else { none++; expect(treatyRest(s, p, foe, gives)).toBeLessThan(0); }
  }
  expect(some).toBeGreaterThan(0);
  expect(none).toBeGreaterThan(0);
});
