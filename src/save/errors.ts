// Fehler beim Laden von Spielständen. `code` erlaubt der Oberfläche passende Hinweise.

export type SaveErrorCode =
  | 'not-a-save' // keine Meridian-Datei
  | 'corrupt' // Prüfsumme oder Inhalt kaputt
  | 'newer' // stammt aus einer neueren Spielversion
  | 'missing-migration' // Lücke in der Migrationskette (Programmierfehler)
  | 'not-found';

export class SaveError extends Error {
  constructor(
    readonly code: SaveErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'SaveError';
  }
}
