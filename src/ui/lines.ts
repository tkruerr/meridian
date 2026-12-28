// Reihenfolge der Meldungen unter „Lage“: Wichtiges zuerst, und nie mehr als eine Handvoll auf einmal.

export const LINES = 6, LINES_TIPS = 2, TIPS_MAX = 3; // so viele Zeilen zugeklappt; so viele Vorschläge bleiben auch bei vielen Warnungen sichtbar; mehr Vorschläge auf einmal erschlagen
const RANK: Record<string, number> = { bad: 0, '': 1, good: 2, idle: 3 }; // idle: gut zu wissen, aber nichts zu tun, deshalb ganz unten

/** most: höchstens so viele Vorschläge. Im Krieg genügt einer, damit „Deine Kriege“ ohne Rollen zu sehen ist. rest: Zahl der verborgenen Zeilen, aufgeklappt die Zahl, die beim Zuklappen verschwindet. */
export function pickLines<T extends { cls: string }>(items: readonly T[], all: boolean, most = TIPS_MAX): { list: T[]; rest: number } {
  const sorted = [...items].sort((a, b) => (RANK[a.cls] ?? 1) - (RANK[b.cls] ?? 1)); // stabil: innerhalb einer Art bleibt die Reihenfolge
  const tips = sorted.filter((x) => x.cls === 'good'), other = sorted.filter((x) => x.cls !== 'good' && x.cls !== 'idle').length;
  const first = Math.min(other, LINES - Math.min(LINES_TIPS, most, tips.length)), keep = Math.min(most, LINES - first, tips.length), hidden = items.length - first - keep;
  const rest = hidden > 1 ? hidden : 0; // wegen einer einzigen Zeile lohnt kein Knopf
  return { list: all || !rest ? sorted : [...sorted.slice(0, first), ...tips.slice(0, keep)], rest };
}

export type LineGroup = 'gold' | 'lab' | 'army' | 'abroad' | 'home';
export const GROUPS_FROM = 6; // ab so vielen Vorschlägen bekommt die aufgeklappte Liste Überschriften
const BY_KEY: Record<string, LineGroup> = Object.fromEntries((Object.entries({
  gold: 'advert bulk city course crew expo found grand grow levy night pavilion print quarter renew repay road role shed spare', lab: 'prize scholar spend_research study',
  army: 'arm attack drill ease risk shielded strike target', abroad: 'council lobby pact partner ripe sister', home: 'era goal path promise',
}) as [LineGroup, string][]).flatMap(([g, l]) => l.split(' ').map((k) => [k, g])));
const BY_WINDOW: Record<string, LineGroup> = { research: 'lab', cities: 'gold', trade: 'gold', military: 'army', spy: 'abroad', council: 'abroad', wonders: 'gold' };
interface Topic { k?: string; w?: string; c?: number; a?: number; raise?: number }
/** Zu welchem Thema ein Vorschlag gehört: nach seiner Art, sonst nach dem Fenster, das er öffnet. */
export const lineGroup = (x: Topic): LineGroup => BY_KEY[x.k ?? ''] ?? (x.k?.startsWith('spend_') ? 'gold' : undefined) ?? (x.a !== undefined || x.raise ? 'army' : undefined) ?? BY_WINDOW[x.w ?? ''] ?? (x.c !== undefined ? 'abroad' : 'home');
/** Die aufgeklappte Liste nach Themen: Warnungen und Laufendes bleiben oben, darunter jedes Thema mit seinem ersten Vorschlag voran. Bei wenigen Vorschlägen bleibt alles, wie es ist. */
export function groupLines<T extends Topic & { cls: string }>(list: readonly T[]): { group: LineGroup | null; items: T[] }[] {
  const tip = (x: T): boolean => x.cls === 'good' || x.cls === 'idle', tips = list.filter(tip), top = list.filter((x) => !tip(x));
  if (tips.length < GROUPS_FROM) return [{ group: null, items: [...list] }];
  const by = new Map<LineGroup, T[]>();
  for (const x of tips) { const g = lineGroup(x), l = by.get(g); if (l) l.push(x); else by.set(g, [x]); }
  return [...(top.length ? [{ group: null, items: top }] : []), ...[...by].map(([group, items]) => ({ group, items }))];
}

