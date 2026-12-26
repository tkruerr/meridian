// Was passiert im ersten halben Jahr? Jede Frage und jede eigene Meldung mit Tag. Aufruf: TAGS=DEU,POL DAYS=200 MINISTER=0
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { asks } from '../src/sim/pace';
import { applyCommand, createGame, tick, type DeputyArea } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Anfang', () => {
  const scn = buildScenario(rd('modern'), rd('modern-extras')), out: string[] = [];
  for (const tag of (process.env.TAGS ?? 'DEU,POL,CHL,ETH').split(',')) for (const seed of [3, 8]) {
    const s = createGame(scn, seed), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), line: string[] = [];
    if (process.env.MINISTER) for (const area of ['eco', 'home', 'army', 'abroad', 'science'] as DeputyArea[]) applyCommand(s, p, { t: 'deputy', area, on: true });
    for (let d = 0; d < Number(process.env.DAYS ?? 200); d++) {
      tick(s);
      for (const e of s.events) if (asks(e, p, s)) line.push(`${s.day} ${e.type}${'id' in e ? ':' + String(e.id) : 'kind' in e ? ':' + String(e.kind) : ''}`);
      if (s.dilemma) applyCommand(s, p, { t: 'dilemma', opt: 1 });
      while (s.speech) applyCommand(s, p, { t: 'speech', act: 'skip' });
      if (s.chance) applyCommand(s, p, { t: 'chance', opt: -1 });
      if (s.factions?.demand && !s.factions.demand.yes) applyCommand(s, p, { t: 'demand', yes: false });
    }
    out.push(`${tag} ${seed}: ${line.join(', ')}`);
  }
  fs.writeFileSync('play-first.txt', out.join('\n') + '\n');
}, 3_600_000);
