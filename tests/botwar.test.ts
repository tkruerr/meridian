import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { coldWar, createGame, tick } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { DEFAULT_PARAMS } from '../src/sim/ai-params';
import { canLand } from '../src/sim/ai-war';
import { COLD_BOTS, COLD_DAYS } from '../src/sim/balance';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const sc = buildScenario(rd('modern'), rd('modern-extras'));
describe('Kriege der Bots', () => {
  it('Landen kann nur, wer stark genug ist', () => {
    const s = createGame(sc, 3), t = (x: string) => s.countries.findIndex((c) => c.tag === x), gb = t('GB1'), ie = t('IRL');
    s.player = -1;
    expect(canLand(s, gb, ie, DEFAULT_PARAMS)).toBe(true);
    for (const a of s.armies) if (a.owner === gb) a.strength = 500;
    const one = s.armies.find((a) => a.owner === ie)!;
    for (const cell of [...s.stats[ie].samples, ...s.cities!.map((c) => c.cell).filter((c) => s.owner[c] === ie)]) s.armies.push({ ...one, id: 1e6 + cell, cell, strength: 20000 }); // jeder Ort ist verteidigt
    expect(canLand(s, gb, ie, DEFAULT_PARAMS)).toBe(false);
  });
  it('Ein Krieg ohne Kampf schläft bei Bots früher ein als beim Spieler', () => {
    const s = createGame(sc, 3), t = (x: string) => s.countries.findIndex((c) => c.tag === x), a = t('HRV'), b = t('SVN');
    s.player = -1;
    declareWar(s, a, b);
    const w = s.wars.find((x) => x.a === a && x.b === b)!;
    delete w.hot;
    s.day = w.start + COLD_BOTS + 1;
    expect(coldWar(s, w)).toBe(true);
    s.player = a;
    expect(coldWar(s, w)).toBe(false);
    s.day = w.start + COLD_DAYS + 1;
    expect(coldWar(s, w)).toBe(true);
    expect(() => tick(s)).not.toThrow();
  });
});
