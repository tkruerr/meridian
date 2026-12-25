import { expect, test } from 'vitest';
import { mix } from '../src/ui/ambience';

const calm = { scale: 5, sea: 0, rain: 0, fights: 0 };

test('Aus der Nähe hört man das Meer nur, wenn es im Bild ist', () => {
  expect(mix({ ...calm, sea: 1 }).sea).toBe(1);
  expect(mix(calm).sea).toBe(0);
  expect(mix({ ...calm, scale: 0.4, sea: 1 }).sea).toBe(0);
});
test('Über der Weltkarte trägt nur der Wind', () => {
  const far = mix({ scale: 0.3, sea: 0.7, rain: 1, fights: 0 });
  expect(far).toEqual({ sea: 0, wind: 0.55, rain: 0, front: 0 });
});
test('Mehr Gefechte grollen lauter, alles bleibt zwischen 0 und 1', () => {
  expect(mix(calm).front).toBe(0);
  expect(mix({ ...calm, fights: 3 }).front).toBeGreaterThan(mix({ ...calm, fights: 1 }).front);
  for (const v of Object.values(mix({ scale: 8, sea: 1, rain: 1, fights: 99 }))) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1); }
});
