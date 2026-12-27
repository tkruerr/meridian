// Zaubershow: Das Kaninchen ist da, wohin die Tausche es tragen, das fehlende Ding steht zur Wahl, Zählung, nur im Frieden.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, goneTrick, hatTrick, loadGame, MAGIC_CHOICES, MAGIC_DAYS, MAGIC_FIRST, MAGIC_ROUNDS, MAGIC_STAB, magicRight, magicScore, magicStep, openMagic, saveGame } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), k = s.countries[p], go = (pick: number) => applyCommand(s, p, { t: 'magic', pick });
it('Jeder Trick geht auf, und keine Antwort stimmt immer', () => {
  MAGIC_ROUNDS.forEach((d, r) => {
    const n = 'hats' in d ? d.hats : MAGIC_CHOICES, hits = Array(n).fill(0), N = 300;
    for (let seed = 0; seed < N; seed++) {
      hits[magicRight(seed, r)]++;
      if ('hats' in d) { const q = hatTrick(seed, r); let at = q.start, last = ''; expect(q.swaps.length).toBe(d.swaps); for (const [a, b] of q.swaps) { expect(a).toBeLessThan(b); expect(`${a}${b}`).not.toBe(last); last = `${a}${b}`; at = at === a ? b : at === b ? a : at; } expect(at).toBe(q.right); }
      else { const q = goneTrick(seed, r); expect(new Set(q.items).size).toBe(d.n); expect(new Set(q.choices).size).toBe(MAGIC_CHOICES); expect(q.choices.filter((i) => q.items.includes(i))).toEqual([q.gone]); expect(q.choices[q.right]).toBe(q.gone); }
    }
    for (const h of hits) { expect(h / N).toBeGreaterThan(0.5 / n); expect(h / N).toBeLessThan(1.6 / n); }
  });
});
it('Alles durchschaut bringt drei Sterne, alles daneben einen', () => {
  expect([0, 1, 2, 3, 4, 5].map(magicScore)).toEqual([1, 1, 2, 2, 3, 3]);
  for (const good of [true, false]) {
    k.stab = 50; openMagic(s, 7); expect(go(9)).toBe(false);
    MAGIC_ROUNDS.forEach((d, r) => { const n = 'hats' in d ? d.hats : MAGIC_CHOICES; expect(loadGame(saveGame(s)).magic).toEqual(s.magic); expect(go((magicRight(7, r) + (good ? 0 : 1)) % n)).toBe(true); if (!r) expect(go(-1)).toBe(false); });
    expect(s.magic).toBeUndefined(); expect(k.stab).toBe(50 + MAGIC_STAB[good ? 3 : 1]); expect(s.events.at(-1)).toMatchObject({ type: 'magic', how: 'done', n: good ? 3 : 1 });
  }
  openMagic(s, 4); expect(go(-1)).toBe(true); expect(s.magic).toBeUndefined();
});
it('Kommt nur im Frieden und geht nach der Frist', () => {
  const day = Math.ceil(MAGIC_FIRST / 5) * 5 + 63, clear = () => { delete s.asked; delete s.adventure; delete s.tales; delete s.magicNext; }; s.wars.length = 0; s.day = day; clear(); magicStep(s); expect(s.magic).toBeDefined(); s.day += MAGIC_DAYS + 1; magicStep(s); expect(s.magic).toBeUndefined();
  s.day = day; declareWar(s, p, s.countries.findIndex((c) => c.tag === 'POL')); clear(); magicStep(s); expect(s.magic).toBeUndefined();
});
