// Zufallsbefehle (nicht Teil der normalen Tests): npx vitest run --mode balance tools/fuzz.test.ts
// Ein Spieler drückt drei Jahre lang wild Knöpfe; nichts darf werfen, nichts darf kaputtgehen.
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { OCC_IDS, LEAGUE_FOCUS, OP_IDS, STANCE_IDS, applyCommand, citiesOf, clauseOptions, ultimatumOptions, createGame, loadGame, saveGame, tick, BUILDINGS, COURSE_IDS, MOTIONS, PROJECTS, SPY_OPS, TECHS, UNIT_KINDS, WONDERS, type Command, type StrikeKind } from '../src/sim';

it('Zufallsbefehle', () => {
  const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
  const scn = buildScenario(read('modern'), read('modern-extras'));
  const out: string[] = [];
  for (const [seed, tag] of [[21, 'DEU'], [22, 'BRA'], [23, 'LUX'], [24, 'IND']] as const) {
    if (process.env.TAG && process.env.TAG !== tag) continue; // einzeln, um mehrere Läufe zu verteilen
    let s = createGame(scn, seed, { aiAggression: 1.6 });
    const p = (s.player = s.countries.findIndex((c) => c.tag === tag));
    let r = seed * 7919;
    const rnd = (n: number) => { r = (r * 1103515245 + 12345) % 2147483648; return r % n; };
    let ok = 0;
    for (let d = 0; d < 365 * 3; d++) {
      for (let k = 0; k < 3; k++) {
        const nb = s.stats[p].neighbors;
        const target = nb.length && rnd(3) ? nb[rnd(nb.length)] : rnd(s.countries.length);
        const own = s.armies.filter((a) => a.owner === p);
        const army = own.length ? own[rnd(own.length)] : null;
        const res = rnd(4) as 0 | 1 | 2 | 3, kind = (['air', 'missile', 'nuke'] as StrikeKind[])[rnd(3)], mine = citiesOf(s, p);
        // Ab und zu Geld schenken, damit auch teure Befehle durchkommen
        if (d % 60 === 0 && k === 0) s.countries[p].treasury += s.stats[p].income * 100;
        const cmds: Command[] = [
          { t: 'research', id: TECHS[rnd(TECHS.length)].id }, { t: 'resBudget', level: rnd(4) }, { t: 'tax', v: rnd(4) - 1 }, { t: 'draft', v: rnd(4) - 1 }, { t: 'course', id: COURSE_IDS[rnd(COURSE_IDS.length)] },
          { t: 'city', city: mine.length && rnd(4) ? mine[rnd(mine.length)] : rnd(900), b: BUILDINGS[rnd(BUILDINGS.length)] }, { t: 'general', id: army?.id ?? -1 }, { t: 'pact', target }, { t: 'deal', target, r: res, sell: rnd(2) === 0 },
          { t: 'cancelTrade', target, r: rnd(5) - 1 }, { t: 'weapon', kind }, { t: 'strike', kind, cell: s.armies.length ? s.armies[rnd(s.armies.length)].cell : 0 }, { t: 'spy', target, op: SPY_OPS[rnd(SPY_OPS.length)] },
          { t: 'vote', yes: rnd(2) === 0 }, { t: 'lobby' }, { t: 'motion', kind: MOTIONS[rnd(MOTIONS.length)], target }, { t: 'wonder', id: WONDERS[rnd(WONDERS.length)].id }, { t: 'swapMission', i: rnd(4) }, { t: 'dilemma', opt: rnd(2) },
          { t: 'recruit', kind: UNIT_KINDS[rnd(UNIT_KINDS.length)] },
          { t: 'declareWar', target }, { t: 'offerPeace', target, terms: (['status', 'vassal', 'gold'] as const)[rnd(3)] },
          { t: 'acceptPeace', target }, { t: 'rejectPeace', target }, { t: 'proposeAlliance', target }, { t: 'breakAlliance', target },
          { t: 'improveRelations', target }, { t: 'independence' }, { t: 'guarantee', target }, { t: 'revokeGuarantee', target },
          { t: 'recruit', mercs: rnd(2) === 0 }, { t: 'invest' }, { t: 'rally' }, { t: 'build', project: PROJECTS[rnd(PROJECTS.length)] },
          { t: 'treaty', target, list: clauseOptions(s, p, target).filter(() => rnd(3) === 0) }, { t: 'ultimatum', target, what: ultimatumOptions(s, p, target)[0] ?? 'city:1' }, { t: 'answerUltimatum', target: s.ultimata?.find((u) => u.to === p)?.from ?? target, yes: rnd(2) === 0 },
          { t: 'ambition', id: s.ambitionOffer?.[rnd(3)] ?? '' }, { t: 'aid', level: rnd(4) }, { t: 'occ', id: OCC_IDS[rnd(4)] }, { t: 'neutral', on: rnd(2) === 0 }, { t: 'league', focus: LEAGUE_FOCUS[rnd(3)] }, { t: 'leagueFocus', focus: LEAGUE_FOCUS[rnd(3)] }, { t: 'leagueInvite', target }, { t: 'leagueJoin', target }, { t: 'leagueFund' }, { t: 'unite', target }, ...(rnd(40) ? [] : [{ t: 'leagueQuit' } as Command]), { t: 'protect', target }, { t: 'unprotect', target }, { t: 'op', op: OP_IDS[rnd(OP_IDS.length)], ids: own.map((a) => a.id), target }, { t: 'stance', ids: own.map((a) => a.id), stance: STANCE_IDS[rnd(STANCE_IDS.length)] },
          { t: 'demandTribute', target }, { t: 'incite', target }, { t: 'answerTribute', target, pay: rnd(2) === 0 }, { t: 'annex', target },
          ...(army ? [{ t: 'move', ids: [army.id], cell: s.landCells[rnd(s.landCells.length)] } as Command, { t: 'auto', ids: [army.id], on: true } as Command,
            { t: 'split', id: army.id } as Command, { t: 'merge', ids: own.slice(0, 2).map((a) => a.id) } as Command, { t: 'disband', id: army.id } as Command] : []),
        ];
        try { if (applyCommand(s, p, cmds[rnd(cmds.length)])) ok++; } catch (e) { out.push(`${tag} Tag ${s.day}: Befehl wirft ${(e as Error).message}`); }
      }
      try { tick(s); } catch (e) { out.push(`${tag} Tag ${s.day}: tick wirft ${(e as Error).message}`); break; }
      if (d % 30 === 0) {
        for (const c of s.countries) if (!Number.isFinite(c.treasury) || !Number.isFinite(c.manpower)) out.push(`${tag} Tag ${s.day}: ${c.tag} Zahl kaputt`);
        for (const a of s.armies) if (!(a.strength > 0) || !s.countries[a.owner].alive) out.push(`${tag} Tag ${s.day}: Armee ${a.id} kaputt`);
      }
      if (d % 365 === 364) s = loadGame(saveGame(s));
      if (!s.countries[p].alive) break;
    }
    out.push(`${tag}: Ende Tag ${s.day}, lebt ${s.countries[p].alive}, erfolgreiche Befehle ${ok}`);
  }
  fs.writeFileSync(`fuzz-report${process.env.TAG ?? ''}.txt`, out.slice(0, 80).join('\n') + '\n');
}, 1_200_000);
