// Namen, die nicht zu einem Land gehören: Meere und, auf der Geländekarte, Gebirge, Wüsten und Ebenen.

/** Meere: Breite, Länge, Schriftgröße in Weltkoordinaten, Name deutsch und englisch. */
export const SEAS: [number, number, number, string, string][] = [
  [30, -46, 84, 'Nordatlantik', 'North Atlantic'], [-26, -18, 78, 'Südatlantik', 'South Atlantic'], [8, -142, 100, 'Pazifischer Ozean', 'Pacific Ocean'],
  [28, 164, 74, 'Nordpazifik', 'North Pacific'], [-32, -112, 80, 'Südpazifik', 'South Pacific'], [-22, 80, 88, 'Indischer Ozean', 'Indian Ocean'],
  [-60, 40, 64, 'Südpolarmeer', 'Southern Ocean'], [82.5, 10, 46, 'Nordpolarmeer', 'Arctic Ocean'], [35, 18.2, 17, 'Mittelmeer', 'Mediterranean'],
  [56.2, 3.4, 16, 'Nordsee', 'North Sea'], [70, 2, 30, 'Nordmeer', 'Norwegian Sea'], [43.3, 34, 14, 'Schwarzes Meer', 'Black Sea'], [15, -74, 24, 'Karibik', 'Caribbean'],
  [25, -90, 22, 'Golf von Mexiko', 'Gulf of Mexico'], [15, 64, 28, 'Arabisches Meer', 'Arabian Sea'], [13, 88, 24, 'Golf von Bengalen', 'Bay of Bengal'],
  [14, 114.6, 20, 'Südchinesisches\nMeer', 'South China\nSea'], [40, 135, 18, 'Japanisches Meer', 'Sea of Japan'], [57, -178, 32, 'Beringmeer', 'Bering Sea'],
  [-38, 160, 36, 'Tasmansee', 'Tasman Sea'], [59.5, -85, 24, 'Hudson Bay', 'Hudson Bay'], [57, -52, 28, 'Labradorsee', 'Labrador Sea'], [74, 40, 26, 'Barentssee', 'Barents Sea'],
  [58, 19.8, 8, 'Ostsee', 'Baltic Sea'], [45.6, -5.4, 13, 'Golf von\nBiskaya', 'Bay of\nBiscay'], [38.4, 25, 6, 'Ägäis', 'Aegean'], [20.5, 38.3, 6, 'Rotes\nMeer', 'Red\nSea'], [26.8, 51.4, 5, 'Persischer Golf', 'Persian Gulf'],
  [0, 2, 24, 'Golf von Guinea', 'Gulf of Guinea'], [-19, 40.2, 12, 'Straße von\nMosambik', 'Mozambique\nChannel'], [10.4, 95.6, 13, 'Andamanen-\nsee', 'Andaman\nSea'], [-4.8, 111.4, 11, 'Javasee', 'Java Sea'],
  [18, 131, 28, 'Philippinensee', 'Philippine Sea'], [28.6, 125, 13, 'Ostchinesisches\nMeer', 'East China\nSea'], [35.4, 123.4, 10, 'Gelbes\nMeer', 'Yellow\nSea'], [53, 149, 24, 'Ochotskisches\nMeer', 'Sea of\nOkhotsk'],
  [-17, 154, 24, 'Korallenmeer', 'Coral Sea'], [-35, 130, 24, 'Große Australische\nBucht', 'Great Australian\nBight'], [73, -67, 18, 'Baffinbucht', 'Baffin Bay'], [57, -146, 26, 'Golf von Alaska', 'Gulf of Alaska'], [-46, -57, 22, 'Argentinische See', 'Argentine Sea'],
  [75, 160, 28, 'Ostsibirische See', 'East Siberian Sea'], [62, -36, 24, 'Irmingersee', 'Irminger Sea'], [12.2, 47.6, 6, 'Golf von Aden', 'Gulf of Aden'], [-10, 131, 9, 'Arafurasee', 'Arafura Sea'],
];
/** Gebirge, Wüsten und Ebenen für die Geländekarte: Breite, Länge, Schriftgröße, Neigung in Grad, Name deutsch und englisch. */
export const LANDS: [number, number, number, number, string, string][] = [
  [46.6, 9.6, 9, -8, 'Alpen', 'Alps'], [42.7, 0.4, 6, 6, 'Pyrenäen', 'Pyrenees'], [47.4, 25, 8, 40, 'Karpaten', 'Carpathians'], [43.1, 44, 8, 18, 'Kaukasus', 'Caucasus'], [61, 59.5, 20, -80, 'Ural', 'Urals'], [64.5, 13.6, 12, -52, 'Skanden', 'Scandes'], [39.5, -4, 10, 0, 'Meseta', 'Meseta'],
  [23, 8, 46, 0, 'Sahara', 'Sahara'], [32.4, -4, 10, -20, 'Atlas', 'Atlas'], [15, 14, 20, 0, 'Sahel', 'Sahel'], [9, 39.4, 11, 0, 'Hochland von\nÄthiopien', 'Ethiopian\nHighlands'], [-1, 23, 24, 0, 'Kongobecken', 'Congo Basin'], [-23, 22, 16, 0, 'Kalahari', 'Kalahari'], [-30.4, 28.4, 8, -52, 'Drakensberge', 'Drakensberg'],
  [20.4, 50.4, 14, -25, 'Rub al-Chali', 'Rub al Khali'], [32, 52, 14, 40, 'Zagrosgebirge', 'Zagros'], [35.4, 70, 10, -28, 'Hindukusch', 'Hindu Kush'], [28.6, 84.5, 15, 14, 'Himalaja', 'Himalayas'], [33, 88, 24, 0, 'Hochland von Tibet', 'Tibetan Plateau'], [39, 83, 13, 0, 'Taklamakan', 'Taklamakan'], [42.4, 78, 11, -6, 'Tian Shan', 'Tian Shan'], [48.6, 89.4, 11, 28, 'Altai', 'Altai'],
  [43, 106, 20, 0, 'Gobi', 'Gobi'], [62, 76, 30, 0, 'Westsibirisches Tiefland', 'West Siberian Plain'], [64, 101, 30, 0, 'Mittelsibirisches Bergland', 'Central Siberian Plateau'], [17, 77, 16, 0, 'Dekkan', 'Deccan'], [51.6, 66, 20, 0, 'Kasachensteppe', 'Kazakh Steppe'], [52, 38, 26, 0, 'Osteuropäische Ebene', 'East European Plain'],
  [47, -114, 28, 58, 'Rocky Mountains', 'Rocky Mountains'], [43, -101, 24, 78, 'Great Plains', 'Great Plains'], [38, -80.4, 12, -48, 'Appalachen', 'Appalachians'], [56, -96, 34, 0, 'Kanadischer Schild', 'Canadian Shield'], [24.6, -104.4, 11, 58, 'Sierra Madre', 'Sierra Madre'], [64.6, -152, 18, 0, 'Alaskakette', 'Alaska Range'],
  [-5, -62, 36, 0, 'Amazonasbecken', 'Amazon Basin'], [-22, -67.6, 22, 86, 'Anden', 'Andes'], [-12, -47, 20, 0, 'Brasilianisches\nBergland', 'Brazilian\nHighlands'], [-35.4, -64, 16, 0, 'Pampa', 'Pampas'], [-45, -69.6, 13, 80, 'Patagonien', 'Patagonia'],
  [-21, 124, 20, 0, 'Große Sandwüste', 'Great Sandy Desert'], [-28.6, 129, 18, 0, 'Große Victoria-Wüste', 'Great Victoria Desert'], [-27, 148.6, 12, 72, 'Great Dividing Range', 'Great Dividing Range'], [73, -40, 40, 0, 'Grönländischer\nEisschild', 'Greenland\nIce Sheet'],
];
