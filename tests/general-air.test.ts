// General Otto nutzt Flugzeuge und Raketen, sobald er das Heer führt. Atomwaffen fasst er nie an.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, tick } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { bestStrike } from '../src/sim/strikes';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const war = (army: boolean) => {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('TUR')), foe = id('IRQ');
  for (let d = 0; d < 30; d++) tick(s);
  if (army) applyCommand(s, p, { t: 'deputy', area: 'army', on: true });
  Object.assign(s.countries[p], { air: 4, missiles: 3, nukes: 2 });
  expect(declareWar(s, p, foe)).toBe(true);
  const seen: string[] = [];
  for (let d = 0; d < 60; d++) { tick(s); for (const e of s.events) if (e.type === 'strike' && e.by === p) seen.push(e.kind); }
  return { s, p, foe, seen };
};
it('Führt der General das Heer, fliegt er Luftangriffe und lässt Atomwaffen liegen', () => {
  const { s, p, seen } = war(true);
  expect(seen.filter((k) => k === 'air').length).toBeGreaterThan(1);
  expect(seen).not.toContain('nuke');
  expect(s.countries[p].nukes).toBe(2);
});
it('Führt der Spieler selbst, startet nichts ohne seinen Befehl', () => { expect(war(false).seen).toEqual([]); });
it('Raketen gehen nur auf große Heere, und ohne Waffen gibt es keinen Schlag', () => {
  const { s, p, foe } = war(false);
  Object.assign(s.countries[p], { air: 0, missiles: 3, msReady: 0 });
  const at = s.armies.filter((a) => a.owner === foe);
  for (const a of at) a.strength = 100;
  expect(bestStrike(s, p, [foe])).toBeNull();
  at[0].strength = 30000;
  expect(bestStrike(s, p, [foe])?.kind).toBe('missile');
  s.countries[p].missiles = 0;
  expect(bestStrike(s, p, [foe])).toBeNull();
});
it('Bei voller Kasse kauft der General Flugzeuge, bei leerer nicht', () => {
  for (const rich of [true, false]) {
    const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'FR1'));
    s.countries[p].techs = [...new Set([...(s.countries[p].techs ?? []), 'flight'])] as never;
    applyCommand(s, p, { t: 'deputy', area: 'army', on: true });
    for (let d = 0; d < 200; d++) { s.countries[p].treasury = s.stats[p].income * (rich ? 2000 : 12); tick(s); }
    if (rich) expect(s.countries[p].air ?? 0).toBeGreaterThan(0); else expect(s.countries[p].air ?? 0).toBe(0);
  }
});
it('Der General setzt Befehlspunkte für Sonderbefehle ein, still und nur, wenn er das Heer führt', () => {
  for (const army of [true, false]) {
    const s = createGame(scn, 5), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('TUR'));
    for (let d = 0; d < 30; d++) tick(s);
    if (army) applyCommand(s, p, { t: 'deputy', area: 'army', on: true });
    s.countries[p].cp = 100;
    expect(declareWar(s, p, id('IRQ'))).toBe(true);
    const ops: (true | undefined)[] = [];
    for (let d = 0; d < 120; d++) { tick(s); for (const e of s.events) if (e.type === 'op' && e.by === p) ops.push(e.quiet); }
    if (army) { expect(ops.length).toBeGreaterThan(0); expect(ops.every(Boolean)).toBe(true); } else expect(ops).toEqual([]);
  }
});
