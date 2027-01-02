# Meridian

![Startbildschirm: Truppen landen vor einer Weltkugel im Abendlicht](docs/bilder/start.webp)

Echtzeit-Weltstrategie im Browser: Du führst eines von 199 Ländern durch Krieg, Handel und Diplomatie. Hobbyprojekt mit TypeScript, Vite und PixiJS.

| | |
|---|---|
| ![Europa bei Nacht mit leuchtenden Städten](docs/bilder/nacht.webp) | ![Front mit Schützengräben und verbrannter Erde](docs/bilder/front.webp) |
| Nachts leuchten die Städte. | An der Front brennt die Erde. |
| ![Mitteleuropa mit bunten Wäldern im Herbst](docs/bilder/herbst.webp) | ![Konstruktionsbüro mit der Blaupause eines Gewehrs](docs/bilder/konstruktion.webp) |
| Die Wälder folgen den Jahreszeiten. | Im Konstruktionsbüro entwirfst du eigene Ausrüstung. |

## Loslegen

```bash
npm install
npm run dev        # Spiel im Browser starten
npm test           # Simulationstests
npm run data:fetch && npm run data:build   # Weltdaten neu bauen (optional)
```

## Steuerung

| Was | Maus / Taste |
|---|---|
| Armee oder Land wählen | Linksklick (Armee-Stapel werden zusammen gewählt) |
| Mehrere Armeen | Umschalt + Klick oder Umschalt + Ziehen (Rahmen) |
| Armeen losschicken | Rechtsklick auf das Ziel (Touch: antippen) |
| Selbstständig vorrücken | Knopf im Armee-Panel oder V |
| Armee aufstellen | R, Umschalt + R für 5 auf einmal |
| Alle Armeen / nächste untätige Armee | A / N |
| Zur Hauptstadt | H |
| Diplomatische Karte | D |
| Kartenansicht wechseln | L |
| Fenster (Forschung, Städte, Handel, Staat, Militär, Geheimdienst, Weltrat, Weltwunder, Aufträge) | F1 bis F9 oder Leiste links |
| Pause, Tempo | Leertaste, 1–4 |
| Abwählen, zurück zur Übersicht | Esc (zweimal) |
| Stumm | M |
| Spielhilfe | ? |
| Vollbild | F (in der Windows-App auch F11) |

## So funktioniert das Spiel

### Einführung und Spielhilfe

Beim ersten Spiel führen dich Otto, Mara und Emil in sieben Handgriffen durch die Grundlagen: Armee wählen, losschicken, Zeit starten und anhalten, forschen, bauen, ein Nachbarland ansehen. Die passende Stelle leuchtet, und weiter geht es, sobald du es getan hast. Jeder Schritt lässt sich überspringen, die ganze Einführung jederzeit beenden.

Das Fragezeichen oben (Taste ?) öffnet die Spielhilfe mit Suche. Sie erklärt jedes Thema kurz und springt mit „Zeig es mir“ an die richtige Stelle. Solange sie offen ist, steht die Zeit. Ist ein Fenster offen, zeigt sie gleich das passende Thema, und gepunktet unterstrichene Begriffe im Länderblatt führen direkt zur Erklärung. Neue Themen kommen in `src/ui/help.ts`, die Schritte der Einführung stehen in `src/ui/coach.ts`.

### Bedienung und Übersicht

Ein neues Spiel startest du im Spielstände-Fenster („Neues Spiel“, zweimal klicken); das laufende wird vorher automatisch gesichert. Dort kannst du auch „Aufgeben“ (ebenfalls zweimal klicken): Dann folgt die Bilanz mit Chronik und Zeitraffer, und du kannst trotzdem weiterspielen oder zuschauen.

Das Spiel hält von selbst an, wenn dir der Krieg erklärt wird oder deine Hauptstadt fällt. In den Einstellungen (Lautsprecher oben) lässt sich das ändern und auch für Angebote oder verlorene Armeen einschalten.

Meldungen stehen unten links in zwei Reitern. „Für dich“ zeigt, was dein Land betrifft: Wichtiges bleibt oben, bis du es abhakst, und eine neue Nachricht zur selben Sache löst die alte ab. „Welt“ zeigt standardmäßig nur Geschehen aus deiner Nähe (Nachbarn, Partner, Gegner und die fünf Großmächte); auch das lässt sich in den Einstellungen umstellen. Die Glocke oben zählt, was noch nicht abgehakt ist, und blendet das Fenster ein und aus.

Entscheidungen verdrängen einander nicht: Eine liegt offen, die übrigen warten als Zeilen darunter und lassen sich antippen; „Später“ legt die offene dazu. Solange eine Frage offen liegt, steht die Zeit; nach der Antwort geht es im alten Tempo weiter. „Später“, die Leertaste oder ein selbst gewähltes Tempo lassen sie weiterlaufen. Nur Karten, die etwas Laufendes begleiten (Wahlkampf, Weltordnung, Verschwörung), bremsen die Zeit bloß. Abschalten lässt sich das in den Einstellungen.

**Weniger Fragen (`src/ui/asks.ts`):** Voreingestellt wirst du „Selten“ gefragt. Solange eine Frage wartet und einige Sekunden nach jeder Antwort kommt keine neue dazu, auch bei hohem Tempo; Angriffe und Notfälle ausgenommen. Kleine Abenteuer und Nebensachen schlagen sich nicht mehr von selbst auf: Sie liegen unter „Wenn du Lust hast“ und lassen sich ausblenden. Die Frist einer Frage läuft erst ab, wenn sie zu sehen war, bei Einladungen nach 30 Sekunden.

Ohne Auswahl zeigt das Seitenpanel die „Lage“: Belagerung, Verluste, Bedrohung, Kriegsmüdigkeit und offene Forderungen, aber auch Gelegenheiten wie eine mögliche Unterwerfung, Eingliederung oder ein bezahlbares Großprojekt. Ein Klick springt zum betroffenen Land. Darunter lässt sich die Liste „Deine Armeen“ aufklappen: Ort, Zustand, Stärke und Moral jeder Armee; ein Tipp wählt sie aus, praktisch auf dem Handy.

Die Rangliste und der Endbildschirm zeigen eine Chronik deines Reiches: Kriege, Frieden, eroberte Hauptstädte, Bündnisse und Vasallen mit Datum. Sie wird mit dem Spielstand gespeichert.

Dort läuft auch „Die Welt im Zeitraffer“: Alle 120 Tage wird eine verkleinerte Weltkarte festgehalten; „Abspielen“ zeigt, wie sich die Grenzen seit Spielbeginn verschoben haben, dein Land hervorgehoben. Auch das steckt im Spielstand.

### Wirtschaft und Gold

Jedes Land hat neben dem Einkommen seiner Gebiete ein kleines Grundeinkommen, damit auch Kleinstaaten wie Estland oder Island wenigstens eine Armee unterhalten können.

Gold lässt sich im eigenen Land in „Wirtschaft ausbauen“ stecken: dauerhaft +10 % Einkommen, kostet 120 Tage Einkommen (jeder weitere Ausbau 35 % mehr), höchstens alle 60 Tage. Die KI macht das im Frieden mit überschüssigem Gold auch.

Großprojekte geben dem Gold im Spätspiel ein Ziel: Handelsnetz (+15 % Einkommen), Festungsring (längere Belagerung der Hauptstadt), Militärakademie (+6 % Kampfkraft), Verwaltungsreform (halbe Verwaltungskosten) und Wehrreform (+25 % Rekruten). Eins zur Zeit, ein Jahr Bauzeit, jedes weitere kostet 50 % mehr; auch die KI baut sie.

Große Reiche kosten Verwaltung: Für jede Verdopplung der Fläche gegenüber dem Ursprungsland gehen 15 % des Einkommens ab, höchstens 50 %. Wachsen lohnt sich weiter, nur immer weniger.

Sind die Rekruten aufgebraucht, kannst du Söldner anwerben: 10.000 Mann ohne Rekruten, aber zum achtfachen Preis und mit dreifachem Unterhalt. Der Markt hat drei Trupps; jeder angeworbene ist erst nach 120 Tagen wieder verfügbar.

### Krieg und Eroberung

Hauptstädte fallen erst nach einer Belagerung: eine Armee muss neben oder auf ihr stehen, bis die Belagerungszeit (30 bis 60 Tage, je nach Einwohnern) um ist. Nur Rückzug oder Abziehen beendet sie; Entsatz muss den Belagerer also angreifen. Während der Belagerung entstehen neue Truppen des Belagerten in der nächsten sicheren Provinz.

Erklärt dir jemand den Krieg, hält das Spiel an. Das Protokoll nennt den Grund: Rückeroberung, verweigerter Tribut, Koalition, Feindschaft oder weil man dich für leichte Beute hält. Im Panel eines Landes steht die Beziehung als Wort (freundlich bis feindselig) und sein Wesen (kriegerisch, ausgeglichen, friedfertig). Im Panel eines Kriegsgegners steht die Kriegsbilanz: ab +50 nimmt er eine Unterwerfung an, ab −5 einen Frieden. Wer die gegnerische Hauptstadt hält, bekommt +40.

Geschwächte Armeen füllen sich im eigenen Kerngebiet langsam wieder auf (2 % der Sollstärke pro Tag), solange sie nicht kämpfen. Das kostet Rekruten und Gold wie das Aufstellen.

Erobertes Land bringt nur halbes Einkommen, solange es das frühere Land noch gibt. Ist ein Land ganz erobert, wird sein Gebiet eingegliedert: sein Einkommen steigt über zwei Jahre auf das volle, danach zählt es wie eigenes. Bis dahin kann sich das Land wieder erheben: Es ersteht mit seinem Kerngebiet neu und erklärt dir mit zwei Armeen den Krieg, umso eher, je kriegsmüder du bist und solange du Krieg führst. Mit „Aufstände schüren“ (Panel eines Rivalen, der solche Länder hält) zahlst du 90 Tage Einkommen, damit dort ein Jahr lang deutlich eher Aufstände ausbrechen.

Krieg um eigenes Kernland (ab 5 Feldern, die der Gegner hält) gilt als Rückeroberung: Er erhöht deine Bedrohung nicht und verärgert die Nachbarn nicht. Der Kriegsknopf sagt es vorher.

Lange Kriege machen kriegsmüde: Die Müdigkeit steigt mit jedem Kriegstag (schneller, wenn der Feind dein Kernland hält), kostet bis zu 25 % des Einkommens und klingt in einem Jahr Frieden ab. Kriegsmüde Länder nehmen Frieden eher an; „Moral stärken“ senkt sie gegen Gold.

Statt besetztes Land zu behalten, kannst du im Krieg „Land gegen Gold“ anbieten: Du gibst das besetzte Kerngebiet zurück, der Gegner zahlt bis zu 180 Tage seines Einkommens, und deine Bedrohung sinkt wieder. Auch sonst gilt: Verlierst du erobertes Land, etwa an eine Koalition, sinkt deine Bedrohung halb so stark, wie die Eroberung sie gehoben hat.

Nachbarn sind auch Länder, die nur eine schmale Meerenge trennt (bis etwa 270 km offenes Meer), etwa Japan und Korea oder Großbritannien und Frankreich. So führen auch Inselstaaten Kriege, fordern Tribut und suchen Bündnisse; Armeen setzen über das Meer über.

### Forschung, Städte und Handel

Die 32 Technologien stehen in vier Zweigen. Ein Klick auf eine ferne Technologie merkt alle Zwischenschritte vor; ohne Auswahl forscht dein Land an der billigsten weiter. Ein höheres Forschungsbudget kostet Einkommen. Was viele Länder schon können, ist billiger.

**Geistesblitze** verbinden die Forschung mit dem Spiel: Unter jeder Technologie steht eine Bedingung, etwa zwei Fabrikstufen für die Industrie oder drei Armeen auf feindlichem Land für die Logistik. Wer sie erfüllt, spart 35 % der Forschung, auch im Voraus. Das gilt für alle Länder gleich. Im Forschungsfenster nennt „Geistesblitze zum Greifen nah“ (`src/sim/spark.ts`) bis zu drei, die ein Klick näher bringt, mit Preis und gesparter Zeit. Der Forschungsminister lässt dafür bauen, wenn die Zeit den Preis wert ist (0,35 Tage Einkommen je gespartem Tag).

**Geld anlegen** (`stakes` in `src/sim/advice.ts`): Das Fenster „Staat“ hat eine Seite „Haushalt“ mit Einnahmen, Ausgaben und Kassenbuch. Dazwischen steht, was mehr Gold am Tag bringt: Wirtschaft ausbauen, Großprojekte, die günstigste Fabrik, der beste Hafen, der nächste Abschnitt der Handelsroute, das Vorratslager und Reisewerbung. Jede Zeile nennt Preis, Ertrag und die Zeit, bis sie sich bezahlt gemacht hat, das Schnellste steht oben. Sind alle Baustellen belegt, setzt ein Klick die Fabrik oder den Hafen auf die Bauliste.

**Rat zum Staatskurs** (`src/sim/coursetip.ts`): Steht das Land noch auf „Ausgleich“ und liegt der doppelte Preis in der Kasse, schlägt „Lage“ eine Richtung vor: bei Unruhe Wohlfahrt, im Krieg Militärstaat, Wissenschaft, wenn das Land mehr Stufen Universität als Fabrik und Hafen hat, und sonst Handelsnation, falls sie sich in zwei Jahren bezahlt macht. Eine selbst gewählte Richtung redet niemand dem Spieler aus. Unter „Geld anlegen“ steht die Handelsnation mit Preis und Ertrag.

**Patente** (`src/sim/patent.ts`): Wer eine Technologie als erstes Land der Welt erforscht, hält drei Jahre lang das Patent. Jedes Land, das sie danach selbst erforscht, zahlt einmal 15 % eines Tageseinkommens je Stufe, bis der Erfinder 25 Tage Einkommen eingenommen hat. Feinde zahlen nichts, gestohlene und im Vertrag überlassene Technologien kosten auch nichts. Unter der laufenden Forschung steht, wer sonst noch daran arbeitet und wer vorn liegt. Unter „Wissen teilen“ kannst du ein Patent der Welt schenken: Dann endet es, und alle Länder ohne Krieg mit dir mögen dich etwas mehr (+3).

**Forschungsbund** (`src/sim/scholar.ts`): Mit einem Land, das dich mag (ab +30), gründest du im Forschungsfenster unter „Wissen teilen“ für 20 Tage Einkommen einen Bund. Was der Partner schon kann, erforschst du 40 % schneller, woran er gerade selbst arbeitet, 25 %, alles andere 10 %, und er lernt genauso von dir. Es gibt nur einen Bund zugleich. Er zerbricht bei Krieg oder wenn die Beziehung unter +10 fällt; austreten kostet 15 Punkte Beziehung, und der nächste ist erst nach 180 Tagen möglich. Kennen beide alle Technologien, gehen neue Durchbrüche 25 % schneller, und 40 %, wenn der Partner denselben schon geschafft hat; die Auswahl zeigt dann, wie viele Tage es noch sind.

793 Städte liegen auf der Karte. Jede lässt sich mit Fabrik, Kaserne, Festung, Universität, Hafen (nur in Meeresnähe) und Flugplatz in je drei Stufen ausbauen, anfangs höchstens drei Baustellen gleichzeitig. Schnellbahnen und Automatisierung bringen je eine mehr, dazu je 15 Städte eine (höchstens drei). Festungsstädte fallen erst nach 12 Belagerungstagen je Stufe. Wird eine Stadt erobert, verliert jedes Gebäude eine Stufe.

**Wachsende Städte** (`src/sim/bloom.ts`): Einmal im Monat ändert sich die Einwohnerzahl jeder Stadt. Ausbaustufen (0,15 % im Jahr je Stufe), Prachtbauten, gute Stimmung und das Gesundheitswesen ziehen Leute an; Hunger, Krieg und Besatzung vertreiben sie, höchstens 4 % im Jahr in beide Richtungen und insgesamt zwischen halber und doppelter Anfangsgröße. Ein Viertel des durchschnittlichen Wachstums kommt beim Einkommen an (höchstens 15 %). Runde Einwohnerzahlen feiert deine Stadt mit einem Punkt Stabilität. Das gilt für alle Länder gleich.

**Baupläne** (`src/sim/blueprint.ts`): Wissen ist eine Ware. Von Ländern, die dich mögen (ab +15), kaufst du dort den Plan einer Technologie, die sie schon können und die du als Nächstes erforschen könntest; er nimmt 40 % der Forschung ab. Der Preis richtet sich nach den gesparten Tagen (0,35 Tage Einkommen je Tag, im Forschungsbund die Hälfte). Umgekehrt verkaufst du alle 90 Tage einen eigenen Plan für höchstens 15 Tage deines Einkommens und gewinnst 4 Punkte Beziehung, dafür holt das Land auf. Reiche Bots kaufen auch untereinander, höchstens einmal im Jahr.

**Vorschläge nach Themen** (`groupLines` in `src/ui/lines.ts`): Zugeklappt zeigt die „Lage“ nur das Wichtigste. Aufgeklappt stehen Warnungen oben, und ab sechs Vorschlägen ordnen Überschriften den Rest: Gold und Städte, Forschung, Heer, Ausland, Dein Land. Ein neuer Hinweis mit eigenem Schlüssel `k` gehört in `BY_KEY`, sonst entscheidet das Fenster, das er öffnet.

**Vorschläge mit einem Klick**: Der beste Ausbau, der nächste Abschnitt der Handelsroute und das beste Handelsabkommen lassen sich direkt unter „Lage“ in Auftrag geben. Danach nennt eine Zeile, was passiert ist (`src/ui/done.ts`).

**Einkommen seit einem Monat** (`src/sim/shift.ts`): Alle zehn Tage merkt sich das Spiel, woraus das Einkommen des Spielers besteht. Im Haushalt steht darunter der Vergleich mit dem Stand vor einem Monat: die größten fünf Gründe mit dem Gold am Tag, das sie gebracht oder gekostet haben, etwa Weltmaschine, Ideenkarten oder eine gerissene Handelsroute. Das Einkommen ist ein Produkt aus Land, Weltlage, Städten und Zuschlägen; das logarithmische Mittel verteilt den Unterschied ohne Rest auf alle Gründe. Fällt es um 8 % oder mehr, nennt die „Lage“ den wichtigsten.

**Kassenbuch** (`src/sim/cashbook.ts`): Unter dem Staatshaushalt stehen die einmaligen Zahlungen der letzten zwölf Monate nach Bereichen (Bauen, Truppen, Handel und Kredite, Diplomatie, Innenpolitik, Belohnungen, Ereignisse) und die letzten sechs Beträge mit Datum. Unter jedem Bereich nennt es die drei größten Posten beim Namen (`cashParts`), etwa Nachtschicht, Weltspiele oder den Titel einer Entscheidung. Jeder Befehl des Spielers und seiner Minister wird gebucht (`book`), am Tagesende kommt dazu, was weder täglicher Posten noch schon gebucht ist (`closeDay`). Das Kassenbuch misst nur und ändert nichts am Verlauf.

**Bauliste** (`src/sim/worklist.ts`): Sind alle Baustellen belegt, fehlt Gold oder baut die Stadt gerade, setzt ein Klick den Ausbau auf eine Liste mit bis zu 12 Punkten. Sobald es geht, beginnt der nächste Punkt von selbst, bezahlt wird erst dann. Geht eine Stadt verloren, fallen ihre Punkte weg.

**Bautrupps** (`src/sim/crew.ts`): Für 15 Tage Einkommen wirbt ein Land dauerhaft einen Trupp an und hat damit eine Baustelle mehr, höchstens vier. Jeder weitere kostet 15 Tage mehr als der vorige. Mehr Baustellen als Städte gibt es nicht. „Lage“ weist darauf hin, wenn alle Baustellen belegt sind und danach noch 120 Tage Einkommen in der Kasse lägen; der Wirtschaftsminister und Bots werben dann von selbst an.

