// Handelspartner tauschen: nur bei vollen Plätzen, nur gegen deutlich bessere, nie auf Kosten eines Verbündeten.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, pactEarn, pactSlots, pactsOf, pactUpgrade, relation, type GameState } from '../src/sim';
import { addRelation } from '../src/sim/diplomacy';
import { updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start() {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
  updateStats(s);
  const by = s.countries.filter((c) => c.alive && c.id !== p).map((c) => c.id).sort((a, b) => s.stats[a].income - s.stats[b].income), n = pactSlots(s, p), poor = by.slice(0, n), rich = by.at(-1)!;
  s.trades = poor.map((b) => ({ a: p, b, r: -1 })) as GameState['trades'];
  s.alliances = [];
  addRelation(s, p, rich, 40 - relation(s, p, rich));
  updateStats(s);
  return { s, p, poor, rich };
}
it('Schlägt das schwächste Abkommen gegen ein deutlich besseres zum Tausch vor und führt ihn aus', () => {
  const { s, p, poor } = start(), up = pactUpgrade(s, p)!;
  expect(poor).toContain(up.out);
  expect(poor).not.toContain(up.by);
  const before = s.stats[p].tradeIncome!, n = pactsOf(s, p).length;
  expect(applyCommand(s, p, { t: 'tradeUp', out: up.out, by: up.by })).toBe(true);
  expect(pactsOf(s, p)).toHaveLength(n);
  expect(pactsOf(s, p).some((t) => t.a === up.out || t.b === up.out)).toBe(false);
  expect(s.stats[p].tradeIncome! - before).toBeCloseTo(up.gain, 1);
  expect(applyCommand(s, p, { t: 'tradeUp', out: up.out, by: up.by })).toBe(false); // das alte gibt es nicht mehr
});
it('Kein Vorschlag bei freiem Platz oder wenn nur Verbündete weichen könnten; ein gescheiterter Tausch kündigt nichts', () => {
  const { s, p, poor, rich } = start();
  addRelation(s, p, rich, -100);
  const n = pactsOf(s, p).length;
  expect(applyCommand(s, p, { t: 'tradeUp', out: poor[0], by: rich })).toBe(false);
  expect(pactsOf(s, p)).toHaveLength(n);
  s.alliances = poor.map((b) => ({ a: p, b })) as GameState['alliances'];
  expect(pactUpgrade(s, p)).toBeNull();
  s.alliances = [];
  s.trades!.pop();
  expect(pactUpgrade(s, p)).toBeNull();
  expect(pactEarn(s, p, rich)).toBeGreaterThan(pactEarn(s, p, poor[0]));
});
