// Spielhilfe: kurze Karten in einfachen Worten, durchsuchbar, mit Sprung an die richtige Stelle im Spiel.
// Jedes Thema: Überschrift, ein Satz als Antwort, einzelne Hinweise und Suchwörter, die im Text nicht vorkommen.

import { artHtml, headArt, wideArt } from './art';
import { t, lang } from './i18n';
import { mapKey } from './mapkey';
import type { PageId } from './pages';
import type { WindowId } from './windows';

type Text = [title: string, answer: string, tips: string[], words: string];
/** Sprungziel: ein Fenster (mit Seite), das eigene Länderblatt oder die Karte von Freund und Feind. */
export type HelpGoal = { w: WindowId; pg?: PageId } | 'own' | 'diplo';
interface Topic { id: string; cat: 'ask' | 'start' | 'build' | 'war' | 'world'; art: string; go?: HelpGoal; see: string[]; de: Text; en: Text }
export const HELP_CATS = ['ask', 'start', 'build', 'war', 'world'] as const;

export const HELP: readonly Topic[] = [
  { id: 'next', cat: 'ask', art: 'warplan', go: { w: 'missions', pg: 'aims' }, see: ['cities', 'research', 'friends'],
    de: ['… ich nicht weiß, was zu tun ist?', 'Klick auf eine freie Stelle im Meer. Dann erscheint die „Lage“ mit Vorschlägen für genau deine Situation.', ['Viele Vorschläge erledigst du mit einem Klick.', 'Unter „Aufträge“ warten kleine Aufgaben mit Belohnung.', 'Gold übrig? Bau eine Fabrik. Sie zahlt sich immer aus.'], 'langweilig nächstes anfang ziel tipp vorschlag planlos'],
    en: ['… I do not know what to do?', 'Click an empty spot at sea. The “Situation” then shows suggestions for exactly where you stand.', ['Many suggestions take a single click.', '“Missions” holds small tasks with a reward.', 'Gold to spare? Build a factory. It always pays off.'], 'bored next begin goal tip suggestion lost'] },
  { id: 'broke', cat: 'ask', art: 'broke', go: { w: 'state', pg: 'laws' }, see: ['gold', 'army', 'trade'],
    de: ['… mir das Gold ausgeht?', 'Meistens ist das Heer zu teuer. Schick im Frieden Armeen in die Kaserne, das spart viel Unterhalt.', ['Wähle eine Armee und drück auf „Kaserne“.', 'Höhere Steuern helfen schnell, machen aber unzufrieden.', 'Ist die Kasse leer, laufen dir Soldaten davon.'], 'pleite schulden arm geld minus leer sparen kasse'],
    en: ['… I run out of gold?', 'Usually the army costs too much. In peace, send armies to barracks to save a lot of upkeep.', ['Select an army and press “Barracks”.', 'Higher taxes help quickly but make people unhappy.', 'With an empty treasury, soldiers desert.'], 'broke debt poor money minus empty save treasury'] },
  { id: 'losing', cat: 'ask', art: 'need', see: ['defend', 'peace', 'friends'],
    de: ['… ich einen Krieg verliere?', 'Halte die Zeit an, zieh geschwächte Armeen ins eigene Land zurück und biete früh Frieden an.', ['Im eigenen Land füllen sich Armeen langsam wieder auf.', 'Verbündete kannst du in ihrem Länderblatt um Hilfe bitten.', 'Notfalls unterwirfst du dich. Dein Land bleibt bestehen, und später kannst du dich befreien.'], 'niederlage besiegt schlecht angegriffen hilfe untergang'],
    en: ['… I am losing a war?', 'Pause, pull weakened armies back into your own country and offer peace early.', ['Armies slowly refill in your own country.', 'Ask allies for help in their country panel.', 'If all else fails, submit. Your country survives, and you can break free later.'], 'defeat beaten bad attacked help doom'] },
  { id: 'angry', cat: 'ask', art: 'riot', go: { w: 'state', pg: 'laws' }, see: ['stab', 'weary', 'land'],
    de: ['… mein Volk unzufrieden ist?', 'Senk die Steuern und beende lange Kriege. Das hilft am schnellsten.', ['Auch Hunger drückt die Stimmung: Kauf Nahrung unter „Handel“.', '„Moral stärken“ in deinem Länderblatt hilft gegen Kriegsmüdigkeit.', 'Unter 40 Stabilität drohen Aufstände in erobertem Land.'], 'stabilität sinkt wütend streik aufstand protest hunger'],
    en: ['… my people are unhappy?', 'Lower taxes and end long wars. That helps fastest.', ['Hunger hurts the mood, too: buy food under “Trade”.', '“Rally the people” in your country panel helps against war weariness.', 'Below 40 stability, conquered land may revolt.'], 'stability falls angry strike revolt protest hunger'] },

  { id: 'goal', cat: 'start', art: 'station', see: ['next', 'time', 'war'],
    de: ['Worum geht es?', 'Du führst ein Land, und du bestimmst, was aus ihm wird: reich, beliebt, gefürchtet oder riesig.', ['Alle anderen Länder steuert der Computer.', 'Du musst niemanden angreifen. Auch mit Handel, Forschung und Freunden wächst dein Land.', 'Ein festes Ziel wählst du vor dem Start. Ohne Ziel spielst du, solange du magst.', 'Das Spiel speichert regelmäßig von selbst.'], 'sinn gewinnen sieg ziel anfang speichern'],
    en: ['What is it about?', 'You lead a country and decide what becomes of it: rich, loved, feared or huge.', ['The computer plays all other countries.', 'You do not have to attack anyone. Trade, research and friends make your country grow, too.', 'You pick a fixed goal before you start. Without one, play as long as you like.', 'The game saves regularly on its own.'], 'purpose win victory goal beginning save'] },
  { id: 'controls', cat: 'start', art: 'combo', see: ['time', 'map', 'army'],
    de: ['Steuerung', 'Armee anwählen, dann das Ziel wählen. Mehr brauchst du für den Anfang nicht.', ['Maus: Linksklick wählt aus, Rechtsklick schickt los.', 'Handy: Armee antippen, dann das Ziel antippen.', 'Zoomen mit dem Mausrad oder mit zwei Fingern.', 'Klick auf ein Land, und du siehst alles, was du dort tun kannst.'], 'tasten maus tastatur bedienen handy zoom kürzel'],
    en: ['Controls', 'Select an army, then pick the target. That is all you need at first.', ['Mouse: left-click selects, right-click sends.', 'Phone: tap an army, then tap the target.', 'Zoom with the mouse wheel or two fingers.', 'Click a country, and the panel shows everything you can do there.'], 'keys mouse keyboard phone zoom shortcut'] },
  { id: 'time', cat: 'start', art: 'newyear', see: ['controls', 'goal'],
    de: ['Zeit und Tempo', 'Oben hältst du die Zeit an oder lässt sie schneller laufen. In der Pause kannst du alles befehlen.', ['Bei 1× vergehen zwei Tage je Sekunde.', 'Wird dir der Krieg erklärt, hält das Spiel von selbst an.', 'Wann es noch anhalten soll, stellst du in den Einstellungen ein.'], 'pause schnell langsam geschwindigkeit anhalten datum stopp'],
    en: ['Time and speed', 'At the top you stop time or make it run faster. You can give every order while paused.', ['At 1×, two days pass per second.', 'If someone declares war on you, the game pauses by itself.', 'Choose when else it should pause in the settings.'], 'pause fast slow speed stop date'] },
  { id: 'map', cat: 'start', art: 'telescope', go: 'diplo', see: ['controls', 'army', 'friends'],
    de: ['Zeichen auf der Karte', 'Kästchen sind Armeen, Sterne sind Hauptstädte. Deine Armeen haben einen hellen Rand.', ['Armeen von Nachbarn, Verbündeten und Gegnern stehen groß da. Alle anderen sind klein und blass.', 'Ein gelber Ring heißt: Diese Armee ist vom Nachschub abgeschnitten.', 'Über das Stapelsymbol oben wechselst du die Ansicht, etwa zu Freunden und Feinden oder zu Rohstoffen.'], 'windmühle bohrturm pumpe mine kristall tiere symbole kasten stern farbe legende ansicht punkt zahl ring'],
    en: ['Signs on the map', 'Boxes are armies, stars are capitals. Your armies have a bright border.', ['Armies of neighbours, allies and enemies stand out. All others are small and pale.', 'A yellow ring means that army is cut off from supply.', 'The stack icon at the top switches the view, for example to friends and enemies or resources.'], 'windmill derrick pump mine crystal animals symbols box star colour legend view dot number ring'] },

  { id: 'gold', cat: 'build', art: 'gold', go: { w: 'state', pg: 'laws' }, see: ['broke', 'cities', 'trade'],
    de: ['Gold', 'Mit Gold bezahlst du fast alles. Die kleine Zahl daneben sagt, was am Tag dazukommt oder fehlt.', ['Dein Land bringt Gold ein, dein Heer kostet jeden Tag Unterhalt.', 'Ist die kleine Zahl rot, gibst du mehr aus, als du einnimmst.', 'Fabriken, Handel und „Wirtschaft ausbauen“ bringen dauerhaft mehr.', 'Klick oben auf das Gold, um alle Einnahmen und Ausgaben zu sehen.'], 'geld einkommen unterhalt münzen ausgaben reich haushalt wirtschaft'],
    en: ['Gold', 'Gold pays for almost everything. The small number beside it shows what you gain or lose per day.', ['Your country earns gold, your army costs upkeep every day.', 'If the small number is red, you spend more than you earn.', 'Factories, trade and “Grow economy” bring in more for good.', 'Click the gold at the top to see all income and spending.'], 'money income upkeep coins spending rich budget economy'] },
  { id: 'men', cat: 'build', art: 'draftreg', go: 'own', see: ['army', 'cities', 'gold'],
    de: ['Rekruten und Truppen', 'Rekruten sind Leute, die noch Soldaten werden können. Truppen sind Soldaten, die schon im Einsatz sind.', ['Eine neue Armee braucht Gold und bis zu 20.000 Rekruten.', 'Rekruten wachsen langsam nach, in großen Ländern mehr.', 'Kasernen in deinen Städten bringen mehr Rekruten.', 'Sind keine mehr da, bleiben Söldner. Die sind teuer.'], 'soldaten leute mannschaft nachschub söldner personen'],
    en: ['Manpower and troops', 'Manpower is people who can still become soldiers. Troops are soldiers already in service.', ['A new army needs gold and up to 20,000 manpower.', 'Manpower grows back slowly, faster in big countries.', 'Barracks in your cities bring more manpower.', 'When it runs out, there are still mercenaries. They are expensive.'], 'soldiers people recruits reinforcement mercenaries'] },
  { id: 'stab', cat: 'build', art: 'stadium', go: { w: 'state', pg: 'laws' }, see: ['angry', 'weary', 'state'],
    de: ['Stabilität', 'Das Herz oben zeigt, wie zufrieden dein Land ist. 60 ist normal, mehr ist besser.', ['Über 60 verdienst du mehr Gold, darunter weniger.', 'Hohe Steuern, lange Kriege, Hunger und Schulden drücken sie.', 'Unter 40 drohen Aufstände, unter 15 ein Generalstreik.'], 'herz zufriedenheit stimmung glück volk laune'],
    en: ['Stability', 'The heart at the top shows how content your country is. 60 is normal, more is better.', ['Above 60 you earn more gold, below it less.', 'High taxes, long wars, hunger and debt lower it.', 'Below 40 revolts loom, below 15 a general strike.'], 'heart happiness mood people content'] },
  { id: 'research', cat: 'build', art: 'lab', go: { w: 'research', pg: 'tree' }, see: ['cities', 'gold'],
    de: ['Forschung', 'Such dir eine Technologie aus, und dein Land arbeitet daran. Fertige Technologien gelten für immer.', ['Klick ruhig auf etwas weit Entferntes: Die Schritte dorthin werden von selbst vorgemerkt.', 'Unter jeder Technologie steht ein Geistesblitz. Wer die kleine Aufgabe erfüllt, spart 35 % der Forschung.', 'Universitäten machen dich schneller.'], 'technologie erfinden wissenschaft labor geistesblitz universität'],
    en: ['Research', 'Pick a technology and your country works on it. Finished technologies last forever.', ['Feel free to click something far away: the steps leading there are queued for you.', 'Every technology has an insight below it. Complete the small task and save 35% of the research.', 'Universities make you faster.'], 'technology invent science lab insight university'] },
  { id: 'cities', cat: 'build', art: 'factory', go: { w: 'cities', pg: 'towns' }, see: ['gold', 'men', 'trade'],
    de: ['Städte ausbauen', 'In deinen Städten baust du Gebäude. Mit Fabriken fängst du am besten an.', ['Fabrik und Hafen bringen Gold, die Kaserne Rekruten, die Universität Forschung.', 'Eine Festung schützt die Stadt vor Eroberern.', 'Drei Städte können gleichzeitig bauen.', 'Erobert jemand die Stadt, verliert jedes Gebäude eine Stufe.'], 'bauen gebäude fabrik kaserne festung hafen flugplatz universität'],
    en: ['Develop cities', 'You put up buildings in your cities. Factories are the best way to begin.', ['Factory and port bring gold, barracks manpower, the university research.', 'A fortress protects the city from conquerors.', 'Three cities can build at the same time.', 'If someone conquers the city, every building loses a level.'], 'build buildings factory barracks fortress port airbase university'] },
  { id: 'trade', cat: 'build', art: 'port', go: { w: 'trade', pg: 'goods' }, see: ['gold', 'friends', 'broke'],
    de: ['Handel und Rohstoffe', 'Dein Land braucht Nahrung, Öl und Eisen. Was fehlt, kaufst du, was übrig ist, verkaufst du.', ['Ohne Nahrung sinkt die Stabilität.', 'Öl brauchen Panzer, Schiffe und Flugzeuge, Eisen braucht schweres Gerät.', 'Verkauft dir niemand, was fehlt, bau im Handelsfenster ein eigenes Vorkommen aus.', 'Seltene Erden beschleunigen die Forschung.', 'Ein Handelsabkommen bringt beiden Seiten Gold. Dafür muss dich das Land ein wenig mögen (+5).'], 'nahrung öl eisen seltene erden kaufen verkaufen abkommen mangel hunger'],
    en: ['Trade and resources', 'Your country needs food, oil and iron. Buy what you lack and sell what you can spare.', ['Without food, stability falls.', 'Tanks, ships and planes need oil, heavy gear needs iron.', 'If nobody sells what you lack, expand a deposit of your own in the trade window.', 'Rare earths speed up research.', 'A trade agreement brings gold to both sides. The country has to like you a little for that (+5).'], 'food oil iron rare earths buy sell agreement shortage hunger'] },
  { id: 'state', cat: 'build', art: 'taxmid', go: { w: 'state', pg: 'laws' }, see: ['stab', 'gold', 'men'],
    de: ['Steuern und Gesetze', 'Hier wägst du ab: Mehr Gold oder mehr Soldaten kosten fast immer Zufriedenheit.', ['Niedrige Steuern heben die Stimmung, hohe füllen die Kasse.', 'Der Staatskurs gibt deinem Land einen Schwerpunkt, etwa Handel oder Wissenschaft.', 'Ein neuer Kurs gilt für mindestens ein Jahr.'], 'politik regierung kurs wehrpflicht minister kabinett'],
    en: ['Taxes and laws', 'It is a trade-off: more gold or more soldiers almost always cost contentment.', ['Low taxes lift the mood, high taxes fill the treasury.', 'The national course gives your country a focus, such as trade or science.', 'A new course lasts at least a year.'], 'politics government course conscription minister cabinet'] },

  { id: 'army', cat: 'war', art: 'inf', go: { w: 'military', pg: 'forces' }, see: ['men', 'war', 'defend'],
    de: ['Armeen führen', 'Wähle eine Armee und dann ihr Ziel. Willst du nicht selbst lenken, drück „Selbstständig vorrücken“.', ['Neue Armeen stellst du in deinem Länderblatt auf.', 'Zwei verschiedene Truppenarten nebeneinander kämpfen 10 % stärker.', 'Müde und geschwächte Armeen erholen sich im eigenen Land.', 'Im Frieden kosten sie in der Kaserne weniger.'], 'bewegen marschieren aufstellen soldaten automatisch panzer artillerie general kaserne'],
    en: ['Lead armies', 'Select an army, then its target. If you would rather not steer it, press “Advance on their own”.', ['Raise new armies in your country panel.', 'Two different troop types side by side fight 10% stronger.', 'Tired and weakened armies recover in your own country.', 'In peace they cost less in barracks.'], 'move march raise soldiers automatic tanks artillery general barracks'] },
  { id: 'war', cat: 'war', art: 'tank', see: ['army', 'siege', 'threat', 'peace'],
    de: ['Einen Krieg führen', 'Wähle ein schwächeres Nachbarland und drück „Krieg erklären“. Der Kriegsrat sagt dir vorher, wie deine Chancen stehen.', ['Sammle deine Truppen an der Grenze, bevor du anfängst.', 'Greif mit mehreren Armeen zugleich an.', 'Die Kriegsbilanz zeigt, wer gewinnt. Land und die Hauptstadt des Gegners heben sie.', 'Mach nicht zu lange weiter: Ein guter Frieden ist besser als ein endloser Krieg.'], 'angreifen erobern kämpfen kriegsbilanz schlacht angriff'],
    en: ['Wage a war', 'Pick a weaker neighbour and press “Declare war”. The war council tells you your chances first.', ['Gather your troops at the border before you begin.', 'Attack with several armies at once.', 'The war score shows who is winning. Enemy land and the capital raise it.', 'Do not go on for too long: a good peace beats an endless war.'], 'attack conquer fight war score battle'] },
  { id: 'siege', cat: 'war', art: 'fort', see: ['war', 'army', 'peace'],
    de: ['Eine Hauptstadt erobern', 'Stell eine Armee auf oder neben die Hauptstadt und lass sie dort. Nach 30 bis 60 Tagen fällt die Stadt.', ['Zieht die Armee ab, war die Belagerung umsonst.', 'Der Gegner wird versuchen, sie zu vertreiben. Halte Verstärkung bereit.', 'Festungen verlängern die Belagerung.'], 'belagerung belagern einnehmen stern tage'],
    en: ['Take a capital', 'Put an army on or next to the capital and leave it there. After 30 to 60 days the city falls.', ['If the army leaves, the siege was for nothing.', 'The enemy will try to drive it off. Keep reinforcements ready.', 'Fortresses make the siege longer.'], 'besiege siege star days'] },
  { id: 'peace', cat: 'war', art: 'memorial', see: ['war', 'vassal', 'losing'],
    de: ['Frieden schließen', 'Wähle das Land, mit dem du Krieg führst, und öffne „Frieden verhandeln“.', ['Je besser es für dich läuft, desto mehr darfst du fordern.', 'Forderungen kosten Punkte, Zugeständnisse bringen welche.', 'Ab einer Kriegsbilanz von +50 kannst du verlangen, dass sich das Land unterwirft.', 'Nach dem Frieden greift ihr euch zwei Jahre lang nicht an.'], 'verhandeln vertrag kriegsende waffenstillstand forderung aufhören'],
    en: ['Make peace', 'Select the country you are at war with and open the peace talks.', ['The better things go for you, the more you may demand.', 'Demands cost points, concessions earn some.', 'From a war score of +50 you can demand that the country submits.', 'After peace you do not attack each other for two years.'], 'negotiate treaty end war truce demand stop'] },
  { id: 'threat', cat: 'war', art: 'loom', go: 'own', see: ['war', 'friends', 'peace'],
    de: ['Bedrohung', 'Sie zeigt, wie sehr sich die Welt vor dir fürchtet. Ab 50 verbünden sich deine Nachbarn gegen dich.', ['Eroberungen und Kriegserklärungen lassen sie steigen.', 'In Friedenszeiten sinkt sie wieder.', 'Verlorenes eigenes Land zurückzuholen erhöht sie nicht.'], 'koalition gefahr angst eroberung gemeinsam gegen mich'],
    en: ['Threat', 'It shows how much the world fears you. From 50, your neighbours unite against you.', ['Conquests and declarations of war raise it.', 'It falls again in peacetime.', 'Taking back your own lost land does not raise it.'], 'coalition danger fear conquest against me'] },
  { id: 'defend', cat: 'war', art: 'wall', go: { w: 'military', pg: 'works' }, see: ['army', 'friends', 'losing'],
    de: ['Dein Land verteidigen', 'Armeen ohne Befehl verteidigen dein Land von selbst. Wer stehen bleibt, gräbt sich ein und hält mehr aus.', ['Sammelt ein Nachbar Truppen an der Grenze, bekommst du eine Warnung.', 'Bis zum Angriff bleiben mindestens 12 Tage: Verstärke die Grenze oder such Freunde.', 'Verbündete helfen dir von selbst, wenn du angegriffen wirst.', 'Festungen und befestigte Grenzen machen Angriffe teuer.'], 'schützen grenze festung überfall abwehr sicher'],
    en: ['Defend your country', 'Armies without orders defend your country on their own. Those that stay put dig in and hold out longer.', ['If a neighbour gathers troops at the border, you get a warning.', 'You have at least 12 days before the attack: strengthen the border or find friends.', 'Allies help on their own when you are attacked.', 'Fortresses and fortified borders make attacks costly.'], 'protect border fortress raid defence safe'] },
  { id: 'weary', cat: 'war', art: 'fallen', go: 'own', see: ['peace', 'stab', 'angry'],
    de: ['Kriegsmüdigkeit', 'Je länger ein Krieg dauert, desto weniger Lust hat dein Volk darauf. Das kostet bis zu 25 % deines Einkommens.', ['Sie steigt schneller, wenn der Feind dein Land besetzt.', 'Nach einem Jahr Frieden ist sie vorbei.', 'Auch der Gegner wird müde und nimmt Frieden dann eher an.'], 'müde moral lang volk erschöpft'],
    en: ['War weariness', 'The longer a war lasts, the less your people want it. That costs up to 25% of your income.', ['It rises faster while the enemy occupies your land.', 'After a year of peace it is gone.', 'The enemy tires, too, and then accepts peace more readily.'], 'tired morale long people exhausted'] },
  { id: 'land', cat: 'war', art: 'trek', go: { w: 'state', pg: 'rule' }, see: ['threat', 'stab', 'vassal'],
    de: ['Erobertes Land', 'Neues Land bringt erst nur halb so viel Gold und ist zwei Jahre lang unruhig.', ['Vor einem Aufstand wirst du gewarnt. Steht dann eine Armee dort, scheitert er.', 'Unter „Staat“ bestimmst du, wie du mit erobertem Land umgehst.', 'Je größer dein Reich, desto mehr kostet die Verwaltung.'], 'aufstand besetzt eingliedern rebellen unruhe verwaltung provinz'],
    en: ['Conquered land', 'New land brings only half the gold at first and stays restless for two years.', ['You are warned before a revolt. If an army stands there, it fails.', 'Under “State” you decide how to treat conquered land.', 'The larger your realm, the more its administration costs.'], 'revolt occupied integrate rebels unrest administration province'] },

  { id: 'friends', cat: 'world', art: 'summit', go: 'diplo', see: ['trade', 'defend', 'vassal'],
    de: ['Freunde und Bündnisse', 'Wähle ein Land und verbessere die Beziehung. Ab etwa +25 wird aus Freundschaft oft ein Bündnis.', ['Jede Verbesserung bringt 20 Punkte und geht alle 90 Tage einmal.', 'Ein gemeinsamer Gegner verbindet.', 'Verbündete kommen dir zu Hilfe, wenn dich jemand angreift.', 'Warum ein Land ablehnt, steht unter den Knöpfen.'], 'beziehung diplomatie verbündete allianz mögen partner gipfel'],
    en: ['Friends and alliances', 'Select a country and improve relations. From about +25, friendship often turns into an alliance.', ['Each improvement adds 20 points and works once every 90 days.', 'A common enemy unites.', 'Allies come to your aid when someone attacks you.', 'The reason for a refusal is shown below the buttons.'], 'relations diplomacy allies like partner summit'] },
  { id: 'speech', cat: 'world', art: 'summit', see: ['friends', 'stab', 'weary'],
    de: ['Gipfel, Krisen und Reden', 'Manche Augenblicke spielst du als Zwischensequenz: Du sitzt am Verhandlungstisch, am roten Telefon oder stehst vor deinem Volk.', ['Zum Gipfel lädst du im Länderblatt ein. Achte darauf, was dein Gast sagt und was Emil flüstert.', 'Bei einer Rede verraten Zurufe aus der Menge, welcher Ton ankommt.', 'Mit „Später entscheiden“ kommst du zurück zur Karte und die Frage bleibt offen.', 'Unter „Einstellungen“ schaltest du die Filme ganz oder teilweise ab.'], 'film szene zwischensequenz rede volk gipfel telefon machtprobe überspringen'],
    en: ['Summits, crises and speeches', 'You play some moments as cutscenes: at the conference table, on the red telephone or in front of your people.', ['Invite a country to a summit from its panel. Listen to what your guest says and what Emil whispers.', 'During a speech, shouts from the crowd tell you which tone works.', '“Decide later” takes you back to the map, and the question stays open.', 'Under “Settings” you can turn the films off, fully or in part.'], 'film scene cutscene speech people summit phone showdown skip'] },
  { id: 'vassal', cat: 'world', art: 'crown', see: ['peace', 'friends', 'land'],
    de: ['Vasallen', 'Ein Vasall regiert sich selbst, gehört aber zu dir und zahlt dir jeden Tag Tribut.', ['Du bekommst ihn, wenn du einen Krieg klar gewinnst.', 'Behandle ihn gut: Unzufriedene Vasallen reißen sich los.', 'Nach drei Jahren kannst du ihn ganz in dein Land aufnehmen.'], 'unterwerfung tribut lehnsherr eingliedern abhängig'],
    en: ['Vassals', 'A vassal governs itself but belongs to you and pays tribute every day.', ['You gain one by clearly winning a war.', 'Treat it well: unhappy vassals break away.', 'After three years you can make it part of your country.'], 'submission tribute overlord annex dependent'] },
  { id: 'spy', cat: 'world', art: 'spy', go: { w: 'spy' }, see: ['research', 'friends'],
    de: ['Agenten', 'Agenten stehlen Technologien, sabotieren oder stiften Unruhe. Wähle ein Land und gib ihnen einen Auftrag.', ['Ein Auftrag kostet Gold und dauert 45 Tage.', 'Die Chance auf Erfolg steht am Knopf.', 'Fliegen sie auf, nimmt dir das Land das übel.'], 'geheimdienst spion sabotage stehlen auftrag'],
    en: ['Agents', 'Agents steal technologies, sabotage or stir up unrest. Pick a country and give them a job.', ['A job costs gold and takes 45 days.', 'The chance of success is shown on the button.', 'If they are caught, the country holds it against you.'], 'intelligence spy sabotage steal secret'] },
  { id: 'council', cat: 'world', art: 'ballot', go: { w: 'council', pg: 'hall' }, see: ['friends', 'wonders'],
    de: ['Weltrat', 'Hier stimmen alle Länder über Regeln ab, die für die ganze Welt gelten.', ['Stimm ab, wenn am Symbol ein Punkt leuchtet.', 'Mit Gold kannst du Stimmen werben oder selbst etwas vorschlagen.', 'Dort gründest du auch einen Staatenbund mit Freunden.'], 'abstimmung stimme gesetz antrag sanktion bund'],
    en: ['World council', 'Here all countries vote on rules that apply to the whole world.', ['Vote when a dot lights up on the icon.', 'With gold you can win votes or propose something yourself.', 'You can also found a league with friends there.'], 'vote law motion sanction league'] },
  { id: 'wonders', cat: 'world', art: 'expo', go: { w: 'wonders' }, see: ['cities', 'research'],
    de: ['Weltwunder', 'Acht große Bauwerke, jedes gibt es nur einmal. Wer zuerst fertig ist, behält den Vorteil.', ['Die meisten brauchen eine bestimmte Technologie und viel Gold.', 'Ist jemand schneller, bekommst du die Hälfte zurück.', 'Wer ein Land erobert, übernimmt seine Wunder.'], 'bauwerk wunder denkmal teleskop kanal'],
    en: ['World wonders', 'Eight great structures, each exists only once. Whoever finishes first keeps the benefit.', ['Most need a certain technology and a lot of gold.', 'If someone is faster, you get half back.', 'Whoever conquers a country takes over its wonders.'], 'building monument telescope canal'] },
  { id: 'missions', cat: 'world', art: 'medal', go: { w: 'missions', pg: 'aims' }, see: ['next', 'goal'],
    de: ['Aufträge und Erfolge', 'Drei kleine Aufträge laufen immer. Wer einen erfüllt, bekommt sofort eine Belohnung.', ['Gefällt dir einer nicht, tausch ihn.', 'Ein Reichsziel dauert mehrere Jahre und bringt einen dauerhaften Vorteil.', 'Erfolge bleiben dir auch in neuen Spielen.'], 'belohnung aufgabe reichsziel medaille quest'],
    en: ['Missions and achievements', 'Three small missions are always running. Complete one and you get a reward at once.', ['If you do not like one, swap it.', 'An ambition takes several years and brings a lasting benefit.', 'Achievements stay with you in new games.'], 'reward task ambition medal quest'] },
];
const at = new Map(HELP.map((x, i) => [x.id, i]));
export const helpIndex = (id: string): number => at.get(id) ?? -1;

