// Geschichten in Fortsetzungen: Daten, Ablauf, Abbruch.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { STORIES, applyCommand, createGame, loadGame, saveGame, storyDef } from '../src/sim';
import { DILEMMA_DAYS, dilemmaStep } from '../src/sim/dilemma';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const setup = () => { const s = createGame(scn, 5, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t); s.player = id('DEU'); s.day = 50; s.nextDilemma = 99999; s.countries[s.player].treasury = 1e6; return { s, pol: id('POL') }; };

it('jede Fortsetzung existiert, ist erreichbar und hat Texte in beiden Sprachen', () => {
  const next = new Set(STORIES.flatMap((d) => [...(d.na ?? []), ...(d.nb ?? [])]));
  for (const k of next) expect(storyDef(k), k).toBeTruthy();
  for (const d of STORIES) {
    expect(!!d.start !== next.has(d.kind), d.kind).toBe(true);
    for (const n of [...(d.na ?? []), ...(d.nb ?? [])]) expect(!storyDef(n)!.other || !!d.other, n).toBe(true);
    for (const l of [deFront, enFront] as Record<string, string>[]) for (const x of ['dl_', 'dlt_', 'dl0_', 'dl1_']) expect(l[x + d.kind], x + d.kind).toBeTruthy();
  }
});
it('die Wahl führt Monate später zur Fortsetzung, auch nach dem Laden', () => {
  let { s, pol } = setup();
  s.dilemma = { kind: 'exile', other: pol, until: s.day + DILEMMA_DAYS };
  applyCommand(s, s.player, { t: 'dilemma', opt: 1 });
  expect(s.story).toMatchObject({ kind: 'exileThanks', other: pol });
  expect(s.told).toEqual(['exile']);
  s = loadGame(saveGame(s));
  dilemmaStep(s);
  expect(s.dilemma).toBeUndefined();
  s.day = s.story!.day;
  dilemmaStep(s);
  expect(s.dilemma).toMatchObject({ kind: 'exileThanks', other: pol });
  applyCommand(s, s.player, { t: 'dilemma', opt: 0 });
  expect(s.story).toBeUndefined();
});
it('im Krieg mit dem beteiligten Land endet die Geschichte', () => {
  const { s, pol } = setup();
  s.story = { kind: 'exileThanks', other: pol, day: s.day };
  s.truces = []; s.alliances = [];
  applyCommand(s, s.player, { t: 'declareWar', target: pol });
  dilemmaStep(s);
  expect(s.dilemma).toBeUndefined();
  expect(s.story).toBeUndefined();
});
it('über die Jahre beginnen mehrere verschiedene Geschichten', () => {
  const { s } = setup();
  delete s.nextDilemma;
  const seen = new Set<string>();
  for (s.day = 1; s.day < 365 * 12; s.day++) { dilemmaStep(s); if (s.dilemma) { if (storyDef(s.dilemma.kind)) seen.add(s.dilemma.kind); applyCommand(s, s.player, { t: 'dilemma', opt: s.day % 2 }); } }
  expect([...seen].filter((k) => storyDef(k)!.start).length).toBeGreaterThanOrEqual(5);
  expect([...seen].filter((k) => !storyDef(k)!.start).length).toBeGreaterThanOrEqual(4);
});
