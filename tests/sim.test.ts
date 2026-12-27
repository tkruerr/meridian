import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildScenario, encodeRle, decodeRle } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, saveGame, tick, dateOf, NONE, hasAccess, ARMY_SIZE, UPKEEP_PER_1000_PER_DAY, adminShare, mercsAvailable, nextMercDay, heldCoreOf, reparations, decodeReplayFrame, replayFrameAt, canSubsidize, subsidyCost } from '../src/sim';
import { ADMIN_MAX, MIN_RECRUIT, BASE_INCOME } from '../src/sim/balance';
import { aiAcceptsPeace, aiWarGoalReached, canRally, vassalize } from '../src/sim/actions';
import { wearyStep } from '../src/sim/tick';
import { canBuild, projectCost } from '../src/sim/projects';
import { canDemandTribute, tributeAmount, tributeAnswer } from '../src/sim/tribute';
import { canIncite, restlessLands, revolt, revoltChance, revoltStep } from '../src/sim/revolt';
import { rebuildWarMatrix, updateStats } from '../src/sim/state';
import { occupyAround, siegeDays, updateGuard } from '../src/sim/war';
import { addRelation, aiAcceptsAlliance, allianceAnswer, canGuarantee, formAlliance, guarantorsOf, relation, warJoiners } from '../src/sim/diplomacy';

function scenario() {
  const meta = JSON.parse(fs.readFileSync('public/data/modern.json', 'utf8'));
  return buildScenario(meta);
}
const scn = scenario();
const byTag = (s: ReturnType<typeof createGame>, tag: string) => s.countries.find((c) => c.tag === tag)!.id;

describe('Weltdaten', () => {
  it('RLE ist umkehrbar', () => {
    const back = decodeRle(encodeRle(scn.grid), scn.grid.length);
    expect(back.every((v, i) => v === scn.grid[i])).toBe(true);
  });
  it('alle Länder haben Fläche und eine eigene Hauptstadt', () => {
    expect(scn.countries.length).toBe(199);
    scn.countries.forEach((c, id) => expect(scn.grid[c.capital]).toBe(id));
  });
});

