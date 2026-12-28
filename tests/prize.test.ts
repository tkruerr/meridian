// Forschungspreis: spart ein Viertel, einmal je Fach, kostet nach gesparten Tagen; der Minister nutzt ihn nur mit voller Kasse und verkauft Baupläne.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, cashParts, createGame, loadGame, prizeBlock, prizeCost, prizeCounsel, prizeDays, PRIZE_SHARE, saveGame, techCounsel, tick, TECHS, type GameState } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { addRelation } from '../src/sim/diplomacy';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(gold = 1e5): { s: GameState; p: number } {
  const s = createGame(scn, 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
  tick(s);
  if (!applyCommand(s, p, { t: 'research', id: techCounsel(s)!.id })) throw new Error('keine Forschung');
  s.countries[p].treasury = gold;
  return { s, p };
}
it('Spart ein Viertel der Forschung, einmal je Fach, und steht im Kassenbuch', () => {
  const { s, p } = start(), r = s.countries[p].research!, left = r.left, cost = prizeCost(s, p), gold = s.countries[p].treasury;
  expect(prizeDays(s, p)).toBeGreaterThan(5);
  expect(applyCommand(s, p, { t: 'prize' })).toBe(true);
  expect(left - r.left).toBeCloseTo(r.total * PRIZE_SHARE, 6);
  expect(gold - s.countries[p].treasury).toBeCloseTo(cost, 6);
  expect(cashParts(s, 'home')[0]).toEqual(['prize', expect.closeTo(-cost, 5)]);
  expect(applyCommand(s, p, { t: 'prize' })).toBe(false);
  expect(prizeBlock(loadGame(saveGame(s)), p)).toBe('had');
});
it('Kurz vor Schluss, ohne Gold, ohne Forschung oder für andere Länder geht es nicht', () => {
  const { s, p } = start(0), r = s.countries[p].research!;
  expect(prizeBlock(s, p)).toBe('gold');
  s.countries[p].treasury = 1e5;
  expect(applyCommand(s, (p + 1) % 5, { t: 'prize' })).toBe(false);
  r.left = r.total * PRIZE_SHARE;
  expect(prizeBlock(s, p)).toBe('late');
  delete s.countries[p].research;
  expect(prizeBlock(s, p)).toBe('none');
});
it('Der Rat gilt nur bei voller Kasse und im Frieden, der Minister folgt ihm', () => {
  const { s, p } = start();
  s.countries[p].treasury = prizeCost(s, p) + 20 * s.stats[p].income;
  expect(prizeCounsel(s)).toBeNull();
  s.countries[p].treasury = 1e5;
  expect(prizeCounsel(s)?.id).toBe(s.countries[p].research!.id);
  const q = loadGame(saveGame(s));
  declareWar(q, p, q.stats[p].neighbors[0]);
  expect(prizeCounsel(q)).toBeNull();
  applyCommand(s, p, { t: 'deputy', area: 'science', on: true });
  for (let i = 0; i < 80 && !s.deputy!.log.some((x) => x.act === 'prize'); i++) { tick(s); s.countries[p].treasury = 1e5; }
  expect(s.deputy!.log.some((x) => x.act === 'prize')).toBe(true);
});
it('Der Forschungsminister verkauft Baupläne an Freunde, wenn es genug bringt', () => {
  const { s, p } = start(500), o = [...s.stats[p].neighbors].sort((a, b) => s.stats[b].income - s.stats[a].income)[0];
  addRelation(s, p, o, 200);
  s.countries[p].techs = TECHS.filter((x) => !s.countries[o].techs?.includes(x.id) && x.need.every((n) => s.countries[o].techs?.includes(n))).map((x) => x.id);
  s.countries[o].treasury = 1e5;
  applyCommand(s, p, { t: 'deputy', area: 'science', on: true });
  for (let i = 0; i < 100 && !s.deputy!.log.some((x) => x.act === 'print_sell'); i++) { tick(s); s.countries[o].treasury = 1e5; }
  expect(s.deputy!.log.some((x) => x.act === 'print_sell')).toBe(true);
  expect(s.printNext).toBeGreaterThan(s.day);
});
