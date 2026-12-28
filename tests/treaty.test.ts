// Friedensverträge mit Klauseln und Ultimaten.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, atWar, allied, clauseCost, clauseOptions, borderLand, cityLand, createGame, isGive, loadGame, relation, saveGame, tick, treatyBudget, treatyRest, ultimatumAnswer, ultimatumOptions, type GameState } from '../src/sim';
import { updateGeography, updateStats } from '../src/sim/state';
import { aiTreaty, applyClause, fairSwap, offeredDeal, treatyStep } from '../src/sim/treaty';
import { cheapPeace } from '../src/sim/ways';
import { ultimatumStep } from '../src/sim/ultimatum';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const id = (s: GameState, tag: string) => s.countries.findIndex((c) => c.tag === tag);
const cells = (s: GameState, o: number, core: number) => [...s.landCells].filter((i) => s.owner[i] === o && s.core[i] === core);
function peaceful(tag = 'DEU', foe = 'CZE') {
  const s = createGame(scn, 5, { aiAggression: 0 });
  s.player = id(s, tag);
  s.truces = []; s.alliances = [];
  return { s, p: s.player, e: id(s, foe) };
}
/** Krieg, in dem `p` einen Anteil des gegnerischen Landes hält. */
function winning(share = 0.4, tag = 'DEU', foe = 'CZE') {
  const g = peaceful(tag, foe), { s, p, e } = g;
  applyCommand(s, p, { t: 'declareWar', target: e });
  const land = cells(s, e, e).filter((i) => i !== s.countries[e].capital && !s.cities!.some((c) => c.cell === i));
  const take = land.slice(0, Math.floor(land.length * share));
  for (const i of take) s.owner[i] = p;
  s.wars.find((w) => w.a === p && w.b === e)!.takenA = take.length;
  updateStats(s); updateGeography(s);
  return { ...g, taken: take.length };
}