**Nachtschicht** (`src/sim/nightshift.ts`): Neben jeder laufenden Baustelle im Städtefenster steht ein Mond. Ein Klick halbiert die übrige Bauzeit, einmal je Ausbau, zum Baupreis anteilig für die noch fehlende Zeit. Im Krieg raten „Lage“ und der Wirtschaftsminister bei Festungen dazu.

**Forschungspreis** (`src/sim/prize.ts`): Unter der laufenden Forschung schreibst du einen Preis aus. Er spart ein Viertel der ganzen Arbeit, einmal je Fach, und kostet einen halben Tag Einkommen je gespartem Tag. „Lage“ und der Forschungsminister raten im Frieden dazu, wenn danach noch 90 Tage Einkommen in der Kasse liegen. Der Minister verkauft außerdem Baupläne an Freunde, wenn sie mindestens 4 Tage Einkommen bringen.

**Vorgaben für Minister** (`guideDeputy` in `src/sim/deputy.ts`): Hast du Aufgaben abgegeben, legst du unter den Ministern fest, wie viel Gold sie liegen lassen (10, 60 oder 250 Tage Einkommen) und was der Wirtschaftsminister in den Städten zuerst baut: ausgewogen, Fabriken und Häfen oder Universitäten.

**Tourismus** (`src/sim/tourism.ts`): Besucher bringen jedem Land einen kleinen Anteil am eigenen Einkommen: 0,8 % je fertigem Prachtbau, 1,5 % je Weltwunder, 0,25 % je warmer Hafenstadt (höchstens vier) und 0,15 % je Handelsabkommen (höchstens sechs), zusammen höchstens 6 %. Hohe Stabilität hebt den Anteil bis auf das 1,2-Fache, niedrige senkt ihn, im Krieg bleibt nur ein Fünftel. Reisewerbung kostet zwei Tage Einkommen und verdoppelt die Gäste 180 Tage lang. „Lage“, der Wirtschaftsminister und Bots nutzen sie, wenn sie mindestens das Anderthalbfache ihres Preises einbringt. Im Städtefenster zeigt die Seite „Besucher“, was wie viel ausmacht. Bringt Werbung weniger, als sie kostet, sagt die Seite „Besucher“ das; bringt sie nichts, ist der Knopf gesperrt.

**Weltausstellung** (`src/sim/expo.ts`): Etwa alle vier Jahre sucht die Welt 60 Tage lang einen Gastgeber. Punkte bringen die beste Stadt (ab 4 Ausbaustufen), Prachtbauten, Wissen, Ruf und Stimmung, dazu ein Gebot von 5, 12 oder 25 Tagen Einkommen. Drei andere Länder bieten geheim mit, die Seite „Besucher“ nennt die Aussicht für jedes Gebot, und bei einer Absage kommt das Gold zurück. Der Gastgeber baut 180 Tage und ist dann 180 Tage lang geöffnet: +5 % Einkommen, Beziehung +4 zu allen, mit denen er keinen Krieg hat, und die laufende Forschung springt um 25 %. Krieg im Land beendet alles. Danach bleibt ein Turm, der dauerhaft 1 % bringt; jedes Land ist nur einmal dran. Wer nicht Gastgeber ist, baut für 3 Tage Einkommen einen Pavillon (Beziehung +8, Forschung +12 %). „Lage“ und der Wirtschaftsminister nutzen beides.

**Neue Viertel** (`src/sim/quarter.ts`): Zwergstaaten ohne jeden Bauplatz, etwa Singapur, Malta oder Luxemburg, bauen stattdessen ihre Hauptstadt um. Unter „Neu gründen“ stehen Bankenviertel (+5 % Einkommen), Campus (+15 % Forschung) und Altstadt (+4 Stabilität, +10 % Handelsgewinn), jedes einmal und eines nach dem anderen. Ein Viertel kostet 45 Tage Einkommen, wächst zwei Jahre und bringt dabei in drei Schritten zusammen 6 % mehr aus dem Kernland. „Lage“ und Wirtschaftsminister schlagen es vor, sobald danach 15 Tage Einkommen übrig bleiben.

**Rat zu neuen Städten** (`foundCounsel` in `src/sim/found.ts`): „Lage“ und der Wirtschaftsminister schlagen im Frieden eine Gründung vor, wenn danach 60 Tage Einkommen übrig bleiben. Fehlt ein Rohstoff, liegt die Stadt an seinem Vorkommen, sonst tief im Land. Ist im Land kein Platz mit genug Abstand, etwa in Nepal oder der Schweiz, darf die neue Stadt vor den Toren einer alten stehen; ausgewachsen hat sie zwei Stufen Fabrik. „Geld anlegen“ zählt die Jahre mit, in denen sie erst wächst. Ist sie fertig, macht der Minister daraus eine Industriestadt, bei der Vorgabe „Universitäten“ eine Universitätsstadt.

**Städte ordnen** (`src/ui/cityorder.ts`): Ab elf Städten ordnest du die Liste nach Größe, nach Ausbau oder nach der Nähe zur Grenze. Land von Kriegsgegnern zählt dabei halb so weit weg, das von Verbündeten doppelt so weit.

**Städte umbenennen** (`src/sim/christen.ts`): Oben im Bild einer eigenen Stadt steht „Umbenennen“. Der neue Name gilt überall, auf der Karte, in Meldungen und Filmen, höchstens 24 Zeichen. Ein Klick führt zum alten Namen zurück.

**Partnerstädte** (`src/sim/sister.ts`): Für vier Tage Einkommen schließt eine eigene Stadt Freundschaft mit einer Stadt eines Landes, das dich mag (Beziehung ab +10). Höchstens drei Paare, je Land eines. Beide Städte wachsen im Jahr um 0,5 Prozentpunkte schneller, jedes Paar bringt beiden Ländern 0,4 % Einkommen durch Besucher, und die Beziehung steigt sofort um 4 und alle 180 Tage um 3 (bis 60). Krieg, eine Beziehung unter −10 oder die Eroberung einer der Städte beendet die Partnerschaft, ein Austritt kostet 8 Punkte Beziehung. Hast du das Äußere abgegeben, sucht der Minister im Frieden selbst passende Partner.

**Prachtbauten** (`src/sim/grand.ts`): In einer Stadt mit mindestens 8 Ausbaustufen lässt sich für 45 Tage Einkommen in 240 Tagen ein großes Haus errichten: Opernhaus (+5 Stabilität), Börse (+5 % Einkommen), Sternwarte (+12 % Forschung), Messepalast (+30 % Handelsgewinn) oder Heldentor (+3 % Kampfkraft und Verteidigung). Jede Art zählt je Land einmal. Ein Bau ist immer möglich, je 10 Städte einer mehr, höchstens drei; eroberte kommen dazu. Fällt die Stadt, gehört der Bau dem Eroberer, eine Baustelle ist verloren. Bots bauen nach denselben Regeln. Minister, „Lage“ und Bots bauen eine Stadt gezielt bis zur achten Stufe aus, solange noch Platz für einen Prachtbau ist (`grandGoal` in `src/sim/advice.ts`). Das Fenster „Lage“ weist auf eine bereite Stadt und auf einen lohnenden Forschungsbund hin; hast du Wirtschaft oder Forschung abgegeben, erledigen das die Minister.

Hinter jedem Handelsabkommen steht, was es am Tag bringt. Sind alle Plätze belegt und würde ein anderer Partner mindestens ein Viertel mehr bringen, tauscht ein Klick das schwächste Abkommen aus. Abkommen mit Verbündeten schlägt das Spiel dafür nicht vor.

**Rat zur Handelsroute** (`roadCounsel` in `src/sim/road.ts`): Das Handelsfenster und „Lage“ schlagen die lohnendste Strecke vor. Jeder Abschnitt zählt nur so viel, wie der Weg bis dorthin sicher ist; Länder, die heute nicht mitmachen, scheiden aus. Der Wirtschaftsminister plant im Frieden selbst eine Route, baut Abschnitt für Abschnitt, sucht Umwege und zahlt Ländern, die mehr verlangen, oder überlässt ihnen einen größeren Anteil.

**Zollpolitik** (`src/sim/duty.ts`): Im Handelsfenster auf der Seite „Abkommen“, neben Handelsnetz und Partnern, wählst du zwischen Freihandel, normalen Zöllen und Schutzzöllen. Freihandel bringt aus jedem Abkommen 20 % mehr, und zwar beiden Seiten, und macht Partner freundlicher, kostet aber 2 % Einkommen und 10 % der Erträge aus Fabriken und Häfen. Schutzzölle bringen dort 25 % mehr und machen Rohstoffkäufe 15 % billiger, senken aber jedes Abkommen um 35 % und verstimmen die Partner. Auf jedem Knopf steht, was der Wechsel dir am Tag ungefähr bringt. Ein Kurs gilt mindestens 180 Tage. Computerländer rechnen genauso und ändern ihre Zölle selbst; ist es ein Partner von dir, bekommst du eine Meldung.

Vier Rohstoffe kommen aus Vorkommen auf der Karte: Nahrung (sonst sinken Stabilität und Nachschub), Öl (Panzer, Schiffe, Flugzeuge), Eisen (schweres Gerät) und Seltene Erden (Forschung). Fehlt etwas, kaufst du es von einem Land mit Überschuss. Die Preise bildet der Weltmarkt (`src/sim/market.ts`): Was überall fehlt, wird teuer, was reichlich da ist, billig, und Seltene Erden werden kostbarer, je digitaler die Welt wird. Ein Vertrag hält seinen Preis ein Jahr und wird dann zum Tagespreis verlängert; vorzeitig aussteigen kostet 4 Punkte Beziehung. Bots mit voller Kasse (ab 60 Tagen Einkommen) kaufen auch teuer ein oder bauen ein eigenes Vorkommen aus. „Überschuss verkaufen“ (`sellRemedy`) schließt mit einem Klick Verträge für alles, was übrig ist und jemand braucht; der Wirtschaftsminister tut das auch, behält aber von jedem Rohstoff eine Einheit als Reserve. Im Vorratslager (`src/sim/store.ts`, drei Stufen) sammelt sich dein Überschuss an Nahrung, Öl und Eisen und deckt später einen Mangel; bei niedrigen Preisen kannst du es auffüllen, bei hohen verkaufen (70 % des Tagespreises, je Rohstoff höchstens alle 180 Tage). Handelsabkommen bringen beiden Seiten Gold und brauchen eine Beziehung ab +5.

**Großaufträge** (`src/sim/bulk.ts`): Mit einem Vorratslager bittet dich etwa alle acht Monate ein Land um eine große Lieferung, 60 % eines vollen Lagers binnen 120 Tagen, bei kleinen Ländern weniger. Je nach Stufe des Lagers bringt sie 5 bis 9 Tage Einkommen und +6 Beziehung, oder als Geschenk +16. Was fehlt, füllst du am Weltmarkt auf. Wer nicht liefert, verliert nichts. Der Wirtschaftsminister baut im Frieden von selbst ein erstes Lager, kauft fehlende Ware billig dazu und liefert, sobald das Lager reicht.

**Rat zu den Steuern** (`src/sim/taxtip.ts`): Ist das Volk so zufrieden, dass die Stabilität auch mit einer Stufe mehr Steuern bei mindestens 75 bliebe, zeigt „Lage“, was das am Tag bringt. Abgezogen ist schon, was weniger Stabilität und verstimmte Händler kosten. Im Krieg, während einer Forderung nach niedrigen Steuern oder wenn Volk oder Händler aufgebracht wären, gibt es den Rat nicht. Der Wirtschaftsminister geht genauso vor.

**Sparsam regieren** (`src/sim/thrift.ts`): Liegt genug Gold in der Kasse und steht nichts Besseres an, schlägt „Lage“ vor, einen Kredit vorzeitig abzulösen, und nennt die gesparten Zinsen; der Wirtschaftsminister macht das von selbst. Gilt im Frieden noch die Mobilmachung, obwohl die Kasernen voll sind, steht dort auch, was die Rückkehr zur Wehrpflicht am Tag bringt.

**Neu verhandeln** (`renew` in `src/sim/trade.ts`): Ist der Tagespreis für dich um mindestens 10 % besser als der Preis im Rohstoffvertrag, schließt ein Klick unter „Handel“, „Waren“ den Vertrag zum Tagespreis neu ab, wieder für ein Jahr. Das kostet 4 Punkte Beziehung, braucht Beziehungen ab 10, und ein Preis muss mindestens 90 Tage gegolten haben. „Lage“ weist darauf hin, der Wirtschaftsminister erledigt es selbst.

**Rat zum Vorratslager** (`storeCounsel`): „Lage“ rät zum Verkauf, wenn das Lager mindestens halb voll ist und der Preis bei 130 % oder mehr liegt und nicht weiter steigt, und zum Auffüllen, wenn der Preis unter etwa zwei Drittel gefallen ist und nicht weiter fällt. Der Wirtschaftsminister handelt danach.

### Staat und Stabilität

Steuern, Wehrform und Staatskurs sind Abwägungen zwischen Einkommen, Truppen und Stabilität. Stabilität über 60 bringt Einkommen, darunter kostet sie. Unter 40 steigt die Aufstandsgefahr, unter 15 droht ein Generalstreik. Kriegsmüdigkeit, Überdehnung, Hunger, Schulden und Seeblockaden drücken sie.

### Truppengattungen und Fernwaffen

Gebirgsjäger, Artillerie, Panzer und Flotten kommen mit ihrer Technologie. Zwei verschiedene Landgattungen nebeneinander kämpfen 10 % stärker, das Gelände zählt mit, und Kampferfahrung bringt bis zu 25 %. Generäle geben einer Armee eine Eigenschaft und steigen mit jedem Kampftag auf. Flotten versenken Transporte und haben einen Auftrag: Blockade (je Flotte 8 % weniger Einkommen für den Feind), Kaperfahrt (Beute für dich, höchstens 15 % deines Einkommens, dafür Ärger mit den Handelspartnern des Opfers und 20 % weniger Kampfkraft) oder Geleit (hält je Flotte 40 % solcher Schäden ab, 20 % mehr Kampfkraft). Geschwader starten von Flugplätzen, Raketen reichen rund 5000 km. Wer eine Atomwaffe einsetzt, hat die Welt gegen sich.

### Haltung, Kessel und Operationen

Im Armeepanel wählst du eine Haltung: Sturm (mehr Angriff, mehr Verluste), Halten (gräbt sich tief ein, flieht kaum, verlässt die Stellung nicht von selbst), Beweglich (schnell, weicht früh aus) oder Ausgewogen. Wer steht, gräbt sich ein; Artillerie bricht Stellungen auf.

Armeen brauchen eine Verbindung über eigenes oder verbündetes Land zur Hauptstadt, ins Hinterland oder zu einer Küste ohne feindliche Flotte. Ist sie unterbrochen, sitzt die Armee im Kessel (gelber Ring): Nach 20 Tagen ist der Nachschub verbraucht, ab dem 40. Tag ergibt sie sich, wenn der Feind davorsteht.

Operationen kosten Befehlspunkte, die im Krieg und mit Generälen schneller wachsen: Blitzvorstoß, Trommelfeuer, Bis zuletzt, Sammeln und Luftbrücke im Armeepanel, Partisanen und Täuschung im Panel des Gegners. Die Regeln stehen in `src/sim/front.ts`, die KI dazu in `ai-front.ts`.

### Friedensverträge und Ultimaten

**Kriegsziele:** Zu Beginn eines Krieges legst du fest, was du erreichen willst: Land gewinnen, die Hauptstadt nehmen, das feindliche Heer zerschlagen oder (als Angegriffener) ein Jahr standhalten. Das Ziel hilft deinen Truppen auf dem Weg dorthin, und erreichst du es in der Frist, bringt es 15 bis 20 Punkte im Friedensvertrag und Stabilität. Danach darfst du nachsetzen, setzt damit aber alle gewonnenen Punkte aufs Spiel. Verpasst du die Frist, ist dein Land enttäuscht.

**Zwischensequenzen:** Gipfel, Machtproben (am roten Telefon), große Schlachten, Verschwörungen, die Stunde der Not, gefangene Generäle und Reden an die Nation spielst du im Vollbild: mit bewegten Figuren, Untertiteln und deinen Antworten. Jeder Jahreswechsel bringt Feuerwerk, einen Rückblick, Bleigießen (deine Deutung wird zum kleinen Ziel: Gelingt es bis zum nächsten Silvester, gibt es 20 Tageseinnahmen und +5 Stabilität) und die neue Losung. Etwa einmal im Jahr lädt ein anderer Staatschef zum Gipfel, und bei jedem Treffen geht etwas schief, vom Kaffeefleck bis zur Taube, die den Füller klaut (zwölf Pannen, jede kommt erst wieder, wenn alle anderen dran waren). Jede Entscheidung im Kabinett und jede Frage der Berater zeigt danach in einer von 16 kleinen Szenen, was sie im Land auslöst, auch der Einzug in eine eroberte Stadt. Nach einem Krieg laufen Siegesparade, Gedenken, Heimkehr und Lehrstunde als eigene Szene. Bei Angeboten, Hilferufen und Ultimaten ruft der andere Staatschef selbst an. Zufriedene Gäste lassen beim Wiedersehen ein Andenken auf deinem Schreibtisch. Im Krieg kommen Gäste aus Lazarett, Feldküche oder Grenzdorf, und sie kommen öfter. Wendepunkte wie ein gekündigtes Bündnis, ein versenkter Geleitzug, eine verlorene Großstadt oder ein aufgegebener Kessel laufen als kurze Szene. In ruhigen Zeiten kommt Besuch in die Sprechstunde: Achtzehn Menschen aus deinem Land haben je ein Anliegen, manche passend zu Krieg, Streik oder besetzten Städten, du gibst eine von drei Antworten, und Monate später erzählen sie, was daraus wurde. Im Exil kommen fünf heimliche Gäste aus der besetzten Heimat, deren Anliegen Rückhalt bringen. Die letzten zwanzig kurzen Filme lassen sich im Fenster „Staat“ unter „Ansehen“ noch einmal ansehen. Die Kampagne „Der Nullmeridian“ läuft ganz als Film. Abstimmungen im Weltrat, neue Städte, Meerengen, Wintereinbruch, Brückenköpfe, Aufstände, Weltkrisen, Weltereignisse, Titel, neue Erzrivalen und der Untergang eines besiegten Landes haben kurze Filme. Auch die Entscheidungen im Kabinett und viele andere Karten erzählen Mara, Emil und Otto als Szene, darunter Ministerwahl, Affären, eroberte Städte und das Kriegsende, mit Abstand: zum Mitspielen höchstens alle 30 Sekunden, zum Zuschauen höchstens eine pro Minute. Spielstart, Kriege, Verträge, gefallene Hauptstädte, Raketenstarts, Landungen, Wahlabende, Weltwunder, Exil, Sieg und die Weltordnung zeigen kurze Filme, höchstens einen pro Minute. Alles lässt sich überspringen (Esc) oder auf später legen; in den Einstellungen gibt es „Aus“, „Nur zum Mitspielen“ und „Alle“. Die Karte steht dabei still und wird nicht gezeichnet. Wendepunkte wie eine eroberte Hauptstadt, das Ende des Kalten Krieges oder die Ankunft am Südpol haben eigene Bilder (`src/ui/hourart.ts`, `src/ui/turnart.ts`), und Weltnachrichten wirbeln als Extrablatt mit Schlagzeile und Foto herein (`src/ui/extra.ts`). Jeder dieser Augenblicke klebt danach als Foto im Album unter „Aufträge“, „Erfolge“ (`src/ui/snaps.ts`, im Browser gespeichert, für alle Partien). Die erste Einstellung davor zeigt mit denselben Figuren genau das, wovon der Satz erzählt (`src/ui/openart.ts`). Auch jede der 51 Entscheidungen am Kabinettstisch hat ihr eigenes Bild (`src/ui/caseart.ts`), ebenso Weltnachrichten wie Ölkrise oder Dürre (`src/ui/posterart.ts`) und die großen Wendungen, von der Mondlandung bis zu den Enden der Kampagne (`src/ui/grandart.ts`).

