// Großmächte werben um ein kleines Land: Angebot, Zusage, Verhandeln, Absage, Seitenwechsel.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, guarantees, loadGame, relation, saveGame, type GameState } from '../src/sim';
import { addRelation, openWar } from '../src/sim/diplomacy';
import { powers } from '../src/sim/rival';
import { SIDE_DAYS, WOO_DAYS, WOO_START, WOO_SWITCH, canHaggle, wooStep } from '../src/sim/woo';
import { deBots, enBots } from '../src/ui/i18n-bots';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
/** Portugal, umworben von den beiden stärksten Mächten; alle anderen Rivalitäten sind gelöscht. */
function setup(tag = 'PRT') {
  const s = createGame(scn, 5), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), [a, b] = powers(s);
  s.wars = []; s.alliances = []; s.guarantees = []; s.leagues = [];
  for (const c of s.countries) delete c.rival;
  s.countries[a].rival = b;
  s.countries[a].treasury = s.countries[b].treasury = 1e5;
  for (const x of [a, b]) addRelation(s, x, p, -relation(s, x, p));
  s.day = Math.ceil(WOO_START / 10) * 10;
  return { s, p, a, b };
}
const asked = () => { const x = setup(); wooStep(x.s); expect(x.s.woo).toMatchObject({ from: x.a, foe: x.b, round: 1 }); return x; };

it('eine Großmacht mit Erzrivalen wirbt um ein kleines Land, auch nach dem Laden', () => {
  const { s, p, a } = asked();
  expect(s.events.some((e) => e.type === 'woo' && e.from === a && e.to === p && e.phase === 'ask')).toBe(true);
  expect(loadGame(saveGame(s)).woo).toEqual(s.woo);
});
it('niemand wirbt um Großmächte, Kriegsparteien, Neutrale oder in den ersten Monaten', () => {
  const big = setup(); big.s.player = powers(big.s)[2]; wooStep(big.s); expect(big.s.woo).toBeUndefined();
  const war = setup(); openWar(war.s, war.p, war.s.stats[war.p].neighbors[0]); wooStep(war.s); expect(war.s.woo).toBeUndefined();
  const neutral = setup(); neutral.s.countries[neutral.p].neutral = 0; wooStep(neutral.s); expect(neutral.s.woo).toBeUndefined();
  const early = setup(); early.s.day = 10; wooStep(early.s); expect(early.s.woo).toBeUndefined();
});
it('Zusage: Gold und Schutz auf Zeit, der Rivale nimmt es übel', () => {
  const { s, p, a, b } = asked(), gold = s.woo!.gold, k = s.countries[p].treasury, ka = s.countries[a].treasury;
  expect(applyCommand(s, p, { t: 'answerWoo', answer: 'yes' })).toBe(true);
  expect(s.countries[p].treasury - k).toBeCloseTo(gold);
  expect(ka - s.countries[a].treasury).toBeCloseTo(gold);
  expect(guarantees(s, a, p)).toBe(true);
  expect(relation(s, a, p)).toBeGreaterThan(0);
  expect(relation(s, b, p)).toBeLessThan(0);
  const r = relation(s, a, p);
  s.day += SIDE_DAYS; s.nextWoo = 1e9; wooStep(s);
  expect(guarantees(s, a, p)).toBe(false);
  expect(s.side).toBeUndefined();
  expect(relation(s, a, p)).toBe(r); // Ablauf kränkt niemanden
});
it('wer mitten in der Zusage die Seite wechselt, verliert den alten Partner', () => {
  const { s, p, a, b } = asked();
  applyCommand(s, p, { t: 'answerWoo', answer: 'yes' });
  addRelation(s, b, p, 30);
  const r = relation(s, a, p);
  s.woo = { from: b, foe: a, gold: 5, round: 1, until: s.day + WOO_DAYS };
  expect(applyCommand(s, p, { t: 'answerWoo', answer: 'yes' })).toBe(true);
  expect(s.side!.to).toBe(b);
  expect(guarantees(s, a, p)).toBe(false);
  expect(relation(s, a, p)).toBeLessThanOrEqual(r - WOO_SWITCH);
});
it('Verhandeln bringt mehr, einen Gegenbieter oder verprellt den Werber', () => {
  const seen = new Set<string>();
  for (let i = 0; i < 40; i++) {
    const { s, p, a, b } = setup(), rolls = i * 7919 + 1;
    (s as { rng: number }).rng = rolls;
    wooStep(s);
    const gold = s.woo!.gold;
    expect(applyCommand(s, p, { t: 'answerWoo', answer: 'more' })).toBe(true);
    const q: GameState['woo'] = s.woo;
    if (!q) { seen.add('gone'); expect(relation(s, a, p)).toBeLessThan(0); }
    else { seen.add(q.from === b ? 'outbid' : 'raise'); expect(q.gold).toBeGreaterThan(gold); expect(q.round).toBe(2); }
  }
  expect([...seen].sort()).toEqual(['gone', 'outbid', 'raise']);
});
it('nach zwei Nachforderungen ist Schluss, Schweigen gilt als Absage', () => {
  const { s, p, a } = asked();
  s.woo!.round = 3;
  expect(canHaggle(s)).toBe(false);
  expect(applyCommand(s, p, { t: 'answerWoo', answer: 'more' })).toBe(false);
  s.day = s.woo!.until; wooStep(s);
  expect(s.woo).toBeUndefined();
  expect(relation(s, a, p)).toBeLessThan(0);
});
it('Texte in beiden Sprachen', () => {
  for (const k of ['wooText', 'wooSwitch', 'wooYes', 'wooMore', 'wooMoreHint', 'ev_woo_ask', 'ev_woo_more', 'ev_woo_gone'] as const) { expect(deBots[k]).toBeTruthy(); expect(enBots[k]).toBeTruthy(); }
});
