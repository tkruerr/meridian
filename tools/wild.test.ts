// Alle Befehle auf einmal (nicht Teil der normalen Tests): npx vitest run --mode balance tools/wild.test.ts
// Anders als fuzz.test.ts braucht es keine Liste: Welche Befehle es gibt und was sie annehmen, liest es aus dem
// Typ `Command`. So kommen auch Karten und Spiele vor, die ganz neu sind. Umgebung: TAG, SEED, YEARS, TRIES (Versuche je Tag).
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { applyCommand, createGame, loadGame, saveGame, tick, type Command, type GameState } from '../src/sim';
import { updateGeography, updateStats } from '../src/sim/state';

type Kind = { k: 'lit'; v: unknown[] } | { k: 'num' } | { k: 'str' } | { k: 'arr'; of: Kind } | { k: 'obj'; f: Fields } | { k: 'or'; of: Kind[] };
type Fields = Record<string, { opt: boolean; of: Kind }>;
/** Kleiner Leser für die Typen, die in `Command` vorkommen; der Übersetzer selbst bietet dafür keine Schnittstelle mehr. */
function schema(): Fields[] {
  const files = fs.readdirSync('src/sim').filter((f) => f.endsWith('.ts')).map((f) => fs.readFileSync(`src/sim/${f}`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, ''));
  const all = files.join('\n'), known = new Map<string, Kind>();
  const parse = (text: string): Kind => {
    const tok = text.match(/'(?:[^'\\]|\\.)*'|-?\d+(?:\.\d+)?|[A-Za-z_$][\w$]*|[{}[\]()|;:,?<>=&]/g) ?? [];
    let i = 0;
    const union = (): Kind => {
      const parts: Kind[] = [];
      if (tok[i] === '|') i++;
      for (;;) { parts.push(post()); if (tok[i] !== '|') break; i++; }
      const flat = parts.flatMap((p) => (p.k === 'or' ? p.of : [p])), lits = flat.flatMap((p) => (p.k === 'lit' ? p.v : [])), rest = flat.filter((p) => p.k !== 'lit'), of = [...(lits.length ? [{ k: 'lit', v: lits } as Kind] : []), ...rest];
      return of.length === 1 ? of[0] : { k: 'or', of };
    };
    const post = (): Kind => { let k = atom(); while (tok[i] === '[') { if (tok[i + 1] === ']') { i += 2; k = { k: 'arr', of: k }; } else { while (tok[i++] !== ']'); } } return k; };
    const atom = (): Kind => {
      const x = tok[i++];
      if (x === undefined) return { k: 'str' };
      if (x[0] === "'") return { k: 'lit', v: [x.slice(1, -1)] };
      if (/^-?\d/.test(x)) return { k: 'lit', v: [Number(x)] };
      if (x === '(') { const k = union(); i++; return k; }
      if (x === '[') { const of: Kind[] = []; while (tok[i] !== ']') { of.push(union()); if (tok[i] === ',') i++; } i++; return { k: 'arr', of: { k: 'or', of } }; }
      if (x === '{') { const f: Fields = {}; while (tok[i] !== '}') { if (tok[i] === ';' || tok[i] === ',') { i++; continue; } const n = tok[i++], opt = tok[i] === '?'; if (opt) i++; i++; f[n] = { opt, of: union() }; } i++; return { k: 'obj', f }; }
      if (x === 'readonly' || x === 'keyof') return post();
      if (x === 'typeof') return list(tok[i++]);
      if (x === 'number') return { k: 'num' };
      if (x === 'string') return { k: 'str' };
      if (x === 'boolean') return { k: 'lit', v: [true, false] };
      if (x === 'true' || x === 'false') return { k: 'lit', v: [x === 'true'] };
      if (tok[i] === '<') { i++; const k = union(); while (tok[i] !== '>') i++; i++; return x === 'Array' || x === 'ReadonlyArray' ? { k: 'arr', of: k } : k; }
      return alias(x);
    };
    return union();
  };
  /** Die Kennungen einer Liste wie `export const X = ['a', 'b'] as const`. */
  const list = (n: string): Kind => { const m = all.match(new RegExp(`const ${n}\\b[^=]*=([\\s\\S]*?);\\n`)), v = [...(m?.[1] ?? '').matchAll(/'([^']+)'/g)].map((x) => x[1]); return v.length ? { k: 'lit', v } : { k: 'str' }; };
  const alias = (n: string): Kind => {
    const old = known.get(n);
    if (old) return old;
    known.set(n, { k: 'str' });
    const at = all.search(new RegExp(`type ${n} =`)), m = at < 0 ? null : body(all.slice(at + `type ${n} =`.length)), face = all.match(new RegExp(`interface ${n} (\\{[\\s\\S]*?\\n\\}|\\{[^\\n]*\\})`));
    const k = m ? parse(m) : face ? parse(face[1]) : ({ k: 'str' } as Kind);
    known.set(n, k);
    return k;
  };
  /** Bis zum Strichpunkt, der nicht in einer Klammer steht. */
  const body = (t: string) => { let d = 0; for (let i = 0; i < t.length; i++) { if ('{(['.includes(t[i])) d++; else if ('})]'.includes(t[i])) d--; else if (t[i] === ';' && !d) return t.slice(0, i); } return t; };
  const cmd = alias('Command');
  return (cmd.k === 'or' ? cmd.of : [cmd]).flatMap((k) => (k.k === 'obj' && k.f.t ? [k.f] : []));
}

