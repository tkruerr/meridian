import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { AMBITIONS } from '../src/sim/ambition';

// Jede Karte in „Wähle dein Reichsziel“ braucht ein Bild, sonst steht sie nackt neben den anderen.
it('jedes Reichsziel hat ein Bild', () => {
  const src = readFileSync('src/ui/art.ts', 'utf8');
  for (const a of AMBITIONS) expect(src, a.id).toMatch(new RegExp(`\\ban_${a.id}: '\\w+'`));
});
