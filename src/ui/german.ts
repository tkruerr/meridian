// Ländernamen mit Artikel: Aus „die Hauptstadt von Schweiz“ wird „die Hauptstadt der Schweiz“, aus „in Iran“ wird „im Iran“.
// Wirkt auf fertige deutsche Texte, damit Übersetzungen weiter schlicht „von {{c}}“ schreiben können.

const NAMES = {
  f: ['Republik China', 'Republik Zypern', 'Republik Moldau', 'Schweiz', 'Türkei', 'Ukraine', 'Mongolei', 'Slowakei', 'Elfenbeinküste', 'Westsahara', 'Vatikanstadt', 'DR Kongo', 'Dom. Republik'],
  m: ['Iran', 'Irak', 'Libanon', 'Südsudan', 'Sudan', 'Jemen', 'Kongo', 'Niger', 'Tschad', 'Kosovo', 'Oman', 'Senegal'],
  p: ['USA', 'Niederlande', 'Philippinen', 'Malediven', 'Seychellen', 'Komoren', 'Bahamas', 'Salomonen', 'Marshallinseln', 'VAE'],
} as const;
type Gender = keyof typeof NAMES;
export const ARTICLE_NAMES = new Map<string, Gender>((Object.keys(NAMES) as Gender[]).flatMap((g) => NAMES[g].map((n) => [n, g] as const)));

