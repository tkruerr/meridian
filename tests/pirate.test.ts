// Käpt’n Karamell: Rätsel, Fallen, Kaperbrief, Jagd mit der Flotte und die Truhe.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, endPirate, loadGame, mods, PIRATE_BACK_REL, PIRATE_PAL, PIRATE_REST, PIRATE_TRAP, pirateAdvice, pirateFleets, pirateGuess, pirateHireCost, pirateMarks, pirateMeans, pirateOpen, piratePal, pirateStep, pirateTrapCost, pirateWon, portOwner, relation, saveGame, tick } from '../src/sim';
import { refreshMods } from '../src/sim/mods';
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
function start(tag = 'ESP') { const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === tag)); tick(s); for (const c of s.countries) c.treasury = 1000; pirateStep(s); s.day = s.pirate!.next; delete s.asked; s.events = []; pirateStep(s); return { s, p, k: s.countries[p], r: () => s.pirate! }; }
const day = (s: ReturnType<typeof start>['s']) => { s.day++; pirateStep(s); };
/** Bis zum nächsten Hafen weiterspielen */
const land = (s: ReturnType<typeof start>['s']) => { const n = s.pirate!.seen!.length; for (let i = 0; i < 300 && s.pirate?.seen?.length === n; i++) day(s); };

it('Wer das Rätsel löst, stellt die Falle in den richtigen Hafen, und zwei davon reichen', () => {
  const { s, p, k, r } = start(); expect(pirateOpen(s)).toBe(true); expect(r().opts).toHaveLength(3); expect(r().opts).toContain(r().to); expect(loadGame(saveGame(s)).pirate).toEqual(r());
  for (let i = 0; i < 2; i++) { expect(r().hint).toBeDefined(); expect(pirateMeans(s, r().hint!, r().opts!)).toBe(r().to); expect(pirateAdvice(s)).toBe(r().to); const gold = k.treasury, v = pirateTrapCost(s); expect(applyCommand(s, p, { t: 'pirate', act: 'trap', to: r().to! })).toBe(true); expect(k.treasury).toBeCloseTo(gold - v); expect(pirateGuess(s)).toBe(false); land(s); if (!i) expect(r().hull).toBe(100 - PIRATE_TRAP); }
  expect(pirateWon(s)).toBe(true); const loot = r().loot!, gold = k.treasury; expect(applyCommand(s, p, { t: 'pirate', act: 'keep' })).toBe(true); expect(k.treasury).toBeCloseTo(gold + loot); expect(s.pirate!.cell).toBeUndefined();
});
it('Die falsche Falle fängt nichts, und nach dem Ablegen ist es zu spät', () => {
  const { s, p, r } = start(), wrong = r().opts!.find((o) => o !== r().to)!, o = portOwner(s, r().to!), gold = s.countries[o].treasury; s.countries[p].treasury = 1000; expect(applyCommand(s, p, { t: 'pirate', act: 'trap', to: 0 })).toBe(false); expect(applyCommand(s, p, { t: 'pirate', act: 'trap', to: wrong })).toBe(true);
  land(s); expect(s.events.some((e) => e.type === 'pirate' && e.how === 'miss')).toBe(true); expect(s.countries[o].treasury).toBeLessThan(gold); expect(r().hits!.some((h) => h[0] === o && h[1] > 0)).toBe(true);
  for (let i = 0; i <= PIRATE_REST; i++) day(s); expect(r().sail).toBe(true); expect(applyCommand(s, p, { t: 'pirate', act: 'trap', to: r().to! })).toBe(false);
});
it('Mit Kaperbrief fährt sie zum vereinbarten Land und teilt die Beute', () => {
  const { s, p, k, r } = start(), c = pirateMarks(s)[0], v = pirateHireCost(s); expect(c).not.toBe(p); k.treasury = 0; expect(applyCommand(s, p, { t: 'pirate', act: 'hire', to: c })).toBe(false); expect(r().hire).toBeUndefined(); k.treasury = 1000; expect(applyCommand(s, p, { t: 'pirate', act: 'hire', to: c })).toBe(true); expect(k.treasury).toBeCloseTo(1000 - v); expect(portOwner(s, r().to!)).toBe(c);
  s.armies = s.armies.filter((a) => a.owner !== c); land(s); const e = s.events.find((x) => x.type === 'pirate' && x.how === 'share'); expect(e).toMatchObject({ c }); expect(k.treasury).toBeGreaterThan(1000 - v);
});
it('Die Flotte holt sie ein, ohne Flotte geht es nicht', () => {
  const { s, p, r } = start(), all = s.armies; s.armies = all.filter((a) => a.owner !== p); expect(applyCommand(s, p, { t: 'pirate', act: 'hunt' })).toBe(false); s.armies = all; const f = pirateFleets(s)[0]; expect(f).toBeDefined(); f.strength = 10000; expect(applyCommand(s, p, { t: 'pirate', act: 'hunt' })).toBe(true); expect(r().hunt).toContain(f.id);
  f.cell = r().cell!; const hull = r().hull!; day(s); expect(r().hull).toBeLessThan(hull); expect(applyCommand(s, p, { t: 'pirate', act: 'halt' })).toBe(true); expect(r().hunt).toBeUndefined();
});
it('Zurückgeben macht Freunde, Anheuern bringt eine Admiralin', () => {
  const { s, p } = start(), c = pirateMarks(s)[0]; s.pirate!.card = 'won'; s.pirate!.loot = 40; s.pirate!.hits = [[c, 30]]; const was = relation(s, p, c), copy = loadGame(saveGame(s)); expect(endPirate(s, 'back')).toBe(true); expect(relation(s, p, c)).toBeCloseTo(Math.min(100, was + PIRATE_BACK_REL)); expect(s.countries[c].treasury).toBeCloseTo(1030);
  refreshMods(copy); const trade = mods(copy, p).trade; expect(endPirate(copy, 'join')).toBe(true); expect(copy.countries[p].treasury).toBeCloseTo(1020); expect(piratePal(copy)).toBe(true); refreshMods(copy); expect(mods(copy, p).trade).toBeCloseTo(trade + PIRATE_PAL.trade!);
});