describe('Simulation', () => {
  it('startet mit sinnvoller Wirtschaft', () => {
    const s = createGame(scn, 1);
    const de = s.stats[byTag(s, 'DEU')];
    expect(de.income).toBeGreaterThan(0);
    expect(s.countries[byTag(s, 'DEU')].treasury).toBeGreaterThan(0);
    expect(dateOf(s)).toBe('2026-01-01');
  });

  it('lässt auch Kleinstaaten eine Armee halten', () => {
    const s = createGame(scn, 1);
    for (const c of s.countries) {
      const st = s.stats[c.id];
      if (!c.alive || st.manpowerCap < MIN_RECRUIT) continue;
      const upkeep = (Math.min(ARMY_SIZE, st.manpowerCap) / 1000) * UPKEEP_PER_1000_PER_DAY * c.costFactor;
      expect(upkeep, c.tag).toBeLessThan(st.income);
    }
  });

  it('ist deterministisch', () => {
    const run = () => {
      const s = createGame(scn, 42);
      for (let d = 0; d < 400; d++) tick(s);
      return saveGame(s);
    };
    expect(run()).toBe(run());
  }, 60000);

  it('Krieg: Armeen marschieren, kämpfen und erobern', () => {
    const s = createGame(scn, 7, { aiAggression: 0 });
    const fra = byTag(s, 'FR1'), deu = byTag(s, 'DEU');
    s.player = deu;
    expect(applyCommand(s, deu, { t: 'declareWar', target: fra })).toBe(true);
    for (let k = 0; k < 4; k++) applyCommand(s, deu, { t: 'recruit' });
    const ids = s.armies.filter((a) => a.owner === deu).map((a) => a.id);
    expect(ids.length).toBeGreaterThan(0);
    expect(applyCommand(s, deu, { t: 'move', ids, cell: s.countries[fra].capital })).toBe(true);
    for (let d = 0; d < 200; d++) tick(s);
    const war = s.wars.find((w) => w.a === deu)!;
    expect(war.takenA).toBeGreaterThan(0);
    expect(s.events.length).toBeGreaterThanOrEqual(0);
  }, 60000);

  it('neutrale Länder sind gesperrt', () => {
    const s = createGame(scn, 7, { aiAggression: 0 });
    const deu = byTag(s, 'DEU'), fra = byTag(s, 'FR1');
    applyCommand(s, deu, { t: 'recruit' });
    const a = s.armies.find((x) => x.owner === deu)!;
    expect(applyCommand(s, deu, { t: 'move', ids: [a.id], cell: s.countries[fra].capital })).toBe(false);
  });

  it('Frieden beendet den Krieg und setzt einen Waffenstillstand', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const a = byTag(s, 'POL'), b = byTag(s, 'CZE');
    applyCommand(s, a, { t: 'declareWar', target: b });
    applyCommand(s, a, { t: 'acceptPeace', target: b });
    expect(s.wars.length).toBe(0);
    expect(applyCommand(s, a, { t: 'declareWar', target: b })).toBe(false);
  });

  it('10 Jahre KI-Welt laufen stabil und schnell', () => {
    const s = createGame(scn, 99);
    const t0 = performance.now();
    let wars = 0, maxArmies = 0;
    for (let d = 0; d < 3650; d++) {
      tick(s);
      wars += s.events.filter((e) => e.type === 'war').length;
      maxArmies = Math.max(maxArmies, s.armies.length);
    }
    const ms = (performance.now() - t0) / 3650;
    const alive = s.countries.filter((c) => c.alive).length;
    console.log(`10 Jahre: ${ms.toFixed(2)} ms/Tag, Kriege ${wars}, max. Armeen ${maxArmies}, Länder übrig ${alive}`);
    for (const c of s.countries) {
      expect(Number.isFinite(c.treasury)).toBe(true);
      if (c.alive) expect(s.owner[c.capital]).toBe(c.id);
    }
    expect(wars).toBeGreaterThan(0);
    expect(alive).toBeGreaterThan(100);
    expect(s.armies.every((a) => s.owner[a.cell] === a.owner || s.terrain[a.cell] === 0 || s.owner[a.cell] === NONE || hasAccess(s, a.owner, s.owner[a.cell]) || s.wars.some((w) => (w.a === a.owner || w.b === a.owner)))).toBe(true);
    expect(ms).toBeLessThan(20);
  }, 180000);

  it('Speichern und Laden ergibt denselben Verlauf', () => {
    const s = createGame(scn, 5);
    for (let d = 0; d < 200; d++) tick(s);
    const t = loadGame(saveGame(s));
    for (let d = 0; d < 100; d++) { tick(s); tick(t); }
    expect(saveGame(t)).toBe(saveGame(s));
  }, 60000);

  it('Kontrollzone: neben einer Verteidigerarmee wird nichts besetzt', () => {
    const s = createGame(scn, 7, { aiAggression: 0 });
    const deu = byTag(s, 'DEU'), pol = byTag(s, 'POL');
    applyCommand(s, pol, { t: 'declareWar', target: deu });
    const def = applyCommand(s, deu, { t: 'recruit' }) && s.armies.find((a) => a.owner === deu)!;
    applyCommand(s, pol, { t: 'recruit' });
    const att = s.armies.find((a) => a.owner === pol)!;
    // Angreifer steht drei Felder westlich der Verteidigerarmee (in Berlin) auf deutschem Boden
    if (!def) throw new Error('keine Armee');
    att.cell = def.cell - 3;
    expect(s.owner[att.cell]).toBe(deu);
    updateGuard(s);
    occupyAround(s, att);
    expect(s.owner[def.cell - 2]).toBe(deu); // geschützt (Abstand 2 zur Verteidigerarmee)
    expect(s.owner[def.cell - 4]).toBe(pol); // ungeschützt
  });

  it('Hauptstädte fallen erst nach einer Belagerung', () => {
    const s = createGame(scn, 7, { aiAggression: 0 });
    const deu = byTag(s, 'DEU'), cze = byTag(s, 'CZE');
    s.player = deu;
    applyCommand(s, deu, { t: 'declareWar', target: cze });
    for (let k = 0; k < 4; k++) applyCommand(s, deu, { t: 'recruit' });
    const prague = s.countries[cze].capital;
    const ids = s.armies.filter((a) => a.owner === deu).map((a) => a.id);
    applyCommand(s, deu, { t: 'move', ids, cell: prague });
    let siegeStart = -1, fell = -1;
    for (let d = 1; d <= 400 && fell < 0; d++) {
      tick(s);
      if (siegeStart < 0 && s.armies.some((a) => a.owner === deu && a.siege)) siegeStart = d;
      if (s.owner[prague] === deu) fell = d;
    }
    expect(siegeStart).toBeGreaterThan(0);
    expect(fell).toBeGreaterThan(0);
    expect(fell - siegeStart).toBeGreaterThanOrEqual(siegeDays(s, cze) - 1);
  }, 60000);

  it('Testbericht: Deutschland mit 6 Armeen hält gegen Tschechien', () => {
    // Die Welt, die man wirklich spielt, mit Städten: Dort hielt Deutschland mit den neuen Bots auf 12 von 12 Welten
    const file = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
    const s = createGame(buildScenario(file('modern'), file('modern-extras')), 2);
    const deu = byTag(s, 'DEU'), cze = byTag(s, 'CZE');
    s.player = deu;
    for (let k = 0; k < 6; k++) applyCommand(s, deu, { t: 'recruit' });
    applyCommand(s, cze, { t: 'declareWar', target: deu });
    const cells0 = s.stats[deu].cells;
    for (let d = 0; d < 365; d++) tick(s);
    expect(s.owner[s.countries[deu].capital]).toBe(deu);
    expect(s.countries[deu].capitalName).not.toBeNull(); // Berlin ist noch die Hauptstadt
    expect(s.stats[deu].cells).toBeGreaterThan(cells0 * 0.9);
  }, 60000);

  it('KI-Kriegsziel: nach 30 % Gebietsgewinn ist die KI zufrieden', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const a = byTag(s, 'POL'), b = byTag(s, 'CZE');
    applyCommand(s, a, { t: 'declareWar', target: b });
    const war = s.wars[0];
    expect(aiWarGoalReached(s, a, b)).toBe(false);
    war.takenA = Math.ceil(Math.min(war.cellsA0, war.cellsB0) * 0.3);
    expect(aiWarGoalReached(s, a, b)).toBe(true);
    expect(aiWarGoalReached(s, b, a)).toBe(false);
  });

  it('gliedert ganz eroberte Länder ein, teilweise eroberte bleiben besetzt', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const a = byTag(s, 'POL'), b = byTag(s, 'CZE');
    const cz = [...s.landCells].filter((i) => s.owner[i] === b);
    for (const i of cz.slice(1)) s.owner[i] = a;
    tick(s);
    expect(s.stats[a].occupied).toBe(cz.length - 1);
    const half = s.stats[a].income;
    s.owner[cz[0]] = a;
    tick(s);
    tick(s);
    expect(s.countries[b].alive).toBe(false);
    expect(s.stats[a].occupied).toBe(0);
    // Eingliederung braucht Zeit: erst knapp besetztes Einkommen, nach zwei Jahren das volle
    expect(s.stats[a].integrating).toBe(cz.length);
    expect(s.stats[a].income).toBeLessThan(half * 1.05);
    const back = loadGame(saveGame(s));
    expect(back.countries[b].fellOn).toBe(s.countries[b].fellOn);
    for (let d = 0; d < 365; d++) tick(s);
    expect(s.stats[a].integration).toBeGreaterThan(0.45);
    expect(s.stats[a].integration).toBeLessThan(0.55);
    for (let d = 0; d < 366; d++) tick(s);
    expect(s.stats[a].integrating).toBe(0);
    expect(s.stats[a].income).toBeGreaterThan(half * 1.05);
  }, 60000); // zwei Spieljahre: auf langsamen CI-Rechnern deutlich über 5 s

  it('belagerte Hauptstadt: neue Truppen entstehen in einer sicheren Provinz', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const a = byTag(s, 'POL'), b = byTag(s, 'CZE');
    s.countries[b].treasury = 1000;
    applyCommand(s, a, { t: 'declareWar', target: b });
    applyCommand(s, a, { t: 'recruit' });
    const army = s.armies.find((x) => x.owner === a)!;
    const prague = s.countries[b].capital;
    army.cell = prague + 1; // direkt neben Prag
    applyCommand(s, b, { t: 'recruit' });
    const fresh = s.armies[s.armies.length - 1];
    expect(fresh.owner).toBe(b);
    expect(s.owner[fresh.cell]).toBe(b);
    const W = s.W, d = Math.max(Math.abs((fresh.cell % W) - (army.cell % W)), Math.abs(Math.floor(fresh.cell / W) - Math.floor(army.cell / W)));
    expect(d).toBeGreaterThan(2); // nicht in Reichweite des Belagerers
    army.cell = s.countries[a].capital;
    applyCommand(s, b, { t: 'recruit' });
    expect(s.armies[s.armies.length - 1].cell).toBe(prague);
  });

  it('geschwächte Armeen füllen sich im eigenen Land auf, gegen Rekruten und Gold', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const de = byTag(s, 'DEU');
    applyCommand(s, de, { t: 'recruit' });
    const army = s.armies.find((x) => x.owner === de)!;
    army.strength = 5000;
    const mp = s.countries[de].manpower;
    for (let d = 0; d < 10; d++) tick(s);
    expect(army.strength).toBeGreaterThan(5000 + 3000);
    expect(s.countries[de].manpower).toBeLessThan(mp);
    for (let d = 0; d < 100; d++) tick(s);
    expect(army.strength).toBe(ARMY_SIZE);
    // ohne Gold keine Verstärkung
    army.strength = 5000;
    s.countries[de].treasury = -100;
    tick(s);
    expect(army.strength).toBeLessThanOrEqual(5000); // Pleite: eher Desertion
  });

  it('Vasallen lassen sich nach 3 Jahren gegen Gold eingliedern', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const de = byTag(s, 'DEU'), ch = byTag(s, 'CHE');
    s.player = de;
    vassalize(s, ch, de);
    applyCommand(s, ch, { t: 'recruit' });
    const cells = s.stats[ch].cells;
    s.countries[de].treasury = 100000;
    expect(applyCommand(s, de, { t: 'annex', target: ch })).toBe(false); // zu früh
    s.day += 1095;
    const gold = s.countries[de].treasury;
    expect(applyCommand(s, de, { t: 'annex', target: ch })).toBe(true);
    expect(s.countries[ch].alive).toBe(false);
    expect(s.countries[de].treasury).toBeLessThan(gold);
    expect(s.armies.some((a) => a.owner === ch)).toBe(false);
    expect(s.armies.some((a) => a.owner === de)).toBe(true);
    tick(s);
    expect(s.stats[de].occupied).toBe(0);
    expect(s.stats[de].cells).toBeGreaterThanOrEqual(cells);
    expect(saveGame(s).length).toBeGreaterThan(0);
  });

  it('zeichnet den Verlauf des Spielerlandes auf und speichert ihn', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    s.player = byTag(s, 'DEU');
    for (let d = 0; d < 95; d++) tick(s);
    expect(s.history?.length).toBe(3 * 4); // Tag 30, 60, 90
    expect(s.history?.[4]).toBe(60);
    expect(loadGame(saveGame(s)).history).toEqual(s.history);
  });

  it('Vorschau: wer bei einer Kriegserklärung beisteht', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const de = byTag(s, 'DEU'), cz = byTag(s, 'CZE'), at = byTag(s, 'AUT');
    expect(warJoiners(s, de, cz)).toEqual([]);
    formAlliance(s, cz, at);
    expect(warJoiners(s, de, cz)).toEqual([at]);
    applyCommand(s, de, { t: 'declareWar', target: cz });
    expect(s.wars.some((w) => (w.a === at || w.b === at) && (w.a === de || w.b === de))).toBe(true);
  });

  it('Eingliedern geht auch mitten im gemeinsamen Krieg, nicht bei eigenen Kriegen des Vasallen', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const de = byTag(s, 'DEU'), ch = byTag(s, 'CHE'), pl = byTag(s, 'POL'), it = byTag(s, 'ITA');
    applyCommand(s, ch, { t: 'declareWar', target: it }); // eigener Krieg der Schweiz
    vassalize(s, ch, de);
    s.countries[de].treasury = 100000;
    s.day += 1100;
    expect(applyCommand(s, de, { t: 'annex', target: ch })).toBe(false);
    applyCommand(s, de, { t: 'declareWar', target: it }); // jetzt kämpft auch Deutschland
    applyCommand(s, de, { t: 'declareWar', target: pl });
    expect(applyCommand(s, de, { t: 'annex', target: ch })).toBe(true);
  });

  it('Söldner kosten keine Rekruten, aber viel Gold und Unterhalt', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const de = byTag(s, 'DEU');
    s.armies = s.armies.filter((x) => x.owner !== de); // nur der Söldnertrupp zählt zum Unterhalt
    s.countries[de].manpower = 0;
    expect(applyCommand(s, de, { t: 'recruit' })).toBe(false);
    s.countries[de].treasury = 1000;
    expect(applyCommand(s, de, { t: 'recruit', mercs: true })).toBe(true);
    const a = s.armies[s.armies.length - 1];
    expect(a.merc).toBe(true);
    expect(s.countries[de].manpower).toBe(0);
    expect(s.countries[de].treasury).toBeLessThan(1000 - 20);
    const men = a.strength;
    tick(s);
    expect(s.stats[de].upkeep).toBeCloseTo((men / 1000) * UPKEEP_PER_1000_PER_DAY * s.countries[de].costFactor * 3, 5);
  });

  it('Söldnermarkt: drei Trupps, danach Wartezeit, füllt sich wieder auf', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const de = byTag(s, 'DEU');
    s.countries[de].treasury = 1e5;
    for (let i = 0; i < 3; i++) expect(applyCommand(s, de, { t: 'recruit', mercs: true })).toBe(true);
    expect(mercsAvailable(s, de)).toBe(0);
    expect(applyCommand(s, de, { t: 'recruit', mercs: true })).toBe(false);
    expect(nextMercDay(s, de)).toBe(s.day + 120);
    for (let d = 0; d < 120; d++) tick(s);
    expect(mercsAvailable(s, de)).toBe(1);
    const back = loadGame(saveGame(s));
    expect(mercsAvailable(back, de)).toBe(1);
  });

  it('ist jede Provinz bedroht, lassen sich keine Truppen ausheben', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const a = byTag(s, 'DEU'), b = byTag(s, 'LUX');
    s.countries[b].treasury = 1000;
    applyCommand(s, a, { t: 'declareWar', target: b });
    applyCommand(s, a, { t: 'recruit' });
    s.armies.find((x) => x.owner === a)!.cell = s.countries[b].capital;
    const before = s.armies.length;
    applyCommand(s, b, { t: 'recruit' });
    expect(s.armies.length).toBe(before);
  });
});

