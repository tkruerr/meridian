import { expect, test } from 'vitest';
import { seaSide, seaSpot } from '../src/render/inlets';

const rows = ['~~~~~~~', '~~~~~~~', '~~~~~~~', '###~###', '###~###', '#######', '#~#####'], W = 7;
const land = rows.join('').split('').map((c) => (c === '#' ? 1 : 0));

test('Ein Schiff in einer engen Rinne steht im offenen Wasser davor', () => {
  const at = seaSpot(land, 4 * W + 3, W);
  expect(land[at]).toBe(0);
  expect(Math.floor(at / W)).toBeLessThan(3);
});
test('Offenes Meer, Land und Tümpel ohne Ausgang bleiben, wo sie sind', () => {
  for (const c of [W + 3, 5 * W + 2, 6 * W + 1]) expect(seaSpot(land, c, W)).toBe(c);
});
test('Das Schiff liegt auf der Wasserseite seines Schilds', () => {
  const shore = ['~~~###', '~~~###', '~~~###'].join('').split('').map((c) => (c === '#' ? 1 : 0));
  expect(seaSide(shore, 6 + 2, 6)).toBe(-1);
  expect(seaSide(land, W + 3, W)).toBe(1);
});
