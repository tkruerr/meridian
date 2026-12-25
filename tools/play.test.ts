// Eine Partie mit einem einfachen, aber vernünftigen Spieler (nicht Teil der normalen Tests):
// TAG=DEU YEARS=6 npx vitest run --mode balance tools/play.test.ts  → play-<tag>.txt
// Zeigt je Jahr Größe, Einkommen, Gold, freie Mittel und was dem Spieler passiert ist: Wo wird es langweilig oder unfair?
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { ringGiant, ringOpen, ringAskBlock, ringOdds, ringWant, newCityBlock, foundSites, beachBlock, beachGuard, planBlock, roadPath, roadAsk, nextBlock, detour, roadOpen, roadGold, wallBlock, wallOf, wallPay, type WallWork, baseBlock, basePay, baseCities, baseRent, schemeBlock, prepBlock, prepSus, launchRisk, spaceOpen, firmBlock, firmGold, firmOpen, markets, campaignOn, lostOpen, poll, record, fallenBlock, fallenOpen, loreChoices, loreDue, restLure, convoyBlock, convoyFleets, convoyOpen, convoyPay, convoyRisk, laneOdds, bubbleBlock, bubbleOn, bubbleSigns, captiveBlock, captiveOpen, blowNeed, rumorChance, wedgeBlock, wedgeCost, pinchBlock, pinchOpen, perilBlock, perilMen, perilOpen, reliefFor, crisisBlock, crisisOpen, loomBlock, loomFoe, loomHolds, aiAcceptsPeace, findWar, clashOpen, clashSides, flankChance, affairOpen, candidates, openPost, needOpen, homeShare, captureOpen, openingDue, raceRival, plunderGold, afterOpen, afterOutcome, aimAsk, aimOptions, challengeDef, challengeStars, goalProgress, startChallenge, BUILDINGS, PROJECTS, TECHS, ambitionProgress, applyCommand, atWar, buildBlock, canDeclareWar, canInvest, canRally, citiesOf, clauseOptions, createGame, enemiesOf, EXILE_RISE, occupier, occupierTroops, leagueOf, unionBlock, allianceAnswer, relation, isGive, ranking, recruitCost, shieldOffers, tick, treatyRest, treatyBudget, ultimatumAnswer, ultimatumOptions, type Clause } from '../src/sim';
import { canChoose, thirdOf } from '../src/sim';
import { asks } from '../src/sim/pace';
import { defensePower, power } from '../src/sim/ai-diplomacy';

