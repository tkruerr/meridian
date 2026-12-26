// Drehbücher der Zwischensequenzen. Jedes ist ein Generator: Nach einer Frage läuft es mit dem Stand weiter, den die Antwort
// geschaffen hat. Die Regeln stehen in sim/summit.ts, sim/showdown.ts und sim/speech.ts, hier wird nur erzählt.

import {
  ASKS, askChance, askFund, askOk, cityAt, clashOpen, clashSides, flankChance, PLOT_BUY_TRUCE, PLOT_CALM_STAB, PLOT_CALM_THREAT, PLOT_FORT_FX, plotBlock, plotCard, plotCost, plotHead, RESERVE_MORALE, reserveCost, reserveMen, THREAT_COALITION, FIRE_THREAT, FIRM_THREAT, fireMen, FLAT_STAB, FRIEND_REL, GOOD_STAB, GREAT_STAB, HOPE_STAB, PEACE_YEARS, ranking, SD_COST, SD_GOLD, SD_ROUNDS, SD_SCOUT, sdBlock, sdFights, sdSeen, SECRET_REL,
  speechBlock, speechTones, speechWish, SPEECH_PARTS, styleOf, SUMMIT_TALKS, summitName, summitThird, summitTones, summitWish, toneBlock, toneCost, TRUTH_STAB, UNITY_MOOD, unityCost, YIELD_STAB,
  type ClashAct, type Command, type GameEvent, type GameState, type PlotAct, type ShowdownAct, type SpeechTone, type SummitTone,
} from '../sim';
import type { SceneKind } from '../render/scenes';
import type { Beat, Film, Pick } from './cinema';
import { castHtml } from './cast';
import type { Face, Shot } from './filmset';
import { flagHtml } from './flags';
import { battlePlace } from './clash';
import { lang, t } from './i18n';
import { ASK_ICON, LOOK, TONE_ICON } from './summit';

export interface Studio { s: () => GameState; name: (c: number) => string; run: (c: Command) => void; fmt: (v: number) => string; date: () => string; warScene: (by: number, on: number) => SceneKind }
type Script = Generator<Beat, void>;
const reel = (g: Script, playable = false): Film => ({ next: () => g.next().value ?? null, playable });
export const SP_ICON: Record<SpeechTone, string> = { fire: 'Flame', truth: 'Scale', hope: 'Star', unity: 'Users' };
const tail = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '±0');

const land = (s: GameState, c: number) => ({ tag: s.countries[c].tag, color: s.countries[c].color });
const face = (s: GameState, c: number): Face => ({ name: summitName(s, c), trait: LOOK[styleOf(s, c)], level: 4 });
const guest = (o: Studio, c: number): Beat['who'] => ({ name: summitName(o.s(), c), sub: `${o.name(c)}, ${t('style_' + styleOf(o.s(), c))}`, flag: flagHtml(o.s().countries[c], 'big') });
const you = (o: Studio): Beat['who'] => ({ name: t('fm_you'), sub: o.name(o.s().player), flag: flagHtml(o.s().countries[o.s().player], 'big') });
const capital = (o: Studio, c: number): string => { const s = o.s(), i = s.cities ? cityAt(s, s.countries[c].capital) : -1; return i >= 0 ? s.cities![i][lang()] : o.name(c); };
const globe = (s: GameState, from: number, to: number, spin = false): Shot => ({ k: 'globe', map: { W: s.W, H: s.H, owner: s.owner, colors: s.countries.map((c) => c.color) }, hi: from === to ? [from] : [from, to], from: s.countries[from].capital, to: s.countries[to].capital, spin });

// ---------- Spielstart ----------
export const openingFilm = (o: Studio): Film => reel((function* (): Script {
  const s = o.s(), p = s.player, st = s.stats[p], list = ranking(s), r = list.findIndex((x) => x.id === p) + 1, foe = s.countries.find((c) => c.alive && c.rival === p)?.id ?? -1;
  const v = { c: o.name(p), date: o.date(), pop: st.pop >= 1e7 ? Math.round(st.pop / 1e6) : (Math.max(0.1, Math.round(st.pop / 1e5) / 10)).toLocaleString(lang()), r, n: list.length };
  const spin = globe(s, p, p, true);
  yield { shot: spin, text: t('fo_1', v), ms: 3000 };
  yield { shot: spin, title: o.name(p), text: t('fo_2', v), ms: 4200 };
  yield { shot: { k: 'scene', kind: foe >= 0 ? 'fort' : 'city' }, text: foe >= 0 ? t('fo_3', { foe: o.name(foe) }) : t('fo_3n'), ms: 4200 };
  yield { shot: { k: 'podium', host: land(s, p), crowd: 60, war: false }, text: t('fo_4'), ms: 4600, sound: 'cheer' };
})());