describe('Friedensvertrag', () => {
  it('Forderungen kosten Punkte, Zugeständnisse bringen welche', () => {
    const { s, p, e } = winning();
    const budget = treatyBudget(s, p, e);
    expect(budget).toBeGreaterThan(20);
    const gold = clauseCost(s, p, e, 'gold');
    expect(treatyRest(s, p, e, ['gold'])).toBe(budget - gold);
    expect(treatyRest(s, p, e, ['land'])).toBe(budget + clauseCost(s, p, e, 'land'));
    expect(clauseOptions(s, p, e)).toContain('humble');
  });
  it('ein tragbarer Vertrag beendet den Krieg und wirkt', () => {
    const { s, p, e } = winning();
    const mine = s.countries[p].treasury, his = s.countries[e].treasury;
    expect(applyCommand(s, p, { t: 'treaty', target: e, list: ['gold', 'humble'] })).toBe(true);
    expect(atWar(s, p, e)).toBe(false);
    expect(s.countries[p].treasury).toBeGreaterThan(mine);
    expect(s.countries[p].treasury + s.countries[e].treasury).toBeCloseTo(mine + his);
    expect(s.events.some((x) => x.type === 'treaty' && x.by === p)).toBe(true);
  });
  it('zu viel, doppelt oder Unbekanntes wird abgelehnt, ohne etwas zu ändern', () => {
    const { s, p, e } = winning(0.05);
    s.countries[e].weary = 0;
    const all = clauseOptions(s, p, e).filter((c) => !isGive(c));
    expect(treatyRest(s, p, e, all)).toBeLessThan(0);
    const before = s.countries[p].treasury;
    expect(applyCommand(s, p, { t: 'treaty', target: e, list: all })).toBe(false);
    for (const bad of [['gold', 'gold'], ['quatsch'], ['city:99999'], ['city:'], ['free:-1'], ['vassal']]) expect(applyCommand(s, p, { t: 'treaty', target: e, list: bad })).toBe(false);
    expect(atWar(s, p, e)).toBe(true);
    expect(s.countries[p].treasury).toBe(before);
  });
  it('Land zurückgeben gibt alles Kernland frei', () => {
    const { s, p, e, taken } = winning();
    expect(cells(s, p, e)).toHaveLength(taken);
    expect(applyCommand(s, p, { t: 'treaty', target: e, list: ['land', 'repar'] })).toBe(true);
    expect(cells(s, p, e)).toHaveLength(0);
    expect(s.treaties).toHaveLength(1);
  });
  it('Reparationen fließen täglich und enden mit neuem Krieg', () => {
    const { s, p, e } = winning();
    applyCommand(s, p, { t: 'treaty', target: e, list: ['repar'] });
    s.countries[e].treasury = 1000;
    const a = s.countries[p].treasury;
    treatyStep(s);
    expect(s.countries[p].treasury).toBeGreaterThan(a);
    expect(s.countries[e].treasury).toBeLessThan(1000);
    expect(loadGame(saveGame(s)).treaties).toEqual(s.treaties);
    s.truces = [];
    applyCommand(s, e, { t: 'declareWar', target: p });
    treatyStep(s);
    expect(s.treaties).toHaveLength(0);
  });
  it('Abrüstung verkleinert das Heer und begrenzt es', () => {
    const { s, p, e } = winning();
    const men = s.stats[e].armyStrength;
    applyCommand(s, p, { t: 'treaty', target: e, list: ['disarm'] });
    expect(s.stats[e].armyStrength).toBeLessThan(men * 0.65);
    s.countries[e].treasury = 1e6; s.countries[e].manpower = 1e6;
    let made = 0;
    for (let i = 0; i < 20; i++) if (applyCommand(s, e, { t: 'recruit' })) made++;
    expect(made).toBeLessThan(3);
  });
  it('eine Stadt wechselt mit Umland den Besitzer, nie die Hauptstadt', () => {
    const { s, p, e } = winning(0, 'POL', 'UKR');
    const c = clauseOptions(s, p, e).find((x) => x.startsWith('city:'))!;
    expect(clauseCost(s, p, e, c)).toBeGreaterThan(12);
    const n = Number(c.split(':')[1]), land = cityLand(s, p, e, n);
    expect(land).not.toContain(s.countries[e].capital);
    applyClause(s, p, e, c);
    expect(land.every((i) => s.owner[i] === p)).toBe(true);
    expect(s.owner[s.countries[e].capital]).toBe(e);
  });
  it('ein Grenzgebiet ist zusammenhängend und liegt an der Grenze', () => {
    const { s, p, e } = winning(0);
    const land = borderLand(s, p, e);
    expect(land.length).toBeGreaterThan(2);
    expect(land.every((i) => s.owner[i] === e)).toBe(true);
    applyClause(s, p, e, 'border');
    expect(land.every((i) => s.owner[i] === p)).toBe(true);
    expect(s.countries[e].alive).toBe(true);
  });
  it('ein befreites Land ersteht neu, frei und dankbar', () => {
    const { s, p, e } = peaceful('DEU', 'POL');
    const x = id(s, 'CZE');
    for (const i of cells(s, x, x)) s.owner[i] = e;
    s.armies = s.armies.filter((a) => a.owner !== x);
    s.countries[x].alive = false; s.countries[x].fellOn = s.day;
    updateStats(s);
    applyCommand(s, p, { t: 'declareWar', target: e });
    expect(clauseOptions(s, p, e)).toContain('free:' + x);
    applyClause(s, p, e, 'free:' + x);
    expect(s.countries[x].alive).toBe(true);
    expect(s.countries[x].overlord).toBe(-1);
    expect(cells(s, x, x).length).toBeGreaterThan(20);
    expect(relation(s, p, x)).toBeGreaterThan(40);
    expect(atWar(s, x, e)).toBe(false);
  });
  it('die KI bietet dem Spieler als Verlierer etwas an; Annehmen setzt es um', () => {
    const { s, p, e } = winning();
    expect(aiTreaty(s, e, p)).toBe(true);
    const d = offeredDeal(s, e);
    expect(d.by).toBe(p);
    expect(d.list.length).toBeGreaterThan(0);
    expect(applyCommand(s, p, { t: 'acceptPeace', target: e })).toBe(true);
    expect(atWar(s, p, e)).toBe(false);
    expect(s.events.some((x) => x.type === 'treaty')).toBe(true);
  });
  it('Ablehnen verwirft das Angebot', () => {
    const { s, p, e } = winning();
    aiTreaty(s, e, p);
    applyCommand(s, p, { t: 'rejectPeace', target: e });
    expect(offeredDeal(s, e).list).toHaveLength(0);
  });
});

