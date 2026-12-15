import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { decodeSave } from '../src/save';
import { applyCommand, createGame, loadGame, saveGame, tick, atWar, type GameState } from '../src/sim';
import { addRelation, allied, diplomacyStep, relation } from '../src/sim/diplomacy';
import { checkVictory, controlShare, ranking, resign } from '../src/sim/victory';
import { PathFinder } from '../src/sim/path';
import { NONE } from '../src/sim/types';
import { DIPLO_INTERVAL } from '../src/sim/balance';

const scn = buildScenario(JSON.parse(fs.readFileSync('public/data/modern.json', 'utf8')));
const id = (s: GameState, tag: string) => s.countries.find((c) => c.tag === tag)!.id;
// Diese Tests prüfen die Mechanik ab einem neutralen Start: Grundhaltungen (±20) ausgeblendet
const quiet = (seed = 1) => { const s = createGame(scn, seed, { aiAggression: 0 }); s.relations.fill(0); return s; };

describe('Beziehungen und Bedrohung', () => {
  it('Kriegserklärung verschlechtert Beziehungen und erhöht die Bedrohung', () => {
    const s = quiet();
    const deu = id(s, 'DEU'), pol = id(s, 'POL'), cze = id(s, 'CZE');
    expect(applyCommand(s, deu, { t: 'declareWar', target: pol })).toBe(true);
    expect(relation(s, deu, pol)).toBe(-60);
    expect(relation(s, pol, deu)).toBe(-60);
    expect(relation(s, deu, cze)).toBe(-10); // Nachbar des Opfers
    expect(s.countries[deu].threat).toBeGreaterThan(0);
  });

  it('Beziehungen verbessern kostet Gold und hat eine Wartezeit', () => {
    const s = quiet();
    const deu = id(s, 'DEU'), fra = id(s, 'FR1');
    const gold = s.countries[deu].treasury;
    expect(applyCommand(s, deu, { t: 'improveRelations', target: fra })).toBe(true);
    expect(relation(s, deu, fra)).toBe(20);
    expect(s.countries[deu].treasury).toBeLessThan(gold);
    expect(applyCommand(s, deu, { t: 'improveRelations', target: fra })).toBe(false);
  });

  it('Beziehungen kehren langsam zur Mitte zurück', () => {
    const s = quiet();
    const a = id(s, 'PRT'), b = id(s, 'JPN'); // weit entfernt, kein Bündnis zu erwarten
    addRelation(s, a, b, 40);
    for (let d = 0; d < 300; d++) tick(s);
    expect(relation(s, a, b)).toBeLessThan(40);
    expect(relation(s, a, b)).toBeGreaterThanOrEqual(0);
  });
});

describe('Bündnisse', () => {
  function alliedPair() {
    const s = quiet();
    const deu = id(s, 'DEU'), fra = id(s, 'FR1');
    addRelation(s, deu, fra, 40);
    expect(applyCommand(s, deu, { t: 'proposeAlliance', target: fra })).toBe(true);
    return { s, deu, fra };
  }

  it('KI lehnt ohne gute Beziehungen ab', () => {
    const s = quiet();
    expect(applyCommand(s, id(s, 'DEU'), { t: 'proposeAlliance', target: id(s, 'FR1') })).toBe(false);
    expect(s.alliances.length).toBe(0);
  });

  it('zweimal Beziehungen verbessern reicht für ein Bündnis', () => {
    const s = quiet();
    const deu = id(s, 'DEU'), aut = id(s, 'AUT');
    expect(applyCommand(s, deu, { t: 'improveRelations', target: aut })).toBe(true);
    expect(applyCommand(s, deu, { t: 'proposeAlliance', target: aut })).toBe(false);
    while (s.countries[deu].nextImprove > s.day) tick(s);
    s.countries[deu].treasury += 1000;
    expect(applyCommand(s, deu, { t: 'improveRelations', target: aut })).toBe(true);
    expect(applyCommand(s, deu, { t: 'proposeAlliance', target: aut })).toBe(true);
  });

  it('Verbündete treten Verteidigungskriegen bei und sind selbst kein Ziel', () => {
    const { s, deu, fra } = alliedPair();
    expect(allied(s, deu, fra)).toBe(true);
    expect(applyCommand(s, deu, { t: 'declareWar', target: fra })).toBe(false);
    const pol = id(s, 'POL');
    expect(applyCommand(s, pol, { t: 'declareWar', target: deu })).toBe(true);
    expect(atWar(s, fra, pol)).toBe(true);
    expect(s.events.some((e) => e.type === 'callToArms' && e.ally === fra && e.against === pol)).toBe(true);
  });

  it('Angriffskriege ziehen Verbündete nicht mit', () => {
    const { s, deu, fra } = alliedPair();
    const pol = id(s, 'POL');
    applyCommand(s, deu, { t: 'declareWar', target: pol });
    expect(atWar(s, fra, pol)).toBe(false);
  });

  it('Verbündete haben Durchmarschrecht', () => {
    const { s, deu, fra } = alliedPair();
    expect(PathFinder.passable(s, s.countries[fra].capital, deu)).toBe(true);
    applyCommand(s, deu, { t: 'breakAlliance', target: fra });
    expect(PathFinder.passable(s, s.countries[fra].capital, deu)).toBe(false);
    expect(relation(s, deu, fra)).toBeLessThan(40);
  });
});

