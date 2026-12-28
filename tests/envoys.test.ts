// Der Außenminister beantwortet Angebote und Forderungen fremder Länder, und Bündnisse ziehen niemanden in sinnlose Kriege.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, createGame, tick, warJoiners } from '../src/sim';
import { CARD_WAIT, DEPUTY_EVERY, deputyParts, deputyStep, OFFER_WAIT } from '../src/sim/deputy';
import { CAB_FIRST } from '../src/sim/cabinet';
import { CHANCE_DAYS } from '../src/sim/chance';
import { declareWar } from '../src/sim/actions';
import { formAlliance, openWar } from '../src/sim/diplomacy';
import { findWar, updateStats } from '../src/sim/state';
import { aimOf } from '../src/sim/waraim';
import { ULT_DAYS_PLAYER } from '../src/sim/ultimatum';
import { t } from '../src/ui/i18n';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), scn = buildScenario(read('modern'), read('modern-extras'));
function start(tag: string) {
  const s = createGame(scn, 4, { aiAggression: 0 }), id = (x: string) => s.countries.findIndex((c) => c.tag === x), p = (s.player = id(tag));
  tick(s); s.alliances = []; s.truces = []; s.leagues = []; s.guarantees = [];
  return { s, p, id };
}
const men = (s: ReturnType<typeof start>['s'], c: number, n: number) => { for (const a of s.armies) if (a.owner === c) a.strength = n; updateStats(s); };

