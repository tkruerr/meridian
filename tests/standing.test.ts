// Armeen ohne Befehl: verteidigen, angreifen oder stehen bleiben; Befehle des Spielers gehen vor.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, goAhead, standingOf, loadGame, saveGame, tick, type StandingId } from '../src/sim';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const war = (mode: StandingId, seed = 2) => {
  const s = createGame(scn, seed), id = (t: string) => s.countries.findIndex((c) => c.tag === t);
  s.player = id('POL');
  for (let d = 0; d < 10; d++) tick(s);
  applyCommand(s, id('SVK'), { t: 'declareWar', target: s.player });
  applyCommand(s, s.player, { t: 'standing', mode });
  return s;
};
const after = (mode: StandingId, days: number, seed = 2) => { const s = war(mode, seed); for (let d = 0; d < days; d++) tick(s); return s; };

it('verteidigen hält das Land, stehen bleiben nicht', () => {
  // Eine einzelne Welt schwankt stark (0,67 bis 1,05 des Landes), darum der Schnitt aus acht
  const land = (mode: StandingId) => [1, 2, 3, 4, 5, 6, 7, 8].reduce((n, seed) => { const s = after(mode, 150, seed); return n + s.stats[s.player].cells; }, 0);
  expect(land('guard')).toBeGreaterThan(land('near') * 1.15); // zwölf Welten: 2570 gegen 1826 Felder
}, 120000);
it('verteidigende Armeen gehen nicht ohne Befehl ins Feindesland', () => {
  const s = war('guard'), svk = s.countries.findIndex((c) => c.tag === 'SVK');
  for (let d = 0; d < 60; d++) { tick(s); for (const a of s.armies) if (a.owner === s.player && a.led && a.path.length) expect(s.core[a.path[a.path.length - 1]]).not.toBe(svk); }
});
it('ein eigener Marschbefehl, „Halten“ und das Kriegsende beenden das Handeln von selbst', () => {
  const s = war('guard');
  for (let d = 0; d < 60 && !s.armies.some((a) => a.led); d++) tick(s);
  const a = s.armies.find((x) => x.led)!;
  expect(a).toBeDefined();
  applyCommand(s, s.player, { t: 'move', ids: [a.id], cell: s.countries[s.player].capital });
  expect(a.led).toBeUndefined();
  applyCommand(s, s.player, { t: 'stance', ids: s.armies.filter((x) => x.owner === s.player).map((x) => x.id), stance: 'hold' });
  for (const x of s.armies) if (x.owner === s.player) { x.path = []; x.next = -1; delete x.led; }
  for (let d = 0; d < 8; d++) tick(s);
  expect(s.armies.some((x) => x.led)).toBe(false);
});
it('wer von selbst handelt, wählt seine Haltung, und eine Vorgabe des Spielers bleibt', () => {
  const s = war('attack'), mine = () => s.armies.filter((x) => x.owner === s.player), fix = mine()[0].id;
  applyCommand(s, s.player, { t: 'stance', ids: [fix], stance: 'assault' });
  let own = 0;
  for (let d = 0; d < 30; d++) { tick(s); own += mine().filter((x) => x.ownStance && x.stance).length; }
  expect(own).toBeGreaterThan(0);
  const f = mine().find((x) => x.id === fix);
  if (f) { expect(f.stance).toBe('assault'); expect(f.ownStance).toBeUndefined(); }
  applyCommand(s, s.player, { t: 'standing', mode: 'near' });
  for (const x of mine()) { x.path = [s.countries[s.player].capital]; x.next = -1; }
  tick(s);
  expect(mine().some((x) => x.ownStance && x.path.length > 0)).toBe(false);
});
it('der Auftrag gilt nur für gültige Werte und übersteht das Speichern', () => {
  const s = war('attack');
  expect(loadGame(saveGame(s)).standing).toBe('attack');
  expect(applyCommand(s, s.player, { t: 'standing', mode: 'attack' })).toBe(false);
  expect(applyCommand(s, s.player, { t: 'standing', mode: 'x' as StandingId })).toBe(false);
  expect(applyCommand(s, s.player, { t: 'standing', mode: 'guard' })).toBe(true);
  expect(s.standing).toBe('guard'); // die eigene Wahl bleibt, auch wenn er später selbst angreift
});
it('ein überlegenes Heer, das nur verteidigt, bekommt den Angriff vorgeschlagen', () => {
  const s = createGame(scn, 2), id = (t: string) => s.countries.findIndex((c) => c.tag === t);
  s.player = id('TUR');
  for (let d = 0; d < 10; d++) tick(s);
  expect(goAhead(s)).toBeNull(); // Frieden
  s.standing = 'guard';
  applyCommand(s, id('LBN'), { t: 'declareWar', target: s.player });
  s.stats[id('LBN')].armyStrength = s.stats[s.player].armyStrength / 2;
  expect(goAhead(s)).toMatchObject({ c: id('LBN') });
  s.standing = 'near'; expect(goAhead(s)).toBeNull(); // führt von Hand
  s.standing = 'guard'; s.stats[id('LBN')].armyStrength = s.stats[s.player].armyStrength;
  expect(goAhead(s)).toBeNull(); // zu knapp
});
it('Ohne eigene Wahl greifen sie an, und die eigene Wahl geht vor', () => {
  const s = war('guard'); expect(standingOf(s)).toBe('guard');
  delete s.standing; expect(standingOf(s)).toBe('attack'); expect(goAhead(s)).toBeNull();
  expect(applyCommand(s, s.player, { t: 'standing', mode: 'guard' })).toBe(true); expect(standingOf(loadGame(saveGame(s)))).toBe('guard');
});
it('Flotten ohne Befehl blockieren im Krieg feindliche Häfen, sonst bleiben sie liegen', () => {
  const run = (mode: StandingId, fight = true, hold = false) => {
    const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('GB1')), foe = id('ISL');
    for (let d = 0; d < 10; d++) tick(s);
    applyCommand(s, p, { t: 'standing', mode });
    const own = s.armies.filter((a) => a.owner === p && a.kind === 'fleet'), at = own.map((a) => a.cell);
    if (hold) for (const a of own) a.stance = 'hold';
    if (fight) expect(applyCommand(s, p, { t: 'declareWar', target: foe })).toBe(true);
    let shut = 0;
    for (let d = 0; d < 80; d++) { tick(s); shut = Math.max(shut, s.countries[foe].blockade ?? 0); }
    return { shut, stay: own.length > 0 && own.every((a, i) => a.cell === at[i]) };
  };
  expect(run('attack').shut).toBeGreaterThan(0);
  for (const x of [run('guard'), run('near'), run('attack', false), run('attack', true, true)]) expect(x).toEqual({ shut: 0, stay: true });
}, 60000);
