import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { SCENES } from '../src/render/scenes';
import { AIR_KEYS, airOf, mix, SILENCE, type Sight } from '../src/ui/ambience';

const calm: Sight = { scale: 5, sea: 0, rain: 0, fights: 0, green: 0, desert: 0, jungle: 0, lat: 50, season: 0, people: 0, herd: '' };

test('Aus der Nähe hört man das Meer nur, wenn es im Bild ist', () => {
  expect(mix({ ...calm, sea: 1 }).sea).toBe(1);
  expect(mix(calm).sea).toBe(0);
  expect(mix({ ...calm, scale: 0.4, sea: 1 }).sea).toBe(0);
});
test('Über der Weltkarte trägt nur der Wind', () => {
  const far = mix({ ...calm, scale: 0.3, sea: 0.7, rain: 1, green: 0.3, people: 9000 });
  expect(far).toEqual({ ...SILENCE, wind: 0.55 });
});
test('Mehr Gefechte grollen lauter, alles bleibt zwischen 0 und 1', () => {
  expect(mix(calm).front).toBe(0);
  expect(mix({ ...calm, fights: 3 }).front).toBeGreaterThan(mix({ ...calm, fights: 1 }).front);
  for (const v of Object.values(mix({ ...calm, scale: 8, sea: 1, rain: 1, fights: 99, green: 1, desert: 1, jungle: 1, lat: -80, season: -1, people: 99999 }))) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1); }
});
test('Vögel singen über grünem Land, aber nicht im Winter, im Regen oder im Gefecht', () => {
  const summer = mix({ ...calm, green: 0.8, lat: 60, season: -1 }).birds;
  expect(summer).toBeGreaterThan(0.8);
  expect(mix({ ...calm, green: 0.8, lat: 60, season: 1 }).birds).toBe(0);
  expect(mix({ ...calm, green: 0.8, lat: -60, season: -1 }).birds).toBe(0); // Südwinter
  expect(mix({ ...calm, green: 0.8, lat: 60, season: -1, rain: 1 }).birds).toBeLessThan(summer / 2);
  expect(mix({ ...calm, green: 0.8, lat: 60, season: -1, fights: 5 }).birds).toBeLessThan(summer / 2);
});
test('Schneewind im Norden, Grillen in warmen Ländern, Möwen nur an der Küste', () => {
  expect(mix({ ...calm, lat: 65, season: 1 }).snow).toBe(1);
  expect(mix({ ...calm, lat: 20, season: 1 }).snow).toBe(0);
  expect(mix({ ...calm, green: 1, lat: 20 }).bugs).toBeGreaterThan(0.5);
  expect(mix({ ...calm, green: 1, lat: 55 }).bugs).toBe(0);
  expect(mix({ ...calm, sea: 0.5 }).gulls).toBe(1);
  expect(mix({ ...calm, sea: 1 }).gulls).toBe(0);
});
test('Jede Szene des Startbildschirms hat eine Umgebung, Unbekanntes bleibt still', () => {
  for (const k of SCENES) expect(Object.values(airOf(k)).some((v) => v > 0), k).toBe(true);
  expect(airOf('bluff')).toEqual(SILENCE);
  expect(airOf('parting:peace').birds).toBeGreaterThan(0); // ein Bild von mehreren
  expect(airOf('kick:2')).toEqual(airOf('kick'));
  expect(airOf('')).toEqual(SILENCE);
});

test('Jedes Einzelbild gehört zu einer Kulisse, die es gibt', () => {
  const set = readFileSync('src/ui/filmset.ts', 'utf8');
  for (const k of new Set(AIR_KEYS.filter((x) => x.includes(':')).map((x) => x.split(':')[0]))) expect(set, k).toContain(`k: '${k}'`);
});
