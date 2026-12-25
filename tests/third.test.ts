// Der dritte Weg: Voraussetzungen, Wirkung, Fortsetzungen und Texte.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, canChoose, createGame, THIRDS, thirdOpen, storyDef } from '../src/sim';
import { moreDilemma } from '../src/sim/dilemma-more';
import { DILEMMA_DAYS } from '../src/sim/dilemma';
import { deedOf } from '../src/sim/fame';
import { TECH_BY_ID } from '../src/sim/techtree';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const setup = () => { const s = createGame(scn, 5, { aiAggression: 0 }); s.player = s.countries.findIndex((c) => c.tag === 'DEU'); s.day = 50; s.countries[s.player].treasury = 1e6; return s; };
const ask = (s: ReturnType<typeof setup>, kind: string, other = -1) => { s.dilemma = { kind, other, until: s.day + DILEMMA_DAYS }; };

it('gehört zu einer bekannten Entscheidung und hat Texte in beiden Sprachen', () => {
  for (const [kind, x] of Object.entries(THIRDS)) {
    expect(moreDilemma(kind), kind).toBeTruthy();
    if (x.next) expect(storyDef(x.next), kind).toBeTruthy();
    if (typeof x.need === 'object' && 'tech' in x.need) expect(TECH_BY_ID[x.need.tech], kind).toBeTruthy();
    for (const l of [deFront, enFront] as Record<string, string>[]) expect(l['dl2_' + kind], kind).toBeTruthy();
  }
});
it('ist nie schlechter als beide anderen Antworten zugleich', () => {
  const good = (k: string) => (k === 'weary' || k === 'threat' ? -1 : 1);
  for (const [kind, x] of Object.entries(THIRDS)) for (const e of [moreDilemma(kind)!.a, moreDilemma(kind)!.b]) {
    const keys = [...new Set([...Object.keys(e), ...Object.keys(x.fx)])] as (keyof typeof e)[];
    expect(x.next || keys.some((k) => ((x.fx[k] ?? 0) - (e[k] ?? 0)) * good(k) > 0), kind).toBeTruthy();
  }
});
it('steht nur mit passendem Ruf offen und stärkt ihn', () => {
  const s = setup();
  ask(s, 'strike');
  expect(canChoose(s, 2)).toBe(false);
  expect(applyCommand(s, s.player, { t: 'dilemma', opt: 2 })).toBe(false);
  s.fame = { p: { kind: 7 } };
  expect(thirdOpen(s, 'strike')).toBe(true);
  expect(deedOf(s, { t: 'dilemma', opt: 2 })).toEqual(['kind', 1]);
  const before = s.countries[s.player].stab ?? 60;
  expect(applyCommand(s, s.player, { t: 'dilemma', opt: 2 })).toBe(true);
  expect(s.countries[s.player].stab).toBeCloseTo(before + 9);
  expect(s.dilemma).toBeUndefined();
  expect(s.counters?.thirds).toBe(1);
});
it('kostet Gold und führt sicher zur guten Fortsetzung', () => {
  const s = setup(), pol = s.countries.findIndex((c) => c.tag === 'POL');
  s.fame = { p: { sly: 7 } };
  ask(s, 'exilePlan', pol);
  s.countries[s.player].treasury = 0;
  expect(canChoose(s, 2)).toBe(false);
  s.countries[s.player].treasury = 1e6;
  applyCommand(s, s.player, { t: 'dilemma', opt: 2 });
  expect(s.story).toMatchObject({ kind: 'exileCrown', other: pol });
});
it('gibt es nicht bei Entscheidungen ohne dritte Antwort', () => {
  const s = setup();
  for (const kind of ['harvest', 'arms', 'toString']) { ask(s, kind); expect(canChoose(s, 2)).toBe(false); }
});
