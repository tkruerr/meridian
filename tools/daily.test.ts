// Wie schwer sind die Partien des Tages? npx vitest run --mode balance tools/daily.test.ts (DAYS=30, NAIVE=1, GOAL=land)
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { spend } from '../src/sim/ai-economy';
import { DEFAULT_PARAMS, paramsOf } from '../src/sim/ai-params';
import { applyCommand, askChance, askOk, canDeclareWar, challengeStars, createGame, dayDef, dayId, daySeed, enemiesOf, goalProgress, recruitCost, startChallenge, summitWish, TECHS, tick } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Partien des Tages', () => {
  const scn = buildScenario(rd('modern'), rd('modern-extras')), out: string[] = [], naive = process.env.NAIVE === '1';
  for (let i = 0, n = 0; n < Number(process.env.DAYS ?? 24); i++) {
    const id = dayId(new Date(2026, 11, 25 + i)), d = dayDef(id);
    if (process.env.GOAL && d.day !== process.env.GOAL) continue;
    n++;
    const s = createGame(scn, daySeed(id), { mode: 'modern' }); startChallenge(s, id);
    const p = s.player, k = s.countries[p]; let wars = 0;
    while (!s.result && s.day < d.years * 365 + 20) {
      tick(s);
      if (!k.alive) break;
      if (!k.research) for (const x of TECHS) if (applyCommand(s, p, { t: 'research', id: x.id })) break;
      if (s.dilemma) applyCommand(s, p, { t: 'dilemma', opt: 0 });
      if (s.chance?.id === 'invite') applyCommand(s, p, { t: 'chance', opt: 0 });
      if (d.day === 'summits' && !naive) for (const x of s.countries) if (s.summit || applyCommand(s, p, { t: 'summit', act: 'invite', target: x.id })) break;
      while (s.summit && applyCommand(s, p, { t: 'summit', act: 'say', id: summitWish(s) }));
      if (s.summit) { const a = (['peace', 'ally', 'fund'] as const).filter((x) => askOk(s, x)).sort((x, y) => askChance(s, y) - askChance(s, x))[0]; applyCommand(s, p, a ? { t: 'summit', act: 'ask', id: a } : { t: 'summit', act: 'leave' }); }
      const st = s.stats[p], foes = enemiesOf(s, p), fight = d.day === 'land' || d.day === 'battles';
      if (d.day === 'tech' && !naive && (k.resBudget ?? 0) < 3) for (const level of [3, 2, 1]) if (applyCommand(s, p, { t: 'resBudget', level })) break;
      if (!fight && !naive) spend(s, p, foes.length > 0, paramsOf(s, p) ?? DEFAULT_PARAMS);
      if (s.day % 10) continue;
      while (st.upkeep < (fight || foes.length ? 1.1 : 0.4) * st.income && k.treasury > 1.2 * recruitCost(s, p) && applyCommand(s, p, { t: 'recruit' }));
      if (fight && !foes.length && s.day > 20) {
        const x = st.neighbors.filter((c) => s.countries[c].alive && canDeclareWar(s, p, c) && st.armyStrength > (naive ? 0.8 : 1.4) * s.stats[c].armyStrength).sort((a, b) => s.stats[a].armyStrength - s.stats[b].armyStrength)[0];
        if (x !== undefined && applyCommand(s, p, { t: 'declareWar', target: x })) wars++;
      }
      if (s.day % 60 === 0) for (const e of foes) if (!fight || foes.length > 1) applyCommand(s, p, { t: 'offerPeace', target: e } as never);
      const ids = s.armies.filter((a) => a.owner === p && !a.auto).map((a) => a.id);
      if (foes.length && ids.length) applyCommand(s, p, { t: 'auto', ids, on: true });
    }
    out.push(`${id} ${d.day.padEnd(8)}${d.twist.padEnd(6)}${d.tag} ${s.result?.won ? 'ja  ' : 'nein'} ${(s.day / 365).toFixed(1)}J ${challengeStars(s)}* ${goalProgress(s)?.value}/${goalProgress(s)?.target} Kriege ${wars}`);
  }
  fs.writeFileSync(`daily${process.env.GOAL ?? ''}${naive ? '-naiv' : ''}.txt`, out.sort((a, b) => a.slice(15).localeCompare(b.slice(15))).join('\n') + '\n');
}, 1e6);
