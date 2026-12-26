// Wie oft planen Bots einen Angriff auf den Spieler, und was wird daraus? Der Spieler selbst greift nie an.
// Aufruf: TAGS=POL,VNM SEED=8 YEARS=8 MINISTER=0 npx vitest run --mode balance tools/threat.test.ts; Ausgabe: play-threat-*.txt
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, tick, type DeputyArea } from '../src/sim';
import { defensePower, power } from '../src/sim/ai-diplomacy';
import { defendersOf } from '../src/sim/diplomacy';

const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Bedrohung', () => {
  const scn = buildScenario(rd('modern'), rd('modern-extras')), seed = Number(process.env.SEED ?? 8), skill = Number(process.env.SKILL ?? 1);
  for (const tag of (process.env.TAGS ?? 'POL').split(',')) {
    const s = createGame(scn, seed, { aiSkill: skill as 0 }), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), out: string[] = [], n = s.countries.length;
    if (process.env.MINISTER !== '0') for (const area of ['eco', 'home', 'army', 'abroad', 'science'] as DeputyArea[]) applyCommand(s, p, { t: 'deputy', area, on: true });
    const plans = new Array<number>(n).fill(0), wars = new Array<number>(n).fill(0), had = new Array<number>(n).fill(-1), seen = new Set<string>();
    let years = 0;
    for (let d = 0; d <= 365 * Number(process.env.YEARS ?? 8) && s.countries[p].alive; d++) {
      if (s.feud && !s.feud.act && process.env.FEUD) applyCommand(s, p, { t: 'feud', act: process.env.FEUD as 'arm' }) || applyCommand(s, p, { t: 'feud', act: 'none' });
      tick(s);
      if (d % 365 === 364) out.push(`  Jahr ${(d + 1) / 365}: F${s.stats[p].cells} Gold ${Math.round(s.countries[p].treasury)}`);
      years += s.countries.filter((c) => c.alive).length / 365;
      for (const c of s.countries) {
        const t = c.alive && c.plan ? c.plan.target : -1;
        if (t !== had[c.id]) {
          if (t >= 0) plans[t]++;
          const foe = `${c.tag} Macht ${(power(s, c.id) / Math.max(1, power(s, p))).toFixed(1)}, samt Helfern ${(power(s, c.id) / Math.max(1, defensePower(s, p))).toFixed(1)}, Bez ${Math.round(s.relations[c.id * n + p])}`;
          if (t === p) out.push(`T${d} Plan ${foe}`);
          if (had[c.id] === p) out.push(`T${d} Ende ${foe}${s.wars.some((w) => w.a === c.id && w.b === p) ? ' KRIEG' : ''} Helfer ${defendersOf(s, p).map((x) => s.countries[x].tag)}`);
          had[c.id] = t;
        }
      }
      for (const w of s.wars) { const k = `${w.a}-${w.b}-${w.start}`; if (!seen.has(k)) { seen.add(k); if (w.help === undefined) wars[w.b]++; } }
      for (const e of s.events) if ((e.type === 'massing' && e.to === p) || (e.type === 'feud') || (e.type === 'peace' && (e.a === p || e.b === p)) || (e.type === 'plot')) out.push(`T${d} ${JSON.stringify(e)}`);
    }
    const sum = (l: number[]) => l.reduce((a, b) => a + b, 0) - l[p], y = Number(process.env.YEARS ?? 8);
    out.push(`${tag} Stufe ${skill}: Pläne gegen uns ${(plans[p] / y).toFixed(2)} im Jahr, Angriffe ${(wars[p] / y).toFixed(2)}. Schnitt der anderen: ${(sum(plans) / years).toFixed(2)} und ${(sum(wars) / years).toFixed(2)}. Rang ${s.stats.filter((x) => x.income > s.stats[p].income).length + 1}, Helfer ${defendersOf(s, p).length}`);
    fs.writeFileSync(`play-threat-${tag}${seed}S${skill}${process.env.MINISTER === '0' ? 'solo' : ''}${process.env.FEUD ?? ''}.txt`, out.join('\n') + '\n');
  }
}, 3_600_000);
