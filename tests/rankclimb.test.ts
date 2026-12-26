import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { ARMY_SIZE, createGame, rankClimb, ranking } from '../src/sim';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));

it('Rangliste: Die genannten Armeen oder das genannte Einkommen reichen für den nächsten Platz', () => {
  const s = createGame(buildScenario(read('modern'), read('modern-extras')), 3);
  for (const tag of ['FRA', 'DEU', 'POL', 'FR1', 'USA']) {
    const p = s.countries.findIndex((c) => c.tag === tag); if (p < 0) continue;
    const at = ranking(s).findIndex((r) => r.id === p); if (at < 1) continue;
    const over = ranking(s)[at - 1].id, up = rankClimb(s, p, over), ahead = () => { const l = ranking(s); return l.findIndex((r) => r.id === p) < l.findIndex((r) => r.id === over); };
    const st = s.stats[p], men = st.armyStrength, gold = st.income;
    st.armyStrength = men + up.armies * ARMY_SIZE; expect(ahead(), tag).toBe(true);
    st.armyStrength = men; expect(ahead(), tag).toBe(false);
    st.income = gold + up.income * 1.001 + 1e-6; expect(ahead(), tag).toBe(true);
    st.income = gold;
  }
});
