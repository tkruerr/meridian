// Seifenkistenrennen: Es gibt immer einen freien Weg ohne große Sprünge, Ballen und Sterne zählen, und gemütlich reicht es für zwei Sterne.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openSoapbox, saveGame, SOAPBOX_DAYS, SOAPBOX_FIRST, SOAPBOX_ROWS, SOAPBOX_STAB, soapboxHill, soapboxScore, soapboxStep, soapboxTime } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), k = s.countries[p], go = (lane: number | null, slow?: boolean) => applyCommand(s, p, { t: 'soapbox', lane, slow });
it('Es gibt immer einen freien Weg, und geradeaus reicht nicht', () => {
  for (let seed = 0; seed < 400; seed++) {
    const m = soapboxHill(seed); expect(m.rows).toHaveLength(SOAPBOX_ROWS); expect(m.stars).toBeGreaterThan(3); expect(m.stars).toBe(m.rows.flat().filter((v) => v === 2).length);
    m.way.forEach((l, r) => { expect(m.rows[r][l]).not.toBe(1); if (r) expect(Math.abs(l - m.way[r - 1])).toBeLessThan(2); m.rows[r].forEach((v, q) => { if (v === 2) expect(q).toBe(l); }); }); for (const l of [0, 1, 2]) expect(m.rows.some((q) => q[l] === 1)).toBe(true);
  }
  expect(soapboxTime(SOAPBOX_ROWS - 1)).toBeGreaterThan(0.9); expect(soapboxTime(3, true)).toBeGreaterThan(soapboxTime(3));
});
it('Freie Fahrt gibt die volle Belohnung', () => {
  expect([soapboxScore(10, 0, 10), soapboxScore(9, 1, 10), soapboxScore(10, 0, 10, true), soapboxScore(6, 1, 10), soapboxScore(3, 5, 10)]).toEqual([3, 3, 2, 2, 1]);
  const ride = (slow?: boolean) => { k.stab = 50; openSoapbox(s, 7); soapboxHill(7).way.forEach((l, r) => { expect(go(5)).toBe(false); expect(go(l, slow)).toBe(true); if (r) return; expect(go(null)).toBe(false); expect(loadGame(saveGame(s)).soapbox).toEqual(s.soapbox); }); expect(s.soapbox).toBeUndefined(); return k.stab - 50; };
  expect(ride()).toBe(SOAPBOX_STAB[3]); expect(s.events.at(-1)).toMatchObject({ type: 'soapbox', how: 'done', n: 3 }); expect(ride(true)).toBe(SOAPBOX_STAB[2]); openSoapbox(s, 4); expect(go(null)).toBe(true); expect(s.soapbox).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.soapboxNext; }, wait = () => { for (let i = 0; i < 40 && !s.soapbox; i++) { s.day += 5; s.events.length = 0; soapboxStep(s); } };
  s.wars.length = 0; s.day = SOAPBOX_FIRST; clear(); wait(); expect(s.soapbox).toBeDefined(); s.day += SOAPBOX_DAYS + 1; soapboxStep(s); expect(s.soapbox).toBeUndefined(); s.day = Math.ceil(s.day / 5) * 5; declareWar(s, p, id('POL')); clear(); wait(); expect(s.soapbox).toBeUndefined();
});
