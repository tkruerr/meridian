// Was passiert mit einem Spieler, der einen Nachbarn besiegt? Minister an, Armeen selbstständig, Krieg an Tag 200 gegen den schwächsten Nachbarn.
// TAGS=… SEED=… YEARS=5 OUT=… npx vitest run --mode balance tools/winner.test.ts; Ausgabe play-winner-OUT.txt
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, AREAS, createGame, enemiesOf, tick } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(rd('modern'), rd('modern-extras'));
it('Sieger', () => {
  const out: string[] = [], years = Number(process.env.YEARS ?? 5);
  for (const tag of (process.env.TAGS ?? 'KOR,VNM,IND,ESP,ETH,POL,MEX,TUR').split(',')) {
    const s = createGame(scn, Number(process.env.SEED ?? 5)), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), log: string[] = [], size: string[] = [], name = (c: number) => s.countries[c].tag;
    if (process.env.MIN !== '0') for (const area of AREAS) applyCommand(s, p, { t: 'deputy', area, on: true });
    let foe = -1;
    for (let d = 1; d <= years * 365 && s.countries[p].alive; d++) {
      tick(s);
      const war = enemiesOf(s, p);
      if (war.length) applyCommand(s, p, { t: 'auto', ids: s.armies.filter((a) => a.owner === p && !a.auto).map((a) => a.id), on: true });
      if (foe < 0 && d >= 200 && !war.length) for (const c of s.stats[p].neighbors.filter((n) => s.countries[n]?.alive).sort((a, b) => s.stats[a].armyStrength - s.stats[b].armyStrength)) if (applyCommand(s, p, { t: 'declareWar', target: c })) { foe = c; break; }
      for (const e of s.events) {
        if (e.type === 'war' && (e.a === p || e.b === p)) log.push(`T${d} ${name(e.a)}→${name(e.b)}`);
        if (e.type === 'peace' && (e.a === p || e.b === p)) log.push(`T${d} Friede ${name(e.a === p ? e.b : e.a)} F${s.stats[p].cells}`);
        if (e.type === 'peaceOffer' && e.to === p) applyCommand(s, p, { t: 'acceptPeace', target: e.from });
      }
      if (d % 182 === 0) size.push(`${s.stats[p].cells}/${Math.round(s.stats[p].armyStrength / 1000)}k/B${Math.round(s.countries[p].threat)}`);
    }
    out.push(`${tag} ${s.countries[p].alive ? '' : 'TOT '}${size.join(' ')}\n   ${log.join(', ')}`);
    fs.writeFileSync(`play-winner-${process.env.OUT ?? 'a'}.txt`, out.join('\n'));
  }
}, 3e6);
