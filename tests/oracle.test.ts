// Tipprunde: Fragen, Punkte, Joker, Siegerehrung und Wunsch.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, ORACLE_ASK, ORACLE_DAYS, ORACLE_LAUGH, ORACLE_SEASON, ORACLE_TIPS, ORACLE_WISH, oracleAsk, oracleBest, oracleDone, oracleGold, oracleNews, oracleOpen, oracleResult, oracleStep, relation, ideaNeighbors, saveGame, tick, type OracleQ } from '../src/sim';
import { declareWar } from '../src/sim/actions';
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
function start() { const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'POL')); tick(s); s.events = []; oracleStep(s); return { s, p, k: s.countries[p], x: s.oracle!, id: (t: string) => s.countries.findIndex((c) => c.tag === t) }; }
const next = (s: ReturnType<typeof start>['s']) => { s.day = Math.max(s.day, s.oracle!.next); delete s.asked; s.events = []; oracleStep(s); };

it('Alle paar Wochen eine Frage mit drei Tipps; der eigene zählt nur in der Frist', () => {
  const { s, p, x } = start(); next(s); const q = oracleAsk(s)!; expect(oracleOpen(s)).toBe(true); expect(s.events).toContainEqual({ type: 'oracle', how: 'ask' }); expect(q.tips.every((t) => ORACLE_TIPS[q.kind].includes(t))).toBe(true); expect(loadGame(saveGame(s)).oracle).toEqual(x);
  const twin = { ...s, day: s.day + ORACLE_ASK, oracle: structuredClone(x) }; expect(oracleOpen(twin)).toBe(false); expect(applyCommand(twin, p, { t: 'oracle', tip: q.tips[0] })).toBe(false);
  expect(applyCommand(s, p, { t: 'oracle', tip: q.kind === 'war' ? 'yes' : 'peace' })).toBe(false); expect(applyCommand(s, p, { t: 'oracle', tip: q.tips[0], joker: true })).toBe(true); expect([q.me, q.joker, x.joker]).toEqual([q.tips[0], true, true]); expect(oracleOpen(s)).toBe(false);
  next(s); expect(applyCommand(s, p, { t: 'oracle', tip: oracleAsk(s)!.tips[0], joker: true })).toBe(false); // nur ein Joker je Runde
});
it('Richtig ist ein Punkt und einer je Irrtum der anderen, mit Joker doppelt', () => {
  const { s, x } = start(), q: OracleQ = { kind: 'news', n: 0, ask: 0, due: s.day, tips: ['no', 'yes', 'yes'], me: 'no', joker: true }; x.q = [q]; oracleNews(s);
  expect(q.got).toBe('no'); expect(x.pts).toEqual([6, 3, 0, 0]); expect(s.events).toContainEqual({ type: 'oracle', how: 'right', n: 6 }); oracleNews(s); expect(x.pts).toEqual([6, 3, 0, 0]);
});
it('Ein neuer Krieg auf dem Kontinent, ein gefallenes Land und ein Friede entscheiden die Fragen', () => {
  const { s, x, id } = start(), a = id('ESP'), b = id('PRT'); s.alliances = []; s.leagues = []; s.truces = []; x.q = [{ kind: 'news', n: 0, ask: 0, due: s.day + ORACLE_DAYS, tips: ['no', 'no', 'yes'] }]; declareWar(s, a, b); oracleNews(s); expect(x.q[0].n).toBe(1); expect(oracleResult(s, x.q[0])).toBe('yes');
  const war: OracleQ = { kind: 'war', a, b, ask: 0, due: 0, tips: ['b', 'a', 'a'] }; s.wars[0].takenA = 40; expect(oracleResult(s, war)).toBe('a'); s.wars[0].takenA = 0; s.wars[0].takenB = 40; expect(oracleResult(s, war)).toBe('b'); s.wars = []; expect(oracleResult(s, war)).toBe('peace');
  const city: OracleQ = { kind: 'city', a, b, cell: s.countries[b].capital, ask: 0, due: 0, tips: ['no', 'no', 'yes'] }; expect(oracleResult(s, city)).toBe('no'); s.owner[city.cell!] = a; expect(oracleResult(s, city)).toBe('yes'); s.countries[b].alive = false; expect(oracleResult(s, war)).toBe('a'); expect(oracleResult(s, { ...war, kind: 'rich' })).toBeNull();
});
it('Nach sechs Fragen darf sich der Sieger etwas wünschen, der Verlierer trägt den Gänsehut', () => {
  const { s, p, k, x } = start(), end = (pts: number[]) => { x.asked = ORACLE_SEASON; x.q = [{ kind: 'news', n: 0, ask: 0, due: 0, tips: ['no', 'no', 'yes'], me: 'no', got: 'no' }]; x.pts = pts; delete s.asked; oracleStep(s); };
  end([4, 4, 1, 0]); expect(oracleDone(s)).toBe(true); expect(oracleBest(s)).toBe('me'); const gold = k.treasury, v = oracleGold(s); expect(applyCommand(s, p, { t: 'oracleWish', who: 'emil' })).toBe(true); expect(k.treasury).toBe(gold + v); expect([x.cups, x.season, x.pts, x.q]).toEqual([1, 2, [0, 0, 0, 0], []]);
  end([9, 0, 0, 0]); const c = ideaNeighbors(s)[0], r = relation(s, p, c); applyCommand(s, p, { t: 'oracleWish', who: 'mara' }); expect(relation(s, p, c)).toBe(r + ORACLE_WISH.mara);
  end([1, 0, 0, 5]); expect(applyCommand(s, p, { t: 'oracleWish', who: 'mara' })).toBe(false); k.stab = 50; expect(applyCommand(s, p, { t: 'oracleWish', who: 'otto' })).toBe(true); expect([k.stab, x.cups]).toEqual([50 + ORACLE_LAUGH, 2]);
});
