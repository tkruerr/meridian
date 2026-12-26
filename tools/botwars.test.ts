// Was bringen Kriege den Bots? Dauer, Gewinn und Leerlauf aller Kriege zwischen Bots.
// Aufruf: SEED=3 YEARS=10 SKILL=1 npx vitest run --mode balance tools/botwars.test.ts; Ausgabe: play-botwars-<seed>.txt
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { createGame, tick } from '../src/sim';

const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Botkriege', () => {
  const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), Number(process.env.SEED ?? 3));
  s.settings.aiSkill = Number(process.env.SKILL ?? 1) as 0 | 1 | 2;
  s.player = -1;
  type W = { a: number; b: number; day: number; ca: number; cb: number; sa: number; sb: number; main: boolean; top: number; note: string };
  const open = new Map<string, W>(), rows: string[] = [], atWarDays = new Map<number, number>(), years = Number(process.env.YEARS ?? 10);
  let share = 0, idle = 0, done = 0, lost = 0, won = 0, days = 0;
  const end = (w: W, why: string) => {
    const da = s.stats[w.a].cells - w.ca, db = s.stats[w.b].cells - w.cb, len = s.day - w.day, small = Math.max(3, 0.03 * w.cb);
    if (w.main) { done++; days += len; }
    const vassal = s.countries[w.b].overlord === w.a;
    const r = vassal || w.note.includes('zahlt') || !s.countries[w.b].alive || (da > small && db < 0) ? 'gewonnen' : da < -Math.max(3, 0.03 * w.ca) || !s.countries[w.a].alive ? 'verloren' : 'leer';
    if (w.main) { if (r === 'gewonnen') won++; else if (r === 'verloren') lost++; else idle++; }
    rows.push(`${w.day} ${s.countries[w.a].tag}>${s.countries[w.b].tag} ${len}T ${why} ${r} ${w.ca}${da < 0 ? '' : '+'}${da} ${w.cb}${db < 0 ? '' : '+'}${db} ${w.main ? 'selbst' : 'Hilfe'} höchstens ${w.top}${vassal ? ' Vasall' : ''}${w.note} Heer ${w.sa.toFixed(0)}:${w.sb.toFixed(0)}`);
  };
  while (s.day < 365 * years) {
    tick(s);
    const now = new Set(s.wars.map((w) => `${w.a}-${w.b}`));
    for (const w of s.wars) { const k = `${w.a}-${w.b}`; if (!open.has(k)) open.set(k, { a: w.a, b: w.b, day: s.day, ca: s.stats[w.a].cells, cb: s.stats[w.b].cells, sa: s.stats[w.a].armyStrength, sb: s.stats[w.b].armyStrength, main: w.help === undefined, top: 0, note: '' }); }
    for (const w of s.wars) { const o = open.get(`${w.a}-${w.b}`)!; o.top = Math.max(o.top, w.takenA); }
    for (const e of s.events) if (e.type === 'reparations') for (const w of open.values()) { if (w.a === e.to && w.b === e.from) w.note += ' zahlt'; else if (w.a === e.from && w.b === e.to) w.note += ' muss zahlen'; }
    for (const [k, w] of open) if (!now.has(k)) { end(w, 'Ende'); open.delete(k); }
    share += new Set(s.wars.flatMap((w) => [w.a, w.b])).size / s.countries.filter((c) => c.alive).length;
    for (const c of new Set(s.wars.flatMap((w) => [w.a, w.b]))) atWarDays.set(c, (atWarDays.get(c) ?? 0) + 1);
  }
  const most = [...atWarDays].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([c, d]) => `${s.countries[c].tag} ${Math.round((100 * d) / s.day)}%`);
  fs.writeFileSync(`play-botwars-${process.env.SEED ?? 3}.txt`, [...rows, `Kriege ${done} gewonnen ${won} verloren ${lost} leer ${idle} Dauer ${Math.round(days / Math.max(1, done))} noch offen ${open.size} Länder im Krieg ${(100 * share / s.day).toFixed(1)}% leben ${s.countries.filter((c) => c.alive).length} größtes ${Math.max(...s.stats.map((x) => x.cells))}`, `Meist im Krieg: ${most.join(', ')}`].join('\n') + '\n');
}, 3_600_000);
