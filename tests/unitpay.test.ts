// Unterhalt je Truppe und Begabungen in Prozent: Was am Knopf steht, muss die Abrechnung bestätigen.
import fs from 'node:fs';
import { expect, it, vi } from 'vitest';
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
import { buildScenario } from '../src/data/scenario';
import { createGame, talentPower, unitPay } from '../src/sim';
import { recruit } from '../src/sim/actions';
import { refreshMods } from '../src/sim/mods';
import { updateStats } from '../src/sim/state';
import { gift, gifts } from '../src/ui/career';
import { initI18n, setLang } from '../src/ui/i18n';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
it.each([false, true])('Der genannte Unterhalt trifft die Abrechnung (Söldner: %s)', (merc) => {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p];
  k.treasury = 9999; k.manpower = 90000;
  const pay = () => { refreshMods(s); updateStats(s); const x = s.stats[p]; return x.upkeep - (x.admin ?? 0) - (x.weary ?? 0); };
  const was = pay(), n = s.armies.length;
  recruit(s, p, merc);
  expect(s.armies.length).toBe(n + 1);
  expect(pay() - was).toBeCloseTo(unitPay(s, p, 'inf', s.armies[n].strength, merc), 5);
});
it('Begabungen stehen in Prozent da', () => {
  initI18n(); setLang('de');
  const flat = (x: string) => x.replace(/[\u00a0\u202f]/g, ' ');
  expect(flat(gift('attack'))).toBe('12 % mehr Schaden');
  expect(flat(gift('attack', 5))).toBe('24 % mehr Schaden');
  expect(talentPower('siege', 1, true)).toBeCloseTo(0.35);
  expect(gifts({ trait: 'march', extra: ['siege'], xp: 0 }).map(flat)).toEqual(['20 % schneller unterwegs', 'Belagert 35 % schneller']);
});
