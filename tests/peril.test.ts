// Stadt in Gefahr: Entsatz, Bürgerwehr oder räumen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, clearGold, createGame, loadGame, perilBlock, perilOpen, reliefFor, saveGame, watchCost, watchMen, type GameState, type PerilAct } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { perilStep } from '../src/sim/peril';
import { captureCell } from '../src/sim/war';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
/** Polen steht vor Hamburg, das deutsche Heer in Berlin. */
function setup(): { s: GameState; p: number; f: number; city: number } {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), f = id('POL');
  s.countries[p].treasury = 1e4;
  declareWar(s, p, f);
  const city = s.cities!.findIndex((x) => x.de === 'Hamburg');
  s.armies.find((a) => a.owner === f)!.cell = s.cities![city].cell + 2;
  s.day = 4;
  perilStep(s);
  return { s: loadGame(saveGame(s)), p, f, city };
}
const go = (act: PerilAct) => { const g = setup(); expect(applyCommand(g.s, g.p, { t: 'peril', act })).toBe(true); expect(g.s.peril).toBeUndefined(); return g; };
it('Fragt, wenn der Feind vor einer leeren Großstadt steht, und nur dann', () => {
  const { s, p, f, city } = setup();
  expect(s.peril).toMatchObject({ city, foe: f });
  delete s.peril; delete s.perilNext;
  s.armies.find((a) => a.owner === p)!.cell = s.cities![city].cell;
  perilStep(s);
  expect((s as GameState).peril?.city).not.toBe(city);
});
it('Entsatz bringt die nächsten Armeen in Marsch', () => {
  const { ids } = reliefFor(setup().s), { s } = go('relief');
  expect(ids.length).toBeGreaterThan(0);
  expect(s.armies.filter((a) => ids.includes(a.id)).some((a) => a.next >= 0)).toBe(true);
});
it('Die Bürgerwehr steht eingegraben in der Stadt und kostet Gold', () => {
  const cost = watchCost(setup().s), { s, p, city } = go('watch');
  expect(s.countries[p].treasury).toBeCloseTo(1e4 - cost);
  expect(s.armies.at(-1)).toMatchObject({ owner: p, cell: s.cities![city].cell, strength: watchMen(), stance: 'hold', dig: 1 });
  const poor = setup();
  poor.s.countries[p].treasury = 0;
  expect(perilBlock(poor.s, 'watch')).toBe('gold');
});
it('Wer räumt, rettet Gold, und beim Fall geht kein weiterer Ausbau verloren', () => {
  const g = setup();
  g.s.cities![g.city].b = { factory: 3 };
  const v = clearGold(g.s);
  expect(applyCommand(g.s, g.p, { t: 'peril', act: 'clear' })).toBe(true);
  expect(g.s.countries[g.p].treasury).toBeCloseTo(1e4 + v);
  expect(g.s.cities![g.city].b.factory).toBe(2);
  captureCell(g.s, g.s.cities![g.city].cell, g.f);
  expect(g.s.cities![g.city].b.factory).toBe(2);
  expect(g.s.cleared).toBeUndefined();
});
it('Zieht der Feind ab, schließt sich die Frage', () => {
  const { s, f } = setup();
  s.armies = s.armies.filter((a) => a.owner !== f);
  expect(perilOpen(s)).toBe(false);
  perilStep(s);
  expect(s.peril).toBeUndefined();
});
it('Alle Texte gibt es in beiden Sprachen', () => {
  for (const d of [deFront, enFront] as Record<string, string>[]) for (const k of ['pe', 'pe_t', 'pe_show', 'pe_none', 'pe_relief_1', 'pe_relief_s', 'pe_no_gold', 'pe_no_far', 'pe_no_treaty', 'ev_pe_start', ...['relief', 'watch', 'clear'].flatMap((a) => ['pe_' + a, 'ev_pe_' + a])]) expect(d[k], k).toBeTruthy();
});
it('Eine gehaltene Stadt zählt als gerettet, eine verlorene nicht', () => {
  const a = go('watch');
  a.s.day = a.s.saved!.until; perilStep(a.s);
  expect(a.s.counters?.saved).toBe(1);
  const b = go('watch');
  b.s.owner[b.s.cities![b.city].cell] = b.f; perilStep(b.s);
  expect(b.s.saved).toBeUndefined();
  expect(b.s.counters?.saved).toBeUndefined();
});