describe('Selbstständiges Vorrücken', () => {
  it('Spielerarmeen erobern im Krieg von selbst und verteilen sich; ein Marschbefehl beendet es', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const de = byTag(s, 'DEU'), cz = byTag(s, 'CZE');
    s.player = de;
    for (let k = 0; k < 4; k++) applyCommand(s, de, { t: 'recruit' });
    const ids = s.armies.filter((a) => a.owner === de).map((a) => a.id);
    expect(applyCommand(s, de, { t: 'auto', ids, on: true })).toBe(true);
    for (let d = 0; d < 30; d++) tick(s); // im Frieden passiert nichts
    expect(s.armies.filter((a) => a.owner === de).every((a) => s.owner[a.cell] === de)).toBe(true);
    const cells0 = s.stats[de].cells;
    applyCommand(s, de, { t: 'declareWar', target: cz });
    for (let d = 0; d < 150; d++) tick(s);
    expect(s.stats[de].cells - cells0).toBeGreaterThan(20);
    const mine = s.armies.filter((a) => a.owner === de);
    expect(new Set(mine.map((a) => a.cell)).size).toBeGreaterThan(1); // nicht alle auf einem Haufen
    applyCommand(s, de, { t: 'move', ids: [mine[0].id], cell: s.countries[de].capital });
    expect(mine[0].auto).toBeUndefined();
  });

  it('erreicht auch Ziele in Übersee', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const fr = byTag(s, 'FR1'), dm = byTag(s, 'DMA');
    s.player = fr;
    for (let k = 0; k < 3; k++) applyCommand(s, fr, { t: 'recruit' });
    const ids = s.armies.filter((a) => a.owner === fr).map((a) => a.id);
    applyCommand(s, fr, { t: 'auto', ids, on: true });
    applyCommand(s, fr, { t: 'declareWar', target: dm });
    let moving = false;
    for (let d = 0; d < 60 && !moving; d++) { tick(s); moving = s.armies.some((a) => a.owner === fr && a.next >= 0); }
    expect(moving).toBe(true);
    const taken = () => s.landCells.filter((i) => s.core[i] === dm && s.owner[i] === fr).length;
    for (let d = 0; d < 300 && taken() === 0; d++) tick(s);
    expect(taken()).toBeGreaterThan(0);
  });

  it('bleibt nach Speichern und Laden erhalten', () => {
    const s = createGame(scn, 3);
    const de = byTag(s, 'DEU');
    applyCommand(s, de, { t: 'recruit' });
    const id = s.armies[s.armies.length - 1].id;
    applyCommand(s, de, { t: 'auto', ids: [id], on: true });
    expect(loadGame(saveGame(s)).armies.find((a) => a.id === id)!.auto).toBe(true);
  });
});