/** Welches Thema erklärt welches Fenster? */
export const WIN_TOPIC: Record<WindowId, string> = { research: 'research', cities: 'cities', trade: 'trade', state: 'state', military: 'army', spy: 'spy', council: 'council', wonders: 'wonders', missions: 'missions' };
/** Begriffe in den Listen der Länderblätter (Textschlüssel) und ihr Thema. */
export const TERMS: Record<string, string> = { threat: 'threat', stab: 'stab', weary: 'weary', upkeep: 'gold', allies: 'friends', vassals: 'vassal', techCount: 'research', course: 'state', integr: 'land', loyalty: 'vassal', w_wonders: 'wonders' };
/** Macht bekannte Begriffe einer Liste antippbar. */
export function linkTerms(html: string, esc: (v: unknown) => string): string {
  for (const [key, id] of Object.entries(TERMS)) { const x = esc(t(key)); html = html.replaceAll(`>${x}</dt>`, `><button class="term" data-a="help" data-v="${helpIndex(id)}">${x}</button></dt>`); }
  return html;
}

const plain = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Suche: Jedes Wort muss vorkommen, Treffer in der Überschrift stehen vorn, dann das wichtigste Suchwort. */
export function findHelp(q: string, l: 'de' | 'en' = lang()): number[] {
  const words = plain(q).split(/\s+/).filter(Boolean);
  return HELP.map((x, i) => {
    const [h, a, tips, more] = x[l], head = plain(h), key = plain(more), rest = plain([a, ...tips].join(' '));
    let n = 0;
    for (const w of words) { const v = head.includes(w) ? 4 : key.startsWith(w) ? 3 : key.includes(w) ? 2 : rest.includes(w) ? 1 : 0; if (!v) return { i, n: -1 }; n += v; }
    return { i, n };
  }).filter((x) => x.n >= 0).sort((a, b) => b.n - a.n || a.i - b.i).map((x) => x.i);
}

