// Mara (Inneres) sagt Forderungen der Kräfte nur zu, wenn sie sich gleich erledigen lassen, und löst sie dann ein.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, tick, type GameState } from '../src/sim';
import { demandDef } from '../src/sim/faction';
import { promiseStep } from '../src/sim/promise';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const ask = (id: string, gold: number, home = true) => {
  const s = createGame(scn, 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), def = demandDef(id);
  for (let d = 0; d < 6; d++) tick(s);
  if (home) applyCommand(s, p, { t: 'deputy', area: 'home', on: true });
  s.countries[p].treasury = gold * s.stats[p].income;
  s.factions!.demand = { f: def.f, id, goal: def.goal(s, p), until: s.day + 45 };
  return s;
};
/** Spielt bis zur ersten Antwort, höchstens `days` Tage: Alles danach kostet nur Zeit. */
const run = (s: GameState, days: number) => { const how: string[] = []; for (let d = 0; d < days && !how.length; d++) { tick(s); for (const e of s.events) if (e.type === 'demand' && e.how !== 'new') how.push(e.how); } return how; };

it('Einen General oder eine Kaserne sagt sie zu und liefert, solange Gold da ist', () => {
  for (const id of ['general', 'barracks']) expect(run(ask(id, 300), 250)[0]).toBe('kept');
});
it('Ohne Gold und bei großen Fragen verspricht sie nichts: Die Forderung bleibt für den Spieler offen', () => {
  for (const [id, gold] of [['general', 5], ['armies', 300], ['nowar', 300], ['lowtax', 300], ['ally', 300]] as const) {
    const s = ask(id, gold);
    if (gold < 100) s.countries[s.player].treasury = 0;
    tick(s);
    expect(s.factions!.demand?.yes, id).toBeFalsy();
  }
});
it('Führt der Spieler das Amt selbst, antwortet niemand für ihn', () => {
  const s = ask('general', 300, false);
  expect(promiseStep(s)).not.toBeNull();
  tick(s);
  expect(s.factions!.demand!.yes).toBeFalsy();
});