describe('Wirtschaft ausbauen', () => {
  it('kostet Gold, bringt +10 % Einkommen der Kerngebiete und hat eine Wartezeit', () => {
    const s = createGame(scn, 5, { aiAggression: 0 });
    const de = byTag(s, 'DEU');
    s.player = de;
    tick(s);
    const inc0 = s.stats[de].income;
    s.countries[de].treasury = 1e6;
    expect(applyCommand(s, de, { t: 'invest' })).toBe(true);
    expect(s.countries[de].treasury).toBeLessThan(1e6);
    expect(applyCommand(s, de, { t: 'invest' })).toBe(false); // Wartezeit (60 Tage)
    tick(s);
    // +10 % gilt für das Einkommen der Kerngebiete, nicht für das feste Grundeinkommen
    const base = BASE_INCOME * s.countries[de].costFactor;
    expect((s.stats[de].income - base) / (inc0 - base)).toBeCloseTo(1.1, 2);
    const back = loadGame(saveGame(s));
    expect(back.countries[de].invested).toBe(1);
    expect(back.stats[de].income).toBeCloseTo(s.stats[de].income, 6);
  });
});

describe('Verwaltung großer Reiche', () => {
  it('kostet nichts im Ursprungsland und einen wachsenden, gedeckelten Anteil darüber hinaus', () => {
    const s = createGame(scn, 5, { aiAggression: 0 });
    const de = byTag(s, 'DEU');
    tick(s);
    expect(adminShare(s, de)).toBe(0);
    expect(s.stats[de].admin ?? 0).toBe(0);
    // Polen und Tschechien anschließen: Fläche wächst deutlich
    for (const t of ['POL', 'CZE']) { const v = byTag(s, t); for (const i of s.landCells) if (s.owner[i] === v) s.owner[i] = de; s.countries[v].alive = false; }
    tick(s);
    const share = adminShare(s, de);
    expect(share).toBeGreaterThan(0.1);
    expect(share).toBeLessThanOrEqual(ADMIN_MAX);
    expect(s.stats[de].admin).toBeCloseTo(s.stats[de].income * share, 6);
    expect(s.stats[de].upkeep).toBeGreaterThanOrEqual(s.stats[de].admin ?? 0);
    // Wachstum lohnt sich trotzdem: Nettoeinkommen nach Verwaltung höher als vorher
    expect(s.stats[de].income - (s.stats[de].admin ?? 0)).toBeGreaterThan(0);
  });
});

describe('Bündnisantwort der KI', () => {
  it('nennt den ausschlaggebenden Grund und stimmt mit der Entscheidung überein', () => {
    const s = createGame(scn, 5, { aiAggression: 0 });
    const de = byTag(s, 'DEU'), at = byTag(s, 'AUT');
    tick(s);
    let a = allianceAnswer(s, at, de);
    expect(a.ok).toBe(false);
    expect(a.why).toBe('relation');
    expect(aiAcceptsAlliance(s, at, de)).toBe(false);
    addRelation(s, at, de, 40);
    a = allianceAnswer(s, at, de);
    expect(a).toMatchObject({ ok: true, why: 'relation' });
    expect(aiAcceptsAlliance(s, at, de)).toBe(true);
    s.countries[de].threat = 99;
    expect(allianceAnswer(s, at, de)).toMatchObject({ ok: false, why: 'threat' });
    expect(aiAcceptsAlliance(s, at, de)).toBe(false);
  });
});

