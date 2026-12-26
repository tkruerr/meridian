// Womit fängt man an? Einkommen, Unterhalt und was am Tag bleibt, mit und ohne Kaserne, je Land.
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { campAtStart, createGame, tick } from '../src/sim';
const DAYS = Number(process.env.DAYS ?? 20);
const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Startkasse', () => {
  const scn = buildScenario(read('modern'), read('modern-extras')), out: string[] = [];
  for (const tag of (process.env.TAGS ?? 'DEU,FR1,ESP,ITA,POL,TUR,EGY,SAU,ARE,JPN,IND,BRA,MEX,US1,NLD,NL1,SWE,GRC,ARG,ZAF').split(',')) {
    const r = [tag];
    for (const rest of [false, true]) {
      const s = createGame(scn, 4), p = (s.player = s.countries.findIndex((c) => c.tag === tag));
      if (p < 0) continue;
      if (rest) campAtStart(s);
      for (let d = 0; d < DAYS; d++) tick(s);
      const g = s.countries[p].treasury; for (let d = 0; d < DAYS; d++) tick(s);
      const st = s.stats[p]; r.push(`${st.income.toFixed(2)}−${st.upkeep.toFixed(2)} netto ${((s.countries[p].treasury - g) / 20).toFixed(2)} Kasse ${g.toFixed(0)} Heere ${st.armies}`);
    }
    out.push(r.join(' | '));
  }
  fs.writeFileSync('play-startcash.txt', out.join('\n'));
}, 600000);
it('Angriffe', () => {
  const scn = buildScenario(read('modern'), read('modern-extras')), out: string[] = [];
  for (const rest of [false, true]) {
    let hit = 0, gone = 0; const who: string[] = [];
    for (const tag of 'FR1,ESP,POL,TUR,EGY,SAU,ARE,NL1,SWE,GRC,ARG,ZAF,THA,UKR,PAK,VEN'.split(',')) {
      const s = createGame(scn, 7), p = (s.player = s.countries.findIndex((c) => c.tag === tag));
      if (rest) campAtStart(s);
      let n = 0; for (let d = 0; d < 540; d++) { tick(s); for (const e of s.events) if (e.type === 'war' && e.b === p) n++; }
      hit += n; if (n) who.push(tag); if (!s.countries[p].alive) gone++;
    }
    out.push(`${rest ? 'mit' : 'ohne'} Kaserne: ${hit} Angriffe, ${gone} gefallen (${who.join()})`);
  }
  fs.writeFileSync('play-startwars.txt', out.join('\n'));
}, 900000);
