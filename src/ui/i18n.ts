import i18next from 'i18next';

const de = {
  title: 'meridian',
  pick: 'Wähle ein Land auf der Karte, das du führen willst.',
  play: 'Als {{name}} spielen',
  watch: 'Nur zuschauen',
  gold: 'Gold', manpower: 'Rekruten', income: 'Einkommen/Tag', army: 'Truppen', cells: 'Fläche', pop: 'Einwohner',
  tech: 'Kampfkraft', area: 'km²',
  recruit: 'Armee aufstellen ({{cost}} Gold)', declare: 'Krieg erklären', peace: 'Frieden anbieten',
  atWar: 'Im Krieg mit dir', truce: 'Waffenstillstand', you: 'Dein Land', enemies: 'Kriege',
  armies: '{{n}} Armeen ausgewählt, {{men}} Soldaten', armyHint: 'Tippe auf die Karte, um sie dorthin zu schicken.',
  merge: 'Zusammenlegen', split: 'Teilen', disband: 'Auflösen', deselect: 'Abwählen',
  selectAll: 'Alle Armeen wählen',
  help: 'Armee antippen zum Auswählen, Umschalt-Klick für mehrere. Karte ziehen und scrollen zum Bewegen und Zoomen. Leertaste pausiert.',
  ev_war: '{{a}} erklärt {{b}} den Krieg', ev_peace: 'Frieden zwischen {{a}} und {{b}}',
  ev_capital: '{{by}} erobert die Hauptstadt von {{c}}', ev_eliminated: '{{c}} wurde ausgelöscht',
  ev_peaceRejected: '{{to}} lehnt Frieden mit {{from}} ab', ev_armyDestroyed: 'Eine deiner Armeen wurde vernichtet',
  ev_recruitFailed_money: 'Nicht genug Gold', ev_recruitFailed_manpower: 'Nicht genug Rekruten', ev_noPath: 'Kein Weg dorthin (neutrales Gebiet)',
  offer: '{{from}} bietet dir Frieden an.', accept: 'Annehmen', reject: 'Ablehnen',
  lang: 'EN', paused: 'Pause',
  saves: 'Spielstände', saveNow: 'Jetzt speichern', load: 'Laden', loadGame: 'Spielstand laden', import: 'Datei importieren',
  export: 'Als Datei exportieren', del: 'Löschen', delConfirm: 'Wirklich löschen?', close: 'Schließen',
  noSaves: 'Noch keine Spielstände.', saved: 'Gespeichert.', imported: 'Datei importiert.',
  migrated: 'Spielstand aus einer älteren Version wurde übernommen.',
  backupHint: 'Alle 30 Spieltage wird automatisch gespeichert. Der Browser kann Daten löschen: exportiere wichtige Spielstände als Datei. Dateien lassen sich auch einfach aufs Fenster ziehen.',
  'err_not-a-save': 'Das ist keine Meridian-Spielstanddatei.', err_corrupt: 'Der Spielstand ist beschädigt.',
  err_newer: 'Der Spielstand stammt aus einer neueren Version. Bitte das Spiel aktualisieren.',
  'err_not-found': 'Spielstand nicht gefunden.', 'err_missing-migration': 'Dieser Spielstand kann noch nicht übernommen werden.',
  sound: 'Klang', vol_master: 'Gesamt', vol_music: 'Musik', vol_sfx: 'Effekte', mute: 'Stumm (Taste M)',
  soundHint: 'Musik und Effekte entstehen live im Browser, ganz ohne Downloads.',
  pauseKey: 'Pause (Leertaste)', speedKey: '{{days}} Tage pro Sekunde (Taste {{n}})',
  overTitle: 'Dein Land ist gefallen', overText: '{{name}} wurde am {{date}} ausgelöscht.',
  overWatch: 'Weiter zuschauen', overRestart: 'Neues Spiel',
};
const en: typeof de = {
  title: 'meridian',
  pick: 'Pick a country on the map to lead.',
  play: 'Play as {{name}}',
  watch: 'Just watch',
  gold: 'Gold', manpower: 'Manpower', income: 'Income/day', army: 'Troops', cells: 'Area', pop: 'Population',
  tech: 'Combat power', area: 'km²',
  recruit: 'Raise army ({{cost}} gold)', declare: 'Declare war', peace: 'Offer peace',
  atWar: 'At war with you', truce: 'Truce', you: 'Your country', enemies: 'Wars',
  armies: '{{n}} armies selected, {{men}} soldiers', armyHint: 'Tap the map to send them there.',
  merge: 'Merge', split: 'Split', disband: 'Disband', deselect: 'Deselect',
  selectAll: 'Select all armies',
  help: 'Tap an army to select it, shift-click for several. Drag and scroll the map to pan and zoom. Space pauses.',
  ev_war: '{{a}} declares war on {{b}}', ev_peace: 'Peace between {{a}} and {{b}}',
  ev_capital: '{{by}} captures the capital of {{c}}', ev_eliminated: '{{c}} has been eliminated',
  ev_peaceRejected: '{{to}} rejects peace with {{from}}', ev_armyDestroyed: 'One of your armies was destroyed',
  ev_recruitFailed_money: 'Not enough gold', ev_recruitFailed_manpower: 'Not enough manpower', ev_noPath: 'No route there (neutral territory)',
  offer: '{{from}} offers you peace.', accept: 'Accept', reject: 'Reject',
  lang: 'DE', paused: 'Paused',
  saves: 'Saved games', saveNow: 'Save now', load: 'Load', loadGame: 'Load game', import: 'Import file',
  export: 'Export as file', del: 'Delete', delConfirm: 'Really delete?', close: 'Close',
  noSaves: 'No saved games yet.', saved: 'Saved.', imported: 'File imported.',
  migrated: 'Saved game from an older version was converted.',
  backupHint: 'The game autosaves every 30 game days. Browsers may clear data: export important games as files. You can also drop files onto the window.',
  'err_not-a-save': 'This is not a Meridian save file.', err_corrupt: 'The saved game is damaged.',
  err_newer: 'This saved game is from a newer version. Please update the game.',
  'err_not-found': 'Saved game not found.', 'err_missing-migration': 'This saved game cannot be converted yet.',
  sound: 'Sound', vol_master: 'Master', vol_music: 'Music', vol_sfx: 'Effects', mute: 'Mute (M key)',
  soundHint: 'Music and effects are generated live in the browser, no downloads needed.',
  pauseKey: 'Pause (space bar)', speedKey: '{{days}} days per second (key {{n}})',
  overTitle: 'Your country has fallen', overText: '{{name}} was eliminated on {{date}}.',
  overWatch: 'Keep watching', overRestart: 'New game',
};

export function initI18n(): void {
  let lng = 'de';
  try { lng = localStorage.getItem('meridian.lang') || (navigator.language.startsWith('de') ? 'de' : 'en'); } catch { /* egal */ }
  void i18next.init({ lng, resources: { de: { translation: de }, en: { translation: en } }, interpolation: { escapeValue: false } });
}

export function setLang(l: 'de' | 'en'): void {
  void i18next.changeLanguage(l);
  try { localStorage.setItem('meridian.lang', l); } catch { /* egal */ }
}

export const t = (k: string, o: Record<string, unknown> = {}) => i18next.t(k, o) as string;
export const lang = () => (i18next.language === 'en' ? 'en' : 'de');
