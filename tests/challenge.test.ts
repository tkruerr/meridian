// Herausforderungen: Aufbau, Sieg, Niederlage, Sterne, Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { CHALLENGES, challengeDef, dayDef, dayId, daySeed, isDay, challengeStars, createGame, goalProgress, loadGame, saveGame, startChallenge, tick } from '../src/sim';
import { bump } from '../src/sim/counters';
import { checkVictory } from '../src/sim/victory';
import { deFront, enFront } from '../src/ui/i18n-front';

const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
const scn = buildScenario(read('modern'), read('modern-extras'));
const start = (id: string) => { const s = createGame(scn, 3, { mode: challengeDef(id)?.mode ?? 'modern' }); expect(startChallenge(s, id)).toBe(true); return s; };

it('Jede Herausforderung startet offen und hat Texte in beiden Sprachen', () => {
  for (const d of CHALLENGES) {
    const s = start(d.id), g = goalProgress(s)!;
    expect(s.countries[s.player].tag).toBe(d.tag);
    expect(g.value).toBeLessThan(g.target);
    for (const k of ['ch_', 'chd_', ...(d.rate ? ['chr_'] : [])]) for (const x of [deFront, enFront] as Record<string, string>[]) expect(x[k + d.id], k + d.id).toBeTruthy();
  }
  expect(startChallenge(createGame(scn, 3), 'gibtsnicht')).toBe(false);
});
it('Sterne richten sich nach der Zeit, die Aufgabe übersteht das Speichern', () => {
  for (const [day, stars] of [[365 * 5, 3], [365 * 7, 2], [365 * 9, 1]]) {
    const s = loadGame(saveGame(start('union')));
    s.day = day;
    bump(s, 'unions');
    checkVictory(s);
    expect(s.result?.won).toBe(true);
    expect(challengeStars(s)).toBe(stars);
  }
});
it('Eigener Krieg oder abgelaufene Frist beenden die Partie', () => {
  const a = start('union');
  bump(a, 'declared'); a.day = 100; checkVictory(a);
  expect(a.result?.won).toBe(false);
  const b = start('scholars');
  b.day = 365 * 9 + 15; checkVictory(b);
  expect(b.result?.won).toBe(false);
  expect(challengeStars(b)).toBe(0);
});
it('Portugal beginnt im Exil', () => {
  const s = start('exile');
  tick(s);
  expect(s.exile).toBeTruthy();
  expect(s.result ?? null).toBe(null);
});
it('Alle genannten Länder gibt es auf der Karte', () => {
  const tags = new Set(scn.countries.map((c) => c.tag));
  for (const d of CHALLENGES) for (const x of [d.tag, ...(d.others ?? []), ...(d.friends ?? [])]) expect(tags.has(x), `${d.id}: ${x}`).toBe(true);
});
it('Lebensader: Beide Gegner haben Flotten, aufgeteiltes Suchen zählt nicht', () => {
  const s = start('lifeline'), p = s.player;
  for (const c of [p, ...['FR1', 'ESP'].map((t) => s.countries.findIndex((x) => x.tag === t))]) expect(s.armies.filter((a) => a.owner === c && a.kind === 'fleet').length).toBeGreaterThan(1);
  expect(s.wars.filter((w) => w.a === p || w.b === p).length).toBe(2);
  bump(s, 'convoys'); bump(s, 'convoys'); bump(s, 'convoysplit');
  expect(goalProgress(s)!.value).toBe(1);
  for (let i = 0; i < 7; i++) bump(s, 'convoys');
  s.day = 400; checkVictory(s);
  expect(s.result?.won).toBe(true);
  expect(challengeStars(s)).toBe(3);
});
it('Partie des Tages: jeder Tag hat ein gültiges Land, Ziel und Texte, nichts wiederholt sich gleich', () => {
  const tags = new Set(scn.countries.map((c) => c.tag));
  let last = dayDef(dayId(new Date(2027, 0, 1)));
  for (let i = 2; i < 400; i++) {
    const id = dayId(new Date(2027, 0, i)), d = dayDef(id);
    expect(isDay(id), id).toBe(true);
    expect(tags.has(d.tag), d.tag).toBe(true);
    expect(d.tag).not.toBe(last.tag);
    for (const x of [deFront, enFront] as Record<string, string>[]) for (const k of ['dg_' + d.day, 'dt_' + d.twist]) expect(x[k], k).toBeTruthy();
    last = d;
  }
  expect(dayId(new Date(2027, 2, 1), 1)).toBe('day:2027-02-28');
  expect(isDay('ring') || isDay('day:x') || isDay(undefined)).toBe(false);
});
it('Partie des Tages: startet offen, gleiche Welt für alle, übersteht das Speichern', () => {
  for (let i = 0; i < 6; i++) {
    const id = dayId(new Date(2027, 4, 1 + i)), s = createGame(scn, daySeed(id)), two = createGame(scn, daySeed(id));
    expect(startChallenge(s, id) && startChallenge(two, id)).toBe(true);
    const g = goalProgress(s)!;
    expect(g.value, id).toBeLessThan(g.target);
    tick(s); tick(two);
    expect(saveGame(s)).toEqual(saveGame(two));
    if (!i) expect(goalProgress(loadGame(saveGame(s)))!.target).toBe(g.target);
  }
});
