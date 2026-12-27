import { expect, it, vi } from 'vitest';
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
import { moodStep } from '../src/ui/mood';

it('ordnet jede Stabilität der richtigen Stufe zu', () => {
  expect([100, 60, 59, 40, 39, 15, 14, 0].map(moodStep)).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
});