it('Partie', () => {
  const rd = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
  const cha = process.env.CHALLENGE, tag = cha ? challengeDef(cha)!.tag : process.env.TAG ?? 'DEU', s = createGame(buildScenario(rd('modern'), rd('modern-extras')), Number(process.env.SEED ?? 1), { mode: (process.env.WMODE ?? 'modern') as 'modern' }), out: string[] = [];
  let beachTry = 0;
  const p = (s.player = s.countries.findIndex((c) => c.tag === tag)), k = s.countries[p];
  if (cha) startChallenge(s, cha);
  const st0 = (c: number) => s.stats[c].armyStrength;
  let n: Record<string, number> = {}, idle = 0;
  const do_ = (c: Parameters<typeof applyCommand>[2]) => { const ok = applyCommand(s, p, c); if (ok) n['b:' + c.t] = (n['b:' + c.t] ?? 0) + 1; return ok; };
  const note = () => {
    const st = s.stats[p], foes = enemiesOf(s, p);
      const amb = s.ambition ? `${s.ambition.id} ${ambitionProgress(s).have}/${ambitionProgress(s).goal}` : '-';
      out.push(`Jahr ${s.day / 365}: Platz ${ranking(s).findIndex((x) => (typeof x === 'number' ? x : (x as { id: number }).id) === p) + 1}, ${st.cells} Felder, Eink. ${st.income.toFixed(2)} Unterh. ${st.upkeep.toFixed(2)} Gold ${Math.round(k.treasury)} (${Math.round(k.treasury / Math.max(0.01, st.income))} Tage), Stab ${Math.round(k.stab ?? 60)} müde ${(k.weary ?? 0).toFixed(2)} Bedr. ${Math.round(k.threat)}, Kriege ${foes.length}, ruhige Tage ${idle}, Ziel ${amb}, Vorteile ${k.perks ?? '-'}, Kräfte ${Object.values(s.factions?.mood ?? {}).join('/')}${leagueOf(s, p) ? `, Bund ${leagueOf(s, p)!.members.map((m) => s.countries[m].tag + (m === p ? '' : `:${relation(s, p, m)}${unionBlock(s, p, m)}`)).join('+')} ${Math.round(leagueOf(s, p)!.coh)}` : ''}\n   ${JSON.stringify(n)}`);
      n = {}; idle = 0;
  };
  if (process.env.ASKS) s.settings.asks = Number(process.env.ASKS) as 0;
  const askDays: number[] = [], askWhat: [number, string][] = [];
  for (let d = 1; d <= 365 * Number(process.env.YEARS ?? 6) && (k.alive || s.exile || d === 1) && !(cha && s.result); d++) {
    if (process.env.EXILE && d === 30) { const foe = s.countries.findIndex((c) => c.tag === process.env.EXILE); for (const i of s.landCells) if (s.owner[i] === p) s.owner[i] = foe; s.ownerVersion++; }
    tick(s); if (process.env.PACE && s.asked === s.day) { askDays.push(s.day); const w = s.events.filter((e) => asks(e, p, s)).map((e) => e.type + ('how' in e ? ':' + e.how : '')).join('+'); askWhat.push([s.day, w]); }
    if (cha && d % 180 === 0) out.push(`  Tag ${d}: ${JSON.stringify(goalProgress(s))}`);
    if (s.exile) {
      const e = s.exile, foe = occupier(s, p).id;
      if (d % 30 === 0) out.push(`  Exil Tag ${d}: Rückhalt ${e.support.toFixed(0)}, Waffen ${e.arms}, Gold ${k.treasury.toFixed(0)}, Truppen ${occupierTroops(s).toFixed(0)}, Kriege ${foe >= 0 ? enemiesOf(s, foe).length : '-'}`);
      if (e.support >= 95 || (e.support >= EXILE_RISE && foe >= 0 && enemiesOf(s, foe).length)) applyCommand(s, p, { t: 'exile', act: 'rise' });
      else applyCommand(s, p, { t: 'exile', act: e.arms < 2 && e.support > 40 ? 'arms' : 'cells' }) || applyCommand(s, p, { t: 'exile', act: 'appeal' });
      if (!s.exile) out.push(`  Aufstand an Tag ${d}`);
      continue;
    }
    let hit = false;
    for (const e of s.events) if (e.type === 'war' && (e.a === p || e.b === p)) { const o = e.a === p ? e.b : e.a; out.push(`  Tag ${s.day}: Krieg ${e.a === p ? 'gegen' : 'von'} ${s.countries[o].tag}, Heere ${Math.round(st0(p) / 1000)}k zu ${Math.round(st0(o) / 1000)}k, Beziehung ${relation(s, p, o)}, Felder ${s.stats[p].cells}`); }
    for (const e of s.events) if (e.type === 'cityTaken' && e.from === p && s.cities![e.city].pop > 800) out.push(`  Tag ${s.day}: verloren ${s.cities![e.city].de} an ${s.countries[e.by].tag}`);
    for (const e of s.events) if (e.type === 'plot' || (e.type === 'coalition' && e.against === p)) out.push(`  Tag ${s.day}: Koalition ${e.type === 'plot' ? e.what : 'greift an'} ${s.countries[e.country].tag}`);
    for (const e of s.events) if (e.type === 'wedge' && (e.how === 'out' || e.how === 'fail')) out.push(`  Tag ${s.day}: Mehrfrontenkrieg ${e.by} ${e.how === 'out' ? 'gelungen' : 'gescheitert'} ${s.countries[e.foe].tag}`);
    for (const e of s.events) if (e.type === 'fame') out.push(`  Tag ${s.day}: Beiname ${e.id} Stufe ${e.lvl} ${JSON.stringify(s.fame!.p)}`);
    for (const e of s.events as unknown as Record<string, unknown>[]) if ((Object.values(e).includes(p) || e.type === 'demand' || e.type === 'warAim') && !['trade', 'relationsImproved'].includes(e.type as string)) { const q = e.type + (e.type === 'warAim' ? ':' + e.id : '') + (e.phase || e.how || e.what ? ':' + (e.phase ?? e.how ?? e.what) + (e.type === 'era' ? `:${e.id}:${e.place}` : '') : ''); n[q] = (n[q] ?? 0) + 1; hit = true; if (e.type === 'warAim') out.push(`  Tag ${s.day}: Kriegsziel ${e.id} gegen ${s.countries[e.foe as number].tag} ${e.how}`); }
    for (const e of s.events) if (e.type === 'space') out.push(`  Tag ${d}: All ${e.how} ${e.stage}`);
    for (const e of s.events) if (e.type === 'firm' && !['open', 'ask'].includes(e.how)) out.push(`  Tag ${d}: Firma ${e.how} ${e.kind} ${e.name} ${e.gold?.toFixed(1) ?? ''}`);
    for (const e of s.events) if (e.type === 'deputy') out.push(`  Tag ${d}: Minister ${e.topic} ${e.act} ${e.what ?? ''}`);
    for (const e of s.events) if (e.type === 'scheme') out.push(`  Tag ${d}: Kriegsplan ${e.how} ${e.id ?? ''} gegen ${s.countries[e.foe].tag}, Verdacht ${Math.round(s.scheme?.sus ?? 0)}, Felder ${s.stats[p].cells}, Gold ${s.countries[p].treasury.toFixed(0)}`);
    for (const e of s.events) if (e.type === 'strait') out.push(`  Tag ${d}: Meerenge ${e.id} ${e.how} ${s.countries[e.by]?.tag ?? ''}, Zoll ${(s.stats[p].toll ?? 0).toFixed(2)}, Verlust ${((s.straits?.loss?.[p] ?? 0) * 100).toFixed(1)} %`);
    for (const e of s.events) if (e.type === 'road') out.push(`  Tag ${d}: Route ${e.how} ${s.countries[e.c].tag} ${s.road ? `${roadOpen(s)}/${s.road.built}/${s.road.path.length} ${s.road.path.map((x) => s.countries[x].tag).join('-')} bringt ${roadGold(s).toFixed(2)} von ${s.stats[p].income.toFixed(2)}` : ''}`);
    for (const e of s.events) if (e.type === 'beach') out.push(`  Tag ${d}: Landung ${e.how} gegen ${s.countries[e.foe].tag}, ${s.beach?.ids?.length ?? 0} Armeen, Wache ${Math.round(beachGuard(s, e.cell) / 1000)}k, Felder ${s.stats[p].cells}`);
    for (const e of s.events) if (e.type === 'polar') out.push(`  Tag ${d}: Pol ${e.how} ${s.countries[e.foe].tag} ${s.polar ? `${Math.round(s.polar.at)} gegen ${Math.round(s.polar.foeAt)}, Vorräte ${Math.round(s.polar.food)}, Kräfte ${Math.round(s.polar.team)} ${s.polar.card ?? ''}` : ''}`);
    for (const e of s.events) if (e.type === 'ring') out.push(`  Tag ${d}: Ring ${e.how} ${s.countries[e.foe].tag} ${e.by === undefined ? '' : s.countries[e.by].tag} ${s.ring ? `Stärke ${Math.round(ringOdds(s) * 100)} %, offen ${ringOpen(s).map((c) => s.countries[c].tag + ':' + ringWant(s, c)).join(' ')}` : ''}`);
    for (const e of s.events) if (e.type === 'frost') out.push(`  Tag ${d}: Winter ${e.how} ${e.id ?? ''} eigen ${Math.round(e.own ?? 0)} Gegner ${Math.round(e.foe ?? 0)} Kriege ${s.wars.filter((w) => w.a === p || w.b === p).length}`);
    for (const e of s.events) if (e.type === 'found') out.push(`  Tag ${d}: Stadt ${e.how} ${s.cities![e.city].de} ${s.cities![e.city].site ?? ''}, Eink. ${s.stats[p].income.toFixed(2)}, Plätze ${foundSites(s).map((x) => x.kind).join('/')}`);
    for (const e of s.events) if (e.type === 'wall') out.push(`  Tag ${d}: Grenze ${s.countries[e.foe].tag} ${e.how} ${e.id ?? ''} (${s.walls?.map((w) => `${s.countries[w.foe].tag} ${w.cells.length}/${w.full} ${Math.round(w.hurt)}`).join(', ')})`);
    for (const e of s.events) if (e.type === 'base') out.push(`  Tag ${d}: Stützpunkt ${e.how} ${s.cities![e.city].de} (${s.countries[e.host].tag}), Miete ${baseRent(s).toFixed(2)}`);
    if (!hit) idle++;
    if (d % 5) continue;
    const st = s.stats[p], foes = enemiesOf(s, p);
    if (s.era && !s.era.focus && s.day - s.era.from > 200) do_({ t: 'eraFocus', id: ((process.env.FOCUS ?? 'works').split(',')[s.era.n - 1] ?? 'lore') as 'works' });
    if (s.factions?.demand && !s.factions.demand.yes) do_({ t: 'demand', yes: process.env.DEMAND !== 'no' });
    if (s.dilemma) { const q = s.dilemma.kind, x = thirdOf(q), open = canChoose(s, 2); if (x) out.push(`  Tag ${s.day}: dritter Weg ${q} ${open ? 'offen' : 'zu'} ${JSON.stringify(x.need)}`); if (!(open && process.env.THIRD !== '0' && do_({ t: 'dilemma', opt: 2 }))) do_({ t: 'dilemma', opt: s.day % 2 }); else n.dritter = (n.dritter ?? 0) + 1; }
    if (s.plot && process.env.PLOT !== 'no') { for (const act of (process.env.PLOT ?? 'calm,fort,buy').split(',') as 'calm'[]) if (s.plot && do_({ t: 'plot', act })) out.push(`  Tag ${s.day}: Verschwörung ${s.plot?.members.map((m) => s.countries[m].tag).join(' ')} → ${act}, Bedrohung ${Math.round(k.threat)}`); }
    if (needOpen(s)) { out.push(`  Tag ${s.day}: Stunde der Not, Heimat ${Math.round(homeShare(s) * 100)} %, Gegner ${s.countries[s.need!.foe].tag}`); if (process.env.NEED !== 'no') do_({ t: 'need', id: (process.env.NEED ?? 'levy') as 'levy' }); else delete s.need; }
    if (captureOpen(s)) { out.push(`  Tag ${s.day}: Stadt ${s.cities![s.capture!.city].de} gefallen, Beute ${plunderGold(s).toFixed(1)}`); if (!do_({ t: 'capture', id: (process.env.CAPTURE ?? 'arms') as 'arms' })) do_({ t: 'capture', id: 'none' }); }
    if (clashOpen(s)) { const x = clashSides(s, s.clash!.cell, s.clash!.foe), act = (process.env.CLASH ?? 'reserve') as 'reserve'; out.push(`  Tag ${s.day}: Schlacht ${Math.round(x.own / 1000)}k gegen ${Math.round(x.their / 1000)}k (${s.countries[s.clash!.foe].tag}), Flanke ${Math.round(flankChance(s) * 100)} %`); if (!do_({ t: 'clash', act })) do_({ t: 'clash', act: 'go' }); }
    if (process.env.CAB !== 'no' && affairOpen(s)) { out.push(`  Tag ${s.day}: Affäre (${s.cabinet!.affair!.post})`); do_({ t: 'affair', act: 'back' }); }
    if (process.env.CAB !== 'no' && openPost(s)) { const x = candidates(s, openPost(s)!)[0]; out.push(`  Tag ${s.day}: Kabinett ${openPost(s)} → ${x.id}`); do_({ t: 'hire', id: x.id }); }
    if (raceRival(s) >= 0) { out.push(`  Tag ${s.day}: Wettlauf mit ${s.countries[raceRival(s)].tag}`); if (!do_({ t: 'race', act: 'push' })) do_({ t: 'race', act: 'none' }); }
    if (openingDue(s)) { out.push(`  Tag ${s.day}: Weltwunder ${s.opening!.id} eingeweiht`); do_({ t: 'opening', id: 'people' }); }
    if (afterOpen(s)) { const x = s.aftermath!; out.push(`  Tag ${s.day}: Kriegsbericht ${s.countries[x.foe].tag} ${afterOutcome(x)} ${x.days} Tage, ${x.won}:${x.lost}, Felder ${x.cells}, Verluste ${Math.round(x.mine)}/${Math.round(x.theirs)}`); for (const id of ['parade', 'memorial', 'none'] as const) if (do_({ t: 'aftermath', id })) break; }
    { const foe = aimAsk(s); if (foe >= 0) { const o = aimOptions(s, foe), w = (process.env.AIM ?? 'land,hold,army,capital').split(',').find((x) => o.includes(x as 'land')); do_({ t: 'warAim', foe, id: (w ?? 'none') as 'land' }); } }
    if (process.env.LEAGUE) {
      // Diplomat: Nachbarn umwerben, Bund gründen, füllen, vereinigen
      const l = leagueOf(s, p), nb = [...st.neighbors].filter((x) => s.countries[x].overlord < 0 && !atWar(s, p, x));
      if (!l) { for (const x of nb) if (allianceAnswer(s, x, p).ok) do_({ t: 'proposeAlliance', target: x }); do_({ t: 'league', focus: 'trade' }); }
      else { do_({ t: 'leagueFund' }); for (const x of l.members) if (x !== p) do_({ t: 'unite', target: x }); for (const x of nb) do_({ t: 'leagueInvite', target: x }); }
      const aim = [...new Set([...(l?.members ?? []), ...nb])].filter((x) => x !== p && relation(s, p, x) < 80).sort((a, b) => s.stats[a].cells - s.stats[b].cells)[0];
      if (aim !== undefined) do_({ t: 'improveRelations', target: aim });
    }
    if (process.env.SHIELD) { do_({ t: 'neutral', on: true }); for (const o of shieldOffers(s, p)) if (o.why === 'ok') do_({ t: 'protect', target: o.id }); }
    if (s.ambitionOffer?.length) do_({ t: 'ambition', id: s.ambitionOffer[0] });
    if ((k.occ ?? 'normal') !== 'settle') do_({ t: 'occ', id: 'settle' });
    if (s.crisis?.kind === 'climate') do_({ t: 'aid', level: 1 });
    if (!k.research) for (const x of TECHS) if (do_({ t: 'research', id: x.id })) break;
    if (canRally(s, p) && (k.weary ?? 0) > 0.3) do_({ t: 'rally' });
    // Wer nur noch Gold für eine Vereinigung braucht, spart
    if (process.env.LEAGUE && leagueOf(s, p)?.members.some((m) => unionBlock(s, p, m) === 'gold')) { if (d % 365 === 0) note(); continue; }
    const want = foes.length ? 1.0 : 0.6;
    while (st.upkeep < want * st.income && k.treasury > 2 * recruitCost(s, p) && do_({ t: 'recruit' }));
    if (process.env.SCHEME) {
      const x = s.scheme, want = process.env.SCHEME.split(','), max = Number(process.env.SUS ?? 50);
      if (!x && !foes.length) { const nb = process.env.FOE ? s.countries.findIndex((q) => q.tag === process.env.FOE && schemeBlock(s, q.id) === '') : s.stats[p].neighbors.filter((n) => schemeBlock(s, n) === '' && defensePower(s, n) < 1.3 * power(s, p)).sort((a, b) => s.stats[b].cells - s.stats[a].cells)[0]; if (nb !== undefined && nb >= 0) do_({ t: 'scheme', foe: nb }); }
      else if (x && !x.hit && !x.doing) {
        const next = want.find((i) => !x.done.includes(i as 'scout') && !['help', 'out'].includes(prepBlock(s, i as 'scout'))) as 'scout' | undefined;
        if (next) do_({ t: 'prep', id: !x.out && x.sus + prepSus(s, next) > max && prepBlock(s, 'hide') === '' && x.sus > 20 ? 'hide' : next });
        else if (!foes.length && d >= 150) do_({ t: 'declareWar', target: x.foe });
      }
    }
    // Festgefahrene Kriege beenden, sobald der Gegner will
    for (const e of foes) if (s.day - findWar(s, p, e)!.start > 240 && aiAcceptsPeace(s, e, p)) do_({ t: 'offerPeace', target: e });
    if (!process.env.FOE && canInvest(s, p) && !foes.length) do_({ t: 'invest' });
    if (!process.env.FOE) for (const i of citiesOf(s, p)) for (const b of BUILDINGS) if (buildBlock(s, p, i, b) === '') do_({ t: 'city', city: i, b });
    if (!process.env.FOE && !k.building) for (const x of PROJECTS) if (do_({ t: 'build', project: x })) break;
    const ids = s.armies.filter((a) => a.owner === p && !a.auto).map((a) => a.id);
    { const free = s.beach?.ids && !s.beach.hit ? ids.filter((x) => !s.beach!.ids!.includes(x)) : ids; if (foes.length && free.length) do_({ t: 'auto', ids: free, on: true }); }
    for (const e of foes) {
      if (d % 30 || treatyBudget(s, p, e) < 30) continue;
      const list: Clause[] = [];
      for (const c of clauseOptions(s, p, e).filter((c) => !isGive(c))) if (treatyRest(s, p, e, [...list, c]) >= 0) list.push(c);
      do_({ t: 'treaty', target: e, list });
    }
    if (process.env.TARGETS && !foes.length && d % 30 === 0) {
      const x = process.env.TARGETS.split(',').map((q) => s.countries.findIndex((c) => c.tag === q)).filter((q) => canDeclareWar(s, p, q)).sort((a, b) => defensePower(s, a) - defensePower(s, b))[0];
      if (x !== undefined && s.stats[p].armyStrength > 0.7 * s.stats[x].armyStrength) do_({ t: 'declareWar', target: x });
    }
    if (!process.env.FOE && !process.env.TARGETS && !process.env.LEAGUE && !foes.length && d % 60 === 0 && k.threat < 35 && (k.weary ?? 0) < 0.2) {
      const nb = st.neighbors.filter((x) => canDeclareWar(s, p, x)).sort((a, b) => defensePower(s, a) - defensePower(s, b))[0];
      if (nb !== undefined) {
        const u = ultimatumOptions(s, p, nb).find((c) => ultimatumAnswer(s, p, nb, c).ok);
        if (!(u && do_({ t: 'ultimatum', target: nb, what: u })) && defensePower(s, nb) < 0.6 * power(s, p) && !atWar(s, p, nb)) do_({ t: 'declareWar', target: nb });
      }
    }
    for (const e of s.events) if (e.type === 'cold' && e.how !== 'case') out.push(`  Tag ${d}: Kalter Krieg ${e.how}`);
    if (s.cold && process.env.COLD) do_({ t: 'cold', act: process.env.COLD as 'talk' });
    if (crisisOpen(s)) { const act = (['mediate', 'loyal', 'none'] as const).find((a) => a === 'none' || !crisisBlock(s, a))!; out.push(`  Tag ${d}: Krise bei ${Math.round(s.cold!.heat)} → ${act} ${do_({ t: 'brink', act })}`); }
    if (pinchOpen(s)) { const act = (['back', 'route', 'wait'] as const).find((a) => !pinchBlock(s, a))!; out.push(`  Tag ${d}: Handelssperre von ${s.countries[s.pinch!.by].tag}, −${Math.round(s.pinch!.loss * 100)} % → ${act} ${do_({ t: 'pinch', act })}`); }
    if (s.wedge && !s.wedge.act && process.env.WEDGE !== 'no') {
      const w = s.wedge, act = (process.env.WEDGE as 'buy') ?? (['buy', 'rumor', 'blow'] as const).find((a) => !wedgeBlock(s, a))!;
      out.push(`  Tag ${d}: Mehrfrontenkrieg, ${foes.length} Gegner, ${s.countries[w.foe].tag} an der Seite von ${s.countries[w.lead].tag}, Gold ${wedgeCost(s, 'buy').toFixed(0)} von ${k.treasury.toFixed(0)}, Gerücht ${rumorChance(s)}, Schlachten ${blowNeed(s)} → ${act} ${do_({ t: 'wedge', act })}`);
    }
    if (process.env.REST && !foes.length && d % 30 === 0) { const own = s.armies.filter((a) => a.owner === p); do_({ t: 'rest', on: true, ids: own.filter((_, i) => process.env.REST === '1' || i % 2).map((a) => a.id) }); if (process.env.REST === '3' && restLure(s) >= 0) do_({ t: 'rest', on: false }); }
    if (convoyOpen(s)) {
      const x = s.convoy!, best = x.side === 'own' ? (['direct', 'detour', 'escort', 'home'] as const).filter((a) => !convoyBlock(s, a)).sort((a, b) => convoyPay(s, b) * (1 - convoyRisk(s, b)) - convoyPay(s, a) * (1 - convoyRisk(s, a)))[0] : (`lane${laneOdds(s).indexOf(Math.max(...laneOdds(s)))}` as 'lane0');
      out.push(`  Tag ${d}: Geleitzug ${x.side} ${s.countries[x.foe].tag}, Wert ${x.gold.toFixed(1)}, Flotten ${convoyFleets(s)}, Gefahr ${convoyRisk(s).toFixed(2)} → ${best} ${do_({ t: 'convoy', act: best })}`);
    }
    for (const e of s.events) if (e.type === 'convoy' && e.by && e.how !== 'sail') out.push(`  Tag ${s.day}: Geleitzug ${e.by} ${e.how} ${(e.gold ?? 0).toFixed(1)}`);
    if (bubbleOn(s)) {
      const x = s.bubble!;
      if (!x.parts && !x.back && !bubbleBlock(s, 'buy') && process.env.BUBBLE !== 'no' && d % 5 === 0 && s.day - x.from < 60) out.push(`  Tag ${d}: Börse ${x.idea} gekauft bei ${x.price.toFixed(2)} ${do_({ t: 'bubble', act: 'buy' })}`);
      if (x.parts && bubbleSigns(s) >= Number(process.env.BUBBLE ?? 2)) out.push(`  Tag ${d}: Börse verkauft bei ${x.price.toFixed(2)}, ${x.crash - s.day} Tage vor dem Einbruch ${do_({ t: 'bubble', act: 'sell' })}`);
    }
    for (const e of s.events) if (e.type === 'bubble' && (e.how === 'start' || e.how.startsWith('crash'))) out.push(`  Tag ${s.day}: Börse ${e.how} ${e.idea} ${(e.gold ?? 0).toFixed(1)}`);
    { const a = loreDue(s); if (a) { const pick = loreChoices(a)[0]; out.push(`  Tag ${d}: Tradition ${JSON.stringify(a.hon)} ${loreChoices(a)} → ${pick} ${do_({ t: 'lore', id: a.id, pick })}`); } }
    if (fallenOpen(s)) { const act = (['raise', 'oath', 'mourn'] as const).find((x) => !fallenBlock(s, x))!; out.push(`  Tag ${d}: Tradition untergegangen → ${act} ${do_({ t: 'fallen', act })}`); }
    if (campaignOn(s) && s.vote!.on - s.day === 40) { const q = poll(s).toFixed(1), acts: string[] = []; if (process.env.VOTE !== 'no') { for (const f of ['people', 'trade', 'army', 'science'] as const) if (do_({ t: 'campaign', act: 'promise', f })) { acts.push('promise ' + f); break; } for (const act of ['gifts', 'tour', 'flag'] as const) if (do_({ t: 'campaign', act })) acts.push(act); } out.push(`  Tag ${d}: Wahlkampf ${q} → ${poll(s).toFixed(1)} ${acts} ${JSON.stringify(s.factions!.mood)} Bilanz ${JSON.stringify(record(s))}`); }
    for (const e of s.events) if (e.type === 'vote' && e.how !== 'start') out.push(`  Tag ${d}: Wahl ${e.how} ${e.v}`);
    if (firmOpen(s) && process.env.FIRM !== 'no' && s.firmAsk!.until - s.day < 20) {
      const q = s.firmAsk!, f = s.firms?.[q.i];
      const order = q.how === 'found' ? ['found'] : q.how === 'bid' ? [process.env.FIRM === 'sell' ? 'sell' : 'no'] : q.how === 'slump' ? ['bail', 'merge', 'cut'] : process.env.FIRM === 'cash' ? ['cash'] : process.env.FIRM === 'greed' ? ['home', 'branch', 'cash'] : f!.edge < 1 ? ['lab', 'cash'] : ['branch', 'home', 'lab'];
      for (const act of order as 'home'[]) { const v = act === ('branch' as string) ? markets(s, f!)[0] ?? -1 : 0; if (!firmBlock(s, act, v) && do_({ t: 'firm', act, v })) { out.push(`  Tag ${d}: Firmenfrage ${q.how} → ${act}, Firmen ${(s.firms ?? []).map((x) => `${x.kind} ${x.level}/${x.edge}/${x.out.length} ${firmGold(s, x).toFixed(2)}`)} von ${s.stats[p].income.toFixed(2)}`); break; } }
    }
    if (spaceOpen(s) && process.env.SPACE !== 'no') {
      const x = s.space!, max = Number(process.env.SPACE ?? 0.2), was = x.phase, r = launchRisk(s);
      const order = was === 'pad' ? (r > max ? ['joint', 'steal', 'test', 'launch'] : ['launch']) : was === 'wreck' ? ['mourn'] : ['go'];
      for (const act of order as 'go'[]) if (do_({ t: 'space', act })) { out.push(`  Tag ${d}: All ${x.at} ${was} → ${act}, Risiko ${r.toFixed(2)}, Gegner bei ${x.foeAt}`); break; }
    }
    if (process.env.BEACH && d % 5 === 0) { const e = enemiesOf(s, p).find((x) => beachBlock(s, x) === ''); if (e !== undefined && (beachTry) <= d) { beachTry = d + 60; do_({ t: 'beach', act: 'plan', foe: e }); if (s.beach) { out.push(`  Tag ${d}: Strände ${s.beach.spots.map((x) => `${x.cell}/${x.days}T/${Math.round(beachGuard(s, x.cell) / 1000)}k`).join(' ')}`); if (process.env.BEACH === 'feint') do_({ t: 'beach', act: 'feint', at: 1 }); if (!do_({ t: 'beach', act: 'go', big: true })) do_({ t: 'beach', act: 'drop' }); } } }
    if (process.env.RING && d > 200 && d % 5 === 0) { if (!s.ring) { const g = ringGiant(s); if (g >= 0) do_({ t: 'ring', act: 'plan', id: g }); } else if (s.ring.hit === undefined && !s.ring.talk) { const m = ringOpen(s).find((c) => ringAskBlock(s, c) === ''); if (s.ring.due !== undefined || ringOdds(s) > 1.3 || (m === undefined && ringOdds(s) > 0.8 && d % 100 === 0)) do_({ t: 'ring', act: 'strike' }); else if (m !== undefined) do_({ t: 'ring', act: 'ask', id: m }); } }
    if (process.env.POLAR && s.polar) { const q = s.polar, [size, pace, pick] = process.env.POLAR.split(','); if (q.phase === 'offer') { if (!do_({ t: 'polar', act: size as 'big' })) do_({ t: 'polar', act: 'small' }); } else if (q.card) do_({ t: 'polar', act: Number(pick) as 0 }); else if (q.phase === 'pole') do_({ t: 'polar', act: 'station' }); else if (q.phase === 'way') do_({ t: 'polar', act: pace as 'fast' }); }
    if (process.env.FROST && s.frost && !s.frost.pick) { const w = process.env.FROST as 'gear' | 'camp' | 'rush' | 'none'; if (!do_({ t: 'frost', id: w })) do_({ t: 'frost', id: 'none' }); }
    if (process.env.FOUND && d % 10 === 0 && newCityBlock(s) === '') do_({ t: 'found', kind: (process.env.FOUND.split(',') as ('mine' | 'port' | 'heart')[]).find((x) => foundSites(s).some((y) => y.kind === x)) ?? foundSites(s)[0].kind });
    if (process.env.FOUND && s.founded) s.cities!.forEach((c, i) => { if (c.grow !== undefined && !c.charter) do_({ t: 'charter', city: i, id: 'trade' }); });
    if (process.env.ROAD && d % 5 === 0) { if (!s.road && d % 60 === 0) { const far = s.countries.filter((c) => planBlock(s, c.id) === '').sort((a, b) => roadPath(s, p, b.id)!.length - roadPath(s, p, a.id)!.length)[0]; if (far) do_({ t: 'road', act: 'plan', to: far.id }); } if (roadAsk(s) >= 0) do_({ t: 'road', act: (process.env.ROAD as 'gift') }); if (s.road && nextBlock(s) === '') do_({ t: 'road', act: 'build' }); if (s.road && d % 30 === 0 && detour(s)) do_({ t: 'road', act: 'detour' }); if (s.road && nextBlock(s) === 'unwilling') do_({ t: 'improveRelations', target: s.road.path[s.road.built] }); }
    if (process.env.WALLS && d % 30 === 0) for (const n of [...s.stats[p].neighbors].sort((a, b) => relation(s, p, a) - relation(s, p, b))) if (wallBlock(s, n) === '' && relation(s, p, n) < 0 && k.treasury > 1.5 * wallPay(s, 40)) { do_({ t: 'wall', foe: n, id: (process.env.WALLS.split(',') as WallWork[]).find((w) => !wallOf(s, n)?.works.includes(w))! }); break; }
    if (process.env.BASES && d % 30 === 0) for (const h of s.countries) if (baseBlock(s, h.id) === '' && k.treasury > 2 * basePay(s)) { do_({ t: 'base', city: baseCities(s, h.id)[0], on: true }); break; }
    if (process.env.DEPUTY && d === 5) for (const area of ['eco', 'science', 'home', 'army'] as const) do_({ t: 'deputy', area, on: true });
    if (lostOpen(s)) do_({ t: 'lostVote', act: 'coal' });
    if (captiveOpen(s)) {
      const w = captiveOpen(s) as 'own' | 'foe', x = s.captives![w]!, act = (w === 'own' ? (['swap', 'pay', 'raid'] as const) : (['sell', 'quiz'] as const)).find((a) => !captiveBlock(s, a))!;
      out.push(`  Tag ${d}: General ${x.gen.name} (${x.gen.xp} Kampftage) ${w === 'own' ? 'verloren an' : 'gefangen aus'} ${s.countries[x.land].tag} → ${act} ${do_({ t: 'captive', act })}`);
    }
    if (perilOpen(s)) {
      const x = s.peril!, r = reliefFor(s), act = (process.env.PERIL as 'watch') ?? (['relief', 'watch', 'clear'] as const).find((a) => !perilBlock(s, a) && (a !== 'relief' || r.days <= 10))!;
      out.push(`  Tag ${d}: Gefahr ${s.cities![x.city].de}, ${Math.round(perilMen(s) / 1000)}k aus ${s.countries[x.foe].tag}, Entsatz ${r.ids.length} in ${r.days} Tagen → ${act} ${do_({ t: 'peril', act })}`);
    }
    if (loomFoe(s) >= 0 && process.env.LOOM !== 'off') {
      const f = s.countries[loomFoe(s)].tag, can = (['call', 'show', 'buy'] as const).filter((a) => !loomBlock(s, a)), act = (process.env.LOOM as 'buy') || (can.find((a) => loomHolds(s, a)) ?? can[0] ?? 'none');
      out.push(`  Tag ${d}: Aufmarsch von ${f}, möglich ${can.map((a) => a + (loomHolds(s, a) ? '!' : '?')).join(' ') || '-'} → ${act} ${do_({ t: 'loom', act })}`);
    }
    if (process.env.DUMP && d >= Number(process.env.DUMP) && d % 10 === 0 && d < Number(process.env.DUMP) + 120) out.push(`  DUMP ${d}: warten ${s.armies.filter((a) => a.owner === p && (a.wait ?? 0) > s.day).length} müde ${s.armies.filter((a) => a.owner === p && a.morale < 0.6).length} laufend ${s.armies.filter((a) => a.owner === p && a.next >= 0).length} Kessel ${s.armies.filter((a) => a.owner === p && a.cut).length} gesamt ${s.armies.filter((a) => a.owner === p).length} Kampf ${s.armies.filter((a) => a.owner === p && a.battle).length} Orte ${JSON.stringify(Object.entries(s.armies.filter((a) => a.owner === p).reduce((n: Record<string, number>, a) => { const q = s.countries[s.owner[a.cell]]?.tag ?? '-'; n[q] = (n[q] ?? 0) + 1; return n; }, {})))} ${Math.round(k.manpower / 1000)}k Gold ${Math.round(k.treasury)} ` + s.armies.filter((a) => a.owner === p || atWar(s, p, a.owner)).map((a) => `${s.countries[a.owner].tag}${Math.round(a.strength / 1000)}@${a.cell % s.W},${Math.floor(a.cell / s.W)}${a.auto ? 'A' : ''}${a.next >= 0 ? '>' : ''}${a.battle ? 'x' : ''}${a.retreating ? 'r' : ''}${a.cut ? 'c' + a.cut : ''}${a.stance ?? ''}${s.owner[a.cell] === p ? '' : 'f'}`).join(' '));
    if (d % 365 === 0) note();
  }
  out.push(`Epochen: Erbe ${s.era?.legacy ?? '-'}, Titel ${JSON.stringify(s.era?.titles)}`);
  if (cha) out.push(`${cha}: ${JSON.stringify(s.result)} Sterne ${challengeStars(s)}`);
  out.push(k.alive ? 'lebt' : `untergegangen an Tag ${s.day}`);
  if (process.env.PACE) { const cnt: Record<string, number> = {}, pair: Record<string, number> = {}; askWhat.forEach(([d, w], i) => { cnt[w] = (cnt[w] ?? 0) + 1; const q = askWhat[i - 1]; if (q && d - q[0] < 5) { const k = q[1] + ' > ' + w; pair[k] = (pair[k] ?? 0) + 1; } }); const top = (o: Record<string, number>) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 24).map(([k, v]) => k + ' ' + v).join(', '); out.push('Arten: ' + top(cnt)); out.push('Eng: ' + top(pair)); }
  if (process.env.PACE) { const g = askDays.map((x, i) => x - (askDays[i - 1] ?? 0)), y = (n: number) => askDays.filter((x) => Math.ceil(x / 365) === n).length; out.push(`Fragen je Jahr ${Array.from({ length: Math.ceil(s.day / 365) }, (_, i) => y(i + 1)).join(' ')}; Abstände: längster ${Math.max(...g)}, unter 5 Tagen ${g.filter((x) => x < 5).length}, über 60 Tage ${g.filter((x) => x > 60).length} von ${g.length}`); }
  fs.writeFileSync(`play-${tag}${process.env.OUT ?? ""}.txt`, out.join('\n') + '\n');
}, 600000);
