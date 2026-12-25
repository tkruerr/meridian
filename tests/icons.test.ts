import fs from 'node:fs';
import * as lucide from 'lucide';
import { expect, test } from 'vitest';
import { ACHIEVEMENTS } from '../src/sim/achievements';

const main = fs.readFileSync('src/main.ts', 'utf8'), known = new Set(main.match(/const ICONS = \{([^}]*)\}/)![1].split(',').map((x) => x.trim()));
test('Symbole: jedes im Spiel genannte Symbol ist eingebunden, sonst bleibt der Platz leer', () => {
  const files = fs.readdirSync('src/ui').filter((f) => f.endsWith('.ts') && !f.startsWith('i18n')), miss: string[] = [];
  for (const f of files) for (const [, n] of fs.readFileSync(`src/ui/${f}`, 'utf8').matchAll(/'([A-Z][A-Za-z0-9]+)'/g)) if (n in lucide && !known.has(n)) miss.push(`${f}: ${n}`);
  expect(miss).toEqual([]);
});
test('Erfolge: jede Medaille hat ein Symbol', () => {
  const map = fs.readFileSync('src/ui/windows.ts', 'utf8').match(/A_ICON: Record<string, string> = \{([^}]*)\}/)![1];
  const win = fs.readFileSync('src/ui/windows.ts', 'utf8'), groups = win.slice(win.indexOf('const ACH_GROUPS'), win.indexOf('/** Erfolge, deren'));
  expect(ACHIEVEMENTS.filter((a) => groups.split(`'${a.icon}'`).length !== 2).map((a) => a.id)).toEqual([]); // jeder Erfolg in genau einer Gruppe
  expect(ACHIEVEMENTS.filter((a) => !map.includes(`${a.icon}: `)).map((a) => a.id)).toEqual([]);
});
