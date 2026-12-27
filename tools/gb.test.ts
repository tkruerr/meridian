// Inselkrieg (nicht Teil der normalen Tests): Großbritannien gegen Irland bzw. Frankreich.
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, tick } from '../src/sim';

it('GB gegen Irland', () => {
  const scn = buildScenario(JSON.parse(fs.readFileSync('public/data/modern.json', 'utf8')), JSON.parse(fs.readFileSync('public/data/modern-extras.json', 'utf8')));
  const s = createGame(scn, 4, { aiAggression: 0 });
  const gb = s.countries.findIndex((c) => c.tag === 'GB1'), ie = s.countries.findIndex((c) => c.tag === 'FR1');
  s.player = gb;
  const out: string[] = [`Ziel ${s.countries[ie]?.tag} Nachbarn GB ${[...s.stats[gb].neighbors].map((n) => s.countries[n].tag).join(',')}`];
  for (let i = 0; i < 6; i++) applyCommand(s, gb, { t: 'recruit' } as never);
  applyCommand(s, gb, { t: 'declareWar', target: ie } as never);
  const ids = s.armies.filter((a) => a.owner === gb).map((a) => a.id);
  applyCommand(s, gb, { t: 'auto', ids, on: true } as never);
  out.push(`Armeen ${ids.length}, Kriege ${s.wars.map((w) => s.countries[w.a].tag + '-' + s.countries[w.b].tag).join(' ')}`);
  for (let d = 1; d <= 400; d++) {
    tick(s);
    for (const e of s.events) if (/peace|war|annex|vassal|captur|eliminat/i.test(e.type)) out.push(`d${d} ${JSON.stringify(e)}`);
    if (d % 30 === 0) out.push(`T${d}: Ziel Zellen ${s.stats[ie].cells}, GB besetzt ${s.stats[gb].occupied}, Armeen GB ${s.stats[gb].armies} Ziel ${s.stats[ie].armies}, Kriege ${s.wars.length}, GB-Armeen mit Pfad ${s.armies.filter((a) => a.owner === gb && a.path.length).length}, an Land Ziel ${s.armies.filter((a) => a.owner === gb && s.owner[a.cell] === ie).length}`);
  }
  fs.writeFileSync('gb-report.txt', out.join('\n') + '\n');
});
