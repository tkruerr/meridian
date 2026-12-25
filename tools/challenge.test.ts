// Weist nach, dass jede Herausforderung mit zielstrebigem Spiel zu schaffen ist: npx vitest run --mode balance tools/challenge.test.ts (ONLY=danube, SEEDS=2)
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { spend } from '../src/sim/ai-economy';
import { DEFAULT_PARAMS, paramsOf } from '../src/sim/ai-params';
import { convoyOpen, convoyBlock, convoyFleets, convoyRisk, laneOdds, perilOpen, perilBlock, needOpen, citiesOf, squeezeBlock, squeezeDays, leakYields, crisisOpen, loomBlock, loomFoe, loomHolds, askChance, askOk, summitWish, applyCommand, canDeclareWar, challengeStars, CHALLENGES, createGame, enemiesOf, goalProgress, leagueOf, recruitCost, startChallenge, TECHS, tick, unionBlock, allianceAnswer, EXILE_RISE, occupier } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Herausforderungen', () => {
  const scn = buildScenario(rd('modern'), rd('modern-extras')), out: string[] = [];
  for (const d of CHALLENGES) for (let seed = 1; seed <= Number(process.env.SEEDS ?? 2); seed++) {
    if (process.env.ONLY && process.env.ONLY !== d.id) continue;
    const s = createGame(scn, seed, { mode: d.mode ?? 'modern' }); startChallenge(s, d.id);
    const p = s.player, k = s.countries[p], targets = (d.others ?? []).map((t) => s.countries.findIndex((c) => c.tag === t));
    const log: string[] = [];
    while (!s.result && s.day < d.years * 365 + 20) {
      tick(s);
      if (!k.alive && !s.exile) break;
      if (!k.research) for (const x of TECHS) if (applyCommand(s, p, { t: 'research', id: x.id })) break;
      if (s.dilemma) applyCommand(s, p, { t: 'dilemma', opt: 0 });
      if (s.exile) {
        const e = s.exile, foe = occupier(s, p).id;
        if (e.support >= 95 || (e.support >= EXILE_RISE && foe >= 0 && enemiesOf(s, foe).length)) applyCommand(s, p, { t: 'exile', act: 'rise' });
        else applyCommand(s, p, { t: 'exile', act: e.arms < 2 && e.support > 40 ? 'arms' : 'cells' }) || applyCommand(s, p, { t: 'exile', act: 'appeal' });
        continue;
      }
      if (perilOpen(s)) (['relief', 'watch', 'clear'] as const).find((a) => !perilBlock(s, a) && applyCommand(s, p, { t: 'peril', act: a }));
      if (d.id !== 'lifeline' && s.wedge && !s.wedge.act && process.env.NAIVE !== '1') (['buy', 'rumor', 'blow'] as const).find((a) => { const x = s.countries[s.wedge!.foe].tag; return applyCommand(s, p, { t: 'wedge', act: a }) && log.push(`${s.day}: ${a} ${x}`); });
      if (convoyOpen(s)) {
        const x = s.convoy!, naive = process.env.NAIVE === '1', best = x.side === 'foe' ? naive ? 'lane0' : (`lane${laneOdds(s).indexOf(Math.max(...laneOdds(s)))}` as const) : naive ? 'direct' : (['escort', 'detour'] as const).find((a) => !convoyBlock(s, a))!;
        log.push(`${s.day}: ${x.side} ${best} ${applyCommand(s, p, { t: 'convoy', act: best as 'home' })} Risiko ${convoyRisk(s).toFixed(2)} Flotten ${convoyFleets(s)} Stand ${s.counters?.convoys ?? 0}`);
      }
      if (needOpen(s)) applyCommand(s, p, { t: 'need', id: 'levy' });
      for (const e of s.events) if (e.type === 'war' && (e.a === p || e.b === p)) log.push(`${s.day}: Krieg mit ${s.countries[e.a === p ? e.b : e.a].tag}`);
      if (d.id === 'ring' && (s.day < 60 ? s.day % 5 === 0 : s.day % 60 === 0)) log.push(`T${s.day} ${s.stats[p].cells} F, Heer ${Math.round(s.stats[p].armyStrength / 1000)}k gegen ${targets.map((x) => Math.round(s.stats[x].armyStrength / 1000)).join('+')}`);
      if (d.mode === 'cold' && s.day % 180 === 0) log.push(`T${s.day} ${s.stats[p].cells} Felder ${s.stats[p].armies} Armeen Hitze ${Math.round(s.cold?.heat ?? 0)}`);
      if (d.mode === 'cold') {
        for (const e of enemiesOf(s, p)) if (s.day % 30 === 0) applyCommand(s, p, { t: 'offerPeace', target: e } as never);
        if (process.env.NAIVE !== '1') applyCommand(s, p, { t: 'cold', act: 'talk' });
        if (crisisOpen(s) && process.env.NAIVE !== '1') applyCommand(s, p, { t: 'brink', act: 'mediate' }) || applyCommand(s, p, { t: 'brink', act: 'out' });
        if (loomFoe(s) >= 0) (['call', 'show', 'buy', 'none'] as const).find((a) => !loomBlock(s, a) && (a === 'none' || loomHolds(s, a)) && applyCommand(s, p, { t: 'loom', act: a }));
        spend(s, p, enemiesOf(s, p).length > 0, paramsOf(s, p) ?? DEFAULT_PARAMS);
        for (const a of s.armies) if (a.owner === p && !a.auto) a.auto = true;
        continue;
      }
      if (d.id === 'scholars' && process.env.NAIVE !== '1') { // Forschungsbudget, Universitäten, Schutz bei drohendem Angriff
        if ((k.resBudget ?? 0) < 3) for (const level of [3, 2, 1]) if (applyCommand(s, p, { t: 'resBudget', level })) break;
        for (const c of citiesOf(s, p)) applyCommand(s, p, { t: 'city', city: c, b: 'university' });
        if (loomFoe(s) >= 0) (['call', 'show', 'buy', 'none'] as const).find((a) => !loomBlock(s, a) && applyCommand(s, p, { t: 'loom', act: a }));
        spend(s, p, enemiesOf(s, p).length > 0, paramsOf(s, p) ?? DEFAULT_PARAMS);
      }
      if (d.id === 'merchant') {
        const smart = process.env.NAIVE !== '1', q = s.squeeze?.ask;
        if (q) applyCommand(s, p, { t: 'squeezeAnswer', id: q.kind === 'hit' ? (smart ? 'aid' : 'bear') : smart ? (leakYields(s) ? 'warn' : 'buy') : 'let' }) || applyCommand(s, p, { t: 'squeezeAnswer', id: q.kind === 'hit' ? 'bear' : 'let' });
        if (s.pinch?.ask) applyCommand(s, p, { t: 'pinch', act: 'back' });
        if (smart && s.squeeze) applyCommand(s, p, { t: 'squeezeAct', act: 'join' });
        if (!s.squeeze) { const x = targets.filter((c) => !s.squeezed?.includes(c) && squeezeBlock(s, c, 'repar') === '').sort((a, b) => squeezeDays(s, a, 'repar') - squeezeDays(s, b, 'repar'))[0]; if (x !== undefined && applyCommand(s, p, { t: 'squeeze', target: x, aim: 'repar' })) log.push(`${s.day}: gegen ${s.countries[x].tag}`); }
      }
      if (d.id === 'broker') {
        for (const x of s.stats[p].neighbors.concat(s.countries.map((c) => c.id))) if (s.summit || applyCommand(s, p, { t: 'summit', act: 'invite', target: x })) break;
        if (s.chance?.id === 'invite') applyCommand(s, p, { t: 'chance', opt: 0 });
        while (s.summit && applyCommand(s, p, { t: 'summit', act: 'say', id: summitWish(s) }));
        if (s.summit) { const a = (['peace', 'ally', 'fund'] as const).filter((x) => askOk(s, x)).sort((x, y) => askChance(s, y) - askChance(s, x))[0]; applyCommand(s, p, a ? { t: 'summit', act: 'ask', id: a } : { t: 'summit', act: 'leave' }); }
      }
      if (d.id === 'empire' && !process.env.NAIVE) for (const v of targets) { applyCommand(s, p, { t: 'rule', target: v, id: 'free' }); applyCommand(s, p, { t: 'improveRelations', target: v }); }
      if (d.id === 'broke') { if (s.day === 1) for (const a of s.armies.filter((a) => a.owner === p).slice(1)) applyCommand(s, p, { t: 'disband', ids: [a.id] } as never); spend(s, p, false, paramsOf(s, p) ?? DEFAULT_PARAMS); }
      if (s.day % 10 || d.id === 'broke') continue;
      const foes = enemiesOf(s, p), save = d.id === 'union' && !foes.length;
      const st = s.stats[p], want = foes.length || d.id === 'danube' ? 1.2 : 0.6;
      if (!save || st.upkeep < 0.4 * st.income) while (st.upkeep < want * st.income && k.treasury > 1.2 * recruitCost(s, p) && applyCommand(s, p, { t: 'recruit' }));
      if (d.id === 'danube' && !foes.length) for (const x of targets) if (s.countries[x].alive && canDeclareWar(s, p, x) && st.armyStrength > 1.5 * s.stats[x].armyStrength) { applyCommand(s, p, { t: 'declareWar', target: x }); break; }
      if (d.id === 'union') {
        const l = leagueOf(s, p), nb = s.stats[p].neighbors;
        if (!l) { for (const x of nb) if (allianceAnswer(s, x, p).ok) applyCommand(s, p, { t: 'proposeAlliance', target: x }); applyCommand(s, p, { t: 'league', focus: 'trade' }); }
        else { if (l.coh < 75) applyCommand(s, p, { t: 'leagueFund' }); for (const x of l.members) if (x !== p) applyCommand(s, p, { t: 'unite', target: x }); for (const x of nb) applyCommand(s, p, { t: 'leagueInvite', target: x }); }
      }
      for (const e of foes) if (s.day % 60 === 0 && d.id !== 'danube' && d.id !== 'lifeline') applyCommand(s, p, { t: 'offerPeace', target: e } as never);
      const ids = s.armies.filter((a) => a.owner === p && !a.auto).map((a) => a.id);
      if (foes.length && ids.length) applyCommand(s, p, { t: 'auto', ids, on: true });
      if (s.day % 730 === 0) { const l = leagueOf(s, p); log.push(`J${s.day / 365} ${goalProgress(s)?.value}/${goalProgress(s)?.target} Gold ${Math.round(k.treasury)} Eink ${st.income.toFixed(2)}${l ? ' Bund ' + l.members.map((m) => s.countries[m].tag + ':' + (m === p ? '' : unionBlock(s, p, m))).join('+') : ''}`); }
    }
    out.push(`${d.id} ${seed}: ${s.result ? (s.result.won ? 'geschafft' : 'verloren') : 'offen'} Tag ${s.day}, Sterne ${challengeStars(s)}, zuletzt ${goalProgress(s)?.value}/${goalProgress(s)?.target} | ${log.join(' | ')}`);
    fs.writeFileSync(`challenge-${process.env.ONLY ?? 'alle'}.txt`, out.join('\n') + '\n');
  }
}, 1e6);
