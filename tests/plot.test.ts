// Verschwörung gegen den Spieler: Beratung, Beitritte, Gegenmaßnahmen, gemeinsamer Angriff.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, enemiesOf, loadGame, plotHead, saveGame, tick } from '../src/sim';
import { addRelation, relation } from '../src/sim/diplomacy';
import { mods, refreshMods } from '../src/sim/mods';
import { canHear, HEAR_SOON, plotDoubter, plotHear, plotJoin, plotLine, plotStep } from '../src/sim/plot';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function setup() {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t);
  const p = (s.player = id('DEU')), a = id('POL'), b = id('AUT');
  for (const x of [a, b]) addRelation(s, p, x, -60 - relation(s, p, x));
  s.countries[p].threat = 60;
  s.countries[p].treasury = 1e5;
  s.day = 1500;
  plotJoin(s, a, 0, 0.02);
  plotJoin(s, b, 0.1, 0.02); // Beitritt fällt leichter als der Anfang
  return { s, p, a, b };
}
it('Berät zwei Monate und schlägt dann gemeinsam los', () => {
  let { s, p, a, b } = setup();
  expect(s.plot!.members).toEqual([a, b]);
  s = loadGame(saveGame(s));
  expect(plotStep(s)).toEqual([]);
  s.day = s.plot!.day;
  expect(plotStep(s)).toEqual([a, b]);
  expect(s.plot).toBeUndefined();
  plotJoin(s, a, 0, 0.02);
  expect(s.plot).toBeUndefined(); // Pause nach dem Angriff
  expect(enemiesOf(s, p)).toEqual([]);
});
it('Der Tagesablauf erklärt den Krieg', () => {
  const { s, p, a } = setup();
  s.plot!.day = s.day + 1;
  tick(s);
  expect(enemiesOf(s, p)).toContain(a);
});
it('Einlenken löst die Runde auf, wenn die Bedrohung unter 50 fällt', () => {
  const { s, p, a } = setup(), had = s.countries[a].treasury;
  expect(applyCommand(s, p, { t: 'plot', act: 'calm' })).toBe(true);
  expect(s.countries[a].treasury).toBeGreaterThan(had);
  expect(applyCommand(s, p, { t: 'plot', act: 'calm' })).toBe(false);
  expect(plotStep(s)).toEqual([]);
  expect(s.plot).toBeUndefined();
  expect(s.events.some((e) => e.type === 'plot' && e.what === 'end')).toBe(true);
});
it('Herauskaufen trifft das stärkste Mitglied, Befestigen schützt ein Jahr', () => {
  const { s, p } = setup(), head = plotHead(s);
  expect(applyCommand(s, p, { t: 'plot', act: 'buy' })).toBe(true);
  expect(s.plot!.members).not.toContain(head);
  expect(s.truces.some((x) => x.b === head && x.a === p)).toBe(true);
  plotJoin(s, head, 0, 0.02);
  expect(s.plot!.members).not.toContain(head);
  refreshMods(s);
  const def = mods(s, p).def;
  expect(applyCommand(s, p, { t: 'plot', act: 'fort' })).toBe(true);
  refreshMods(s);
  expect(mods(s, p).def).toBeCloseTo(def + 0.15);
  s.day += 366;
  refreshMods(s);
  expect(mods(s, p).def).toBeCloseTo(def);
});
it('Texte in beiden Sprachen', () => {
  const de = deFront as Record<string, string>, en = enFront as Record<string, string>;
  for (const k of Object.keys(de).filter((x) => /^(pl[A-Z_]|ev_plot)/.test(x))) expect(en[k], k).toBeTruthy();
});
it('Lauschen: Der Zettel an die zweifelnde Macht löst sie heraus, an die falsche drängt er zur Eile, und nur einmal', () => {
  for (const right of [true, false]) {
    let { s, p } = setup(); s = loadGame(saveGame(s)); const odd = plotDoubter(s), other = s.plot!.members.find((m) => m !== odd)!, to = right ? odd : other, day = s.plot!.day, gold = s.countries[p].treasury, rel = relation(s, p, to);
    expect(plotLine(s, odd)).toMatch(/^d[1-5]$/); expect(plotLine(s, other)).toMatch(/^f[1-8]$/); expect(applyCommand(s, p, { t: 'plot', act: 'hear', c: p })).toBe(false);
    expect(applyCommand(s, p, { t: 'plot', act: 'hear', c: to })).toBe(true); expect(s.countries[p].treasury).toBe(gold); expect(s.plot!.members.includes(to)).toBe(!right);
    expect(s.plot!.day).toBe(right ? day : day - HEAR_SOON); expect(relation(s, p, to) > rel).toBe(right); expect(canHear(s)).toBe(false); expect(plotHear(s, other)).toBe(false);
  }
});
