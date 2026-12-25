// Texte zum Verhalten der Bots. Wird in i18n.ts mit den übrigen Texten zusammengeführt.

export const deBots = {
  ev_massing: 'Aufklärung: {{c}} zieht Truppen an unserer Grenze zusammen. Verstärke die Grenze oder suche Verbündete, das kann den Angriff noch verhindern',
  ev_massingEnd: '{{c}} zieht seine Truppen von unserer Grenze ab',
  ev_autoPause_massing: 'Spiel angehalten: Truppen an deiner Grenze (Leertaste spielt weiter)',
  newsBots: 'Klügere Gegner: Sie sammeln Truppen, greifen gemeinsam an, schützen ihre Hauptstadt und halten zu ihren Freunden. Deine Aufklärung warnt dich vor einem Aufmarsch.',
  sit_massing: '{{c}} sammelt Truppen an deiner Grenze',
};
export const enBots: typeof deBots = {
  ev_massing: 'Reconnaissance: {{c}} is massing troops on our border. Reinforce it or look for allies, that may still prevent the attack',
  ev_massingEnd: '{{c}} is pulling its troops back from our border',
  ev_autoPause_massing: 'Game paused: troops on your border (space to continue)',
  newsBots: 'Smarter opponents: they mass troops, attack together, guard their capital and stand by their friends. Your reconnaissance warns you of a build-up.',
  sit_massing: '{{c}} is massing troops on your border',
};
