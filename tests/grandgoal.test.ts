// Eine Stadt gezielt auf den Prachtbau vorbereiten, Partnerstädte durch den Minister.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, bestGrowth, citiesOf, createGame, GRAND_LEVELS, tick } from '../src/sim';
import { grandGoal } from '../src/sim/advice';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const start = () => { const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'BRA')); tick(s); s.countries[p].treasury = 1e5; return { s, p, own: citiesOf(s, p) }; };
it('Ziel ist die am weitesten ausgebaute Stadt, bis eine bereit ist', () => {
  const { s, p, own } = start(), big = own.reduce((a, b) => (s.cities![b].pop > s.cities![a].pop ? b : a)), small = own.find((i) => i !== big)!;
  for (const i of own) s.cities![i].b = {};
  expect(grandGoal(s, p)).toBe(big);
  s.cities![small].b = { factory: 2 };
  expect(grandGoal(s, p)).toBe(small);
  expect(bestGrowth(s, p)?.cmds[0]).toMatchObject({ t: 'city', city: small });
  s.cities![small].b = { factory: 3, university: 3, barracks: GRAND_LEVELS - 6 };
  expect(grandGoal(s, p)).toBe(-1);
  s.cities![small].grand = { id: 'opera', done: 1 };
  expect(grandGoal(s, p)).not.toBe(small);
});
it('Der Minister fürs Äußere findet im Frieden eine Partnerstadt', () => {
  const { s, p } = start(), n = s.countries.length;
  for (let c = 0; c < n; c++) if (c !== p) s.relations[p * n + c] = s.relations[c * n + p] = 20;
  applyCommand(s, p, { t: 'deputy', area: 'abroad', on: true });
  for (let d = 0; d < 60 && !s.sisters?.length; d++) tick(s);
  expect(s.sisters?.length).toBeGreaterThan(0);
});
it('Große Computerländer errichten nach einigen Jahren selbst Prachtbauten', () => {
  const s = createGame(scn, 2);
  for (let d = 0; d < 365 * 6; d++) { tick(s); s.events = []; }
  const big = s.countries.filter((c) => c.alive).sort((a, b) => s.stats[b.id].income - s.stats[a.id].income).slice(0, 20).map((c) => c.id);
  expect(s.cities!.filter((x) => x.grand && big.includes(s.owner[x.cell])).length).toBeGreaterThan(3);
}, 120000);