/** Alle Funktionen, die eine Karte oder ein Minispiel öffnen und außer dem Spielstand höchstens ein Land und einen Startwert brauchen. */
function openers(): { name: string; go: (s: GameState, foe: number) => void }[] {
  const mods = import.meta.glob('../src/sim/*.ts', { eager: true }) as Record<string, Record<string, unknown>>;
  return Object.entries(mods).flatMap(([path, m]) => {
    const src = fs.readFileSync(path.replace('../', ''), 'utf8');
    return [...src.matchAll(/export function (open[A-Z]\w*)\(s: GameState(, foe: number)?(?:, seed = .*)?(?:, quick = false)?\): (?:void|boolean)/g)].map((x) => ({ name: x[1], go: (s: GameState, foe: number) => { (m[x[1]] as (...a: unknown[]) => void)(...(x[2] ? [s, foe] : [s])); } }));
  });
}

it('Alle Befehle', () => {
  const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
  const scn = buildScenario(read('modern'), read('modern-extras')), cmds = schema(), out: string[] = [], seen = new Set<string>();
  const say = (key: string, text: string) => { if (!seen.has(key)) { seen.add(key); out.push(text); } };
  const tag = process.env.TAG ?? 'DEU', seed = Number(process.env.SEED ?? 31), tries = Number(process.env.TRIES ?? 60);
  let s = createGame(scn, seed), r = seed * 7919 + 1;
  const p = (s.player = s.countries.findIndex((c) => c.tag === tag));
  // Aufeinanderfolgende Zahlen dürfen nicht zusammenhängen, sonst kommen manche Befehle nie mit den passenden Werten vor
  const rnd = (n: number) => { r = (r + 0x6d2b79f5) | 0; let h = Math.imul(r ^ (r >>> 15), 1 | r); h = (h + Math.imul(h ^ (h >>> 7), 61 | h)) ^ h; return ((h ^ (h >>> 14)) >>> 0) % Math.max(1, n); };
  const cards = openers();
  // Freie Zeichenketten sind Kennungen, die irgendwo im Spielstand stehen
  let words: string[] = [];
  const collect = (g: GameState) => { const w = new Set<string>(); const go = (v: unknown, d: number) => { if (typeof v === 'string') { if (v.length < 20) w.add(v); } else if (v && typeof v === 'object' && d < 5) for (const x of Object.values(v).slice(0, 60)) go(x, d + 1); }; for (const [k, v] of Object.entries(g)) if (k !== 'countries' && k !== 'stats' && k !== 'owner') go(v, 0); words = [...w]; };
  const num = (): number => {
    const own = s.armies.filter((a) => a.owner === p), nb = s.stats[p].neighbors;
    switch (rnd(9)) {
      case 0: return rnd(s.countries.length); case 1: return nb[rnd(nb.length)] ?? 0; case 2: return own[rnd(own.length)]?.id ?? 0; case 3: return s.landCells[rnd(s.landCells.length)];
      case 4: return rnd(s.cities?.length ?? 1); case 5: return rnd(100); case 6: return rnd(101) / 100; default: return rnd(5);
    }
  };
  const make = (k: Kind): unknown => {
    switch (k.k) {
      case 'lit': return k.v[rnd(k.v.length)]; case 'num': return num(); case 'str': return words[rnd(words.length)] ?? 'x';
      case 'or': return make(k.of[rnd(k.of.length)]); case 'arr': return Array.from({ length: rnd(5) }, () => make(k.of)); default: return build(k.f);
    }
  };
  const build = (f: Record<string, { opt: boolean; of: Kind }>) => { const o: Record<string, unknown> = {}; for (const [n, x] of Object.entries(f)) if (!x.opt || rnd(2)) o[n] = make(x.of); return o; };
  const used: Record<string, number> = {};
  const rare = new Set(['declareWar', 'independence', 'disband', 'rejectPeace', 'breakAlliance']); // sonst ist das Land nach wenigen Monaten weg
  for (let d = 0; d < 365 * Number(process.env.YEARS ?? 3); d++) {
    if (d % 30 === 0) collect(s);
    if (d % 60 === 0) s.countries[p].treasury += s.stats[p].income * 60;
    // Minispiele öffnen sich im echten Spiel selten; hier jeden vierten Tag eines
    const near = s.stats[p].neighbors.filter((c) => s.countries[c].alive);
    if (d % 4 === 1 && near.length) { const c = cards[rnd(cards.length)]; try { c.go(s, near[rnd(near.length)]); } catch (e) { say(c.name, `Tag ${s.day}: ${c.name} wirft ${(e as Error).message}`); } }
    for (let i = 0; i < tries; i++) {
      const cmd = build(cmds[rnd(cmds.length)]) as unknown as Command;
      if (rare.has(cmd.t) && rnd(30)) continue;
      try { if (applyCommand(s, p, cmd)) used[cmd.t] = (used[cmd.t] ?? 0) + 1; } catch (e) { say(`w${cmd.t}${(e as Error).message}`, `Tag ${s.day}: ${JSON.stringify(cmd)} wirft ${(e as Error).message} ${(e as Error).stack?.split('\n')[1]?.trim()}`); }
      if (!Number.isFinite(s.countries[p].treasury) || !Number.isFinite(s.countries[p].manpower) || !Number.isFinite(s.countries[p].stab ?? 0)) { out.push(`Tag ${s.day}: ${JSON.stringify(cmd)} macht Zahlen kaputt`); d = 1e9; break; }
    }
    if (d >= 1e9) break;
    try { tick(s); } catch (e) { out.push(`Tag ${s.day}: tick wirft ${(e as Error).message} ${(e as Error).stack?.split('\n').slice(1, 3).join(' ')}`); break; }
    if (d % 30 === 0) {
      for (const c of s.countries) if (![c.treasury, c.manpower, c.threat, c.stab ?? 0, c.weary ?? 0, s.stats[c.id].income].every(Number.isFinite)) say(`z${c.tag}`, `Tag ${s.day}: ${c.tag} Zahl kaputt`);
      for (const a of s.armies) if (!Number.isFinite(a.morale) || !(a.strength > 0) || !s.countries[a.owner].alive) say('a', `Tag ${s.day}: Armee ${a.id} kaputt`);
      if (saveGame(loadGame(saveGame(s))) !== saveGame(s)) say('l', `Tag ${s.day}: Spielstand ändert sich beim Laden`);
    }
    // Ein geladenes Spiel muss genauso weiterlaufen wie das nicht gespeicherte
    if (d % 45 === 20) {
      const x = loadGame(saveGame(s)), y = structuredClone(s);
      updateStats(y); updateGeography(y);
      try {
        for (let k = 0; k < 12; k++) { tick(x); tick(y); }
        if (saveGame(x) !== saveGame(y)) { const X = JSON.parse(saveGame(x)), Y = JSON.parse(saveGame(y)), diff = [...new Set([...Object.keys(X), ...Object.keys(Y)])].filter((k) => JSON.stringify(X[k]) !== JSON.stringify(Y[k])); say(`d${diff[0]}`, `Tag ${s.day}: Geladenes Spiel läuft anders: ${diff}`); }
      } catch (e) { say('dt', `Tag ${s.day}: tick nach Laden wirft ${(e as Error).message}`); }
    }
    if (d % 365 === 364) s = loadGame(saveGame(s));
    if (!s.countries[p].alive) break;
  }
  const names = [...new Set(cmds.map((c) => (c.t.of as { v: string[] }).v[0]))];
  out.push(`${tag}: Ende Tag ${s.day}, lebt ${s.countries[p].alive}, ${names.length} Arten von Befehlen, nie erfolgreich: ${names.filter((n) => !used[n]).join(' ')}`);
  fs.writeFileSync(`fuzz-report${tag}.txt`, out.slice(0, 80).join('\n') + '\n');
}, 1_800_000);
