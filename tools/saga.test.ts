// Spielt die Kampagne mit einem einfachen Spieler durch (nicht Teil der normalen Tests; PLAN=0, 1 oder 2 wählt den Plan im Kriegsrat):
// DICE=1 würfelt die Antworten statt eines festen Wegs. WISH=goat:2,page:2 wählt in diesen Szenen genau diese Antwort, KNOWN=chess,atlas stellt bekannte Zwischenspiele zurück.
// TAG=DEU WAY=0 npx vitest run --mode balance tools/saga.test.ts → Verlauf je Land und Weg. Sind die Aufgaben zu schaffen? WAY=3 legt am Ende alles offen, SIDE=1 nimmt im letzten Kapitel die zweite Abzweigung, WRONG=1 verhaftet den Falschen, ALL=1 zeigt jede Szene, OUT nennt die Datei; Länder und Wege lassen sich so nebeneinander rechnen.
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { aiAcceptsPeace, applyCommand, BUILDINGS, buildBlock, calmRemedy, LIGHT_STAB, SEIZE_STAB, canInvest, canSpy, citiesOf, createGame, enemiesOf, findWar, recruitCost, relation, sagaProgress, sagaScene, spyCost, startSaga, TECHS, tick, warScore, type Command } from '../src/sim';

const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
it('Kampagne', () => {
  const scn = buildScenario(rd('modern'), rd('modern-extras')), out: string[] = [], wish = new Map((process.env.WISH ?? '').split(',').map((w) => w.split(':')).map(([id, n]) => [id, Number(n)] as const));
  for (const tag of (process.env.TAG ?? 'DEU,POL,TUR,BRA,EGY,THA').split(',')) for (const way of (process.env.WAY ?? '0,1,2').split(',').map(Number)) {
    const s = createGame(scn, Number(process.env.SEED ?? 1));
    startSaga(s, tag); s.settings.aiSkill = Number(process.env.SKILL ?? 1) as 1;
    if (process.env.KNOWN) s.saga!.known = process.env.KNOWN.split(',');
    const p = s.player, k = s.countries[p], x = s.saga!, do_ = (c: Command) => applyCommand(s, p, c), line: string[] = [];
    for (let d = 1; d <= 365 * 16 && !s.result; d++) {
      tick(s);
      for (const e of s.events) if (e.type === 'saga' && (e.how === 'won' || e.how === 'lost')) line.push(`${s.day}:${e.id}${e.how === 'won' ? '+' : '-'}`); else if (e.type === 'saga' && e.how === 'scene' && (process.env.ALL || sagaScene(e.id)?.during)) line.push(`${s.day}:(${e.id})`); else if (e.type === 'war' && (e.a === p || e.b === p)) line.push(`${s.day}:Krieg ${s.countries[e.a === p ? e.b : e.a].tag} ${Math.round(s.stats[p].armyStrength / 1000)}k/${Math.round(s.stats[e.a === p ? e.b : e.a].armyStrength / 1000)}k`); else if (e.type === 'exile') line.push(`${s.day}:Exil ${e.what}`);
      if (x.open) { const n = wish.get(x.at) ?? (process.env.DICE ? (s.day * 7 + way * 13 + x.log.length * 5 + Number(process.env.DICE)) % sagaScene(x.at)!.opt.length : x.at === 'blast' && process.env.WRONG ? (['mara', 'emil', 'otto'].indexOf(x.mole) + 1) % 3 : x.at === 'blast' ? ['mara', 'emil', 'otto'].indexOf(x.mole) : ['table', 'price', 'press'].includes(x.at) ? Number(process.env.SIDE ?? 0) : x.at === 'plan' ? Number(process.env.PLAN ?? 0) : x.at === 'brink' ? 0 : way); do_({ t: 'saga', opt: n }) || do_({ t: 'saga', opt: 0 }) || do_({ t: 'saga', opt: 1 }) || do_({ t: 'saga', opt: 2 }) || do_({ t: 'saga', opt: 3 }); }
      if (s.exile) { do_({ t: 'exile', act: 'rise' }) || do_({ t: 'exile', act: 'cells' }) || do_({ t: 'exile', act: 'appeal' }); continue; }
      if (d % 5 || !k.alive) continue;
      const st = s.stats[p], foes = enemiesOf(s, p), q = sagaProgress(s)?.id, keep = !!q && !foes.length && ['trace', 'spies', 'scent', 'throne', 'proof', 'hunt', 'bait', 'vigil', 'calm', 'handshake', 'witness', 'pact', 'swing', 'echo'].includes(q) && k.treasury < 60 * st.income; // Geld für Geschenke und Aufträge zurücklegen
      if (!k.research) for (const r of TECHS) if (do_({ t: 'research', id: r.id })) break;
      while (!keep && ((q !== 'stake' && q !== 'dues') || foes.length) && st.upkeep < (foes.length ? 0.95 : 0.6) * st.income && k.treasury > 2 * recruitCost(s, p) && do_({ t: 'recruit' }));
      const calm = q === 'light' || q === 'stand' ? LIGHT_STAB : q === 'seize' || q === 'vow' || q === 'court' ? SEIZE_STAB : 0, soothe = calm ? calmRemedy(s, p, calm) : null;
      if (calm) soothe?.cmds.forEach(do_); else do_({ t: 'tax', v: 1 }); // drückt bei Unruhe den Knopf, den die Seite „Kampagne“ anbietet
      if (q === 'arms' || q === 'ring' || q === 'muster') do_({ t: 'recruit' });
      if (q === 'trace' || q === 'spies' || q === 'scent' || q === 'throne' || q === 'proof' || q === 'hunt' || q === 'bait' || q === 'vigil') { const c = s.countries.find((c) => c.alive && c.id !== p && canSpy(s, p, c.id)); if (c) do_({ t: 'spy', op: 'smear', target: c.id }); }
      if (keep && st.upkeep > 0.7 * st.income && k.treasury < spyCost(s, p)) { const a = s.armies.find((a) => a.owner === p); if (a) do_({ t: 'disband', id: a.id }); } // der Rat aus dem Fenster „Kampagne“
      if (q === 'calm' || q === 'handshake') do_({ t: 'improveRelations', target: x.foe });
      if (q === 'witness' || q === 'pact' || q === 'swing' || q === 'echo' || q === 'hunt') { const c = s.countries.filter((c) => c.alive && c.id !== p && relation(s, p, c.id) < 40).sort((a, b) => relation(s, p, b.id) - relation(s, p, a.id))[0]; if (c) do_({ t: 'improveRelations', target: c.id }); }
      if (q === 'seat') for (const c of s.countries) if (c.id !== p && c.alive && do_({ t: 'pact', target: c.id })) break;
      if (!keep && canInvest(s, p) && !foes.length && q !== 'stake' && q !== 'dues') do_({ t: 'invest' });
      if (!keep && q !== 'stake' && q !== 'dues') for (const i of citiesOf(s, p)) for (const b of BUILDINGS) if (buildBlock(s, p, i, b) === '') do_({ t: 'city', city: i, b });
      if (foes.length) do_({ t: 'auto', ids: s.armies.filter((a) => a.owner === p).map((a) => a.id), on: true });
      if (q !== 'strike' && q !== 'comb') for (const e of foes) if (s.day - findWar(s, p, e)!.start > 200 && aiAcceptsPeace(s, e, p)) do_({ t: 'offerPeace', target: e });
      if (process.env.LOUD && s.day > Number(process.env.LOUD) && d % 30 === 0) line.push(`\n     ${s.day}:${q} Felder ${st.cells} Heer ${Math.round(st.armyStrength / 1000)}k Gold ${Math.round(k.treasury)} Stab ${Math.round(k.stab ?? 0)} gegen ${foes.map((e) => `${s.countries[e].tag} ${Math.round(s.stats[e].armyStrength / 1000)}k`).join(', ')}`);
      if (q === 'strike' && d % 200 === 0 && findWar(s, p, x.foe)) line.push(`${s.day}:Bilanz ${Math.round(100 * warScore(s, findWar(s, p, x.foe)!, p))}`);
    }
    out.push(`${tag} Weg ${way} gegen ${s.countries[x.foe].tag}: Ende ${x.end ?? '-'} Jahr ${(s.day / 365).toFixed(1)}, Felder ${s.stats[p].cells}, Rel ${relation(s, p, x.foe)}, offen ${x.at}\n   ${line.join(' ')}`);
  }
  fs.writeFileSync(process.env.OUT ?? 'saga-report.txt', out.join('\n') + '\n');
}, 3e6);
