import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, GATES, gateOpen, STRAITS, straitOwner, getPathFinder, type GameState } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { navalOf } from '../src/sim/path';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const sc = buildScenario(rd('modern'), rd('modern-extras'));
const at = (x: number, y: number) => y * 900 + x;
const SEA = { atlantic: at(427, 134), med: at(445, 134), black: at(531, 118), red: at(556, 189), aden: at(562, 194), caribbean: at(251, 198), pacific: at(252, 206) };
const game = () => { const s = createGame(sc, 3), t = (x: string) => s.countries.findIndex((c) => c.tag === x); s.player = -1; return { s, t }; };
const sail = (s: GameState, from: number, to: number, who: number) => getPathFinder(s).find(s, from, to, who);
describe('Meerengen für Truppen und Flotten', () => {
  it('Schiffe kommen durch alle fünf Nadelöhre', () => {
    const { s, t } = game(), jp = navalOf(t('JPN'));
    for (const c of Object.values(SEA)) expect(s.terrain[c]).toBe(0);
    for (const [a, b, max] of [['atlantic', 'med', 40], ['med', 'black', 130], ['med', 'red', 170], ['red', 'aden', 20], ['caribbean', 'pacific', 12]] as const) {
      const way = sail(s, SEA[a], SEA[b], jp);
      expect(way, a + b).toBeTruthy();
      expect(way!.length, a + b).toBeLessThan(max);
    }
  });
  it('Der Besitzer sperrt Feinde aus', () => {
    const { s, t } = game(), fr = t('FR1'), es = t('ESP');
    expect(straitOwner(s, 'gibraltar')).toBe(es);
    expect(gateOpen(s, 'gibraltar', fr)).toBe(true);
    declareWar(s, fr, es);
    expect(gateOpen(s, 'gibraltar', fr)).toBe(false);
    expect(sail(s, SEA.atlantic, SEA.med, navalOf(fr))).toBeNull();
    expect(sail(s, SEA.atlantic, SEA.med, navalOf(es))).toBeTruthy();
  });
  it('Fremde Meerengen sind nur Durchfahrt, kein Ziel', () => {
    const { s, t } = game();
    expect(sail(s, SEA.atlantic, GATES.gibraltar![0], navalOf(t('JPN')))).toBeNull();
    expect(sail(s, SEA.atlantic, STRAITS.gibraltar.cell, t('JPN'))).toBeNull();
  });
  it('Führt ein Weg außen herum, sagt das Spiel, wer schuld ist', () => {
    const { s, t } = game(), fr = t('FR1'), es = t('ESP');
    s.player = fr;
    s.straits = { own: {}, flow: {}, shut: { gibraltar: [fr] } };
    const f = { ...s.armies.find((a) => a.owner === fr)!, id: 999999, cell: SEA.med, next: -1, path: [], kind: 'fleet' as const };
    s.armies.push(f); s.events.length = 0;
    expect(applyCommand(s, fr, { t: 'move', ids: [f.id], cell: SEA.atlantic })).toBe(true);
    expect(s.events).toContainEqual({ type: 'noPath', owner: fr, gate: 'gibraltar', by: es, long: true });
  });
  it('Ein gesperrter Weg nennt die Meerenge', () => {
    const { s, t } = game(), fr = t('FR1'), es = t('ESP');
    s.player = fr;
    declareWar(s, fr, es);
    const f = { ...s.armies.find((a) => a.owner === fr)!, id: 999999, cell: SEA.atlantic, next: -1, path: [], kind: 'fleet' as const };
    s.armies.push(f); s.events.length = 0;
    expect(applyCommand(s, fr, { t: 'move', ids: [f.id], cell: SEA.med })).toBe(false);
    expect(s.events).toContainEqual({ type: 'noPath', owner: fr, gate: 'gibraltar', by: es });
  });
});
