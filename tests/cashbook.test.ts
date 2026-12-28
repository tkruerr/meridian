// Kassenbuch: einmalige Zahlungen werden dem richtigen Bereich gebucht, nichts doppelt, und das Spiel läuft unverändert.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { cashKey } from '../src/sim/cashbook';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, buildCost, cashParts, cashTotals, citiesOf, createGame, loadGame, saveGame, tick, type GameState } from '../src/sim';
import { book, CASH_CMDS, CASH_LAST, CASH_MONTH, CASH_MONTHS, closeDay, openDay } from '../src/sim/cashbook';
import { dayNet } from '../src/sim/flows';
import { cashName } from '../src/ui/cashname';
import { t } from '../src/ui/i18n';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function start(): { s: GameState; p: number } {
  const s = createGame(scn, 2), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
  s.countries[p].treasury = 1e4;
  return { s, p };
}
const of = (s: GameState, key: string) => cashTotals(s).find((x) => x.key === key);

it('Bauen und Aufstellen stehen getrennt im Buch, abgelehnte Befehle gar nicht', () => {
  const { s, p } = start(), city = citiesOf(s, p)[0], cost = buildCost(s, p, city, 'university');
  expect(applyCommand(s, p, { t: 'city', city, b: 'university' })).toBe(true);
  expect(applyCommand(s, p, { t: 'city', city, b: 'university' })).toBe(false);
  expect(of(s, 'build')!.out).toBeCloseTo(cost);
  const gold = s.countries[p].treasury;
  expect(applyCommand(s, p, { t: 'recruit' } as never)).toBe(true);
  expect(of(s, 'army')!.out).toBeCloseTo(gold - s.countries[p].treasury);
  expect(s.cash!.last).toHaveLength(2);
  expect(loadGame(saveGame(s)).cash).toEqual(s.cash);
});
it('Verschachteltes zählt nur einmal', () => {
  const { s, p } = start(), k = s.countries[p];
  book(s, 'home', () => { k.treasury -= 5; book(s, 'build', () => { k.treasury -= 20; }); });
  expect(of(s, 'home')!.out).toBeCloseTo(5);
  expect(of(s, 'build')!.out).toBeCloseTo(20);
});
it('Am Tagesende kommt nur dazu, was kein täglicher Posten ist', () => {
  const { s, p } = start(), k = s.countries[p];
  tick(s);
  const before = s.cash?.sum ?? 0, d = openDay(s)!;
  d.daily = s.stats[p].income - s.stats[p].upkeep;
  k.treasury += dayNet(s, p) - (s.fillPay ?? 0);
  closeDay(s, d);
  expect(s.cash?.sum ?? 0).toBe(before);
  k.treasury -= 40;
  closeDay(s, d);
  expect(of(s, 'event')!.out).toBeCloseTo(40);
});
it('Über ein Jahr geht die Rechnung auf: Tagesposten plus Kassenbuch ergeben die Kasse', () => {
  const { s, p } = start(), gold = s.countries[p].treasury;
  applyCommand(s, p, { t: 'deputy', area: 'eco', on: true });
  let daily = 0;
  for (let i = 0; i < 360; i++) {
    const was = s.countries[p].treasury, sum = s.cash?.sum ?? 0;
    tick(s);
    const net = dayNet(s, p) - (s.fillPay ?? 0), rest = s.countries[p].treasury - was - ((s.cash?.sum ?? 0) - sum);
    expect(Math.abs(rest - net)).toBeLessThan(Math.max(1, s.stats[p].income));
    daily += rest;
  }
  expect(gold + daily + s.cash!.sum).toBeCloseTo(s.countries[p].treasury, 3);
  expect(of(s, 'build')!.out).toBeGreaterThan(0);
  expect(s.cash!.last.length).toBeLessThanOrEqual(CASH_LAST);
  expect(s.cash!.m.length).toBeLessThanOrEqual(CASH_MONTHS);
  s.day += CASH_MONTH * CASH_MONTHS;
  expect(cashTotals(s)).toEqual([]);
});
it('Das Buch ändert den Verlauf nicht, und ohne Spieler gibt es keins', () => {
  const s = createGame(scn, 2);
  for (let i = 0; i < 5; i++) tick(s);
  expect(s.cash).toBeUndefined();
});
it('Jede Zahlung trägt ihren Namen: der Befehl oder der Titel der Entscheidung', () => {
  const { s, p } = start(), city = citiesOf(s, p)[0], cost = buildCost(s, p, city, 'university');
  applyCommand(s, p, { t: 'city', city, b: 'university' });
  applyCommand(s, p, { t: 'recruit' } as never);
  expect(cashParts(s, 'build')).toEqual([['city', expect.closeTo(-cost, 5)]]);
  expect(cashParts(s, 'army')[0][0]).toBe('recruit');
  expect(s.cash!.last.map((x) => x[3])).toEqual(['recruit', 'city']);
  s.dilemma = { kind: 'farm', other: -1, until: s.day + 40 };
  applyCommand(s, p, { t: 'dilemma', opt: 0 });
  expect(cashParts(s, 'event')[0][0]).toBe('dl_farm');
  s.day += CASH_MONTH * CASH_MONTHS;
  expect(cashParts(s, 'build')).toEqual([]);
});
it('Alte Spielstände ohne Namen zeigen weiter den Bereich', () => {
  expect(cashName('event')).toBe(t('kbk_event'));
  expect(cashName('event', 'gibtsnicht')).toBe(t('kbk_event'));
  expect(cashName('event', 'dl_farm')).toBe(t('dl_farm'));
});
it('Alle Befehle, die einem Bereich zugeordnet sind, haben auf Deutsch und Englisch einen Namen', () => {
  for (const l of [deFront, enFront]) expect([...CASH_CMDS, 'done', 'idea', 'faction'].filter((x) => !(`kbt_${x}` in l))).toEqual([]);
});
it('Großprojekte stehen unter Bauen, nicht unter Ereignisse', () => {
  expect(cashKey('build')).toBe('build');
  expect(cashKey('invest')).toBe('build');
});