const GEN = { f: 'der', m: 'des', p: 'der' }, DAT = { f: 'der', m: 'dem', p: 'den' }, ACC = { f: 'die', m: 'den', p: 'die' };
const JOIN: Record<string, string> = { 'in dem': 'im', 'von dem': 'vom', 'zu dem': 'zum', 'zu der': 'zur', 'bei dem': 'beim' };
const DATIVE = new Set(['zwischen', 'vor', 'von', 'aus', 'mit', 'in', 'zu', 'bei', 'gegenüber']);
// Nach diesen Wörtern heißt es „der Schweiz“, sonst „von der Schweiz“
const OWNED = 'Armee|Armeen|Baustelle|Befreiung|Einladung|Felder|Flotte|Gebiet|Geleitzug|Grenzland|Hauptstadt|Heer|Hände|Kredit|Krieg|Regierung|Schiffe|Seite|Ultimatum|Unabhängigkeit|Vasall|Vormacht';
const NAME = [...ARTICLE_NAMES.keys()].map((n) => n.replace('.', '\\.')).join('|');
const TAGS = '((?:<[^>]+>)*)', END = '(?![\\p{L}-])';
const OWNER = new RegExp(`(?<=(?<!\\p{L})(?:${OWNED}) )von ${TAGS}(${NAME})${END}`, 'gu');
const AFTER = new RegExp(`(?<![\\p{L}-])(zwischen|vor|von|aus|mit|in|zu|bei|gegenüber|nach|gegen|für|durch|um|auf|an|ohne|über) ${TAGS}(${NAME})${END}`, 'giu');
// „Du hast Slowakei den Krieg erklärt“ → „Du hast der Slowakei den Krieg erklärt“
const TO = new RegExp(`(?<=(?<!\\p{L})(?:erklärt|erklären|hast|hat|haben) )${TAGS}(${NAME})(?=(?:<[^>]+>)* den Krieg(?!\\p{L}))`, 'gu');
// Verben mit drittem Fall: „Du hilfst Schweiz“ → „Du hilfst der Schweiz“; mit viertem Fall: „trifft Iran“ → „trifft den Iran“
const GIVE = new RegExp(`(?<=(?<!\\p{L})(?:hilfst|hilft|zahlst|zahlt|schickst|schickt|erlässt|traut|verweigert|gehört|gehört jetzt|ergibt sich) )${TAGS}(${NAME})${END}`, 'gu');
const HIT = new RegExp(`(?<=(?<!\\p{L})(?:trifft|erreicht|beliefert|mahnst|baust|sieht|Das kann|Besiege|Lade|bringen wir|führst du) )${TAGS}(${NAME})${END}`, 'gu');
const FIRST = new RegExp(`(^|[.!?:] |(?<!\\p{L})(?:Auch|Nur) )${TAGS}(${NAME})(?=(?:<[^>]+>)* \\p{Ll})`, 'gu');
// Mehrzahl am Satzanfang: Aus „USA hat dir den Krieg erklärt“ wird „Die USA haben dir den Krieg erklärt“.
const IRREGULAR: Record<string, string> = {
  ist: 'sind', war: 'waren', hat: 'haben', hatte: 'hatten', wollte: 'wollten', konnte: 'konnten', sollte: 'sollten', musste: 'mussten', wird: 'werden', wurde: 'wurden', würde: 'würden', kann: 'können', will: 'wollen', muss: 'müssen', darf: 'dürfen', soll: 'sollen', mag: 'mögen', möchte: 'möchten', weiß: 'wissen', braucht: 'brauchen',
  wirft: 'werfen', hilft: 'helfen', überträgt: 'übertragen', erhält: 'erhalten', hält: 'halten', behält: 'behalten', lädt: 'laden', lässt: 'lassen', verlässt: 'verlassen', überlässt: 'überlassen', entlässt: 'entlassen', fällt: 'fallen', schlägt: 'schlagen', trägt: 'tragen', gibt: 'geben', übergibt: 'übergeben', gilt: 'gelten', nimmt: 'nehmen', übernimmt: 'übernehmen', bekommt: 'bekommen', sieht: 'sehen', spricht: 'sprechen', bricht: 'brechen', tritt: 'treten', wirbt: 'werben', umwirbt: 'umwerben', greift: 'greifen', verliert: 'verlieren', garantiert: 'garantieren',
};
const REGULAR = new Set(('ahnt erwartet kassiert erzählt schaut baut beobachtet bittet beginnt beliefert bereitet betrachtet beugt bezahlt bietet bleibt blufft dankt deckt droht erbeutet erhebt erhöht erklärt erobert fordert führt geht gehört gliedert grenzt grollt gründet hasst holt kämpft kauft kehrt kennt kommt kontrolliert kündigt legt lehnt leidet lenkt lernt liefert liegt meldet nennt öffnet plant protestiert rüstet sagt sammelt schickt schließt schürt senkt setzt sitzt sperrt spottet steckt steht steigt stellt stimmt sucht traut unterstützt verhandelt versammelt verstärkt verurteilt verweigert vollendet wartet weist wischt zahlt zählt zieht zweifelt hebt leiht').split(' '));
/** Mehrzahl eines Verbs in der dritten Person, leer bei unbekannten Wörtern. */
export function pluralVerb(v: string): string {
  if (IRREGULAR[v]) return IRREGULAR[v];
  if (!REGULAR.has(v)) return '';
  if (/[td]et$|[fg]net$/.test(v)) return v.slice(0, -1) + 'n';
  return v.slice(0, -1) + (/(?:el|er)t$/.test(v) ? 'n' : 'en');
}
/** Nach „Auch“ und „Nur“ schreibt man den Artikel klein */
const head = (start: string, a: string): string => (/^(?:Auch|Nur) $/.test(start) ? a.toLowerCase() : a);
const MANY = new RegExp(`(^|[.!?:] |(?<!\\p{L})(?:Auch|Nur) )${TAGS}(${NAME})((?:<[^>]+>)*) (\\p{Ll}+)(?!\\p{L})(.*?)(?=[.!?](?: |$)|$)`, 'gu');
function many(all: string, start: string, tags: string, n: string, close: string, verb: string, rest: string): string {
  const v = ARTICLE_NAMES.get(n) === 'p' ? pluralVerb(verb) : '';
  if (!v) return all;
  // Weitere Verben desselben Satzes, „sein Angebot“ und „Es hält dich …“ nach dem Doppelpunkt folgen der Mehrzahl
  const tail = rest
    .replace(/(, | und )(\p{Ll}+)(?!\p{L})/gu, (x, a: string, w: string) => { const q = pluralVerb(w); return q ? a + q : x; })
    .replace(/: Es (\p{Ll}+)(?!\p{L})/gu, (x, w: string) => { const q = pluralVerb(w); return q ? `: Sie ${q}` : x; })
    .replace(/(?<!\p{L})sein(e[mnrs]?(?!\p{L})|(?= \p{Lu}))/gu, 'ihr$1');
  return `${start}${tags}${head(start, 'Die')} ${n}${close} ${v}${tail}`;
}

