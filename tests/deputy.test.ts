// Aufgaben abgeben: Minister beantworten Fragen ihres Bereichs, lassen eine Reserve und schreiben mit.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, citiesOf, createGame, deputyOn, grandCounsel, loadGame, saveGame, scholarCounsel, scholarMate, TECHS, tick, type GameState } from '../src/sim';
import { DEPUTY_LOG, AREAS, deputyStep } from '../src/sim/deputy';
import { paceStep } from '../src/sim/pace';
import { t } from '../src/ui/i18n';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(): { s: GameState; p: number } {
  const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
  s.countries[p].treasury = 1000;
  return { s, p };
}
const ask = (s: GameState) => { s.dilemma = { kind: 'festival', other: -1, until: s.day + 40 }; };

it('Nur abgegebene Bereiche werden entschieden, und das Protokoll merkt es sich', () => {
  const { s, p } = start();
  ask(s);
  expect(applyCommand(s, p, { t: 'deputy', area: 'eco', on: true })).toBe(true);
  expect(applyCommand(s, p, { t: 'deputy', area: 'eco', on: true })).toBe(false);
  deputyStep(s);
  expect(s.dilemma).toBeDefined();
  applyCommand(s, p, { t: 'deputy', area: 'home', on: true });
  deputyStep(s);
  expect(s.dilemma).toBeUndefined();
  expect(s.deputy!.log[0]).toMatchObject({ topic: 'dilemma', what: 'dl_festival' });
  expect(loadGame(saveGame(s)).deputy).toEqual(s.deputy);
  applyCommand(s, p, { t: 'deputy', area: 'home', on: false });
  expect(deputyOn(s, 'home')).toBe(false);
});
it('Ohne Reserve wählen Minister den Weg, der nichts kostet', () => {
  const { s, p } = start();
  s.countries[p].treasury = 0.1;
  applyCommand(s, p, { t: 'deputy', area: 'eco', on: true });
  s.firmAsk = { how: 'found', i: -1, until: s.day + 40, opts: [{ kind: 'food', name: 'Test', city: 0 }] };
  deputyStep(s);
  expect(s.firmAsk).toBeUndefined();
  expect(s.firms ?? []).toEqual([]);
  expect(s.countries[p].treasury).toBeCloseTo(0.1);
});
it('Über Jahre bleibt keine Frage der abgegebenen Bereiche offen, und jede Meldung hat einen Text', () => {
  const { s, p } = start(), seen = new Set<string>();
  for (const area of AREAS) applyCommand(s, p, { t: 'deputy', area, on: true });
  (s.countries[p].techs ??= []).push('flight');
  for (let d = 0; d < 900; d++) {
    tick(s);
    expect(s.dilemma ?? s.firmAsk).toBeUndefined();
    expect(s.events.some((e) => e.type === 'dilemma')).toBe(false);
    for (const e of s.events) if (e.type === 'deputy') seen.add(`dp_${e.topic}_${e.act}`);
  }
  expect(seen.size).toBeGreaterThan(4);
  for (const k of seen) expect(t(k)).not.toBe(k);
}, 60000);
it('Minister erledigen den Alltag ihres Bereichs, aber nur ihres, und behalten eine Reserve', () => {
  const run = (areas: readonly (typeof AREAS)[number][]) => {
    const { s, p } = start(), seen = new Set<string>();
    for (const area of areas) applyCommand(s, p, { t: 'deputy', area, on: true });
    for (let d = 0; d < 120; d++) { tick(s); for (const x of s.deputy?.log ?? []) if (x.topic === 'work') { seen.add(x.act); expect(t(`dp_work_${x.act}`)).not.toBe(`dp_work_${x.act}`); if (x.what) expect(t(x.what)).not.toBe(x.what); } }
    return { s, p, seen };
  };
  const none = run([]), eco = run(['eco']), sci = run(['science']);
  expect(none.seen.size).toBe(0);
  expect(eco.seen.has('build')).toBe(true);
  for (const act of ['study', 'research', 'project', 'wonder', 'raise']) expect(eco.seen.has(act)).toBe(false);
  expect([...sci.seen].some((x) => ['study', 'research', 'project', 'wonder'].includes(x))).toBe(true);
  expect(sci.seen.has('build')).toBe(false);
  expect(eco.s.countries[eco.p].treasury).toBeGreaterThan(0);
  expect(eco.s.deputy!.log.length).toBeLessThanOrEqual(DEPUTY_LOG);
}, 60000);
it('Eine Frage, die ein Minister beantwortet, gilt für das Spieltempo nicht als gestellt', () => {
  const { s, p } = start();
  applyCommand(s, p, { t: 'deputy', area: 'home', on: true });
  s.day = 200; s.asked = 120;
  ask(s); s.events = [{ type: 'dilemma', kind: 'festival', other: -1 } as GameState['events'][number]];
  paceStep(s); expect(s.asked).toBe(200);
  deputyStep(s); expect(s.asked).toBe(120);
  // Kam am selben Tag noch eine andere Frage, zählt sie
  s.day = 201; ask(s); s.events = [{ type: 'dilemma', kind: 'festival', other: -1 } as GameState['events'][number], { type: 'chance', how: 'open', id: 'land', on: 1 }];
  paceStep(s); deputyStep(s); expect(s.asked).toBe(201);
});
it('Das Außenamt nimmt die Gebühr an der Meerenge und beantwortet liegen gebliebene Post', () => {
  const { s, p } = start(), [a, b] = ['GB1', 'TUN'].map((x) => s.countries.findIndex((c) => c.tag === x));
  applyCommand(s, p, { t: 'deputy', area: 'abroad', on: true });
  s.ferry = { id: 'gibraltar', who: a, foe: b, until: s.day + 30 };
  s.mail = { list: [{ id: 1, day: s.day, c: a, why: 'chat', tone: 'even' }], n: 2, next: 9999, said: {} } as unknown as GameState['mail'];
  deputyStep(s);
  expect(s.ferry).toBeUndefined();
  expect(s.mail!.list[0].ans).toBeUndefined();
  s.day += 21; deputyStep(s);
  expect(s.mail!.list[0].ans).toBeDefined();
  expect(s.deputy!.log.map((x) => x.topic).filter((x) => x !== 'work')).toEqual(['mail', 'ferry']); // ohne den Alltag, etwa eine Partnerstadt
});
it('Die Minister kennen Prachtbau und Forschungsbund', () => {
  const { s, p } = start(), i = citiesOf(s, p)[0], f = s.countries.find((c) => c.alive && c.id !== p)!.id;
  s.countries[p].treasury = 1e5;
  s.countries[p].techs = TECHS.map((x) => x.id).slice(0, 4); s.countries[f].techs = TECHS.map((x) => x.id);
  for (const c of citiesOf(s, p)) s.cities![c].b = {};
  s.cities![i].b = { factory: 3, university: 3, barracks: 2 };
  s.relations[p * s.countries.length + f] = s.relations[f * s.countries.length + p] = 60;
  expect(grandCounsel(s)!.city).toBe(i);
  expect(scholarCounsel(s)).toBe(f);
  s.relations[p * s.countries.length + f] = s.relations[f * s.countries.length + p] = 0;
  expect(scholarCounsel(s)).not.toBe(f);
  s.relations[p * s.countries.length + f] = s.relations[f * s.countries.length + p] = 60;
  for (const area of ['eco', 'science'] as const) applyCommand(s, p, { t: 'deputy', area, on: true });
  s.countries[p].research = { id: 'moonbase', total: 1e6, left: 1e6 };
  for (let d = 0; d < 400; d++) { s.day++; s.countries[p].treasury = 1e5; deputyStep(s); }
  expect(s.cities![i].grand).toBeDefined();
  expect(scholarMate(s)).toBe(f);
});
