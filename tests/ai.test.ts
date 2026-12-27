// Bots: messbar stärker als die eingefrorene erste KI, planen Kriege, bleiben berechenbar.
import { describe, expect, it } from 'vitest';
import { duels, scenario } from '../tools/arena';
import { applyCommand, createGame, loadGame, saveGame, tick } from '../src/sim';
import { DEFAULT_PARAMS } from '../src/sim/ai-params';
import { aiStep } from '../src/sim/ai';
import { STYLE_IDS, styled, styleOf } from '../src/sim/ai-style';
import { alertBy } from '../src/sim/ai-alert';
import { cellDistance } from '../src/sim/grid';
import { calmStep, warAppeal, warMotive, warPlan } from '../src/sim/ai-war';
import { aiAcceptsPeace, makePeace, standsBy, stillConfident, SURE_PRICE } from '../src/sim/actions';
import { addRelation, onWarDeclared, openWar } from '../src/sim/diplomacy';
import { atWar } from '../src/sim/state';
import { blocTags } from '../src/sim/blocs';
import type { Country } from '../src/sim/types';
import { updateStats } from '../src/sim/state';
import { contain, power } from '../src/sim/ai-diplomacy';
import { netIncome } from '../src/sim/ai-economy';
import { guarantees, relBaseline, relation, rumpLand, treatyBudget } from '../src/sim';