// Zwei Länder tun etwas: „Algerien und Schweiz schließen“ → „Algerien und die Schweiz schließen“, „zwischen Polen und Iran“ → „zwischen Polen und dem Iran“
const PAIR = '(?:schließen|führen|haben|sind|kämpfen|wollen|sitzen|teilen|bitten|legen|kichern|winken|bewerfen|vereinigen)(?!\\p{L})';
const AND = new RegExp(`( und )${TAGS}(${NAME})(?=(?:<[^>]+>)* ${PAIR})`, 'gu');
/** „Du und Türkei seid jetzt Verbündete“ → „Du und die Türkei seid jetzt Verbündete“ */
const YOU = new RegExp(`((?<!\\p{L})(?:Du|du|Ihr|ihr|Wir|wir) und )${TAGS}(${NAME})${END}`, 'gu');
const LEAD = new RegExp(`(^|[.!?:] )${TAGS}(${NAME})(?=(?:<[^>]+>)* und [^.!?:]*? ${PAIR})`, 'gu');
const AMID = new RegExp(`((?:^|[^\\p{L}])zwischen [^.!?:]*? und )${TAGS}(${NAME})${END}`, 'giu');
const NOM = { f: 'die', m: 'der', p: 'die' };

// „aus St. Vincent und die Grenadinen“ → „aus St. Vincent und den Grenadinen“
const ISLES = /((?<!\p{L})(?:zwischen|vor|von|aus|mit|in|zu|bei|gegenüber|nach) (?:<[^>]+>)*St\. Vincent und )die Grenadinen/giu;
export function withArticles(text: string): string {
  return text
    .replace(YOU, (_, and: string, tags: string, n: string) => `${and}${NOM[ARTICLE_NAMES.get(n)!]} ${tags}${n}`)
    .replace(AND, (_, and: string, tags: string, n: string) => `${and}${NOM[ARTICLE_NAMES.get(n)!]} ${tags}${n}`)
    .replace(LEAD, (_, start: string, tags: string, n: string) => `${start}${tags}${NOM[ARTICLE_NAMES.get(n)!] === 'der' ? 'Der' : 'Die'} ${n}`)
    .replace(AMID, (all, pre: string, tags: string, n: string) => { const g = ARTICLE_NAMES.get(n); return g ? `${pre}${DAT[g]} ${tags}${n}${n === 'Niederlande' ? 'n' : ''}` : all; })
    .replace(OWNER, (_, tags: string, n: string) => `${GEN[ARTICLE_NAMES.get(n)!]} ${tags}${n}`)
    .replace(ISLES, '$1den Grenadinen')
    .replace(AFTER, (all, word: string, tags: string, n: string) => {
      const g = ARTICLE_NAMES.get(n), low = word.toLowerCase();
      if (!g) return all;
      let out = low === 'nach' ? `in ${ACC[g]}` : `${low} ${DATIVE.has(low) ? DAT[g] : ACC[g]}`;
      out = JOIN[out] ?? out;
      if (word !== low) out = out[0].toUpperCase() + out.slice(1);
      return `${out} ${tags}${n}${n === 'Niederlande' && DATIVE.has(low) ? 'n' : ''}`;
    })
    .replace(TO, (_, tags: string, n: string) => `${DAT[ARTICLE_NAMES.get(n)!]} ${tags}${n}${n === 'Niederlande' ? 'n' : ''}`)
    .replace(GIVE, (_, tags: string, n: string) => `${DAT[ARTICLE_NAMES.get(n)!]} ${tags}${n}${n === 'Niederlande' ? 'n' : ''}`)
    .replace(HIT, (_, tags: string, n: string) => `${ACC[ARTICLE_NAMES.get(n)!]} ${tags}${n}`)
    .replace(FIRST, (all, start: string, tags: string, n: string) => { const g = ARTICLE_NAMES.get(n)!; return g === 'p' ? all : `${start}${tags}${head(start, g === 'f' ? 'Die' : 'Der')} ${n}`; })
    .replace(MANY, many);
}
