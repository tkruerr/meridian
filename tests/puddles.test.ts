import { expect, test } from 'vitest';
import { puddles } from '../src/render/terrain';

test('Winzige Wasserflächen übernehmen die Farbe des Landes daneben, das Meer bleibt', () => {
  const rows = ['~~~~~~~~', '~~######', '~~#~~###', '~~######', '~~#####~'], W = 8;
  const land = rows.join('').split('').map((c) => (c === '#' ? 1 : 0)), out = puddles(land, W, rows.length);
  expect(out.map(([c]) => c)).toEqual([2 * W + 3, 2 * W + 4]);
  for (const [, from] of out) expect(land[from]).toBe(1);
});
test('Das Ende einer schmalen Rinne wird Land, eine Meerenge bleibt offen', () => {
  const run = (rows: string[]) => puddles(rows.join('').split('').map((c) => (c === '#' ? 1 : 0)), rows[0].length, rows.length, 5, rows.length).map(([c]) => c);
  expect(run(['~~~~~~~', '~~~~~~~', '###~###', '###~###', '###~###', '#######', '#######']).sort((a, b) => a - b)).toEqual([24, 31]);
  expect(run(['~~~~~~~', '~~~~~~~', '###~###', '###~###', '###~###', '~~~~~~~', '~~~~~~~'])).toEqual([]);
});
