// Erweiterung: Städte, Forschung, Staat, Handel, Truppengattungen, Fernwaffen, Geheimdienst, Weltrat, Wunder, Missionen.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import {
  ACHIEVEMENTS, BUILDINGS, COURSE_IDS, MOTIONS, SPY_OPS, TECHS, TRAITS, UNIT_KINDS, WONDERS, MOD_KEYS, START_MODES,
  applyCommand, attachWorld, buildBlock, citiesOf, createGame, earned, harborCell, hasTech, loadGame, missionProgress, mods, pactBlock, pactsOf, saveGame, spaceProgress, tally, techPath, tick,
  type Command, type GameState, type StartMode,
} from '../src/sim';
import { MISSIONS } from '../src/sim/missions';
import { MORE_DILEMMAS } from '../src/sim/dilemma-more';
import { LAGE, NOT_LAGE } from '../src/sim/dilemma-lage';
import { STORIES } from '../src/sim/story';
import { grantTech } from '../src/sim/tech';
import { deWorld, enWorld } from '../src/ui/i18n-world';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const meta = read('modern');
const scn = buildScenario(meta, read('modern-extras'));
const id = (s: GameState, tag: string) => s.countries.findIndex((c) => c.tag === tag);
function game(mode: StartMode = 'modern', tag = 'DEU') {
  const s = createGame(scn, 5, { mode });
  s.player = id(s, tag);
  return s;
}
const run = (s: GameState, days: number) => { for (let d = 0; d < days; d++) { tick(s); s.events.length = 0; } };
const cmd = (s: GameState, c: Command) => applyCommand(s, s.player, c);
const rich = (s: GameState) => { s.countries[s.player].treasury = 1e6; s.countries[s.player].manpower = 1e6; };

describe('Karte', () => {
  it('jede Stadt liegt auf Land, Flusshäfen wie Hamburg haben Zugang zum Meer, Berlin nicht', () => {
    const s = game();
    expect(s.cities!.length).toBeGreaterThan(700);
    for (const c of s.cities!) expect(s.terrain[c.cell]).toBe(1);
    const at = (de: string) => s.cities!.findIndex((c) => c.de === de);
    expect(s.terrain[harborCell(s, at('Hamburg'))]).toBe(0);
    expect(harborCell(s, at('Berlin'))).toBe(-1);
  });
  it('ältere Spielstände ohne Zusätze bekommen sie beim Laden', () => {
    const s = createGame(buildScenario(meta), 5);
    run(s, 5);
    const back = loadGame(saveGame(s));
    expect(back.cities).toBeUndefined();
    expect(attachWorld(back, scn)).toBe(true);
    expect(attachWorld(back, scn)).toBe(false);
    run(back, 40);
    expect(back.cities!.length).toBe(s.cities?.length ?? scn.cities!.length);
  });
});

describe('Forschung', () => {
  it('ein fernes Ziel merkt alle Zwischenschritte vor; erforschte Technik wirkt', () => {
    const s = game();
    const p = s.player;
    expect(techPath(s, p, 'moonbase').at(-1)).toBe('moonbase');
    expect(cmd(s, { t: 'research', id: 'automation' })).toBe(true);
    expect(s.countries[p].research).toBeTruthy();
    expect(cmd(s, { t: 'research', id: 'gibtsnicht' })).toBe(false);
    const before = mods(s, p).income;
    grantTech(s, p, 'finance');
    expect(hasTech(s, p, 'finance')).toBe(true);
    run(s, 1);
    expect(mods(s, p).income).toBeGreaterThan(before);
  });
  it('der Baum hat keine Kreise und jede Voraussetzung existiert', () => {
    const known = new Set<string>();
    for (let i = 0; i < TECHS.length; i++) for (const x of TECHS) if (x.need.every((n) => known.has(n))) known.add(x.id);
    expect(known.size).toBe(TECHS.length);
  });
});

