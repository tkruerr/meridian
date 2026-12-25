import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { LANDMARK_CITIES, WONDER_MODELS } from '../src/render/landmarks';
import { WONDERS } from '../src/sim';

it('jedes Wahrzeichen gehört zu einer Stadt auf der Karte', () => {
  const data = readFileSync('public/data/modern-extras.json', 'utf8');
  expect(LANDMARK_CITIES.filter((n) => !data.includes(`"${n}"`))).toEqual([]);
});

it('jedes Weltwunder hat ein Bauwerk auf der Karte', () => {
  expect([...WONDER_MODELS].sort()).toEqual(WONDERS.map((w) => w.id).sort());
});