describe('Land gegen Gold', () => {
  it('gibt besetztes Kerngebiet zurück, zahlt Reparationen und senkt die Bedrohung', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const a = byTag(s, 'POL'), b = byTag(s, 'CZE');
    applyCommand(s, a, { t: 'declareWar', target: b });
    const cz = [...s.landCells].filter((i) => s.owner[i] === b && i !== s.countries[b].capital);
    for (const i of cz.slice(0, Math.floor(cz.length / 2))) s.owner[i] = a;
    tick(s);
    const held = heldCoreOf(s, a, b);
    expect(held).toBeGreaterThan(0);
    s.countries[a].threat = 40;
    s.countries[b].treasury = 500;
    const pay = reparations(s, b);
    expect(pay).toBeGreaterThan(0);
    // Die halbe Tschechei ist besetzt: die KI nimmt Frieden an, also auch Land gegen Gold
    expect(aiAcceptsPeace(s, b, a)).toBe(true);
    const goldA = s.countries[a].treasury;
    expect(applyCommand(s, a, { t: 'offerPeace', target: b, terms: 'gold' })).toBe(true);
    expect(heldCoreOf(s, a, b)).toBe(0);
    expect(s.countries[a].treasury - goldA).toBeCloseTo(pay, 5);
    expect(s.countries[a].threat).toBeLessThan(40);
    expect(s.wars.some((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a))).toBe(false);
    expect(s.armies.filter((x) => x.owner === a).every((x) => s.owner[x.cell] === a)).toBe(true);
  });

  it('ohne besetztes Land gibt es kein Angebot', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const a = byTag(s, 'POL'), b = byTag(s, 'CZE');
    applyCommand(s, a, { t: 'declareWar', target: b });
    expect(applyCommand(s, a, { t: 'offerPeace', target: b, terms: 'gold' })).toBe(false);
  });
});

describe('Unabhängigkeitsgarantie', () => {
  it('lässt den Garanten beitreten, wenn das Land angegriffen wird, und schreckt so ab', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const de = byTag(s, 'DEU'), cz = byTag(s, 'CZE'), pl = byTag(s, 'POL');
    tick(s);
    expect(canGuarantee(s, de, cz)).toBe(true);
    expect(canGuarantee(s, cz, de)).toBe(false); // nur kleinere Länder
    const relBefore = relation(s, de, cz);
    expect(applyCommand(s, de, { t: 'guarantee', target: cz })).toBe(true);
    expect(relation(s, de, cz)).toBeGreaterThan(relBefore);
    expect(warJoiners(s, pl, cz)).toContain(de);
    const back = loadGame(saveGame(s));
    expect(guarantorsOf(back, cz)).toEqual([de]);
    applyCommand(s, pl, { t: 'declareWar', target: cz });
    expect(s.wars.some((w) => (w.a === de && w.b === pl) || (w.a === pl && w.b === de))).toBe(true);
  });

  it('wer sein eigenes Schutzland angreift, verliert die Garantie und viel Ansehen', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const de = byTag(s, 'DEU'), cz = byTag(s, 'CZE');
    tick(s);
    applyCommand(s, de, { t: 'guarantee', target: cz });
    const rel = relation(s, de, cz);
    applyCommand(s, de, { t: 'declareWar', target: cz });
    expect(guarantorsOf(s, cz)).toEqual([]);
    expect(relation(s, de, cz)).toBeLessThan(rel - 60);
  });

});

describe('Kriegsmüdigkeit', () => {
  it('wächst im Krieg, kostet Einkommen, lässt sich mit Gold senken und klingt im Frieden ab', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const de = byTag(s, 'DEU'), pl = byTag(s, 'POL');
    tick(s);
    expect(s.countries[de].weary ?? 0).toBe(0);
    applyCommand(s, de, { t: 'declareWar', target: pl });
    for (let d = 0; d < 400; d += 5) wearyStep(s);
    const w = s.countries[de].weary ?? 0;
    expect(w).toBeGreaterThan(0.35);
    expect(w).toBeLessThan(0.5);
    updateStats(s);
    expect(s.stats[de].weary).toBeCloseTo(s.stats[de].income * w * 0.25, 5);
    s.countries[de].treasury = 1e6;
    expect(canRally(s, de)).toBe(true);
    expect(applyCommand(s, de, { t: 'rally' })).toBe(true);
    expect(s.countries[de].weary).toBeCloseTo(w - 0.3, 5);
    expect(canRally(s, de)).toBe(false); // Wartezeit
    expect(loadGame(saveGame(s)).countries[de].weary).toBeCloseTo(w - 0.3, 5);
    s.chronicle = [{ day: 3, key: 'ev_war', ids: { a: de, b: pl }, cls: 'bad' }];
    expect(loadGame(saveGame(s)).chronicle).toEqual(s.chronicle); // Chronik reist mit dem Spielstand
    s.wars = []; s.countries[de].weary = 0.5;
    rebuildWarMatrix(s);
    for (let d = 0; d < 400; d += 5) wearyStep(s);
    expect(s.countries[de].weary ?? 0).toBe(0);
  });
});

describe('Großprojekte', () => {
  it('kosten Gold, brauchen ein Jahr, wirken dauerhaft und überstehen Speichern', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const de = byTag(s, 'DEU');
    tick(s);
    const k = s.countries[de];
    k.treasury = 1e6;
    const cost = projectCost(s, de), inc = s.stats[de].income, siege = siegeDays(s, de);
    expect(applyCommand(s, de, { t: 'build', project: 'trade' })).toBe(true);
    expect(k.treasury).toBeCloseTo(1e6 - cost, 3);
    expect(canBuild(s, de, 'fortress')).toBe(false); // eins nach dem anderen
    const back = loadGame(saveGame(s));
    expect(back.countries[de].building?.id).toBe('trade');
    for (let d = 0; d < 365; d++) tick(s);
    expect(k.projects).toEqual(['trade']);
    expect(s.stats[de].income).toBeGreaterThan(inc * 1.1);
    expect(projectCost(s, de)).toBeGreaterThan(cost * 1.4); // das nächste ist teurer
    expect(applyCommand(s, de, { t: 'build', project: 'trade' })).toBe(false); // nur einmal
    expect(applyCommand(s, de, { t: 'build', project: 'fortress' })).toBe(true);
    for (let d = 0; d < 365; d++) tick(s);
    expect(siegeDays(s, de)).toBeGreaterThan(siege * 1.4);
  }, 60000);
});