**Reden an die Nation:** Zu Kriegsbeginn, bei Unruhe (Stabilität unter 35) und nach langer Stille am Nationalfeiertag trittst du vor die Menge. In drei Teilen wählst du den Ton: Kampfgeist, Ehrlichkeit, Zuversicht oder Zusammenhalt. Zurufe verraten, was die Leute hören wollen. Nach dem ersten Teil kommt immer etwas dazwischen, von der Tomate bis zum Platzregen, und deine Antwort hebt oder senkt den Beifall. Jeder Ton wirkt für sich, am Ende entscheidet der Beifall über deine Stabilität.

**Gipfeltreffen:** Im Länderblatt lädst du ein anderes Land zum Gespräch ein. Am Flughafen drückst du dem Gast vor den Kameras die Hand: Der Zeiger pendelt zwischen Feder, Lächeln und Hantel, und wie fest es sein darf, hängt an seinem Wesen. In bis zu drei Runden sagt dir der Gast, was ihn bewegt, und du wählst den Ton: Stärke, Geschenk, Entgegenkommen, Geheimnisse oder Lob. Was ankommt, hängt an seinem Spielstil und seiner Lage, und jeder Ton kostet etwas anderes. Dann verbringt ihr den Abend zusammen: Aus drei Postkarten (See, Küche, Kegelbahn, Oper, Sterne, Modelleisenbahn, Karaoke, Riesenrad, Töpferscheibe, Rodelbahn) wählst du die, von der der Gast gerade geschwärmt hat (+12 Stimmung, sonst +3). Danach bittest du um Freundschaft, einen Nichtangriffspakt, Finanzhilfe oder ein Bündnis; die Chance steht am Knopf. Einmal alle zehn Monate. Wer dich mag oder fürchtet, lädt dich manchmal selbst ein: Das kostet nichts und die Stimmung ist besser. Dann fliegst du selbst hin und wirst im Schlosshof empfangen, mit einem von fünf Bräuchen (Suppe, Volkstanz, Ehrenhut, Ziege, Kinderchor), auf den du lachend, höflich oder frech reagierst.

**Gelegenheiten:** Alle paar Monate tut sich in der Nachbarschaft etwas auf: Ein klammes Land verkauft Grenzland, ein Nachbar wankt im Krieg, Forscher suchen eine neue Heimat oder erfahrene Truppen einen Dienstherrn, oder ein Vasall bittet um Hilfe. Du hast zwei Wege und 30 Tage Zeit; wer nichts tut, verliert nichts. Nach der Antwort zeigt ein Bild, was daraus wird.

**Große Schlachten:** Treffen zwei ähnlich starke Heere aufeinander, hält das Spiel an und du gibst einen Befehl: Reserven werfen (Rekruten und Gold), die Flanke suchen (Chance steigt mit Generälen und Überzahl, sonst leidet die eigene Moral), geordnet zurückgehen oder die Truppen machen lassen. Jedes Mal ist die Lage anders: Nebel, Schlamm, Schnee, ein Überläufer mit Karte oder Kühe zwischen den Linien verschieben die Chancen, und Otto sagt dir, was heute passt. Höchstens alle 75 Tage. Jeder Befehl hängt als Bild an der Wand (`src/ui/clashart.ts`), ob der Flankenangriff gelingt, verrät es nicht.

**Stunde der Not:** Hält der Feind mehr als ein Drittel deiner Heimat, kannst du einmal in fünf Jahren das Ruder herumreißen: das ganze Volk bewaffnen (Rekruten und starke Verteidigung, aber weniger Einkommen), die Welt um Hilfe rufen (Gold, und die Nachbarn wenden sich gegen den Angreifer) oder mit allen Armeen zum Gegenangriff übergehen.

**Eroberte Großstädte:** Fällt eine Hauptstadt oder Millionenstadt, entscheidest du, wie deine Truppen auftreten: Kassen und Lager leeren (Gold, aber Bedrohung und verärgerte Nachbarn), die Bevölkerung schützen (der Gegner wird schneller kriegsmüde, das Land nach dem Frieden schneller deins) oder Arsenale beschlagnahmen, damit nahe Armeen weiterkämpfen können.

**Nach dem Krieg** bekommst du einen Bericht mit Schlachten, Verlusten und gewonnenen Feldern und entscheidest, was dein Land daraus macht: eine Siegesparade (nur nach einem Sieg, mehr Stabilität, aber auch Bedrohung), Gedenken gegen die Kriegsmüdigkeit, Soldaten heimschicken oder Lehren für das Heer ziehen.

**Laufbahn der Generäle:** Auf Stufe 2 und 4 steigt ein General auf. Du gibst ihm eine zweite Begabung (zwei stehen zur Wahl) oder ehrst ihn vor dem Volk, was Stabilität bringt.

Im Krieg öffnet „Frieden verhandeln“ im Panel des Gegners eine Liste von Klauseln. Kriegsbilanz und Kriegsmüdigkeit des Gegners ergeben einen Spielraum in Punkten; jede Forderung kostet, jedes Zugeständnis bringt Punkte. Fordern lassen sich eigenes Kernland, ein Grenzgebiet, eine Stadt mit Umland, Gold, Reparationen (5 Jahre lang 15 % des Einkommens), Abrüstung, eine Technologie, das Ende der Bündnisse, eine Demütigung und die Befreiung eines untergegangenen Landes. Anbieten kannst du Gold und die Rückgabe von Eroberungen. Auch die KI knüpft ihre Friedensangebote an Klauseln.

Ein Ultimatum fordert dasselbe ohne Krieg (ohne Gold und Reparationen, dafür auch Unterwerfung), einmal im Jahr. Die Antwort kommt nach 20 Tagen und richtet sich nach dem Kräfteverhältnis an diesem Tag; Armeen an der Grenze verstärken die Drohung. Ein Nein gibt dir 180 Tage lang einen Kriegsgrund, der keine Bedrohung erzeugt. Greifst du nicht an, war es ein Bluff: −5 Stabilität, und zwei Jahre lang wirken deine Drohungen schwächer. Die KI stellt ebenfalls Ultimaten; dir bleiben dann 30 Tage für die Antwort.

### Reichsziele und Weltkrisen

Nach zwei Monaten schlägt dir dein Volk drei Reichsziele vor, eines davon kannst du wählen (Fenster „Aufträge“). Es läuft fünf bis acht Jahre. Geschafft bringt es einen dauerhaften Vorteil und +10 Stabilität, verfehlt kostet es 10 Stabilität und ein Jahr Wartezeit. Es gibt 13 Ziele, vom Großreich über den Erzrivalen bis zur Friedenszeit.

Alle paar Monate verlangt das Land eine Entscheidung. Manche eröffnen eine Geschichte in Fortsetzungen: Was du mit dem Volksredner oder dem Gast aus dem Exil machst, holt dich zwei bis fünf Monate später wieder ein. Wahlen mit Nachspiel sind gekennzeichnet. Jeder Teil hat sein eigenes Bild (`src/ui/taleart.ts`), und wer wiederkommt, sieht wieder genauso aus. Viele Entscheidungen richten sich nach der Lage deines Landes: leere oder volle Kassen, besetztes Land, ein mächtiger Nachbar, lange Kriege. Dieselbe Entscheidung kommt frühestens nach zwanzig anderen wieder, solange der Vorrat reicht.

Ab dem achten Jahr kommen Weltkrisen, dazwischen liegen mindestens drei Jahre. In der Klimakrise muss die Welt in zwei Jahren einen Fonds füllen, sonst sinkt das Einkommen überall dauerhaft um 8 %. In der Zeit der Erhebungen rüsten eroberte Völker gemeinsam zum Aufstand. Im Kampf gegen die Vormacht wendet sich die Welt gegen das Reich mit den größten Eroberungen, auch wenn es deines ist.

### Besatzungspolitik

Im Fenster „Staat“ bestimmst du, wie dein Reich mit erobertem Land umgeht: Verwalten, Ausbeuten (mehr Gold, mehr Aufstände, weniger Stabilität), Ansiedeln (erst weniger Gold, dafür schnell eigenes Land) oder Selbstverwaltung (ruhig, aber langsam). Herrscht Frieden mit dem früheren Besitzer, lebt sich abgetretenes Land ein und bringt am Ende 90 statt 50 % seines Einkommens.

### Geheimdienst, Weltrat, Weltwunder, Aufträge

Agenten stehlen Technologien, sabotieren, stiften Unruhe oder schaden dem Ruf eines Landes. Der Weltrat stimmt regelmäßig ab; du kannst Stimmen werben und selbst Anträge stellen. Acht Weltwunder gibt es je nur einmal; wer ein Land erobert, übernimmt seine Wunder. Drei laufende Aufträge bringen Belohnungen, 39 Erfolge bleiben über alle Spiele erhalten.

**Agenten mit Namen:** Dein bester Kopf wird mit jedem gelungenen Auftrag besser (+4 % Erfolgschance, höchstens +20 %). Mitten im Auftrag meldet er sich: sofort zugreifen (halbe Wirkung, viel sicherer), beim Plan bleiben oder tiefer hineingehen (fast doppelte Wirkung, riskanter). Fliegt er auf, kaufst du ihn frei, befreist ihn gewaltsam oder streitest alles ab und verlierst ihn.

**Wettlauf ums Weltwunder:** Baut ein anderes Land am selben Wunder und liegt vorn oder dicht hinter dir, entscheidest du: Tag und Nacht bauen (100 Tage schneller, kostet Gold und 6 Stabilität), die Baustelle abkaufen (ab Beziehung +10) oder Agenten schicken. Knappe Verfolger mit voller Kasse legen einmal nach. Steht dein Wunder, wählst du die Einweihung: gute Nachbarschaft, ein Volksfest oder Eintrittsgeld.

Auch die Computergegner nutzen das alles.

### Diplomatie

Du kannst bis zu drei kleineren Ländern die Unabhängigkeit garantieren. Greift jemand ein garantiertes Land an, trittst du dem Krieg automatisch bei; das schreckt Angreifer ab und verbessert die Beziehung. Wer sein eigenes Schutzland angreift, verliert die Garantie und viel Ansehen. Auch KI-Länder garantieren ihre kleinen Nachbarn, sobald nebenan ein bedrohliches Land wächst; wer aggressiv erobert, stößt so schnell auf Schutzmächte.

Mit „Tribut fordern“ verlangst du von einem klar unterlegenen Nachbarn einige Monate seines Einkommens, ohne Krieg; das kostet Beziehung und etwas Bedrohung. Auch starke KI-Nachbarn fordern Tribut von dir: Zahlst du nicht binnen 30 Tagen, greifen sie oft an.

Mit „Kriegshilfe zahlen“ (Panel eines Landes, das gerade Krieg führt) gibst du ihm 60 Tage deines Einkommens, ohne selbst in den Krieg einzutreten: Die Beziehung steigt um 15, seine Gegner sind verärgert (−10). Höchstens alle 90 Tage; reiche KI-Länder unterstützen so ihre Verbündeten und jeden, der gegen einen bedrohlichen, verhassten Nachbarn kämpft. Wer zu schnell wächst, bekämpft also bald gut bezahlte Gegner.

Kleine Länder überleben mit Diplomatie (Fenster „Staat“). Eine **Schutzmacht** in Reichweite, die mindestens doppelt so stark ist und dich mag, verteidigt dich für 8 % deines Einkommens; das schreckt Angreifer ab. Zwei sind höchstens möglich, bei hohen Schulden oder Streit endet der Schutz. **Neutralität** bringt +20 % Verteidigung, mehr Handelsgewinn und Stabilität, und wer Neutrale angreift, gilt als Bedrohung. Dafür sind Kriegserklärungen, Bündnisse und eigene Garantien tabu, mindestens ein Jahr lang.

Ein **Staatenbund** (Fenster „Weltrat“) macht aus Bündnissen mehr: Mit zwei Verbündeten ab Beziehung +40 gründest du ihn, mit dem Schwerpunkt Handel, Verteidigung oder Wissenschaft. Alle Mitglieder stehen einander bei. Gute Beziehungen und Gold für die gemeinsame Kasse heben den Zusammenhalt und damit die Vorteile, hohe Bedrohung senkt ihn. Als Führungsmacht kannst du höchstens halb so starke Mitglieder nach drei Jahren friedlich mit deinem Land vereinigen. Auch die KI gründet Bünde, höchstens fünf zugleich; einem fremden Bund kannst du beitreten.

**Stadtrollen** (Fenster „Städte“, Stadt öffnen): Je vier Städte bekommt eine deiner Städte eine Aufgabe, höchstens vier im ganzen Land. Ein Bollwerk schützt Truppen im Umkreis, ein Heerlager füllt Armeen auch in Feindesland auf, eine Messestadt verdient an jedem friedlichen Nachbarland in Reichweite, eine Gelehrtenstadt forscht nach ihrer Universität, eine Begegnungsstadt gewinnt besetztes Land. Ist ein Platz frei und eine Stadt gut gelegen, schlägt „Lage“ sie vor (`roleCounsel` in `src/sim/role.ts`), und der Wirtschaftsminister vergibt die Rolle nach demselben Maßstab wie die Bots. Erobert der Feind sie, erbeutet er das Einkommen von 20 Tagen.

**Kabinett** (Fenster „Staat“): Wirtschaft, Verteidigung und Äußeres besetzt du selbst. Drei Bewerber stellen sich vor, jeder mit einer Stärke und einer Schwäche. Nach zwei Jahren im Amt wächst die Stärke um die Hälfte, nach fünf Jahren folgt der Ruhestand. Hin und wieder kommt eine Affäre ans Licht: Rückendeckung, Entlassung oder Vertuschung. Bei etwa jeder zweiten Entscheidung sind sich zwei Berater uneinig: An den Antworten steht, wer wozu rät, und wer sich durchsetzt, freut sich (`cabinetRow` in `src/ui/films.ts`).

**Kräfte im Land** (Fenster „Staat“): Militär, Wirtschaft, Volk und Wissenschaft beurteilen deine Politik auf einer Skala von 0 bis 100. Ab 70 hilft dir eine Kraft, bis 30 schadet sie dir. Etwa einmal im Jahr stellt eine von ihnen eine Forderung mit Frist. Dann kommt jemand in dein Büro und trägt sie als Szene vor; dieselbe Person kehrt zurück, wenn du dein Wort gehalten oder gebrochen hast. Eine offene Zusage steht mit Stand und Frist in der Lage. Eine gehaltene Zusage bringt Stimmung und Gold, eine gebrochene kostet mehr als eine Absage, und jede Zusage verärgert eine andere Kraft.

**Epochen** (Fenster „Aufträge“): Alle vier Jahre vergleicht sich die Welt in Macht, Aufschwung, Wissen, Ansehen und Baukunst. Der Beste trägt den Titel samt Vorteil bis zur nächsten Epoche. Im ersten Jahr wählst du einen Schwerpunkt: Unter den ersten fünf wird daraus ein bleibendes Erbe, hinter Platz 25 verlierst du Stabilität. Jedes Erbe gibt es nur einmal.

**Einstieg:** Auf der Stufe „Einsteiger“ greift dich in den ersten drei Jahren niemand an, solange du selbst keinen Krieg erklärst. Die allererste Partie ist auf „Einsteiger“ und „Friedlich“ voreingestellt.

**Jahresbilanz:** Einmal im Jahr siehst du, wie dein Land im Vergleich zum Vorjahr dasteht, und gibst eine Losung für zwölf Monate aus: mehr Einkommen, Stabilität, Verteidigung oder Forschung. Dieselbe Losung geht nie zweimal hintereinander.

**Koalitionen gegen dich** kommen nicht aus heiterem Himmel: Ab Bedrohung 50 beraten sich deine Gegner zwei Monate lang, und du siehst, wer dabei ist. Du kannst öffentlich einlenken (weniger Bedrohung), das stärkste Mitglied herauskaufen oder deine Grenzen befestigen. Fällt die Bedrohung unter 50, löst sich die Runde auf, sonst schlagen alle am selben Tag los.

**Dein Ruf** (Fenster „Staat“): Deine Taten prägen, wie man dich nennt: Eiserne Hand, Gütiges Herz, Fuchs im Schatten, Weltenbauer oder Brückenbauer. Jeder Beiname hat zwei Stufen und einen passenden Vorteil, bei der Eisernen Hand etwa mehr Kampfkraft und glaubwürdigere Ultimaten auf Kosten der Stabilität. Alte Taten verblassen, also lässt sich der Ruf ändern.

**Weltereignisse:** Seuche, Dürre, Ölkrise oder Aufschwung treffen alle, aber du entscheidest, wie dein Land damit umgeht: zum Beispiel Grenzen schließen oder offen lassen, Vorräte teilen oder den eigenen Bauern helfen. Die Wirkung hält, solange das Ereignis läuft.

**Abenteuerbuch:** Im Fenster „Aufträge“ zeigt die Seite „Abenteuer“ hundertvier kleine Spiele, die sonst zu ihrer Zeit in der Partie auftauchen. Hier lassen sie sich jederzeit üben. Gespielt wird auf einer Kopie der Welt, deshalb bleibt alles ohne Folgen. Für gute Ergebnisse gibt es bis zu drei Sterne je Abenteuer, gespeichert auf dem Gerät. Die Tagesrunde spielt fünf Abenteuer hintereinander, am selben Datum für alle die gleichen fünf, die Zufallsrunde würfelt sie aus. Eine Tafel zählt die Sterne, die Bestleistung bleibt auf dem Gerät. In der Partie haben die friedlichen Abenteuer einen eigenen Takt (`adventure` in `src/sim/pace.ts`), je nach Einstellung frühestens alle 32, 50 oder 110 Tage. Welches zuerst kommt, entscheidet in jeder Partie das Los, damit sich nicht jeder Anfang gleich spielt. Nach einer Frage warten sie etwas kürzer als andere Entscheidungen, damit diese sie nicht verdrängen, und was noch nie da war, kommt zuerst dran.

**Befreiung bei Nacht:** Wer einen gefangenen General befreien lässt, führt den Trupp selbst an drei von sechs Hindernissen vorbei (Wachhund, schlafende Wache, Suchscheinwerfer, Kartenspieler, Wäschewagen, knarrende Treppe). Schleichen, Ablenken oder Losrennen ändert die Aussicht um +12, +3 oder −8 Prozentpunkte, danach entscheidet die Nacht.

**An der Tür lauschen:** Berät sich eine Koalition gegen dich, kannst du sie einmal belauschen. Jede Macht am Tisch murmelt einen Satz, und eine zweifelt. Wer sie heraushört, löst sie ohne Gold heraus; beim falschen Empfänger fliegt der Zettel auf, und die Runde schlägt 12 Tage früher los. Beim Lauschen schweben die Fahnen über den Köpfen, und du kannst die Person am Tisch direkt antippen.

**Countdown:** Steht eine Rakete startbereit, kannst du den Countdown selbst leiten. Dreimal schwankt eine Nadel, jedes Mal schneller: Grün senkt das Risiko um 5 Prozentpunkte, Gelb um 1, Rot erhöht es um 3. Danach gibst du den Start frei oder hältst an und testest noch einmal.

