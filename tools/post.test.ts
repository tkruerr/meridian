// Post der Mächte über Jahre: npx vitest run --mode balance tools/post.test.ts → play-post.txt (TAGS, SEED, YEARS)
import { it } from 'vitest';
import fs from 'node:fs';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick } from '../src/sim';
import { declareWar } from '../src/sim/actions';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const sc = buildScenario(rd('modern'), rd('modern-extras'));
it('post', () => {
  const out: string[] = [];
  for (const tag of (process.env.TAGS ?? 'DEU ESP').split(' ')) {
    const s = createGame(sc, Number(process.env.SEED ?? 3));
    s.player = s.countries.findIndex((c) => c.tag === tag);
    out.push(`## ${tag}`);
    for (let d = 0; d < 365 * Number(process.env.YEARS ?? 4) && s.countries[s.player].alive; d++) {
      if (d % 500 === 250) { const n = s.stats[s.player].neighbors.find((c) => s.countries[c].alive); if (n !== undefined) declareWar(s, s.player, n); }
      tick(s);
      for (const e of s.events) if (e.type === 'mail') { const l = s.mail!.list[0]; out.push(`${s.day} ${s.countries[l.c].tag} ${l.why} ${l.tone}${l.about === undefined ? '' : ' ' + s.countries[l.about].tag}`); }
    }
  }
  fs.writeFileSync('play-post.txt', out.join('\n') + '\n');
}, 3_600_000);