// ---------- Gipfel ----------
export const summitFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  if (!o.s().summit) return;
  const s = o.s(), p = s.player, c = s.summit!.with, host = land(s, p), gu = land(s, c), f = face(s, c), who = guest(o, c), style = styleOf(s, c), chap = t('fs_hall', { date: o.date() });
  const table = (mood: number): Shot => ({ k: 'table', host, guest: gu, face: f, mood: Math.max(-1, Math.min(1, (mood - 5) / 45)) });
  const meter = (m: number, d?: number) => ({ label: t('su_mood'), v: m + 15, text: d === undefined ? tail(m) : `${tail(m)} (${tail(d)})`, delta: d });
  let mood = s.summit!.mood;
  if (fresh) {
    const field: Shot = { k: 'arrival', host, guest: gu }, place = t('fs_place', { city: capital(o, p), date: o.date() });
    yield { shot: field, chap: place, text: t('fs_land', { c: o.name(c), who: f.name }), sound: 'jet', ms: 5600 };
    yield { shot: field, chap: place, text: t('fs_walk'), sound: 'flash', ms: 5400 };
    yield { shot: table(mood), chap, who, talk: true, text: t('fs_hi_' + style), hint: { face: castHtml('emil'), text: t('fs_tip_' + style) } };
  }
  while (s.summit) {
    const m = s.summit, talk = m.said.length < SUMMIT_TALKS, third = summitThird(s, c), d = third >= 0 ? o.name(third) : '';
    let said: SummitTone | '' = '', asked = '', left = false;
    const tones: Pick[] = !talk ? [] : summitTones(s).map((x) => {
      const no = toneBlock(s, x), v = o.fmt(toneCost(s, x));
      return { icon: TONE_ICON[x], label: t('su_t_' + x), sub: no === 'gold' ? t('su_no_gold', { v }) : no ? t('su_nobody') : t('sud_' + x, { v, n: x === 'firm' ? FIRM_THREAT : x === 'yield' ? YIELD_STAB : SECRET_REL, c: d }), off: !!no, go: () => { said = x; o.run({ t: 'summit', act: 'say', id: x }); } };
    });
    const asks: Pick[] = ASKS.filter((a) => askOk(s, a)).map((a) => ({ icon: ASK_ICON[a], cls: 'ask', label: t('su_a_' + a), sub: `${t('sua_' + a, { n: a === 'friend' ? FRIEND_REL : PEACE_YEARS, v: o.fmt(askFund(s)) })} · ${t('su_odds', { v: Math.round(askChance(s, a) * 100) })}`, go: () => { asked = a; o.run({ t: 'summit', act: 'ask', id: a }); } }));
    yield { shot: table(m.mood), chap: talk ? `${chap} · ${t('su_round', { n: m.said.length + 1, m: SUMMIT_TALKS })}` : chap, who, talk: true, text: talk ? t('su_w_' + summitWish(s)) : t('su_done'), meter: meter(m.mood), picks: [...tones, ...asks, { icon: 'X', cls: 'quiet', label: t('su_leave'), go: () => { left = true; o.run({ t: 'summit', act: 'leave' }); } }] };
    if (said) {
      const last = s.summit?.last ?? 0;
      yield { shot: table(mood), chap, who: you(o), text: t('fs_say_' + said, { d }), ms: 2600 };
      mood = s.summit?.mood ?? mood;
      yield { shot: table(mood), chap, who, talk: true, text: t(`fs_re_${said}_${last >= 15 ? 'good' : last > 0 ? 'ok' : 'bad'}`), meter: meter(mood, last), sound: last >= 15 ? 'peace' : last > 0 ? undefined : 'loss' };
    } else if (asked) {
      // Das Ergebnis steht in den Beziehungen; der Ausgang kommt als Ereignis und wird hier gemerkt
      const ok = outcome === asked;
      yield { shot: table(mood), chap, who: you(o), text: t('fs_ask_' + asked), ms: 2600 };
      yield { shot: table(mood), chap, text: t('fs_wait', { who: f.name }), ms: 3000 };
      yield { shot: table(ok ? 60 : -40), chap, who, talk: true, text: t(ok ? 'fs_yes' : 'fs_no'), ms: 2400 };
      if (ok) yield { shot: { k: 'deal', host, guest: gu }, title: t('fs_t_ok'), text: t('fs_ok_' + asked), sound: 'flash' };
      else yield { shot: { k: 'leave', guest: gu }, title: t('fs_t_no'), text: t('fs_out'), sound: 'loss' };
      return;
    } else if (left) { yield { shot: { k: 'leave', guest: gu }, text: t('fs_leave'), ms: 4000 }; return; }
    else return;
  }
})(), true);
let outcome = '';
/** Vor dem Drehbuch gemeldet: wie Gipfel, Machtprobe oder Rede ausgegangen ist. */
export function noteOutcome(e: GameEvent): void { if (e.type === 'summit' || e.type === 'showdown' || e.type === 'speech' || e.type === 'clash') outcome = e.how; }

