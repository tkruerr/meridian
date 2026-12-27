// Wirbelstürme: Vorhersage, Sandsäcke, Windräder, langsame Heere und Hilfe danach.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, inStorm, loadGame, relation, saveGame, STORM_AID_REL, STORM_SPEED, stormAdvice, stormAhead, stormCell, stormCost, stormHelp, stormOn, stormSpeed, stormStep, stormWarn, stormWind, tick } from '../src/sim';
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
type S = ReturnType<typeof createGame>;
const day = (s: S) => { s.day++; stormStep(s); };
/** Bis zur ersten Warnung vorspulen, ohne dass sonst etwas passiert */
function start(tag = 'BRA') { const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === tag)); tick(s); for (const c of s.countries) c.treasury = 1000; for (let i = 0; i < 1500 && !stormWarn(s); i++) { s.events = []; day(s); if (s.storm?.need) delete s.storm.need; } for (const c of s.countries) c.treasury = 1000; delete s.storm!.veer; s.events = []; return { s, p, k: s.countries[p] }; }
const over = (s: S) => { for (let i = 0; i < 80 && stormOn(s); i++) day(s); };
const how = (s: S) => s.events.flatMap((e) => (e.type === 'storm' ? [e.how] : []));

it('Quaki warnt rechtzeitig, und der Sturm trifft die vorhergesagte Stadt', () => {
  const { s, k } = start(); expect(stormWarn(s)).toBe(true); expect(loadGame(saveGame(s)).storm).toEqual(s.storm);
  const [a] = stormAhead(s), gold = k.treasury; expect(a.days).toBeGreaterThanOrEqual(8); expect(stormAdvice(s)).toBe('bags');
  for (let i = 0; i < a.days; i++) day(s); const e = s.events.find((x) => x.type === 'storm'); expect(e).toMatchObject({ how: 'hit', city: a.city }); expect(k.treasury).toBeLessThan(gold); expect(stormWarn(s)).toBe(false); expect(applyCommand(s, s.player, { t: 'storm', act: 'bags' })).toBe(false);
});
it('Sandsäcke retten alles, Windräder bringen Gold', () => {
  const x = start(), v = stormCost(x.s, 'bags'); x.k.treasury = 0; expect(applyCommand(x.s, x.p, { t: 'storm', act: 'bags' })).toBe(false); x.k.treasury = 1000; expect(applyCommand(x.s, x.p + 1, { t: 'storm', act: 'bags' })).toBe(false); expect(applyCommand(x.s, x.p, { t: 'storm', act: 'bags' })).toBe(true); expect(stormWarn(x.s)).toBe(false); over(x.s); expect(how(x.s)).toContain('bags'); expect(x.k.treasury).toBeCloseTo(1000 - v);
  const y = start(), w = stormWind(y.s), z = stormCost(y.s, 'mills'); expect(applyCommand(y.s, y.p, { t: 'storm', act: 'mills' })).toBe(true); expect(y.k.treasury).toBeCloseTo(1000 - z); for (let i = 0; i < 60 && !how(y.s).length; i++) day(y.s); expect(how(y.s)).toEqual(['mills']); expect(y.k.treasury).toBeLessThan(1000 - z + w); expect(y.k.treasury).toBeGreaterThan(1000 - z);
});
it('Im Sturm kommt jedes Heer nur langsam voran, draußen nicht', () => {
  const { s } = start(), a = s.armies[0]; a.cell = stormCell(s); expect(inStorm(s, a.cell)).toBe(true); expect(stormSpeed(s, a)).toBe(STORM_SPEED); a.cell = (a.cell + 100) % (s.W * s.H); expect(stormSpeed(s, a)).toBe(1); const n = a.strength; a.cell = stormCell(s); const b = stormCell(s); expect(s.terrain[b]).toBe(0); day(s); expect(a.strength).toBeLessThan(n);
});
it('Wer danach hilft, gewinnt einen Freund, und wer wartet, verpasst es', () => {
  const { s, p, k } = start(), c = s.countries.findIndex((x) => x.tag === 'FR1'), need = () => { s.storm = { n: 5, next: s.day + 200, need: { c, cities: 3, until: s.day + 3, name: 1 } }; };
  need(); expect(stormHelp(s)).toBe(true); expect(applyCommand(s, p, { t: 'storm', act: 'bags' })).toBe(false); const v = stormCost(s, 'aid'), rel = relation(s, p, c); expect(applyCommand(s, p, { t: 'storm', act: 'aid' })).toBe(true); expect(k.treasury).toBeCloseTo(1000 - v); expect(relation(s, p, c)).toBe(Math.min(100, rel + STORM_AID_REL)); expect(stormHelp(s)).toBe(false);
  need(); for (let i = 0; i < 4; i++) day(s); expect(stormHelp(s)).toBe(false);
});
