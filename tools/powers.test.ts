// Was tun die Großmächte? Je Jahr: Kriege der zehn stärksten Länder, gegen wen, mit welchem Ergebnis. Aufruf: SEED=7 YEARS=12 SKILL=1; Ausgabe play-powers-*.txt
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, defensePower, power, tick } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Großmächte', () => {
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), Number(process.env.SEED ?? 7)), out: string[] = [];
  s.settings.aiSkill = Number(process.env.SKILL ?? 1) as 0;
  const tag = (c: number) => s.countries[c].tag, open = new Map<string, { d: number; ca: number; cb: number }>();
  let top: number[] = [];
  const rank = () => { top = s.countries.filter((c) => c.alive).sort((a, b) => s.stats[b.id].income - s.stats[a.id].income).slice(0, 10).map((c) => c.id); };
  rank();
  for (let d = 0; d <= 365 * Number(process.env.YEARS ?? 12); d++) {
    if (d % 365 === 0) { rank(); out.push(`== Jahr ${d / 365}: ` + top.map((c) => `${tag(c)} E${s.stats[c].income.toFixed(1)} F${s.stats[c].cells} S${power(s, c).toFixed(0)} G${s.countries[c].treasury.toFixed(0)} W${(s.countries[c].weary ?? 0).toFixed(1)} B${s.countries[c].threat.toFixed(0)}${s.countries[c].plan ? ' Plan ' + tag(s.countries[c].plan!.target) : ''}`).join(' | ')); }
    tick(s);
    const now = new Set<string>();
    for (const w of s.wars) {
      const k = `${w.a}-${w.b}`; now.add(k);
      if (!open.has(k) && (top.includes(w.a) || top.includes(w.b))) { open.set(k, { d, ca: s.stats[w.a].cells, cb: s.stats[w.b].cells }); out.push(`  T${d} ${tag(w.a)} -> ${tag(w.b)} Kraft ${power(s, w.a).toFixed(0)}:${defensePower(s, w.b, w.a).toFixed(0)}`); }
    }
    for (const [k, o] of open) if (!now.has(k)) { const [a, b] = k.split('-').map(Number); open.delete(k); out.push(`  T${d} Ende ${tag(a)}-${tag(b)} nach ${d - o.d}: ${tag(a)} ${o.ca}>${s.stats[a].cells} ${tag(b)} ${o.cb}>${s.stats[b].cells}`); }
  }
  fs.writeFileSync(`play-powers-${process.env.SEED ?? 7}.txt`, out.join('\n') + '\n');
}, 3_600_000);