// ---------- Machtprobe am roten Telefon ----------
export const phoneFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  if (!o.s().showdown) return;
  const s = o.s(), p = s.player, d0 = s.showdown!, c = d0.foe, foe = land(s, c), f = face(s, c), who = guest(o, c), chap = t('ft_place', { date: o.date() }), inc = s.stats[p].income, third = d0.third >= 0 ? o.name(d0.third) : '';
  const room = (heat: number): Shot => ({ k: 'phone', foe, face: f, heat });
  if (fresh) { yield { shot: room(0), chap, text: t('ft_ring'), sound: 'ring', ms: 2600 }; yield { shot: room(0), chap, who, talk: true, text: t('ft_' + d0.stake, { d: third }) }; }
  while (s.showdown) {
    const d = s.showdown, round = d.round, last = round === SD_ROUNDS - 1, [lo, hi] = sdSeen(s, d).map((x) => Math.round(x * 100)); let act: ShowdownAct | '' = '';
    const pick = (a: ShowdownAct, icon: string, label: string, sub: string, cls = ''): Pick => { const b = sdBlock(s, a); return { icon, label, cls, off: !!b, sub: b === 'gold' ? t('bb_gold') : b === 'early' ? t('sdEarly') : sub, go: () => { act = a; outcome = ''; o.run({ t: 'showdown', act: a }); } }; };
    const odds = lo === hi ? t('sdOdds', { v: lo }) : t('sdGuess', { lo, hi });
    yield {
      shot: room(round), chap: `${chap} · ${t('sdRound', { n: round + 1, max: SD_ROUNDS })}`, who, text: `${t('sd_' + d.stake, { c: o.name(c), d: third })}. ${t('sdt_' + d.stake, { gold: o.fmt(SD_GOLD * inc), d: third })}`,
      hint: { face: castHtml('mara'), text: t('ft_mara', { x: d.scouted ? `${odds}. ${t(sdFights(s, d) ? 'sdFight' : 'sdBluff', { c: o.name(c) })}` : `${odds}.` }) },
      picks: [
        pick('raise', 'Swords', t(last ? 'sdLast' : 'sdRaise', { v: o.fmt(SD_COST[round] * inc) }), t(last ? 'sdLastSub' : 'sdRaiseSub'), 'war'),
        pick('deal', 'Handshake', t('sdDeal'), t(d.stake === 'market' ? 'sdDealGold' : 'sdDealSub', { v: o.fmt(0.3 * SD_GOLD * inc) })),
        ...(d.scouted ? [] : [pick('scout', 'Eye', t('sdScout', { v: o.fmt(SD_SCOUT * inc) }), t('sdScoutSub'))]),
        pick('yield', 'Flag', t('sdYield'), t('sdYieldSub', { stab: 4 + 2 * round }), 'quiet'),
      ],
    };
    if (!act) return;
    yield { shot: room(round), chap, who: you(o), text: t(act === 'raise' && last ? 'ft_say_last' : 'ft_say_' + act), ms: 2700 };
    if (outcome === 'won') { yield { shot: room(round), chap, who, talk: true, text: t('ft_won'), ms: 3200 }; yield { shot: { k: 'podium', host: land(s, p), crowd: 96, war: false }, title: t('ft_won_t'), text: t('ft_won_s'), sound: 'cheer' }; return; }
    if (outcome === 'lost') { yield { shot: { k: 'leave', guest: foe }, title: t('ft_lost_t'), text: t('ft_lost_s'), sound: 'loss' }; return; }
    if (outcome === 'deal') { yield { shot: room(0), chap, who, talk: true, text: t('ft_deal'), ms: 3200 }; yield { shot: { k: 'deal', host: land(s, p), guest: foe }, title: t('ft_deal_t'), text: t('ft_deal_s'), sound: 'flash' }; return; }
    if (outcome === 'war') { yield { shot: room(3), chap, who, talk: true, title: t('ft_war_t'), text: t('ft_war'), sound: 'alarm', ms: 4200 }; return; }
    if (outcome === 'noDeal') yield { shot: room(round), chap, who, talk: true, text: t('ft_re_no') };
    else if (act === 'raise') yield { shot: room(round + 1), chap, who, talk: true, text: t('ft_re_' + Math.min(2, round + 1)), sound: 'alarm' };
  }
})(), true);

