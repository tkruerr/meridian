// Namen für die Zahlungen im Kassenbuch (sim/cashbook.ts).
import { t } from './i18n';

/** Name einer Zahlung: der Titel der Entscheidung oder der Befehl, sonst nur ihr Bereich. */
export function cashName(key: string, tag?: string): string {
  const k = tag?.startsWith('dl_') ? tag : `kbt_${tag}`, x = tag ? t(k) : k;
  return x !== k ? x : t('kbk_' + key);
}