describe('Tributforderung', () => {
  it('schwache Nachbarn zahlen, starke lehnen ab, Forderungen an den Spieler warten auf Antwort', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const de = byTag(s, 'DEU'), lu = byTag(s, 'LUX'), fr = byTag(s, 'FR1');
    tick(s);
    s.countries[lu].treasury = 1000;
    const ans = tributeAnswer(s, de, lu);
    expect(ans.ok).toBe(true);
    const gold = tributeAmount(s, lu), t0 = s.countries[de].treasury;
    expect(applyCommand(s, de, { t: 'demandTribute', target: lu })).toBe(true);
    expect(s.countries[de].treasury).toBeCloseTo(t0 + gold, 3);
    expect(relation(s, de, lu)).toBeLessThan(0);
    expect(canDemandTribute(s, de, lu)).toBe(false); // ein Jahr Pause
    // Frankreich ist zu stark für eine Forderung Deutschlands
    expect(tributeAnswer(s, de, fr).ok).toBe(false);
    // An den Spieler: offene Forderung, Ablauf gilt als Ablehnung
    s.player = lu;
    const s2 = loadGame(saveGame(s));
    s2.countries[fr].nextDemand = 0; s2.countries[lu].treasury = 1000;
    expect(applyCommand(s2, fr, { t: 'demandTribute', target: lu })).toBe(true);
    expect(s2.tributeDemands).toHaveLength(1);
    expect(loadGame(saveGame(s2)).tributeDemands).toHaveLength(1);
    for (let d = 0; d < 31; d++) tick(s2);
    expect(s2.tributeDemands).toHaveLength(0);
    expect(s2.countries[lu].treasury).toBeGreaterThan(900); // nichts gezahlt
  }, 60000);
});

describe('Stolze Erzfeinde', () => {
  it('verweigern Tribut manchmal trotz Unterlegenheit', () => {
    let paid = 0, refused = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const s = createGame(scn, seed, { aiAggression: 0 });
      const de = byTag(s, 'DEU'), lu = byTag(s, 'LUX');
      s.countries[lu].treasury = 1000;
      const n = s.countries.length;
      s.relations[lu * n + de] = -100; s.relations[de * n + lu] = -100;
      expect(tributeAnswer(s, de, lu).ok).toBe(true);
      const t0 = s.countries[lu].treasury;
      expect(applyCommand(s, de, { t: 'demandTribute', target: lu })).toBe(true);
      if (s.countries[lu].treasury < t0) paid++; else refused++;
    }
    expect(paid).toBeGreaterThan(0);
    expect(refused).toBeGreaterThan(0);
  });
});

describe('Aufstände', () => {
  it('ein erobertes Land ersteht im Gebiet des Eroberers neu und kämpft', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const de = byTag(s, 'DEU'), lu = byTag(s, 'LUX');
    tick(s);
    applyCommand(s, de, { t: 'declareWar', target: lu });
    let luCells = 0;
    for (const i of s.landCells) if (s.core[i] === lu) { s.owner[i] = de; luCells++; }
    tick(s);
    expect(s.countries[lu].alive).toBe(false);
    expect(s.countries[lu].fellOn).toBeDefined();
    const calm = revoltChance(s, de);
    s.countries[de].weary = 1;
    expect(revoltChance(s, de)).toBeGreaterThan(calm + 0.05);
    revolt(s, lu, de);
    expect(s.countries[lu].alive).toBe(true);
    expect(s.stats[lu].cells).toBe(luCells);
    expect(s.wars.some((w) => w.a === lu && w.b === de)).toBe(true);
    expect(s.armies.filter((a) => a.owner === lu)).toHaveLength(2);
    const back = loadGame(saveGame(s));
    expect(back.countries[lu].alive).toBe(true);
    tick(s);
    expect(s.countries[lu].alive).toBe(true); // nicht sofort wieder ausgeschieden
  });
  it('ein Aufstand wird vorher angekündigt und von Truppen im Gebiet niedergeschlagen', () => {
    const setup = () => {
      const s = createGame(scn, 3, { aiAggression: 0 });
      const de = byTag(s, 'DEU'), lu = byTag(s, 'BEL'); // groß genug für einen Aufstand
      tick(s);
      applyCommand(s, de, { t: 'declareWar', target: lu });
      for (const i of s.landCells) if (s.core[i] === lu) s.owner[i] = de;
      tick(s);
      s.countries[de].weary = 1;
      s.events.length = 0;
      // Würfeln, bis es gärt: Das Land bleibt dabei noch erobert
      for (let k = 0; k < 400 && s.countries[lu].unrestUntil === undefined; k++) { s.day += 1; revoltStep(s); }
      expect(s.countries[lu].alive).toBe(false);
      expect(s.countries[lu].unrestUntil).toBeGreaterThan(s.day);
      expect(s.events.some((e) => e.type === 'unrest' && e.country === lu && e.from === de)).toBe(true);
      return { s, de, lu };
    };
    // Ohne Truppen bricht er nach der Frist los
    const a = setup();
    a.s.armies = a.s.armies.filter((x) => a.s.core[x.cell] !== a.lu);
    a.s.day = a.s.countries[a.lu].unrestUntil!;
    revoltStep(a.s);
    expect(a.s.countries[a.lu].alive).toBe(true);
    // Mit einer Armee im Gebiet wird er niedergeschlagen
    const b = setup();
    const cell = b.s.landCells.find((i) => b.s.core[i] === b.lu)!;
    b.s.armies.push({ id: b.s.nextArmyId++, owner: b.de, cell, next: -1, progress: 0, path: [], strength: ARMY_SIZE, morale: 1, battle: false, retreating: false });
    b.s.day = b.s.countries[b.lu].unrestUntil!;
    b.s.events.length = 0;
    revoltStep(b.s);
    expect(b.s.countries[b.lu].alive).toBe(false);
    expect(b.s.events.some((e) => e.type === 'revoltQuelled' && e.country === b.lu)).toBe(true);
    expect(b.s.countries[b.lu].unrestUntil).toBeUndefined();
  });
});

