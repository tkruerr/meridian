import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DILEMMA_KINDS } from '../src/sim/dilemma';
import { MORE_DILEMMAS } from '../src/sim/dilemma-more';
import { STORIES } from '../src/sim/story';
import { topicArt } from '../src/ui/art';

describe('Bilder über Entscheidungen', () => {
  it('gibt es zu jedem fest genannten Namen', () => {
    for (const f of readdirSync('src/ui').filter((x) => x.endsWith('.ts'))) for (const m of readFileSync(`src/ui/${f}`, 'utf8').matchAll(/topicHtml\('(\w+)'\)/g)) expect(topicArt(m[1]), `${f}: ${m[1]}`).not.toBeNull();
  });
  it('gibt es zu jeder Entscheidung und Geschichte', () => {
    for (const k of [...DILEMMA_KINDS, ...MORE_DILEMMAS.map((x) => x.kind), ...STORIES.map((x) => x.kind), ...['border', 'market', 'sphere'].map((x) => 'sd_' + x)]) expect(topicArt(k), k).not.toBeNull();
  });
});
