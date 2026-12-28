// Stadtrollen: Vergabe, Wirkung nach Lage, Beute, Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, citiesOf, createGame, loadGame, marketGain, marketReach, mods, ROLE_DAYS, roleBlock, roleCost, roleCounsel, roleSlots, saveGame, tick, type GameState } from '../src/sim';
import { refreshMods } from '../src/sim/mods';
import { bulwarkCover, inRole } from '../src/sim/role';
import { captureCell } from '../src/sim/war';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function setup() {
  const s = createGame(scn, 5, { aiAggression: 0 }), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
  s.wars = []; s.warMatrix.fill(0);
  s.countries[p].treasury = 1e5;
  return { s, p, own: citiesOf(s, p).sort((a, b) => s.cities![b].pop - s.cities![a].pop) };
}
const give = (s: GameState, p: number, city: number, role: 'market' | 'bulwark' | 'campus' | 'depot' | 'meeting') => applyCommand(s, p, { t: 'role', city, role });

it('Rollen sind begrenzt, wirken nach 60 Tagen und lassen sich ein Jahr nicht wechseln', () => {
  const { s, p, own } = setup(), n = roleSlots(s, p);
  for (let k = 0; k < n; k++) expect(give(s, p, own[k], 'bulwark')).toBe(true);
  expect(roleBlock(s, p, own[n], 'market')).toBe('full');
  expect(roleBlock(s, p, own[0], 'market')).toBe('wait');
  const cell = s.cities![own[0]].cell;
  expect(inRole(s, p, cell, 'bulwark')).toBe(false);
  s.day += ROLE_DAYS;
  expect(inRole(s, p, cell, 'bulwark')).toBe(true);
  const a = s.armies.find((x) => x.owner === p)!;
  a.cell = cell;
  expect(bulwarkCover(s, a)).toBeLessThan(1);
  expect(bulwarkCover(s, { ...a, owner: p + 1 })).toBe(1);
  expect(applyCommand(s, p, { t: 'role', city: own[0], role: '' })).toBe(true);
  expect(roleBlock(s, p, own[n], 'market')).toBe('');
});
it('Messestadt lebt von friedlichen Nachbarn und überlebt das Speichern', () => {
  const { s, p, own } = setup();
  const i = own.slice().sort((a, b) => marketReach(s, p, b).lands.length - marketReach(s, p, a).lands.length)[0], m = marketReach(s, p, i);
  expect(m.lands.length).toBeGreaterThan(1);
  refreshMods(s);
  const before = mods(s, p).income;
  give(s, p, i, 'market'); s.day += ROLE_DAYS; refreshMods(s);
  const with_ = mods(s, p).income;
  expect(with_).toBeGreaterThan(before + 0.03);
  const x = loadGame(saveGame(s)); refreshMods(x);
  expect(mods(x, p).income).toBeCloseTo(with_);
  const n = s.countries.length, o = m.lands[0];
  s.warMatrix[p * n + o] = s.warMatrix[o * n + p] = 1; s.day++; refreshMods(s);
  expect(mods(s, p).income).toBeCloseTo(before);
});
it('Fällt eine Stadt mit Rolle, macht der Eroberer Beute und die Rolle ist weg', () => {
  const { s, p, own } = setup(), by = s.countries.findIndex((c) => c.tag === 'POL'), i = own[1];
  give(s, p, i, 'campus'); s.day += ROLE_DAYS;
  const gold = s.countries[by].treasury, stab = s.countries[p].stab ?? 60;
  captureCell(s, s.cities![i].cell, by);
  expect(s.countries[by].treasury).toBeGreaterThan(gold);
  expect(s.countries[p].stab).toBeLessThan(stab);
  expect(s.cities![i].role).toBeUndefined();
  expect(s.events.some((e) => e.type === 'roleTaken')).toBe(true);
});
it('KI-Länder vergeben Rollen, Texte in beiden Sprachen', () => {
  const { s } = setup();
  for (let d = 0; d < 200; d++) tick(s);
  const n = s.cities!.filter((c) => c.role).length;
  console.log('Rollen nach 200 Tagen', n, JSON.stringify(s.cities!.reduce<Record<string, number>>((m, c) => { if (c.role) m[c.role] = (m[c.role] ?? 0) + 1; return m; }, {})));
  expect(n).toBeGreaterThan(5);
  expect(Object.keys(enFront).sort()).toEqual(Object.keys(deFront).sort());
});
it('Rat zur Stadtrolle: nennt eine lohnende Stadt, solange ein Platz frei und Gold da ist', () => {
  const { s, p } = setup(), x = roleCounsel(s)!;
  expect(x).not.toBeNull();
  if (x.role === 'market') expect(marketGain(s, p, x.city)).toBeGreaterThan(1);
  expect(applyCommand(s, p, { t: 'role', city: x.city, role: x.role })).toBe(true);
  for (let y = roleCounsel(s), n = 0; y && n < 9; y = roleCounsel(s), n++) expect(give(s, p, y.city, y.role)).toBe(true);
  const open = setup();
  open.s.countries[open.p].treasury = roleCost(open.s, open.p) * 1.2;
  expect(roleCounsel(open.s)).toBeNull(); // das Gold soll nicht ganz weg sein
  const full = setup();
  for (let k = 0; k < roleSlots(full.s, full.p); k++) give(full.s, full.p, full.own[k], 'bulwark');
  expect(roleCounsel(full.s)).toBeNull();
});
it('Jeder Rat hat seinen Text, auf Deutsch und Englisch', () => {
  for (const r of ['market', 'bulwark', 'campus', 'depot', 'meeting']) for (const d of [deFront, enFront] as Record<string, string>[]) expect(d['sit_role_' + r]).toContain('{{city}}');
});
