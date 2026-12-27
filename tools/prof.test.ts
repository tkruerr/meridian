// Profil eines ganzen Tick-Verlaufs je Schritt: SEED=99 YEARS=10 npx vitest run --mode balance tools/prof.test.ts
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame } from '../src/sim';
import * as war from '../src/sim/war';
import * as st from '../src/sim/state';
import { aiStep, autoStep } from '../src/sim/ai';
import { diplomacyStep } from '../src/sim/diplomacy';
import { checkVictory } from '../src/sim/victory';
import * as tk from '../src/sim/tick';
import { projectStep } from '../src/sim/projects';
import { tributeStep } from '../src/sim/tribute';
import { worldEventStep } from '../src/sim/worldevents';
import { REVOLT_INTERVAL, revoltStep } from '../src/sim/revolt';
import { DEFEND_INTERVAL, FLIP_INTERVAL, LABEL_INTERVAL } from '../src/sim/balance';

it('Profil', () => {
  const scn = buildScenario(JSON.parse(fs.readFileSync('public/data/modern.json', 'utf8')), JSON.parse(fs.readFileSync('public/data/modern-extras.json', 'utf8')));
  const s = createGame(scn, Number(process.env.SEED ?? 99));
  const years = Number(process.env.YEARS ?? 10);
  const acc: Record<string, number> = {};
  const run = (n: string, f: () => unknown) => { const t0 = performance.now(); const r = f(); acc[n] = (acc[n] ?? 0) + performance.now() - t0; return r; };
  const T0 = performance.now();
  for (let d = 0; d < 365 * years; d++) {
    s.events = []; s.day++;
    run('move', () => war.moveStep(s)); run('battle', () => war.battleStep(s)); run('siege', () => war.siegeStep(s));
    if (s.day % DEFEND_INTERVAL === 0) run('defend', () => war.defendStep(s));
    if (s.day % FLIP_INTERVAL === 0) run('flip', () => war.flipStep(s));
    run('expel', () => tk.expelStep(s)); run('stats', () => st.updateStats(s)); run('eco', () => tk.economyStep(s));
    if (s.day % 5 === 0) run('weary', () => tk.wearyStep(s));
    run('proj', () => projectStep(s)); run('trib', () => tributeStep(s)); run('wev', () => worldEventStep(s));
    if (s.day % REVOLT_INTERVAL === 0) run('revolt', () => revoltStep(s));
    run('reinf', () => tk.reinforceStep(s));
    run('diplo', () => diplomacyStep(s));
    const gone = run('elim', () => tk.eliminationStep(s));
    run('victory', () => checkVictory(s));
    run('hist', () => tk.recordHistory(s));
    if (s.day % LABEL_INTERVAL === 0 || gone) run('geo', () => st.updateGeography(s));
    s.truces = s.truces.filter((t) => t.until > s.day);
    run('ai', () => aiStep(s)); run('auto', () => autoStep(s));
  }
  const tot = performance.now() - T0, days = 365 * years;
  const out = (m: string) => fs.appendFileSync('prof-report.txt', m + '\n');
  fs.writeFileSync('prof-report.txt', '');
  out(`gesamt ${(tot / days).toFixed(2)} ms/Tag, Armeen ${s.armies.length}, Kriege ${s.wars.length}`);
  out(Object.entries(acc).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(v / days).toFixed(2)}`).join(', '));
}, 600000);
