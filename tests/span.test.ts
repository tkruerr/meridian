import { expect, it } from 'vitest';
import { holdSpan } from '../src/render/span';

it('stellt eine kleine Karte mittig in den freien Bereich', () => {
  expect(holdSpan(-500, 600, 400, 1400)).toBe(600);
});

it('lässt eine große Karte bis an beide Ränder schieben, aber nicht weiter', () => {
  expect(holdSpan(900, 3000, 400, 1400)).toBe(400);
  expect(holdSpan(-9000, 3000, 400, 1400)).toBe(-1600);
  expect(holdSpan(-700, 3000, 400, 1400)).toBe(-700);
});