describe('Rückeroberung', () => {
  it('Krieg um eigenes Kernland erhöht die Bedrohung nicht', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const de = byTag(s, 'DEU'), pl = byTag(s, 'POL'), cz = byTag(s, 'CZE');
    tick(s);
    let n = 0;
    for (const i of s.landCells) if (s.core[i] === de && n < 6) { s.owner[i] = pl; n++; }
    const t0 = s.countries[de].threat;
    applyCommand(s, de, { t: 'declareWar', target: pl });
    expect(s.countries[de].threat).toBe(t0);
    applyCommand(s, de, { t: 'declareWar', target: cz });
    expect(s.countries[de].threat).toBeGreaterThan(t0); // ohne Grund wie bisher
  });
});

describe('Aufstände schüren', () => {
  it('kostet Gold und Ansehen und erhöht ein Jahr lang die Aufstandsgefahr', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const de = byTag(s, 'DEU'), fr = byTag(s, 'FR1'), lu = byTag(s, 'BEL');
    tick(s);
    applyCommand(s, fr, { t: 'declareWar', target: lu });
    for (const i of s.landCells) if (s.core[i] === lu) s.owner[i] = fr;
    tick(s);
    expect(s.countries[lu].alive).toBe(false);
    expect(restlessLands(s, fr)).toEqual([lu]);
    s.countries[de].treasury = 1e5;
    const before = revoltChance(s, fr), rel = relation(s, de, fr);
    expect(applyCommand(s, de, { t: 'incite', target: fr })).toBe(true);
    expect(revoltChance(s, fr)).toBeGreaterThan(before + 0.05);
    expect(relation(s, de, fr)).toBeLessThan(rel);
    expect(canIncite(s, de, fr)).toBe(false); // läuft schon
    expect(canIncite(s, de, byTag(s, 'POL'))).toBe(false); // nichts zu schüren
  });
});

describe('Weltereignisse', () => {
  it('Krise senkt das Einkommen aller, Aufschwung hebt einen Kontinent, beides endet nach einem Jahr', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const de = byTag(s, 'DEU'), br = byTag(s, 'BRA');
    tick(s);
    const inc = s.stats[de].income, incBr = s.stats[br].income;
    s.worldEvent = { kind: 'crisis', until: s.day + 2 };
    updateStats(s);
    expect(s.stats[de].income).toBeCloseTo(inc * 0.85, 5);
    s.worldEvent = { kind: 'boom', until: s.day + 2, continent: 'SA' };
    updateStats(s);
    expect(s.stats[de].income).toBeCloseTo(inc, 5);
    expect(s.stats[br].income).toBeCloseTo(incBr * 1.15, 5);
    expect(loadGame(saveGame(s)).worldEvent?.continent).toBe('SA');
    tick(s); tick(s);
    expect(s.worldEvent).toBeUndefined();
    expect(s.events.some((e) => e.type === 'worldEvent' && !e.on)).toBe(true);
  });
});

describe('Kartenwiedergabe', () => {
  it('hält die Besitzkarte regelmäßig fest und liest sie verlustfrei zurück', () => {
    const s = createGame(scn, 7);
    for (let d = 0; d < 250; d++) tick(s);
    expect(s.replay?.length).toBe(3); // Tag 1, 120, 240
    const f = decodeReplayFrame(replayFrameAt(s));
    expect(f.day).toBe(250);
    expect(f.w * f.h).toBe(f.codes.length);
    const de = s.countries.findIndex((c) => c.tag === 'DEU');
    // Die Mitte jedes Blocks entscheidet: Zelle (x*5+2, y*5+2)
    let hits = 0;
    for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
      const i = (y * 5 + 2) * s.W + x * 5 + 2;
      const want = s.terrain[i] === 0 ? 0 : s.owner[i] === NONE ? 1 : s.owner[i] + 2;
      expect(f.codes[y * f.w + x]).toBe(want);
      if (want === de + 2) hits++;
    }
    expect(hits).toBeGreaterThan(0);
    // Mit dem Spielstand gespeichert
    expect(loadGame(saveGame(s)).replay).toEqual(s.replay);
  });
});

describe('Kriegshilfe', () => {
  it('zahlt Gold an ein Land im Krieg, bessert die Beziehung und verärgert den Gegner', () => {
    const s = createGame(scn, 3);
    const pol = byTag(s, 'POL'), deu = byTag(s, 'DEU'), giver = byTag(s, 'FR1');
    expect(canSubsidize(s, giver, pol)).toBe(false); // Polen führt keinen Krieg
    expect(applyCommand(s, deu, { t: 'declareWar', target: pol })).toBe(true);
    s.countries[giver].treasury = 10000;
    const cost = subsidyCost(s, giver);
    const g0 = s.countries[pol].treasury, r0 = relation(s, giver, pol), e0 = relation(s, giver, deu);
    expect(applyCommand(s, giver, { t: 'subsidize', target: pol })).toBe(true);
    expect(s.countries[pol].treasury).toBeCloseTo(g0 + cost);
    expect(s.countries[giver].treasury).toBeCloseTo(10000 - cost);
    expect(relation(s, giver, pol)).toBeGreaterThan(r0);
    expect(relation(s, giver, deu)).toBeLessThan(e0);
    // Erst nach 90 Tagen wieder; nie an den eigenen Kriegsgegner
    expect(canSubsidize(s, giver, pol)).toBe(false);
    s.day += 91;
    expect(canSubsidize(s, giver, pol)).toBe(true);
    expect(canSubsidize(s, pol, deu)).toBe(false);
  });
});

describe('Seenachbarn', () => {
  it('Länder an schmalen Meerengen sind Nachbarn, ferne Inseln nicht', () => {
    const s = createGame(scn, 1);
    const nb = (tag: string) => s.stats[byTag(s, tag)].neighbors.map((c) => s.countries[c].tag);
    expect(nb('JPN')).toContain('KOR');
    expect(nb('KOR')).toContain('JPN');
    expect(nb('GB1')).toContain('FR1');
    expect(nb('LKA')).toContain('IND');
    expect(nb('ISL')).toHaveLength(0);
  });
});

