// Das Außenamt nimmt Angebote an, die nichts kosten, und lässt offen, was der Spieler selbst entscheiden will.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, type GameState } from '../src/sim';
import { deputyStep } from '../src/sim/deputy';
import { allied, canAlly, guarantees, addRelation, relation } from '../src/sim/diplomacy';

const setRelation = (s: GameState, a: number, b: number, v: number) => addRelation(s, a, b, v - relation(s, a, b));
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const game = () => {
  const s = createGame(scn, 3), id = (tag: string) => s.countries.findIndex((c) => c.tag === tag), p = (s.player = id('ROU'));
  s.day = 201; // kein Tag für den Alltag
  applyCommand(s, p, { t: 'deputy', area: 'abroad', on: true });
  s.events = [];
  return { s, p, id };
};
const offer = (s: GameState, from: number) => { setRelation(s, s.player, from, 80); expect(canAlly(s, s.player, from)).toBe(true); s.events.push({ type: 'allianceOffer', from, to: s.player }); };

it('Ein Bündnisangebot nimmt es an, ohne dass das Spiel fragt', () => {
  const { s, p, id } = game(), a = id('BGR');
  offer(s, a); deputyStep(s);
  expect(allied(s, p, a)).toBe(true);
  expect(s.events.some((e) => e.type === 'allianceOffer')).toBe(false);
  expect(s.deputy!.log[0]).toMatchObject({ topic: 'ally', act: 'yes', c: a });
});
it('Vom Rivalen bleibt die Frage beim Spieler', () => {
  const { s, p, id } = game(), a = id('BGR');
  s.countries[p].rival = a;
  offer(s, a); deputyStep(s);
  expect(allied(s, p, a)).toBe(false);
  expect(s.events.some((e) => e.type === 'allianceOffer')).toBe(true);
});
it('Gold und Schutz einer Großmacht nimmt es an, bricht aber keine laufende Zusage', () => {
  const { s, p, id } = game(), us = id('US1'), cn = id('CH1'), was = s.countries[p].treasury;
  s.alliances = s.alliances.filter((x) => x.a !== p && x.b !== p);
  setRelation(s, p, us, 30); setRelation(s, p, cn, 30);
  s.woo = { from: us, foe: cn, gold: 5, round: 1, until: s.day + 30 };
  deputyStep(s);
  expect(s.woo).toBeUndefined();
  expect(guarantees(s, us, p)).toBe(true);
  expect(s.countries[p].treasury).toBeGreaterThan(was);
  s.woo = { from: cn, foe: us, gold: 5, round: 1, until: s.day + 30 };
  deputyStep(s);
  expect(s.side!.to).toBe(us);
  expect(s.deputy!.log[0]).toMatchObject({ topic: 'woo', act: 'no', c: cn });
});