// ---------- Rede an die Nation ----------
export const speechFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  if (!o.s().speech) return;
  const s = o.s(), p = s.player, q = s.speech!, why = q.why, host = land(s, p), chap = t('sp_place', { city: capital(o, p), date: o.date() }), foe = q.foe >= 0 ? o.name(q.foe) : '';
  const square = (crowd: number): Shot => ({ k: 'podium', host, crowd, war: why !== 'holiday' }), meter = (v: number, d?: number) => ({ label: t('sp_crowd'), v, text: d === undefined ? String(v) : `${v} (${tail(d)})`, delta: d });
  if (fresh) yield { shot: square(q.crowd), chap, title: t('sp_t_' + why), text: t('sp_i_' + why, { c: foe }) };
  while (s.speech) {
    const m = s.speech, was = m.crowd; let said: SpeechTone | '' = '';
    yield {
      shot: square(m.crowd), chap: `${chap} · ${t('sp_part', { n: m.said.length + 1, m: SPEECH_PARTS })}`, text: t('sp_w_' + speechWish(s)), meter: meter(m.crowd),
      picks: [...speechTones(s).map((x): Pick => ({ icon: SP_ICON[x], label: t('sp_' + x), off: !!speechBlock(s, x), sub: toneText(o, x), go: () => { said = x; outcome = ''; o.run({ t: 'speech', act: 'say', id: x }); } })),
        ...(m.said.length ? [] : [{ icon: 'X', cls: 'quiet', label: t('sp_no'), sub: t('sp_no_s'), go: () => o.run({ t: 'speech', act: 'skip' }) }])],
    };
    if (!said) return;
    const now = m.crowd, d = now - was;
    yield { shot: square(was), chap, who: you(o), text: t('sp_q_' + said), ms: 2800 };
    yield { shot: square(now), chap, text: t(d >= 10 ? 'sp_r_good' : d > 0 ? 'sp_r_ok' : now >= 100 ? 'sp_r_good' : 'sp_r_bad'), meter: meter(now, d), sound: d > 0 || now >= 100 ? 'cheer' : 'boo', ms: 3000 };
    if (outcome === 'great' || outcome === 'good' || outcome === 'flat') yield { shot: square(outcome === 'great' ? 100 : now), chap, title: t('sp_e_' + outcome), text: t(`sp_e_${outcome}_s`, { n: outcome === 'great' ? GREAT_STAB : outcome === 'good' ? GOOD_STAB : FLAT_STAB }), sound: outcome === 'great' ? 'cheer' : undefined };
  }
})(), true);
export function toneText(o: { s: () => GameState; fmt: (v: number) => string }, x: SpeechTone): string {
  const s = o.s();
  if (speechBlock(s, x)) return t('sp_gold', { v: o.fmt(unityCost(s)) });
  return t(`sp_${x}_s`, x === 'fire' ? { n: o.fmt(fireMen(s)), v: FIRE_THREAT } : x === 'truth' ? { v: TRUTH_STAB } : x === 'hope' ? { v: HOPE_STAB } : { n: UNITY_MOOD, v: o.fmt(unityCost(s)) });
}

