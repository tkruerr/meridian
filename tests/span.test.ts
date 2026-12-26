// Brückenbau: lösbare Flüsse mit einer Falle, Missgeschicke, Wertung, nur im Krieg, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, openSpan, saveGame, SPAN_DAYS, SPAN_FIRST, SPAN_OOPS, SPAN_ROUNDS, SPAN_STAB, spanRiver, spanStep, spanWays } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), foe = s.countries.findIndex((c) => c.tag === 'POL'), k = s.countries[p], go = (pick: number) => applyCommand(s, p, { t: 'span', pick });
it('Jeder Fluss geht auf, mit dem längsten Teil ab der zweiten Brücke nie', () => {
  const all = new Set<string>(); for (let seed = 0; seed < 300; seed++) for (let i = 0; i < SPAN_ROUNDS; i++) { const r = spanRiver(seed, i), w = spanWays(r); all.add(r.wide + ':' + r.parts); expect(new Set(r.parts).size).toBe(5); expect(w.length).toBeGreaterThan(0); expect(r.wide).toBeLessThanOrEqual(16); expect(w.length).toBeLessThanOrEqual(2); if (i) { const top = r.parts.indexOf(Math.max(...r.parts)); expect(w.every((m) => !(m & (1 << top)))).toBe(true); } }
  expect(all.size).toBeGreaterThan(250);
});
it('Lohn nach Missgeschicken, am Ende hilft die Fähre', () => {
  const build = () => { const r = spanRiver(s.span!.seed, s.span!.round), m = spanWays(r)[0]; r.parts.forEach((_, i) => { if (m & (1 << i)) expect(go(i)).toBe(true); }); };
  const slip = () => { const n = s.span!.oops, r = spanRiver(s.span!.seed, s.span!.round); for (const i of r.parts.map((_, q) => q).sort((a, b) => r.parts[b] - r.parts[a])) { if (!s.span || s.span.oops > n) break; go(i); } };
  for (const [oops, n] of [[0, 3], [2, 2], [4, 1]]) { k.stab = 50; openSpan(s, foe, 11); expect(loadGame(saveGame(s)).span).toEqual(s.span); expect(go(5)).toBe(false); build(); for (let i = 0; i < oops; i++) slip(); expect(s.span!.oops).toBe(oops); build(); build(); expect(s.span).toBeUndefined(); expect(k.stab).toBe(50 + SPAN_STAB[n]); expect(s.events.at(-1)).toMatchObject({ type: 'span', how: 'done', n }); }
  k.stab = 50; openSpan(s, foe, 11); build(); for (let i = 0; i < SPAN_OOPS; i++) slip(); expect(s.span).toBeUndefined(); expect(k.stab).toBe(50 + SPAN_STAB[0]);
  openSpan(s, foe, 4); const r = spanRiver(4, 0); go(r.parts.indexOf(Math.min(...r.parts))); expect(go(r.parts.indexOf(Math.min(...r.parts)))).toBe(false); go(-1); expect(s.span).toBeUndefined();
});
it('Kommt nur im Krieg und geht nach der Frist', () => {
  s.day = Math.ceil(SPAN_FIRST / 5) * 5 + 4; delete s.spanNext; const clear = () => { delete s.asked; delete s.adventure; delete s.tales; }; clear(); spanStep(s); expect(s.span).toBeUndefined();
  s.day -= 20; declareWar(s, p, foe); s.day += 20; clear(); spanStep(s); expect(s.span?.foe).toBe(foe); s.day += SPAN_DAYS + 1; spanStep(s); expect(s.span).toBeUndefined();
});
