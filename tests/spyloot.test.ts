// Was vor einem Agentenauftrag angekündigt wird, muss der Auftrag am Ende auch bringen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, spyLoot } from '../src/sim';
import { spyStep } from '../src/sim/spy';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const start = () => { const s = createGame(scn, 2), at = (x: string) => s.countries.findIndex((c) => c.tag === x); s.player = -1; return { s, a: at('POL'), b: at('DEU') }; };
const run = (op: 'steal' | 'unrest') => {
  for (let i = 0; i < 40; i++) {
    const { s, a, b } = start();
    s.rng = (s.rng + i * 7919) >>> 0;
    if (op === 'unrest') s.countries[b].techs = [];
    const says = spyLoot(s, a, b), had = [...(s.countries[a].techs ?? [])];
    s.countries[a].spy = { op, target: b, done: s.day };
    spyStep(s);
    const e = s.events.find((x) => x.type === 'spy') as { ok: boolean; tech?: string };
    if (e.ok) return { s, a, b, says, had, tech: e.tech };
  }
  throw new Error('kein Auftrag gelungen');
};
it('Gestohlen wird eine der angekündigten Technologien', () => {
  const r = run('steal');
  expect(r.says.techs.length).toBeGreaterThan(0);
  expect(r.says.techs).toContain(r.tech);
  expect(r.had).not.toContain(r.tech);
});
it('Die Stabilität fällt auf den angekündigten Wert', () => {
  const r = run('unrest');
  expect(r.s.countries[r.b].stab).toBe(r.says.stab[1]);
  expect(r.says.techs).toEqual([]);
});
