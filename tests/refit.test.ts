// Reiche Großmächte: größere Heere und im Frieden Panzer und Geschütze statt alter Infanterie.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame } from '../src/sim';
import { recruitFree } from '../src/sim/actions';
import { armyCap, raiseArmies } from '../src/sim/ai-economy';
import { MASTER } from '../src/sim/ai-params';
import { AI_MAX_ARMIES } from '../src/sim/balance';
import { updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
/** China mit lauter Infanterie, allen Techniken und viel Geld. */
function china(income: number) {
  const s = createGame(scn, 3), c = s.countries.findIndex((x) => x.tag === 'CH1');
  s.player = s.countries.findIndex((x) => x.tag === 'BRA');
  s.armies = s.armies.filter((a) => a.owner !== c);
  const k = s.countries[c]; k.manpower = 2e6; k.treasury = 5e4;
  k.techs = [...new Set([...(k.techs ?? []), 'mech', 'artillery', 'mountain'])];
  recruitFree(s, c, 60, 20000);
  k.manpower = 2e6; updateStats(s); s.stats[c].income = income;
  return { s, c, inf: () => s.armies.filter((a) => a.owner === c && (a.kind ?? 'inf') === 'inf').length, all: () => s.armies.filter((a) => a.owner === c).length };
}
describe('Heere reicher Großmächte', () => {
  it('Die Obergrenze wächst mit dem Einkommen und bleibt für kleine Länder gleich', () => {
    const { s, c } = china(5);
    expect(armyCap(s, c)).toBe(AI_MAX_ARMIES);
    s.stats[c].income = 40; expect(armyCap(s, c)).toBeGreaterThan(AI_MAX_ARMIES);
    s.stats[c].income = 900; expect(armyCap(s, c)).toBe(AI_MAX_ARMIES + 25);
  });
  it('Im Frieden ersetzt schweres Gerät alte Infanterie, das Heer wird nicht kleiner', () => {
    const { s, c, inf, all } = china(80), i = inf(), n = all();
    raiseArmies(s, c, [], false, MASTER);
    expect(inf()).toBe(i - 1); expect(all()).toBe(n);
  });
  it('Im Krieg und ohne Geld wird nicht umgerüstet', () => {
    const { s, c, inf } = china(80), i = inf();
    raiseArmies(s, c, [s.player], false, MASTER); expect(inf()).toBe(i);
    s.countries[c].treasury = 100; raiseArmies(s, c, [], false, MASTER); expect(inf()).toBe(i);
  });
});
