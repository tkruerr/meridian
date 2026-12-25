// „Bestes Paket“ und der Rat, einen Krieg jetzt zu beenden: Der Gegner muss auch wirklich unterschreiben.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, createGame, tick, treatyBudget, treatyRest } from '../src/sim';
import { RIPE_DAYS, bestTerms, ripePeace } from '../src/ui/harvest';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Der vorgeschlagene Frieden kommt zustande und schöpft den Spielraum aus', () => {
  const scn = buildScenario(read('modern'), read('modern-extras')), s = createGame(scn, 1), id = (x: string) => s.countries.findIndex((c) => c.tag === x);
  const p = (s.player = id('POL')), foe = id('LTU');
  tick(s);
  expect(bestTerms(s, foe)).toBeNull(); // ohne Krieg kein Vertrag
  expect(applyCommand(s, p, { t: 'declareWar', target: foe })).toBe(true);
  applyCommand(s, p, { t: 'standing', mode: 'attack' });
  expect(ripePeace(s)).toBeNull();
  let x = null as ReturnType<typeof ripePeace>;
  for (let d = 0; d < 300 && !x && atWar(s, p, foe); d++) { tick(s); s.countries[p].weary = 0.5; x = ripePeace(s); if (x) expect(d + 1).toBeGreaterThanOrEqual(RIPE_DAYS); }
  expect(x?.why).toBe('weary');
  expect(new Set(x!.list).size).toBe(x!.list.length);
  expect(treatyRest(s, p, x!.foe, x!.list)).toBeGreaterThanOrEqual(0);
  if (treatyBudget(s, p, x!.foe) >= 30) expect(x!.list.length).toBeGreaterThan(0);
  expect(applyCommand(s, p, { t: 'treaty', target: x!.foe, list: x!.list })).toBe(true);
  expect(atWar(s, p, x!.foe)).toBe(false);
});
