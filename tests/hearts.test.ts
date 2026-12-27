// Herzen gewinnen: werben, Protest, Abstimmung, friedlicher Zuwachs; alles übersteht das Speichern.
import fs from 'node:fs';
import { expect, it, vi } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, HEARTS_ASK, HEARTS_FROM, HEARTS_PROTEST, HEARTS_VOTE, heartsBlock, heartsChoices, heartsLand, heartsNear, heartsPace, loadGame, relation, saveGame } from '../src/sim';
import { heartsStep } from '../src/sim/hearts';
import { heartsHtml } from '../src/ui/hearts';
import { initI18n } from '../src/ui/i18n';
import type { WinCtx } from '../src/ui/windows';

vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' })); // Flaggen, Porträts und Bilder brauchen einen Browser
vi.mock('../src/ui/portrait', async (o) => ({ ...(await o<object>()), portraitHtml: () => '' }));
vi.mock('../src/ui/cast', () => ({ castHtml: () => '' }));
vi.mock('../src/ui/art', async (o) => ({ ...(await o<object>()), wideArt: () => '' }));

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
function start() {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('PRT')), foe = id('ESP');
  s.day = 200; s.countries[p].treasury = 1e5; s.countries[p].stab = 80; s.countries[foe].stab = 40;
  return { s, p, foe };
}
const run = (s: ReturnType<typeof start>['s'], ok: () => boolean, max = 3000) => { let n = 0; while (!ok() && n++ < max) { s.events = []; s.day++; delete s.asked; heartsStep(s); } return n; };

it('Von der ersten Feier bis zum Anschluss', () => {
  const { s, p, foe } = start(), city = heartsChoices(s, foe)[0], land = heartsLand(s, foe, city), cells = s.stats[p].cells, wars = s.wars.length;
  expect(heartsBlock(s, foe)).toBe('');
  expect(applyCommand(s, p, { t: 'hearts', act: 'start', foe, city: 9999 })).toBe(false);
  expect(applyCommand(s, p, { t: 'hearts', act: 'start', foe, city })).toBe(true);
  expect(heartsBlock(s, foe)).toBe('busy');
  expect(applyCommand(s, p, { t: 'hearts', act: 'join' })).toBe(false);
  run(s, () => !!s.hearts?.ask);
  expect(s.hearts!.ask).toBe('protest');
  expect(s.hearts!.v).toBeGreaterThanOrEqual(HEARTS_PROTEST);
  const slow = heartsPace(s, foe, city), rel = relation(s, p, foe);
  expect(applyCommand(s, p, { t: 'hearts', act: 'defy' })).toBe(true);
  expect(relation(s, p, foe)).toBeLessThan(rel);
  expect(heartsPace(s, foe, city)).toBeGreaterThan(slow);
  const v = s.hearts!.v;
  expect(applyCommand(s, p, { t: 'hearts', act: 'push' })).toBe(true);
  expect(s.hearts!.v).toBeGreaterThan(v);
  expect(applyCommand(s, p, { t: 'hearts', act: 'push' })).toBe(false); // nicht jeden Tag ein Fest
  const again = loadGame(saveGame(s));
  expect(again.hearts).toEqual(s.hearts);
  run(s, () => !!s.hearts?.ask);
  expect(s.hearts!.ask).toBe('vote');
  expect(applyCommand(s, p, { t: 'hearts', act: 'buy' })).toBe(true);
  for (const i of land) expect(s.owner[i]).toBe(p);
  expect(s.stats[p].cells).toBe(cells + land.length);
  expect(s.wars.length).toBe(wars);
  expect(heartsBlock(s, foe)).toBe('rest');
});
it('Wer nicht antwortet, legt eine Pause ein oder verpasst die Abstimmung', () => {
  const { s, p, foe } = start(), city = heartsChoices(s, foe)[0], cells = s.stats[p].cells;
  applyCommand(s, p, { t: 'hearts', act: 'start', foe, city });
  run(s, () => !!s.hearts?.ask);
  expect(run(s, () => !s.hearts?.ask)).toBeLessThanOrEqual(HEARTS_ASK + 1);
  expect(s.hearts!.act).toBe('calm');
  expect(s.hearts!.rest).toBeGreaterThan(s.day);
  run(s, () => !!s.hearts?.ask);
  expect(run(s, () => !s.hearts)).toBeLessThanOrEqual(HEARTS_VOTE + 1);
  expect(s.stats[p].cells).toBe(cells);
});
it('Aus zerrütteten Ländern laufen Regionen zum glücklichen Nachbarn über, nie zum oder vom Spieler', () => {
  const { s, p, foe } = start();
  for (const c of s.countries) c.stab = 55;
  s.countries[foe].stab = 5; s.countries[s.countries.findIndex((c) => c.tag === 'FR1')].stab = 90; s.countries[p].stab = 95;
  const mine = s.stats[p].cells, before = s.stats[foe].cells;
  let seen = false;
  while (s.day < 520) { s.events = []; s.day++; heartsStep(s); seen ||= s.events.some((e) => e.type === 'hearts' && e.how === 'world' && e.foe === foe); }
  expect(seen).toBe(true);
  expect(s.stats[foe].cells).toBeLessThan(before);
  expect(s.stats[p].cells).toBe(mine);
});
it('Inselländer werben um nahe Hafenstädte', () => {
  const { s } = start(), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('PHL')), foe = heartsNear(s).find((n) => heartsBlock(s, n) === '')!;
  s.countries[p].treasury = 1e5;
  expect(foe).toBeGreaterThanOrEqual(0);
  const city = heartsChoices(s, foe)[0], land = heartsLand(s, foe, city);
  expect(land).toContain(s.cities![city].cell);
  expect(land).not.toContain(s.countries[foe].capital);
  expect(applyCommand(s, p, { t: 'hearts', act: 'start', foe, city })).toBe(true);
  s.hearts!.v = 100; s.hearts!.act = 'calm';
  run(s, () => !!s.hearts?.ask);
  expect(applyCommand(s, p, { t: 'hearts', act: 'join' })).toBe(true);
  expect(s.owner[s.cities![city].cell]).toBe(p);
});

it('Das Fenster nennt den wahren Grund: am Anfang den ersten möglichen Tag, nicht „kein Nachbarland“', () => {
  initI18n();
  const { s } = start(), c = { s, sel: -1, esc: String, icon: () => '', fmt: String, name: (x: number) => s.countries[x].name, lang: 'de', fdate: (d: number) => `Tag ${d}` } as unknown as WinCtx;
  s.day = 1; expect(heartsHtml(c)).toContain(`Ab Tag ${HEARTS_FROM} `); expect(heartsHtml(c)).not.toContain('kein Nachbarland');
  s.day = 200; s.heartsNext = 320; expect(heartsHtml(c)).toContain('Ab Tag 320 ');
});
