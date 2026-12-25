import { expect, it } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, tick } from '../src/sim';
import { ASK_GAP } from '../src/sim/pace';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
it('Forderungen, Machtproben, Affären und Entscheidungen halten Abstand zueinander', () => {
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 1), p = (s.player = s.countries.findIndex((c) => c.tag === 'BRA'));
  const days: number[] = [];
  while (s.day < 700) {
    tick(s);
    if (s.events.some((e) => e.type === 'dilemma' || (e.type === 'demand' && e.how === 'new') || (e.type === 'showdown' && e.how === 'start') || (e.type === 'cabinet' && e.how === 'affair'))) days.push(s.day);
    if (s.dilemma) applyCommand(s, p, { t: 'dilemma', opt: 1 });
    if (s.showdown) applyCommand(s, p, { t: 'showdown', act: 'yield' });
  }
  expect(days.length).toBeGreaterThan(6);
  for (let i = 1; i < days.length; i++) expect(days[i] - days[i - 1]).toBeGreaterThanOrEqual(ASK_GAP);
}, 60000);
