// „Ein Stück Heimat fehlt“: Nach einer Niederlage kann man schwören, wieder aufbauen oder einen Schlussstrich ziehen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, noteDefeat, REGAIN_WON_STAB, regainHave, regainOpen, regainVow, relation, ripeCost, ripeLand, ripeOpen, saveGame, tick, type GameState } from '../src/sim';
import { setAftermath } from '../src/sim/aftermath';
import { counter } from '../src/sim/counters';
import { mods } from '../src/sim/mods';
import { canDeclareWar, declareWar } from '../src/sim/actions';
import { atWar, updateStats } from '../src/sim/state';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
/** Polen verliert ein Stück Heimat an Tschechien und hat gerade Frieden. */
function beaten(n = 20) {
  const s = createGame(scn, 5), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('POL')), foe = id('CZE');
  s.settings.aiSkill = 0;
  for (let i = 0; i < 5; i++) tick(s);
  const cells = [...s.landCells].filter((i) => s.owner[i] === p && s.core[i] === p && i !== s.countries[p].capital).slice(0, n);
  for (const i of cells) s.owner[i] = foe;
  s.warVersion++; updateStats(s);
  return { s, p, foe, cells };
}
function ask(s: GameState): void { for (let i = 0; i < 80 && !regainOpen(s); i++) { delete s.asked; delete s.bigAsk; tick(s); } }
it('Nach einer Niederlage mit Landverlust fragt Otto einige Wochen später', () => {
  const { s, p, foe } = beaten();
  s.aftermath = { foe, day: s.day - 1, days: 60, size: s.stats[p].cells + 20, cells: -20, won: 0, lost: 4, mine: 9, theirs: 1, aims: 0 };
  expect(setAftermath(s, 'none')).toBe(true);
  expect(regainOpen(s)).toBe(false);
  ask(s); expect(regainOpen(s)).toBe(true);
  const t = loadGame(saveGame(s)); expect(regainOpen(t)).toBe(true);
});
it('Der Schwur: mehr Rekruten, und wer das Land zurückholt, wird gefeiert', () => {
  const { s, p, foe, cells } = beaten(); noteDefeat(s, foe); ask(s);
  const regen = mods(s, p).regen;
  expect(applyCommand(s, p, { t: 'regain', act: 'vow' })).toBe(true);
  expect(regainVow(s)).toBe(true); expect(mods(s, p).regen).toBeGreaterThan(regen);
  expect(regainHave(s)).toEqual({ have: 0, goal: 10 });
  for (const i of cells) s.owner[i] = p;
  updateStats(s); const before = s.countries[p].stab ?? 60; let won = false;
  for (let i = 0; i < 4 && !won; i++) { tick(s); won = s.events.some((e) => e.type === 'regain' && e.how === 'won'); }
  expect(won).toBe(true); expect(s.regain).toBeUndefined(); expect(counter(s, 'regained')).toBe(1);
  expect(s.countries[p].stab!).toBeGreaterThan(Math.min(before + REGAIN_WON_STAB, 100) - 4);
});
it('Verstreicht die Frist, ist das Land enttäuscht', () => {
  const { s, p, foe } = beaten(); noteDefeat(s, foe); ask(s); applyCommand(s, p, { t: 'regain', act: 'vow' });
  s.regain!.until = s.day; let how = '';
  for (let i = 0; i < 4 && !how; i++) { tick(s); how = s.events.find((e) => e.type === 'regain')?.how ?? ''; }
  expect(how).toBe('lost'); expect(s.regain).toBeUndefined();
});
it('Erst Wiederaufbau: mehr Einkommen, ein Jahr später fragt Otto noch einmal, aber nur einmal', () => {
  const { s, p, foe } = beaten(); noteDefeat(s, foe); ask(s);
  const inc = mods(s, p).income;
  expect(applyCommand(s, p, { t: 'regain', act: 'grow' })).toBe(true);
  expect(mods(s, p).income).toBeGreaterThan(inc);
  expect(regainOpen(s)).toBe(false);
  s.regain!.from = s.regain!.grown = s.day; ask(s);
  expect(regainOpen(s)).toBe(true); expect(applyCommand(s, p, { t: 'regain', act: 'grow' })).toBe(false);
});
it('Ein Schlussstrich verbessert die Beziehung', () => {
  const { s, p, foe } = beaten(); noteDefeat(s, foe); ask(s);
  const r = relation(s, p, foe);
  expect(applyCommand(s, p, { t: 'regain', act: 'peace' })).toBe(true);
  expect(relation(s, p, foe)).toBeGreaterThan(r); expect(s.regain).toBeUndefined();
});
it('Ohne verlorenes Land gibt es keine Frage', () => {
  const { s, foe } = beaten(2); noteDefeat(s, foe); expect(s.regain).toBeUndefined();
});
it('Die Gelegenheit: Führt der Sieger anderswo Krieg, kann man zuschlagen oder Land zurückkaufen', () => {
  const { s, p, foe } = beaten(); noteDefeat(s, foe); ask(s); applyCommand(s, p, { t: 'regain', act: 'vow' });
  expect(applyCommand(s, p, { t: 'regain', act: 'buy' })).toBe(false);
  s.regain!.next = s.day; s.countries[p].treasury = 500;
  const other = s.stats[foe].neighbors.find((n) => n !== p && canDeclareWar(s, n, foe))!; declareWar(s, other, foe);
  for (let i = 0; i < 9 && !ripeOpen(s); i++) { delete s.asked; delete s.bigAsk; tick(s); }
  expect(ripeOpen(s)).toBe(true); expect(s.regain!.busy).toBe(true); expect(ripeOpen(loadGame(saveGame(s)))).toBe(true);
  const t = structuredClone(s);
  const land = ripeLand(s), gold = s.countries[p].treasury, cost = ripeCost(s);
  expect(land).toHaveLength(10);
  expect(applyCommand(s, p, { t: 'regain', act: 'buy' })).toBe(true);
  expect(land.every((i) => s.owner[i] === p)).toBe(true); expect(s.countries[p].treasury).toBeCloseTo(gold - cost); expect(ripeOpen(s)).toBe(false);
  expect(applyCommand(t, p, { t: 'regain', act: 'strike' })).toBe(true); expect(atWar(t, p, foe)).toBe(true);
});
it('Mit leerer Kasse und Waffenruhe kommt keine leere Frage', () => {
  const { s, p, foe } = beaten(); noteDefeat(s, foe); ask(s); applyCommand(s, p, { t: 'regain', act: 'vow' });
  s.regain!.next = s.day; s.regain!.until = s.day + 365;
  (s.truces ??= []).push({ a: p, b: foe, until: s.day + 999 });
  for (let i = 0; i < 12; i++) { delete s.asked; delete s.bigAsk; s.countries[p].treasury = 0; tick(s); expect(ripeOpen(s)).toBe(false); }
});