**Fahrt durchs Minenfeld:** Läuft die Flotte zu einer großen Landung aus, lotst du sie durch drei Reihen Seeminen. Die Minen tauchen nur kurz auf, in der freien Rinne spielt ein Seehund. Jede freie Fahrt verlängert den Nachschub am Strand um 5 Tage, ein Treffer kostet die größte Armee 4 % Stärke. Wer nicht selbst steuert, landet wie bisher.

**Der Tresor:** Meldet sich der beste Kopf im Geheimdienst aus einem Auftrag, kannst du mit ihm einen Tresor knacken: eine Zahl von 1 bis 12, vier Versuche, nach jedem Dreh heißt es höher oder tiefer. Je schneller er offen ist, desto höher die Erfolgschance (+25 bis +10 Prozentpunkte), beim Alarm sinkt sie um 8.

**Testgelände:** Nach dem Probelauf eines eigenen Entwurfs darfst du bis zu fünf Extrarunden wagen. Jede bringt ein Viertel Punkt im stärksten Feld, die Gefahr einer Panne steigt dabei von 8 auf 65 %. Bleibt der Entwurf liegen, ist der Gewinn weg, und es fehlt ein halber Punkt.

**Die Schneebrücke:** Bei der Südpol-Expedition geht es über eine Eisspalte aus dem Gedächtnis: Vier sichere Platten leuchten nacheinander auf, dann wählst du sie selbst. Ein Fehltritt ist erlaubt, der zweite kostet Vorräte und Kräfte. Ohne Fehler kommt das Team 3 % weiter.

**Jagd auf den Geleitzug:** Wird im Krieg ein feindlicher Geleitzug gesichtet, kannst du ihn selbst suchen. Drei Frachter fahren hintereinander auf einem von drei Wegen zu je sechs Feldern, du hast fünf Salven, und jeder Treffer bringt ein Drittel der Ladung. Auflauern und Aufteilen gibt es weiterhin auf der Karte.

**Geheimcode:** Im Krieg fängt der Funk ab und zu eine verschlüsselte Nachricht ab. Du stellst drei verschiedene Zeichen aus sechs ein und hast vier Versuche. Grün sitzt richtig, Gelb kommt an anderer Stelle vor, Grau gar nicht. Ein geknackter Code macht dein Heer 60 Tage lang 8 % stärker in Angriff und Verteidigung, solange der Krieg gegen dieses Land dauert.

**Länderspiel:** Etwa einmal im Jahr lädt im Frieden ein Nachbar zum Freundschaftsspiel ein. Im Elfmeterschießen schießt und hältst du abwechselnd, drei Runden lang und bei Gleichstand bis zu zwei weitere. Wohin Torwart und Schütze schauen, stimmt meistens. Ein Sieg bringt 3 Stabilität und Zuspruch im Volk, und das Verhältnis zum Gegner wird in jedem Fall besser.

**Jahreszeiten-Album:** Eisstockschießen, Ostereier, Limonadenstand und Kürbisfest kleben je ein Bild ins Album (`src/sim/album.ts`), egal wie gut es lief. Alle vier innerhalb von 400 Tagen bringen 5 Stabilität und acht Tageseinkommen, danach beginnt ein neues Album.

**Briefe von der Front:** Nach sechs Tagen Krieg schreibt jemand aus der Feldküche (`src/sim/penpal.ts`), danach alle zwei bis drei Wochen, höchstens sechs Mal. Der Anlass richtet sich nach der Lage: verlorene oder gewonnene Stadt, Winter, langer Krieg, ruhige Tage. Eine Antwort kostet etwas Gold und bringt 1 Stabilität, eine kostet nichts, oder das Büro schickt ein Formular. Jeder Brief erzählt, was aus der letzten Antwort wurde, und die Geschenke tauchen im Bild wieder auf. Im Frieden gibt es ein Wiedersehen am Bahnhof mit 1 bis 3 Stabilität. Der nächste Briefwechsel beginnt frühestens nach 150 Tagen. Die Antworten hängen als offene Päckchen an der Wand.

**Die gestohlene Krone:** Eine Fortsetzungsgeschichte in vier Kapiteln (`src/sim/heist.ts`), beginnt im Frieden und frühestens ab Tag 65. Im Museum, im Schlossgarten und am Bahnhof steckt je eine Spur in einem von acht Verstecken. Vier Versuche, nach jedem zeigt „heiß“, „warm“ oder „kalt“ den Abstand. Zwischen den Kapiteln vergehen acht bis dreizehn Tage. Am Ende stehen zwölf Leute am Bahnsteig, die sich in Mantel, Schuhen und Gepäck unterscheiden, und alle drei Spuren passen nur zum Dieb. Beim ersten Versuch erkannt gibt es 3 Stabilität, beim zweiten 2, sonst kommt die Krone per Post zurück (1).

**Pfannkuchen-Frühstück:** Ein Abenteuer im Frieden (`src/sim/pancake.ts`), frühestens ab Tag 55. Drei Stapel mit vier, fünf und sechs Pfannkuchen, die in genau drei, vier und fünf Wendungen nach Größe geordnet werden können. Der Wender dreht den gewählten Pfannkuchen mit allem darüber um. Mit höchstens zwei Wendungen mehr als nötig gibt es 3 Stabilität, mit bis zu sieben 2, sonst 1. Nach vierzehn zu viel übernimmt der Koch.

**Das letzte Praliné:** Ein Duell mit einem Nachbarn im Frieden (`src/sim/praline.ts`), frühestens ab Tag 20. Drei Runden mit sieben, zehn und zwölf Pralinen, beide nehmen reihum eins bis drei, in der letzten steckt Chili. Wer dem Gast eine, fünf oder neun übrig lässt, gewinnt sicher. Der Gast rechnet in Runde eins kaum, in Runde zwei erst bei wenigen Pralinen, in Runde drei immer. Gewonnene Runden bringen bis zu 3 Stabilität, die Beziehung steigt auch bei einer Niederlage.

**Schneeballschlacht:** Ein Winterspaß mit einem Nachbarn im Frieden (`src/sim/snowball.ts`), von Ende November bis Februar und nur, wo Schnee liegt, frühestens ab Tag 20. Fünf Würfe auf vier Schneemauern, und jedes Mal verrät etwas anderes das Versteck: Stöcke unter den Mützen, Atem, Fußspuren, ein Sprint oder ein Hund mit Mütze. Ab vier Treffern gibt es 3 Stabilität, ab zwei 2, sonst 1, die Beziehung steigt immer.

**Der Blindgänger:** Ein Logikrätsel im Frieden (`src/sim/dud.ts`), frühestens ab Tag 60. Drei Zünder mit vier, fünf und sechs farbigen Drähten, dazu zwei oder drei Hinweise, die zusammen genau einen Draht übrig lassen. Jeder Hinweis wird gebraucht. Alle drei richtig bringen 4 Stabilität, zwei 2, sonst 1. Ein falscher Schnitt macht nur Rauch.

**Wo ist Oma?:** Ein Fragespiel im Krieg (`src/sim/seek.ts`), frühestens zehn Tage nach Kriegsbeginn. Drei Kinder suchen Opa, Oma und Papa unter vier, acht und acht Leuten. Für jedes gibt es zwei oder drei Fragen nach Hut, Brille, Schal, Koffer und Blumen. Die Merkmale, die auf die Hälfte zutreffen, lassen zusammen genau eine Person übrig, die anderen helfen selten. Alle drei sofort gefunden bringen 4 Stabilität, zwei 2, sonst 1.

**Blinkzeichen:** Ein Abenteuer für Kriegszeiten (`src/sim/morse.ts`), frühestens zwölf Tage nach Kriegsbeginn. Ein eingeschneiter Trupp morst mit der Lampe drei Wörter, der Spieler sucht jeden Buchstaben in einer Tabelle mit acht Zeichen. Beim ersten Wort wird mitgeschrieben. Ohne Irrtum gibt es 4 Stabilität, bei höchstens zwei 2, sonst 1. Nach drei Irrtümern beim selben Buchstaben verrät ihn Otto.

**Das große Radrennen:** Ein Rennen im Frieden gegen das Team eines Nachbarn (`src/sim/bike.ts`), frühestens ab Tag 45. Sechs Abschnitte, je zwei flach, bergauf und bergab, die ganze Strecke ist vorher zu sehen. In jedem wählt der Spieler ausruhen, treten oder Vollgas und verbraucht oder gewinnt Kraft. Der Gegner fährt zwei Felder schlechter als die beste mögliche Fahrt. Sieg bringt 4 Stabilität, Gleichstand 2, sonst 1, dazu immer 6 Beziehung.

**Jede Partie anders:** Welche Abenteuer wann kommen, entscheidet je Partie das Los (`src/sim/pace.ts`). Ostereier, Limonadenstand und Riesenkürbis finden nur in etwa jedem zweiten Jahr statt. Curling, Schneeballschlacht und Zahnradspiel haben ein besseres Los, weil sie selten möglich sind.

**Nachbarschaftspokal:** Elfmeterschießen, Vier gewinnt, Eisstockschießen, Schollenspringen, Schneeballschlacht und Radrennen zählen gegen dasselbe Land zusammen (`src/sim/cup.ts`). Der Stand steht vor jedem Spiel dabei, wer zuerst zwei Siege hat, bekommt den Pokal. Der eigene Sieg bringt 3 Stabilität, am Ende steigt in jedem Fall die Beziehung um 10. Nachbarn mit offenem Pokal laden öfter wieder ein, und im Abenteuerbuch lädt der Spieler alle 45 Tage selbst jemanden zum Elfmeterschießen, zu Vier gewinnt oder zum Radrennen ein. Übungsspiele zählen nicht.

**Abenteuer im Krieg:** Brückenbau, Lazarettzüge, Frachtflug, Tarnnetze, „Wo ist Oma?“, Blinkzeichen und „Brot für alle“ gibt es nur im Krieg. Deshalb haben sie dort Vorrang (`src/sim/pace.ts`): Sie kommen frühestens zehn Tage nach Kriegsbeginn und halten nur den halben Abstand, alle anderen Abenteuer warten im Krieg länger.

**Schafe auf der Landebahn:** Ein Schiebe-Rätsel im Frieden (`src/sim/sheep.ts`), frühestens ab Tag 45. Zwei Wiesen mit sechs mal vier Feldern. Der Spieler wählt eine Richtung, und alle Schafe laufen, bis Zaun, Hindernis oder ein anderes Schaf sie aufhält. Wer über den Anhänger läuft, ist drin. Jede Wiese ist lösbar, die kürzeste Lösung plus vier Beller sind erlaubt. Höchstens zwei Umwege bringen 4 Stabilität, mehr Umwege 2, sonst 1.

**Der Tierturm:** Ein Stapel-Rätsel im Frieden (`src/sim/circus.ts`), frühestens ab Tag 45. Zwei Türme aus vier und fünf Tieren. Jedes Tier hat ein Gewicht und eine Traglast, der Spieler stellt sie von unten nach oben auf. Jeder Turm geht auf, aber nie mit dem größten Tier unten und dem kleinsten oben. Wird ein Tier überlastet, fallen alle um, nach drei Stürzen ist Schluss. Ohne Sturz gibt es 4 Stabilität, mit einem oder zwei 2, sonst 1.

**Brot für alle:** Ein Wege-Rätsel im Krieg (`src/sim/loaf.ts`), frühestens zehn Tage nach Kriegsbeginn. Zwei Dörfer, vier mal drei und fünf mal vier Felder. Der Lieferwagen muss an jedem Haus genau einmal vorbeikommen, geradeaus auch an mehreren mit einem Tipp. Sechsmal darf der Spieler umkehren. Jedes Dorf entsteht aus einer fertigen Fahrt und geht deshalb immer auf. Höchstens einmal umkehren bringt 4 Stabilität, öfter 2, festfahren 1.

**Das Palasttier:** Nach etwa einem Monat steht ein Karton vor der Tür (`src/sim/pet.ts`): Katze, Hund oder Gans zieht ein und bekommt einen Namen. Alle sieben bis elf Wochen passiert etwas, dreizehn Erlebnisse mit je drei Antworten. Jede hat eine kleine Folge und verändert die Zuneigung (0 bis 100). Ab 60 gibt es drei Heldentaten: Es enttarnt einen Agenten, meldet ein Feuer und gräbt einen Schatz aus. In der Sprechstunde sitzt es mit am Schreibtisch, im Fenster „Staat“ kann man es kraulen.

**Der Tauschmarkt:** Ein Kettenrätsel im Frieden (`src/sim/barter.ts`), frühestens ab Tag 35. Zwei Märkte: vom Knopf zum Fahrrad in 4 Tauschen, von der Marmelade zum Klavier in 5. Jeder Stand nimmt eine Sache und gibt eine andere, und genau ein Weg führt rechtzeitig ans Ziel. Wer in der Sackgasse landet, fängt den Markt neu an, nach drei Fehlversuchen ist Schluss. Ohne Fehltausch gibt es 4 Stabilität, mit einem oder zwei 2, sonst 1.

**Licht aus!:** Ein Schalträtsel im Krieg (`src/sim/dark.ts`), frühestens 12 Tage nach Kriegsbeginn. Zwei Dörfer mit 9 und 12 Häusern. Ein Klopfer schaltet das Licht im Haus und bei den direkten Nachbarn um, und genau eine Auswahl von Häusern macht alles dunkel (3 und 4 Klopfer, 3 mehr sind erlaubt). Ist das Flugzeug schneller, beginnt das Dorf neu, nach drei Mal ist Schluss. Ohne Fehlversuch gibt es 4 Stabilität, mit einem oder zwei 2, sonst 1.

**Wer ist da?:** Ein Ratespiel im Frieden (`src/sim/prank.ts`), frühestens ab Tag 40. Drei Anrufe, mindestens einer echt und mindestens einer ein Streich. Je Anruf stellt man zwei von drei Fragen (Hauptstadt, Nachbar, Kontinent, alles aus der laufenden Partie), beim Streich stimmt genau eine der drei Antworten, zwei Fragen verraten ihn also immer. Einmal hilft das Lexikon. Ein erkannter echter Anruf bringt 6 Beziehung, ein aufgelegter kostet 5. Drei richtige geben 4 Stabilität, zwei 2, sonst 1.

**Forschung ohne Ende** (`src/sim/lab.ts`): Sind die fünf Durchbrüche eines Bereichs erfunden, bietet das Labor dort beliebig oft eine kleine Verbesserung an: Feinschliff (+2 % Kampfkraft und Verteidigung), Neue Patente (+2 % Einkommen, +3 % Handelsgewinn) oder Bessere Schulen (+1 Stabilität, +3 % Forschung). Der steigende Preis der Durchbrüche bremst sie, auch für Bots.

**Premieren im Labor:** Ist eine eigene Forschung fertig, zeigt ein Kurzfilm in zwei Bildern die Vorführung (`src/ui/premiere.ts`, je Technologie ein Eintrag in `PREMIERES` und ein Text `prm_…`). Beginnt am selben Tag die Erfinderwerkstatt, entfällt er. Durchbrüche nach dem Baum haben keine Premiere.

**Einweihungen:** Fertige Gebäude, Großprojekte, neue Handelsabkommen und Beförderungen bekommen einen Kurzfilm (`src/ui/ribbon.ts`, `RIBBONS`), ebenso ein geplatztes Bündnis, ein angeschlossener Vasall und ein aufgelöster Kessel. Solange dasselbe Gebäude oder dieselbe Ware noch unter den letzten zwanzig Filmen steht, bleibt es bei der Nachricht (`stale` in `src/ui/reels.ts`).

**Inkognito:** Ein Abwäge-Spiel im Frieden (`src/sim/incog.ts`), frühestens ab Tag 30. Erst eine von drei Verkleidungen, dann fünf von zwölf Begegnungen (Anpacken, Kinder und Tiere, Plaudern, von jeder Art mindestens eine). Drei Antworten je Begegnung bringen Herzen und Verdacht, beides steht dabei. Die passende Verkleidung spart einen Punkt Verdacht. Bei 6 Verdacht fliegt man auf (1 Stern). Das Herzensziel liegt eins unter dem, was an diesem Tag höchstens möglich ist, und gibt 4 Stabilität, die Hälfte davon 2, sonst 1.

**Film ab!:** Ein Einteil-Spiel im Frieden (`src/sim/movie.ts`), frühestens ab Tag 45. Vier von zehn Szenen und das Finale, jede lustig, spannend oder fürs Herz gedreht. Beifall und Kosten stehen dabei, eine Art ist je Szene umsonst. In der Filmkasse sind 9, dieselbe Art zweimal hintereinander kostet 2 Beifall, die Lieblingsart des Publikums bringt 1 mehr. Das Ziel liegt eins unter dem höchstens möglichen Beifall und gibt 4 Stabilität, ab 70 % davon 2, sonst 1. Danach läuft der fertige Film im Kino.

**Schatztauchen:** Ein Abwäge-Spiel im Frieden (`src/sim/dive.ts`), frühestens ab Tag 60. Sechs Stufen, auf jeder ein Fund mit Punkten und Gewicht, unten die wertvollsten. Der Tank fasst 19 Luft: je Stufe 1 hinab und 1 hinauf, dazu auf dem Rückweg 1 je Gewicht im Netz. Reicht die Luft nicht, sinkt das Schwerste zurück. Das Ziel liegt zwei unter dem Bestmöglichen und gibt 4 Stabilität, ab 60 % davon 2, sonst 1.

**Zeitkapsel:** Ab Tag 80 vergräbt der Spieler im Frieden mit dem Schulkind Mila eine Kiste (`src/sim/capsule.ts`): ein Versprechen (Frieden, 10 % mehr Fläche, Stabilität 75 oder 30 % mehr Einkommen), ein Ding und eine Dauer von 1, 2 oder 4 Jahren. Beim Öffnen stehen die Zahlen von damals neben denen von heute. Ein gehaltenes Versprechen bringt 3, 5 oder 8 Stabilität, ein gebrochenes 1. Wer das Öffnen übersieht, wird nach 60 Tagen wieder gefragt.

**Zaubershow:** Ein Beobachtungsspiel im Frieden (`src/sim/magic.ts`), frühestens ab Tag 60. Fünf Tricks: dreimal wandert ein Kaninchen unter vertauschten Hüten (3 Hüte und 4 Tausche, 3 und 8, 4 und 10), zweimal verschwindet unter dem Tuch eins von 5 oder 7 Dingen. Vier Treffer geben 4 Stabilität, zwei 2, sonst 1.

**Bildstil der Minispiele:** Alle Minispiele zeichnen durch eine gemeinsame Schicht (`src/ui/tone.ts`). Sie dämpft die Farben, macht aus Taghimmel einen Abendhimmel mit der Weltkugel als Sonne und gibt Formen und Bild warmes Licht und nachtblaue Schatten. Bildnisse und Flaggen behalten ihre Farben. Neue Minispiele bekommen den Stil von selbst.

**Tortenkrimi:** Ein Logikrätsel im Frieden (`src/sim/cake.ts`), frühestens ab Tag 60. Drei Fälle mit 3, 4 und 5 Verdächtigen, die Hut, Brille oder Schnurrbart tragen. Alle sagen etwas, nur wer genascht hat, lügt, und jeder Fall hat genau eine Lösung. Der erste richtige Tipp zählt 2 Punkte, der zweite 1. Ab 5 Punkten gibt es 4 Stabilität, ab 3 Punkten 2, sonst 1.

**Sternwarte:** Ein Merkspiel im Frieden (`src/sim/zodiac.ts`), frühestens ab Tag 60. Drei Sternbilder mit 5, 7 und 9 bis 10 Sternen leuchten sechs Sekunden lang, danach verbindet man sie aus dem Gedächtnis. Dazwischen stehen 3, 4 und 5 Sterne, die nicht dazugehören. Ohne Fehler zählt ein Bild 2 Punkte, mit einem oder zwei Fehlern 1, nach dreien keinen. Ab 5 Punkten gibt es 4 Stabilität, ab 3 Punkten 2, sonst 1.

