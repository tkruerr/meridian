// Jahreszeiten-Album: vier Spiele in gut einem Jahr, dann Lohn und neues Album; alte Bilder verblassen.
import fs from 'node:fs';
import { expect, it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { ALBUM_DAYS, ALBUM_STAB, albumFull, albumHave, applyCommand, createGame, eggSpots, gourdTop, loadGame, openCurl, openEgg, openGourd, openSoda, saveGame, sodaStart, sodaFlow } from '../src/sim';

const rd = (n: string) => JSON.parse(fs.readFileSync(`public/data/${n}.json`, 'utf8'));
const s = createGame(buildScenario(rd('modern'), rd('modern-extras')), 3), p = (s.player = s.countries.findIndex((c) => c.tag === 'DEU')), foe = s.countries.findIndex((c) => c.tag === 'POL'), k = s.countries[p];
const egg = () => { openEgg(s, 7); for (const cell of eggSpots(7)) applyCommand(s, p, { t: 'egg', cell }); }, gourd = () => { openGourd(s, 7); const [a, b] = gourdTop(7); applyCommand(s, p, { t: 'gourd', act: 'prize', a, b }); }, curl = () => { openCurl(s, foe, 7); while (s.curl) applyCommand(s, p, { t: 'curl', aim: 12 }); };
const soda = () => { openSoda(s, 7); const l = sodaStart(7).start, b = [4, 5].find((q) => sodaFlow(l, 0, q))!; applyCommand(s, p, { t: 'soda', a: 0, b }); applyCommand(s, p, { t: 'soda', a: -3 }); };
it('Alle vier in einem Jahr: Lohn, dann beginnt ein neues Album', () => {
  s.day = 40; curl(); expect(albumHave(s)).toEqual(['curl']); s.day = 90; egg(); s.day = 200; soda(); expect(albumHave(s)).toEqual(['curl', 'egg', 'soda']); expect(loadGame(saveGame(s)).album).toEqual(s.album); expect(s.events.some((e) => e.type === 'album')).toBe(false);
  s.day = 280; k.stab = 40; const gold = k.treasury; gourd(); expect(s.events.filter((e) => e.type === 'album')).toHaveLength(1); expect(s.events.at(-1)!.type).toBe('gourd'); expect(k.stab).toBe(40 + ALBUM_STAB + 3); expect(k.treasury).toBeGreaterThan(gold); expect(albumFull(s)).toBe(true); expect(albumHave(s)).toEqual([]);
});
it('Abgesagtes zählt nicht, und Bilder verblassen nach gut einem Jahr', () => {
  s.events.length = 0; openEgg(s, 7); applyCommand(s, p, { t: 'egg', cell: -1 }); expect(albumHave(s)).toEqual([]); egg(); s.day += ALBUM_DAYS; expect(albumHave(s)).toEqual([]); curl(); soda(); gourd(); expect(albumHave(s)).toHaveLength(3); expect(s.events.some((e) => e.type === 'album')).toBe(false);
});
