// Tarnnetze: genau ein Netz passt, die falschen sind sichtbar anders, Wertung, kommt nur im Krieg, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openVeil, saveGame, VEIL_DAYS, VEIL_FIRST, VEIL_LANDS, VEIL_NETS, VEIL_ROUNDS, VEIL_STAB, veilLand, veilNets, veilStep } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], foe = s.countries.findIndex((c) => c.tag === 'POL'), go = (pick: number) => applyCommand(s, p, { t: 'veil', pick });
it('Genau ein Netz passt, und am Ende sind die falschen sehr ähnlich', () => {
  const at = new Set<number>();
  for (let seed = 0; seed < 300; seed++) {
    expect(new Set([0, 1, 2].map((r) => veilLand(seed, r))).size).toBe(3);
    for (let r = 0; r < VEIL_ROUNDS; r++) {
      const { nets, ok } = veilNets(seed, r), land = VEIL_LANDS[veilLand(seed, r)], key = (n: (typeof nets)[number]) => n.shape + ':' + [...n.col].sort().join(); at.add(ok);
      expect(nets).toHaveLength(VEIL_NETS); expect(new Set(nets.map(key)).size).toBe(VEIL_NETS); expect(nets[ok]).toEqual(land); for (const n of nets) expect(new Set(n.col).size).toBe(3);
      const near = nets.filter((n) => key(n) !== key(land) && (n.shape === land.shape ? n.col.filter((c) => land.col.includes(c)).length === 2 : [...n.col].sort().join() === [...land.col].sort().join())).length; if (r) expect(near).toBeGreaterThanOrEqual(r + 1);
    }
  }
  expect(at.size).toBe(VEIL_NETS);
});
it('Lohn nach versteckten Fahrzeugen', () => {
  for (let n = 0; n <= 3; n++) {
    k.stab = 50; openVeil(s, foe, 7 + n); expect(loadGame(saveGame(s)).veil).toEqual(s.veil); expect(go(4)).toBe(false); const seed = s.veil!.seed;
    for (let r = 0; r < 3; r++) { const { ok } = veilNets(seed, r); expect(go(r < n ? ok : (ok + 1) % 4)).toBe(true); }
    expect(s.veil).toBeUndefined(); expect(k.stab).toBe(50 + VEIL_STAB[n]); expect(s.events.at(-1)).toMatchObject({ type: 'veil', how: 'done', foe, n });
  }
  const e = s.events.length + 1; openVeil(s, foe, 9); go(-1); expect(s.veil).toBeUndefined(); expect(s.events).toHaveLength(e);
});
it('Kommt nur im Krieg gegen einen Nachbarn und geht nach der Frist', () => {
  const ready = () => { s.day = VEIL_FIRST + 2; delete s.veilNext; delete s.asked; delete s.adventure; delete s.tales; s.events.length = 0; };
  ready(); veilStep(s); expect(s.veil).toBeUndefined(); s.day = VEIL_FIRST - 45; declareWar(s, p, foe); ready(); veilStep(s); expect(s.veil?.foe).toBe(foe); s.day += VEIL_DAYS + 1; veilStep(s); expect(s.veil).toBeUndefined();
});
