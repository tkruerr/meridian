/** Zeile über dem Bild ohne das Datum in der Mitte: „Limonadenstand, 23.06.2026, 3 Mal gegossen“ oder „Kitchen, Jan 2, 2026, tower 1 of 3“ */
export const chapShort = (x: string): string => x.replace(/, (?:[A-Z][a-z]{2} \d{1,2}, |[^,·]*)\d{4}(?=,| ·)/, '');
