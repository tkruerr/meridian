import { expect, it, vi } from 'vitest';
vi.mock('../src/ui/flags', () => ({ flagHtml: () => '' }));
import { HECKLES } from '../src/sim';
import { speechMove } from '../src/ui/speech';

const base = { why: 'first' as const, foe: -1, crowd: 40, wishes: ['hope' as const], until: 20 };
it('zeigt nach jedem Teil, was die letzte Antwort bewirkt hat', () => {
  expect(speechMove({ ...base, said: [] })).toBeUndefined();
  expect(speechMove({ ...base, said: ['fire'], last: -14, heckle: 'mic' })).toBe(-14);
  expect(speechMove({ ...base, said: ['fire'], last: -14, heckle: 'mic', calm: 'bold' })).toBe(HECKLES.mic.bold);
  expect(speechMove({ ...base, said: ['fire', 'hope'], last: 20, heckle: 'mic', calm: 'bold' })).toBe(20);
});
