// Weltmaschine: Reihenfolge, Wirkung für alle, Umstimmen, Kriegsverbot und Rat der Minister.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, canDeclareWar, createGame, GEAR_ASK, GEAR_BRIBE, GEAR_DAYS, GEAR_FX, GEAR_GAP, GEAR_IDS, GEAR_PICKS, GEAR_TOP, GEAR_WARN, gearAdvice, gearNow, gearRank, gearsOpen, gearsStep, leverCost, loadGame, mods, saveGame, tick, type GearId } from '../src/sim';
import { MOD_KEYS, refreshMods } from '../src/sim/mods';
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
function start(tag = 'POL') { const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === tag)); tick(s); return { s, p, k: s.countries[p] }; }
/** Bis zur nächsten Frage springen, ohne die Welt zu rechnen */
const ask = (s: ReturnType<typeof start>['s']) => { gearsStep(s); s.day = s.gears!.next; delete s.asked; s.events = []; gearsStep(s); };
const rule = (s: ReturnType<typeof start>['s'], id: GearId) => { s.gears = { n: 1, next: 9999, cur: { id, by: s.player, from: s.day, until: s.day + GEAR_DAYS } }; refreshMods(s); };

it('Erst zieht der Spieler, dann eine Großmacht; die Regel beginnt nach der Vorwarnzeit und endet von selbst', () => {
  const { s, p } = start(); ask(s);
  const a = s.gears!.ask!; expect([a.by, a.ids.length, new Set(a.ids).size]).toEqual([p, GEAR_PICKS, GEAR_PICKS]); expect(s.events).toContainEqual({ type: 'gears', how: 'ask', c: p }); expect(loadGame(saveGame(s)).gears).toEqual(s.gears);
  expect(applyCommand(s, p, { t: 'gears', id: GEAR_IDS.find((x) => !a.ids.includes(x))! })).toBe(false); expect(applyCommand(s, p, { t: 'gears', id: a.ids[1] })).toBe(true); expect(gearsOpen(s)).toBe(false);
  expect(gearNow(s)).toBeNull(); s.day += GEAR_WARN; gearsStep(s); expect(gearNow(s)).toBe(a.ids[1]); expect(s.events).toContainEqual({ type: 'gears', how: 'on', id: a.ids[1], c: p });
  s.day += GEAR_DAYS; gearsStep(s); expect(gearNow(s)).toBeNull(); expect(s.gears!.next).toBe(s.day + GEAR_GAP);
  ask(s); expect(s.gears!.ask!.by).not.toBe(p); expect(s.gears!.ask!.ids).not.toContain(a.ids[1]); expect(gearRank(s, s.gears!.ask!.by)).toBeLessThan(9);
});
it('Einer Großmacht kann man den Hebel abkaufen, sonst fällt nach Ablauf ihrer', () => {
  const { s, p, k } = start(); s.gears = { n: 1, next: 500 }; ask(s); const a = s.gears!.ask!, v = leverCost(s), other = s.countries[a.by]; expect(v).toBeGreaterThanOrEqual(Math.floor(s.stats[p].income * GEAR_BRIBE));
  const twin = { ...s, day: s.day + GEAR_ASK, gears: structuredClone(s.gears!), events: [] }; gearsStep(twin); expect(twin.gears.cur).toMatchObject({ id: a.ids[0], by: a.by });
  k.treasury = v - 1; expect(applyCommand(s, p, { t: 'gears', id: a.ids[1] })).toBe(false); k.treasury = v + 1; const was = other.treasury; expect(applyCommand(s, p, { t: 'gears', id: a.ids[1] })).toBe(true); expect([k.treasury, other.treasury - was]).toEqual([1, v]); expect(s.gears!.cur!.by).toBe(p);
});
it('Jede Regel wirkt auf alle Länder, der Zwergenaufstand nicht auf die Reichsten', () => {
  const { s } = start(); refreshMods(s); const base = s.countries.map((c) => ({ ...mods(s, c.id) }));
  for (const id of GEAR_IDS) { rule(s, id); const { all, few } = GEAR_FX[id]; for (const c of s.countries.filter((x) => x.alive)) { const fx = few && gearRank(s, c.id) <= GEAR_TOP ? few : all; for (const q of MOD_KEYS) expect(mods(s, c.id)[q] - base[c.id][q]).toBeCloseTo(fx[q] ?? 0); } }
});
it('Beim großen Gähnen erklärt niemand einen Krieg', () => {
  const { s, p } = start(), foe = s.countries.findIndex((c) => c.tag === 'CZE'); s.alliances = []; s.leagues = []; s.truces = []; expect(canDeclareWar(s, p, foe)).toBe(true); rule(s, 'dove'); expect(canDeclareWar(s, p, foe)).toBe(false); expect(applyCommand(s, p, { t: 'declareWar', target: foe })).toBe(false);
  s.day += GEAR_DAYS; expect(canDeclareWar(s, p, foe)).toBe(true);
});
it('Der Außenminister zieht den Hebel, der passt', () => {
  const { s, p } = start('EST'); ask(s); s.gears!.ask!.ids = ['wind', 'gold', 'small']; expect(gearAdvice(s)).toBe('small'); s.gears!.ask!.by = p + 1; expect(gearAdvice(s)).toBe('wind');
});
it('Wer beim Umlegen zu den Großen zählt, bleibt es bis zum Ende, auch in alten Spielständen', () => {
  const { s } = start(), few = GEAR_FX.small.few!; rule(s, 'small'); gearsStep(s); const top = s.gears!.cur!.top!; expect(top).toHaveLength(GEAR_TOP);
  const last = top.at(-1)!, big = top[0]; s.stats[last].income = 0; s.stats[big].income = 0; refreshMods(s);
  for (const c of [last, big]) { s.countries[c].course = undefined; expect(s.gears!.cur!.top).toContain(c); }
  const back = loadGame(saveGame(s)); expect(back.gears!.cur!.top).toEqual(top); expect(mods(back, last).income).toBeCloseTo(mods(s, last).income); expect(few.income).toBeLessThan(0);
});
