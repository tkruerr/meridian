// Baupläne: Technologiewissen kaufen und verkaufen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, PRINT_SHARE, PRINT_WAIT, printBlock, printBuyers, printOffers, printPrice, saveGame, scholarCost, TECHS, type GameState } from '../src/sim';
import { addRelation, relation } from '../src/sim/diplomacy';
import { botPrint, PRINT_CAP } from '../src/sim/blueprint';
import { grantTech, setResearch, techCost } from '../src/sim/tech';
import { declareWar } from '../src/sim/actions';
import { updateStats } from '../src/sim/state';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const T = TECHS.find((x) => !x.need.length)!.id;
function start(): { s: GameState; p: number; f: number } {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), f = s.countries.findIndex((c) => c.tag === 'FR1');
  updateStats(s);
  for (const k of s.countries) { k.techs = []; delete k.research; }
  s.countries[p].treasury = s.countries[f].treasury = 1e4;
  addRelation(s, p, f, 50 - relation(s, p, f));
  return { s, p, f };
}
it('Ein gekaufter Plan nimmt 40 % der Forschung ab, kostet Gold und gilt nur einmal', () => {
  const { s, p, f } = start(), k = s.countries[p];
  s.countries[f].techs = [T];
  const gold = k.treasury, price = printPrice(s, f, p, T), other = s.countries[f].treasury, rel = relation(s, p, f);
  expect(printOffers(s).map((x) => [x.from, x.id])).toEqual([[f, T]]);
  expect(applyCommand(s, p, { t: 'print', target: f, id: T, sell: false })).toBe(true);
  expect(gold - k.treasury).toBeCloseTo(price);
  expect(s.countries[f].treasury - other).toBeCloseTo(price);
  expect(relation(s, p, f)).toBeGreaterThan(rel);
  expect(s.events.some((e) => e.type === 'print' && e.to === p && e.tech === T)).toBe(true);
  expect(applyCommand(s, p, { t: 'print', target: f, id: T, sell: false })).toBe(false);
  expect(loadGame(saveGame(s)).countries[p].prints).toEqual([T]);
  setResearch(s, p, T);
  expect(k.research!.left).toBeCloseTo(techCost(s, T) * (1 - PRINT_SHARE));
  grantTech(s, p, T);
  expect(k.prints).toBeUndefined();
});
it('Wer schon daran forscht, kommt sofort voran, aber zahlt nie für mehr, als noch fehlt', () => {
  const { s, p, f } = start(), k = s.countries[p];
  s.countries[f].techs = [T];
  setResearch(s, p, T);
  const full = printPrice(s, f, p, T), left = k.research!.left;
  k.research!.left = 1;
  expect(printPrice(s, f, p, T)).toBeLessThan(full * 0.1);
  k.research!.left = left;
  applyCommand(s, p, { t: 'print', target: f, id: T, sell: false });
  expect(k.research!.left).toBeCloseTo(left - k.research!.total * PRINT_SHARE);
});
it('Verkaufen bringt höchstens 15 Tage Einkommen, danach ist Pause', () => {
  const { s, p, f } = start(), k = s.countries[p], gold = k.treasury;
  k.techs = TECHS.filter((x) => !x.need.length).slice(0, 2).map((x) => x.id);
  expect(printBuyers(s).some((x) => x.to === f)).toBe(true);
  expect(applyCommand(s, p, { t: 'print', target: f, id: k.techs[0], sell: true })).toBe(true);
  expect(k.treasury).toBeGreaterThan(gold);
  expect(k.treasury - gold).toBeLessThanOrEqual(PRINT_CAP * s.stats[p].income + 1e-9);
  expect(printBlock(s, p, f, k.techs[1])).toBe('wait');
  s.day += PRINT_WAIT;
  expect(printBlock(s, p, f, k.techs[1])).toBe('');
});
it('Fremde, Feinde und Unwissende verkaufen nichts, und nur der Spieler darf befehlen', () => {
  const { s, p, f } = start();
  expect(printBlock(s, f, p, T)).toBe('tech');
  s.countries[f].techs = [T];
  expect(applyCommand(s, f, { t: 'print', target: p, id: T, sell: true })).toBe(false);
  addRelation(s, p, f, -relation(s, p, f));
  expect(printBlock(s, f, p, T)).toBe('relation');
  expect(declareWar(s, p, f)).toBe(true);
  expect(printBlock(s, f, p, T)).toBe('war');
});
it('Im Forschungsbund kostet ein Plan die Hälfte', () => {
  const { s, p, f } = start();
  s.countries[f].techs = [T];
  s.scholar = { by: f, since: s.day, got: 0, next: 0 };
  const mate = printPrice(s, f, p, T);
  // Der Bund forscht auch schneller, deshalb spart der Plan weniger Tage
  delete s.scholar;
  expect(mate).toBeLessThan(printPrice(s, f, p, T) / 2);
  expect(scholarCost(s)).toBeGreaterThan(0);
});
it('Reiche Bots kaufen den Plan für ihr laufendes Fach, arme nicht', () => {
  const run = (gold: number) => {
    const { s, p, f } = start(), g = s.countries.findIndex((c) => c.tag === 'ITA');
    s.countries[g].techs = [T]; addRelation(s, f, g, 60 - relation(s, f, g));
    setResearch(s, f, T); s.countries[f].treasury = gold;
    s.day = 360 - ((f * 11) % 360) + 360; s.events = [];
    botPrint(s, f);
    expect(s.events).toEqual([]); // geht den Spieler nichts an
    return [s.countries[f].prints, p >= 0];
  };
  expect(run(1e5)[0]).toEqual([T]);
  expect(run(1)[0]).toBeUndefined();
});
