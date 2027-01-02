// Zufallsbefehle (nicht Teil der normalen Tests): npx vitest run --mode balance tools/fuzz.test.ts
// Ein Spieler drückt drei Jahre lang wild Knöpfe; nichts darf werfen, nichts darf kaputtgehen.
import fs from 'node:fs';
import { it } from 'vitest';
import { buildScenario } from '../src/data/scenario';
import { vassalize } from '../src/sim/actions';
import { updateGeography, updateStats } from '../src/sim/state';
import { ringOpen, candidates, enemiesOf, openPost, OCC_IDS, LEAGUE_FOCUS, OP_IDS, STANCE_IDS, applyCommand, citiesOf, clauseOptions, ultimatumOptions, createGame, loadGame, saveGame, tick, BUILDINGS, COURSE_IDS, MOTIONS, PROJECTS, SPY_OPS, TECHS, UNIT_KINDS, WONDERS, type Command, type StrikeKind } from '../src/sim';

it('Zufallsbefehle', () => {
  const read = (f: string) => JSON.parse(fs.readFileSync(`public/data/${f}.json`, 'utf8'));
  const scn = buildScenario(read('modern'), read('modern-extras'));
  const out: string[] = [];
  const all: [number, string][] = [[21, 'DEU'], [22, 'BRA'], [23, 'LUX'], [24, 'IND']], one = process.env.TAG; // einzeln, um mehrere Läufe zu verteilen; auch andere Länder
  for (const [seed, tag] of one ? [all.find((x) => x[1] === one) ?? [Number(process.env.SEED ?? 25), one] as [number, string]] : all) {
    let s = createGame(scn, seed, { aiAggression: 1.6 });
    const p = (s.player = s.countries.findIndex((c) => c.tag === tag));
    let r = seed * 7919;
    const rnd = (n: number) => { r = (r * 1103515245 + 12345) % 2147483648; return (r >> 9) % n; }; // die unteren Bits wiederholen sich zu schnell
    let ok = 0;
    const used: Record<string, number> = {};
    for (let d = 0; d < 365 * Number(process.env.YEARS ?? 3); d++) {
      for (let k = 0; k < 3; k++) {
        const nb = s.stats[p].neighbors;
        const target = nb.length && rnd(3) ? nb[rnd(nb.length)] : rnd(s.countries.length);
        const own = s.armies.filter((a) => a.owner === p);
        const army = own.length ? own[rnd(own.length)] : null;
        const res = rnd(4) as 0 | 1 | 2 | 3, kind = (['air', 'missile', 'nuke'] as StrikeKind[])[rnd(3)], mine = citiesOf(s, p);
        // Ab und zu Geld schenken, damit auch teure Befehle durchkommen
        if (d % 60 === 0 && k === 0) s.countries[p].treasury += s.stats[p].income * 100;
        // Jede zweite Eingabe beantwortet eine Karte oder nutzt eine der neueren Regeln
        const one = <T>(...l: T[]): T => l[rnd(l.length)], gen = own.find((a) => a.gen);
        const late = [
          { t: 'affair', act: one('back', 'drop', 'hush') }, { t: 'aftermath', id: one('parade', 'memorial', 'home', 'lessons', 'none') }, { t: 'answer', id: one('none', 'spend', 'close', 'build', 'labs', 'raid', 'share', 'feast', 'relief', 'drill', 'convoy') },
          { t: 'answerLeague', yes: !rnd(2) }, { t: 'answerPlea', help: !rnd(2) }, { t: 'answerYield', yes: !rnd(2) }, { t: 'borrow', target, size: rnd(3) }, { t: 'lend', target, size: rnd(3) }, { t: one('repay', 'default', 'forgive'), target },
          { t: 'capture', id: one('plunder', 'mercy', 'arms', 'none') }, { t: 'caught', act: one('ransom', 'deny', 'free') }, { t: 'refill', mode: one('all', 'half', 'none') }, { t: 'rest', on: one(true, false) }, { t: 'rouse' }, { t: 'muster', on: one(true, false) }, { t: 'hush', key: one('target', 'x', '') }, { t: 'sue', target, kind: one('land', 'gold', 'arms') }, { t: 'standing', mode: (['near', 'guard', 'attack'] as const)[rnd(3)] }, { t: 'polar', act: one('big', 'small', 'no', 'steady', 'fast', 0, 1, 0, 1, 'station', 'mine', 'treaty') }, { t: 'ring', act: one('plan', 'ask', 'ask', 'ask', 'strike', 'drop'), id: s.ring && rnd(2) ? ringOpen(s)[0] ?? target : target }, { t: 'frost', id: one('gear', 'camp', 'rush', 'none') }, { t: 'found', kind: one('mine', 'port', 'heart') }, { t: 'charter', city: s.cities!.length - 1, id: one('trade', 'science', 'fortress') }, { t: 'seat', city: rnd(s.cities!.length) }, { t: 'beach', act: 'plan', foe: target }, { t: 'beach', act: 'aim', at: rnd(4) }, { t: 'beach', act: 'feint', at: rnd(5) - 1 }, { t: 'beach', act: 'go', big: one(true, false) }, { t: 'beach', act: one('go', 'go', 'drop'), big: true }, { t: 'road', act: 'plan', to: rnd(s.countries.length) }, { t: 'road', act: one('build', 'build', 'build', 'detour', 'share', 'gift', 'refuse', 'drop') }, { t: 'wall', foe: one(target, ...s.stats[s.player].neighbors.slice(0, 3)), id: one('bunker', 'mines', 'guns', 'bunker', 'mines', 'drop') }, { t: 'base', city: rnd(s.cities!.length), on: rnd(4) > 0 }, { t: 'strait', id: one('suez', 'malacca', 'hormuz', 'panama', 'bosporus', 'gibraltar', 'bab', 'sund'), mode: one('free', 'toll', 'high') }, { t: 'bar', id: one('suez', 'malacca', 'bosporus', 'gibraltar'), on: target, yes: one(true, false) }, { t: 'scheme', foe: target }, { t: 'prep', id: one('scout', 'stock', 'ruse', 'cause', 'isolate', 'hide', 'drop') }, { t: 'deputy', area: one('eco', 'science', 'home', 'army'), on: one(true, false, false) }, { t: 'space', act: one('go', 'rush', 'launch', 'launch', 'test', 'steal', 'joint', 'mourn', 'hush', 'halt', 'shut', 'open') }, { t: 'firm', act: one('found', 'home', 'lab', 'cash', 'branch', 'sell', 'half', 'no', 'bail', 'cut', 'merge', 'skip'), v: one(0, 1, 2, 7) }, { t: 'campaign', act: one('tour', 'gifts', 'flag', 'smear', 'promise', 'shut', 'open', 'delay'), f: one('army', 'people', 'trade', 'science') }, { t: 'lostVote', act: one('coal', 'renew', 'defy') }, { t: 'mediate', a: s.wars[0]?.a ?? 0, b: s.wars[0]?.b ?? 1 }, { t: 'talks', act: one('press', 'pay', 'troops', 'sign', 'sign', 'leave'), id: one(s.talks?.a ?? 0, s.talks?.b ?? 1) }, { t: 'talks', act: 'terms', id: one('status', 'split', 'hold') }, { t: 'lore', id: s.armies.find((a) => a.owner === s.player && a.hon)?.id ?? 0, pick: one('guard', 'storm', 'lion', 'cadre') }, { t: 'fallen', act: one('raise', 'oath', 'mourn') }, { t: 'forge', kind: one('inf', 'art', 'tank', 'fleet'), pts: one([2, 1, 1, 1], [3, 2, 0, 0], [0, 0, 3, 2], [9, 0, 0, 0]), name: one(0, 3, 5) }, { t: 'forgeTest', act: one('take', 'fix', 'drop') }, { t: 'convoy', act: one('direct', 'detour', 'escort', 'decoy', 'home', 'lane0', 'lane1', 'lane2', 'split', 'none') }, { t: 'bubble', act: one('buy', 'guard', 'sell', 'half', 'wait') }, { t: 'captive', act: one('pay', 'raid', 'hero', 'sell', 'quiz', 'free', 'swap', 'wait', 'ask') }, { t: 'wedge', act: one('buy', 'rumor', 'blow', 'none') }, { t: 'chance', opt: one(0, 0, 1, -1) }, { t: 'summit', act: 'invite', target }, { t: 'summit', act: 'say', id: one('firm', 'gift', 'yield', 'secret', 'honour') }, { t: 'summit', act: 'ask', id: one('friend', 'peace', 'fund', 'ally') }, { t: 'summit', act: 'leave' }, { t: 'brink', act: one('mediate', 'loyal', 'out', 'none') }, { t: 'cold', act: one('talk', 'arms', 'smear') }, { t: 'squeeze', target, aim: one('repar', 'allies', 'disarm') }, { t: 'squeezeAct', act: one('join', 'join', 'join', 'stop') }, { t: 'squeezeAnswer', id: one('bear', 'aid', 'let', 'buy', 'warn') }, { t: 'pinch', act: one('yield', 'route', 'back', 'wait') }, { t: 'peril', act: one('relief', 'watch', 'clear', 'none') }, { t: 'loom', act: one('buy', 'call', 'show', 'none') }, { t: 'drill', id: one('quiet', 'show', 'joint') }, { t: 'rule', target, id: one('normal', 'tax', 'levy', 'free', 'bind') }, { t: 'clash', act: one('reserve', 'flank', 'pull', 'go') },
          { t: 'demand', yes: !rnd(2) }, { t: 'fire', post: one('eco', 'war', 'dip') }, { t: 'hire', id: openPost(s) ? candidates(s, openPost(s)!)[rnd(3)].id : '' }, { t: 'fleetJob', ids: own.map((a) => a.id), job: one('raid', 'guard', '') },
          { t: 'motto', id: one('work', 'unity', 'guard', 'mind', 'none') }, { t: 'need', id: one('levy', 'world', 'gamble') }, { t: 'opening', id: one('world', 'people', 'toll') }, { t: 'plot', act: one('calm', 'buy', 'fort', 'wait') },
          { t: 'promote', id: gen?.id ?? -1, pick: one('honour', 'attack', 'siege') }, { t: 'race', act: one('push', 'deal', 'sabotage', 'none') }, { t: 'role', city: mine[0] ?? 0, role: one('bulwark', 'market', 'depot', '') }, { t: 'showdown', act: one('raise', 'scout', 'deal', 'yield') },
          { t: 'spyTurn', turn: one('safe', 'stay', 'deep') }, { t: 'stop', ids: own.map((a) => a.id) }, { t: 'subsidize', target }, { t: 'surrender', target }, { t: 'warAim', foe: target, id: one('land', 'capital', 'army', 'hold', 'none') }, { t: 'exile', act: one('appeal', 'cells', 'arms', 'sabotage', 'rise') }, { t: 'cover', target }, { t: 'eraFocus', id: one('power', 'lore', 'works') }, { t: 'plea', target, foe: enemiesOf(s, p)[0] ?? 0 },
        ] as unknown as Command[];
        // Karten und Gespräche der letzten Runden
        const fresh = [
          { t: 'answerWoo', answer: one('yes', 'more', 'no') }, { t: 'feud', act: one('calm', 'arm', 'claim', 'none') }, { t: 'finale', act: one('war', 'pact', 'gold', 'later', 'push', 'pay', 'refuse') },
          { t: 'find' }, { t: 'guest', pick: rnd(3) }, { t: 'hearts', act: one('start', 'push', 'drop', 'calm', 'pay', 'defy', 'join', 'buy', 'waive'), foe: target, city: citiesOf(s, target)[0] ?? 0 },
          { t: 'mail', id: s.mail?.list[0]?.id ?? 0, ans: one('warm', 'cool', 'cheeky') }, { t: 'mate', act: 'ask', target, deal: one('gold', 'promise') }, { t: 'mate', act: one('pay', 'lie') }, { t: 'mine', r: res },
          { t: 'mole', act: 'ask', id: one('hat', 'glass', 'brolly') }, { t: 'mole', act: 'blame', i: rnd(4) }, { t: 'mole', act: 'skip' }, { t: 'nation', id: s.nationOffer?.[rnd(3)] ?? '' }, { t: 'omen', id: one('crown', 'bread', 'sword', 'star', 'clover') },
          { t: 'proxy', act: one('counter', 'cut', 'vow', 'take', 'arms', 'proud', 'none') }, { t: 'saga', opt: rnd(3) }, { t: 'sneak', act: one('soft', 'lure', 'dash') }, { t: 'stray', act: one('feast', 'ban', 'pay', 'none') },
          { t: 'speech', act: 'say', id: one('fire', 'truth', 'hope', 'unity') }, { t: 'speech', act: 'calm', id: one('laugh', 'polite', 'bold') }, { t: 'speech', act: 'skip' }, { t: 'dilemma', opt: rnd(3) },
        ] as unknown as Command[];
        const cmds: Command[] = !rnd(3) ? fresh : rnd(2) ? late : [
          { t: 'research', id: TECHS[rnd(TECHS.length)].id }, { t: 'resBudget', level: rnd(4) }, { t: 'tax', v: rnd(4) - 1 }, { t: 'draft', v: rnd(4) - 1 }, { t: 'course', id: COURSE_IDS[rnd(COURSE_IDS.length)] },
          { t: 'city', city: mine.length && rnd(4) ? mine[rnd(mine.length)] : rnd(900), b: BUILDINGS[rnd(BUILDINGS.length)] }, { t: 'general', id: army?.id ?? -1 }, { t: 'pact', target }, { t: 'deal', target, r: res, sell: rnd(2) === 0 },
          { t: 'cancelTrade', target, r: rnd(5) - 1 }, { t: 'weapon', kind }, { t: 'strike', kind, cell: s.armies.length ? s.armies[rnd(s.armies.length)].cell : 0 }, { t: 'spy', target, op: SPY_OPS[rnd(SPY_OPS.length)] },
          { t: 'vote', yes: rnd(2) === 0 }, { t: 'lobby' }, { t: 'motion', kind: MOTIONS[rnd(MOTIONS.length)], target }, { t: 'wonder', id: WONDERS[rnd(WONDERS.length)].id }, { t: 'swapMission', i: rnd(4) }, { t: 'dilemma', opt: rnd(3) },
          { t: 'recruit', kind: UNIT_KINDS[rnd(UNIT_KINDS.length)] },
          { t: 'declareWar', target }, { t: 'offerPeace', target, terms: (['status', 'vassal', 'gold'] as const)[rnd(3)] },
          { t: 'acceptPeace', target }, { t: 'rejectPeace', target }, { t: 'proposeAlliance', target }, { t: 'breakAlliance', target },
          { t: 'improveRelations', target }, { t: 'independence' }, { t: 'guarantee', target }, { t: 'revokeGuarantee', target },
          { t: 'recruit', mercs: rnd(2) === 0 }, { t: 'invest' }, { t: 'rally' }, { t: 'build', project: PROJECTS[rnd(PROJECTS.length)] },
          { t: 'treaty', target, list: clauseOptions(s, p, target).filter(() => rnd(3) === 0) }, { t: 'ultimatum', target, what: ultimatumOptions(s, p, target)[0] ?? 'city:1' }, { t: 'answerUltimatum', target: s.ultimata?.find((u) => u.to === p)?.from ?? target, yes: rnd(2) === 0 },
          { t: 'ambition', id: s.ambitionOffer?.[rnd(3)] ?? '' }, { t: 'aid', level: rnd(4) }, { t: 'occ', id: OCC_IDS[rnd(4)] }, { t: 'neutral', on: rnd(2) === 0 }, { t: 'league', focus: LEAGUE_FOCUS[rnd(3)] }, { t: 'leagueFocus', focus: LEAGUE_FOCUS[rnd(3)] }, { t: 'leagueInvite', target }, { t: 'leagueJoin', target }, { t: 'leagueFund' }, { t: 'unite', target }, ...(rnd(40) ? [] : [{ t: 'leagueQuit' } as Command]), { t: 'protect', target }, { t: 'unprotect', target }, { t: 'op', op: OP_IDS[rnd(OP_IDS.length)], ids: own.map((a) => a.id), target }, { t: 'stance', ids: own.map((a) => a.id), stance: STANCE_IDS[rnd(STANCE_IDS.length)] },
          { t: 'demandTribute', target }, { t: 'incite', target }, { t: 'answerTribute', target, pay: rnd(2) === 0 }, { t: 'annex', target },
          ...(army ? [{ t: 'move', ids: [army.id], cell: s.landCells[rnd(s.landCells.length)] } as Command, { t: 'auto', ids: [army.id], on: true } as Command,
            { t: 'split', id: army.id } as Command, { t: 'merge', ids: own.slice(0, 2).map((a) => a.id) } as Command, { t: 'disband', id: army.id } as Command] : []),
        ];
        const cmd = cmds[rnd(cmds.length)];
        if (cmd.t === 'declareWar' && rnd(6)) continue; // sonst ist das Land nach wenigen Monaten weg
        try { if (applyCommand(s, p, cmd)) { ok++; used[cmd.t] = (used[cmd.t] ?? 0) + 1; } } catch (e) { out.push(`${tag} Tag ${s.day}: Befehl ${JSON.stringify(cmd)} wirft ${(e as Error).message}`); }
      }
      // Karten, die selten offen sind: jeden Tag ein Versuch mit jeder
      const one = <T>(...l: T[]): T => l[rnd(l.length)];
      const cards = [
          { t: 'yoke', act: one('keep', 'buy', 'hide', 'tear', 'lull', 'low', 'dare', 'pay', 'stand') }, { t: 'jab', tone: one('joke', 'firm', 'cool') }, { t: 'warbond', act: one('full', 'half', 'late', 'none') },
          { t: 'liege', act: one('bow', 'trick', 'refuse', 'friend', 'own', 'rise', 'talk', 'wait') }, { t: 'ladder', act: one('feast', 'fund', 'brains', 'near', 'far', 'no', 'pay', 'silly', 'dodge') },
          { t: 'dry', act: one('rest', 'home', 'bond', 'loan', 'tax', 'wait') }, { t: 'fall', act: one('free', 'pass', 'grab', 'help') }, { t: 'cabal', act: one('gold', 'pass', 'dare') }, { t: 'giant', act: one('woo', 'awe', 'wait', 'yield', 'stand') }, { t: 'gavel', act: one('bid', 'pass') },
          // Karten der Runden 150 bis 180
          { t: 'ferry', act: one('fee', 'wave', 'block') }, { t: 'golden', id: one('trade', 'mind', 'build', 'pride', 'later') }, { t: 'coup', act: one('pay', 'medal', 'shuffle', 'watch', 'radio', 'guard', 'deal', 'later') },
          { t: 'upset', act: one('start', 'go', 'drop', 'rush', 'pull', 'dare', 'friend', 'lord', 'free'), foe: rnd(s.countries.length) }, { t: 'joint', city: rnd(900) }, { t: 'pass', id: one('suez', 'malacca', 'gibraltar', 'sund') },
          { t: 'fini', act: one('yes', 'no', 'vice', 'heart', 'wit', 'brave') }, { t: 'voyage', act: one('pack', 'grand', 'no', 'go', 'home', 'show', 'sell'), at: rnd(3) }, { t: 'thief', act: one('hunt', 'no', 'ask', 'go', 'jail', 'hire', 'pay', 'bye'), at: rnd(4) },
          { t: 'gazette', act: one('pick', 'back', 'ok', 'fact', 'loud', 'kind'), at: rnd(3) }, { t: 'judge', act: one('hear', 'a', 'b', 'split', 'take', 'ok'), at: rnd(3) }, { t: 'baron', act: one('guess', 'wait', 'ok'), at: rnd(3) },
          { t: 'broker', act: one('pick', 'low', 'mid', 'pay', 'tea', 'walk', 'no', 'ok'), at: rnd(3) }, { t: 'alien', act: one('hello', 'army', 'fix', 'pal', 'hide', 'keep', 'show', 'give', 'ok') }, { t: 'clock', act: one('yes', 'no', 'ok') },
          { t: 'dragon', act: one('hatch', 'museum', 'ok', 'snack', 'fire', 'water', 'stone', 'raid', 'guard', 'show') }, { t: 'joust', act: one('yes', 'yes', 'no', 'ok', 'spit', 'ram', 'loop') }, { t: 'luck', id: one('purse', 'men', 'trust', 'peers', 'mind', 'build', 'sword', 'wall') },
          { t: 'bazaar' }, { t: 'bazaarFuss', i: rnd(4) }, { t: 'bazaarBid', act: (['sell', 'swap', 'more', 'no'] as const)[rnd(4)] }, ...(s.bazaar?.arts ?? []).slice(0, 2).map((a) => ({ t: 'bazaarSneak' as const, id: a.id })),
          { t: 'storm', act: (['bags', 'mills', 'wait', 'aid', 'big', 'no'] as const)[rnd(6)] },
          { t: 'nextdoor', act: one('take', 'wing', 'home', 'no') },
          { t: 'tide', act: one('peace', 'push', 'no') },
          { t: 'nap', act: one('card', 'gold', 'raid', 'no') },
          { t: 'phoenix', plan: one('sleeves', 'friends', 'home') },
          { t: 'hands', act: one('build', 'gold', 'men', 'later', 'feast') },
          { t: 'last', act: one('shield', 'hills', 'deal') },
          { t: 'kessel', act: (['night', 'hold', 'air', 'flag', 'soup', 'song', 'gap', 'wait'] as const)[rnd(8)] },
          { t: 'meteor', act: (['fleet', 'boat', 'skip', 'share', 'push', 'race', 'lab', 'lamp', 'sell', 'back'] as const)[rnd(10)] },
          { t: 'pirate', act: (['hunt', 'halt', 'skip', 'keep', 'back', 'join'] as const)[rnd(6)] }, { t: 'pirate', act: rnd(2) ? 'trap' : 'hire', to: rnd(2) ? rnd(s.countries.length) : s.pirate?.opts?.[rnd(3)] ?? 0 },
          { t: 'grum', act: (['brush', 'cake', 'scarf', 'song', 'army', 'skip'] as const)[rnd(6)] }, { t: 'grum', act: 'lure', to: rnd(s.countries.length) },
          { t: 'oracle', tip: (['a', 'b', 'yes', 'no', 'peace'] as const)[rnd(5)], ...(rnd(3) ? {} : { joker: true as const }) }, { t: 'oracleWish', who: (['mara', 'emil', 'otto'] as const)[rnd(3)] },
          { t: 'gears', id: s.gears?.ask?.ids[rnd(3)] ?? 'wind' }, { t: 'trick', id: s.tricks?.hand[rnd(4)] ?? 'soup' }, { t: 'idea', id: s.ideas?.hand[rnd(5)] ?? 'ice', ...(rnd(6) ? {} : { swap: true }) }, { t: 'star', id: s.ideas?.offer?.ids[rnd(3)] ?? 'jam' }, { t: 'mix' },
          { t: 'house', act: 'build', id: s.house?.plans[rnd(3)] ?? 'hall', at: rnd(9) }, { t: 'house', act: 'move', at: rnd(9), to: rnd(9) }, { t: 'tinker', a: one('water', 'fire', 'wind', 'earth'), b: one('water', 'fire', 'wind', 'earth') },
          { t: 'lead', act: one('start', 'end') }, { t: 'lead', act: 'fight', lanes: [[rnd(4), rnd(4), rnd(4)], [rnd(4), rnd(4), rnd(4)], [rnd(4), rnd(4), rnd(4)]] }, { t: 'call', act: one('now', 'flow', 'hire', 'stay') }, { t: one('repay', 'default', 'forgive'), target: rnd(s.countries.length) },
          { t: 'safe', n: rnd(100) }, { t: 'hunt', at: rnd(9) }, { t: 'bridge', lane: rnd(4) }, { t: 'count', v: rnd(40) }, { t: 'steer', lane: rnd(3) },
        ] as unknown as Command[];
      for (const cmd of cards) if (!rnd(4)) try { if (applyCommand(s, p, cmd)) { ok++; const k = `${cmd.t}:${(cmd as { act?: string; tone?: string }).act ?? ''}`; used[k] = (used[k] ?? 0) + 1; } } catch (e) { out.push(`${tag} Tag ${s.day}: Karte ${JSON.stringify(cmd)} wirft ${(e as Error).message}`); }
      // Damit auch Vasallen und Abrüstungsverträge vorkommen
      const big = s.stats[p].neighbors.find((n) => s.countries[n]?.alive && s.countries[n].overlord < 0) ?? -1;
      if (d % 700 === 300 && big >= 0 && s.countries[p].overlord < 0) vassalize(s, p, big);
      if (d % 700 === 650 && big >= 0) (s.treaties ??= []).push({ kind: 'disarm', by: big, on: p, until: s.day + 900, cap: 20000 });
      try { tick(s); } catch (e) { out.push(`${tag} Tag ${s.day}: tick wirft ${(e as Error).message}`); break; }
      if (d % 30 === 0) {
        for (const c of s.countries) if (!Number.isFinite(c.treasury) || !Number.isFinite(c.manpower)) out.push(`${tag} Tag ${s.day}: ${c.tag} Zahl kaputt`);
        for (const c of s.countries) if (!Number.isFinite(c.stab ?? 0) || !Number.isFinite(c.threat) || !Number.isFinite(s.stats[c.id].income) || !Number.isFinite(s.stats[c.id].upkeep) || !Number.isFinite(c.weary ?? 0)) out.push(`${tag} Tag ${s.day}: ${c.tag} Stabilität, Bedrohung oder Einkommen kaputt`);
        for (const a of s.armies) if (!Number.isFinite(a.morale) || !Number.isFinite(a.strength)) out.push(`${tag} Tag ${s.day}: Armee ${a.id} Moral oder Stärke kaputt`);
        const back = saveGame(loadGame(saveGame(s))), now = saveGame(s);
        if (back !== now) out.push(`${tag} Tag ${s.day}: Spielstand ändert sich beim Laden`);
        for (const a of s.armies) if (!(a.strength > 0) || !s.countries[a.owner].alive) out.push(`${tag} Tag ${s.day}: Armee ${a.id} kaputt`);
      }
      // Ein geladenes Spiel muss genauso weiterlaufen wie das nicht gespeicherte
      if (d % 45 === 20) {
        const x = loadGame(saveGame(s)), y = structuredClone(s);
        updateStats(y); updateGeography(y); // Beim Laden werden abgeleitete Zahlen frisch berechnet
        try { for (let k = 0; k < 12; k++) { tick(x); tick(y); } if (saveGame(x) !== saveGame(y)) { const X = JSON.parse(saveGame(x)), Y = JSON.parse(saveGame(y)); out.push(`${tag} Tag ${s.day}: Geladenes Spiel läuft anders: ${Object.keys(Y).filter((k) => JSON.stringify(X[k]) !== JSON.stringify(Y[k])).join(',')}`); } } catch (e) { out.push(`${tag} Tag ${s.day}: Vergleich wirft ${(e as Error).message}`); }
      }
      if (d % 365 === 364) s = loadGame(saveGame(s));
      if (!s.countries[p].alive) break;
    }
    out.push(`${tag}: Ende Tag ${s.day}, lebt ${s.countries[p].alive}, erfolgreiche Befehle ${ok} ${JSON.stringify(used)}`);
  }
  fs.writeFileSync(`fuzz-report${process.env.TAG ?? ''}.txt`, out.slice(0, 80).join('\n') + '\n');
}, 1_200_000);
