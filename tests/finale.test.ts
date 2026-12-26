// Weltordnung (finale.ts) und Koalitionen, die zerbrechen (coalition.ts).
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, enemiesOf, finaleOpen, finaleProgress, finaleTwist, loadGame, saveGame, tick, type GameState } from '../src/sim';
import { COAL_CALM, coalitionStep, plotKind } from '../src/sim/coalition';
import { addRelation, openWar, relation } from '../src/sim/diplomacy';
import { finaleReady, finaleStep, FINALE_FX, GOLD_HOLD, PACT_HOLD, MEND_TRUST, PAX_THREAT, signers, STRIKE_STAB, TWIST_GAP, WAR_PREP, WAR_WAVE } from '../src/sim/finale';
import { mods, refreshMods } from '../src/sim/mods';
import { plotJoin } from '../src/sim/plot';
import { canDeclareWar, makePeace } from '../src/sim/actions';
import { deFront, enFront } from '../src/ui/i18n-front';
import { giant } from './giant';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function empire() {
  const s = createGame(scn, 7), p = giant(s, 'DEU', 1500);
  s.day = 2003;
  return { s, p };
}
/** Zwei Nachbarn planen etwas; am Stichtag schlagen sie los. */
function plot(s: GameState, p: number) {
  const [a, b] = s.stats[p].neighbors.filter((x) => s.countries[x].alive && s.countries[x].overlord < 0);
  s.countries[p].threat = 80; s.plotNext = 0;
  for (const x of [a, b]) addRelation(s, p, x, -70 - relation(s, p, x));
  s.truces = [];
  plotJoin(s, a, 0, 0.02); plotJoin(s, b, 0, 0.02);
  s.day = s.plot!.day;
  coalitionStep(s);
  return [a, b];
}
it('Eine abgewehrte Koalition zerbricht, danach kommen Handelssperre und bezahlte Aufstände statt Krieg', () => {
  const { s, p } = empire();
  expect(plotKind(s)).toBe('war');
  const foes = plot(s, p);
  expect(enemiesOf(s, p).sort()).toEqual([...foes].sort());
  s.plotNext = 0;
  plotJoin(s, foes[0], 0, 0.02);
  expect(s.plot).toBeUndefined(); // solange die alte kämpft, keine neue
  for (const f of foes) makePeace(s, f, p);
  coalitionStep(s);
  expect(s.coal).toMatchObject({ n: 1, beat: 1 });
  expect(s.countries[p].threat).toBeLessThan(50);
  expect(s.plotNext).toBe(s.day + COAL_CALM);
  expect(s.events.some((e) => e.type === 'coal' && e.how === 'broken')).toBe(true);
  // zweite Runde: Handelssperre
  plot(s, p);
  expect(enemiesOf(s, p)).toEqual([]);
  expect(s.ban!.members.length).toBe(2);
  refreshMods(s);
  const low = mods(s, p).income;
  s.countries[p].threat = 10;
  coalitionStep(s);
  expect(s.ban).toBeUndefined();
  refreshMods(s);
  expect(mods(s, p).income).toBeGreaterThan(low);
  // dritte Runde: Aufstände, sofern es eroberte Völker gibt
  if (plotKind(s) === 'stir') { plot(s, p); expect(s.countries.some((c) => c.unrestFrom === p)).toBe(true); }
});
it('Wer Land verliert, hat die Koalition nicht abgewehrt', () => {
  const { s, p } = empire(), foes = plot(s, p);
  for (const f of foes) makePeace(s, f, p);
  s.coal!.cells! *= 2;
  coalitionStep(s);
  expect(s.coal!.beat).toBe(0);
});
function open() {
  const { s, p } = empire();
  expect(finaleReady(s)).toBe(true);
  finaleStep(s);
  expect(finaleOpen(s)).toBe(true);
  return { s: loadGame(saveGame(s)), p };
}
it('Kleine Länder und junge Spiele bekommen die Frage nicht, „Noch nicht“ verschiebt sie', () => {
  const small = createGame(scn, 7);
  small.player = small.countries.findIndex((c) => c.tag === 'PRT'); small.day = 3000;
  expect(finaleReady(small)).toBe(false);
  const { s, p } = open();
  expect(applyCommand(s, (p + 1) % 5, { t: 'finale', act: 'war' })).toBe(false);
  expect(applyCommand(s, p, { t: 'finale', act: 'later' })).toBe(true);
  expect(finaleReady(s)).toBe(false);
  s.day += 365;
  expect(finaleReady(s)).toBe(true);
});
it('Großer Krieg: rüsten, zwei Wellen, drei Mächte bezwingen, danach Frieden und Vorteil', () => {
  const { s, p } = open();
  expect(applyCommand(s, p, { t: 'finale', act: 'war' })).toBe(true);
  const x = s.finale!, all = x.foes!.length;
  expect(all).toBe(8);
  s.day += WAR_PREP / 2; finaleStep(s);
  expect(finaleTwist(s)).toBe(true);
  s.countries[p].treasury = 1e5;
  expect(applyCommand(s, p, { t: 'finale', act: 'pay' })).toBe(true);
  expect(x.foes!.length).toBe(all - 1);
  s.day = x.strike!; finaleStep(s);
  const first = enemiesOf(s, p).length;
  expect(first).toBeGreaterThan(2);
  s.day += WAR_WAVE; finaleStep(s);
  expect(enemiesOf(s, p).length).toBeGreaterThan(first);
  for (const c of x.caps!.slice(0, 3)) s.owner[c] = p;
  finaleStep(s);
  expect(s.orders).toEqual(['war']);
  expect(s.finale).toBeUndefined();
  expect(x.foes!.some((f) => enemiesOf(s, p).includes(f))).toBe(false);
  refreshMods(s);
  expect(mods(s, p).threat).toBeLessThanOrEqual(FINALE_FX.war.threat!);
  // zehn Jahre ohne Koalition
  s.countries[p].threat = 90; finaleStep(s);
  expect(s.countries[p].threat).toBe(PAX_THREAT);
  s.plotNext = 0; plotJoin(s, x.foes![0], 0, 0.02);
  expect(s.plot).toBeUndefined();
});
it('Großer Krieg: Bricht das Reich ein, ist er verloren und die Mächte schließen Frieden', () => {
  const { s, p } = open();
  applyCommand(s, p, { t: 'finale', act: 'war' });
  s.day = s.finale!.strike!; finaleStep(s);
  s.finale!.cells! *= 2; finaleStep(s);
  expect(s.orders).toBeUndefined();
  expect(enemiesOf(s, p)).toEqual([]);
  expect(s.finaleNext).toBeGreaterThan(s.day);
});
it('Weltfrieden: Vertrauen und zwölf Unterschriften, ein halbes Jahr gehalten', () => {
  const { s, p } = open();
  applyCommand(s, p, { t: 'finale', act: 'pact' });
  s.countries[p].threat = 10; s.countries[p].treasury = 1e5;
  const had = signers(s).filter((q) => q.yes).length;
  expect(applyCommand(s, p, { t: 'finale', act: 'push' })).toBe(true);
  expect(applyCommand(s, p, { t: 'finale', act: 'push' })).toBe(false); // Pause
  expect(signers(s).filter((q) => q.yes).length).toBeGreaterThanOrEqual(had);
  // wer selbst angreift, verspielt Vertrauen
  s.finale!.trust = 20;
  const foe = s.stats[p].neighbors.find((c) => canDeclareWar(s, p, c))!;
  expect(applyCommand(s, p, { t: 'declareWar', target: foe })).toBe(true);
  tick(s);
  expect(s.finale!.trust).toBeLessThan(8);
  for (const e of enemiesOf(s, p)) makePeace(s, e, p);
  s.finale!.trust = 200;
  for (let i = 0; i < PACT_HOLD; i++) { s.day++; s.countries[p].threat = 10; expect(s.orders).toBeUndefined(); finaleStep(s); }
  expect(s.orders).toEqual(['pact']);
});
it('Wirtschaft: Anteil am Welteinkommen halten', () => {
  const { s, p } = open();
  applyCommand(s, p, { t: 'finale', act: 'gold' });
  const q = finaleProgress(s)!;
  expect(q.goal).toBeGreaterThan(q.have);
  s.stats[p].income *= 2;
  for (let i = 0; i < GOLD_HOLD; i++) { s.day++; finaleStep(s); }
  expect(s.orders).toEqual(['gold']);
});
it('Alle Texte gibt es auf Deutsch und Englisch', () => {
  const de = deFront as Record<string, string>, en = enFront as Record<string, string>;
  const keys = Object.keys(de).filter((x) => /^(fz|ev_fz|ev_coal_|bl_fz|bl_coal|plTitle|plText)/.test(x));
  expect(keys.length).toBeGreaterThan(70);
  for (const k of keys) {
    expect(en[k], k).toBeTruthy();
    expect((en[k].match(/{{\w+}}/g) ?? []).sort(), k).toEqual((de[k].match(/{{\w+}}/g) ?? []).sort());
  }
});
it('Jeder Weg hat drei Wendungen, die nacheinander kommen und wirken wie beschriftet', () => {
  const next = (s: GameState) => { for (let i = 0; i < 700 && !finaleTwist(s); i++) { s.day++; s.countries[s.player].threat = 10; finaleStep(s); } return finaleTwist(s) ? s.finale!.act : -1; };
  const act = (s: GameState, a: 'pay' | 'refuse') => expect(applyCommand(s, s.player, { t: 'finale', act: a })).toBe(true);
  const rest = (s: GameState) => { s.day = s.finale!.turn!; };
  const g = open(); applyCommand(g.s, g.p, { t: 'finale', act: 'gold' }); const k = g.s.countries[g.p]; k.treasury = 1e5; k.stab = 60; g.s.finale!.goal = 1;
  expect(next(g.s)).toBe(0); const at = g.s.day; act(g.s, 'pay');
  expect(next(g.s)).toBe(1); expect(g.s.day - at).toBe(TWIST_GAP); act(g.s, 'refuse'); expect(k.stab).toBe(60 + STRIKE_STAB);
  expect(next(g.s)).toBe(2); act(g.s, 'pay'); expect(g.s.finale!.push).toBeGreaterThan(g.s.day);
  rest(g.s); expect(next(g.s)).toBe(0);
  const f = open(); applyCommand(f.s, f.p, { t: 'finale', act: 'pact' }); f.s.finale!.goal = 99; f.s.wars = []; f.s.countries[f.p].treasury = 1e5;
  expect(next(f.s)).toBe(0); act(f.s, 'refuse');
  const [a, b] = signers(f.s).map((q) => q.id); openWar(f.s, a, b);
  expect(next(f.s)).toBe(1); const had = f.s.finale!.trust ?? 0; act(f.s, 'pay'); expect(f.s.wars.length).toBe(0); expect(f.s.finale!.trust).toBe(had + MEND_TRUST);
  expect(next(f.s)).toBe(2); act(f.s, 'pay');
  // Ohne Streit unter den Mächten fällt die zweite Wendung aus
  f.s.wars = []; f.s.finale!.until! += 2000; f.s.finale!.trust = -200; rest(f.s); expect(next(f.s)).toBe(0); act(f.s, 'refuse'); expect(next(f.s)).toBe(2);
  const w = open(); applyCommand(w.s, w.p, { t: 'finale', act: 'war' }); w.s.countries[w.p].treasury = 1e5;
  expect(next(w.s)).toBe(0); act(w.s, 'refuse');
  expect(next(w.s)).toBe(1); expect(w.s.finale!.strike).toBeUndefined();
  const foes = enemiesOf(w.s, w.p), mor = () => w.s.armies.filter((q) => foes.includes(q.owner)).reduce((n, q) => n + q.morale, 0), m = mor(); act(w.s, 'pay'); expect(mor()).toBeLessThan(m);
  expect(next(w.s)).toBe(2); const n = w.s.armies.filter((q) => q.owner === w.p).length; act(w.s, 'pay'); expect(w.s.armies.filter((q) => q.owner === w.p).length).toBe(n + 3);
  expect(w.s.finale!.turn).toBeGreaterThan(w.s.finale!.until!); // im Krieg kommt jede nur einmal
});
