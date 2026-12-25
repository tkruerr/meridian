// Staatenbund: Gründung, Beistand, Zusammenhalt, Vereinigung, Zerfall.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { allied, alliesOf, applyCommand, atWar, canDeclareWar, createGame, foundBlock, hasAccess, joinBlock, leagueOf, loadGame, mods, saveGame, unionBlock, type GameState } from '../src/sim';
import { addRelation, openWar, breakAlliance, formAlliance, relation } from '../src/sim/diplomacy';
import { aiLeague, leagueStep, wantedFocus } from '../src/sim/league';
import { refreshMods } from '../src/sim/mods';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const setRel = (s: GameState, a: number, b: number, v: number) => addRelation(s, a, b, v - relation(s, a, b));
function setup() {
  const s = createGame(scn, 5, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('DEU')), cze = id('CZE'), aut = id('AUT'), pol = id('POL'), nld = id('BEL');
  s.truces = []; s.alliances = []; s.guarantees = []; s.wars = [];
  for (const x of [cze, aut, nld]) setRel(s, p, x, 70);
  formAlliance(s, p, cze); formAlliance(s, p, aut);
  s.countries[p].treasury = 1e5;
  return { s, p, cze, aut, pol, nld };
}
const founded = () => { const x = setup(); expect(applyCommand(x.s, x.p, { t: 'league', focus: 'science' })).toBe(true); return x; };

it('ohne zwei gute Verbündete kein Bund', () => {
  const { s, p, aut } = setup();
  setRel(s, p, aut, 10);
  expect(foundBlock(s, p)).toBe('allies');
  expect(applyCommand(s, p, { t: 'league', focus: 'trade' })).toBe(false);
});
it('Mitglieder sind verbündet, helfen einander und haben Vorteile, auch nach dem Laden', () => {
  const { s, p, cze, aut, pol } = founded();
  expect(s.alliances).toEqual([]);
  expect(allied(s, cze, aut)).toBe(true);
  expect(alliesOf(s, cze).sort()).toEqual([p, aut].sort());
  expect(hasAccess(s, cze, aut)).toBe(true);
  expect(canDeclareWar(s, p, cze)).toBe(false);
  const x = loadGame(saveGame(s));
  expect(leagueOf(x, aut)!.members[0]).toBe(p);
  const before = mods(s, p).research;
  s.leagues![0].coh = 80; refreshMods(s);
  expect(mods(s, p).research).toBeCloseTo(before + 0.16);
  applyCommand(s, pol, { t: 'declareWar', target: cze });
  expect(atWar(s, p, pol) && atWar(s, aut, pol)).toBe(true);
});
it('Einladen, gemeinsame Kasse, Ausschluss und Austritt', () => {
  const { s, p, cze, aut, nld } = founded(), l = s.leagues![0];
  expect(applyCommand(s, p, { t: 'leagueInvite', target: nld })).toBe(true);
  expect(joinBlock(s, p, nld)).toBe('in');
  const coh = l.coh;
  expect(applyCommand(s, p, { t: 'leagueFund' })).toBe(true);
  expect(l.coh).toBeGreaterThan(coh);
  expect(applyCommand(s, p, { t: 'leagueFund' })).toBe(false);
  breakAlliance(s, p, nld, p, 0); // die Führungsmacht schließt aus
  expect(leagueOf(s, nld)).toBeUndefined();
  applyCommand(s, p, { t: 'leagueQuit' });
  expect(l.members).toEqual([cze, aut]);
  applyCommand(s, cze, { t: 'leagueQuit' });
  expect(s.leagues).toEqual([]);
  expect(allied(s, cze, aut)).toBe(false);
});
it('Vereinigung braucht Jahre, Zusammenhalt und Freundschaft und kostet keine Bedrohung', () => {
  const { s, p, cze } = founded(), l = s.leagues![0], cells = s.stats[p].cells + s.stats[cze].cells, threat = s.countries[p].threat;
  expect(unionBlock(s, p, cze)).toBe('young');
  s.day += 3 * 365;
  expect(unionBlock(s, p, cze)).toBe('coh');
  l.coh = 90;
  expect(applyCommand(s, p, { t: 'unite', target: cze })).toBe(true);
  expect(s.countries[cze].alive).toBe(false);
  expect(s.stats[p].cells).toBe(cells);
  expect(s.countries[p].threat).toBe(threat);
  expect(l.members).not.toContain(cze);
});
it('zerstrittene Mitglieder gehen, ohne Zusammenhalt löst sich der Bund auf', () => {
  const { s, p, cze } = founded();
  setRel(s, p, cze, -5);
  s.day = 20; leagueStep(s);
  expect(leagueOf(s, cze)).toBeUndefined();
  expect(s.leagues ?? []).toEqual(s.leagues!.filter((l) => l.members.length >= 2));
  if (s.leagues![0]) { s.leagues![0].coh = 0.1; setRel(s, p, s.leagues![0].members[1], 20); s.countries[p].threat = 90; s.day = 50; leagueStep(s); }
  expect(s.leagues).toEqual([]);
});
it('Gründe und Meldungen haben Texte', () => {
  for (const l of [deFront, enFront] as Record<string, string>[]) for (const x of ['in', 'free', 'allies', 'gold', 'wait', 'lead', 'full', 'relation', 'war', 'coh', 'big', 'young'].map((b) => 'lb_' + b).concat(['found', 'join', 'leave', 'end', 'union'].map((b) => 'ev_lg_' + b))) expect(l[x], x).toBeTruthy();
});

it('ein befreundeter Bund lädt den Spieler ein, höchstens alle zwei Jahre', () => {
  const { s, p, aut } = founded(), me = (s.player = s.countries.findIndex((c) => c.tag === 'CHE'));
  s.nextLeagueAsk = 0;
  const run = (g: GameState) => { for (let i = 0; i < 500 && !g.leagueAsk; i++) aiLeague(g, p); };
  setRel(s, p, me, 0); run(s);
  expect(s.leagueAsk).toBeUndefined();
  setRel(s, p, me, 60); run(s);
  expect(s.leagueAsk?.from).toBe(p);
  const no = loadGame(saveGame(s));
  expect(applyCommand(s, me, { t: 'answerLeague', yes: true })).toBe(true);
  expect(allied(s, me, aut)).toBe(true);
  expect(applyCommand(no, me, { t: 'answerLeague', yes: false })).toBe(true);
  expect(leagueOf(no, me)).toBeUndefined();
  run(no);
  expect(no.leagueAsk).toBeUndefined();
});
it('im Krieg wählt ein Bund Verteidigung', () => {
  const { s, p, cze, aut, pol } = founded(), m = [p, cze, aut];
  for (const x of m) if (!atWar(s, x, pol)) openWar(s, x, pol);
  expect(wantedFocus(s, p, m)).toBe('defence');
});