describe('Schlachten', () => {
  // Zwei Armeen nebeneinander auf polnischem Kernland, Deutschland greift an
  const setup = (deMen: number, plMen: number) => {
    const s = createGame(scn, 7, { aiAggression: 0 });
    const de = byTag(s, 'DEU'), pl = byTag(s, 'POL');
    s.player = de;
    s.armies = [];
    applyCommand(s, de, { t: 'declareWar', target: pl });
    const cap = s.countries[pl].capital;
    // Feld westlich der Hauptstadt im polnischen Land suchen
    let at = -1;
    for (let dx = 3; dx < 12 && at < 0; dx++) { const c = cap - dx; if (s.owner[c] === pl && s.owner[c - 1] === pl) at = c; }
    const mk = (owner: number, cell: number, strength: number) => s.armies.push({ id: s.nextArmyId++, owner, cell, next: -1, progress: 0, path: [], strength, morale: 1, battle: false, retreating: false });
    mk(de, at - 1, deMen);
    mk(pl, at, plMen);
    return { s, de, pl, at };
  };

  it('der Verlierer flieht weg vom Feind, verliert bei der Verfolgung Truppen und es gibt eine Meldung', () => {
    const { s, de, pl, at } = setup(60000, 15000);
    const events: { type: string }[] = [];
    let fled = false;
    for (let d = 0; d < 40 && !fled; d++) { tick(s); events.push(...s.events); fled = s.armies.some((a) => a.owner === pl && a.retreating); }
    expect(fled).toBe(true);
    const b = events.find((e) => e.type === 'battle') as { winner: number; loser: number; lost: number } | undefined;
    expect(b).toMatchObject({ winner: de, loser: pl });
    expect(b!.lost).toBeGreaterThan(0);
    const run = s.armies.find((a) => a.owner === pl)!;
    const target = run.path.length ? run.path[run.path.length - 1] : run.next;
    const foe = s.armies.find((a) => a.owner === de)!;
    // Ziel liegt weiter vom Feind entfernt als der Ort der Schlacht
    const dist = (x: number, y: number) => Math.max(Math.abs((x % s.W) - (y % s.W)), Math.abs(Math.floor(x / s.W) - Math.floor(y / s.W)));
    expect(target).toBeGreaterThanOrEqual(0);
    expect(dist(target, foe.cell)).toBeGreaterThan(dist(at, foe.cell));
  });

  it('Angriff aus zwei Richtungen richtet mehr Schaden an', () => {
    const one = setup(40000, 40000);
    const two = setup(20000, 40000);
    // zweite Armee von der anderen Seite
    two.s.armies.push({ id: two.s.nextArmyId++, owner: two.de, cell: two.at + 1, next: -1, progress: 0, path: [], strength: 20000, morale: 1, battle: false, retreating: false });
    tick(one.s); tick(two.s);
    const lossOne = 40000 - one.s.armies.find((a) => a.owner === one.pl)!.strength;
    const lossTwo = 40000 - two.s.armies.find((a) => a.owner === two.pl)!.strength;
    expect(lossTwo).toBeGreaterThan(lossOne * 1.1);
  });
});

describe('Start', () => {
  it('jedes größere Land beginnt mit Armeen an der Hauptstadt, große mit mehr', () => {
    const s = createGame(scn, 1);
    const count = (tag: string) => s.armies.filter((a) => a.owner === byTag(s, tag)).length;
    expect(count('DEU')).toBeGreaterThanOrEqual(3);
    expect(count('LUX')).toBeGreaterThanOrEqual(1);
    expect(count('DEU')).toBeGreaterThan(count('LUX'));
    const de = byTag(s, 'DEU');
    expect(s.armies.filter((a) => a.owner === de).every((a) => a.cell === s.countries[de].capital)).toBe(true);
  });
});

describe('Entscheidungen', () => {
  it('stellen den Spieler regelmäßig vor eine Wahl, die Gold oder Truppen bringt', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    s.player = byTag(s, 'DEU');
    let seen = 0;
    for (let d = 0; d < 400; d++) {
      tick(s);
      if (!s.dilemma) continue;
      seen++;
      const k = s.countries[s.player], g0 = k.treasury, m0 = k.manpower;
      expect(applyCommand(s, s.player, { t: 'dilemma', opt: 1 })).toBe(true);
      expect(s.dilemma).toBeUndefined();
      expect(k.treasury).toBeLessThanOrEqual(g0 + 1e-9); // die zweite Wahl kostet und bringt kein Gold
      expect(k.manpower).toBeGreaterThanOrEqual(m0);
    }
    expect(seen).toBeGreaterThanOrEqual(2);
  });

  it('eine verpasste Entscheidung verfällt mit der zweiten Wahl', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    s.player = byTag(s, 'DEU');
    while (!s.dilemma) tick(s);
    const until = s.dilemma.until;
    while (s.day < until) tick(s);
    expect(s.dilemma).toBeUndefined();
    expect(applyCommand(s, s.player, { t: 'dilemma', opt: 0 })).toBe(false);
  });
});

describe('Armeesteuerung', () => {
  it('Schwerpunkt: Armeen rücken selbstständig nur gegen das gewählte Land vor', () => {
    const s = createGame(scn, 3, { aiAggression: 0 });
    const de = byTag(s, 'DEU'), pl = byTag(s, 'POL'), fr = byTag(s, 'CZE');
    s.player = de;
    tick(s);
    applyCommand(s, de, { t: 'declareWar', target: pl });
    applyCommand(s, de, { t: 'declareWar', target: fr });
    const ids = s.armies.filter((a) => a.owner === de).map((a) => a.id);
    expect(ids.length).toBeGreaterThan(0);
    expect(applyCommand(s, de, { t: 'auto', ids, on: true, focus: pl })).toBe(true);
    let moved = 0;
    for (let d = 0; d < 40; d++) {
      tick(s);
      for (const a of s.armies) {
        if (a.owner !== de || !a.path.length || a.retreating) continue;
        const t = a.path[a.path.length - 1];
        // Feinde im eigenen Land darf sie abwehren, aber nicht in das andere Feindesland ziehen
        expect(s.owner[t] === fr && s.core[t] !== de).toBe(false);
        if (a.focus === pl) moved++;
      }
    }
    expect(moved).toBeGreaterThan(0);
    // Anhalten beendet Marsch und Schwerpunkt
    applyCommand(s, de, { t: 'stop', ids });
    for (const a of s.armies) if (a.owner === de && !a.retreating) { expect(a.path).toHaveLength(0); expect(a.focus).toBeUndefined(); }
  });
});
