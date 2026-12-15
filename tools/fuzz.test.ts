// Zufallsbefehle (nicht Teil der normalen Tests): npx vitest run --mode balance tools/fuzz.test.ts
// Ein Spieler drückt drei Jahre lang wild Knöpfe; nichts darf werfen, nichts darf kaputtgehen.
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, saveGame, tick, PROJECTS, type Command } from '../src/sim';

it('Zufallsbefehle', () => {
  const scn = buildScenario(JSON.parse(fs.readFileSync('public/data/modern.json', 'utf8')));
  const out: string[] = [];
  for (const [seed, tag] of [[21, 'DEU'], [22, 'BRA'], [23, 'LUX'], [24, 'IND']] as const) {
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
        const cmds: Command[] = [
          { t: 'declareWar', target }, { t: 'offerPeace', target, terms: (['status', 'vassal', 'gold'] as const)[rnd(3)] },
          { t: 'acceptPeace', target }, { t: 'rejectPeace', target }, { t: 'proposeAlliance', target }, { t: 'breakAlliance', target },
          { t: 'improveRelations', target }, { t: 'independence' }, { t: 'guarantee', target }, { t: 'revokeGuarantee', target },
          { t: 'recruit', mercs: rnd(2) === 0 }, { t: 'invest' }, { t: 'rally' }, { t: 'build', project: PROJECTS[rnd(PROJECTS.length)] },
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
  fs.writeFileSync('fuzz-report.txt', out.slice(0, 80).join('\n') + '\n');
}, 1_200_000);
