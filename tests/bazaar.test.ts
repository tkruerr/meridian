// Der fliegende Basar: fallender Preis, Mitbewerber, Ablenken und Wunderdinge, die mit der Stadt den Besitzer wechseln.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, answerBid, bidOpen, BID_THANKS, relation, SNEAK_CAUGHT, SNEAK_DAYS, sneakBlock, sneakChance, sneakCost, BAZAAR_DAYS, BAZAAR_FLOOR, BAZAAR_FUSS_DAYS, BAZAAR_FX, BAZAAR_IDS, bazaarFuss, bazaarMood, bazaarOpen, bazaarPrice, bazaarStep, createGame, loadGame, mods, saveGame, tick } from '../src/sim';
import { refreshMods } from '../src/sim/mods';
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
function start() { const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === 'POL')); tick(s); for (const c of s.countries) c.treasury = 1000; bazaarStep(s); s.day = s.bazaar!.next; delete s.asked; s.events = []; bazaarStep(s); return { s, p, k: s.countries[p], b: s.bazaar! }; }
const day = (s: ReturnType<typeof start>['s']) => { s.day++; delete s.asked; bazaarStep(s); };

it('Der Preis fällt jeden Tag, und wer kauft, behält das Wunderding', () => {
  const { s, p, k, b } = start(), id = b.lot!.id, first = bazaarPrice(s); expect(s.events).toContainEqual({ type: 'bazaar', how: 'open', id }); expect(b.lot!.who).toHaveLength(3); for (const r of b.lot!.who) r.max = 0; expect(loadGame(saveGame(s)).bazaar).toEqual(b);
  day(s); expect(bazaarPrice(s)).toBeLessThan(first); expect(bazaarPrice(s, s.day + 500)).toBeCloseTo(b.lot!.top * BAZAAR_FLOOR, 0); k.treasury = 0; expect(applyCommand(s, p, { t: 'bazaar' })).toBe(false); k.treasury = 500; const price = bazaarPrice(s);
  expect(applyCommand(s, p, { t: 'bazaar' })).toBe(true); expect(k.treasury).toBeCloseTo(500 - price); expect(b.arts).toEqual([{ id, cell: k.capital, c: p }]); expect(bazaarOpen(s)).toBe(false); expect(applyCommand(s, p, { t: 'bazaar' })).toBe(false);
});
it('Ein Mitbewerber greift zu, sobald es ihm billig genug ist, außer Emil lenkt ihn ab', () => {
  const { s, p, b } = start(), l = b.lot!; l.who.forEach((r, i) => (r.max = i === 1 ? 0.8 : 0.1)); const c = l.who[1].c; while (bazaarPrice(s) / l.top > 0.86) day(s); expect(bazaarMood(s, 1)).toBe('purse'); expect(bazaarMood(s, 0)).toBe('cool');
  const gold = s.countries[p].treasury, v = bazaarFuss(s); expect(applyCommand(s, p, { t: 'bazaarFuss', i: 1 })).toBe(true); expect(s.countries[p].treasury).toBeCloseTo(gold - v); expect(bazaarMood(s, 1)).toBe('away'); expect(applyCommand(s, p, { t: 'bazaarFuss', i: 1 })).toBe(false);
  for (let i = 1; i < BAZAAR_FUSS_DAYS; i++) day(s); expect(bazaarOpen(s)).toBe(true); day(s); expect(bazaarOpen(s)).toBe(false); expect(b.arts![0].c).toBe(c); expect(s.events.some((e) => e.type === 'bazaar' && e.how === 'gone' && e.c === c)).toBe(true);
});
it('Will es keiner, fliegt der Zeppelin weiter und kommt mit etwas anderem wieder', () => {
  const { s, b } = start(), id = b.lot!.id; for (const r of b.lot!.who) r.max = 0; for (let i = 0; i < BAZAAR_DAYS; i++) day(s); expect(bazaarOpen(s)).toBe(false); expect(b.arts).toBeUndefined(); s.day = b.next; delete s.asked; bazaarStep(s); expect(b.lot!.id).not.toBe(id);
});
it('Wer die Stadt erobert, bekommt das Wunderding samt Wirkung', () => {
  const { s, p, b } = start(), c = b.lot!.who[0].c, cell = s.countries[c].capital; delete b.lot; b.next = 1e6; refreshMods(s); const mine = mods(s, p).income, his = mods(s, c).income; b.arts = [{ id: 'goose', cell, c }]; refreshMods(s); expect(mods(s, c).income).toBeCloseTo(his + BAZAAR_FX.goose.income!);
  s.owner[cell] = p; s.events = []; bazaarStep(s); refreshMods(s); expect(mods(s, p).income).toBeCloseTo(mine + 0.05); expect(s.events).toEqual([{ type: 'bazaar', how: 'loot', id: 'goose', c }]); s.owner[cell] = c; bazaarStep(s); expect(s.events[1]).toMatchObject({ how: 'lost', c });
  b.arts = BAZAAR_IDS.map((id) => ({ id, cell, c })); b.next = s.day; delete s.asked; bazaarStep(s); expect(bazaarOpen(s)).toBe(false); // alles verkauft
});
it('Eine Nachtschicht holt ein fremdes Stück, oder das Team wird erwischt', () => {
  const seen = new Set<string>();
  for (let i = 0; i < 12; i++) {
    const { s, p, k, b } = start(), c = b.lot!.who[0].c; s.alliances = []; s.leagues = []; delete b.lot; b.next = 1e6; b.arts = [{ id: 'drum', cell: s.countries[c].capital, c }]; s.day += i; const gold = k.treasury, v = sneakCost(s), r = relation(s, p, c); expect(sneakChance(s, 'drum')).toBeGreaterThan(0.1);
    expect(applyCommand(s, p, { t: 'bazaarSneak', id: 'drum' })).toBe(true); expect(k.treasury).toBeCloseTo(gold - v); expect(sneakBlock(s, 'drum')).toBe('busy'); s.events = []; for (let d = 0; d < SNEAK_DAYS; d++) day(s);
    const how = (s.events.find((e) => e.type === 'bazaar') as { how: string }).how; seen.add(how); expect(b.arts[0].c).toBe(how === 'sneak' ? p : c); if (how === 'caught') { expect(relation(s, p, c)).toBeCloseTo(r + SNEAK_CAUGHT); expect(sneakBlock(s, 'drum')).toBe('rest'); }
  }
  expect([...seen].sort()).toEqual(['caught', 'sneak']);
});
it('Andere Länder bieten für die eigene Sammlung: verkaufen, tauschen, höher pokern oder behalten', () => {
  const go = () => { const x = start(), c = x.b.lot!.who[0].c; delete x.b.lot; x.b.next = 1e6; x.b.arts = [{ id: 'drum', cell: x.k.capital, c: x.p }, { id: 'horn', cell: x.s.countries[c].capital, c }]; x.b.bid = { c, id: 'drum', gold: 30, swap: 'horn', until: x.s.day + 20 }; return { ...x, c, r: relation(x.s, x.p, c), gold: x.k.treasury }; };
  let x = go(); expect(bidOpen(x.s)).toBe(true); expect(applyCommand(x.s, x.p, { t: 'bazaarBid', act: 'swap' })).toBe(true); expect(x.b.arts!.map((a) => a.c)).toEqual([x.c, x.p]); expect(relation(x.s, x.p, x.c)).toBe(x.r + BID_THANKS); expect(bidOpen(x.s)).toBe(false);
  x = go(); answerBid(x.s, 'sell'); expect(x.k.treasury).toBe(x.gold + 30); expect(x.b.arts![0].c).toBe(x.c);
  x = go(); answerBid(x.s, 'no'); expect([x.b.arts![0].c, x.k.treasury]).toEqual([x.p, x.gold]);
  const got = new Set<string>(); for (let i = 0; i < 12; i++) { x = go(); x.s.day += i; answerBid(x.s, 'more'); got.add(x.b.bid ? String(x.b.bid.gold) : 'weg'); if (x.b.bid) expect(answerBid(x.s, 'more')).toBe(false); } expect([...got].sort()).toEqual(['39', 'weg']);
  x = go(); delete x.b.bid; x.b.bidAt = x.s.day; delete x.s.asked; x.s.events = []; bazaarStep(x.s); expect(x.b.bid).toMatchObject({ id: 'drum' }); expect(loadGame(saveGame(x.s)).bazaar).toEqual(x.b);
});
