// Putsch: Murrt das Militär lange, kommt eine Warnung; wer genug Treue gewinnt, ist sicher, sonst entscheidet eine Nacht.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, COUP_DAYS, COUP_NIGHT_DAYS, coupAsk, coupBlock, coupChance, coupDeal, coupGuard, coupNight, createGame, JUNTA_FX, loadGame, saveGame, type GameState } from '../src/sim';
import { coupStep, COUP_FROM, COUP_GRUDGE, COUP_JUNTA } from '../src/sim/coup';
import { mods, refreshMods } from '../src/sim/mods';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const run = (s: GameState, days: number) => { for (let i = 0; i < days; i++) { s.day++; s.events = []; coupStep(s); } };
const toNight = (s: GameState) => { for (let i = 0; i < COUP_DAYS + 2 && !coupNight(s); i++) run(s, 1); };
function game(army = 35) {
  const s = createGame(scn, 5), p = (s.player = s.countries.findIndex((c) => c.tag === 'BRA')), go = (act: string) => applyCommand(s, p, { t: 'coup', act: act as 'pay' });
  s.day = COUP_FROM; s.countries[p].treasury = 9999; s.factions = { mood: { army, trade: 50, people: 60, science: 50 }, next: 99999 };
  return { s, p, go };
}
it('Nur ein lange unzufriedenes Militär plant etwas', () => {
  const happy = game(60); run(happy.s, 400); expect(happy.s.coup).toBeUndefined();
  const { s } = game(); run(s, COUP_GRUDGE - 20); expect(s.coup).toBeUndefined();
  run(s, 30); expect(coupAsk(s)).toBe(true);
});
it('Genug Treue beendet die Gefahr; jede Maßnahme geht nur einmal', () => {
  const { s, p, go } = game(); run(s, COUP_GRUDGE + 10);
  expect(go('radio')).toBe(false);
  expect(go('pay')).toBe(true); expect(coupBlock(s, 'pay')).toBe('done'); expect(go('pay')).toBe(false);
  const m = s.armies.find((a) => a.owner === p)!.morale;
  expect(go('shuffle')).toBe(true); expect(s.armies.find((a) => a.owner === p)!.morale).toBeLessThan(m);
  expect(s.coup).toBeDefined();
  expect(go('medal')).toBe(true); if (s.coup) go('watch');
  expect(s.coup).toBeUndefined(); expect(s.coupNext).toBeGreaterThan(s.day + 1000);
  run(s, 500); expect(s.coup).toBeUndefined();
});
it('In der Nacht zählt, wer bei der Hauptstadt steht; ein Handel klappt immer', () => {
  const { s, p, go } = game(); run(s, COUP_GRUDGE + 10); go('watch'); toNight(s);
  expect(coupNight(s)).toBe(true); expect(go('pay')).toBe(false);
  const again = loadGame(saveGame(s)); expect(coupNight(again)).toBe(true);
  for (const a of s.armies) if (a.owner === p) a.cell = s.countries[p].capital;
  const near = coupChance(s, 'guard'); expect(coupGuard(s)).toBe(1);
  for (const a of s.armies) if (a.owner === p) a.cell = 0;
  expect(coupChance(s, 'guard')).toBeLessThan(near - 0.2);
  const gold = coupDeal(again); const had = again.countries[p].treasury;
  expect(applyCommand(again, p, { t: 'coup', act: 'deal' })).toBe(true); expect(again.countries[p].treasury).toBeCloseTo(had - gold); expect(again.coup).toBeUndefined(); expect(again.junta).toBeUndefined();
});
it('Wer verliert, teilt ein Jahr lang die Macht mit einem Militärrat', () => {
  const { s, p } = game(); run(s, COUP_GRUDGE + 10); toNight(s);
  let t = loadGame(saveGame(s)), lost = false;
  for (let i = 0; i < 80 && !lost; i++) { t = loadGame(saveGame(s)); t.day += i; t.coup!.until += i; t.factions!.mood.people = 5; applyCommand(t, p, { t: 'coup', act: 'radio' }); lost = t.junta !== undefined; }
  expect(lost).toBe(true);
  refreshMods(t); const during = mods(t, p).income; run(t, COUP_JUNTA + 1); refreshMods(t);
  expect(t.junta).toBeUndefined(); expect(mods(t, p).income - during).toBeCloseTo(-JUNTA_FX.income!);
});
it('Schweigt der Spieler in der Nacht, kämpfen seine Truppen für ihn', () => {
  const { s } = game(); run(s, COUP_GRUDGE + 10); toNight(s); run(s, COUP_NIGHT_DAYS + 2);
  expect(s.coup).toBeUndefined();
});

it('Ist die Nacht vorbei, während ihre Szene noch läuft, stürzt die Anzeige der Aussichten nicht ab', () => {
  const s = createGame(scn, 3); s.player = 0; delete s.coup;
  for (const how of ['radio', 'guard', 'deal'] as const) expect(coupChance(s, how)).toBe(0);
  expect(coupDeal(s)).toBeGreaterThanOrEqual(0);
});
