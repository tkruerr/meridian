import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { answerMail, applyCommand, createGame, loadGame, MAIL_ANSWERS, MAIL_GAP, MAIL_KEEP, MAIL_OPEN, MAIL_TASTE, MAIL_TONES, mailOpen, postStep, relation, saveGame, styleOf, tick, type GameState } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { deFront, enFront } from '../src/ui/i18n-front';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const sc = buildScenario(rd('modern'), rd('modern-extras'));
function game() {
  const s = createGame(sc, 3), tag = (t: string) => s.countries.findIndex((c) => c.tag === t);
  s.player = tag('DEU');
  postStep(s); s.mail!.next = 0; s.events.length = 0;
  return { s, p: s.player, tag };
}
const war = (s: GameState, p: number, foe: number) => { declareWar(s, p, foe); postStep(s); };
describe('Post der Mächte', () => {
  it('Ein Krieg bringt genau einen Brief, der nicht vom Gegner kommt', () => {
    const { s, p, tag } = game();
    war(s, p, tag('DNK') < 0 ? tag('DN1') : tag('DNK'));
    expect(mailOpen(s)).toHaveLength(1);
    const l = mailOpen(s)[0];
    expect(l.why).toBe('war'); expect(l.c).not.toBe(l.about); expect(l.c).not.toBe(p);
    expect(s.mail!.next).toBe(s.day + MAIL_GAP);
    postStep(s);
    expect(s.mail!.list).toHaveLength(1);
  });
  it('Die Antwort wirkt je nach Wesen und nur einmal', () => {
    for (const ans of MAIL_ANSWERS) {
      const { s, p, tag } = game();
      war(s, p, tag('AUT'));
      const l = mailOpen(s)[0], before = relation(s, l.c, p);
      expect(applyCommand(s, p, { t: 'mail', id: l.id, ans })).toBe(true);
      expect(relation(s, l.c, p)).toBeCloseTo(Math.max(-100, Math.min(100, before + MAIL_TASTE[styleOf(s, l.c)][ans])), 5);
      expect(answerMail(s, l.id, ans)).toBe(false);
      expect(mailOpen(s)).toHaveLength(0);
    }
  });
  it('Fremde Länder können nicht für dich antworten, alte Briefe verfallen', () => {
    const { s, p, tag } = game();
    war(s, p, tag('AUT'));
    const l = mailOpen(s)[0];
    expect(applyCommand(s, l.c, { t: 'mail', id: l.id, ans: 'warm' })).toBe(false);
    s.day += MAIL_OPEN + 1;
    expect(answerMail(s, l.id, 'warm')).toBe(false);
  });
  it('Jeder Brief und jede Antwort hat einen Text in beiden Sprachen', () => {
    for (const d of [deFront, enFront] as Record<string, string>[]) {
      for (const [w, tones] of Object.entries(MAIL_TONES)) for (const x of tones) expect(d[`ml_${w}_${x}`], w + x).toBeTruthy();
      for (const w of ['weak', 'rich', 'rise', 'chat'] as const) for (const x of MAIL_TONES[w]) for (const n of [2, 3]) expect(d[`ml_${w}_${x}_${n}`], w + x + n).toBeTruthy();
      for (const st of Object.keys(MAIL_TASTE)) for (const k of ['hint', 're_good', 're_bad']) expect(d[`ml_${k}_${st}`], k + st).toBeTruthy();
    }
  });
  it('Post übersteht Speichern und ein Jahr Spiel', () => {
    const { s, p, tag } = game();
    war(s, p, tag('AUT'));
    for (let i = 0; i < 365; i++) tick(s);
    expect(s.mail!.list.length).toBeLessThanOrEqual(MAIL_KEEP);
    expect(loadGame(saveGame(s)).mail).toEqual(s.mail);
  });
});
