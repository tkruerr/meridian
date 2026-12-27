import { expect, it } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, tick } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { ADV_GAPS, ASK_GAPS, adventure, festive, quiet, weighty, WAR_BACK, WAR_EASE, WAR_PACE, WAR_TALES } from '../src/sim/pace';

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
  expect(days.length).toBeGreaterThan(4); // zehn Welten: 5 bis 8
  for (let i = 1; i < days.length; i++) expect(days[i] - days[i - 1]).toBeGreaterThanOrEqual(ASK_GAPS[1]);
}, 60000);

it('Der Spieler stellt ein, wie oft er gefragt wird', () => {
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3);
  s.day = 100;
  s.asked = 85;
  expect(quiet(s)).toBe(false);
  s.settings.asks = 2;
  expect(quiet(s)).toBe(true);
  s.asked = 70;
  s.settings.asks = 0;
  expect(quiet(s)).toBe(false);
  delete s.settings.asks;
  expect(quiet(s)).toBe(true);
});

it('Kleine Abenteuer kommen im Frieden regelmäßig und halten Abstand', () => {
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 8), p = (s.player = s.countries.findIndex((c) => c.tag === 'CAN')), KINDS = ['kick', 'feast', 'outage', 'blaze', 'band', 'fake', 'rat', 'lion', 'balloon', 'shred', 'coon', 'boat', 'cogs', 'dog', 'sock', 'lamp', 'quest', 'sweep', 'coin', 'four', 'floe', 'curl', 'quiz', 'raft', 'glyph', 'mole', 'bike', 'fair', 'cave', 'dud', 'praline', 'pancake', 'snowball', 'heist', 'penpal', 'sheep', 'circus', 'barter', 'prank', 'incog', 'movie', 'dive', 'magic', 'cake', 'zodiac', 'shadow', 'tower', 'parcel', 'tug', 'angling', 'passes', 'atlas', 'marbles', 'suitcase', 'fireworks', 'soapbox', 'geese', 'canteen', 'rope', 'golf', 'roof', 'conga'], days: number[] = [], seen = new Set<string>();
  while (s.day < 560) {
    tick(s);
    for (const e of s.events) if (KINDS.includes(e.type) && 'how' in e && e.how === 'start') { days.push(s.day); seen.add(e.type); }
    if (s.dilemma) applyCommand(s, p, { t: 'dilemma', opt: 1 });
    if (s.showdown) applyCommand(s, p, { t: 'showdown', act: 'yield' });
  }
  expect(days.length).toBeGreaterThanOrEqual(6); expect(seen.size).toBe(days.length); // nichts doppelt, solange Neues wartet
  expect(days[0]).toBeLessThan(60);
  for (let i = 1; i < days.length; i++) expect(days[i] - days[i - 1]).toBeGreaterThanOrEqual(ADV_GAPS[1]);
}, 60000);

it('In jeder Partie kommen andere Abenteuer zuerst, und spätestens nach vier Wochen darf jedes', () => {
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 1), ids = ['kick', 'quest', 'quiz', 'coon', 'four', 'cogs', 'raft', 'floe'], firsts = new Set<string>();
  s.player = s.countries.findIndex((c) => c.tag === 'DEU'); s.day = 200; delete s.asked; s.events.length = 0;
  for (let k = 1; k <= 12; k++) {
    s.relSeed = k; let first = '';
    for (let d = 0; d < 28 && !first; d++) { s.adventure = 200 - ADV_GAPS[1] - d; first = ids.find((id) => adventure(s, id)) ?? ''; }
    expect(first).not.toBe(''); firsts.add(first);
    s.adventure = 200 - ADV_GAPS[1] - 28; for (const id of ids) expect(adventure(s, id)).toBe(true);
    s.adventure = 200 - ADV_GAPS[1] + 1; for (const id of ids) expect(adventure(s, id)).toBe(false);
  }
  expect(firsts.size).toBeGreaterThan(3);
});

it('Im Krieg haben Kriegsabenteuer Vorrang, sonst kämen sie nie dran', () => {
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 1), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')); s.day = 200; s.events.length = 0; delete s.asked;
  const first = (id: string, from: number): number => { for (let d = from; d < from + 200; d++) { s.day = d; if (adventure(s, id)) return d; } return Infinity; };
  s.adventure = 190; expect(first('coon', 200)).toBeGreaterThanOrEqual(190 + ADV_GAPS[1]); s.day = 200; declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); s.events.length = 0; delete s.asked;
  const war = WAR_TALES.map((id) => first(id, 200)); for (const d of war) { expect(d).toBeGreaterThanOrEqual(Math.max(190 + ADV_GAPS[1] * WAR_PACE, 200 + WAR_EASE)); expect(d).toBeLessThan(first('coon', 200)); } expect(first('coon', 200)).toBeGreaterThanOrEqual(190 + ADV_GAPS[1] + WAR_BACK); expect(new Set(war).size).toBeGreaterThan(2);
});

it('Eine andere Frage im Weg macht nicht alle Abenteuer auf einmal frei, und Feste gibt es nicht jedes Jahr', () => {
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 1); s.player = s.countries.findIndex((c) => c.tag === 'DEU'); s.events.length = 0; s.adventure = 100;
  const ids = Array.from({ length: 60 }, (_, i) => `x${i}`), open = (): number => ids.filter((id) => adventure(s, id)).length; s.day = 100 + ADV_GAPS[1] + 25; delete s.asked;
  const all = open(); s.asked = s.day - ASK_GAPS[1] * 0.7; const held = open(); expect(held).toBeGreaterThan(5); expect(held).toBeLessThan(all / 2); expect(all).toBeGreaterThan(50);
  let n = 0; for (let k = 0; k < 200; k++) { s.relSeed = k * 991; if (festive(s, 'egg')) n++; } expect(n).toBeGreaterThan(70); expect(n).toBeLessThan(130); delete s.relSeed; expect(festive(s, 'egg')).toBe(true);
});

it('Große Entscheidungen kommen auch dann, wenn dauernd kleine Abenteuer dazwischenfunken', () => {
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 6), p = (s.player = s.countries.findIndex((c) => c.tag === 'NZL' || c.tag === 'NZ1'));
  let n = 0; const YEARS = 3;
  while (s.day < YEARS * 365) { tick(s); if (s.events.some((e) => e.type === 'dilemma')) n++; if (s.dilemma) applyCommand(s, p, { t: 'dilemma', opt: 1 }); }
  expect(n).toBeGreaterThanOrEqual(6); // vorher 0,7 im Jahr, jetzt gut drei
}, 60000);
it('Eine große Frage wartet nur halb so lange, hält aber Abstand zur letzten großen', () => {
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3); s.day = 100; s.asked = 88;
  expect(quiet(s)).toBe(false); expect(weighty(s)).toBe(true);
  s.bigAsk = 88; expect(weighty(s)).toBe(false); s.bigAsk = 80; expect(weighty(s)).toBe(true); s.asked = 95; expect(weighty(s)).toBe(false);
});
