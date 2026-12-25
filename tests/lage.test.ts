// Entscheidungen zur Lage: Bedingungen, Nachbarn, keine schnellen Wiederholungen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, loadGame, saveGame } from '../src/sim';
import { LAGE } from '../src/sim/dilemma-lage';
import { dilemmaStep, resolveDilemma } from '../src/sim/dilemma';
import { storyDef } from '../src/sim/story';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
function run(tag: string, days: number, each?: (s: ReturnType<typeof createGame>) => void): string[] {
  let s = createGame(scn, 4);
  s.player = s.countries.findIndex((c) => c.tag === tag);
  const out: string[] = [];
  for (; s.day < days; s.day++) {
    each?.(s);
    dilemmaStep(s);
    if (!s.dilemma) continue;
    out.push(s.dilemma.kind);
    const lage = LAGE.find((d) => d.kind === s.dilemma!.kind);
    if (lage?.when) expect(lage.when(s, s.player), lage.kind).toBe(true);
    if (lage?.other) expect(lage.who!(s, s.player, s.dilemma.other), lage.kind).toBe(true);
    if (!resolveDilemma(s, out.length % 2)) resolveDilemma(s, 1);
    if (out.length === 10) s = loadGame(saveGame(s));
  }
  return out;
}
it('Dreißig Jahre ohne schnelle Wiederholung', () => {
  for (const tag of ['DEU', 'NRU', 'MNG']) {
    const list = run(tag, 11000).filter((k) => !storyDef(k));
    expect(list.length).toBeGreaterThan(20);
    list.forEach((k, i) => expect(list.slice(Math.max(0, i - 8), i), `${tag} ${i}`).not.toContain(k));
    expect(list.some((k) => LAGE.some((d) => d.kind === k))).toBe(true);
  }
});
it('Leere Kasse und schlechte Stimmung zeigen sich', () => {
  const list = run('DEU', 4000, (s) => { s.countries[s.player].treasury = 0; s.countries[s.player].stab = 30; });
  expect(list).toContain('emptyVault');
  expect(list).toContain('nightRiots');
  expect(list).not.toContain('fullVault');
  expect(list).not.toContain('goldenYears');
});