describe('Vasallen', () => {
  function beaten() {
    const s = quiet(3);
    const deu = id(s, 'DEU'), cze = id(s, 'CZE');
    applyCommand(s, deu, { t: 'declareWar', target: cze });
    const war = s.wars.find((w) => w.a === deu)!;
    war.takenA = 200; // klar verloren für Tschechien
    return { s, deu, cze };
  }

  it('Besiegte KI nimmt die Unterwerfung an und zahlt Tribut', () => {
    const { s, deu, cze } = beaten();
    expect(applyCommand(s, deu, { t: 'offerPeace', target: cze, terms: 'vassal' })).toBe(true);
    expect(s.countries[cze].overlord).toBe(deu);
    expect(atWar(s, deu, cze)).toBe(false);
    const before = s.countries[deu].treasury;
    const czeBefore = s.countries[cze].treasury;
    tick(s);
    const czeIncome = s.stats[cze].income;
    expect(s.countries[deu].treasury - before).toBeGreaterThan(s.stats[deu].income - s.stats[deu].upkeep + czeIncome * 0.19);
    expect(s.countries[cze].treasury - czeBefore).toBeLessThan(czeIncome);
    // Vasallen erklären keine Kriege
    expect(applyCommand(s, cze, { t: 'declareWar', target: id(s, 'AUT') })).toBe(false);
  });

  it('lehnt die Unterwerfung bei offenem Krieg ab', () => {
    const s = quiet(3);
    const deu = id(s, 'DEU'), cze = id(s, 'CZE');
    applyCommand(s, deu, { t: 'declareWar', target: cze });
    expect(applyCommand(s, deu, { t: 'offerPeace', target: cze, terms: 'vassal' })).toBe(false);
    expect(s.countries[cze].overlord).toBe(-1);
  });

  it('Vasallen kämpfen für den Lehnsherrn und können sich lösen', () => {
    const { s, deu, cze } = beaten();
    applyCommand(s, deu, { t: 'offerPeace', target: cze, terms: 'vassal' });
    const pol = id(s, 'POL');
    applyCommand(s, pol, { t: 'declareWar', target: deu });
    expect(atWar(s, cze, pol)).toBe(true);
    expect(applyCommand(s, cze, { t: 'independence' })).toBe(true);
    expect(s.countries[cze].overlord).toBe(-1);
    expect(atWar(s, cze, deu)).toBe(true);
  });

  it('der Spieler bekommt die Forderung als Angebot', () => {
    const s = quiet(3);
    const deu = id(s, 'DEU'), cze = id(s, 'CZE');
    s.player = cze;
    applyCommand(s, deu, { t: 'declareWar', target: cze });
    expect(applyCommand(s, deu, { t: 'offerPeace', target: cze, terms: 'vassal' })).toBe(true);
    expect(s.events.some((e) => e.type === 'vassalDemand' && e.to === cze)).toBe(true);
    expect(s.countries[cze].overlord).toBe(-1);
    expect(applyCommand(s, cze, { t: 'acceptPeace', target: deu, terms: 'vassal' })).toBe(true);
    expect(s.countries[cze].overlord).toBe(deu);
  });
});

