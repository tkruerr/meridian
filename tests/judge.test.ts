// Der Weltrichter: Zeugen, Urteil, Wahrheit, Umschlag
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, judgeAdvice, judgeFalse, judgeFx, openJudge, judgeOpen, judgeSays, judgeStep, loadGame, relation, saveGame, tick, JDG_HEAR, JDG_RANKS, type JudgeAct } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(rd('modern'), rd('modern-extras'));
function start(tag = 'PRT', n = 0) {
  const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === tag));
  tick(s); s.day = 60; delete s.asked; delete s.judge; judgeStep(s); s.judge!.n = n; s.events = [];
  return { s, p };
}
type Game = ReturnType<typeof start>;
const act = (x: Game, a: JudgeAct, at = 0) => applyCommand(x.s, x.p, { t: 'judge', act: a, at });
const run = (x: Game, days = 700) => { for (let i = 0; i < days && !judgeOpen(x.s); i++) { x.s.day++; judgeStep(x.s); } };
it('Zwei Zeugen, dann das Urteil: Wer richtig liegt, versöhnt die beiden und wird berühmt', () => {
  const x = start(); run(x);
  const j = x.s.judge!;
  expect(j.voices).toHaveLength(4); expect(new Set(j.voices).size).toBe(4);
  for (let i = 0; i < JDG_HEAR; i++) expect(act(x, 'hear', i)).toBe(true);
  expect(act(x, 'hear', 3)).toBe(false);
  const [a, b] = [j.a!, j.b!], right = [a, b][j.truth!], peace = relation(x.s, a, b), mine = relation(x.s, x.p, right);
  expect(act(x, j.truth ? 'b' : 'a')).toBe(true); expect(judgeOpen(x.s)).toBe(false); run(x);
  expect(x.s.judge!.out).toBe('right'); expect(x.s.judge!.wise).toBe(1);
  expect(relation(x.s, a, b)).toBeGreaterThan(peace); expect(relation(x.s, x.p, right)).toBeGreaterThan(mine);
  expect(act(x, 'ok')).toBe(true); expect(judgeOpen(x.s)).toBe(false);
});
it('Ein Fehlurteil entzweit sie, halbe-halbe bleibt ruhig', () => {
  const x = start(); run(x); const j = x.s.judge!, [a, b] = [j.a!, j.b!], was = relation(x.s, a, b);
  act(x, j.truth ? 'a' : 'b'); run(x); expect(x.s.judge!.out).toBe('wrong'); expect(relation(x.s, a, b)).toBeLessThan(was);
  const y = start(); run(y); act(y, 'split'); run(y); expect(y.s.judge!.out).toBe('split'); expect(y.s.judge!.wise).toBe(0);
});
it('Verwandte lügen für ihre Seite, verlässliche Zeugen haben meistens recht', () => {
  let ok = 0, all = 0, bribes = 0;
  for (const tag of ['PRT', 'JPN', 'BRA', 'KEN']) for (let n = 0; n < 40; n++) {
    const x = start(tag, n); run(x); const j = x.s.judge!;
    j.voices!.forEach((v, i) => { if (v === 'kinA') expect(judgeSays(x.s, i)).toBe(0); if (v === 'kinB') expect(judgeSays(x.s, i)).toBe(1); });
    if (j.bribe !== undefined) bribes++;
    for (let i = 0; i < 4 && x.s.judge!.card === 'case'; i++) { const [a, at] = judgeAdvice(x.s); expect(act(x, a, at)).toBe(true); }
    all++; if (x.s.judge!.verdict === x.s.judge!.truth) ok++;
  }
  expect(ok / all).toBeGreaterThan(0.78); expect(ok / all).toBeLessThan(0.97); expect(bribes / all).toBeGreaterThan(0.25);
}, 60000);
it('Der Umschlag bringt Gold, aber keinen Ruhm, und Ruhm hilft dem Land', () => {
  let n = 0, x = start('PRT', n); run(x); while (x.s.judge!.bribe === undefined) { x = start('PRT', ++n); run(x); }
  x.s.judge!.wise = JDG_RANKS[0].from; expect(judgeFx(x.s)).toEqual(JDG_RANKS[0].fx);
  const gold = x.s.countries[x.p].treasury; expect(act(x, 'take')).toBe(true); expect(x.s.countries[x.p].treasury).toBeGreaterThan(gold);
  expect(loadGame(saveGame(x.s)).judge).toEqual(x.s.judge);
  run(x); expect(x.s.judge!.wise).toBeLessThanOrEqual(JDG_RANKS[0].from);
});

it('Übung: Der Fall beginnt sofort, und wer dem Unverdächtigen glaubt, liegt immer richtig', () => {
  let wrong = 0; for (let seed = 0; seed < 60; seed++) { const x = start(); expect(openJudge(x.s, seed)).toBe(true); const j = x.s.judge!; expect(judgeOpen(x.s)).toBe(true); act(x, 'hear', seed % 4); const off = judgeFalse(x.s, seed % 4), says = judgeSays(x.s, seed % 4); if (off) wrong++; expect(off ? 1 - says : says).toBe(j.truth); }
  expect(wrong).toBeGreaterThan(8); expect(wrong).toBeLessThan(40);
});
