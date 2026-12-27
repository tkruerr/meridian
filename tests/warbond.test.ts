// Kriegsanleihe: Ist im Krieg die Kasse leer, leiht das Volk Geld und will es im Frieden zurück
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, BOND_LATE, createGame, dryActs, loadGame, saveGame, tick, warbondBlock, warbondGold, warbondOpen, warbondStep, warbondTakeBlock, type GameState, type WarbondAct } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function broke(war = true) {
  const s = createGame(scn, 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('SWE'));
  tick(s);
  if (war) s.wars.push({ a: id('NOR'), b: p, start: s.day } as (typeof s.wars)[number]);
  s.countries[p].treasury = -5; s.dry = s.day + 30; s.events = [];
  return { s, p, k: s.countries[p] };
}
/** Anleihe aufnehmen, Frieden schließen und vorspulen, bis die Leute vor dem Palast stehen. */
function due() {
  const x = broke();
  applyCommand(x.s, x.p, { t: 'dry', act: 'bond' });
  x.s.wars = [];
  wait(x.s);
  return x;
}
function wait(s: GameState) { for (let i = 0; i < 800 && !warbondOpen(s); i++) { s.day++; warbondStep(s); } }
const act = (x: ReturnType<typeof broke>, a: WarbondAct) => applyCommand(x.s, x.p, { t: 'warbond', act: a });
it('Im Krieg steht die Anleihe zur Wahl, im Frieden die Entlassung', () => {
  const w = broke(), f = broke(false);
  expect(dryActs(w.s)).toContain('bond'); expect(dryActs(w.s)).not.toContain('home');
  expect(dryActs(f.s)).not.toContain('bond');
  expect(applyCommand(f.s, f.p, { t: 'dry', act: 'bond' })).toBe(false);
  const v = warbondGold(w.s);
  expect(applyCommand(w.s, w.p, { t: 'dry', act: 'bond' })).toBe(true);
  expect(w.k.treasury).toBeCloseTo(v - 5);
  expect(warbondTakeBlock(w.s)).toBe('owed');
});
it('Solange Krieg ist, fragt niemand nach dem Geld', () => {
  const x = broke();
  applyCommand(x.s, x.p, { t: 'dry', act: 'bond' });
  wait(x.s);
  expect(warbondOpen(x.s)).toBe(false);
});
it('Zurückzahlen, halb zahlen oder nichts zahlen', () => {
  for (const [a, up] of [['full', true], ['half', false], ['none', false]] as const) {
    const x = due(), sum = x.s.warbond!.sum, stab = (x.k.stab = 60);
    expect(warbondOpen(x.s)).toBe(true);
    x.k.treasury = 1000;
    expect(act(x, a)).toBe(true);
    expect(1000 - x.k.treasury).toBeCloseTo(a === 'full' ? sum : a === 'half' ? sum / 2 : 0);
    expect(x.k.stab! > stab).toBe(up);
    expect(x.s.warbond).toBeUndefined();
    x.s.wars.push({ a: 0, b: x.p, start: x.s.day } as (typeof x.s.wars)[number]);
    expect(warbondTakeBlock(x.s)).toBe(a === 'none' ? 'trust' : '');
  }
});
it('Um Geduld bitten geht einmal, dann kommen sie wieder und wollen mehr', () => {
  const x = due(), sum = x.s.warbond!.sum;
  expect(act(x, 'late')).toBe(true);
  wait(x.s);
  expect(x.s.warbond!.sum).toBeCloseTo(sum * BOND_LATE);
  expect(warbondBlock(x.s, 'late')).toBe('once');
  expect(warbondOpen(loadGame(saveGame(x.s)))).toBe(true);
});
it('Ohne Antwort geht es trotzdem weiter', () => {
  const x = due();
  for (let i = 0; i < 1500; i++) { x.s.day++; warbondStep(x.s); }
  expect(x.s.warbond).toBeUndefined();
});