describe('Siegziele', () => {
  it('Endlos ist Standard und endet nie', () => {
    const s = quiet();
    s.player = id(s, 'DEU');
    for (let d = 0; d < 30; d++) tick(s);
    expect(s.settings.victory.type).toBe('endless');
    expect(s.result).toBeNull();
  });

  it('Vorherrschaft: 40 % der Länderzellen inklusive Vasallen', () => {
    const s = quiet();
    const p = (s.player = id(s, 'RUS'));
    s.settings.victory = { type: 'domination' };
    expect(controlShare(s, p)).toBeLessThan(0.4);
    let k = 0;
    for (const i of s.landCells) if (s.core[i] !== NONE && k++ % 2 === 0) s.owner[i] = p;
    s.day = 4;
    tick(s);
    expect(s.result).toBeNull(); // erst halten
    expect(s.holdDays).toBe(5);
    expect(s.countries[p].threat).toBeGreaterThanOrEqual(60); // die Welt reagiert
    s.holdDays = 360;
    s.day = 9;
    tick(s);
    expect(s.result).toMatchObject({ won: true, goal: 'domination' });
  });

  it('Kontinent: Ozeanien vollständig beherrschen', () => {
    const s = quiet();
    const p = (s.player = id(s, 'AU1'));
    s.settings.victory = { type: 'continent', continent: 'OC' };
    for (const i of s.landCells) {
      const c = s.core[i];
      if (c !== NONE && s.countries[c].continent === 'OC' && c !== id(s, 'NZ1')) s.owner[i] = p;
    }
    s.countries[id(s, 'NZ1')].overlord = p; // Vasall zählt mit
    s.day = 5;
    checkVictory(s);
    expect(s.result).toBeNull();
    s.holdDays = 85;
    checkVictory(s);
    expect(s.result?.won).toBe(true);
  });

  it('Überleben und Zeitlimit enden zum Stichtag', () => {
    const s = quiet();
    s.player = id(s, 'LUX');
    s.settings.victory = { type: 'survival', years: 1 };
    s.day = 365;
    checkVictory(s);
    expect(s.result?.won).toBe(true);

    const t = quiet();
    t.player = id(t, 'LUX');
    t.settings.victory = { type: 'timeLimit', years: 1 };
    t.day = 365;
    checkVictory(t);
    expect(t.result?.won).toBe(false);
    expect(ranking(t)[0].id).not.toBe(t.player);
  });

  it('Ausscheiden ist eine Niederlage', () => {
    const s = quiet();
    const lux = (s.player = id(s, 'LUX'));
    for (const i of s.landCells) if (s.owner[i] === lux) s.owner[i] = id(s, 'DEU');
    tick(s);
    expect(s.result).toMatchObject({ won: false });
  });
});

describe('Spielstände', () => {
  it('Bündnisse, Vasallen, Beziehungen und Ziel überstehen Speichern und Laden', () => {
    const s = quiet(3);
    const deu = id(s, 'DEU'), fra = id(s, 'FR1'), cze = id(s, 'CZE');
    s.player = deu;
    s.settings.victory = { type: 'continent', continent: 'EU' };
    addRelation(s, deu, fra, 40);
    applyCommand(s, deu, { t: 'proposeAlliance', target: fra });
    applyCommand(s, deu, { t: 'declareWar', target: cze });
    s.wars.find((w) => w.a === deu)!.takenA = 200;
    applyCommand(s, deu, { t: 'offerPeace', target: cze, terms: 'vassal' });
    for (let d = 0; d < 40; d++) tick(s);
    const t = loadGame(saveGame(s));
    expect(t.alliances).toEqual(s.alliances);
    expect(t.countries[cze].overlord).toBe(deu);
    expect(relation(t, deu, fra)).toBe(relation(s, deu, fra));
    expect(t.settings.victory).toEqual({ type: 'continent', continent: 'EU' });
    expect(PathFinder.passable(t, t.countries[fra].capital, deu)).toBe(true);
    for (let d = 0; d < 60; d++) { tick(s); tick(t); }
    expect(saveGame(t)).toBe(saveGame(s));
  }, 60000);

  it('Version-1-Stand wird mit neutraler Diplomatie übernommen', async () => {
    const { state, migrated } = await decodeSave(new Uint8Array(fs.readFileSync('tests/fixtures/saves/v1.meridian')));
    expect(migrated).toBe(true);
    expect(state.alliances).toEqual([]);
    expect(state.relations.length).toBe(state.countries.length ** 2);
    expect(state.relations.every((r) => r === 0)).toBe(true);
    expect(state.settings.victory).toEqual({ type: 'endless' });
    expect(state.result).toBeNull();
    expect(state.countries.find((c) => c.tag === 'DEU')!.continent).toBe('EU');
    expect(state.countries.find((c) => c.tag === 'BRA')!.continent).toBe('SA');
    expect(state.countries.every((c) => c.overlord === -1 && c.threat === 0)).toBe(true);
  });
});

