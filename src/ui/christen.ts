// Eigene Stadt umbenennen: ein kleines Fenster über dem Spiel. Es liegt außerhalb der Oberfläche, damit der laufende Neuaufbau die Eingabe nicht löscht.

import { CITY_NAME_MAX, type GameState } from '../sim';
import { lang, t } from './i18n';

export function askCityName(s: GameState, city: number, esc: (v: unknown) => string, done: (name: string) => void): void {
  const x = s.cities![city], box = document.createElement('dialog');
  box.className = 'christen';
  box.innerHTML = `<form method="dialog"><label><b>${esc(t('ctn_t'))}</b><input name="name" maxlength="${CITY_NAME_MAX}" autocomplete="off" enterkeyhint="done" value="${esc(x[lang()])}"></label><div class="row">
    <button type="submit" class="gold" value="ok">${esc(t('ctn_ok'))}</button>${x.was ? `<button type="submit" value="old">${esc(t('ctn_old', { x: x.was[lang()] }))}</button>` : ''}<button type="button" data-no>${esc(t('ctn_no'))}</button></div></form>`;
  box.addEventListener('keydown', (e) => e.stopPropagation()); // Tasten gelten hier dem Namen, nicht der Karte
  box.querySelector('[data-no]')!.addEventListener('click', () => box.close('no'));
  box.addEventListener('click', (e) => { if (e.target === box) box.close('no'); });
  box.addEventListener('close', () => { const name = box.querySelector('input')!.value, how = box.returnValue; box.remove(); if (how === 'ok') done(name); else if (how === 'old') done(''); });
  document.body.append(box);
  box.showModal();
  box.querySelector('input')!.select();
}