it('Ferne und aussichtslose Kriege eines Partners führt der Spieler nicht mit, nahe und machbare schon', () => {
  const { s, p, id } = start('EST'), ltu = id('LTU'), rus = id('RUS'), lva = id('LVA');
  formAlliance(s, p, ltu);
  expect(warJoiners(s, rus, ltu)).not.toContain(p);
  expect(warJoiners(s, lva, ltu)).toContain(p);
  expect(declareWar(s, rus, ltu)).toBe(true);
  expect(atWar(s, p, rus)).toBe(false);
  expect(s.events).toContainEqual({ type: 'homeStay', ally: ltu, foe: rus, far: false });
  const far = start('KGZ'), gb = far.id('GB1'), irl = far.id('IRL');
  formAlliance(far.s, far.p, gb);
  expect(declareWar(far.s, irl, gb)).toBe(true);
  expect(far.s.events).toContainEqual({ type: 'homeStay', ally: gb, foe: irl, far: true });
});
it('Ein Friedensangebot ohne Nachteil nimmt das Amt an, aber erst nach einer Frist und nicht im eigenen Feldzug', () => {
  const run = (own: boolean, days: number, list: string[]) => {
    const { s, p, id } = start('DEU'), foe = id('CZE');
    if (own) openWar(s, p, foe); else openWar(s, foe, p);
    applyCommand(s, p, { t: 'deputy', area: 'abroad', on: true });
    const w = findWar(s, p, foe)!; w.deal = { from: foe, by: p, list }; w.lastOffer = s.day;
    s.day += days; deputyStep(s);
    return atWar(s, p, foe);
  };
  expect(run(false, OFFER_WAIT, [])).toBe(false);
  expect(run(false, OFFER_WAIT - 1, [])).toBe(true);
  expect(run(true, OFFER_WAIT, [])).toBe(true);
  expect(run(false, OFFER_WAIT, ['pay'])).toBe(true); // Gold gibt es so nicht her
});
it('Nur vor einer erdrückenden Übermacht gibt das Amt einem Ultimatum nach', () => {
  const run = (foeMen: number) => {
    const { s, p, id } = start('CZE'), foe = id('DEU');
    men(s, p, 20000); men(s, foe, foeMen);
    applyCommand(s, p, { t: 'deputy', area: 'abroad', on: true });
    s.ultimata = [{ from: foe, to: p, what: 'humble', until: s.day + ULT_DAYS_PLAYER }];
    deputyStep(s); expect(s.ultimata).toHaveLength(1);
    s.day += OFFER_WAIT; deputyStep(s); expect(s.ultimata).toHaveLength(0);
    return s.deputy!.log.find((x) => x.topic === 'ultimatum')!.act;
  };
  expect(run(200000)).toBe('yes');
  expect(run(2000)).toBe('no');
});
it('In fremde Kriege zieht das Amt nie, und jede Antwort hat einen Text', () => {
  const { s, p, id } = start('LTU'), pol = id('POL'), lva = id('LVA');
  formAlliance(s, p, pol); openWar(s, pol, lva);
  applyCommand(s, p, { t: 'deputy', area: 'abroad', on: true });
  s.pleaAsk = { from: pol, foe: lva, until: s.day + 10 };
  deputyStep(s);
  expect(s.pleaAsk).toBeUndefined();
  expect(atWar(s, p, lva)).toBe(false);
  for (const k of ['yieldAsk_yes', 'pleaAsk_no', 'ultimatum_yes', 'ultimatum_no', 'tribute_yes', 'tribute_no', 'offer_yes']) expect(t('dp_' + k)).not.toBe('dp_' + k);
});
it('Karten für ein freies Kabinettsamt und für Gelegenheiten bleiben nicht mehr liegen', () => {
  const { s, p } = start('FR1');
  s.countries[p].treasury = 500;
  for (const area of ['home', 'abroad'] as const) applyCommand(s, p, { t: 'deputy', area, on: true });
  s.cabinet = { in: {}, n: 0, next: CAB_FIRST };
  s.day = CAB_FIRST + CARD_WAIT - 1; deputyStep(s);
  expect(s.cabinet?.in.eco).toBeUndefined();
  s.day++; deputyStep(s);
  expect(s.cabinet?.in.eco).toBeDefined();
  const on = s.stats[p].neighbors[0];
  s.chance = { id: 'invite', on, until: s.day + CHANCE_DAYS };
  deputyStep(s); expect(s.chance).toBeDefined();
  s.day += CARD_WAIT; deputyStep(s); expect(s.chance).toBeUndefined();
  s.chance = { id: 'land', on, until: s.day + CHANCE_DAYS - CARD_WAIT }; s.countries[p].treasury = 0;
  deputyStep(s); expect(s.chance).toBeUndefined();
  expect(s.deputy!.log).toContainEqual(expect.objectContaining({ topic: 'chance', act: 'no', c: on }));
  for (const k of ['cabinet_in', 'golden_on', 'chance_yes', 'chance_no', 'pinch_route', 'pinch_wait', 'feud_calm', 'feud_arm', 'feud_none']) expect(t('dp_' + k)).not.toBe('dp_' + k);
});
it('Der Verteidigungsminister wählt das Kriegsziel, setzt nach einem Erfolg aber nicht nach', () => {
  const { s, p, id } = start('FR1'), foe = id('BEL');
  applyCommand(s, p, { t: 'deputy', area: 'army', on: true });
  expect(declareWar(s, p, foe)).toBe(true);
  s.day += OFFER_WAIT - 1; deputyStep(s); expect(aimOf(s, foe)).toBeUndefined();
  s.day++; deputyStep(s); expect(aimOf(s, foe)).toMatchObject({ id: 'land', state: 'run' });
  Object.assign(aimOf(s, foe)!, { state: 'won', credit: 15, since: s.day, done: ['land'] });
  s.day += OFFER_WAIT; deputyStep(s);
  expect(aimOf(s, foe)).toMatchObject({ state: 'over', credit: 15 });
  for (const k of ['warAim_land', 'warAim_none']) expect(t('dp_' + k)).not.toBe('dp_' + k);
});
it('Der Rundgang der Minister in Teilstücken bringt dasselbe wie am Stück', () => {
  const { s, p } = start('POL');
  for (const area of ['eco', 'science', 'home', 'army', 'abroad'] as const) applyCommand(s, p, { t: 'deputy', area, on: true });
  while (s.day % DEPUTY_EVERY) s.day++;
  const one = structuredClone(s); let n = 0;
  deputyStep(one); for (const _ of deputyParts(s)) n++;
  expect(n).toBeGreaterThanOrEqual(5);
  expect(s.deputy).toEqual(one.deputy); expect(s.countries[p]).toEqual(one.countries[p]);
});
