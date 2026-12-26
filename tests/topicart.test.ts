import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { topicArt } from '../src/ui/art';

describe('Bilder über Entscheidungen', () => {
  it('gibt es zu jedem fest genannten Namen', () => {
    for (const f of readdirSync('src/ui').filter((x) => x.endsWith('.ts'))) for (const m of readFileSync(`src/ui/${f}`, 'utf8').matchAll(/topicHtml\('(\w+)'\)/g)) expect(topicArt(m[1]), `${f}: ${m[1]}`).not.toBeNull();
  });
});
