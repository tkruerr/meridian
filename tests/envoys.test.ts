// Der Außenminister beantwortet Angebote und Forderungen fremder Länder, und Bündnisse ziehen niemanden in sinnlose Kriege.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, createGame, tick, warJoiners } from '../src/sim';
import { CARD_WAIT, DEPUTY_EVERY, deputyParts, deputyStep, OFFER_WAIT, WAR_WAIT } from '../src/sim/deputy';
import { CAB_FIRST } from '../src/sim/cabinet';
import { AIDE_STAB, AIDE_WAIT, openSpeech, speechAide } from '../src/sim/speech';
import { CHANCE_DAYS } from '../src/sim/chance';
import { declareWar } from '../src/sim/actions';
import { formAlliance, openWar } from '../src/sim/diplomacy';
import { findWar, updateStats } from '../src/sim/state';
import { PERIL_DAYS } from '../src/sim/peril';
import { NEED_DAYS } from '../src/sim/need';
import { LAST_DAYS } from '../src/sim/last';
import { FROST_WARN } from '../src/sim/frost';
import { CONVOY_ASK } from '../src/sim/convoy';
import { WEDGE_ASK } from '../src/sim/wedge';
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
it('Im Lagezimmer bleibt im Krieg keine dringende Frage liegen', () => {
  const { s, p, id } = start('FR1'), foe = id('BEL'), k = s.countries[p];
  for (const area of ['army', 'abroad'] as const) applyCommand(s, p, { t: 'deputy', area, on: true });
  expect(declareWar(s, p, foe)).toBe(true);
  k.treasury = 2000;
  // Stadt in Gefahr: erst wartet Otto vier Tage, dann stellt er die Bürgerwehr auf
  const city = s.cities!.findIndex((c) => s.owner[c.cell] === p && c.cell !== k.capital), at = s.cities![city].cell;
  s.armies.find((a) => a.owner === foe && a.kind !== 'fleet')!.cell = at;
  s.peril = { city, foe, until: s.day + PERIL_DAYS };
  s.day += WAR_WAIT - 1; deputyStep(s); expect(s.peril).toBeDefined();
  s.day++; deputyStep(s); expect(s.peril).toBeUndefined(); expect(s.armies.some((a) => a.owner === p && a.cell === at && a.stance === 'hold')).toBe(true);
  s.need = { foe, until: s.day + NEED_DAYS - WAR_WAIT }; deputyStep(s); expect(s.needFx?.id).toBe('levy');
  s.frost = { north: true, start: s.day + FROST_WARN - CARD_WAIT, own: 0, foe: 0 }; deputyStep(s); expect(s.frost.pick).toBe('gear');
  s.frost = { north: true, start: s.day + FROST_WARN - CARD_WAIT, own: 0, foe: 0 }; k.treasury = 0; deputyStep(s); expect(s.frost.pick).toBe('camp');
  s.convoy = { side: 'own', foe, gold: 50, until: s.day + CONVOY_ASK - OFFER_WAIT }; deputyStep(s); expect(s.convoy?.act ?? 'home').not.toBe('decoy'); expect(s.deputy!.log[0]).toMatchObject({ topic: 'convoy', act: 'own', c: foe });
  const other = id('LUX'); expect(declareWar(s, p, other)).toBe(true); k.treasury = 5000;
  s.wedge = { foe: other, lead: foe, until: s.day + WEDGE_ASK - OFFER_WAIT }; deputyStep(s); expect(atWar(s, p, other)).toBe(false);
  s.last = { next: 0, foe, until: s.day + LAST_DAYS - CARD_WAIT }; deputyStep(s); expect(s.last.until).toBeUndefined();
  for (const x of ['clash_reserve', 'clash_flank', 'clash_go', 'peril_watch', 'peril_relief', 'peril_none', 'need_levy', 'need_world', 'last_hills', 'last_deal', 'frost_gear', 'frost_camp', 'convoy_own', 'convoy_hunt', 'convoy_none', 'wedge_buy', 'wedge_rumor', 'wedge_none', 'proxy_take', 'proxy_counter', 'proxy_cut', 'proxy_none']) expect(t('dp_' + x)).not.toBe('dp_' + x);
});

it('Der Innenminister hält eine liegengebliebene Rede, aber nie eine angefangene', () => {
  const { s, p } = start('FR1');
  openSpeech(s, 'holiday');
  expect(speechAide(s)).toBe(false);
  s.day += AIDE_WAIT;
  s.countries[p].stab = 50;
  s.speech!.said = ['hope'];
  expect(speechAide(s)).toBe(false);
  s.speech!.said = [];
  s.day = Math.ceil(s.day / DEPUTY_EVERY) * DEPUTY_EVERY;
  expect(applyCommand(s, p, { t: 'deputy', area: 'home', on: true })).toBe(true);
  deputyStep(s);
  expect(s.speech).toBeUndefined();
  expect(s.countries[p].stab).toBeGreaterThanOrEqual(50 + AIDE_STAB);
  expect(s.deputy!.log.some((x) => x.topic === 'speech' && x.act === 'aide')).toBe(true);
  expect(t('dp_speech_aide')).not.toBe('dp_speech_aide');
});
