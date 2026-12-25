// Spieltempo: Wie oft hat der Spieler etwas zu entscheiden, und wie lang sind die Pausen dazwischen?
// npx vitest run --mode balance tools/pace.test.ts (TAGS=POL,BRA YEARS=6), schreibt pace.txt
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { chanceOpen, affairOpen, candidates, openPost, captureOpen, openingDue, promotion, raceRival, afterOpen, aimAsk, answerOpen, applyCommand, mottoOpen, createGame, enemiesOf, sdChance, sdFights, TECHS, tick } from '../src/sim';
const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Spieltempo', () => {
  const scn = buildScenario(rd('modern'), rd('modern-extras')), out: string[] = [];
  for (const tag of (process.env.TAGS ?? 'POL,BRA,EST').split(',')) {
    const s = createGame(scn, 1), p = (s.player = s.countries.findIndex((c) => c.tag === tag)), k = s.countries[p];
    let last = 0, had = new Set<string>();
    const sd: Record<string, number> = {}, gaps: number[] = [], n: Record<string, number> = {}, perYear: number[] = [];
    const ch: Record<string, number> = {}, tight: string[] = [];
    let prev = '';
    const ask = (what: string) => { if (s.day - last < 6) tight.push(`${prev}+${what} ${s.day}`); prev = what; n[what] = (n[what] ?? 0) + 1; gaps.push(s.day - last); last = s.day; const y = Math.floor(s.day / 365); perYear[y] = (perYear[y] ?? 0) + 1; };
    while (s.day < 365 * Number(process.env.YEARS ?? 6) && k.alive) {
      tick(s);
      const now = new Set<string>();
      if (s.dilemma) now.add('Entscheidung');
      if (s.council && !s.council.vote) now.add('Weltrat');
      if (s.factions?.demand) now.add('Forderung');
      if (s.ambitionOffer?.length) now.add('Reichsziel');
      if (s.showdown) now.add('Machtprobe');
      if (s.crisis) now.add('Weltkrise');
      if (mottoOpen(s)) { now.add('Losung'); applyCommand(s, p, { t: 'motto', id: s.year!.last === 'work' ? 'mind' : 'work' }); }
      if (answerOpen(s)) { now.add('Weltereignis'); applyCommand(s, p, { t: 'answer', id: 'none' }); }
      if (captureOpen(s)) { now.add('Stadt'); applyCommand(s, p, { t: 'capture', id: 'arms' }) || applyCommand(s, p, { t: 'capture', id: 'none' }); }
      if (chanceOpen(s)) { now.add('Gelegenheit'); had.delete('Gelegenheit'); ch[s.chance!.id] = (ch[s.chance!.id] ?? 0) + 1; applyCommand(s, p, { t: 'chance', opt: 0 }) || applyCommand(s, p, { t: 'chance', opt: -1 }); }
      if (affairOpen(s)) { now.add('Affäre'); applyCommand(s, p, { t: 'affair', act: 'drop' }); }
      if (openPost(s)) { now.add('Kabinett'); applyCommand(s, p, { t: 'hire', id: candidates(s, openPost(s)!)[0].id }); }
      if (raceRival(s) >= 0) { now.add('Wettlauf'); applyCommand(s, p, { t: 'race', act: 'none' }); }
      if (openingDue(s)) { now.add('Einweihung'); applyCommand(s, p, { t: 'opening', id: 'people' }); }
      { const g = promotion(s); if (g) { now.add('General'); applyCommand(s, p, { t: 'promote', id: g.id, pick: 'honour' }); } }
      if (afterOpen(s)) { now.add('Kriegsbericht'); applyCommand(s, p, { t: 'aftermath', id: 'none' }); }
      if (aimAsk(s) >= 0) { now.add('Kriegsziel'); applyCommand(s, p, { t: 'warAim', foe: aimAsk(s), id: 'none' }); }
      for (const d of s.tributeDemands ?? []) if (d.to === p) now.add('Tribut');
      if (enemiesOf(s, p).length) now.add('Krieg');
      if (!k.research) now.add('Forschung');
      for (const w of now) if (!had.has(w)) ask(w);
      had = now;
      for (const e of s.events) if (e.type === 'showdown') sd[e.how] = (sd[e.how] ?? 0) + 1;
      if (s.showdown) {
        const d = s.showdown, c = sdChance(s, d), how = process.env.SHOW ?? 'raise', at = s.events.length;
        applyCommand(s, p, { t: 'showdown', act: how === 'smart' ? (d.round && c < 0.45 && !d.noDeal ? 'deal' : d.round === 2 && sdFights(s, d) ? 'yield' : 'raise') : how as 'raise' }) || applyCommand(s, p, { t: 'showdown', act: 'yield' });
        for (const e of s.events.slice(at)) if (e.type === 'showdown') sd[e.how] = (sd[e.how] ?? 0) + 1;
        s.events.length = 0;
      }
      if (s.dilemma) { applyCommand(s, p, { t: 'dilemma', opt: 1 }); had.delete('Entscheidung'); }
      if (s.ambitionOffer?.length) applyCommand(s, p, { t: 'ambition', id: s.ambitionOffer[0] });
      if (!k.research) for (const x of TECHS) if (applyCommand(s, p, { t: 'research', id: x.id })) break;
    }
    gaps.sort((a, b) => a - b);
    out.push(`${tag} bis Tag ${s.day}: je Jahr ${perYear.join('/')}, Pause im Mittel ${Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length)}; dicht (unter 6 Tagen) ${gaps.filter((g) => g < 6).length} von ${gaps.length}: ${tight.slice(0, 12).join(', ')}; längste ${gaps.slice(-4).join(', ')} | Machtproben ${JSON.stringify(sd)}, Gelegenheiten ${JSON.stringify(ch)} | ${Object.entries(n).map((x) => x.join(' ')).join(', ')}`);
  }
  fs.writeFileSync(`pace${process.env.SHOW ?? ''}.txt`, out.join('\n') + '\n');
}, 1e6);