**Schattentheater:** Ein Ratespiel im Frieden (`src/sim/shadow.ts`), frühestens ab Tag 60. Fünf Schatten auf einem Tuch, davor vier Dinge mit ähnlichem Umriss. Der erste Schatten steht gerade, der zweite gekippt, der dritte dreht sich, und zweimal liegen drei übereinander, und eins fehlt. Vier Treffer geben 4 Stabilität, zwei 2, sonst 1.

**Fluglotse:** Ein Denkspiel im Frieden (`src/sim/tower.ts`), frühestens ab Tag 75. In drei Anflügen kreisen drei, vier und fünf Flugzeuge, jedes mit Treibstoff für ein paar Minuten. Eine Landung dauert eine Minute, beim Jumbo drei. Wer leer wird, weicht aus. Alle zwölf gelandet gibt 4 Stabilität, ab neun 2, sonst 1.

**Hilfe aus der Luft:** Ein Geschicklichkeitsspiel im Frieden wie im Krieg (`src/sim/parcel.ts`), frühestens ab Tag 35. Vier Pakete am Fallschirm sollen einen Dorfplatz treffen. Jeder Windpfeil trägt sie einen Pfosten weiter, bei den letzten beiden weht es oben anders als unten. Ab neun von zwölf Punkten gibt es 4 Stabilität, ab fünf 2, sonst 1.

**Tauziehen:** Ein Taktspiel im Frieden (`src/sim/tug.ts`), frühestens ab Tag 50, das für den Nachbarschaftspokal zählt. Ein Ring zieht sich über der Trommel zusammen, und wer genau auf den Schlag zieht, bewegt das Seil am weitesten. Einmal in drei Zügen holen die Gäste Luft, dann geht es leichter. Nach zehn Schritten oder neun Zügen steht fest, wer in der Pfütze landet.

**Wettangeln:** Ein Geduldsspiel im Frieden (`src/sim/angling.ts`), frühestens ab Tag 65. Der Schwimmer zuckt, wenn der Fisch nur knabbert, und taucht ganz unter, wenn er anbeißt. Je schneller der Zug danach kommt, desto größer der Fisch. Beim fünften Wurf kommt der große Hecht und zählt doppelt. Wer einen Biss verpasst, bekommt eine zweite, etwas kleinere Gelegenheit.

**Passkontrolle:** Ein Suchspiel im Frieden wie im Krieg (`src/sim/passes.ts`), frühestens ab Tag 55. Sechs Reisende zeigen ihren Pass, und bei drei oder vier von ihnen stimmt genau eine Sache nicht: Haarfarbe, Brille, Bart, Zahl der Koffer oder die Form des Stempels. Wer schummelt, hat eine Gans unter dem Mantel. Nur sechs richtige Entscheidungen geben die volle Belohnung.

**Die neue Landkarte:** Ein Denkspiel im Frieden wie im Krieg (`src/sim/atlas.ts`), frühestens ab Tag 45. Mit drei Farben werden zwei Landkarten so bemalt, dass sich nie gleiche Farben berühren. Zwei oder drei Länder sind schon gedruckt, und daraus folgt immer genau eine Lösung. Jede Farbe hat auch ein Zeichen (Berg, Welle, Stern). Volle Belohnung gibt es bei höchstens einem übermalten Land.

**Murmelbahn:** Ein Denkspiel im Frieden (`src/sim/marbles.ts`), frühestens ab Tag 40. Auf dem Kinderfest führt nur eines von fünf Löchern zum Becher mit dem Stern. Vier Bretter werden immer höher, und nach einem Fehlwurf zeigt eine gestrichelte Linie den richtigen Weg. Vier Treffer geben die volle Belohnung.

**Kofferpacken:** Ein Legespiel im Frieden (`src/sim/suitcase.ts`), frühestens ab Tag 60. Gefaltete Sachen in verschiedenen Formen müssen ohne Lücke in zwei Koffer passen. Drehen gilt nicht, aber jedes Teil lässt sich wieder herausnehmen. Volle Belohnung gibt es, wenn höchstens drei Teile umgepackt werden. Wer nicht weiterkommt, setzt sich einfach auf den Deckel.

**Das Kettenfeuerwerk:** Ein Knobelspiel im Frieden (`src/sim/fireworks.ts`), frühestens ab Tag 75. Laternen in drei Größen schweben über der Stadt. Platzt eine, zündet ihr Funkenkreis alle Laternen darin. Mit einem und später zwei Streichhölzern soll der ganze Himmel leuchten. Jeder Himmel ist lösbar, aber nur mit wenigen Anfängen.

**Seifenkistenrennen:** Ein Fahrspiel im Frieden (`src/sim/soapbox.ts`), frühestens ab Tag 65. Drei Spuren führen den Berg hinunter, 18 Reihen mit Sternen und Strohballen kommen immer schneller näher. Gelenkt wird mit den Knöpfen, mit den Pfeiltasten oder mit einem Tipp auf die linke oder rechte Bildhälfte. Ein freier Weg ist immer da. Wer gemütlich fährt, hat mehr Zeit und bekommt höchstens zwei Sterne.

**Gänsealarm:** Ein Reaktionsspiel im Frieden (`src/sim/geese.ts`), frühestens ab Tag 55. Hinter neun Rosenhecken tauchen immer schneller Gänse auf. Wer sie rechtzeitig antippt, rettet die Rosen. Ab und zu steckt nur der Gärtner den Kopf heraus, und der erschreckt sich leicht. Am Rechner gehen auch die Tasten 1 bis 9.

**Die Feldküche:** Ein flottes Kochspiel im Frieden und im Krieg (`src/sim/canteen.ts`), frühestens ab Tag 50. Neun Hungrige zeigen in einer Sprechblase, was sie essen möchten, und wer schnell genug das Richtige aufs Tablett legt, macht sie satt. Die Wünsche werden länger und die Geduld kürzer. Nach drei Fehlgriffen kippt das Tablett. Am Rechner gehen auch die Tasten 1 bis 6.

**Der Drahtseilakt:** Ein Balancespiel im Frieden (`src/sim/rope.ts`), frühestens ab Tag 85. Auf dem Seil zwischen zwei Türmen kippt der Körper immer schneller, je schräger er steht, und alle paar Sekunden dreht der Wind. Kleine Stöße nach links und rechts halten das Gleichgewicht. Dreimal fängt das Netz den Sturz auf.

**Minigolf:** Ein Geschicklichkeitsspiel im Frieden (`src/sim/golf.ts`), frühestens ab Tag 65. Drei von fünf Bahnen, manche gespiegelt. Erst schwenkt der Pfeil, dann pendelt die Kraft, und eine gepunktete Linie zeigt den echten Weg des Balls samt Banden. Nach vier Schlägen hebt der Gärtner den Ball auf, der Teich kostet einen Schlag.

**Weltspiele zum Selberspielen:** Alle zwei Jahre, erstmals ab Tag 240, messen sich fünf Länder in drei albernen Sportarten (`src/sim/worldgames.ts`, `src/sim/worldrace.ts`). Fünf davon sind Rennen auf fünf Bahnen: Oben pendelt ein Ball, und wer ihn abwechselnd genau am rechten und linken Rand antippt, wird schneller, aber das Pendel auch. Beim Stiefel-Weitwurf zählt der weiteste von drei Würfen. Training und eigenes Publikum helfen. Wer nicht selbst antreten will, lässt das Team wie bisher auf Nummer sicher oder auf Gold gehen.

**Im Auktionssaal:** Eine Versteigerung lässt sich als Szene erleben (`saleFilm` in `src/ui/films.ts`, Bild in `src/ui/sale.ts`). Die Regeln bleiben die der Karte (`src/sim/gavel.ts`): Den drei Mitbietern sieht man an, wie nah ihre Grenze ist. Nach jedem fremden Gebot bleiben neun Sekunden bis zum Zuschlag.

**Jagd über die Dächer:** Ein Laufspiel im Frieden (`src/sim/roof.ts`), frühestens ab Tag 75. Kommissar Waldi rennt von allein und immer schneller, ein Tipp ist ein Sprung über Schornsteine, Lücken und schlafende Katzen. Wer kurz vor der Landung tippt, springt gleich weiter. Nach drei Stolperern ist Mimi weg.

**Der Buchstabensturm:** Wörter ordnen im Frieden (`src/sim/anagram.ts`), frühestens ab Tag 195. Drei Bahnhofsschilder haben ihre Buchstaben verloren: zwei Orte im eigenen Land, dann eine fremde Hauptstadt mit einem falschen Buchstaben dazwischen. Tippen oder am Rechner einfach schreiben. Es zählen die Fehlgriffe, dreimal hilft Mara. Beim zweiten Mal schwimmen die Buchstaben in der Suppe, und gesucht sind Zutaten.

**Die Obstwand:** Abräumen im Frieden (`src/sim/orchard.ts`), frühestens ab Tag 165. Vierzig Früchte in fünf Sorten: Wer auf eine Gruppe gleicher Früchte tippt, räumt sie ab, der Rest rutscht nach. Es zählt, wie wenig übrig bleibt. Zweimal hilft Mara, einmal geht es zurück. Beim zweiten Mal sind es Luftballons, die nach oben steigen.

**Der Zaunkönig:** Käsekästchen im Frieden (`src/sim/paddock.ts`), frühestens ab Tag 135. Fünfzehn Felder einer Weide, reihum setzt jeder ein Stück Zaun. Wer ein Feld schließt, bekommt es und ist noch einmal dran. Die Nachbarin schließt immer, was sie schließen kann, und träumt ab und zu. Beim zweiten Mal geht es am Strand um Liegeplätze.

**Stau an der Grenze:** Ein Schiebespiel im Frieden (`src/sim/gridlock.ts`), frühestens ab Tag 125. Auf sechs mal sechs Feldern stehen Laster und Autos kreuz und quer, jedes fährt nur vor und zurück. Der Krankenwagen muss rechts hinaus, erst in fünf bis sechs Zügen, dann in neun bis elf. Wer vier Züge zu viel braucht, bekommt von Otto einen Tipp, und wer gar nicht weiterkommt, dem hilft der Schupo. Beim zweiten Mal steckt das Rettungsboot im Hafen fest.

**Das alte Mosaik:** Ein Zahlenrätsel im Frieden (`src/sim/mosaic.ts`), frühestens ab Tag 115. Die Zahlen am Rand sagen, wie viele Steine in jeder Reihe und Spalte nebeneinander liegen. Zwei Bilder mit fünf mal fünf Feldern, beide ohne Raten zu lösen. Beim zweiten Mal ist es ein Leuchtbild aus Hochhausfenstern, und wer sich irrt, weckt jemanden auf.

**Tischtennis-Diplomatie:** Ein Schnelligkeitsspiel im Frieden (`src/sim/pong.ts`), frühestens ab Tag 105. Der Staatsgast hat seinen Schläger dabei. Ein Ring zeigt, wo der Ball ankommt: links, Mitte oder rechts tippen. Wer genau tippt, wenn sich der Ring schließt, schmettert. Vier Punkte gewinnen, gemütlich spielen geht auch. Beim zweiten Mal wartet Oma Hilde im Seniorenheim.

**Heckenlabyrinth:** Ein Orientierungsspiel im Frieden (`src/sim/maze.ts`), frühestens ab Tag 95. Drei Gäste haben sich im Schlossgarten verlaufen. Einmal ist alles von oben zu sehen, danach nur noch der Schein der Laterne, und die Verlaufenen rufen. Ein Tipp läuft bis zur nächsten Kreuzung. Wer am Tisch ist, bevor der Tee kalt wird, zählt. Beim zweiten Mal ist es ein Maisfeld mit drei Schulkindern.

**Polonaise:** Ein Geschicklichkeitsspiel auf dem Staatsball im Frieden (`src/sim/conga.ts`), frühestens ab Tag 85. Du führst die Schlange über 12 mal 7 Felder und sammelst Gäste ein. An der Wand biegt sie von selbst ab, wer in die eigenen Leute oder einen Tisch tanzt, verliert die letzten zwei. Zwölf Gäste vor dem Ende des Lieds geben die volle Belohnung.

**Im Gerichtssaal:** Der Streitfall des Weltrichters lässt sich als Szene erleben (`courtFilm` in `src/ui/films.ts`, Bild in `src/ui/court.ts`). Die Regeln bleiben die der Karte (`src/sim/judge.ts`). Neu ist, dass man den Zeugen in die Augen sieht: Wessen Aussage nicht stimmt, der schielt kurz zur Seite und schwitzt.

**Mimis Spur:** Die Jagd auf Mimi Mitternacht lässt sich als Szene spielen (`scentFilm` in `src/ui/films.ts`, Bild in `src/ui/scent.ts`). Jede Stadt ist eine Postkarte, die Klima, Küste und Himmelsrichtung zeigt, passend zu den Hinweisen aus `src/sim/thief.ts`.

**Trudes Weltreise:** In 80 Tagen um die Welt lässt sich als Szene spielen (`tripFilm` in `src/ui/films.ts`, Bild in `src/ui/trip.ts`). Die Ziele hängen als Postkarten an der Wand, mit Verkehrsmittel, Andenken und Stempelheft. Die Regeln bleiben in `src/sim/voyage.ts`.

**Feilschen mit Lotte:** Der Landkauf bei der Maklerin lässt sich als Szene spielen (`haggleFilm` in `src/ui/films.ts`, Bild in `src/ui/haggle.ts`). Das Gesicht des Verkäufers zeigt, wie nah das Gebot an seiner Schmerzgrenze liegt, die Kekse zeigen seine Geduld. Die Regeln bleiben in `src/sim/broker.ts`.

**Baron Bluffs Streiche:** Der feindliche Trickser lässt sich als Szene spielen (`bluffFilm` in `src/ui/films.ts`, Bilder in `src/ui/bluff.ts`). Jede Karte zeigt Tageszeit, Ort und Lautstärke des Streichs im Bild. Die Regeln bleiben in `src/sim/baron.ts`.

**Finis Praktikum:** Die Karten der Praktikantin lassen sich als Szenen spielen (`internFilm` in `src/ui/films.ts`, Bilder in `src/ui/intern.ts`): sieben Lektionen mit je drei Ausgängen, neun Aufträge und vier Posten. Die Regeln bleiben in `src/sim/fini.ts`.

**Ritas Redaktion:** Der Palastkurier lässt sich als Szene spielen (`newsroomFilm` in `src/ui/films.ts`, Bilder in `src/ui/newsroom.ts`): Fotos auf dem Tisch, Titelseiten zur Wahl, Druckmaschine und Kiosk. Jede Meldung ist ehrlich und übertrieben gezeichnet. Die Regeln bleiben in `src/sim/gazette.ts`.

**Frechheiten des Rivalen:** Die Sticheleien lassen sich als Szene spielen (`cheekFilm` in `src/ui/films.ts`, Bilder in `src/ui/cheek.ts`): acht Streiche mit je drei gezeichneten Kontern, danach der Saal des Rivalen. Die Regeln bleiben in `src/sim/jab.ts`.

**Post vom Lehnsherrn:** Die Forderungen an einen Vasallen lassen sich als Szene spielen (`overlordFilm` in `src/ui/films.ts`, Bilder in `src/ui/overlord.ts`): acht Forderungen mit je drei Antworten, die Balken für Vertrauen und Mut, dazu Freilassung und Aufstand. Die Regeln bleiben in `src/sim/liege.ts`.

**Gipfel, Wetten und Glückssterne:** Die Karten der Rangliste und der Glückssterne lassen sich als Szene spielen (`ladderFilm` und `luckFilm` in `src/ui/films.ts`, Bilder in `src/ui/climb.ts`). Die Regeln bleiben in `src/sim/ladder.ts` und `src/sim/luck.ts`.

**Bund der Nachbarn, Goldenes Zeitalter, Mitstreiter:** Auch diese Karten lassen sich als Szene spielen (`giantFilm`, `goldenFilm` und `mateFilm` in `src/ui/films.ts`, Bilder in `src/ui/epoch.ts`). Die Regeln bleiben in `src/sim/giant.ts`, `src/sim/golden.ts` und `src/sim/mate.ts`.

**Blip, der Besucher:** Absturz, jede Nacht, der neugierige Botschafter, Abschied und Wiedersehen lassen sich als Szene spielen (`visitorFilm` in `src/ui/films.ts`, Bilder in `src/ui/visitor.ts`). Die Regeln bleiben in `src/sim/alien.ts`.

**Zeitmaschine und Vermitteln:** Auch diese Karten lassen sich als Szene spielen (`tickFilm` und `salonFilm` in `src/ui/films.ts`, Bilder in `src/ui/ticktock.ts` und `src/ui/salon.ts`). Die Regeln bleiben in `src/sim/clock.ts` und `src/sim/mediate.ts`.

**Drache und Drachenduell:** Ei, Mahlzeiten, der große Tag und das Duell lassen sich als Szene spielen (`dragonFilm` und `joustFilm` in `src/ui/films.ts`, Bilder in `src/ui/drakeden.ts`). Die Regeln bleiben in `src/sim/dragon.ts` und `src/sim/joust.ts`.

**Entscheidungskarten als Szene:** Durchfahrt, Kriegsanleihe, zerfallendes Großreich, Abrüstungsvertrag, Verschwörung und sechsunddreißig weitere Karten (Krieg, Kasse, Nachbarn, Börse, Weltwunder, Kaserne, Weltkrisen, Kabinett, Umsturz, Einweihung, Handelssperre, Wahl) spielen über `dealFilm` in `src/ui/films.ts`. Die Szene liest Antworten und Folgen aus der Karte selbst, die Bilder stehen in `DEAL_ART` (`src/ui/dealart.ts`) , `FRONT_ART` (`src/ui/frontart.ts`), `STAGE_ART` (`src/ui/stageart.ts`), `WORLD_ART` (`src/ui/worldart.ts`), `STATE_ART` (`src/ui/stateart.ts`), `LUCK_ART` (`src/ui/luckart.ts`), `WORK_ART` (`src/ui/workart.ts`), `GOAL_ART` (`src/ui/goalart.ts`), `VOTE_ART` (`src/ui/voteart.ts`) und `FAR_ART` (`src/ui/farart.ts`, All und Südpol). Der Wahlkampf hat mit `campaignFilm` einen eigenen Ablauf über mehrere Züge. Kommt das Ereignis, während kein anderer Film läuft, beginnt die Szene von allein. Entscheidungen im Kabinett (`cabinetFilm`) und die Zeit nach dem Krieg hängen ebenso ein Bild je Antwort an die Wand; `upshotSet` (`src/ui/upshot.ts`) wählt es nach der deutlichsten Wirkung, gesperrte Antworten tragen ein Schloss. Anrufe (`callFilm`) nehmen ihre Bilder aus `CALL_ART` (`src/ui/callart.ts`), die Sprechstunde (`guestFilm`) aus `GUEST_ART` und die Forderungen (`demandFilm`) aus `DEMAND_ART` (beide `src/ui/guestart.ts`), Reden und Stunde der Not aus `SPEECH_ART` (`src/ui/speechart.ts`), die Kampagne aus `SAGA_ART` (`src/ui/sagaart.ts`), Verschwörung, Putschnacht, gefangene Generäle und Silvester aus `NIGHT_ART` (`src/ui/nightart.ts`, als Wand über `pinWall` in `films.ts`), das Palasttier aus `PET_ART` (`src/ui/petart.ts`), Pannen, Empfänge, Ton und Bitten beim Gipfel sowie die Züge der Machtprobe aus `SLIP_ART` (`src/ui/slipart.ts`), Mimis Diebstahl und der Agent am Tresor aus `SHADOW_ART` (`src/ui/shadowart.ts`). Wo es die Szenen zu den Antworten schon gibt (Filmdreh, Verkleidung, Zeitkapsel, Befreiung bei Nacht), hängt `sceneWall` (`films.ts`) sie verkleinert als Kulisse `wall` nebeneinander; `wallSpot` und `sceneSpot` (`scent.ts`) legen Größe und Reihen der Bilder fest.

