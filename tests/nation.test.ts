// Nationaler Weg: Reihenfolge, Gabelungen, nur eine Krönung, Tempo im Krieg, Geschenke und Texte.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, mods, NATION, nationBlock, nationCounsel, nationDays, NATION_DAYS, relation, saveGame, tick, type GameState } from '../src/sim';
import { refreshMods } from '../src/sim/mods';
import { brotherOf, nationStep } from '../src/sim/nation';
import { initI18n, setLang, t } from '../src/ui/i18n';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const start = (tag: string) => { const s = createGame(scn, 3), p = (s.player = s.countries.findIndex((c) => c.tag === tag)); return { s, p }; };
const finish = (s: GameState, p: number, id: string) => { expect(applyCommand(s, p, { t: 'nation', id })).toBe(true); for (let d = 0; d < 400 && s.nation?.cur; d++) nationStep(s); expect(s.nation!.done).toContain(id); };

it('Schritte folgen aufeinander, Gabelungen schließen sich aus, und es gibt nur eine Krönung', () => {
  const { s, p } = start('DEU');
  expect(applyCommand(s, p, { t: 'nation', id: 'attack' })).toBe(false);
  for (const id of ['will', 'attack', 'pro', 'lean', 'sword']) finish(s, p, id);
  expect(nationBlock(s, 'shield')).toBe('other');
  for (const id of ['start', 'free', 'net', 'social']) finish(s, p, id);
  expect(nationBlock(s, 'wonder')).toBe('crown');
  for (const id of ['envoys', 'secret', 'minds', 'school']) finish(s, p, id);
  expect(nationCounsel(s)).toBeNull();
  refreshMods(s);
  expect(mods(s, p).dmg).toBeGreaterThan(0.1);
  expect(loadGame(saveGame(s)).nation).toEqual(s.nation);
});
it('Am Ende eines Schritts gibt es, was versprochen war', () => {
  const { s, p } = start('POL'), k = s.countries[p], men = k.manpower, armies = () => s.armies.filter((a) => a.owner === p).length;
  finish(s, p, 'will');
  expect(k.manpower).toBeGreaterThan(men);
  finish(s, p, 'shield');
  const n = armies(), gold = k.treasury;
  finish(s, p, 'pro');
  expect(armies()).toBe(n + 2);
  expect(k.treasury).toBeCloseTo(gold);
  const lvl = () => s.cities!.reduce((v, x) => v + (s.owner[x.cell] === p ? (x.b.factory ?? 0) + (x.b.university ?? 0) : 0), 0), before = lvl();
  finish(s, p, 'start');
  expect(lvl()).toBe(before + 2);
  finish(s, p, 'envoys');
  const b = brotherOf(s, p), r = relation(s, p, b);
  finish(s, p, 'brother');
  expect(relation(s, p, b)).toBeGreaterThan(r);
});
it('Krieg beschleunigt Stärke und bremst Wohlstand; beim Wechsel bleibt der Fortschritt', () => {
  const { s, p } = start('POL');
  applyCommand(s, p, { t: 'nation', id: 'start' });
  for (let d = 0; d < 20; d++) nationStep(s);
  expect(nationDays(s, 'start')).toBe(NATION_DAYS[1] - 20);
  expect(nationCounsel(s)).toBeNull();
  expect(applyCommand(s, p, { t: 'declareWar', target: s.countries.findIndex((c) => c.tag === 'ITA') })).toBe(true);
  expect(nationDays(s, 'start')).toBeGreaterThan(NATION_DAYS[1] - 20);
  expect(nationDays(s, 'will')).toBeLessThan(NATION_DAYS[1]);
  const x = nationCounsel(s)!;
  expect(NATION.find((y) => y.id === x)!.branch).not.toBe('wealth');
  expect(applyCommand(s, p, { t: 'nation', id: x })).toBe(true);
  expect(s.nation!.part!.start).toBe(20);
});
it('Der Minister führt den Weg erst weiter, wenn der Spieler ihn begonnen hat', () => {
  const { s, p } = start('DEU');
  applyCommand(s, p, { t: 'deputy', area: 'home', on: true });
  for (let d = 0; d < 30; d++) tick(s);
  expect(s.nation).toBeUndefined();
  finish(s, p, 'envoys');
  for (let d = 0; d < 20; d++) tick(s);
  expect(s.nation!.cur).toBeDefined();
}, 30000);
it('Zu jedem Schritt gibt es Namen und Wirkung in beiden Sprachen', () => {
  initI18n();
  for (const l of ['de', 'en'] as const) { setLang(l); for (const x of NATION) for (const key of ['nw_' + x.id, ...(x.gift ? ['nw_g_' + x.gift] : [])]) expect(t(key)).not.toBe(key); }
  setLang('de');
});
