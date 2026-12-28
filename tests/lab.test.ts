// Durchbrüche: Nach dem letzten Fach im Technologiebaum wählt der Spieler aus drei Ideen; Bots forschen von selbst weiter.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, LAB_BY_ID, LABS, labCost, labOffer, labOpen, loadGame, saveGame, TECHS } from '../src/sim';
import { mods, refreshMods } from '../src/sim/mods';
import { researchStep } from '../src/sim/tech';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
function start() {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), bot = id('CH1');
  for (const c of [p, bot]) { s.countries[c].techs = TECHS.map((t) => t.id); delete s.countries[c].research; delete s.countries[c].resQueue; }
  return { s, p, bot };
}
const finish = (s: ReturnType<typeof start>['s'], c: number) => { s.countries[c].research!.left = 0.001; researchStep(s); };
it('Drei Ideen aus drei Bereichen, die Wahl wirkt für immer', () => {
  const { s, p } = start(), offer = labOffer(s, p);
  expect(new Set(offer.map((x) => LAB_BY_ID[x].field)).size).toBe(3);
  expect(labOpen(s)).toBe(true);
  for (let d = 0; d < 10; d++) { s.day++; researchStep(s); }
  expect(s.countries[p].research).toBeUndefined(); // den Spieler fragt die Karte
  const other = LABS.find((x) => !offer.includes(x.id))!.id;
  expect(applyCommand(s, p, { t: 'research', id: other })).toBe(false);
  expect(applyCommand(s, p, { t: 'research', id: offer[0] })).toBe(true);
  expect(labOpen(s)).toBe(false);
  const cost = labCost(s, p), key = Object.keys(LAB_BY_ID[offer[0]].fx)[0] as 'dmg';
  refreshMods(s);
  const before = mods(s, p)[key];
  finish(s, p); refreshMods(s);
  expect(s.countries[p].labs).toEqual([offer[0]]);
  expect(mods(s, p)[key] - before).toBeCloseTo(LAB_BY_ID[offer[0]].fx[key]!);
  expect(labCost(s, p)).toBeGreaterThan(cost);
  expect(labOffer(s, p)).not.toContain(offer[0]);
  expect(loadGame(saveGame(s)).countries[p].labs).toEqual([offer[0]]);
});
it('Bots forschen allein weiter, und nach den großen Ideen folgen kleine ohne Ende', () => {
  const { s, bot } = start(), big = LABS.filter((x) => !x.again).length;
  for (let k = 0; k < big + 12; k++) { for (let d = 0; d < 6 && !s.countries[bot].research; d++) { s.day++; researchStep(s); } finish(s, bot); }
  const had = s.countries[bot].labs!;
  expect(had).toHaveLength(big + 12);
  for (const x of LABS) if (!x.again) expect(had.filter((id) => id === x.id).length).toBeLessThanOrEqual(1);
  expect(labOffer(s, bot)).toHaveLength(3);
});
it('Kleine Verbesserungen gibt es erst, wenn der Bereich ausgeschöpft ist, und sie zählen mehrfach', () => {
  const { s, p } = start(), k = s.countries[p];
  k.labs = LABS.filter((x) => x.field === 'wealth' && !x.again).map((x) => x.id);
  const offer = labOffer(s, p);
  expect(offer.filter((id) => LAB_BY_ID[id].again)).toEqual(['x_patent']);
  refreshMods(s);
  const before = mods(s, p).income;
  for (let n = 0; n < 2; n++) { expect(applyCommand(s, p, { t: 'research', id: 'x_patent' })).toBe(true); finish(s, p); }
  refreshMods(s);
  expect(mods(s, p).income - before).toBeCloseTo(2 * LAB_BY_ID.x_patent.fx.income!);
  expect(loadGame(saveGame(s)).countries[p].labs).toEqual(k.labs);
});
