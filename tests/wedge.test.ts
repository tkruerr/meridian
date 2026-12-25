// Krieg an mehreren Fronten: einen Gegner aus dem Bündnis brechen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { aiAcceptsPeace, applyCommand, atWar, blowNeed, createGame, EAGER_DAYS, hasTruce, loadGame, RUMOR_DAYS, rumorChance, saveGame, treatyBudget, wedgeCost, wedgeOpen, type GameState, type WedgeAct } from '../src/sim';
import { declareWar } from '../src/sim/actions';
import { noteBattle } from '../src/sim/aftermath';
import { wedgeStep } from '../src/sim/wedge';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
/** Russland und Bulgarien greifen die Türkei an. */
function setup(): { s: GameState; p: number; f: number; l: number } {
  const s = createGame(scn, 4), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('TUR')), f = id('BGR'), l = id('RUS');
  s.alliances = [{ a: f, b: l, since: 0 }];
  s.countries[p].treasury = 1e4;
  declareWar(s, l, p);
  declareWar(s, f, p);
  s.day = 14;
  // Kräfte festhalten, damit der Test nicht von den Startheeren abhängt
  s.stats[p].armyStrength = 80000; s.stats[l].armyStrength = 120000; s.stats[f].armyStrength = 70000;
  wedgeStep(s);
  return { s, p, f, l };
}
const go = (act: WedgeAct) => { const g = setup(); expect(applyCommand(g.s, g.p, { t: 'wedge', act })).toBe(true); return g; };
it('Fragt nach dem unwilligen Gegner, nicht nach dem stärksten, und nicht bei nur einem Krieg', () => {
  const { s, f, l } = setup();
  expect(s.wedge).toMatchObject({ foe: f, lead: l });
  expect(loadGame(saveGame(s)).wedge).toMatchObject({ foe: f, lead: l });
  delete s.wedge; delete s.wedgeNext;
  s.wars = s.wars.filter((w) => w.a !== f);
  const again = loadGame(saveGame(s));
  again.day = 34;
  wedgeStep(again);
  expect(again.wedge).toBeUndefined();
});
it('Gold beendet den Krieg mit ihm sofort', () => {
  const v = (() => { const g = setup(); return wedgeCost(g.s, 'buy'); })(), { s, p, f, l } = go('buy');
  expect(s.countries[p].treasury).toBeCloseTo(1e4 - v);
  expect([atWar(s, p, f), atWar(s, p, l), hasTruce(s, p, f)]).toEqual([false, true, true]);
  const poor = setup();
  poor.s.countries[p].treasury = 0;
  expect(applyCommand(poor.s, p, { t: 'wedge', act: 'buy' })).toBe(false);
  expect(applyCommand(poor.s, p, { t: 'wedge', act: 'blow' })).toBe(true);
});
it('Gerüchte wirken nach einem Monat, oder sie verärgern', () => {
  for (const odds of [1, 0]) {
    const { s, p, f, l } = go('rumor');
    expect(s.wedge!.odds).toBe(rumorChance(s));
    s.wedge!.odds = odds;
    s.day += RUMOR_DAYS;
    wedgeStep(s);
    expect(s.wedge).toBeUndefined();
    expect(atWar(s, p, f)).toBe(!odds);
    expect(s.alliances.some((x) => x.a === f && x.b === l)).toBe(!odds);
  }
});
it('Genug gewonnene Schlachten treiben ihn aus dem Krieg, sonst sinkt die Stabilität', () => {
  const { s, p, f } = go('blow'), need = s.wedge!.need!;
  for (let i = 0; i < need; i++) { expect(atWar(s, p, f)).toBe(true); noteBattle(s, p, f); wedgeStep(s); }
  expect(atWar(s, p, f)).toBe(false);
  const g = go('blow'), before = g.s.countries[p].stab ?? 0;
  expect(blowNeed(setup().s)).toBe(3);
  g.s.day = g.s.wedge!.until;
  wedgeStep(g.s);
  expect(g.s.wedge).toBeUndefined();
  expect(g.s.countries[p].stab ?? 0).toBeLessThan(before);
});
it('Schweigen lässt die Frage verfallen, Weiterkämpfen schließt sie', () => {
  const { s, p } = setup();
  s.day = s.wedge!.until;
  wedgeStep(s);
  expect(s.wedge).toBeUndefined();
  const g = setup();
  expect(applyCommand(g.s, p, { t: 'wedge', act: 'none' })).toBe(true);
  expect(wedgeOpen(g.s)).toBe(false);
});
it('Wer gerade angegriffen hat, geht nicht am nächsten Tag kostenlos heim', () => {
  const { s, p, f, l } = setup();
  s.day = 1;
  expect(aiAcceptsPeace(s, f, p)).toBe(false);
  expect(treatyBudget(s, p, f)).toBeLessThan(-5);
  s.stats[l].armyStrength = 70000;
  s.day = EAGER_DAYS + 1;
  expect(aiAcceptsPeace(s, l, p)).toBe(true);
});
it('Alle Texte gibt es in beiden Sprachen', () => {
  const keys = Object.keys(deFront).filter((k) => /^(wd|ev_wd|sit_wd|trEager)/.test(k));
  expect(keys.length).toBeGreaterThan(18);
  for (const k of keys) expect((enFront as Record<string, string>)[k], k).toBeTruthy();
});