describe('Städte, Staat und Handel', () => {
  it('Bauen kostet Gold, dauert und hebt das Einkommen', () => {
    const s = game();
    rich(s);
    const i = citiesOf(s, s.player)[0], gold = s.countries[s.player].treasury;
    expect(cmd(s, { t: 'city', city: i, b: 'factory' })).toBe(true);
    expect(s.countries[s.player].treasury).toBeLessThan(gold);
    expect(buildBlock(s, s.player, i, 'barracks')).toBe('busy');
    run(s, 130);
    expect(s.cities![i].b.factory).toBe(1);
    expect(s.stats[s.player].cityIncome).toBeGreaterThan(0);
  });
  it('fremde Städte und unbekannte Werte werden abgelehnt', () => {
    const s = game();
    rich(s);
    expect(cmd(s, { t: 'city', city: citiesOf(s, id(s, 'POL'))[0], b: 'factory' })).toBe(false);
    expect(cmd(s, { t: 'city', city: 99999, b: 'factory' })).toBe(false);
    expect(cmd(s, { t: 'tax', v: 7 })).toBe(false);
    expect(cmd(s, { t: 'resBudget', level: 9 })).toBe(false);
  });
  it('Steuern und Kurs ändern Einkommen und Stabilität und sind danach gesperrt', () => {
    const s = game();
    rich(s);
    const inc = s.stats[s.player].income;
    expect(cmd(s, { t: 'tax', v: 1 })).toBe(true);
    expect(s.stats[s.player].income).toBeGreaterThan(inc);
    expect(cmd(s, { t: 'tax', v: 0 })).toBe(false);
    expect(cmd(s, { t: 'course', id: 'science' })).toBe(true);
    expect(cmd(s, { t: 'course', id: 'trade' })).toBe(false);
    run(s, 100);
    expect(s.countries[s.player].stab).toBeLessThan(60);
  });
  it('Handelsabkommen braucht gute Beziehungen, bringt Gold und endet im Krieg', () => {
    const s = game();
    const p = s.player, o = id(s, 'POL'), n = s.countries.length;
    s.relations[p * n + o] = s.relations[o * n + p] = -20;
    expect(pactBlock(s, p, o)).toBe('relation');
    expect(cmd(s, { t: 'pact', target: o })).toBe(false);
    s.relations[p * n + o] = s.relations[o * n + p] = 40;
    expect(cmd(s, { t: 'pact', target: o })).toBe(true);
    expect(s.stats[p].tradeIncome).toBeGreaterThan(0);
    expect(cmd(s, { t: 'declareWar', target: o })).toBe(true);
    run(s, 11);
    expect(pactsOf(s, p).some((x) => x.a === o || x.b === o)).toBe(false);
  });
});

describe('Militär', () => {
  it('Gattungen brauchen ihre Technologie; Flotten starten auf dem Meer', () => {
    const s = game('modern', 'JPN');
    rich(s);
    s.countries[s.player].techs = [];
    for (const kind of UNIT_KINDS) expect(cmd(s, { t: 'recruit', kind })).toBe(kind === 'inf');
    for (const x of ['mountain', 'artillery', 'mech', 'navy']) grantTech(s, s.player, x);
    for (const kind of UNIT_KINDS) expect(cmd(s, { t: 'recruit', kind })).toBe(true);
    const fleet = s.armies.find((a) => a.owner === s.player && a.kind === 'fleet')!;
    expect(s.terrain[fleet.cell]).toBe(0);
    run(s, 30);
    for (const a of s.armies) if (a.kind === 'fleet') expect(s.terrain[a.cell]).toBe(0);
  });
  it('Generäle sind begrenzt, Fernschläge treffen nur Kriegsgegner', () => {
    const s = game();
    rich(s);
    const a = s.armies.find((x) => x.owner === s.player)!;
    expect(cmd(s, { t: 'general', id: a.id, trait: 'siege' })).toBe(true);
    expect(cmd(s, { t: 'general', id: a.id, trait: 'siege' })).toBe(false);
    for (const x of ['missiles', 'nuclear']) grantTech(s, s.player, x);
    expect(cmd(s, { t: 'weapon', kind: 'missile' })).toBe(true);
    const pol = id(s, 'POL'), cell = s.countries[pol].capital;
    expect(cmd(s, { t: 'strike', kind: 'missile', cell })).toBe(false);
    cmd(s, { t: 'declareWar', target: pol });
    expect(cmd(s, { t: 'strike', kind: 'missile', cell })).toBe(true);
    expect(s.countries[s.player].missiles).toBe(0);
    expect(cmd(s, { t: 'weapon', kind: 'nuke' })).toBe(true);
    s.countries[s.player].msReady = 0;
    expect(cmd(s, { t: 'strike', kind: 'nuke', cell })).toBe(true);
    expect(s.countries[s.player].threat).toBeGreaterThan(50);
  });
});