// ---------- Große Schlacht vom Feldherrnhügel ----------
export const battleFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(); if (!clashOpen(s)) return;
  const p = s.player, { cell, foe } = s.clash!, x = clashSides(s, cell, foe), own = land(s, p), en = land(s, foe), share = x.own / Math.max(1, x.own + x.their), chap = t('fb_place', { city: battlePlace({ s, lang: lang() }, cell), date: o.date() });
  const field = (act?: Extract<Shot, { k: 'battle' }>['act']): Shot => ({ k: 'battle', own, foe: en, share, act }), otto = castHtml('otto');
  if (fresh) yield { shot: field(), chap, title: t('fb_title'), text: t('fb_open', { c: o.name(foe) }), sound: 'battle' };
  const men = reserveMen(s), cost = reserveCost(s), odds = Math.round(flankChance(s) * 100); let act: ClashAct | '' = '';
  const pick = (a: ClashAct, icon: string, sub = '', off = false, cls = ''): Pick => ({ icon, cls, off, label: t('cl_' + a), sub, go: () => { act = a; outcome = ''; o.run({ t: 'clash', act: a }); } });
  yield {
    shot: field(), chap, text: t('fb_ask'), hint: { face: otto, text: t(share > 0.55 ? 'fb_tip_more' : share < 0.45 ? 'fb_tip_less' : 'fb_tip_even') }, meter: { label: t('fb_force'), v: Math.round(share * 100), text: `${o.fmt(x.own)} : ${o.fmt(x.their)}` },
    picks: [
      pick('reserve', 'Users', men < 1000 ? t('cl_noMen') : s.countries[p].treasury < cost ? t('bb_gold') : t('cld_reserve', { n: o.fmt(men), m: Math.round(RESERVE_MORALE * 100), v: o.fmt(cost) }), men < 1000 || s.countries[p].treasury < cost),
      pick('flank', 'Swords', t('cld_flank', { v: odds }), false, 'war'), pick('pull', 'ArrowLeft', t('cld_pull')), pick('go', 'Shield', t('fb_go_s'), false, 'quiet'),
    ],
  };
  if (!act) return;
  const how = (act === 'go' ? 'go' : outcome) as 'reserve' | 'flankWin' | 'flankLose' | 'pull' | 'go';
  yield { shot: field(how), chap, who: you(o), text: t('fb_say_' + act), ms: 3000, sound: how === 'pull' ? undefined : 'battle' };
  yield { shot: field(how), chap, title: how === 'go' ? undefined : t(`fb_t_${how}`), text: t('fb_end_' + how), sound: how === 'flankWin' ? 'cheer' : how === 'flankLose' ? 'loss' : 'war' };
})(), true);

