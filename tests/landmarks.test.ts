import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { LANDMARK_CITIES } from '../src/render/landmarks';

it('jedes Wahrzeichen gehört zu einer Stadt auf der Karte', () => {
  const data = readFileSync('public/data/modern-extras.json', 'utf8');
  expect(LANDMARK_CITIES.filter((n) => !data.includes(`"${n}"`))).toEqual([]);
});
