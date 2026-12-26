// Expedition zum Südpol: Angebot, Etappen, Entscheidungen, Ziel und Scheitern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, relation, saveGame, tick } from '../src/sim';
import { BRIDGE_BEST, bridgeOpen, bridgePath, CARD_IDS, POLAR_FROM, polarAct, polarCoast, polarFx, polarOpen, polarStep } from '../src/sim/polar';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start() {
  const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'AR1' || c.tag === 'ARG'));
  s.countries[p].treasury = 900;
  s.day = POLAR_FROM;
  for (let i = 0; i < 20 && !s.polar; i++) { s.day++; s.events = []; polarStep(s); }
  return { s, p };
}
const run = (s: ReturnType<typeof start>['s'], pick: 0 | 1) => { let cards = 0; for (let i = 0; i < 400 && s.polar?.phase === 'way'; i++) { s.day++; s.events = []; polarStep(s); if (s.polar?.card) { cards++; expect(polarAct(s, pick)).toBe(true); } } return cards; };

it('Mit der großen Expedition und ruhigem Tempo kommt das Team an', () => {
  const { s, p } = start();
  expect(s.polar!.phase).toBe('offer');
  expect(polarOpen(s)).toBe(true);
  expect(applyCommand(s, p, { t: 'polar', act: 'steady' })).toBe(false);
  expect(applyCommand(s, p, { t: 'polar', act: 'big' })).toBe(true);
  expect(loadGame(saveGame(s)).polar).toEqual(s.polar);
  expect(run(s, 0)).toBeGreaterThan(2);
  expect(s.polar!.phase).toBe('pole');
  const other = s.countries.findIndex((c) => c.alive && c.id !== p), rel = relation(s, p, other);
  expect(applyCommand(s, p, { t: 'polar', act: 'treaty' })).toBe(true);
  expect(relation(s, p, other)).toBeGreaterThan(rel);
  expect(polarFx(s).stab).toBe(s.polar!.first ? 4 : 2);
  for (let i = 0; i < 5; i++) tick(s);
  expect(s.polar!.phase).toBe('done');
});

it('Kleines Team im Eiltempo: Die Vorräte gehen aus, und die anderen retten es', () => {
  const { s, p } = start(), foe = s.polar!.foe;
  polarAct(s, 'small');
  polarAct(s, 'fast');
  s.polar!.seen = [...CARD_IDS];
  const rel = relation(s, p, foe);
  s.polar!.food = 30;
  run(s, 1);
  expect(s.polar).toBeUndefined();
  expect(relation(s, p, foe)).toBe(Math.min(100, rel + 15));
  expect(s.polarNext).toBeGreaterThan(s.day);
});

it('Die Spur beginnt an der Küste der Antarktis', () => {
  const { s } = start(), { col, row } = polarCoast(s);
  expect(row).toBeGreaterThan(s.H * 0.8);
  expect(row).toBeLessThan(s.H - 4);
  expect(s.terrain[row * s.W + col]).not.toBe(0);
});

it('Schneebrücke: wer sich den Weg merkt, kommt weiter, der zweite Fehltritt bricht sie', () => {
  for (const bad of [0, 1, 2]) {
    const { s, p } = start(); polarAct(s, 'big'); const x = s.polar!; x.card = 'gap'; x.at = 20; x.next = s.day + 10; const path = bridgePath(s), food = x.food;
    expect(applyCommand(s, p, { t: 'bridge', lane: 5 })).toBe(false);
    for (let i = 0; i < 4 && bridgeOpen(s); i++) expect(applyCommand(s, p, { t: 'bridge', lane: i < bad ? (path[i] + 1) % 3 : path[i] })).toBe(true);
    expect(bridgeOpen(s)).toBe(false); expect(x.bridge).toBeUndefined();
    expect(x.at).toBe(bad > 1 ? 20 : bad ? 25 : 25 + BRIDGE_BEST); expect(x.food < food).toBe(bad > 1);
    expect(applyCommand(s, p, { t: 'bridge', lane: 0 })).toBe(false);
  }
});
