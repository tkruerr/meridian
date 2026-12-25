import { expect, test } from 'vitest';
import { STRAIT_IDS, STRAITS } from '../src/sim';
import { LEGS } from '../src/ui/seachart';

test('Durch jede Meerenge führt genau ein Handelsweg der Seekarte', () => {
  for (const id of STRAIT_IDS) {
    const legs = LEGS.filter((l) => l.via === id), c = STRAITS[id].cell, x = c % 900, y = Math.floor(c / 900);
    expect(legs.length, id).toBe(1);
    expect(Math.min(...legs[0].pts.map(([lon, lat]) => Math.hypot((lon + 180) / 0.4 - x, (90 - lat) / 0.4 - y))), id).toBeLessThan(5);
  }
});