describe('Ultimatum', () => {
  it('ein viel schwächeres Land gibt nach Ablauf der Frist nach', () => {
    const { s, p, e } = peaceful();
    s.alliances.push({ a: e, b: id(s, 'POL'), since: 0 });
    for (const a of s.armies) if (a.owner === p) a.strength *= 40;
    for (const a of s.armies) if (a.owner === e || a.owner === id(s, 'POL')) a.strength = 1000;
    updateStats(s);
    expect(ultimatumAnswer(s, p, e, 'allies').ok).toBe(true);
    expect(applyCommand(s, p, { t: 'ultimatum', target: e, what: 'allies' })).toBe(true);
    expect(allied(s, e, id(s, 'POL'))).toBe(true);
    s.day += 20; ultimatumStep(s);
    expect(allied(s, e, id(s, 'POL'))).toBe(false);
    expect(s.ultimata).toHaveLength(0);
  });
  it('ein Nein gibt einen Kriegsgrund ohne Bedrohung; Nichtstun ist ein Bluff', () => {
    for (const fight of [true, false]) {
      const { s, p, e } = peaceful();
      for (const a of s.armies) if (a.owner === p) a.strength = 1000;
      updateStats(s);
      applyCommand(s, p, { t: 'ultimatum', target: e, what: 'humble' });
      s.day += 20; ultimatumStep(s);
      expect(s.claims).toHaveLength(1);
      if (fight) {
        const threat = s.countries[p].threat;
        applyCommand(s, p, { t: 'declareWar', target: e });
        expect(s.countries[p].threat).toBe(threat);
      } else {
        s.day += 180; ultimatumStep(s);
        expect(s.claims).toHaveLength(0);
        expect(s.countries[p].bluff).toBeGreaterThan(s.day);
      }
    }
  });
  it('nur eines zugleich, einmal im Jahr, nicht gegen Verbündete', () => {
    const { s, p, e } = peaceful();
    expect(ultimatumOptions(s, p, e).length).toBeGreaterThan(1);
    expect(applyCommand(s, p, { t: 'ultimatum', target: e, what: 'gold' })).toBe(false);
    expect(applyCommand(s, p, { t: 'ultimatum', target: e, what: 'humble' })).toBe(true);
    expect(applyCommand(s, p, { t: 'ultimatum', target: id(s, 'POL'), what: 'humble' })).toBe(false);
    s.ultimata = [];
    expect(applyCommand(s, p, { t: 'ultimatum', target: e, what: 'humble' })).toBe(false);
  });
  it('der Spieler kann nachgeben oder ablehnen; ohne Antwort gilt es als Nein', () => {
    const { s, p, e } = peaceful('CZE', 'DEU');
    applyCommand(s, e, { t: 'ultimatum', target: p, what: 'humble' });
    const stab = s.countries[p].stab ?? 60;
    expect(loadGame(saveGame(s)).ultimata).toHaveLength(1);
    expect(applyCommand(s, p, { t: 'answerUltimatum', target: e, yes: true })).toBe(true);
    expect(s.countries[p].stab).toBe(stab - 12);
    expect(applyCommand(s, p, { t: 'answerUltimatum', target: e, yes: true })).toBe(false);
  });
});

it('zwei Jahre mit KI laufen ohne Fehler und bleiben reproduzierbar', () => {
  const run = () => { const s = createGame(scn, 9, { aiAggression: 1.6 }); for (let d = 0; d < 500; d++) tick(s); return `${s.rng}:${s.wars.length}:${s.treaties?.length ?? 0}:${s.countries.reduce((n, c) => n + c.treasury, 0)}`; };
  const a = run();
  expect(a).not.toContain('NaN');
  expect(run()).toBe(a);
}, 120000);

describe('Heimat zurück', () => {
  /** Beide halten Land des anderen. */
  const mixed = (mine: number, theirs: number) => {
    const { s, p, e } = peaceful();
    applyCommand(s, p, { t: 'declareWar', target: e });
    const w = s.wars.find((x) => x.a === p && x.b === e)!;
    const take = (from: number, to: number, n: number) => { const l = cells(s, from, from).filter((i) => i !== s.countries[from].capital && !s.cities!.some((c) => c.cell === i)).slice(0, n); for (const i of l) s.owner[i] = to; return l.length; };
    w.takenA = take(e, p, mine); w.takenB = take(p, e, theirs);
    s.ownerVersion++; updateStats(s); updateGeography(s);
    return { s, p, e, w };
  };
  it('wer klar vorn liegt, bekommt mit dem Frieden auch das eigene Land zurück', () => {
    const { s, p, e } = mixed(40, 6);
    expect(cheapPeace(s, e)).toEqual(['back']);
    expect(applyCommand(s, p, { t: 'treaty', target: e, list: ['back'] })).toBe(true);
    expect(atWar(s, p, e)).toBe(false);
    expect(cells(s, e, p)).toHaveLength(0);
    expect(cells(s, p, e).length).toBeGreaterThan(30);
  });
  it('zwei Bots mit ausgeglichener Bilanz tauschen besetztes Land zurück', () => {
    const { s, p, e, w } = mixed(12, 12);
    s.player = id(s, 'BRA'); w.start = s.day - 1600;
    s.armies = s.armies.filter((x) => x.owner !== p && x.owner !== e);
    updateStats(s);
    expect(fairSwap(s, p, e)).toBe(true);
    expect(aiTreaty(s, p, e)).toBe(true);
    expect(cells(s, e, p).length + cells(s, p, e).length).toBe(0);
  });
  it('viel gegen wenig wird nicht getauscht', () => {
    const { s, p, e } = mixed(40, 6);
    expect(fairSwap(s, p, e)).toBe(false);
  });
});
