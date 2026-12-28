// Öffentliche Schnittstelle der Speicherschicht.
export { SaveError, type SaveErrorCode } from './errors';
export { FILE_EXTENSION, decodeSave, encodeSave, readHeader, type SaveHeader } from './format';
export { migrate, migrations, type Migration, type RawSave } from './migrations';
export { DB_NAME, IdbSaveStore, requestPersistence, type SaveEntry, type SaveKind, type SaveStore } from './store';
export { AUTOSAVE_SLOTS, KEPT_GAMES, autosave, chapterOf, lastChapter, loadChapter, loadFromSlot, loadNewest, saveChapter, saveToSlot } from './slots';
export { exportSlot, fileNameFor, importFile } from './file';
export { BUILD_ID, BUILD_TIME, GAME_VERSION } from './version';
