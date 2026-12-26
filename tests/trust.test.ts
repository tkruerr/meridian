// Vertrauen im Volk: Entscheidungen wirken über Monate nach
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, stabTarget } from '../src/sim';
import { addStab, STAB_INTERVAL, stabStep, TRUST_MAX, TRUST_MIN, TRUST_NEWS } from '../src/sim/realm';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start() { const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'KEN')); s.events = []; return { s, p }; }
const wait = (s: ReturnType<typeof start>['s'], days: number) => { for (let i = 0; i < days / STAB_INTERVAL; i++) stabStep(s); };
it('Gutes hebt den Wert, auf den die Stabilität zuläuft, und verblasst über Monate', () => {
  const { s, p } = start(), base = stabTarget(s, p).value;
  for (let i = 0; i < 6; i++) { addStab(s, p, 3); wait(s, 20); }
  const high = stabTarget(s, p).value;
  expect(high).toBeGreaterThanOrEqual(base + 4);
  expect(stabTarget(s, p).parts.some((x) => x.key === 'trust')).toBe(true);
  wait(s, 60); expect(s.countries[p].stab).toBeGreaterThan(base);
  wait(s, 1500); expect(stabTarget(s, p).value).toBe(base);
});
it('Es bleibt in Grenzen, große Sprünge zählen nur begrenzt, andere Länder haben keines', () => {
  const { s, p } = start();
  addStab(s, p + 1, 9); expect(s.trust).toBeUndefined();
  addStab(s, p, -25); expect(s.trust!.v).toBeGreaterThan(-3);
  for (let i = 0; i < 100; i++) addStab(s, p, -10);
  expect(s.trust!.v).toBeGreaterThanOrEqual(TRUST_MIN);
  for (let i = 0; i < 200; i++) addStab(s, p, 10);
  expect(s.trust!.v).toBeLessThanOrEqual(TRUST_MAX);
  expect(s.trust!.v).toBeGreaterThan(TRUST_NEWS);
});
it('Gemeldet wird nur, wenn es deutlich kippt', () => {
  const { s, p } = start(), n = () => s.events.filter((e) => e.type === 'trust').length;
  for (let i = 0; i < 8; i++) addStab(s, p, 6);
  wait(s, 50); expect(n()).toBe(1);
  for (let i = 0; i < 20; i++) addStab(s, p, -6);
  wait(s, 10); expect(n()).toBe(2);
});