// ---------- Verschwörung im Keller ----------
export const plotFilm = (o: Studio, fresh: boolean): Film => reel((function* (): Script {
  const s = o.s(); if (!plotCard(s)) return;
  const kind = s.plot!.kind && s.plot!.kind !== 'war' ? '_' + s.plot!.kind : ''; // Handelssperre oder bezahlte Aufstände statt Krieg
  const p = s.player, own = land(s, p), chap = t('fv_place', { date: o.date() }), mara = castHtml('mara');
  const room = (gone?: number): Shot => ({ k: 'plot', own, foes: (s.plot?.members ?? []).slice(0, 6).map((m) => land(s, m)), gone: gone === undefined ? undefined : land(s, gone) });
  if (fresh) {
    yield { shot: room(), chap, text: t('fv_open'), sound: 'alarm', ms: 4600 };
    const head = plotHead(s); yield { shot: room(), chap, who: guest(o, head), text: t('fv_say' + kind, { c: o.name(p) }) };
  }
  while (plotCard(s)) {
    const x = s.plot!, head = plotHead(s), army = x.members.reduce((n, m) => n + s.stats[m].armyStrength, 0); let act: PlotAct | '' = '';
    const pick = (a: PlotAct, icon: string, sub: string, cls = ''): Pick => { const b = plotBlock(s, a); return { icon, cls, off: !!b, label: t(a === 'wait' ? 'plWait' : 'pl_' + a), sub: b === 'used' ? t('plUsed') : a === 'wait' ? sub : `${sub} · ${t('awCost', { v: o.fmt(plotCost(s, a)) })}`, go: () => { act = a; o.run({ t: 'plot', act: a }); } }; };
    yield {
      shot: room(), chap: `${chap} · ${t('plTitle' + kind, { n: x.day - s.day })}`, text: t('fv_ask', { n: Math.round(s.countries[p].threat), max: THREAT_COALITION }), hint: { face: mara, text: t('fv_tip', { a: o.fmt(army), b: o.fmt(s.stats[p].armyStrength) }) },
      picks: [pick('calm', 'Handshake', `−${PLOT_CALM_THREAT} ${t('awThreat')}, −${PLOT_CALM_STAB} ${t('awStab')}`), pick('buy', 'Coins', head >= 0 ? t('plBuySub', { c: o.name(head), n: Math.round(PLOT_BUY_TRUCE / 365) }) : ''), ...(kind ? [] : [pick('fort', 'Shield', t('fv_fort_s', { n: Math.round((PLOT_FORT_FX.def ?? 0) * 100) }))]), pick('wait', 'Eye', t('fv_wait_s'), 'quiet')],
    };
    if (!act || act === 'wait') return;
    if (act === 'buy') { yield { shot: room(head), chap, text: t('fv_do_buy', { c: o.name(head) }), ms: 4400 }; if (!s.plot?.members.length) { yield { shot: room(), chap, title: t('fv_t_over'), text: t('fv_over') }; return; } } else yield { shot: act === 'calm' ? { k: 'podium', host: own, crowd: 30, war: false } : { k: 'scene', kind: 'fort' }, text: t('fv_do_' + act), ms: 4200 };
  }
})(), true);

