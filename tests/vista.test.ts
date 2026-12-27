import { expect, it } from 'vitest';
import { seasonAt } from '../src/ui/vista';

it('hinter dem Fenster passt die Jahreszeit zum Datum und zur Halbkugel', () => {
  expect([10, 100, 190, 290, 350].map((d) => seasonAt(d, 52))).toEqual([0, 1, 2, 3, 0]);
  expect([10, 100, 190, 290].map((d) => seasonAt(d, -35))).toEqual([2, 3, 0, 1]);
  expect([10, 190, 375].map((d) => seasonAt(d, 5))).toEqual([2, 2, 2]); // am Äquator schneit es nie
});
