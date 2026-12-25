import { expect, it } from 'vitest';
import { plenarySeats } from '../src/ui/plenary';

const n = (a: string[], c: string) => a.filter((x) => x === c).length;
it('zeigt im Saal die Stimmenanteile', () => {
  const s = plenarySeats(200, 6, { yes: 100, no: 100, mine: 1 });
  expect(s).toHaveLength(132);
  expect(n(s, '#b9825c')).toBe(66);
  expect(n(s, '#e6b93f')).toBe(4);
  for (const mine of [-1, 0, 1]) for (const [yes, no] of [[0, 200], [200, 0], [1, 199]]) expect(plenarySeats(200, 6, { yes, no, mine })).toHaveLength(132);
  expect(n(plenarySeats(200, 6), '#e6b93f')).toBe(4);
});