export interface HelpCtx { esc(v: unknown): string; icon(n: string): string; touch: boolean; playing: boolean; paused: boolean; topic: number; q: string }
const KEYS: [string, string][] = [['key_space', 'kd_time'], ['1–4', 'kd_time'], ['A', 'kd_all'], ['N', 'kd_idle'], ['R', 'kd_raise'], ['V', 'kd_auto'], ['key_shift', 'kd_box'], ['H', 'kd_home'], ['D', 'kd_diplo'], ['L', 'kd_view'], ['F1–F9', 'kd_win'], ['Esc', 'kd_esc'], ['M', 'kd_mute'], ['F', 'kd_full'], ['?', 'kd_help']];
const card = (c: HelpCtx, i: number) => `<li><button data-a="help" data-v="${i}">${artHtml(HELP[i].art)}<b>${c.esc(HELP[i][lang()][0])}</b></button></li>`;
/** Am Handy wird getippt, nicht geklickt. */
export const forTouch = (x: string): string => x.replace(/\b(K|k)lick( ruhig| oben)?( auf)\b/g, (_, k: string, a = '', b = '') => (k === 'K' ? 'Tipp' : 'tipp') + a + b).replace(/\bClick\b/g, 'Tap').replace(/\bclick\b/g, 'tap');
/** Themenliste oder Treffer; wird beim Tippen allein ausgetauscht, damit das Suchfeld den Fokus behält. */
export function helpList(c: HelpCtx): string {
  if (c.q.trim()) { const hits = findHelp(c.q); return hits.length ? `<ul class="helpcards">${hits.map((i) => card(c, i)).join('')}</ul>` : `<p class="hint">${c.esc(t('he_none'))}</p>`; }
  return HELP_CATS.map((k) => `<h3>${c.esc(t('he_c_' + k))}</h3><ul class="helpcards">${HELP.map((x, i) => (x.cat === k ? card(c, i) : '')).join('')}</ul>`).join('');
}
export function helpHtml(c: HelpCtx): string {
  const { esc } = c, x = HELP[c.topic];
  const head = `<h2>${headArt('university')}${x ? `<button data-a="help" data-v="-1" aria-label="${esc(t('he_back'))}" title="${esc(t('he_back'))}">${c.icon('ArrowLeft')}</button>` : c.icon('CircleQuestionMark')}${esc(t('he_title'))}<span class="grow"></span><button data-a="helpOff" aria-label="${esc(t('close'))}">${c.icon('X')}</button></h2>`;
  let body: string;
  if (!x) body = `<label class="find">${c.icon('Search')}<input type="search" data-help enterkeyhint="search" autocomplete="off" value="${esc(c.q)}" placeholder="${esc(t('he_find'))}" aria-label="${esc(t('he_find'))}"></label>${c.paused ? `<p class="hint">${esc(t('he_paused'))}</p>` : ''}
    <div class="helplist">${helpList(c)}</div>${c.playing ? `<div class="row"><button data-a="helpCoach">${c.icon('RefreshCw')}${esc(t('he_coach'))}</button></div>` : ''}`;
  else {
    const [h, answer, tips] = x[lang()], say = (y: string) => esc(c.touch ? forTouch(y) : y), own = c.touch ? /^(Maus|Mouse):/ : /^(Handy|Phone):/; // nur die Bedienung des eigenen Geräts
    const keys = x.id === 'controls' && !c.touch ? `<h3>${esc(t('he_keys'))}</h3><dl class="keys">${KEYS.map(([k, d]) => `<dt><kbd>${esc(k.startsWith('key_') ? t(k) : k)}</kbd></dt><dd>${esc(t(d))}</dd>`).join('')}</dl>` : '';
    body = `<article>${wideArt(x.art)}<h1>${esc(h)}</h1><p class="answer">${say(answer)}</p>${x.id === 'map' ? mapKey(esc) : ''}<ul class="tips">${tips.filter((y) => !own.test(y)).map((y) => `<li>${say(y)}</li>`).join('')}</ul>${x.go && c.playing ? `<div class="row"><button data-a="helpGo" data-v="${c.topic}" aria-pressed="true">${c.icon('ArrowRight')}${esc(t('co_show'))}</button></div>` : ''}${keys}
      <h3>${esc(t('he_see'))}</h3><ul class="helpcards">${x.see.map((id) => card(c, helpIndex(id))).join('')}</ul></article>`;
  }
  return `<div class="saves helpbox" role="dialog" aria-label="${esc(t('he_title'))}">${head}${body}</div>`;
}

// Kurze Erklärung oben in jedem Fenster, bis man sie wegklickt (gemerkt im Browser)
const known: Set<string> = (() => { try { return new Set(JSON.parse(localStorage.getItem('meridian.winfo') || '[]')); } catch { return new Set(); } })();
export function hideWinInfo(id: string): void { known.add(id); try { localStorage.setItem('meridian.winfo', JSON.stringify([...known])); } catch { /* egal */ } }
export const winInfo = (id: WindowId, esc: (v: unknown) => string, icon: (n: string) => string): string => known.has(id) ? '' : `<div class="winfo">${icon('Lightbulb')}<p>${esc(t('wi_' + id))} <button class="link" data-a="help" data-v="${helpIndex(WIN_TOPIC[id])}">${esc(t('he_more'))}</button></p><button data-a="winfo" aria-label="${esc(t('he_ok'))}" title="${esc(t('he_ok'))}">${icon('X')}</button></div>`;