describe('Bots', () => {
  it('gewinnen Zweikämpfe gegen die erste KI deutlich', () => {
    const r = [0, 1].map((flip) => duels(DEFAULT_PARAMS, null, 7, flip, 360));
    expect((r[0].score + r[1].score) / 2).toBeGreaterThan(0.25);
    expect(r[0].capA + r[1].capA).toBeGreaterThan(r[0].capB + r[1].capB);
  }, 60000);

  it('sammeln vor einem Krieg Truppen an der Grenze; der Plan übersteht das Speichern', () => {
    const s = createGame(scenario(), 3, { aiAggression: 0 });
    for (let d = 0; d < 5; d++) tick(s);
    const id = s.countries.find((c) => c.alive && (warPlan(s, c.id, DEFAULT_PARAMS, 1), c.plan))!.id;
    const plan = s.countries[id].plan!;
    expect(s.owner[plan.cell]).toBe(id);
    expect(atWar(s, id, plan.target)).toBe(false);
    expect(loadGame(saveGame(s)).countries[id].plan).toEqual(plan);
  });

  it('warnen den Spieler vor einem Aufmarsch und lassen ihm Zeit', () => {
    const s = createGame(scenario(), 3, { aiAggression: 0 });
    const id = s.countries.find((c) => c.alive && (warPlan(s, c.id, DEFAULT_PARAMS, 1), c.plan))!.id;
    const p = (s.player = s.countries[id].plan!.target);
    let seen = 0, war = 0;
    for (let d = 0; d < 200 && !war; d++) {
      tick(s);
      for (const e of s.events) { if (e.type === 'massing' && e.on && e.from === id) seen ||= s.day; if (e.type === 'war' && e.a === id && e.b === p) war = s.day; }
      if (!s.countries[id].plan) break;
    }
    expect(seen).toBeGreaterThan(0);
    if (war) expect(war - seen).toBeGreaterThanOrEqual(12);
  });

  it('große Reiche schicken nur, was der Gegner erfordert, gegen den Spieler aber die Hauptmacht', () => {
    const run = (player: boolean) => {
      const s = createGame(scenario(), 3, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), ru = id('RUS'), ee = id('EST');
      s.alliances = []; s.guarantees = []; s.leagues = [];
      for (const k of [ru, ee]) s.relations[k * s.countries.length + (k === ru ? ee : ru)] = -60;
      if (player) s.player = ee;
      const home = s.countries[ru].capital, cell = s.landCells.find((i) => s.owner[i] === ru && cellDistance(i, s.countries[ee].capital, s.W) < 12)!;
      const own = s.armies.filter((a) => a.owner === ru && a.kind !== 'fleet');
      while (own.length < 10) { const a = { ...own[0], id: s.nextArmyId++, path: [], next: -1 }; s.armies.push(a); own.push(a); }
      own.forEach((a, i) => { a.cell = i < 5 ? cell : home; a.strength = 10000; }); // die Hälfte steht schon an der Grenze
      s.countries[ru].plan = { target: ee, cell, until: s.day + 120, seen: player ? s.day - 50 : undefined };
      updateStats(s);
      for (let k = 0; k < 3 && !atWar(s, ru, ee) && !s.ultimata?.length; k++) warPlan(s, ru, DEFAULT_PARAMS, 1);
      return { losgeschlagen: atWar(s, ru, ee) || !!s.ultimata?.length, unterwegs: own.filter((a) => a.next >= 0).length };
    };
    expect(run(false)).toEqual({ losgeschlagen: true, unterwegs: 0 });
    const p = run(true);
    expect(p.losgeschlagen).toBe(false);
    expect(p.unterwegs).toBeGreaterThan(0);
  });

  it('ein Riese gibt nicht auf, nur weil er etwas Randgebiet verliert', () => {
    const s = createGame(scenario(), 3, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), big = id('IDN'), small = id('TLS');
    openWar(s, big, small);
    const w = s.wars[s.wars.length - 1]; // am kleinen Gegner gemessen ist der Verlust riesig, für Indonesien fällt er kaum auf
    if (w.a === big) w.takenB = 35; else w.takenA = 35;
    s.day += 70;
    expect(aiAcceptsPeace(s, big, small)).toBe(false);
    s.countries[big].weary = 0.6; // müde oder nach langer Zeit lenkt er ein
    expect(aiAcceptsPeace(s, big, small)).toBe(true);
    s.countries[big].weary = 0; s.day += 300;
    expect(aiAcceptsPeace(s, big, small)).toBe(true);
    s.day = w.start + 70;
    if (w.a === big) w.takenB = w.cellsA0 * 0.2; else w.takenA = w.cellsB0 * 0.2; // ein Fünftel des Landes ist eine echte Niederlage
    expect(aiAcceptsPeace(s, big, small)).toBe(true);
  });

  it('nach langem Weltfrieden trauen sich auch gleich starke Länder einen Krieg zu', () => {
    const s = createGame(scenario(), 3, { mode: 'equal' });
    const tempted = () => s.countries.reduce((n, c) => n + s.stats[c.id].neighbors.filter((x) => warAppeal(s, c.id, x, DEFAULT_PARAMS) > 0.04).length, 0);
    for (let d = 0; d < 5; d++) tick(s);
    expect(tempted()).toBe(0);
    s.wars = []; s.day = 400;
    for (let d = 0; d < 900; d++) calmStep(s);
    expect(s.calm).toBeCloseTo(1);
    expect(tempted()).toBeGreaterThan(20);
    for (let k = 0; k < 3; k++) openWar(s, k * 2, k * 2 + 1);
    for (let d = 0; d < 500; d++) calmStep(s);
    expect(s.calm).toBeUndefined(); // Kriege machen wieder vorsichtig
    s.day = 10; s.wars = []; calmStep(s);
    expect(s.calm).toBeUndefined(); // im ersten Jahr zählt Ruhe noch nicht
  });

  it('Großmächte schützen die schwachen Nachbarn eines Eroberers, auch in der Ferne', () => {
    const s = createGame(scenario(), 3, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), ch = (s.player = id('CH1')), us = id('US1');
    s.alliances = []; s.guarantees = []; s.leagues = [];
    const rel = (a: number, b: number, v: number) => { s.relations[a * s.countries.length + b] = s.relations[b * s.countries.length + a] = v; };
    rel(us, ch, -20);
    for (const x of s.stats[ch].neighbors) rel(us, x, 10);
    expect(contain(s, us)).toBe(false); // China ist noch friedlich
    s.countries[ch].threat = 80;
    expect(contain(s, id('LUX'))).toBe(false); // zu schwach
    s.events = [];
    expect(contain(s, us)).toBe(true);
    const e = s.events.find((x) => x.type === 'contain')!;
    expect(e).toMatchObject({ by: us, against: ch });
    expect(s.stats[ch].neighbors).toContain((e as { of: number }).of);
    expect(guarantees(s, us, (e as { of: number }).of)).toBe(true);
    rel(us, ch, 30);
    expect(contain(s, us)).toBe(false); // Freunde lassen ihn gewähren
  });

  it('wer die Unterwerfung ablehnt, bekommt vor dem Untergang einmal harte Bedingungen und überlebt damit', () => {
    const s = createGame(scenario(), 3, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('POL')), de = id('DEU');
    s.alliances = []; s.guarantees = []; s.leagues = [];
    s.countries[de].aggression = 0.6;
    openWar(s, de, p);
    const w = s.wars[0];
    for (const a of s.armies) if (a.owner === p) a.strength = 100;
    let left = s.stats[p].cells - 12, size = s.stats[p].cells; // Deutschland hat fast alles besetzt
    for (const i of [...s.landCells].filter((x) => s.owner[x] === p && x !== s.countries[p].capital).sort((a, b) => (a % s.W) - (b % s.W))) if (left-- > 0) { s.owner[i] = de; w.takenA++; }
    s.ownerVersion++; updateStats(s);
    s.day += 60; w.lastOffer = s.day - 12; // die Unterwerfung wurde vor 12 Tagen gefordert
    let offers = 0;
    for (let d = 0; d < 12 && !offers; d++) { tick(s); offers += s.events.filter((e) => e.type === 'peaceOffer' && e.from === de && e.to === p).length; }
    expect(offers).toBe(1);
    expect(w.terms).toBe(true);
    expect(w.deal!.by).toBe(de);
    expect(w.deal!.list.length).toBeGreaterThan(0);
    expect(w.deal!.list).not.toContain('border'); // wer Land zurückgibt, verlangt keines
    expect(rumpLand(s, de).length).toBeGreaterThan(0);
    expect(applyCommand(s, p, { t: 'acceptPeace', target: de })).toBe(true);
    expect(atWar(s, de, p)).toBe(false);
    expect(s.countries[p].alive).toBe(true);
    expect(s.countries[p].overlord).toBe(-1);
    expect(s.stats[p].cells).toBeGreaterThanOrEqual(Math.floor(size / 3)); // ein Drittel des Landes bleibt
  });

  it('Vasallen ziehen den Tribut ab, bevor sie ihr Heer planen, und reiche Länder geben mehr aus', () => {
    const s = createGame(scenario(), 3, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), v = id('POL'), de = id('DEU');
    const own = s.stats[v].income, lord = s.stats[de].income;
    expect(netIncome(s, v)).toBeCloseTo(own);
    s.countries[v].overlord = de;
    expect(netIncome(s, v)).toBeLessThan(own * 0.95);
    expect(netIncome(s, v) + netIncome(s, de)).toBeCloseTo(own + lord); // der Tribut kommt beim Lehnsherrn an
    s.countries[v].overlord = -1;
    (s.treaties ??= []).push({ kind: 'repar', by: de, on: v, until: s.day + 999 });
    expect(netIncome(s, v)).toBeCloseTo(own * 0.85);
    s.treaties = [];
    const grow = (gold: number) => {
      const x = loadGame(saveGame(s));
      x.countries[v].treasury = gold; x.countries[v].manpower = 1e6;
      const n = x.stats[v].armies;
      for (let d = 0; d < 60; d++) tick(x);
      return x.stats[v].armies - n;
    };
    expect(grow(own * 4000)).toBeGreaterThan(grow(own * 40));
  });

  it('Verbündete halten zu ihrem Freund und machen keinen Sonderfrieden, solange er kämpft', () => {
    const s = createGame(scenario(), 3, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('POL')), de = id('DEU'), cz = id('CZE');
    s.alliances = [{ a: p, b: cz, since: 0 }]; s.guarantees = []; s.leagues = [];
    openWar(s, de, p);
    onWarDeclared(s, de, p);
    const w = s.wars.find((x) => x.a === cz && x.b === de)!;
    expect(w.help).toBe(p);
    s.day += 100;
    expect(standsBy(s, w, cz)).toBe(true);
    expect(aiAcceptsPeace(s, cz, de)).toBe(false);
    s.countries[cz].weary = 0.7; // kriegsmüde: Jetzt darf er aussteigen
    expect(standsBy(s, w, cz)).toBe(false);
    s.countries[cz].weary = 0;
    makePeace(s, de, p); // der Freund hat Frieden: nichts hält ihn mehr
    expect(standsBy(s, w, cz)).toBe(false);
  });

  it('die Aufklärung nennt den wichtigsten Grund für einen Angriff', () => {
    const s = createGame(scenario(), 3, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('POL')), de = id('DEU');
    delete s.countries[de].rival;
    s.relations.fill(0);
    expect(warMotive(s, de, p)).toBe(power(s, p) < 0.5 * power(s, de) ? 'weak' : 'gain');
    addRelation(s, de, p, -200);
    expect(warMotive(s, de, p)).toBe('hate');
    openWar(s, id('RUS'), p);
    expect(warMotive(s, de, p)).toBe('busy');
    s.countries[de].rival = p;
    expect(warMotive(s, de, p)).toBe('rival');
  });

  it('ein überlegenes Land lässt sich nicht für ein paar Goldstücke loswerden', () => {
    const s = createGame(scenario(), 3, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id('POL')), de = id('DEU');
    openWar(s, p, de); // der Spieler hat angegriffen, daher gilt die Schonfrist frischer Angreifer nicht
    for (const a of s.armies) if (a.owner === p) a.strength = 5000;
    updateStats(s);
    s.day += 100;
    const w = s.wars[0];
    w.takenA = Math.floor(w.cellsB0 * 0.09); // ein breiter Grenzstreifen ist verloren, die Lage spricht für den Spieler
    expect(stillConfident(s, w, de)).toBe(true);
    expect(treatyBudget(s, p, de)).toBe(-SURE_PRICE);
    s.countries[de].weary = 0.6; // müde geworden: Jetzt geht es auch ohne
    expect(treatyBudget(s, p, de)).toBeGreaterThanOrEqual(0);
  });

  it('ist der Sammelplatz unerreichbar, wird das Ziel vorerst vergessen', () => {
    const s = createGame(scenario(), 3, { aiAggression: 0 });
    const id = s.countries.find((c) => c.alive && (warPlan(s, c.id, DEFAULT_PARAMS, 1), c.plan))!.id, target = s.countries[id].plan!.target;
    for (const a of s.armies) if (a.owner === id) { a.cell = s.countries[id].capital; a.next = -1; a.path = []; a.wait = s.day + 100; }
    s.countries[id].plan!.cell = [...s.landCells].filter((i) => s.owner[i] === id).sort((a, b) => cellDistance(b, s.countries[id].capital, s.W) - cellDistance(a, s.countries[id].capital, s.W))[0];
    s.day += 50;
    expect(warPlan(s, id, DEFAULT_PARAMS, 1)).toBe(false);
    expect(s.countries[id].plan).toBeUndefined();
    expect(s.countries[id].shun?.who).toBe(target);
    for (let k = 0; k < 5; k++) { delete s.countries[id].plan; warPlan(s, id, DEFAULT_PARAMS, 1); expect((s.countries[id] as Country).plan?.target).not.toBe(target); }
  });

  it('führen freigegebene Spielerarmeen, achten aber die Haltung, die der Spieler vorgibt', () => {
    const s = createGame(scenario(), 3, { aiAggression: 0 });
    const id = (t: string) => s.countries.findIndex((c) => c.tag === t), de = (s.player = id('DEU'));
    for (let k = 0; k < 4; k++) applyCommand(s, de, { t: 'recruit' });
    const mine = s.armies.filter((a) => a.owner === de), manual = mine[0], idle = mine[1];
    applyCommand(s, de, { t: 'auto', ids: mine.filter((a) => a !== idle).map((a) => a.id), on: true });
    applyCommand(s, de, { t: 'stance', ids: [manual.id, idle.id], stance: 'hold' }); // „Halten“ schaltet auch das automatische Verteidigen ab
    applyCommand(s, de, { t: 'declareWar', target: id('CZE') });
    let own = false;
    for (let d = 0; d < 60; d++) {
      tick(s);
      own ||= s.armies.some((a) => a.owner === de && a.ownStance);
      if (s.armies.includes(manual)) expect(manual.stance).toBe('hold');
      if (s.armies.includes(idle) && !idle.retreating) expect(idle.next).toBe(-1); // nicht freigegeben: bleibt stehen
    }
    expect(own).toBe(true);
  });

  it('spielen dieselbe Welt immer gleich', () => {
    const run = () => { const s = createGame(scenario(), 11, { aiAggression: 2 }); for (let d = 0; d < 200; d++) tick(s); return [...s.owner].reduce((a, x, i) => (a * 31 + x * (i % 97)) | 0, 7) + '/' + s.countries.map((c) => c.treasury.toFixed(3)).join(); };
    expect(run()).toBe(run());
  }, 60000);

  it('kennen Freunde und Rivalen der heutigen Welt, aber nicht in anderen Startwelten', () => {
    const s = createGame(scenario(), 3, { mode: 'modern' }), e = createGame(scenario(), 3, { mode: 'equal' });
    const id = (t: string) => s.countries.findIndex((c) => c.tag === t);
    expect(blocTags().filter((t) => id(t) < 0)).toEqual([]);
    expect(relation(s, id('US1'), id('CAN'))).toBeGreaterThanOrEqual(25);
    expect(relation(s, id('KOR'), id('PRK'))).toBeLessThanOrEqual(-40);
    expect(Math.abs(relation(e, id('KOR'), id('PRK')))).toBeLessThanOrEqual(20);
  });

  it('haben eigene Spielstile, die die ganze Partie gelten und auch zu ihrem Wesen passen', () => {
    const s = createGame(scenario(), 5, { mode: 'modern' }), all = s.countries.map((c) => styleOf(s, c.id));
    for (const x of STYLE_IDS) expect(all.filter((y) => y === x).length).toBeGreaterThan(s.countries.length / 15);
    const other = createGame(scenario(), 6, { mode: 'modern' });
    expect(other.countries.some((c) => styleOf(other, c.id) !== all[c.id])).toBe(true); // jede Partie verteilt neu
    for (let d = 0; d < 30; d++) tick(s);
    const l = loadGame(saveGame(s));
    expect(l.countries.map((c) => styleOf(l, c.id))).toEqual(all);
    s.countries.forEach((c, i) => { if (all[i] === 'conqueror') expect(c.aggression).toBeGreaterThan(0.45); });
    for (const x of STYLE_IDS) for (const v of Object.values(styled(DEFAULT_PARAMS, x))) expect(Number.isFinite(v)).toBe(true);
  });

  it('verfolgen Erzrivalen, bis die Beziehungen besser sind', () => {
    const s = createGame(scenario(), 1, { mode: 'modern', aiAggression: 0 });
    for (let d = 0; d < 200; d++) tick(s);
    const with_ = s.countries.filter((c) => c.alive && c.rival !== undefined);
    expect(with_.length).toBeGreaterThan(20);
    expect(with_.length).toBeLessThan(110);
    // Rivalen sind Nachbarn oder andere Großmächte (Rangfolge kann sich seit der Wahl leicht verschoben haben)
    const top = [...s.countries].sort((x, y) => power(s, y.id) - power(s, x.id)).slice(0, 20).map((c) => c.id);
    for (const c of with_) { expect(relation(s, c.id, c.rival!)).toBeLessThanOrEqual(15); expect(s.stats[c.id].neighbors.includes(c.rival!) || top.includes(c.rival!)).toBe(true); }
    expect(loadGame(saveGame(s)).countries.map((c) => c.rival)).toEqual(s.countries.map((c) => c.rival));
    // Der Spieler wird gewarnt und kann die Rivalität durch gute Beziehungen beenden
    const x = with_[0], p = (s.player = x.rival!), n = s.countries.length;
    s.relations[x.id * n + p] = s.relations[p * n + x.id] = 50;
    let end = false;
    for (let d = 0; d < 6; d++) { tick(s); end ||= s.events.some((e) => e.type === 'rival' && e.from === x.id && !e.on); }
    expect(end).toBe(true);
    expect(x.rival).not.toBe(p);
  }, 30000);

  it('kündigen nach Jahren Bündnisse ohne Zweck, danach herrscht Waffenstillstand', () => {
    const s = createGame(scenario(), 5, { aiAggression: 0 }), n = s.countries.length, a = s.countries.findIndex((c) => c.tag === 'BGR');
    const b = (s.player = s.countries.find((c) => c.id !== a && Math.abs(relBaseline(s, a, c.id)) < 5 && !s.stats[a].neighbors.includes(c.id))!.id);
    s.alliances = [{ a, b, since: -700 }]; s.leagues = []; s.guarantees = []; // schon 700 Tage alt, das spart Rechenzeit
    s.relations[a * n + b] = s.relations[b * n + a] = 50;
    s.countries[a].aggression = 1; // kündigt am ehesten, damit der Test nicht vom Würfelglück abhängt
    for (const c of s.countries) c.nextCourt = 1e9; // hier geht es ums Kündigen, nicht ums Abwerben
    const on = () => s.alliances.some((x) => x.a === a && x.b === b);
    // Wer in einem Staatenbund ist, kündigt nicht; ob das Land einem beitritt, hängt vom Lauf der übrigen Welt ab
    const step = () => { tick(s); s.leagues = s.leagues!.filter((l) => !l.members.includes(a)); };
    for (let d = 0; d < 300; d++) step();
    expect(on()).toBe(true); // junge Bündnisse bleiben
    for (let d = 0; d < 1500 && on(); d++) step();
    expect(on()).toBe(false);
    expect(s.truces.some((x) => x.a === a && x.b === b)).toBe(true);
  }, 60000);

  it('planen mit klarer Übermacht auch Landungen, lassen Zwerginseln aber in Ruhe', () => {
    const s = createGame(scenario(), 5), id = (t: string) => s.countries.findIndex((c) => c.tag === t), n = s.countries.length, phl = id('PHL'), twn = id('TWN');
    s.truces = []; s.alliances = []; s.guarantees = []; s.leagues = [];
    s.countries[phl].aggression = 1;
    for (let x = 0; x < n; x++) s.relations[phl * n + x] = s.relations[x * n + phl] = x === twn ? -60 : 60;
    const plan = () => { delete s.countries[phl].plan; warPlan(s, phl, DEFAULT_PARAMS, 1); return (s.countries[phl] as Country).plan?.target; };
    expect(s.stats[phl].neighbors).not.toContain(twn);
    s.countries[twn].manpower = 1e7; // viel zu stark für eine Landung
    expect(plan()).toBeUndefined();
    s.countries[twn].manpower = 0; s.armies = s.armies.filter((a) => a.owner !== twn); updateStats(s);
    expect(plan()).toBe(twn);
    s.stats[twn].cells = 3;
    expect(plan()).toBeUndefined();
  });

  it('führen ihre Truppen auf der Stufe Meister auch zwischen den Beratungen', () => {
    const orders = (skill: number) => {
      const s = createGame(scenario(), 5, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), a = id('DEU'), b = id('POL');
      s.settings.aiSkill = skill; s.truces = []; s.alliances = []; s.guarantees = []; s.leagues = [];
      openWar(s, a, b);
      // Zwei Tage nach der Beratung von a: Normal gibt keine Befehle, Meister schon
      s.day = 5 * 100 - a + 5 * Math.ceil(a / 5) + 2;
      for (const x of s.armies) { x.path = []; x.next = -1; }
      aiStep(s);
      return s.armies.filter((x) => x.owner === a && x.path.length).length;
    };
    expect(orders(1)).toBe(0);
    expect(orders(2)).toBeGreaterThan(0);
  });

  it('bemerken den Aufmarsch des Spielers und sichern die Grenze', () => {
    const s = createGame(scenario(), 5, { aiAggression: 0 }), id = (t: string) => s.countries.findIndex((c) => c.tag === t), n = s.countries.length, p = (s.player = id('DEU')), pol = id('POL');
    s.truces = []; s.alliances = []; s.guarantees = []; s.leagues = [];
    s.relations[p * n + pol] = s.relations[pol * n + p] = -20;
    expect(alertBy(s, pol)).toBe(-1);
    // Deutsche Truppen direkt an die polnische Grenze
    const edge = s.landCells.find((i) => s.owner[i] === p && cellDistance(i, s.countries[p].capital, s.W) > 3 && [i - 1, i + 1, i - s.W, i + s.W].some((x) => s.owner[x] === pol))!;
    for (const a of s.armies) if (a.owner === p) a.cell = edge;
    expect(alertBy(s, pol)).toBe(p);
    const far = () => Math.min(...s.armies.filter((a) => a.owner === pol).map((a) => cellDistance(a.path.at(-1) ?? a.cell, edge, s.W)));
    const before = far();
    let told = 0;
    for (let d = 0; d < 20; d++) { tick(s); told += s.events.filter((e) => e.type === 'alert' && e.by === pol && e.to === p).length; }
    expect(told).toBe(1);
    expect(far()).toBeLessThan(before);
    // Freunde beunruhigt das nicht
    s.relations[p * n + pol] = s.relations[pol * n + p] = 40;
    expect(alertBy(s, pol)).toBe(-1);
  });
});
