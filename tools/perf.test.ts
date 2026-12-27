// Leistungsmessung (nicht Teil der normalen Tests): npx vitest run --mode balance tools/perf.test.ts
// Misst die Dauer eines Spieltags über 6 Jahre KI-Welt und die einzelnen Schritte im späten Spiel.
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick } from '../src/sim';
import * as war from '../src/sim/war';
import * as st from '../src/sim/state';
import { aiStep } from '../src/sim/ai';
import { diplomacyStep } from '../src/sim/diplomacy';
import { checkVictory } from '../src/sim/victory';
import { economyStep, eliminationStep, expelStep } from '../src/sim/tick';
import { DEFEND_INTERVAL, FLIP_INTERVAL, LABEL_INTERVAL } from '../src/sim/balance';

const out = (m: string) => { console.log(m); fs.appendFileSync('perf-report.txt', m + '\n'); };

it('Leistung', () => {
  fs.writeFileSync('perf-report.txt', '');
  const scn = buildScenario(JSON.parse(fs.readFileSync('public/data/modern.json', 'utf8')), JSON.parse(fs.readFileSync('public/data/modern-extras.json', 'utf8')));
  const s = createGame(scn, 5);
  s.player = -1;
  const times: number[] = [];
  for (let d = 0; d < 365 * 6; d++) {
    const t0 = performance.now();
    tick(s);
    times.push(performance.now() - t0);
    if ((d + 1) % 365 === 0) {
      const sl = times.slice(-365).sort((a, b) => a - b);
      out(`Jahr ${(d + 1) / 365}: Schnitt ${(sl.reduce((a, b) => a + b) / sl.length).toFixed(1)} ms, p95 ${sl[Math.floor(sl.length * 0.95)].toFixed(1)}, max ${sl[sl.length - 1].toFixed(1)}, Armeen ${s.armies.length}, Kriege ${s.wars.length}`);
    }
  }
  const fns: [string, (s: any) => void][] = [
    ['move', war.moveStep], ['battle', war.battleStep], ['siege', war.siegeStep], ['flip', war.flipStep], ['defend', war.defendStep],
    ['stats', st.updateStats], ['geo', st.updateGeography], ['diplo', diplomacyStep], ['ai', aiStep],
  ];
  const parts: string[] = [];
  for (const [n, f] of fns) {
    const t0 = performance.now();
    for (let k = 0; k < 20; k++) f(s);
    parts.push(`${n} ${((performance.now() - t0) / 20).toFixed(2)}`);
  }
  out('Schritte (ms): ' + parts.join(', '));
  // Ein weiteres Jahr Schritt für Schritt: Anteil jedes Schritts an der Gesamtzeit
  const acc: Record<string, number> = {};
  const run = (n: string, f: () => void) => { const t0 = performance.now(); f(); acc[n] = (acc[n] ?? 0) + performance.now() - t0; };
  for (let d = 0; d < 365; d++) {
    s.events = []; s.day++;
    run('move', () => war.moveStep(s)); run('battle', () => war.battleStep(s)); run('siege', () => war.siegeStep(s));
    if (s.day % DEFEND_INTERVAL === 0) run('defend', () => war.defendStep(s));
    if (s.day % FLIP_INTERVAL === 0) run('flip', () => war.flipStep(s));
    run('expel', () => expelStep(s)); run('stats', () => st.updateStats(s)); run('eco', () => economyStep(s));
    run('diplo', () => diplomacyStep(s)); run('elim', () => eliminationStep(s)); run('victory', () => checkVictory(s));
    if (s.day % LABEL_INTERVAL === 0) run('geo', () => st.updateGeography(s));
    s.truces = s.truces.filter((t) => t.until > s.day);
    run('ai', () => aiStep(s));
  }
  out('Jahr 7 je Tag (ms): ' + Object.entries(acc).map(([k, v]) => `${k} ${(v / 365).toFixed(2)}`).join(', '));
}, 600000);
