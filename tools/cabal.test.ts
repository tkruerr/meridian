// Wie oft wird der Spieler in Verschwörungen eingeweiht, und was wird daraus? TAGS=ITA,TUR SEED=4 YEARS=12 OUT=x; Ausgabe play-cabal-OUT.txt
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, cabalRatio, createGame, meetCabal, tick, type CabalAct } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Verschwörungen', () => {
  const out: string[] = [], scn = buildScenario(rd('modern'), rd('modern-extras'));
  for (const tag of (process.env.TAGS ?? 'ITA,TUR').split(',')) {
    const s = createGame(scn, Number(process.env.SEED ?? 4)), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), n = (c: number) => s.countries[c]?.tag ?? '-';
    for (const area of ['eco', 'science', 'home', 'army', 'abroad'] as const) applyCommand(s, p, { t: 'deputy', area, on: true });
    let k = 0;
    const row: string[] = [];
    while (s.day < 365 * Number(process.env.YEARS ?? 12) && s.countries[p].alive) {
      tick(s);
      if (s.cabal && s.events.some((e) => e.type === 'deputy' && e.topic === 'cabal')) { s.cabal.ask = true; // der Minister war schneller
        const act = (process.env.ACT ?? ['join', 'warn', 'gold', 'pass'][k++ % 4]) as CabalAct, v = cabalRatio(s, false), w = cabalRatio(s, true), foe = s.cabal.foe, ids = s.cabal.ids, ok = meetCabal(s, act) || meetCabal(s, 'pass'); row.push(`T${s.day} ${n(foe)} von ${ids.map(n).join('+')} ${v.toFixed(2)}/${w.toFixed(2)} ${act} ${ok}`); }
      for (const e of s.events) if (e.type === 'cabal' && e.how !== 'start') row.push(`T${s.day} ${e.how} ${n(e.foe)} ${e.n ?? ''}`); else if (e.type === 'peace' && (e.a === p || e.b === p)) row.push(`T${s.day} Friede mit ${n(e.a === p ? e.b : e.a)} F${s.stats[p].cells}`);
    }
    out.push(`${tag} F${s.stats[p].cells}: ${row.join(', ')}`);
  }
  fs.writeFileSync(`play-cabal-${process.env.OUT ?? 'x'}.txt`, out.join('\n') + '\n');
}, 3_600_000);
