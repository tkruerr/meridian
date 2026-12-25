// Kapitulation: sich dem Sieger unterwerfen, statt ausgelöscht zu werden.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, createGame, loadGame, tick, saveGame, yieldBlock } from '../src/sim';
import { openWar } from '../src/sim/diplomacy';
import { updateGeography, updateStats } from '../src/sim/state';
import { aiDiplomacy, offerDue, vassalLoyalty } from '../src/sim/ai-diplomacy';
import { vassalize } from '../src/sim/actions';
import { aiSurrender, yieldStep } from '../src/sim/surrender';
import { deBots, enBots } from '../src/ui/i18n-bots';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
/** Litauen gegen Polen; Polen hält auf Wunsch das meiste Kernland von Litauen. */
function setup(player: string, lost: boolean) {
  const s = createGame(scn, 5, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), ltu = id('LTU'), pol = id('POL');
  s.player = id(player); s.truces = []; s.alliances = []; s.guarantees = []; s.leagues = [];
  openWar(s, pol, ltu);
  const w = s.wars[0]; w.start = s.day - 40;
  if (lost) {
    s.armies = s.armies.filter((a) => a.owner !== ltu);
    for (const i of s.landCells) if (s.owner[i] === ltu && i !== s.countries[ltu].capital) { s.owner[i] = pol; w[w.a === pol ? 'takenA' : 'takenB']++; }
    updateStats(s); updateGeography(s);
  }
  return { s, ltu, pol, w };
}

it('der Verlierer wird Vasall und bekommt sein Kernland zurück', () => {
  const { s, ltu, pol } = setup('LTU', true), core = s.landCells.filter((i) => s.core[i] === ltu).length;
  expect(s.stats[ltu].cells).toBeLessThan(core);
  expect(yieldBlock(s, ltu, pol)).toBe('');
  expect(applyCommand(s, ltu, { t: 'surrender', target: pol })).toBe(true);
  expect(atWar(s, ltu, pol)).toBe(false);
  expect(s.countries[ltu].overlord).toBe(pol);
  expect(s.landCells.filter((i) => s.owner[i] === ltu).length).toBe(core);
});
it('nennt den Grund, wenn der Sieger ablehnt', () => {
  const a = setup('LTU', true);
  a.w.start = a.s.day - 5;
  expect(yieldBlock(a.s, a.ltu, a.pol)).toBe('early');
  a.w.start = a.s.day - 40; a.s.countries[a.pol].rival = a.ltu;
  expect(yieldBlock(a.s, a.ltu, a.pol)).toBe('greedy');
  expect(applyCommand(a.s, a.ltu, { t: 'surrender', target: a.pol })).toBe(false);
  const b = setup('POL', false);
  expect(yieldBlock(b.s, b.pol, b.ltu)).toBe('size');
});
it('geschlagene Bots fragen den Spieler, die Antwort entscheidet, Schweigen heißt weiterkämpfen', () => {
  const { s, ltu, pol } = setup('POL', true);
  aiSurrender(s, ltu);
  expect(s.yieldAsk?.from).toBe(ltu);
  const yes = loadGame(saveGame(s)), late = loadGame(saveGame(s));
  expect(applyCommand(yes, pol, { t: 'answerYield', yes: true })).toBe(true);
  expect(yes.countries[ltu].overlord).toBe(pol);
  late.day += 20; yieldStep(late);
  expect(late.yieldAsk).toBeUndefined();
  expect(atWar(late, ltu, pol)).toBe(true);
  aiSurrender(late, ltu);
  expect(late.yieldAsk).toBeUndefined(); // nicht gleich wieder fragen
});
it('ein überlegener Gegner fordert vom Spieler schon nach einem Monat die Unterwerfung', () => {
  const { s, ltu, pol, w } = setup('LTU', true);
  w.lastOffer = w.start = s.day;
  expect(offerDue(s, w, ltu, 30, 40)).toBe(false);
  s.day += 30;
  expect(offerDue(s, w, ltu, 30, 40)).toBe(true);
  aiDiplomacy(s, pol);
  expect(s.events.some((e) => e.type === 'vassalDemand' && e.from === pol && e.to === ltu)).toBe(true);
  s.day += 40;
  expect(offerDue(s, w, ltu, 30, 40)).toBe(false); // danach höchstens alle halbe Jahre
});
it('jeder Ablehnungsgrund hat einen Text', () => {
  for (const d of [deBots, enBots] as Record<string, string>[]) for (const k of ['early', 'size', 'score', 'greedy']) expect(d['yieldNo_' + k]).toBeTruthy();
});
it('unzufriedene Vasallen stehen gemeinsam auf, zufriedene nicht', () => {
  const { s, ltu, pol } = setup('PRT', false), n = s.countries.length, id = (x: string) => s.countries.findIndex((c) => c.tag === x), lva = id('LVA'), est = id('EST');
  s.wars = []; s.warMatrix.fill(0);
  const rel = (v: number, r: number) => { s.relations[v * n + pol] = s.relations[pol * n + v] = r; };
  for (const v of [ltu, lva, est]) { vassalize(s, v, pol); rel(v, 50); }
  rel(ltu, -50);
  const alone = vassalLoyalty(s, ltu).ratio;
  rel(lva, -50);
  expect(vassalLoyalty(s, ltu).ratio).toBeGreaterThan(alone);
  expect(vassalLoyalty(s, est).state).toBe('loyal');
  s.armies = s.armies.filter((a) => a.owner !== pol); s.countries[pol].manpower = 0;
  updateStats(s);
  for (let d = 0; d < 1000 && s.countries[ltu].overlord === pol; d++) { rel(ltu, -50); rel(lva, -50); rel(est, 50); tick(s); }
  expect(s.countries[ltu].overlord).toBe(-1);
  expect(s.countries[lva].overlord).toBe(-1);
  expect(s.countries[est].overlord).toBe(pol);
}, 60000);