**Lazarettzüge:** Ein Abenteuer für Kriegszeiten (`src/sim/junction.ts`), frühestens ab Tag 60 und nach zehn Tagen Krieg. Zwei, drei und vier Züge fahren nacheinander über ein Gleisfeld mit drei oder sechs Weichen, und jede Weiche springt um, sobald ein Zug über sie gefahren ist. Vor der Abfahrt stellt der Spieler die Weichen so, dass jeder Zug an seinem Bahnhof ankommt. Jede Runde ist lösbar. Ohne Fehlfahrt gibt es 3 Stabilität, bei höchstens zwei 2, sonst 1. Nach der fünften übernimmt der Stellwerker.

**Jahrmarkt:** Ein Abenteuer im Frieden (`src/sim/fair.ts`), frühestens ab Tag 45. An drei Buden zählt der richtige Augenblick: Hau den Lukas, Entenangeln, Dosenwerfen. Je nach Abstand gibt es bis zu drei Sterne pro Bude, ab 7 Sternen 3 Stabilität, ab 4 gibt es 2, sonst 1.

**Kristallhöhle:** Ein Abenteuer im Frieden (`src/sim/cave.ts`), frühestens ab Tag 45. Drei Höhlen mit je zwölf Gängen in verborgener Reihenfolge: sechs mit 1 bis 6 Edelsteinen, dazu je zwei Mal Fledermäuse, Wasser und Steinschlag. Die zweite gleiche Warnung kostet alle Steine dieser Höhle, Umkehren sichert sie. Das Spiel nennt vor jedem Schritt die Gefahr. Ab 20 Steinen gibt es 3 Stabilität, ab 12 gibt es 2, sonst 1.

**Frachtflug:** Ein Abenteuer für Kriegszeiten (`src/sim/cargo.ts`), frühestens ab Tag 75 und nach zwei Wochen Krieg. Zwei Flugzeuge mit vier und sechs Kisten sind schief beladen. Zwei Kisten tauschen den Platz, bis Gewicht mal Abstand auf beiden Seiten gleich ist. Jede Beladung ist mit genau zwei Tauschen lösbar. Mit höchstens einem Tausch mehr als nötig gibt es 3 Stabilität, mit bis zu vier 2, sonst 1. Nach acht zu viel übernimmt der Ladetrupp.

**Limonadenstand:** Einmal im Jahr zwischen 15. Juni und Ende August (`src/sim/soda.ts`), nur im Frieden. Vier Sorten liegen in Schichten in vier Gläsern, zwei sind leer. Umgegossen wird auf dieselbe Sorte oder ins leere Glas, bis jedes Glas sortenrein ist. Jede Mischung ist vorab gelöst (7 bis 11 Züge). Bis zwei Züge über dem kürzesten Weg gibt es 3 Stabilität, bis fünf 2, sonst 1. Wer von vorn anfängt, bekommt höchstens 2.

**Kürbisfest:** Einmal im Jahr zwischen 20. September und 5. November (`src/sim/gourd.ts`), nur im Frieden. Sechs Kürbisse, höchstens sieben Vergleiche auf der Balkenwaage, dann vergibt der Spieler Gold und Silber. Die Größe sagt nichts über das Gewicht. Als Turnier gewogen reichen sieben Vergleiche immer. Beide richtig gibt 3 Stabilität, nur Gold 2, sonst 1.

**Ostereier:** Einmal im Jahr von zehn Tagen vor bis zwei Wochen nach Ostern (`src/sim/egg.ts`), nur im Frieden und unabhängig vom Takt der anderen Abenteuer. Vier Eier sind in 30 Verstecken verteilt. Jedes leere Versteck zeigt die Schritte bis zum nächsten Ei. Bis 5 Fehlgriffe gibt es 3 Stabilität, bis 8 gibt es 2, sonst 1, nach zwölf finden die Kinder den Rest.

**Eisstockschießen:** Ein friedliches Winterspiel (`src/sim/curl.ts`), nur von Ende November bis Ende Februar und frühestens ab Tag 20. Drei Runden mit je drei Stöcken pro Seite: Der Spieler tippt auf ein Zielfeld, aber das Eis zieht in jeder Runde anders. Ein Stock, der einen anderen trifft, bleibt dort liegen und schiebt ihn eine Reihe weiter. Wer am nächsten am Kreuz liegt, bekommt Punkte. Sieg gibt 3 Stabilität, Unentschieden 2, Niederlage 1, und die Beziehung steigt immer.

**Brückenbau:** Ein Abenteuer für Kriegszeiten (`src/sim/span.ts`), frühestens ab Tag 60 und nach acht Tagen Krieg gegen einen Nachbarn. Aus fünf Brückenteilen wählt der Spieler die, die den Fluss genau füllen, drei Flüsse nacheinander. Ein zu langes Teil kippt ins Wasser, dann beginnt diese Brücke von vorn. Ab dem zweiten Fluss passt das längste Teil nie. Ohne Missgeschick gibt es 3 Stabilität, sonst 2 oder 1, nach fünf Missgeschicken hilft eine Fähre.

**Stille Nacht an der Front:** Eine Szene für Kriegswinter (`src/sim/still.ts`). Läuft zwischen dem 20. und 29. Dezember seit mindestens 15 Tagen ein Krieg, schweigen für einen Abend die Waffen, danach mindestens 600 Tage nicht wieder. Der Spieler sucht für drei Soldaten das passende Geschenk aus. Je nach Treffern gibt es 1 bis 3 Stabilität, Beziehung +4 bis +12 und beide Länder verlieren etwas Kriegsmüdigkeit. Der Krieg selbst geht weiter.

**Durchs Packeis:** Ein friedliches Abenteuer (`src/sim/floe.ts`), frühestens ab Tag 95. Ein Eisbrecher sammelt drei Leute von Eisschollen ein. Er gleitet in jede Richtung weiter, bis ein Eisberg oder der Rand ihn stoppt. Karten entstehen aus einem Zufallswert und sind geprüft: 5 bis 7 Fahrten sind nötig, Sackgassen gibt es nicht. Höchstens eine Fahrt mehr als nötig gibt 3 Stabilität und Beziehung +12, sonst weniger. Nach neun Fahrten mehr als nötig holt ein Hubschrauber den Rest.

**Spieleabend:** Ein friedliches Abenteuer (`src/sim/four.ts`), frühestens ab Tag 20. Ein Nachbar kommt auf eine Partie „Vier gewinnt“ vorbei. Der Spieler fängt an, der Gast denkt zwei Halbzüge voraus, nach einer Niederlage beim nächsten Besuch drei. Gewonnen gibt 3 Stabilität und Beziehung +6, unentschieden 2 und +10, verloren 1 und +12.

**Die Schulklasse:** Ein friedliches Abenteuer (`src/sim/quiz.ts`), frühestens ab Tag 20. Vier Fragen zur Welt, wie sie im laufenden Spiel aussieht: Flagge, Umriss, Hauptstadt, Nachbar, Größe oder Einkommen, je drei Antworten und genau eine richtige. Zum Verwechseln ähnliche Flaggen stehen nie nebeneinander. Vier richtige geben 3 Stabilität, drei geben 2, sonst 1.

**Flucht bei Nacht:** Fällt das eigene Land, beginnt das Exil mit einer spielbaren Flucht (`src/sim/flee.ts`): zwei Etappen auf einem Feld aus 6 mal 4 Kästchen. Wächter laufen feste Wege, ihre Laternen leuchten auf ihr Feld und das nächste, und das Licht des nächsten Zuges ist gestrichelt zu sehen. Gebüsch schützt. Jede Etappe ist nachweislich ungesehen zu schaffen. Ungesehen gibt es 12 Rückhalt für das Exil, sonst 8 oder 4. Nach dreimal Ertapptwerden oder 34 Zügen hilft ein Heuwagen.

**Radio Heimat:** Ein Denkspiel im Exil (`src/sim/radio.ts`), zum ersten Mal nach 45 Tagen und dann etwa alle zwei Monate. Vom Dachboden aus gehen drei Lieder in die Heimat, jedes viermal. Der Störwagen des Besatzers fährt nach einem festen Muster von Haus zu Haus: erst eins weiter, dann zwei, zuletzt im Wechsel. Gewählt wird das Haus mit den meisten Zuhörern, vor dem er als Nächstes nicht hält. Das bringt 2 bis 6 Rückhalt. Am Rechner gehen auch die Tasten 1 bis 6.

**Szenen der Exilregierung:** Aufruf, Widerstand, Waffenschmuggel und Sabotage zeigen sofort, was sie in der Heimat auslösen (`src/ui/exact.ts`), mit je drei wechselnden Texten und dem neuen Rückhalt.

**Szenen zum Staatskurs:** Jeder der sieben Kurse hat ein eigenes Bild vom Marktplatz (`src/ui/square.ts`), das sofort nach der Wahl erscheint.

**Szenen der Agenten:** Diebstahl, Sabotage, Unruhe und Rufmord zeigen am Ende ein Bild (`src/ui/caper.ts`), geglückt oder geplatzt, mit eigenen Texten für die eigenen Agenten und für fremde im Land. Wer uns erfolgreich geschadet hat, bleibt dabei unbekannt.

**Nachrichten mit Bild:** Generalstreik, ausgebautes Vorkommen, fertiger Stützpunkt, abgelehntes Bündnis, niedergeschlagener Aufstand und das erste Geschenk an ein Land haben eine kurze Szene (`src/ui/tidings.ts`), ebenso Schutzgarantien, erfüllte Aufträge, Kredite und das Ende einer Friedensauflage (`src/ui/bulletins.ts`), dazu Gesandte, Tribut, Kriegshilfe, Neutralität und Unruhestifter (`src/ui/couriers.ts`, jede Art höchstens alle 60 Tage). Geschenke zeigen sich höchstens alle 60 Tage.

**Szenen der Operationen:** Jede der acht Operationen an der Front hat ein eigenes Bild (`src/ui/opscene.ts`), beim ersten Mal und danach höchstens alle 120 Tage.

**Orte des Friedens:** Die Unterschrift nach einem Krieg wechselt zwischen neun Bildern (`src/ui/signing.ts`), damit sich die häufigste Szene nicht wiederholt.

**Stadtgeschichten:** Eine verlorene Großstadt erzählt eine von vier kleinen Geschichten (`src/ui/citytale.ts`). Kommt dieselbe Stadt zurück, geht ihre Geschichte gut aus.

**Nachwirkung der Reden:** Jede Rede endet mit einem von mehreren Bildern je Ausgang (`src/ui/ovation.ts`).

**Reden vor vielen Leuten:** Balkon, Marktplatz, Heuwagen, Hafen, Stadion, Straßenbahn und Musikpavillon wechseln sich ab (`src/ui/rally.ts`, `rally()` in `src/ui/films.ts`).

**Eroberungen:** Der Einzug in eine Hauptstadt (sechs Bilder), das Ende eines Landes (fünf) und die neue Landkarte (drei) wechseln sich ab (`src/ui/conquest.ts`).

**Beschlüsse im Weltrat:** Nach der Abstimmung zeigt ein Bild, was sich ändert, eines je Antrag. Für abgelehnte Anträge gibt es drei (`src/ui/verdict.ts`).

**Silvester:** Fünf Bräuche wechseln sich Jahr für Jahr ab (`src/ui/midnight.ts`).

**Ausgang eines Gipfels:** Vier Bilder für den Erfolg (eines je Bitte), drei für das Scheitern, zwei für den höflichen Abschied (`src/ui/farewells.ts`).

**Der Zoo zieht um:** Ein friedliches Abenteuer (`src/sim/raft.ts`), frühestens ab Tag 55. Räuber, Pflanzenfresser und Futter müssen über den Fluss, ins Boot passt nur einer. Unbeaufsichtigt wird genascht, dann geht es zurück vor die Fahrt. Der kürzeste Weg braucht sieben Fahrten. Ohne Missgeschick und ohne große Umwege gibt es 3 Stabilität, sonst 2 oder 1. Nach drei Missgeschicken oder 15 Fahrten hilft ein großer Kahn. Es gibt zwei Besetzungen.

**Die alte Inschrift:** Ein friedliches Abenteuer (`src/sim/glyph.ts`), frühestens ab Tag 110. Drei Tafeln zeigen erfundene Zeichen mit Bild. Daraus lässt sich eindeutig ablesen, was jedes Zeichen heißt: Anzahl, Farbe oder Ding. Die Reihenfolge der Zeichen wechselt. In der dritten Runde geht es umgekehrt vom Bild zu den Zeichen. Drei richtige Zeilen geben 3 Stabilität, zwei geben 2, sonst 1.

**Tarnnetze:** Ein Abenteuer im Krieg gegen einen Nachbarn (`src/sim/veil.ts`), frühestens ab Tag 60. Für drei Fahrzeuge gibt es je vier Netze, genau eins hat Muster und Farben des Bodens. Später weicht nur noch eine Farbe oder das Muster ab. Jedes versteckte Fahrzeug bringt 1 Stabilität.

**Falschgeld:** Ein friedliches Abenteuer (`src/sim/coin.ts`), frühestens ab Tag 150. In Beuteln mit 3, 6 und 9 Münzen steckt je eine leichtere falsche. Mit 1, 2 und 2 Wägungen lässt sie sich sicher finden. Sicher echte Münzen bekommen einen grünen Haken. Drei erkannte Fälschungen geben 3 Stabilität, zwei geben 2, sonst 1.

**Konfetti-Alarm:** Ein friedliches Abenteuer (`src/sim/sweep.ts`), frühestens ab Tag 135. Drei Stadtviertel auf 7 mal 4 Feldern, lösbar in 4, 6 und 8 Fahrten. Die Kehrmaschine fährt geradeaus bis zum nächsten Haus oder geputzten Feld. Wer festsitzt, fängt das Viertel neu an, nach dem dritten Mal helfen die Nachbarn. Bis einmal Festsitzen gibt es 3 Stabilität, bis dreimal 2, sonst 1.

**Die alte Schatzkarte:** Ein friedliches Abenteuer (`src/sim/quest.ts`), frühestens ab Tag 50. Drei Länder nacheinander am Umriss erkennen, je vier Antworten. Gezeichnet ist das heutige Gebiet um die Hauptstadt, das erste Land liegt auf dem eigenen Kontinent. Hinweise und Irrtümer zählen als Fehler: bis einen gibt es 3 Stabilität, bis vier 2, sonst 1, dazu Gold.

**Leuchtturm im Sturm:** Ein friedliches Abenteuer (`src/sim/lamp.ts`), frühestens ab Tag 120. Drei Schiffe nacheinander, je Runde 4, 5 und 6 drehbare Spiegel auf 7 mal 4 Feldern; nötig sind mindestens 1, 2 und 3 Drehungen. Höchstens eine Drehung zu viel gibt 3 Stabilität, bis fünf 2, sonst 1. Nach sechs überzähligen Drehungen löst die Küstenwache die Runde.

**Sockensalat:** Ein friedliches Abenteuer (`src/sim/sock.ts`), frühestens ab Tag 115. Sechs Paar Socken hängen verteilt hinter zwölf Türen, je Versuch gehen zwei auf. Bis neun Versuche gibt es 3 Stabilität, bis zwölf 2, sonst 1. Nach vierzehn Versuchen findet der Zeugwart den Rest.

**Spürhund Bello:** Ein friedliches Abenteuer (`src/sim/dog.ts`), frühestens ab Tag 105. Zwei Kinder sitzen auf einem von 8 mal 4 Feldern im Nebel, und Bello nennt auf jedem Feld die Schritte bis zu ihnen, ohne Diagonalen. Bis vier Versuche gibt es 3 Stabilität, bis sechs 2, sonst 1. Ab dem fünften Versuch sind die möglichen Felder eingezeichnet, nach neun findet Bello sie allein.

**Erfinderwerkstatt:** Ein friedliches Abenteuer (`src/sim/cogs.ts`), frühestens ab Tag 50 und nur an einem Tag, an dem eine eigene Forschung fertig wird. Fünf von sechs Zahnrädern gehören nacheinander auf die Achsen, jedes muss das vorige genau berühren. Ohne Fehlgriff bringt das Patent Gold im Wert von 12 Tagen Einkommen, bis zwei Fehlgriffe 6, sonst 3, dazu 2 oder 1 Stabilität.

**Hochwasser:** Ein friedliches Abenteuer (`src/sim/boat.ts`), frühestens ab Tag 125. Fünf Dächer halten verschieden lange, jede Fahrt des Rettungsboots kostet Minuten, die Reihenfolge entscheidet. Höchstens vier von 120 Reihenfolgen schaffen alle fünf, und stur „immer das nächste“ oder „immer das eiligste“ Dach anzufahren reicht dafür fast nie. 5, 4 oder 3 geholte Familien bringen 3, 2 oder 1 Stabilität. Zu Schaden kommt niemand.

**Jungfernfahrt:** Reicht die große Handelsroute bis zum Ziel, stehen fünf Wagen durcheinander auf zwei Nebengleisen (`src/sim/train.ts`). Bewegen lässt sich nur der äußerste Wagen eines Gleises, nötig sind acht bis zehn Züge. Bis zu einem Zug mehr gibt es drei Sterne, bis zu vier mehr zwei, sonst einen. Je Stern +1 Stabilität und +2 Beziehung zu allen Ländern an der Strecke.

**Vitrine:** Jedes in der Partie gut bestandene Abenteuer (zwei Sterne, gewonnenes Elfmeterschießen, gefasster Maulwurf, geknackter Code) bringt einmal ein Erinnerungsstück (`src/sim/vitrine.ts`, 84 Stücke in zwei Schränken). Mit dem 3., 7., 12., 17., 24., 31., 38., 45. und letzten Stück ist Besuchertag: +3 Stabilität und Gold im Wert von 6 Tagen Einkommen. Übungen im Abenteuerbuch zählen nicht. Am Ende einer gewonnenen Partie fahren die Stücke auf einem Festumzug vorbei.

**Wer war am Schreibtisch?** Ein friedliches Merkspiel (`src/sim/coon.ts`), frühestens ab Tag 45. Drei Abende lang stehen 6, 7 und 9 Dinge auf zehn Plätzen. Am Morgen fehlt etwas, steht etwas Fremdes da oder haben zwei Dinge getauscht. Je Treffer gibt es 1 Stabilität, bei zweien dazu Gold im Wert von 3 Tagen Einkommen, bei dreien von 8.

**Bauplan im Reißwolf:** Ein friedliches Abenteuer (`src/sim/shred.ts`), frühestens ab Tag 90 und nur, wenn noch mindestens 30 % der laufenden Forschung fehlen. Neun Streifen liegen durcheinander, der Spieler tauscht je zwei. Bis zu einem Tausch über dem Mindestmaß springt die Forschung um 30 % der Gesamtkosten voran, bis zu vier darüber um 20 %, sonst um 10 %.

**Raketenabwehr:** Eine feindliche Rakete auf eigenes Gebiet in der Nähe einer eigenen Stadt (`src/sim/salvo.ts`, höchstens alle 100 Tage) wird aufgehalten, bis der Spieler sie abgewehrt hat. Von drei Flugbahnen ist nur der Anfang zu sehen (64, 56 und 48 Prozent, mit eigenem Raketenschild je 10 Prozentpunkte mehr), gesucht ist das Viertel darunter. Jede abgefangene Rakete nimmt ein Drittel der Wirkung weg, ab zweien bleiben die Bauten der Stadt heil, dazu bis zu 4 Stabilität. Überlassen oder vier Tage gewartet: Der Raketenschild entscheidet wie sonst.

