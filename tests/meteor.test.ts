// Ein Stern fällt ins Meer: Wettlauf der Flotten, Teilen und Drängeln, und was aus dem Stern wird.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, METEOR_BACK_STAB, METEOR_FX, METEOR_WORK, meteorAct, meteorBoatCost, meteorCrew, meteorDone, meteorFell, meteorFleet, meteorFx, meteorGold, meteorMeet, meteorOn, meteorRace, meteorShare, meteorStep, meteorWon, relation, saveGame, tick } from '../src/sim';
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
type S = ReturnType<typeof createGame>;
function start(tag = 'DEU') { const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === tag)); tick(s); for (const c of s.countries) c.treasury = 1000; meteorStep(s); s.day = s.meteor!.next; delete s.asked; s.events = []; meteorStep(s); return { s, p, k: s.countries[p], r: () => s.meteor! }; }
const day = (s: S) => { s.day++; meteorStep(s); };
/** Fremdes Team direkt an der Fundstelle */
function rival(s: S): number { const [c, id] = s.meteor!.teams![0]; s.armies.find((a) => a.id === id)!.cell = s.meteor!.cell!; return c; }

it('Der Stern liegt im offenen Meer, und fremde Flotten fahren los', () => {
  const { s, r } = start(); expect(meteorFell(s)).toBe(true); expect(s.terrain[r().cell!]).toBe(0); expect(r().teams!.length).toBeGreaterThan(0); expect(meteorCrew(s, r().teams![0][1])).toBe(true); expect(loadGame(saveGame(s)).meteor).toEqual(r());
  const before = meteorRace(s)[0].days; for (let i = 0; i < 12; i++) tick(s); expect(meteorRace(s)[0].days).toBeLessThan(before);
});
it('Die eigene Flotte birgt ihn und bekommt die Wahl', () => {
  const { s, p, k, r } = start(); r().teams = []; const f = meteorFleet(s)!; expect(applyCommand(s, p, { t: 'meteor', act: 'fleet' })).toBe(true); expect(applyCommand(s, p, { t: 'meteor', act: 'fleet' })).toBe(false); expect(meteorRace(s)[0].c).toBe(p);
  f.a.cell = r().cell!; f.a.next = -1; for (let i = 0; i < 60 && meteorOn(s); i++) day(s); expect(meteorWon(s)).toBe(true); expect(applyCommand(s, p, { t: 'meteor', act: 'lab' })).toBe(true); expect(meteorFx(s)).toEqual([[p, METEOR_FX.lab]]); expect(meteorWon(s)).toBe(false);
  s.meteor!.card = 'won'; const gold = k.treasury; expect(applyCommand(s, p, { t: 'meteor', act: 'sell' })).toBe(true); expect(k.treasury).toBeCloseTo(gold + meteorGold(s));
  s.meteor!.card = 'won'; k.stab = 50; const n = s.stats[p].neighbors.find((c) => s.countries[c].alive)!, rel = relation(s, p, n); expect(applyCommand(s, p, { t: 'meteor', act: 'back' })).toBe(true); expect(k.stab).toBe(50 + METEOR_BACK_STAB); expect(relation(s, p, n)).toBeGreaterThan(rel);
});
it('Teilen geht nur, solange die anderen nicht weit vorn liegen', () => {
  const { s, p, k, r } = start(), c = rival(s); k.treasury = 0; expect(applyCommand(s, p, { t: 'meteor', act: 'boat' })).toBe(false); k.treasury = 1000; const v = meteorBoatCost(s); expect(applyCommand(s, p, { t: 'meteor', act: 'boat' })).toBe(true); expect(k.treasury).toBeCloseTo(1000 - v);
  r().boat = s.day; day(s); expect(meteorMeet(s)).toBe(true); expect(r().foe).toBe(c); r().work = [[c, 9], [p, 1]]; expect(meteorShare(s)).toBe(false); expect(meteorAct(s, 'share')).toBe(false);
  r().work = [[c, 4], [p, 2]]; expect(meteorShare(s)).toBe(true); const rel = relation(s, p, c); expect(meteorAct(s, 'share')).toBe(true); expect(relation(s, p, c)).toBeGreaterThan(rel); expect(meteorDone(s, p)).toBe(6); expect(meteorDone(s, c)).toBe(0);
  for (let i = 0; i < 40 && meteorOn(s); i++) day(s); expect(meteorWon(s)).toBe(true); meteorAct(s, 'lamp'); expect(meteorFx(s).find((x) => x[0] === p)![1].stab).toBe(METEOR_FX.lamp.stab! / 2);
});
it('Drängeln hält die anderen auf, und wer nur zuschaut, verliert ihn', () => {
  const x = start(), c = rival(x.s); x.r().boat = x.s.day; day(x.s); expect(meteorAct(x.s, 'push')).toBe(true); const was = meteorDone(x.s, c); day(x.s); expect(meteorDone(x.s, c)).toBe(was); expect(meteorDone(x.s, x.p)).toBeGreaterThan(0.5);
  const y = start(), d = rival(y.s); meteorAct(y.s, 'skip'); expect(meteorFell(y.s)).toBe(false); for (let i = 0; i < 4 * METEOR_WORK && meteorOn(y.s); i++) day(y.s); expect(y.s.events.some((e) => e.type === 'meteor' && e.how === 'lost' && e.c === d)).toBe(true); expect(meteorFx(y.s).some((e) => e[0] === d)).toBe(true);
});
