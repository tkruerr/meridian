// TV-Duell: genau eine passende Antwort je Runde, Wirkung auf die Umfrage, kommt vor der Wahl von selbst, übersteht das Speichern.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, DUEL_BEFORE, DUEL_GAIN, DUEL_JABS, DUEL_ROUNDS, duelOpen, duelPicks, duelStep, loadGame, openDuel, saveGame } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU'));
const say = (pick: number) => applyCommand(s, p, { t: 'tvduel', pick });
const vote = () => { s.vote = { on: s.day + 60, foe: { name: 'Berg', f: 'people' }, plus: {}, all: 0, used: [] }; };
it('Drei verschiedene Antworten, genau eine passt', () => {
  for (let n = 0; n < 200; n++) { vote(); openDuel(s, n); const x = s.vote!.tv!; expect(new Set(x.jabs).size).toBe(DUEL_ROUNDS); for (x.at = 0; x.at < DUEL_ROUNDS; x.at++) { const l = duelPicks(x); expect(new Set(l).size).toBe(3); expect(l.filter((i) => x.jabs.includes(i))).toEqual([x.jabs[x.at]]); expect(Math.max(...l)).toBeLessThan(DUEL_JABS); } }
});
it('Treffer bringen Stimmen, Patzer kosten welche, Absagen nichts', () => {
  for (let hits = 0; hits <= DUEL_ROUNDS; hits++) {
    vote(); openDuel(s, hits); const x = s.vote!.tv!; expect(loadGame(saveGame(s)).vote).toEqual(s.vote); expect(say(99)).toBe(false);
    for (let i = 0; i < DUEL_ROUNDS; i++) expect(say(duelPicks(x).find((q) => (q === x.jabs[i]) === i < hits)!)).toBe(true);
    expect(s.vote!.tv).toBeUndefined(); expect(s.vote!.all).toBe(DUEL_GAIN[hits]); expect(s.events.at(-1)).toMatchObject({ type: 'tvduel', how: 'done', n: hits }); expect(say(0)).toBe(false);
  }
  vote(); openDuel(s, 1); expect(say(-1)).toBe(true); expect(s.vote!.all).toBe(0); expect(duelOpen(s)).toBe(false);
});
it('Kommt einmal in den zwei Wochen vor der Wahl', () => {
  s.day = 1000; vote(); delete s.asked; delete s.dilemma; delete s.summit; duelStep(s); expect(duelOpen(s)).toBe(false);
  s.day = s.vote!.on - DUEL_BEFORE; duelStep(s); expect(duelOpen(s)).toBe(true); say(-1); s.day++; duelStep(s); expect(duelOpen(s)).toBe(false);
});