**Stadt planen:** Nach der Gründung einer Stadt (`src/sim/town.ts`). Acht Bauten kommen in zufälliger Folge auf neun Felder, auf einem liegt ein Teich. Gute Nachbarn zählen +1, schlechte -1, gewertet wird gegen den besten möglichen Plan. Die Stadt wächst bis zu 180 Tage schneller, dazu bis zu 3 Stabilität. Der Plan bleibt an der Stadt gespeichert.

**Kunstschätze retten:** Einige Tage nach der Eroberung einer Hauptstadt (`src/sim/museum.ts`). Acht Stücke mit Herzen und Platzbedarf, elf Plätze auf dem Lastwagen. Gewertet wird gegen die beste mögliche Ladung; wer nur nach den meisten Herzen greift, erreicht sie nicht. Bis zu 3 Stabilität, 3 bis 14 Beziehung, bis zu 4 weniger Bedrohung. Höchstens alle 200 Tage.

**Bündnisflagge:** Zum ersten Bündnis mit einem Land entwirft der Spieler die gemeinsame Flagge (`src/sim/crest.ts`): Muster, Zeichen, Wahlspruch. Der Gast deutet zu jedem Schritt einen Wunsch an; je getroffenem Wunsch steigt die Beziehung stärker (2 bis 12). Die Flagge wird gespeichert und steht in der Länderansicht. Höchstens alle 90 Tage.

**Friedensfoto:** Nach einem ausgehandelten Frieden stellen sich beide Seiten auf der Grenzbrücke auf (`src/sim/photo.ts`). Alle 6,4 Sekunden lächeln alle vier für gut eine Sekunde, dazwischen blinzelt, gähnt oder schaut immer jemand weg. Drei Bilder, das beste zählt: bis zu 3 Stabilität und 3 bis 15 Beziehung zum früheren Gegner. Höchstens alle 180 Tage.

**Ballonrennen:** Ein Nachbar, mit dem Frieden herrscht, fordert zum Wettflug heraus (`src/sim/balloon.ts`). In drei Höhen weht der Wind 0 bis 3 Felder weit, je Runde steigt oder sinkt man höchstens eine Stufe. Der Gegner nimmt immer den nächstbesten Wind und braucht deshalb zwei Runden mehr als der beste Weg. Sieg bringt 2 oder 3 Stabilität, gleichauf 1, und die Beziehung wird in jedem Fall besser.

**Schlussstein:** Ist ein eigenes Weltwunder fertig, stapelt der Spieler mit dem Kran fünf Steine für das Denkmal am Eingang (`src/sim/crane.ts`). Der Stein schwingt hin und her, was übersteht, bricht ab, und wer genau trifft, verliert nichts an Breite. Das bringt bis zu 3 Stabilität; danach folgt wie bisher die Einweihung.

**Löwe Leo:** Alle anderthalb bis zwei Jahre büxt ein Löwe in den Stadtpark aus. Der Spieler stellt je Zug ein Gitter auf, danach geht Leo einen Schritt auf dem kürzesten Weg zum Rand (`src/sim/lion.ts`). Jeder Park ist zu schaffen, das prüft ein Musterspieler beim Erzeugen. Wenige Gitter bringen 3 Stabilität, viele 1. Entwischt er, passiert nichts Schlimmes.

**TV-Duell:** In den zwei Wochen vor jeder Wahl stichelt der Gegenkandidat fünfmal, und der Spieler wählt unter drei Antworten die eine, die zum Spruch passt (`src/sim/tvduel.ts`). Jede Antwort hängt als Bild an der Wand (`src/ui/duelart.ts`). Das Ergebnis verschiebt die Umfrage um 3 Punkte nach unten bis 6 nach oben. Absagen kostet nichts.

**Mondlandung:** Gelingt im Wettlauf ins All der Start zur vierten Etappe, landet der Spieler die Fähre selbst, Zug um Zug auf einem Raster. Sie behält ihren Schwung, der Mond zieht sie jede Runde stärker nach unten, und Düsen kosten Treibstoff. Jedes Gelände ist sanft zu schaffen, mit 2 Einheiten Reserve (`landNeed` in `src/sim/lander.ts`). Sanft am Ziel bringt 3 Stabilität extra, holprig 1, hart nichts. Der Erfolg der Etappe steht in jedem Fall fest.

**Spürratte:** Auf der Wiese für einen Spielplatz liegen fünf alte Minen. Du schickst Ratte Rosalie über 24 Felder, und jede Zahl verrät, wie viele Minen direkt daneben liegen. Fähnchen helfen beim Merken. Jede Wiese geht ohne Raten auf, das prüft der Bauplan selbst (`ratSolve` in `src/sim/rat.ts`). Drei Fehler beenden die Suche, ohne Schaden. Ohne Fehler gibt es 3 Stabilität, je Fehler 1 weniger, mit Tipp höchstens 2.

**Falsches Bild:** Über Nacht hängt im Nationalmuseum eine Fälschung. Du vergleichst sie mit einem alten Foto und tippst fünf Unterschiede direkt im Bild an. Drei Gemälde mit je zwölf Motiven sorgen dafür, dass jedes Mal etwas anderes nicht stimmt. Nach drei Irrtümern schließt das Museum. Wer nicht weiterkommt, fragt die Direktorin: Sie zeigt eine Stelle, das kostet ein Herz. Alle fünf bringen 3 Stabilität, drei oder vier noch 1, Verlieren kostet nichts.

**Staatsorchester:** Die Dirigentin ist heiser, und du übernimmst. Pauke, Tuba, Geige und Trompete spielen eine Melodie vor, du tippst sie in derselben Reihenfolge an, erst 3, dann 4, dann 6 Töne. Nach drei Patzern ist Schluss. Alle Runden bringen 3 Stabilität, Verlieren kostet nichts.

**Waldbrand:** Etwa alle anderthalb Jahre brennt es im Wald, und drei Häuser stehen im Weg. Zwei Hubschrauber werfen je Runde Wasser auf ein Feld, nach sechs Runden regnet es. Das Feuer folgt festen Regeln: immer mit dem Wind, von alten Feuern auch zur Seite, nie durch nassen Wald oder Teiche. Rauch zeigt, wo es als Nächstes brennt. Jede Lage ist zu schaffen. Drei gerettete Häuser bringen 3 Stabilität, keines kostet 3.

**Stromausfall:** Etwa alle anderthalb Jahre knabbert ein Eichhörnchen am Kabel, und die Hauptstadt ist dunkel. Im Verteilerkasten drehst du zwölf Kabelstücke direkt im Bild, bis der Strom vom Kraftwerk zu Krankenhaus, Schule und Bahnhof fließt. Das Netz geht immer auf, die Zahl der Drehungen ist begrenzt. Drei helle Häuser bringen 3 Stabilität, keines kostet 2. Wer nicht rätseln will, bezahlt eine Firma.

**Staatsbankett:** Im Frieden kommen etwa alle anderthalb Jahre fünf Staatsgäste zum Essen, und du machst die Sitzordnung am runden Tisch. Vier Wünsche folgen den echten Beziehungen: Zerstrittene wollen getrennt sitzen, Freunde nebeneinander und ein Gast neben dir. Eine Lösung für alle vier gibt es immer. Sie bringt 3 Stabilität und senkt die Bedrohung, sonst schmollen die Übergangenen.

**Der Maulwurf:** Gibt es ein Land, das dir grollt, tauchen dort irgendwann geheime Akten aus deinem Palast auf. Vier Verdächtige stehen zur Gegenüberstellung, drei Zeugen haben etwas gesehen, und für zwei bleibt Zeit. Wer nach Merkmalen fragt, die genau zwei der vier haben, weiß danach sicher, wer es war. Richtig bringt Stabilität und Gold, falsch kostet beides. Was ein Zeuge gesehen hat, zeigt eine Gedankenblase; durchgestrichen heißt, es war nicht dabei (`src/ui/shadowart.ts`).

**Fundstücke:** Alle paar Monate taucht in deinem Land oder vor deiner Küste etwas Ungewöhnliches auf: ein Heißluftballon, eine Schatztruhe, ein Wal, eine riesige Badeente. Wer es auf der Karte antippt, bekommt Gold, Stabilität oder gute Laune und einen Eintrag im Fundbuch (Aufträge, Erfolge). Alle zehn zusammen bringen 40 Tageseinnahmen.

**Zaungäste:** Beim Zuschauen lugt ab und zu ein Tier vom Rand in die Szene (`src/ui/peek.ts`), höchstens eines je Film und nie in traurigen Momenten. Wer es antippt, entdeckt es, der Film läuft weiter. Zwölf Tiere sammeln sich auf der Seite „Erfolge“, über alle Partien hinweg.

**Machtproben:** Etwa alle ein bis zwei Jahre gerätst du mit einem Rivalen aneinander: ein Zwischenfall an der Grenze, ein Handelsstreit oder das Ringen um ein drittes Land. In bis zu drei Runden erhöhst du den Einsatz, bietest einen Kompromiss an oder gibst nach. Die Chance siehst du nur grob, Kundschafter zeigen sie genau und verraten, ob der Rivale blufft. Ab der zweiten Runde verrät er sich am Bildschirm durch Kleinigkeiten (Schweiß, ein klirrendes Glas, eine sehr ruhige Katze), in vier von fünf Fällen ehrlich. Bleiben beide bis zuletzt hart, gibt es Krieg.

**Kredite:** Im Fenster „Handel“ leihst du dir Gold bei reichen Ländern und zahlst es zwei Jahre lang mit Zinsen zurück. Gute Beziehungen senken den Zins. Wer die Zahlung einstellt oder seinen Geldgeber angreift, verliert Ansehen und Stabilität und bekommt drei Jahre lang nichts mehr. Der Geldgeber pfändet dann drei Viertel der Restschuld in Raten von höchstens 10 % des Einkommens; im Krieg gegen ihn ruht das. Du kannst auch selbst verleihen: Das bringt Zinsen und Freunde, ist aber verloren, wenn der Schuldner pleitegeht oder fällt. Computerländer leihen einander ebenfalls Gold, meist im Krieg: Geldgeber sind reiche Länder mit guter Beziehung zum Schuldner, und wer einen Kredit platzen lässt, bekommt drei Jahre lang keinen neuen. Leiht jemand deinem Gegner Geld, erfährst du es. Ihre Schuldscheine kannst du dem Geldgeber abkaufen und bekommst fortan die Raten; wackelt der Schuldner, sind sie 35 % billiger, aber riskant. Wackelige Schuldner (kaum Gold oder im Krieg) sind vor dem Verleihen markiert und stehen unten.

**Firmenplan** (`firmPlan` in `src/sim/firm.ts`): Unter „Handel“, „Firmen und Bahn“ steht, wann die nächste Entscheidung frühestens ansteht, bei welcher Firma und wie wahrscheinlich sie dabei in Not gerät. Im Krieg ruht alles.

**Kampagne „Der Nullmeridian“:** Im Startmenü beginnt eine Geschichte in sechs Kapiteln, mit jedem Land deiner Wahl. Ein eigener Vorspann erzählt die Nacht davor; die erste Szene wartet, bis die Einführung zu Ende ist. Szenen mit festen Figuren stellen dich vor Entscheidungen, dazwischen löst du Aufgaben in der laufenden Partie. Auch eine verfehlte Aufgabe oder ein verlorener Krieg führt die Geschichte weiter, nur anders. Einer deiner drei Vertrauten ist der Verräter, und zwar in jeder Partie neu ausgelost: Entlastungen im Fenster „Aufträge“, Seite „Kampagne“, engen den Kreis ein. Zu Beginn jedes Kapitels bleibt ein Stand liegen: Am Ende und im Startmenü der Kampagne lässt sich die Geschichte ab dort neu erzählen, als eigene Partie. Die Seite „Kampagne“ sagt zu jeder Aufgabe, woran es gerade hakt (fehlendes Gold, zu wenig Stabilität, Länder kurz vor der nötigen Beziehung), und hilft mit einem Knopf. Schon deine erste Antwort entscheidet, womit die Geschichte beginnt: Wer heimlich ermittelt, findet den Flugschreiber, wer dem Volk die Wahrheit verspricht, muss Ruhe im Land halten und eröffnet eine Sprechstunde, und wer rüstet, bringt zuerst sein Land in Ordnung. Auch in Kapitel 2 hat jeder Weg seine eigene Szene: eine Parade vor dem Fernglas des Marschalls, Suppe bei seiner Mutter oder eine Modelleisenbahn in seinem Keller. Jeder der drei Wege ins Archiv des Zirkels hat eine eigene Szene mit Folgen: eine Abstimmung über den Krieg gegen einen deiner Nachbarn, eine Backstube voller Zeugen oder eine Fabrik, die Uniformen für beide Seiten näht. Im Archiv wartet ein Notizbuch in Geheimschrift; wer es entziffert, hat vor dem Maskenball weniger zu tun. Den Ball selbst erlebst du am Spieltisch, auf der Tanzfläche oder vor dem umstellten Schloss: Wer auf Maras Hinweis achtet, erkennt, ob sein Gegner blufft. Kommst du zu spät und das Archiv brennt, lassen sich die Schnipsel noch zusammenkleben. An deinem Geburtstag liegt ein viertes Geschenk unter dem Tisch, das blinkt. Spuren haben ihren Preis: Der Marschall, das Archiv, der Buchhalter des Zirkels und eine Nacht der Beobachtung verraten je einen Unschuldigen, wenn du dafür etwas anderes liegen lässt. An einem freien Abend lernst du Mara, Emil oder Otto näher kennen; wem du hilfst, der hilft dir später bei der Jagd. Nach dem Anschlag lohnt es sich, alle drei zu verhören: Nur der Verräter erwähnt etwas, das nicht in der Zeitung stand. Als Doppelagent streut er danach eine Lüge deiner Wahl, die Voss aber nur schluckt, wenn dein Geheimdienst echte Spuren dazu legt. Kommt er vor Gericht, muss das Land während des Prozesses ruhig bleiben, und wer dort Milde zeigt, hat in letzter Minute jemanden zum Anrufen. Entkommt der Verräter, kannst du ihn jagen. Vor dem letzten Krieg wählst du im Kriegsrat einen Plan: mehr Rekruten, Sabotage (ein Viertel des feindlichen Heeres bleibt liegen) oder ein befreundetes Land, das mitkämpft. Vor dem Anschlag in Kapitel 4 kannst du erst Leute anwerben und dann alle drei Vertrauten beobachten: Gelingt der Auftrag, ist jemand sicher entlastet. Wer sich zu schwach fühlt, hält vor dem letzten Krieg ein Manöver ab: Kommen rechtzeitig genug Armeen dazu, schrumpft das Heer des Zirkels um fast die Hälfte. Fällt der Saal des Zirkels zu schnell, war er nur Kulisse, und du musst Voss erst finden. Scheiterst du ganz am Ende, bleibt ein einziger Anruf, und es hebt nur ab, wen du früher gut behandelt hast. Während langer Aufgaben kommt je Aufgabe höchstens ein kurzes Zwischenspiel dazwischen, in Kapitel 2 bis 4 von Partie zu Partie ein anderes, etwa mit Admiral, dem Papagei deines Vorgängers; behältst du ihn, spricht er im letzten Kapitel noch einmal. Zieht sich eine Aufgabe lange hin, kommt ein zweites dazu. Wird ihre Frist knapp, erinnert dich eine Eilmeldung. Auf den friedlichen Wegen gabelt sich das letzte Kapitel: Zweifler überzeugen oder den Gegner einladen, dem Zirkel Können oder Gold zeigen, fremde Zeitungen gewinnen oder die eigene Druckerei bewachen. Es gibt fünfzehn Enden, vier davon nur, wenn früher jemand freundlich aufgenommen wurde (Papagei, Katze, Ziege oder der Chor zwischen den Schützengräben), und das Startmenü merkt sich die gefundenen. In den ersten zwei Jahren greift dich niemand von sich aus an, außer auf „Meister“ sogar bis zum Ende der Geschichte, solange du selbst keinen Krieg erklärst. Geht dein Land unter, endet die Geschichte ohne Exil. In jedem Kapitel kann ein kleines Rätsel auftauchen; wer nicht raten will, zahlt etwas Gold und kommt sicher weiter. Scheitert die letzte Aufgabe und hebt niemand mehr ab, bleibt der Uhrenkeller: Wer dort richtig rechnet, hält die Nullstunde selbst auf. Das Album zählt die selbst gelösten. Je Kapitel zeigt es auch, welche Aufgaben geschafft, gescheitert oder noch nie versucht sind. Das Album der Geschichte im Startmenü (`src/ui/sagaalbum.ts`) sammelt über alle Partien hinweg, welche Szenen und Antworten du schon erlebt hast, und verrät, wo fehlende Szenen zu finden sind.

**Herausforderungen:** Im Startmenü gibt es neun vorbereitete Partien mit festem Land, Ziel und Frist, etwa die Schweiz unter Angriff oder Portugal im Exil. Für jede bekommst du bis zu drei Sterne. Die besten Ergebnisse bleiben auf dem Gerät.

**Exilregierung:** Fällt dein Land, ist noch nicht Schluss. Vier Jahre lang sammelst du aus dem Ausland Rückhalt, baust den Widerstand auf, schmuggelst Waffen und schwächst den Besatzer. Ab 60 Rückhalt rufst du zum Aufstand und bekommst das Kernland zurück, das der Besatzer hält. Nach zwei Jahren lässt der Rückhalt nach. Das geht höchstens zweimal je Partie und nicht beim Ziel „Überleben“.

Für jeden eigenen Vasallen legst du eine Linie fest: hohe Abgaben (45 %, die Beziehung fällt), Truppen (Rekruten statt Gold), Freiheiten (kaum Abgaben, echte Freundschaft, weniger Bedrohung) oder enge Bindung (du zahlst, dafür ist er doppelt so schnell reif zur Eingliederung). Ändern geht alle 120 Tage.

Vasallen lassen sich nach 3 Jahren eingliedern, solange sie keine eigenen Kriege führen („Eingliedern“ im Panel des Vasallen): Land, Armeen und Kasse gehen an dich, das kostet ein Jahreseinkommen des Vasallen. Die KI macht das gelegentlich auch. Die Zeile „Treue“ zeigt, ob ein Vasall sich losreißen will: Das tut er ab 80 % deiner Stärke, wenn die Beziehung unter +10 liegt.

### Welt und Siegziele

Vor dem Start wählst du das Startszenario: Heutige Welt, Gleiche Chancen (alle Länder gleich reich), Pulverfass (verfeindete Nachbarn) oder Nahe Zukunft (viele Technologien von Beginn an). Beim Wettlauf zum Mond gewinnt, wer zuerst die Mondbasis erforscht; beim Ziel Weltwunder brauchst du drei Wunder zugleich.

Ab dem zweiten Jahr kann einmal im Jahr ein Weltereignis eintreten, das ein Jahr dauert: eine Weltwirtschaftskrise (−15 % Einkommen für alle), eine Seuche (40 % der Rekruten verloren, halber Nachschub) oder ein Aufschwung auf einem Kontinent (+15 % Einkommen dort). Dazu kommen Ölkrise, Dürre, Piraten und ein Zeitalter der Entdeckungen. Die „Lage“ zeigt, was gerade gilt.

