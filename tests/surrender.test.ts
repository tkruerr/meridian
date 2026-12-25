// Kapitulation: sich dem Sieger unterwerfen, statt ausgelöscht zu werden.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, createGame, loadGame, saveGame, yieldBlock } from '../src/sim';
import { openWar } from '../src/sim/diplomacy';
import { updateGeography, updateStats } from '../src/sim/state';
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
it('jeder Ablehnungsgrund hat einen Text', () => {
  for (const d of [deBots, enBots] as Record<string, string>[]) for (const k of ['early', 'size', 'score', 'greedy']) expect(d['yieldNo_' + k]).toBeTruthy();
});
