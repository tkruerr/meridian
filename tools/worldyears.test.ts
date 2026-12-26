// Zustand der KI-Welt Jahr für Jahr: Kriege, Größe, Kassen, Stabilität, Handel. Aufruf: SEED=7 YEARS=12 SKILL=1; Ausgabe play-world-*.txt
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, ranking, tick } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const q = (v: number[], p: number) => [...v].sort((a, b) => a - b)[Math.floor(p * (v.length - 1))] ?? 0;
it('Welt', () => {
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), Number(process.env.SEED ?? 7)), out: string[] = [];
  s.settings.aiSkill = Number(process.env.SKILL ?? 1) as 0;
  const falls: string[] = [];
  let ev: Record<string, number> = {}, warDays = 0;
  for (let d = 0; d <= 365 * Number(process.env.YEARS ?? 12); d++) {
    if (d % 365 === 0) {
      const live = s.countries.filter((c) => c.alive), st = live.map((c) => s.stats[c.id]), w = st.reduce((n, x) => n + x.income, 0), top = Object.entries(ev).sort((a, b) => b[1] - a[1]);
      const days = live.map((c) => c.treasury / Math.max(0.05, s.stats[c.id].income));
      out.push(`Jahr ${d / 365}: leben ${live.length} Kriege ${s.wars.length} (Ø ${(warDays / 365).toFixed(1)}) Welt ${w.toFixed(0)} Kasse/Tag ${[0.1, 0.5, 0.9].map((p) => q(days, p).toFixed(0))} Stab ${[0.1, 0.5, 0.9].map((p) => q(live.map((c) => c.stab ?? 60), p).toFixed(0))} Bed>50 ${live.filter((c) => c.threat > 50).length} Technik ${q(live.map((c) => c.techs?.length ?? 0), 0.5)} Unterhalt ${(100 * st.reduce((n, x) => n + x.upkeep, 0) / w).toFixed(0)}% Vasallen ${live.filter((c) => c.overlord >= 0).length}`);
      out.push('   ' + ranking(s).slice(0, 6).map((r) => `${s.countries[r.id].tag} F${s.stats[r.id].cells} E${s.stats[r.id].income.toFixed(1)}`).join(' | '));
      out.push('   ' + top.slice(0, 26).map(([k, v]) => `${k} ${v}`).join(', '));
      ev = {}; warDays = 0;
    }
    tick(s);
    warDays += s.wars.length;
    for (const e of s.events) if (e.type === 'fall' && e.how === 'start') falls.push(`T${s.day} ${s.countries[e.foe].tag} ${e.n}`);
    for (const e of s.events) ev[e.type] = (ev[e.type] ?? 0) + 1;
  }
  fs.writeFileSync(`play-world-${process.env.SEED ?? 7}.txt`, out.join('\n') + '\nZerfall: ' + falls.join(', ') + '\n');
}, 3_600_000);