/** Woran ein Vorschlag wiedererkannt wird: an seiner Art, sonst am Text ohne Zahlen. */
export const lineKey = (x: { text: string; k?: string }): string => x.k ?? x.text.replace(/[\d.,\s]+/g, ' ').trim().slice(0, 120);
const WAR_TIPS = new Set(['strike', 'attack', 'arm', 'ripe']);
/** Im Krieg zählt zuerst, was den Krieg betrifft: Vorschläge zu einem Gegner und zum eigenen Heer vor Post, Forschung und Handel. */
export function warFirst<T extends { k?: string; c?: number }>(items: readonly T[], foes: readonly number[]): T[] {
  const war = (x: T): boolean => foes.length > 0 && (WAR_TIPS.has(x.k ?? '') || (x.c !== undefined && foes.includes(x.c)));
  return [...items.filter(war), ...items.filter((x) => !war(x))];
}
/** Vorschläge ohne die, die der Spieler für eine Weile nicht sehen will. Warnungen lassen sich nicht ausblenden. */
export function unhushed<T extends { cls: string; text: string; k?: string }>(items: readonly T[], hush: Readonly<Record<string, number>> | undefined, day: number): T[] {
  return hush ? items.filter((x) => x.cls !== 'good' || !(Object.hasOwn(hush, lineKey(x)) && hush[lineKey(x)] > day)) : [...items];
}

interface Past { day: number; key: string; keys?: Record<string, string> }
/** Einladungen zu kleinen Abenteuern und Hinweise auf neue Knöpfe: gut als Meldung, aber keine Geschichte. Wie es ausging, steht in einer eigenen Zeile. */
const INVITES = new RegExp(`^ev_(?:(?:${'cph kck fst otg blz bnd fak rat lnd tvd leo crn air pho cst mus twn slv shr coo trn bot cog dog sock lamp quest sweep coin veil glyph raft quiz four floe still span curl egg gourd soda cargo cave fair junction pancake penpal praline snowball dud seek morse bike sheep circus loaf cup barter dark prank incog movie dive capsule magic cake zodiac shadow tower parcel tug angling passes atlas marbles suitcase fireworks soapbox geese canteen radio rope golf roof conga maze pong mosaic gridlock paddock orchard anagram sp gu cv gvl jb dry ide trk'.replaceAll(' ', '|')})_start|(?:ide|trk)_draw|tnk_(?:open|full)|hse_open|clk_(?:meet|ready)|gaz_open|brk_open|lad_ask|ml_new|ch_open|fi_(?:open|ask)|(?:ambition|rf|pl|vy)_offer|ag_ask|fr_ask)$`);
/** Chronik ohne Einladungen und ohne Doppeltes: Fällt eine Stadt und steht am selben Tag schon ihre Beute oder der Fall der Hauptstadt da, genügt das. */
export function tidyPast<T extends Past>(list: readonly T[]): T[] {
  const told = new Set<string>();
  for (const l of list) if (l.key === 'ev_capital') told.add(`${l.day}|*`); else if (l.key.startsWith('ev_cp_') && l.keys?.city) told.add(`${l.day}|${l.keys.city}`);
  return list.filter((l) => !INVITES.test(l.key) && (!/^ev_city(Taken|Lost)$/.test(l.key) || !(told.has(`${l.day}|*`) || told.has(`${l.day}|${l.keys?.city}`))));
}
/** Gleiche Zeilen innerhalb eines Jahres nur einmal, mit der Anzahl: „Baron Bluff hat deine Truppen reingelegt ×3“. */
export function foldPast<T extends Past>(list: readonly T[], days = 365): (T & { times: number })[] {
  const out: (T & { times: number })[] = [], open = new Map<string, T & { times: number }>();
  for (const l of list) {
    const sig = JSON.stringify({ ...l, day: 0 }), was = open.get(sig);
    if (was && l.day - was.day < days) { was.times++; continue; }
    const x = { ...l, times: 1 };
    open.set(sig, x); out.push(x);
  }
  return out;
}
/** Liegt viel Gold herum, steht zuerst, wofür es sich lohnt (Wirtschaft ausbauen, forschen, bauen), dann erst die übrigen Vorschläge. */
export function richFirst<T extends { k?: string; fix?: unknown }>(items: readonly T[], treasury: number, income: number): T[] {
  const buys = (x: T): boolean => !!x.fix && (x.k === 'grow' || !!x.k?.startsWith('spend_'));
  return treasury > 200 * Math.max(0.1, income) ? [...items.filter(buys), ...items.filter((x) => !buys(x))] : [...items];
}
