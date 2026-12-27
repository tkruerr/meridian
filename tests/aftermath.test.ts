// Nach dem Krieg: Bericht mit Schlachten, Verlusten und Feldern, danach genau eine Entscheidung.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { AFTER_IDS, afterBlock, afterOpen, afterOutcome, applyCommand, createGame, loadGame, saveGame, tick, type GameState } from '../src/sim';
import { declareWar, makePeace } from '../src/sim/actions';
import { signTreaty } from '../src/sim/treaty';
import { dozeStep, noteBattle, noteEnd, noteLand, noteLoss } from '../src/sim/aftermath';
import { captureCell } from '../src/sim/war';
import { deFront, enFront } from '../src/ui/i18n-front';
import { deFilm, enFilm } from '../src/ui/i18n-film';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
/** Deutschland gegen Polen, `n` eroberte Felder, dann Friede und ein Tag Abstand. */
function ended(n: number): { s: GameState; p: number; e: number } {
  const s = createGame(scn, 3), id = (x: string) => s.countries.findIndex((c) => c.tag === x), p = (s.player = id('DEU')), e = id('POL');
  s.day = 100;
  declareWar(s, p, e);
  s.day += 200;
  for (const c of s.landCells) { if (n <= 0) break; if (s.owner[c] === e && c !== s.countries[e].capital) { captureCell(s, c, p); n--; } }
  noteBattle(s, p, e); noteLoss(s, e, p, 5000); noteLoss(s, p, e, 2000);
  makePeace(s, p, e);
  expect(afterOpen(s)).toBe(false);
  s.dilemma = undefined;
  tick(s);
  s.countries[p].treasury = 1e4;
  return { s, p, e };
}
describe('Nach dem Krieg', () => {
  it('Zu jeder Entscheidung gibt es eine Szene mit Text', () => { for (const id of AFTER_IDS) for (const l of [deFilm, enFilm] as Record<string, string>[]) { expect(l['hmw_' + id]).toBeTruthy(); expect(l['hmw_p_' + id]).toBeTruthy(); } });
  it('Sieg: Bericht stimmt, Parade bringt Stabilität und Bedrohung', () => {
    const { s, p, e } = ended(40), x = s.aftermath!;
    expect(afterOpen(s)).toBe(true);
    expect(x).toMatchObject({ foe: e, days: 200, won: 1, lost: 0, mine: 2000, theirs: 5000, cells: 40 });
    expect(afterOutcome(x)).toBe('won');
    const y = loadGame(saveGame(s)), stab = y.countries[p].stab ?? 60, threat = y.countries[p].threat;
    expect(applyCommand(y, p, { t: 'aftermath', id: 'parade' })).toBe(true);
    expect(y.countries[p].stab).toBe(stab + 8);
    expect(y.countries[p].threat).toBeGreaterThan(threat);
    expect(applyCommand(y, p, { t: 'aftermath', id: 'memorial' })).toBe(false);
  });
  it('Wer in anderen Kriegen das halbe Land verliert, feiert keinen Sieg; wer insgesamt wächst, keine Niederlage', () => {
    const { s } = ended(40), x = s.aftermath!;
    expect(x.now).toBeGreaterThan(0);
    expect(afterOutcome({ ...x, cells: 0, deal: true, won: 4, lost: 0 })).toBe('won'); // der Vertrag bringt etwas ein
    expect(afterOutcome({ ...x, cells: 0, deal: true, won: 0, lost: 4 })).toBe('draw');
    expect(afterOutcome({ ...x, cells: 0 })).toBe('draw');
    expect(afterOutcome({ ...x, now: x.size * 0.3 })).toBe('draw');
    expect(afterOutcome({ ...x, cells: -40, now: x.size + 10, won: 7, lost: 0 })).toBe('draw');
    expect(afterOutcome({ ...x, cells: -40, now: x.size - 40, won: 7, lost: 0 })).toBe('lost');
    expect(afterOutcome({ ...x, fate: 1, now: 1 })).toBe('won');
  });
  it('Ein Krieg ohne einen einzigen Schuss schläft nach anderthalb Jahren ein', () => {
    const s = createGame(scn, 3), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('IRN')), e = id('ITA');
    s.day = 1000; declareWar(s, p, e);
    const w = s.wars.find((y) => y.a === p || y.b === p)!, on = () => s.wars.some((y) => (y.a === p && y.b === e) || (y.a === e && y.b === p));
    s.day = 1477; dozeStep(s); expect(on()).toBe(true);
    s.day = 1567; w.hot = 1300; dozeStep(s); expect(on()).toBe(true); // gerade erst gekämpft
    delete w.hot; dozeStep(s); expect(on()).toBe(false);
  });
  it('Ohne Sieg keine Parade; Heimkehrer werden Rekruten', () => {
    const { s, p } = ended(0);
    expect(afterBlock(s, 'parade')).toBe('won');
    expect(applyCommand(s, p, { t: 'aftermath', id: 'parade' })).toBe(false);
    s.countries[p].manpower = 0;
    const men = s.armies.filter((a) => a.owner === p && a.kind !== 'fleet').reduce((n, a) => n + a.strength, 0);
    expect(applyCommand(s, p, { t: 'aftermath', id: 'home' })).toBe(true);
    expect(s.countries[p].manpower).toBeCloseTo(men * 0.2, 0);
  });
  it('Kein Bericht für einen Krieg nur auf dem Papier, und nach 90 Tagen verfällt er', () => {
    const { s, p } = ended(5);
    const t = createGame(scn, 3), q = (t.player = p), f = t.countries.findIndex((c) => c.tag === 'CZE');
    t.day = 100; declareWar(t, q, f); t.day += 50; makePeace(t, q, f);
    expect(t.aftermath).toBeUndefined();
    s.day += 91; tick(s);
    expect(s.aftermath).toBeUndefined();
  });
  it('Land aus dem Friedensvertrag zählt mit, in beide Richtungen', () => {
    const { s, p, e } = ended(5);
    delete s.aftermath; s.truces = [];
    declareWar(s, p, e); s.day += 30;
    noteBattle(s, p, e); noteLand(s, p, e, 12); noteLand(s, e, p, 2);
    noteEnd(s, p, e);
    expect(s.aftermath!.cells).toBe(10);
  });
  it('Texte in beiden Sprachen', () => { for (const k of Object.keys(deFront).filter((x) => /^(af|ev_af)/.test(x))) expect((enFront as Record<string, string>)[k], k).toBeTruthy(); });
});
it('Bringt der Friedensvertrag etwas ein, zählt das als Sieg', () => {
  const s = createGame(scn, 3), id = (x: string) => s.countries.findIndex((c) => c.tag === x), p = (s.player = id('DEU')), e = id('POL');
  s.day = 100; declareWar(s, p, e); s.day += 60;
  noteBattle(s, p, e); s.countries[e].treasury = 500;
  signTreaty(s, p, e, ['gold']);
  expect(s.aftermath?.foe).toBe(e);
  expect(s.events.some((x) => x.type === 'treaty')).toBe(true); expect(s.aftermath?.deal).toBe(true); expect(afterOutcome(s.aftermath!)).toBe('won');
});