Siegziele Vorherrschaft (40 % der Welt) und Kontinent müssen gehalten werden: ein Jahr beziehungsweise 90 Tage. Beim Kontinentziel zeigt die „Lage“ ab der Hälfte, wer noch Land hält, das dir fehlt. Beim Wohlstandsziel nennt sie, wer gerade das höchste Einkommen hat. Während du die Vorherrschaft hältst, bleibt deine Bedrohung über der Koalitionsschwelle, und die Welt verbündet sich gegen dich.

## Updates verteilen

Jeder Merge auf `main` wird geprüft und lässt sich ohne Handarbeit spielen:

1. **GitHub Actions** (`.github/workflows/ci.yml`) prüft jeden Pull Request und jeden Stand auf `main`: Typen, Tests, Build.
2. **Lokal spielen** (aktuell): `git pull && npm install && npm run build && npm run preview`. Ein schon offenes Spiel im Browser merkt den neuen Build und bietet das Update an.
   **Im Browser und auf dem iPhone**: `.github/workflows/pages.yml` baut `main` und stellt es unter https://tkruerr.github.io/meridian/ online. Schlägt der Build fehl, bleibt die bisherige Version online.
3. **Im Spiel**: Jeder Build legt `version.json` (Version, Commit, Zeit) neben `index.html`. Das laufende Spiel fragt sie beim Start, alle 15 Minuten und beim Zurückkehren in den Tab ab. Ist online eine neuere Version, erscheint oben rechts der Knopf „Neue Version“. Ein Klick speichert das laufende Spiel automatisch (Autosave) und lädt neu. Version und Build stehen unten im Spielstände-Fenster.

Offline läuft weiter die zuletzt geladene Version; der Service Worker holt `index.html` immer zuerst aus dem Netz.

### Auf dem iPhone spielen

Einmalig für die Webseite: im Repository unter **Settings → Pages → Source** „GitHub Actions“ wählen.

1. https://tkruerr.github.io/meridian/ in Safari öffnen.
2. **Teilen → Zum Home-Bildschirm**. Meridian bekommt ein eigenes Symbol, startet ohne Safari-Leisten und läuft nach dem ersten Start auch offline.

Spielstände liegen auf dem Gerät. Zum Umziehen ein Spiel als Datei exportieren und dort importieren. Auch Safari und das Symbol auf dem Home-Bildschirm haben getrennte Spielstände.

Die Versionsnummer steht in `package.json`. Für größere Updates dort erhöhen (z. B. `npm version minor --no-git-tag-version`); für den Update-Hinweis reicht aber jeder neue Commit.

## Windows-App

Das Spiel gibt es auch als Windows-Programm (Tauri, Ordner `src-tauri/`). Jeder Stand auf `main` wird von GitHub Actions (`.github/workflows/desktop.yml`) auf Windows gebaut und als Release „Windows-App“ bereitgestellt:

- [Meridian-Setup.exe](https://github.com/tkruerr/meridian/releases/latest/download/Meridian-Setup.exe) installiert das Spiel mit Startmenü- und Desktop-Symbol, ohne Adminrechte.
- [Meridian.exe](https://github.com/tkruerr/meridian/releases/latest/download/Meridian.exe) läuft ohne Installation.

Die Dateien sind nicht signiert. Windows warnt deshalb beim ersten Start („Der Computer wurde durch Windows geschützt“): **Weitere Informationen → Trotzdem ausführen**. Die App braucht WebView2, das auf Windows 10 und 11 normalerweise schon installiert ist (sonst lädt der Installer es nach).

Unterschiede zum Browser:

- Spielstände liegen im App-Datenordner (`%LOCALAPPDATA%\de.meridian.spiel`) und sind getrennt von denen im Browser. Zum Umziehen ein Spiel im Browser als Datei exportieren und in der App importieren (oder die Datei ins Fenster ziehen). „Als Datei exportieren“ öffnet in der App den Windows-Dialog „Speichern unter“. Die App-Kennung `de.meridian.spiel` nie ändern, sonst findet die App ihre Spielstände nicht mehr.
- Kein Service Worker: alle Dateien stecken in der .exe. Updates kommen über den Launcher (nächster Abschnitt).

### Launcher und Updates

Die App öffnet zuerst den Launcher (`launcher.html`, `src/launcher/`): Neuigkeiten, Änderungen seit dem letzten Mal, Updates, „Spielen“ und „Letztes Spiel fortsetzen“. Spielen geht immer, auch offline oder während ein Update lädt.

- Jeder Build auf `main` legt `latest.json` neben die beiden .exe-Dateien am Release (`tools/build-manifest.mjs`): Version, Größe, SHA-256, Neuigkeiten und die Titel der letzten 40 Pull Requests.
- Ist der Build dort neuer, lädt der Launcher ihn, prüft die Prüfsumme, installiert und startet neu (`src-tauri/src/update.rs`). Die installierte Fassung nutzt dafür den Installer, die einzelne `Meridian.exe` ersetzt sich selbst. Abschalten lässt sich das mit „Updates automatisch installieren“; dann gibt es nur einen Knopf.
- Während des Spiels erscheint bei einer neuen Version der Knopf „Neue Version“. Er speichert und führt zurück in den Launcher.
- Die Prüfsumme schützt vor beschädigten Downloads. Wer das Release ändern kann, kann auch Updates verteilen: Das GitHub-Konto also mit Zwei-Faktor-Anmeldung sichern. Das Repository muss öffentlich bleiben, sonst findet der Launcher keine Updates.
- **Neuigkeit schreiben:** oben in `src/launcher/news.json` einen Eintrag ergänzen (Bild aus `NEWS_IMAGES` in `src/launcher/manifest.ts`, etwa `land`, `sea`, `desert` oder `parade`). Er erscheint nach dem nächsten Build auf `main` bei allen, auch ohne Update.
- `tools/launcher-windows.mjs` probiert in GitHub Actions bei jedem Pull Request Installation, Start und beide Update-Wege auf einem echten Windows aus.

Selbst bauen (unter Windows, mit [Rust](https://rustup.rs)): `npm install && npx tauri build`. Zum Entwickeln mit Live-Neuladen: `npx tauri dev`.

## Aufbau

- `tools/build-world.mjs` – baut aus Natural-Earth-Daten (gemeinfrei) das Weltraster (900 × 450 Zellen, 0,4°) und 199 Länder mit Hauptstädten nach `public/data/`.
- `tools/build-rivers.mjs` – baut daraus auch die Flüsse der Karte (reine Optik).
- `src/data/` – lädt Szenarien.
- `src/sim/` – deterministische Simulation (eigener Zufallsgenerator mit Seed, keine Uhrzeit):
  - `types.ts` Datentypen, `balance.ts` alle Balancewerte
  - `state.ts` Spielstart und Kennzahlen, `actions.ts` Befehle (Krieg, Frieden, Rekrutieren, Bewegen …)
  - `war.ts` Bewegung, Kampf, Eroberung, Frontglättung, `tick.ts` ein Spieltag
  - `ai.ts` Bots (Ablauf je Nachdenken), `ai-war.ts` Oberkommando und Kriegsplanung, `ai-economy.ts` Haushalt und Forschung, `ai-front.ts` Haltungen und Operationen, `ai-world.ts` Generäle, Handel, Waffen, `ai-params.ts` alle Stellschrauben
  - `diplomacy.ts` Beziehungen, Bedrohung, Bündnisse, Vasallen; `ai-diplomacy.ts` Bündnissuche, Koalitionen, Unterwerfung
  - `victory.ts` Siegziele (Endlos, Vorherrschaft, Kontinent, Wohlstand, Überleben, Zeitlimit) und Punktzahl
  - `continents.ts` Kontinent je Land (für das Ziel Kontinent)
  - `path.ts` A*-Wegsuche, `save.ts` Speichern/Laden
  - `projects.ts` Großprojekte, `tribute.ts` Tributforderungen, `subsidy.ts` Kriegshilfe, `revolt.ts` Aufstände und Aufwiegeln
  - `saga.ts` Kampagne (Szenen, Aufgaben, Enden); Texte in `src/ui/i18n-saga.ts`, Anzeige in `src/ui/saga.ts`, Bilder der Szenen in `src/ui/sagascene.ts` und der Antworten in `src/ui/sagaart.ts`, Figuren in `src/ui/cast.ts`
  - `worldevents.ts` Weltereignisse, `replay.ts` Kartenwiedergabe (Zeitraffer)
- `src/launcher/` – Startfenster der Windows-App mit Neuigkeiten und Updates.
- `src/ui/audio.ts` – Klang: Effekte und generative Ambient-Musik (Frieden/Krieg) live per Web Audio API, ohne Audiodateien. Lautstärke für Gesamt/Musik/Effekte und Stumm (Taste M) im Klangmenü.
- `tests/` – Vitest-Tests (u. a. 10 Jahre KI-Welt, Determinismus, Speichern/Laden).
- `tools/*.test.ts` – Berichte, nicht Teil von `npm test` (`npx vitest run --mode balance tools/<datei>`): `balance-report` (Kriegstempo), `world` (10 Jahre Weltentwicklung), `perf` (Dauer je Spieltag), `fingerprint` (prüft, dass Optimierungen das Ergebnis nicht ändern), `hoard` (Ressourcen großer KI-Länder), `prof` (Zeit je Simulationsschritt eines echten Spieltags), `invariants` (20 Jahre mit Plausibilitätsprüfungen), `fuzz` (zufällige Befehle aller Art), `sea` (Seekrieg Japan gegen Korea), `front` (Kessel und Operationen), `treaty` (Kriege, Verträge und Ultimaten).

## Bots und Training

Die Bots bekommen kein Extragold und keine versteckten Boni; sie sehen dieselbe Welt wie du. Ein Oberkommando je Land verteilt Aufgaben: erst das eigene Land und die Hauptstadt sichern, dann mit mehreren Armeen zugleich und nur mit Übermacht angreifen, Erschöpfte ausruhen lassen. Vor einem Krieg sammeln Bots ihre Truppen an der Grenze. Wer klar gewinnt, wartet auf die Unterwerfung, wer verliert, bietet früh Frieden an. Gold geht immer in die Anschaffung, die je Goldstück am meisten bringt.

Sammelt ein Nachbar Truppen für einen Angriff auf dich, meldet das deine Aufklärung und das Spiel hält an. Bis zum Angriff bleiben mindestens 12 Tage; wer die Grenze verstärkt oder Verbündete findet, kann ihn noch abwenden. Beim Start wählst du das Können der Gegner: „Einsteiger“ entscheiden im Krieg nur jedes vierte Mal, greifen unüberlegt an und halten kleinere Heere. „Meister“ führen ihre Truppen im Krieg auch zwischen den Beratungen, die sonst alle fünf Tage stattfinden. Ihre Werte für den Feldzug sind eigens dafür trainiert (`TEMPO=2 npm run ai:train`). Boni bekommt keine Stufe; `node tools/skill-run.mjs` misst die Stufen gegeneinander.

Jedes Land hat außerdem einen eigenen Spielstil, der die ganze Partie gilt und im Länderfenster unter „Spielstil“ steht: Stratege, Eroberer, Händler, Festung oder Schattenmacht (`src/sim/ai-style.ts`). Jede neue Partie verteilt die Stile neu, passend zum Wesen des Landes. `node tools/style-run.mjs` zeigt, wie die Stile über Jahre abschneiden.

Viele Länder haben einen Erzrivalen in der Nachbarschaft (`src/sim/rival.ts`). Gegen ihn planen sie eher Krieg, spionieren ihn aus und verbünden sich mit dessen Nachbarn. Wird das Verhältnis besser, endet die Rivalität. Betrachtet dich ein Land als Erzrivalen, bekommst du eine Meldung.

Verbündete stehen dir bei einem Angriff auf dich von selbst bei. In einen Krieg, den du begonnen hast, treten sie nur auf Bitte ein (Länderfenster des Verbündeten, `src/sim/plea.ts`). Sie prüfen Beziehung, eigene Kriege, Entfernung und Aussicht auf Sieg und nennen den Grund für ein Nein. Bots bitten sich auch untereinander, und höchstens einmal im Jahr bittet ein Verbündeter dich.

Bündnisse mit Bots halten nicht ewig: Nach drei Jahren prüfen sie einmal im Jahr, ob es noch einen gemeinsamen Gegner, eine alte Freundschaft oder eine Gefahr gibt. Wenn nicht, kündigen sie womöglich; danach gilt ein Jahr Waffenstillstand.

Wer einen Krieg klar verliert, kann sich nach 20 Tagen unterwerfen: Er bekommt sein besetztes Kernland zurück und wird Vasall. Bots tun das auch untereinander und bieten es dir an; Erzrivalen und verhasste Eroberer lehnen ab.

Unzufriedene Vasallen (Beziehung unter +10) stehen gemeinsam auf, am ehesten dann, wenn ihr Lehnsherr anderswo Krieg führt.

Im gemeinsamen Krieg kannst du Verbündete um Schutz bitten: Ihr Heer vertreibt dann ein halbes Jahr lang zuerst Feinde aus deinem Land.

Staatenbünde der Bots wählen ihren Schwerpunkt nach Spielstil und Gefahr und laden dich ein, wenn du in der Nähe liegst und befreundet bist.

Großmächte haben auch ferne Erzrivalen. Ein Rivale umwirbt deine Verbündeten: Pflege die Beziehungen zu ihnen, sonst wechseln sie die Seite. Mitglieder eines Staatenbunds bleiben treu.

Inseln sind nicht mehr sicher: Mit klarer Übermacht plant ein Bot auch Landungen gegen nahe Länder übers Meer. Zwerginseln lässt er in Ruhe.

Sammelst du Truppen an einer Grenze, bemerkt das Land den Aufmarsch: Es rüstet auf, sichert die Stelle und sucht Verbündete. Wer überraschen will, greift schnell an.

Großmächte **werben um kleine, freie Länder**, um ihren Erzrivalen zu schwächen: Sie bieten Gold und garantieren ein Jahr lang die Unabhängigkeit, der Rivale nimmt die Zusage übel. Wer mehr verlangt, bekommt einen Nachschlag, ein Gegenangebot des Rivalen oder eine beleidigte Absage. In 24 Testpartien mit kleinen Ländern blieben mit Zusage 10 sieben Jahre lang frei, ohne Angebote 7 (`src/sim/woo.ts`).

Große Reiche versammeln vor einem Krieg nur so viele Truppen, wie der Gegner erfordert (35 bis 65 % des Heeres), warten auf Nachzügler und vergessen Ziele, deren Sammelplatz sie nicht erreichen. In vier Welten über zehn Jahre verfielen so noch 4 statt 35 Kriegspläne. Gegen dich marschiert immer die Hauptmacht auf, damit du sie rechtzeitig bemerkst.

Ein weit überlegenes Land gibt nicht mehr nach zwei Monaten auf, nur weil es etwas Randgebiet verliert. Es lenkt erst ein, wenn der Krieg lang wird, das Volk müde ist oder ein Zehntel des Landes fehlt.

Herrscht lange Ruhe auf der Welt, werden die Bots nach dem ersten Jahr mutiger und greifen auch gleich starke Nachbarn an. Mit den ersten Kriegen kehrt die Vorsicht zurück. In der Startwelt „Gleiche Chancen“ gab es vorher in zehn Jahren keinen einzigen Krieg.

**Eindämmung:** Steigt die Bedrohung eines Landes auf 50, stellen Großmächte, die es nicht mögen, dessen schwächste Nachbarn unter ihren Schutz, auch weit weg von zu Hause. Wer sie dann angreift, hat auch die Großmacht im Krieg.

Lehnst du die Unterwerfung ab, stellt der Sieger nach etwa 10 Tagen einmal **harte Friedensbedingungen** (etwa Gold, Abrüstung, Reparationen). Hält er schon mehr als zwei Drittel deines Landes, gibt er dir dafür die Gebiete rund um deine Hauptstadt zurück, bis dir ein Drittel bleibt. Nur die angriffslustigsten Länder verzichten darauf.

Beim **Haushalt** rechnen die Bots mit dem, was wirklich übrig bleibt: Vasallen ziehen den Tribut ab, Verlierer die Reparationen. Wer auf einem großen Schatz sitzt, gibt ihn für Heer und Ausbau aus.

**Helfer halten durch:** Wer einem Freund im Krieg beisteht, schließt von sich aus keinen Sonderfrieden, solange dieser noch kämpft. Er steigt erst aus, wenn er selbst schwer verliert, kriegsmüde ist oder der Krieg länger als 300 Tage dauert.

**Gründe für einen Angriff:** Meldet die Aufklärung einen Aufmarsch, nennt sie auch den wichtigsten Grund: altes Kernland, Rivalität, dein Heer ist anderswo gebunden, schlechte Beziehungen, deine Schwäche oder lohnende Beute.

**Kein billiger Freikauf:** Wer sich für weit überlegen hält, verlangt für einen Frieden mindestens acht Punkte an Zugeständnissen. Gold allein reicht dafür selten, besetztes Land zurückzugeben hilft.

Droht einem Bot im Frieden niemand, schickt er sein Heer in die Kaserne (`aiRest` in `src/sim/rest.ts`) und spart Unterhalt, genau wie du es kannst. Plant er einen Krieg, marschiert jemand an seiner Grenze auf oder werden die Nachbarn zu stark, tritt es wieder an. Im Länderfenster siehst du, wessen Heer gerade ruht.

Armeen, die der Spieler mit „V“ freigibt, führt auf jeder Stufe das Oberkommando der Meister (`autoStep` in `src/sim/ai.ts`). `node tools/auto-run.mjs` lässt sie in vielen Kriegen gegen Bots antreten.

Auch Bots entwickeln ihre Generäle (`aiCareer` in `src/sim/career.ts`): Wer angreift, sucht Stürmer, wer sich wehrt, Verteidiger, und nach vielen Kampftagen kommt eine zweite Begabung dazu. Macht sich im Krieg ein feindlicher General einen Namen, erfährst du es.

Wie stark ein Bot worauf achtet, steht als Zahl in `src/sim/ai-params.ts`. Diese Zahlen lassen sich durch Selbstspiel verbessern:

- `npm run ai:arena` misst die Bots gegen die eingefrorene erste KI (`tools/legacy/`): Zweikämpfe ähnlich starker Nachbarn und ganze Welten, jeweils mit vertauschten Seiten als Rückspiel.
- `npm run ai:train` probiert je Generation Varianten in denselben Welten aus und verschiebt die Werte zu den besten hin (`FIT=war` Kriegführung, `FIT=eco` Haushalt). Der Stand liegt in `tools/cache/ai-train.json`; ein Neustart macht dort weiter. Das Ergebnis (`params`) kommt nach `TRAINED` in `ai-params.ts`.

## Klang und Lizenzen

Die Musik richtet sich nach der Lage: Frieden, Krieg, Not (Hauptstadt belagert oder Exil) und Goldenes Zeitalter haben eigene Stücke, die sich mit kurzen Pausen abwechseln. Die Noten stehen in `src/ui/score.ts`, gespielt werden sie von `src/ui/audio.ts`. Welche Umgebungsklänge zum Kartenausschnitt passen (Meer, Vögel, Grillen, Möwen, Tierherden, Schneewind, Stadt) und wie Szenen klingen (Gemurmel, Feuer, Uhr), mischt `src/ui/ambience.ts`. Welcher Klang zu welcher Nachricht gehört, steht in `src/ui/cues.ts`.

Alle Klänge werden im Code erzeugt, es gibt keine fremden Audiodateien und damit keine Lizenzpflichten. Wer später echte Aufnahmen möchte, findet gemeinfreie (CC0) Quellen bei [Kenney](https://kenney.nl/assets/interface-sounds) (UI-Klänge) und auf [OpenGameArt](https://opengameart.org/content/cc0-music-1) (CC0-Musik). Dateien dann nach `public/audio/` legen und im Service Worker mit cachen.
