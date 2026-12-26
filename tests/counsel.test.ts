// Ratgeber: Jeder Vorschlag ist begründet, ausführbar und hat einen Text; die Protokolle der Minister bleiben ohne Platzhalter.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { ambitionCounsel, applyCommand, createGame, eraCounsel, hasTech, lobbyCounsel, MOTIONS, needsTarget, tally, techCounsel, tick, voteCounsel } from '../src/sim';
import { deputyStep } from '../src/sim/deputy';
import { deputyText } from '../src/ui/deputy';
import { initI18n, setLang, t } from '../src/ui/i18n';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const start = (tag: string, seed = 1) => { const s = createGame(scn, seed), p = (s.player = s.countries.findIndex((c) => c.tag === tag)); s.countries[p].treasury = 500; return { s, p }; };
initI18n();
const texts = (key: string) => { for (const l of ['de', 'en'] as const) { setLang(l); expect(t(key)).not.toBe(key); } setLang('de'); };

it('Reichsziel und Epoche: Der Vorschlag steht zur Wahl und wird angenommen', () => {
  const { s, p } = start('DEU');
  for (let d = 0; d < 61; d++) tick(s);
  const a = ambitionCounsel(s)!, e = eraCounsel(s)!;
  expect(s.ambitionOffer).toContain(a.id);
  expect(Object.keys(a.grades).sort()).toEqual([...s.ambitionOffer!].sort());
  for (const g of Object.values(a.grades)) texts('gv_' + g);
  expect(applyCommand(s, p, { t: 'ambition', id: a.id })).toBe(true);
  expect(ambitionCounsel(s)).toBeNull();
  expect(e.place).toBeGreaterThan(0);
  expect(applyCommand(s, p, { t: 'eraFocus', id: e.id })).toBe(true);
  expect(eraCounsel(s)).toBeNull();
});
it('Weltrat: zu jedem Antrag ein Rat mit Begründung, je nach Lage', () => {
  const { s, p } = start('POL'), foe = s.countries.findIndex((c) => c.tag === 'ITA');
  for (const kind of MOTIONS) for (const target of needsTarget(kind) ? [p, foe] : [-1]) for (const gold of [500, 0]) {
    s.countries[p].treasury = gold;
    s.council = { kind, target, until: s.day + 45 };
    texts(`gv_${kind}_${voteCounsel(s)!.why}`);
  }
  s.council = { kind: 'sanction', target: p, until: s.day + 45 };
  expect(voteCounsel(s)).toMatchObject({ yes: false, why: 'me' });
  s.council = { kind: 'aid', target: p, until: s.day + 45 };
  expect(voteCounsel(s)).toMatchObject({ yes: true, why: 'me' });
  expect(applyCommand(s, p, { t: 'declareWar', target: foe })).toBe(true);
  for (const kind of ['sanction', 'aid'] as const) { s.council = { kind, target: foe, until: s.day + 45 }; expect(voteCounsel(s)).toMatchObject({ yes: kind === 'sanction', why: 'foe' }); }
});
it('Werben wird nur empfohlen, wenn es die Abstimmung dreht und bezahlbar ist', () => {
  let hits = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) for (const kind of MOTIONS) {
    const { s, p } = start('DEU', seed);
    s.countries[p].treasury = 1e6;
    s.council = { kind, target: needsTarget(kind) ? p : -1, until: s.day + 40 + seed * 3 };
    applyCommand(s, p, { t: 'vote', yes: voteCounsel(s)!.yes });
    const x = lobbyCounsel(s);
    if (!x) continue;
    hits++;
    for (let i = 0; i < x.n; i++) expect(applyCommand(s, p, { t: 'lobby' })).toBe(true);
    const v = tally(s);
    expect(v.yes > v.no).toBe(s.council.vote === 1);
    expect(lobbyCounsel(s)).toBeNull();
    s.countries[p].treasury = 0;
    s.council.lobby = 0;
    expect(lobbyCounsel(s)).toBeNull();
  }
  expect(hits).toBeGreaterThan(0);
});
it('Forschungsziel: Laufendes wird zu Ende gebracht, dann folgt der Weg zum Ziel', () => {
  const { s, p } = start('DEU');
  for (let d = 0; d < 20; d++) tick(s);
  const cur = s.countries[p].research!.id, left = s.countries[p].research!.left, x = techCounsel(s)!;
  expect(hasTech(s, p, x.id)).toBe(false);
  expect(applyCommand(s, p, { t: 'research', id: x.id, after: true })).toBe(true);
  expect(s.countries[p].research).toMatchObject({ id: cur, left });
  expect(s.countries[p].resQueue!.at(-1)).toBe(x.id);
  expect(s.countries[p].resQueue).toHaveLength(x.steps);
  expect(techCounsel(s)).toBeNull();
});
it('Der Außenminister stimmt ab, und kein Eintrag im Protokoll enthält einen Platzhalter', () => {
  const { s, p } = start('VNM'), name = (c: number) => s.countries[c].tag;
  for (const area of ['home', 'abroad'] as const) applyCommand(s, p, { t: 'deputy', area, on: true });
  s.dilemma = { kind: 'incident', other: s.stats[p].neighbors[0], until: s.day + 40 };
  s.council = { kind: 'sanction', target: s.stats[p].neighbors[0], until: s.day + 45 };
  deputyStep(s);
  expect(s.council.vote).toBeDefined();
  expect(s.deputy!.log.map((x) => x.topic)).toEqual(expect.arrayContaining(['council', 'dilemma']));
  for (const x of s.deputy!.log.filter((x) => x.topic !== 'work')) expect(deputyText(x, name)).toContain(name(s.stats[p].neighbors[0]));
  for (const x of s.deputy!.log) expect(deputyText(x, name)).not.toContain('{{');
});
it('Vormerken verlängert die Liste, statt sie zu ersetzen', () => {
  const { s, p } = start('DEU');
  for (const id of ['mech', 'nuclear', 'mech']) applyCommand(s, p, { t: 'research', id, after: true });
  const k = s.countries[p], all = [k.research!.id, ...(k.resQueue ?? [])];
  expect(all).toContain('mech');
  expect(all.at(-1)).toBe('nuclear');
  expect(new Set(all).size).toBe(all.length);
});
