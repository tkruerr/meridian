// Kriegsrat: Die Aussichten folgen dem Kräfteverhältnis samt Helfern und Mitstreitern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, mateList, OUTLOOK, shutOff, warOutlook } from '../src/sim';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const start = (tag: string) => { const s = createGame(scn, 4), id = (x: string) => s.countries.findIndex((c) => c.tag === x), p = (s.player = id(tag)); s.countries[p].treasury = 500; return { s, p, id }; };

it('Starke haben gute, Schwache schlechte Aussichten, und beides passt zu den Probekriegen', () => {
  const big = start('BRA'), small = start('MNG');
  expect(warOutlook(big.s, big.id('GUY'))).toMatchObject({ level: 0, win: OUTLOOK[0].win });
  const o = warOutlook(small.s, small.id('RUS'));
  expect(o.level).toBe(OUTLOOK.length - 1);
  expect(o.lose).toBeGreaterThan(o.win);
  expect(OUTLOOK.every((x, i) => !i || (x.win < OUTLOOK[i - 1].win && x.lose > OUTLOOK[i - 1].lose))).toBe(true);
});
it('Helfer des Gegners verschlechtern die Aussichten, ein Mitstreiter und ein Kriegsgrund verbessern sie', () => {
  const { s, p, id } = start('POL'), foe = id('UKR');
  s.alliances = []; s.leagues = []; s.guarantees = []; s.truces = [];
  const base = warOutlook(s, foe);
  expect(base.helpers).toEqual([]);
  s.alliances.push({ a: foe, b: id('ROU'), since: 0 });
  const help = warOutlook(s, foe);
  expect(help.helpers).toEqual([id('ROU')]);
  expect(help.odds).toBeLessThan(base.odds);
  s.alliances = [];
  applyCommand(s, p, { t: 'scheme', foe });
  const c = mateList(s)[0];
  expect(applyCommand(s, p, { t: 'mate', act: 'ask', target: c, deal: 'promise' })).toBe(true);
  expect(warOutlook(s, foe)).toMatchObject({ mate: c });
  expect(warOutlook(s, foe).odds).toBeGreaterThan(base.odds);
  expect(base.anger).toBeGreaterThan(0);
  s.scheme!.done.push('cause');
  expect(warOutlook(s, foe).anger).toBe(0);
});
it('Der Kriegsrat merkt, wenn neutrale Länder den Weg versperren', () => {
  const { s, p, id } = start('CZE');
  s.alliances = []; s.leagues = []; s.guarantees = [];
  expect(shutOff(s, id('POL'))).toBeNull(); // direkt nebenan
  const by = shutOff(s, id('HUN'));
  expect(by).toContain(id('SVK'));
  expect(by).not.toContain(p);
  s.wars.push({ a: p, b: id('SVK'), since: 0 } as never);
  s.ownerVersion++;
  expect(shutOff(s, id('CHE'))?.length ?? 0).toBeGreaterThan(0);
});