// ---------- Kurze Filme zu großen Augenblicken ----------
/** Kurzfilm zu einem Ereignis des Spielers, sonst null. */
export function shortFilm(o: Studio, e: GameEvent): Film | null {
  const s = o.s(), p = s.player;
  if (e.type === 'war' && (e.a === p || e.b === p)) { const c = e.a === p ? e.b : e.a; return reel((function* (): Script {
    const g = globe(s, e.a, e.b);
    yield { shot: g, title: t('fw_title', { c: o.name(c) }), text: t(e.a === p ? 'fw_us' : 'fw_them', { c: o.name(c) }), ms: 5200, sound: 'war' };
    yield { shot: { k: 'scene', kind: o.warScene(e.a, e.b) }, text: t('fw_line'), ms: 3600, sound: 'battle' };
  })()); }
  if (e.type === 'peace' && (e.a === p || e.b === p)) { const c = e.a === p ? e.b : e.a, days = s.chronicle?.filter((x) => (x.ids.a === c && x.ids.b === p) || (x.ids.a === p && x.ids.b === c)).at(-1)?.day; return reel((function* (): Script {
    yield { shot: { k: 'scene', kind: 'dawn' }, text: t('fp_1'), ms: 3200, sound: 'peace' };
    yield { shot: { k: 'paper', a: land(s, p), b: land(s, c) }, text: t('fp_sign'), ms: 5000 };
    yield { shot: { k: 'deal', host: land(s, p), guest: land(s, c) }, title: t('fp_title', { c: o.name(c) }), text: days !== undefined && s.day - days > 1 ? t('fp_2', { n: s.day - days }) : t('fp_3'), ms: 5000, sound: 'flash' };
  })()); }
  if (e.type === 'finale' && e.how === 'open') return reel((function* (): Script {
    yield { shot: globe(s, p, p, true), title: t('fz'), text: t('ff_open', { c: o.name(p) }), ms: 5200, sound: 'triumph' };
    yield { shot: { k: 'podium', host: land(s, p), crowd: 74, war: false }, text: t('ff_open2'), ms: 4200 };
  })());
  if (e.type === 'finale' && e.how === 'strike') { const foe = s.finale?.foes?.[0] ?? -1; return foe < 0 ? null : reel((function* (): Script {
    yield { shot: globe(s, foe, p), title: t('bl_fz_strike'), text: t('ff_strike'), ms: 5200, sound: 'alarm' };
    yield { shot: { k: 'scene', kind: 'air' }, text: t('ff_strike2'), ms: 4000, sound: 'battle' };
  })()); }
  if (e.type === 'finale' && e.how === 'won' && e.path) { const path = e.path, top = ranking(s).find((x) => x.id !== p)?.id ?? p; return reel((function* (): Script {
    yield { shot: path === 'pact' ? { k: 'paper', a: land(s, p), b: land(s, top) } : path === 'war' ? { k: 'scene', kind: 'parade' } : { k: 'scene', kind: 'city' }, text: t('ff_' + path), ms: 5400, sound: 'cheer' };
    yield { shot: { k: 'podium', host: land(s, p), crowd: 100, war: false }, text: t('ff_won'), ms: 4200, sound: 'cheer' };
    yield { shot: globe(s, p, p, true), title: t(`fz_${path}_age`), text: t('ff_last'), ms: 5400, sound: 'triumph' };
  })()); }
  if (e.type === 'victory' && e.won && s.countries[p].alive) return reel((function* (): Script {
    yield { shot: { k: 'podium', host: land(s, p), crowd: 100, war: false }, text: t('fg_1', { date: o.date() }), ms: 4600, sound: 'cheer' };
    yield { shot: globe(s, p, p, true), title: t('fg_title'), text: t('fg_2', { c: o.name(p) }), ms: 5200, sound: 'triumph' };
  })());
  if (e.type === 'exile' && e.what === 'start') return reel((function* (): Script {
    yield { shot: { k: 'scene', kind: 'defeat' }, text: t('fx_1', { c: o.name(p) }), ms: 4600, sound: 'loss' };
    yield { shot: { k: 'leave', guest: land(s, p) }, title: t('fx_title'), text: t('fx_2'), ms: 5600 };
  })());
  if (e.type === 'allianceFormed' && (e.a === p || e.b === p)) { const c = e.a === p ? e.b : e.a; return reel((function* (): Script {
    yield { shot: { k: 'paper', a: land(s, p), b: land(s, c) }, text: t('fa_1', { c: o.name(c) }), ms: 5000 };
    yield { shot: { k: 'deal', host: land(s, p), guest: land(s, c) }, title: t('fa_title', { c: o.name(c) }), text: t('fa_2'), ms: 4600, sound: 'flash' };
  })()); }
  if (e.type === 'vassalized' && (e.overlord === p || e.vassal === p)) { const c = e.vassal === p ? e.overlord : e.vassal, up = e.overlord === p; return reel((function* (): Script {
    yield { shot: { k: 'paper', a: land(s, e.overlord), b: land(s, e.vassal) }, title: t(up ? 'fu_title' : 'fu_title_us', { c: o.name(c) }), text: t(up ? 'fu_1' : 'fu_1_us', { c: o.name(c) }), ms: 5400, sound: up ? 'triumph' : 'loss' };
  })()); }
  if (e.type === 'capital' && e.by === p) return reel((function* (): Script {
    yield { shot: { k: 'scene', kind: 'land' }, text: t('fc_1', { city: capital(o, e.country) }), ms: 3200, sound: 'battle' };
    yield { shot: { k: 'scene', kind: 'parade' }, title: capital(o, e.country), text: t('fc_2', { c: o.name(e.country) }), ms: 4400, sound: 'triumph' };
  })());
  if (e.type === 'capital' && e.country === p) return reel((function* (): Script {
    yield { shot: { k: 'scene', kind: 'defeat' }, title: t('fc_1', { city: capital(o, p) }), text: t('fc_us'), ms: 5000, sound: 'alarm' };
    yield { shot: { k: 'scene', kind: 'winter' }, text: t('fc_us2'), ms: 3400 };
  })());
  if (e.type === 'space' && (e.how === 'first' || e.how === 'second')) { const i = Math.min(3, e.stage), id = ['sat', 'human', 'lab', 'moon'][i]; return reel((function* (): Script {
    yield { shot: { k: 'scene', kind: 'launch' }, text: t('fr_1'), ms: 2800, sound: 'jet' };
    if (i !== 3) yield { shot: { k: 'scene', kind: 'launch' }, text: t('fr_2'), ms: 3000 };
    yield { shot: i === 3 ? { k: 'scene', kind: 'moon' } : { k: 'podium', host: land(s, p), crowd: 95, war: false }, title: t('bl_rf_' + id), text: t('bl_rf_' + e.how), ms: 5000, sound: 'cheer' };
  })()); }
  return null;
}
