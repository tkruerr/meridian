// Texte des Launchers. Eigene kleine Liste statt i18next, damit das Fenster sofort da ist.
// Die Sprache teilt er sich mit dem Spiel (localStorage "meridian.lang").
const de = {
  play: 'Spielen', playAnyway: 'Ohne Update spielen', resume: 'Letztes Spiel fortsetzen', update: 'Jetzt aktualisieren', retry: 'Erneut versuchen', manual: 'Von Hand herunterladen',
  starting: 'Spiel startet …', minimize: 'Minimieren', close: 'Schließen',
  checking: 'Suche nach Updates …', current: 'Meridian ist aktuell. {v}', updated: 'Aktualisiert. {v}', offline: 'Keine Verbindung zum Update-Server. Du kannst trotzdem spielen. {v}',
  offer: 'Neue Version vom {d} ist da.', again: 'Es gibt noch ein Update vom {d}. Starte es von Hand.',
  loading: 'Update wird geladen: {p} %', installing: 'Update wird installiert. Meridian startet gleich neu.',
  err_offline: 'Der Download ist abgebrochen. Prüfe deine Internetverbindung.', err_checksum: 'Die geladene Datei war beschädigt und wurde gelöscht.',
  err_write: 'Meridian darf in diesem Ordner keine Dateien ändern.', err_install: 'Der Installer ließ sich nicht starten.', err_start: 'Das Spiel ließ sich nicht öffnen. Starte Meridian neu.', err_other: 'Das Update hat nicht geklappt.',
  version: 'Version {n} vom {d}', last: 'Letzter Spielstand: {g}',
  news: 'Neuigkeiten', changes: 'Änderungen', changesNew: 'Änderungen ({n} neu)', fresh: 'Neu', noChanges: 'Die Liste erscheint, sobald eine Verbindung besteht.',
  older: 'Ältere Neuigkeiten', newer: 'Neuere Neuigkeiten', where: '{a} bis {b} von {n}',
  auto: 'Updates automatisch installieren', lang: 'English',
};
const en: Record<keyof typeof de, string> = {
  play: 'Play', playAnyway: 'Play without updating', resume: 'Continue last game', update: 'Update now', retry: 'Try again', manual: 'Download manually',
  starting: 'Starting game …', minimize: 'Minimise', close: 'Close',
  checking: 'Checking for updates …', current: 'Meridian is up to date. {v}', updated: 'Updated. {v}', offline: 'Can’t reach the update server. You can still play. {v}',
  offer: 'A new version from {d} is available.', again: 'There is another update from {d}. Start it yourself.',
  loading: 'Downloading update: {p}%', installing: 'Installing update. Meridian will restart in a moment.',
  err_offline: 'The download was interrupted. Check your internet connection.', err_checksum: 'The downloaded file was damaged and has been deleted.',
  err_write: 'Meridian isn’t allowed to change files in this folder.', err_install: 'The installer couldn’t be started.', err_start: 'The game couldn’t be opened. Restart Meridian.', err_other: 'The update didn’t work.',
  version: 'Version {n} from {d}', last: 'Last saved game: {g}',
  news: 'News', changes: 'Changes', changesNew: 'Changes ({n} new)', fresh: 'New', noChanges: 'The list appears once you are connected.',
  older: 'Older news', newer: 'Newer news', where: '{a} to {b} of {n}',
  auto: 'Install updates automatically', lang: 'Deutsch',
};

export type Key = keyof typeof de;
export type Lang = 'de' | 'en';
let current: Lang = 'de';
try { current = (localStorage.getItem('meridian.lang') ?? (navigator.language.startsWith('de') ? 'de' : 'en')) === 'en' ? 'en' : 'de'; } catch { /* kein Speicher */ }

export const lang = () => current;
export function setLang(l: Lang): void {
  current = l;
  try { localStorage.setItem('meridian.lang', l); } catch { /* egal */ }
}
export const t = (k: Key, o: Record<string, string | number> = {}) => (current === 'de' ? de : en)[k].replace(/\{(\w)\}/g, (_, n: string) => String(o[n] ?? ''));
export const day = (iso: string, time = false) =>
  new Date(iso).toLocaleString(current === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', ...(time ? { hour: '2-digit', minute: '2-digit' } : {}) });
