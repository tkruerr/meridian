// Kartenansicht „Wer ist stärker?“: Die Stufen folgen der Stärke samt Helfern, Freunde zählen nicht als Gegner.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, mightOf, mightRatio, tick } from '../src/sim';
import { formAlliance } from '../src/sim/diplomacy';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const s = createGame(buildScenario(read('modern'), read('modern-extras')), 2), at = (x: string) => s.countries.findIndex((c) => c.tag === x);
s.player = at('DEU');
for (let i = 0; i < 5; i++) tick(s);
it('ordnet Länder nach ihrer Stärke ein', () => {
  expect(mightOf(s, s.player)).toBe(-1);
  expect(mightOf(s, at('LUX'))).toBeLessThan(mightOf(s, at('CH1')));
  const all = s.countries.filter((c) => c.alive && mightOf(s, c.id) >= 0).sort((a, b) => mightRatio(s, a.id) - mightRatio(s, b.id)).map((c) => mightOf(s, c.id));
  expect(all).toEqual([...all].sort((a, b) => a - b));
  expect(new Set(all).size).toBeGreaterThan(2);
});
it('zählt Helfer mit und Verbündete nicht als Gegner', () => {
  const lux = at('LUX'), before = mightRatio(s, lux);
  formAlliance(s, lux, at('CH1'));
  expect(mightRatio(s, lux)).toBeGreaterThan(before);
  formAlliance(s, s.player, at('POL'));
  expect(mightOf(s, at('POL'))).toBe(-2);
});
it('rechnet die ganze Welt schnell genug für die laufende Karte', () => {
  const t0 = performance.now();
  for (let i = 0; i < 10; i++) for (const c of s.countries) mightOf(s, c.id);
  const ms = (performance.now() - t0) / 10;
  console.log('ms je Karte', ms.toFixed(1));
  expect(ms).toBeLessThan(60);
});