describe('Bedrohung sinkt bei Verlusten', () => {
  it('wer erobertes Land wieder verliert, wirkt weniger bedrohlich', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const de = id(s, 'DEU'), pl = id(s, 'POL');
    const take = s.landCells.filter((i) => s.core[i] === pl && s.countries[pl].capital !== i).slice(0, 60);
    const step = () => { for (let d = 0; d < DIPLO_INTERVAL; d++) tick(s); };
    step();
    s.countries[de].threat = 0;
    for (const i of take) s.owner[i] = de;
    s.ownerVersion++;
    step();
    const high = s.countries[de].threat;
    expect(high).toBeGreaterThan(5);
    for (const i of take) s.owner[i] = pl;
    s.ownerVersion++;
    step();
    expect(s.countries[de].threat).toBeLessThan(high * 0.75);
  });
});

describe('Aufgeben', () => {
  it('beendet das Spiel als Niederlage, nur einmal', () => {
    const s = quiet();
    s.player = id(s, 'DEU');
    tick(s);
    s.events.length = 0;
    expect(resign(s)).toBe(true);
    expect(s.result).toMatchObject({ won: false, resigned: true });
    expect(s.events.some((e) => e.type === 'victory' && !e.won)).toBe(true);
    expect(resign(s)).toBe(false);
    for (let d = 0; d < 10; d++) tick(s);
    expect(s.result?.resigned).toBe(true);
    expect(loadGame(saveGame(s)).result).toMatchObject({ won: false, resigned: true });
  });
});

describe('Grundhaltungen und Gesandte', () => {
  it('Länder starten mit festen Sympathien und Rivalitäten und kehren zu ihnen zurück', () => {
    const s = createGame(scn, 1, { aiAggression: 0 });
    const n = s.countries.length;
    let pos = 0, neg = 0;
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
      const r = s.relations[a * n + b];
      expect(Math.abs(r)).toBeLessThanOrEqual(20);
      if (r >= 10) pos++; else if (r <= -10) neg++;
    }
    expect(pos).toBeGreaterThan(1000);
    expect(neg).toBeGreaterThan(1000);
    const a = id(s, 'PRT'), b = id(s, 'JPN'), base = relation(s, a, b);
    addRelation(s, a, b, 40);
    for (let k = 0; k < 30; k++) { s.day += DIPLO_INTERVAL; diplomacyStep(s); }
    expect(Math.abs(relation(s, a, b) - base)).toBeLessThanOrEqual(2);
    // Anderer Spielstart, andere Grundhaltungen
    const t = createGame(scn, 2, { aiAggression: 0 });
    expect(t.relations.some((v, i) => v !== s.relations[i])).toBe(true);
  });

  it('freundliche Länder schicken dem Spieler Gesandte', () => {
    const s = createGame(scn, 1, { aiAggression: 0 });
    const deu = id(s, 'DEU');
    s.player = deu;
    let envoys = 0;
    for (let k = 0; k < 24; k++) { s.events = []; s.day += DIPLO_INTERVAL; diplomacyStep(s); envoys += s.events.filter((e) => e.type === 'envoy' && e.to === deu).length; }
    expect(envoys).toBeGreaterThan(0);
  });
});