describe('Weltpolitik und Ziele', () => {
  it('Weltrat: Antrag, Stimme, Werben, Beschluss', () => {
    const s = game();
    run(s, 160);
    rich(s);
    expect(cmd(s, { t: 'motion', kind: 'science', target: -1 })).toBe(true);
    const before = tally(s).yes;
    expect(cmd(s, { t: 'lobby' })).toBe(true);
    expect(tally(s).yes).toBeGreaterThan(before);
    run(s, 50);
    expect(s.council).toBeUndefined();
  });
  it('Geheimdienst, Weltwunder und Missionen laufen durch', () => {
    const s = game();
    rich(s);
    expect(cmd(s, { t: 'spy', target: id(s, 'POL'), op: 'unrest' })).toBe(true);
    expect(cmd(s, { t: 'spy', target: id(s, 'POL'), op: 'steal' })).toBe(false);
    grantTech(s, s.player, 'trade');
    expect(cmd(s, { t: 'wonder', id: 'expo' })).toBe(true);
    run(s, 430);
    expect(s.countries.filter((c) => c.wonders?.includes('expo')).length).toBe(1);
    expect(s.missions!.length).toBe(3);
    for (const m of s.missions!) expect(missionProgress(s, m).goal).toBeGreaterThan(0);
    expect(cmd(s, { t: 'swapMission', i: 0 })).toBe(true);
    expect(cmd(s, { t: 'swapMission', i: 0 })).toBe(false);
    expect(Array.isArray(earned(s))).toBe(true);
  }, 30_000);
  it('Wer zuerst die Mondbasis hat, gewinnt den Wettlauf', () => {
    const s = game();
    s.settings.victory = { type: 'space' };
    expect(spaceProgress(s, s.player)).toBeLessThan(0.5);
    for (const x of techPath(s, s.player, 'moonbase')) grantTech(s, s.player, x);
    run(s, 2);
    expect(s.result).toMatchObject({ won: true, goal: 'space' });
  });
});

describe('Startszenarien und Speichern', () => {
  it.each(START_MODES)('%s läuft und ist nach dem Laden gleich', (mode) => {
    const s = game(mode);
    run(s, 40);
    const back = loadGame(saveGame(s));
    run(s, 25);
    run(back, 25);
    expect(saveGame(back)).toEqual(saveGame(s));
  });
});

describe('Texte', () => {
  it('alles, was das Spiel anzeigen kann, hat einen Text in beiden Sprachen', () => {
    const need = [
      ...TECHS.map((x) => 'tech_' + x.id), ...BUILDINGS.flatMap((x) => ['b_' + x, 'bd_' + x]), ...COURSE_IDS.map((x) => 'c_' + x), ...MOTIONS.flatMap((x) => ['m_' + x, 'md_' + x]),
      ...SPY_OPS.flatMap((x) => ['op_' + x, 'opd_' + x]), ...TRAITS.flatMap((x) => ['gt_' + x, 'gtd_' + x]), ...UNIT_KINDS.flatMap((x) => ['u_' + x, 'ud_' + x]), ...WONDERS.map((x) => 'wo_' + x.id),
      ...MOD_KEYS.map((x) => 'fx_' + x), ...ACHIEVEMENTS.flatMap((x) => ['a_' + x.id, 'ad_' + x.id]), ...START_MODES.flatMap((x) => ['mode_' + x, 'modeDesc_' + x]),
      ...MISSIONS.map((x) => 'mi_' + x.id), ...[...MORE_DILEMMAS, ...LAGE, ...NOT_LAGE, ...STORIES].flatMap((x) => ['dl_', 'dlt_', 'dl0_', 'dl1_'].map((k) => k + x.kind)), ...MORE_DILEMMAS.flatMap((x) => [...Object.keys(x.a), ...Object.keys(x.b)].map((k) => 'ex_' + k)),
    ];
    for (const table of [{ ...deWorld, ...deFront }, { ...enWorld, ...enFront }] as Record<string, string>[]) expect(need.filter((k) => !table[k])).toEqual([]);
  });
});
