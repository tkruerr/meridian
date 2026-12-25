// Messung: npx vitest run --mode balance tools/tradewar.test.ts → tradewar.txt. Wie lange dauert ein Handelskrieg, was kostet und bringt er?
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, leakYields, squeezeBlock, squeezeDays, tick, type SqueezeAim } from '../src/sim';

it('Handelskrieg', () => {
  const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8')), sc = buildScenario(rd('modern'), rd('modern-extras')), out: string[] = [];
  for (const [a, b, aim] of ([['DEU', 'POL', 'repar'], ['DEU', 'FR1', 'repar'], ['DEU', 'RUS', 'allies'], ['US1', 'CH1', 'disarm'], ['TUR', 'GRC', 'disarm'], ['BRA', 'ARG', 'allies'], ['PRT', 'ESP', 'repar']] as [string, string, SqueezeAim][]).filter((x) => !process.env.PAIR || process.env.PAIR.split(',').includes(x[0] + x[1]))) for (const seed of [1]) for (const smart of [true, false]) {
    const s = createGame(sc, seed), id = (t: string) => s.countries.findIndex((c) => c.tag === t), p = (s.player = id(a)), f = id(b);
    if (f < 0 || p < 0) { out.push(`${a} ${b} fehlt`); continue; }
    for (let d = 0; d < 60; d++) tick(s);
    const est = squeezeDays(s, f, aim), k = s.countries[p], log: string[] = [], inc0 = s.stats[p].income, foe0 = s.stats[f].income;
    k.treasury = Math.max(k.treasury, inc0 * 60);
    if (!applyCommand(s, p, { t: 'squeeze', target: f, aim })) { out.push(`${a} gegen ${b} ${aim}: geht nicht (${squeezeBlock(s, f, aim)})`); continue; }
    const from = s.day;
    let end = '';
    while (!end && s.day - from < 600 && k.alive) {
      if (smart && s.day % 30 === 0) applyCommand(s, p, { t: 'squeezeAct', act: 'join' });
      const q = s.squeeze;
      if (q?.ask) applyCommand(s, p, { t: 'squeezeAnswer', id: q.ask.kind === 'hit' ? (smart ? 'aid' : 'bear') : smart ? (leakYields(s) ? 'warn' : 'buy') : 'let' });
      if (s.day - from === 60) log.push(`Einkommen ${Math.round((100 * s.stats[p].income) / inc0)} % zu ${Math.round((100 * s.stats[f].income) / foe0)} %`);
      tick(s);
      for (const e of s.events) { if (e.type === 'squeeze') { log.push(`${s.day - from}:${e.how}${e.by !== undefined ? '/' + s.countries[e.by].tag : ''}`); if (['won', 'fail', 'off'].includes(e.how)) end = e.how; } if (e.type === 'war' && (e.a === p || e.b === p)) log.push(`${s.day - from}:Krieg mit ${s.countries[e.a === p ? e.b : e.a].tag}`); }
    }
    out.push(`${a} gegen ${b} ${aim} ${seed} ${smart ? 'klug' : 'passiv'}: geschätzt ${est}, ${end} nach ${s.day - from} | ${log.join(' ')}`);
  }
  fs.writeFileSync(`tradewar${process.env.OUT ?? ''}.txt`, out.join('\n') + '\n');
}, 600000);
