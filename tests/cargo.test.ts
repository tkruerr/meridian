// Frachtflug: jede Beladung mit zwei Tauschen lösbar, Wertung, nur im Krieg, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, CARGO_BEST, CARGO_DAYS, CARGO_FIRST, CARGO_MORE, CARGO_ROUNDS, CARGO_STAB, cargoBest, cargoLoad, cargoStep, cargoSwap, cargoTilt, createGame, loadGame, openCargo, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), foe = s.countries.findIndex((c) => c.tag === 'POL'), k = s.countries[p], go = (a: number, b?: number) => applyCommand(s, p, { t: 'cargo', a, b });
it('Jede Beladung ist schief und mit genau zwei Tauschen lösbar', () => {
  const all = new Set<string>(); for (let seed = 0; seed < 300; seed++) for (let i = 0; i < CARGO_ROUNDS; i++) { const l = cargoLoad(seed, i); all.add(l.join()); expect(l).toHaveLength(i ? 6 : 4); expect(new Set(l).size).toBe(l.length); expect(cargoTilt(l)).not.toBe(0); expect(cargoBest(l)).toBe(CARGO_BEST); } expect(all.size).toBeGreaterThan(400); for (const l of [[9, 8, 1, 2, 3, 4], [3, 6, 1, 2]]) expect(cargoBest(l)).toBe(CARGO_BEST);
});
it('Wenige Tausche bringen mehr, am Ende hilft der Ladetrupp', () => {
  const solve = () => { const x = s.cargo!, r = x.round; while (s.cargo === x && x.round === r) { const l = x.l, b = cargoBest(l); let ok = false; for (let i = 0; i < l.length && !ok; i++) for (let j = i + 1; j < l.length && !ok; j++) if (cargoBest(cargoSwap(l, i, j)) < b) ok = go(i, j); expect(ok).toBe(true); } };
  const waste = (n: number) => { const l = s.cargo!.l; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (cargoTilt(cargoSwap(l, i, j))) { for (let q = 0; q < n; q++) go(i, j); return; } };
  for (const [more, n] of [[0, 3], [2, 2], [6, 1]]) { k.stab = 50; openCargo(s, foe, 11); expect(loadGame(saveGame(s)).cargo).toEqual(s.cargo); expect(go(0, 0)).toBe(false); expect(go(0, 4)).toBe(false); expect(go(0)).toBe(false); waste(more); solve(); solve(); expect(s.cargo).toBeUndefined(); expect(k.stab).toBe(50 + CARGO_STAB[n]); expect(s.events.at(-1)).toMatchObject({ type: 'cargo', how: 'done', n }); }
  k.stab = 50; openCargo(s, foe, 11); waste(CARGO_BEST * CARGO_ROUNDS + CARGO_MORE); expect(s.cargo).toBeUndefined(); expect(k.stab).toBe(50 + CARGO_STAB[0]); openCargo(s, foe, 4); go(-1); expect(s.cargo).toBeUndefined();
});
it('Kommt nur im Krieg und geht nach der Frist', () => {
  s.day = Math.ceil(CARGO_FIRST / 5) * 5 + 2; delete s.cargoNext; const clear = () => { delete s.asked; delete s.adventure; delete s.tales; }; clear(); cargoStep(s); expect(s.cargo).toBeUndefined();
  s.day -= 45; declareWar(s, p, foe); s.day += 45; clear(); cargoStep(s); expect(s.cargo?.foe).toBe(foe); s.day += CARGO_DAYS + 1; cargoStep(s); expect(s.cargo).toBeUndefined();
});
