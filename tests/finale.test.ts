// Weltordnung (finale.ts) und Koalitionen, die zerbrechen (coalition.ts).
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, enemiesOf, finaleOpen, finaleProgress, finaleTwist, loadGame, saveGame, tick, type GameState } from '../src/sim';
import { COAL_CALM, coalitionStep, plotKind } from '../src/sim/coalition';
import { addRelation, relation } from '../src/sim/diplomacy';
import { finaleReady, finaleStep, FINALE_FX, GOLD_HOLD, PACT_HOLD, PAX_THREAT, signers, WAR_PREP, WAR_WAVE } from '../src/sim/finale';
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
