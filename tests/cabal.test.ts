// Eingeweiht: Verschwörer schlagen gemeinsam los, der Spieler wird vorher gefragt
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, CABAL_DAYS, cabalStep, cabalRatio, createGame, power, relation, startCabal, tick } from '../src/sim';
import { COAL_ODDS, coalitionOf } from '../src/sim/ai-diplomacy';
import { updateStats } from '../src/sim/state';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start() {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('ITA'));
  for (let i = 0; i < 20; i++) tick(s);
  s.events = []; delete s.asked; s.countries[p].treasury = 500;
  const foe = id('AUT'), ids = [id('DEU'), id('CZE'), id('HUN')];
  for (const a of s.armies) if (a.owner === foe) a.strength *= 3;
  updateStats(s);
  expect(startCabal(s, foe, ids)).toBe(true);
  return { s, p, foe, ids };
}
it('Mitziehen: am Stichtag beginnt der gemeinsame Krieg, ohne dass der Spieler als Angreifer gilt', () => {
  const { s, p, foe, ids } = start(), threat = s.countries[p].threat;
  expect(applyCommand(s, p, { t: 'cabal', act: 'join' })).toBe(true);
  expect(atWar(s, p, foe)).toBe(false);
  s.day += CABAL_DAYS; cabalStep(s);
  expect(atWar(s, p, foe)).toBe(true);
  expect(ids.some((c) => atWar(s, c, foe))).toBe(true);
  expect(s.countries[p].threat).toBe(threat);
  expect(s.cabal).toBeUndefined();
  expect(startCabal(s, foe, ids)).toBe(false);
});
it('Warnen: das Opfer rüstet und dankt es, zu schwache Verschwörer blasen ab', () => {
  const { s, p, foe } = start(), rel = relation(s, p, foe), might = power(s, foe), v = cabalRatio(s);
  expect(applyCommand(s, p, { t: 'cabal', act: 'warn' })).toBe(true);
  expect(relation(s, p, foe)).toBeGreaterThan(rel);
  expect(power(s, foe)).toBeGreaterThan(might);
  expect(cabalRatio(s)).toBeLessThan(v);
  s.cabal!.ids = []; s.day += CABAL_DAYS; cabalStep(s);
  expect(s.events.some((e) => e.type === 'cabal' && e.how === 'off')).toBe(true);
});
it('Koalition der Bots: nur, wenn es zusammen reicht', () => {
  const { s, foe } = start(), near = s.stats[foe].neighbors.filter((n) => n !== s.player);
  for (const n of near) for (const k of [n]) s.relations[k * s.countries.length + foe] = -80, s.relations[foe * s.countries.length + k] = -80;
  const ids = coalitionOf(s, foe);
  expect(ids.length).toBeGreaterThan(1);
  expect(ids.reduce((n, c) => n + power(s, c), 0)).toBeGreaterThanOrEqual(COAL_ODDS * power(s, foe));
  for (const a of s.armies) if (ids.includes(a.owner)) a.strength = 1;
  for (const c of ids) s.countries[c].manpower = 0;
  updateStats(s);
  expect(coalitionOf(s, foe)).toEqual([]);
});
