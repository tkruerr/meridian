// Mara empfängt Gäste, die der Spieler warten lässt, und wählt die Antwort, die gut ausgeht.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, GUEST_DAYS, GUEST_IDS, GUESTS, guestGood, type GuestPick } from '../src/sim';
import { deputyStep, GUEST_WAIT } from '../src/sim/deputy';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const game = (gold = 100) => {
  const s = createGame(scn, 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'ITA'));
  s.day = 201; // kein Tag für den Alltag
  applyCommand(s, p, { t: 'deputy', area: 'home', on: true });
  s.countries[p].treasury = gold * s.stats[p].income;
  return { s, p };
};

it('Erst hat der Spieler Zeit, dann empfängt Mara den Gast', () => {
  const { s } = game();
  s.guest = { id: 'baker', name: 'Ada', until: s.day + GUEST_DAYS };
  deputyStep(s);
  expect(s.guest).toBeDefined();
  s.day += GUEST_WAIT + 1;
  deputyStep(s);
  expect(s.guest).toBeUndefined();
  expect(s.guests!.due.map((x) => x.pick)).toEqual([0]);
});
it('Keine ihrer Antworten rächt sich später, auch nicht mit leerer Kasse', () => {
  for (const id of GUEST_IDS.filter((x) => !GUESTS[x].exile)) for (const gold of [100, 0]) {
    const { s } = game(gold);
    s.guest = { id, name: 'Ada', until: s.day + 5 };
    deputyStep(s);
    const met = s.guests?.met?.at(-1);
    if (met) expect(guestGood(id, met.pick as GuestPick), id).toBe(true);
    else expect(s.guest, id).toBeDefined();
  }
});
