// Balance-Bericht (nicht Teil der normalen Tests): npm run balance
// Misst, wie schnell Kriege laufen und wie viele Länder nach 20 Jahren noch leben.
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, tick } from '../src/sim';

const log = (m: string) => console.log(m);
const scn = buildScenario(JSON.parse(fs.readFileSync('public/data/modern.json', 'utf8')), JSON.parse(fs.readFileSync('public/data/modern-extras.json', 'utf8')));
const tagId = (s: any, t: string) => {
  const i = s.countries.findIndex((c: any) => c.tag === t);
  if (i < 0) throw new Error(`Unbekanntes Länderkürzel ${t}`); // Natural-Earth-Kürzel, z. B. US1, CH1, FR1
  return i;
};

it('Duelle: Angreifer mit 4 Armeen marschiert auf die Hauptstadt', () => {
  for (const [att, def] of [['DEU', 'FR1'], ['RUS', 'UKR'], ['US1', 'MEX'], ['CH1', 'VNM']]) {
    const s = createGame(scn, 7, { aiAggression: 0 });
    const a = tagId(s, att), b = tagId(s, def);
    s.player = a;
    applyCommand(s, a, { t: 'declareWar', target: b });
    for (let k = 0; k < 4; k++) applyCommand(s, a, { t: 'recruit' });
    const ids = s.armies.filter((x) => x.owner === a).map((x) => x.id);
    applyCommand(s, a, { t: 'move', ids, cell: s.countries[b].capital });
    const cap0 = s.countries[b].capitalName;
    let capDay = -1, deadDay = -1; const c0 = s.stats[b].cells;
    const marks: string[] = [];
    for (let d = 1; d <= 1095; d++) {
      tick(s);
      if (capDay < 0 && s.events.some((e) => e.type === 'capital' && e.country === b)) capDay = d;
      if (deadDay < 0 && !s.countries[b].alive) deadDay = d;
      if ([90, 180, 365, 730].includes(d)) marks.push(`T${d}: ${s.stats[b].cells}/${c0}`);
    }
    log(`${att}→${def} (${cap0}): Hauptstadt fällt Tag ${capDay}, ausgelöscht Tag ${deadDay}, ${marks.join(' ')}`);
  }
}, 300000);

it('KI-Welt 20 Jahre', () => {
  for (const seed of [99, 1, 2]) {
    const s = createGame(scn, seed);
    const durations: number[] = []; let wars = 0, caps = 0, elim = 0; const start = new Map<string, number>();
    const elimYear: number[] = [];
    for (let d = 1; d <= 7300; d++) {
      tick(s);
      for (const e of s.events) {
        if (e.type === 'war') { wars++; start.set(`${e.a}-${e.b}`, d); }
        if (e.type === 'peace') { const k = start.has(`${e.a}-${e.b}`) ? `${e.a}-${e.b}` : `${e.b}-${e.a}`; if (start.has(k)) { durations.push(d - start.get(k)!); start.delete(k); } }
        if (e.type === 'capital') caps++;
        if (e.type === 'eliminated') { elim++; elimYear.push(Math.ceil(d / 365)); }
      }
    }
    durations.sort((x, y) => x - y);
    const med = durations[Math.floor(durations.length / 2)] ?? -1;
    const big = s.countries.map((c, i) => ({ t: c.tag, n: s.stats[i].cells, n0: scn.countries[i].cells })).sort((x, y) => (y.n - y.n0) - (x.n - x.n0)).slice(0, 5);
    log(`seed ${seed}: Kriege ${wars}, Frieden ${durations.length} (Median ${med} Tage), Hauptstädte gefallen ${caps}, ausgelöscht ${elim} [Jahre ${elimYear.join(',')}], lebend ${s.countries.filter((c) => c.alive).length}, größte Gewinner ${big.map((b) => `${b.t} ${b.n0}→${b.n}`).join(', ')}`);
  }
}, 600000);

it('Größe der ausgelöschten Länder', () => {
  const s = createGame(scn, 99);
  const sizes: number[] = [];
  for (let d = 1; d <= 7300; d++) { tick(s); for (const e of s.events) if (e.type === 'eliminated') sizes.push(scn.countries[e.country].cells); }
  sizes.sort((a, b) => a - b);
  log(`ausgelöscht, Startgröße in Zellen: ${sizes.join(',')}`);
}, 600000);

it('Testbericht: Deutschland mit 6 Armeen in Berlin gegen Tschechien', () => {
  for (const seed of [1, 2, 3]) {
    const s = createGame(scn, seed);
    const deu = tagId(s, 'DEU'), cze = tagId(s, 'CZE');
    s.player = deu;
    for (let k = 0; k < 6; k++) applyCommand(s, deu, { t: 'recruit' });
    applyCommand(s, cze, { t: 'declareWar', target: deu });
    const c0 = s.stats[deu].cells;
    for (let d = 1; d <= 365; d++) tick(s);
    log(`seed ${seed}: DEU ${c0}→${s.stats[deu].cells} Zellen, Berlin ${s.owner[s.countries[deu].capital] === deu && s.countries[deu].capitalName ? 'gehalten' : 'gefallen'}, lebt ${s.countries[deu].alive}`);
  }
}, 600000);
