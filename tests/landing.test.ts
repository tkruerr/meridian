import { expect, test } from 'vitest';
import type { Army } from '../src/sim';
import { wayOf } from '../src/render/troops';

const wet = (c: number) => c < 10; // Zellen 0 bis 9 sind Meer
const army = (o: Partial<Army>) => ({ cell: 5, next: 6, progress: 0.2, ...o }) as Army;

test('Truppen fahren auf Transportern und steigen vor dem Strand in Landungsboote um', () => {
  expect(wayOf(army({}), wet)).toBe('sea');
  expect(wayOf(army({ next: -1 }), wet)).toBe('sea');
  expect(wayOf(army({ next: 12 }), wet)).toBe('landing');
  expect(wayOf(army({ next: 12, progress: 0.9 }), wet)).toBe('land');
  expect(wayOf(army({ cell: 12, next: 13 }), wet)).toBe('land');
});
test('Flotten bleiben Schiffe, auch wenn sie in einen Hafen fahren', () => {
  expect(wayOf(army({ kind: 'fleet', next: 12 }), wet)).toBe('sea');
});
