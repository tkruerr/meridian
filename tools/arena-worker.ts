// Arbeiter der Arena: nimmt Aufträge an, spielt eine Partie, meldet das Ergebnis.
import { duels, match, type Side } from './arena';
process.on('message', (j: { i: number; a: Side; b: Side; seed: number; flip: number; days: number; mode: 'modern'; aggr?: number; duel?: boolean; sea?: boolean }) => {
  process.send!({ i: j.i, r: j.duel ? duels(j.a, j.b, j.seed, j.flip, j.days, j.mode, j.sea) : match(j.a, j.b, j.seed, j.flip, j.days, j.mode, j.aggr) });
});
