import type {
  ChargeId,
  EtymologyAnalysis,
  EtymologyMorpheme,
  OrdinaryId,
  TinctureId,
} from '@/types/heraldry';

interface ExactSurnameEntry {
  key: string;
  pattern: RegExp;
  literalMeaning: string;
  originNote: string;
  parts: EtymologyMorpheme[];
  suggestedCharge: ChargeId;
  suggestedOrdinary?: OrdinaryId;
  suggestedTincture?: TinctureId;
}

interface MorphemeEntry {
  id: string;
  pattern: RegExp;
  morpheme: string;
  meaning: string;
  originHint: string;
  suggestedCharge: ChargeId;
  suggestedOrdinary?: OrdinaryId;
  suggestedTincture?: TinctureId;
  priority: number;
}

/**
 * Curated exact Dutch & Flemish surname etymologies (flagship accuracy).
 */
const EXACT_SURNAMES: ExactSurnameEntry[] = [
  {
    key: 'eggermont',
    pattern: /^(van\s+)?eggermont$/i,
    literalMeaning: 'Steile Berg',
    originNote:
      'Vlaamse vernederlandsing van het Franse "Aigremont" (scherpe of steile berg), een historische toponiemnaam uit de Zuidelijke Nederlanden en het Frans-Vlaamse grensgebied.',
    parts: [
      { morpheme: 'Egger / Aigre', meaning: 'scherp, steil, puntig' },
      { morpheme: 'Mont', meaning: 'berg, hoogte' },
    ],
    suggestedCharge: 'triple-mount',
    suggestedTincture: 'azuur',
  },
  {
    key: 'van-den-berg',
    pattern: /^(van\s+(den|de|der)\s+)?berg(h|en)?$/i,
    literalMeaning: 'Van de Berg',
    originNote:
      'Klassieke herkomstnaam uit de Lage Landen voor een geslacht gevestigd op of nabij een heuvelrug, motte of hoogte in het landschap.',
    parts: [
      { morpheme: 'Van den', meaning: 'afkomstig van, wonend bij' },
      { morpheme: 'Berg', meaning: 'heuvel, verhevenheid, hoogte' },
    ],
    suggestedCharge: 'triple-mount',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'azuur',
  },
  {
    key: 'vermeulen',
    pattern: /^(vermeulen|van\s+der\s+meulen|van\s+de\s+molen|molenaar|mulder)$/i,
    literalMeaning: 'Van de Molen',
    originNote:
      'Samentrekking van "van der Meulen": een van de oudste en meest kenmerkende Vlaamse en Brabantse beroeps- en plaatsnamen rond het molenaarsambacht.',
    parts: [
      { morpheme: 'Ver-', meaning: 'samentrekking van "van der"' },
      { morpheme: 'Meulen', meaning: 'wind- of watermolen' },
    ],
    suggestedCharge: 'windmill',
    suggestedOrdinary: 'chief',
    suggestedTincture: 'keel',
  },
  {
    key: 'de-vries',
    pattern: /^(de\s+)?vries(e)?$/i,
    literalMeaning: 'De Fries (Noordelijke Kustbewoner)',
    originNote:
      'Herkomstnaam voor families uit de noordelijke kust- en zeevaartstreken van de Lage Landen, historisch verbonden met open water, getijden en handel.',
    parts: [
      { morpheme: 'De', meaning: 'lidwoord van afkomst' },
      { morpheme: 'Vries', meaning: 'bewoner van de noordelijke kustlanden' },
    ],
    suggestedCharge: 'ship',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
  },
  {
    key: 'peeters',
    pattern: /^(peeters|peters|pieters|pieterse|pietersen)$/i,
    literalMeaning: 'Zoon van Petrus (Rots & Sleutelbewaarder)',
    originNote:
      'Een van de meest verbreide patroniemen in Vlaanderen en Noord-Brabant, teruggaand op de voornaam Petrus (Grieks "petra": rots), in de heraldiek klassiek verbeeld met de sleutel.',
    parts: [
      { morpheme: 'Peeter / Petrus', meaning: 'rots, vast fundament' },
      { morpheme: '-s', meaning: 'patroniem (zoon of geslacht van)' },
    ],
    suggestedCharge: 'key',
    suggestedTincture: 'keel',
  },
  {
    key: 'van-dijk',
    pattern: /^(van\s+(den\s+|de\s+)?)?(dijk|dyck|dijck)$/i,
    literalMeaning: 'Van de Dijk',
    originNote:
      'Topografische naam uit het rivieren- en polderland van Nederland en Vlaanderen, verwijzend naar wonen aan de dijk — symbool van bescherming tegen het water en verbinding tussen oevers.',
    parts: [
      { morpheme: 'Van', meaning: 'afkomstig van, wonend aan' },
      { morpheme: 'Dijk', meaning: 'waterkering, verhoogde oeverweg' },
    ],
    suggestedCharge: 'bridge',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
  },
  {
    key: 'lindenberg',
    pattern: /^(van\s+)?lindenberg(h)?$/i,
    literalMeaning: 'Berg met Lindenbomen',
    originNote:
      'Samengestelde landschapsnaam die de dorpslinde — oeroude ontmoetings- en gerechtsboom in de Lage Landen — verbindt met een heuvelrug.',
    parts: [
      { morpheme: 'Linde', meaning: 'loofboom, bescherming en samenkomst' },
      { morpheme: 'Berg', meaning: 'heuvel, verheven ligging' },
    ],
    suggestedCharge: 'oak',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'van-der-linden',
    pattern: /^van\s+(der|de|den)\s+linde(n)?$/i,
    literalMeaning: 'Van de Lindeboom',
    originNote:
      'Herkomstnaam voor een erf of hofstede bij een opvallende lindeboom — van oudsher een plek van gastvrijheid, schaduw en rechtspraak.',
    parts: [
      { morpheme: 'Van der', meaning: 'wonend nabij' },
      { morpheme: 'Linden', meaning: 'lindeboom, schaduw en gemeenschap' },
    ],
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'de-smet',
    pattern: /^(de\s+)?(smet|smedt|smid|smit|smits|smeets)$/i,
    literalMeaning: 'De Smid (Metaalbewerker)',
    originNote:
      'Beroepsnaam behorend tot de oudste ambachtsnamen van Vlaanderen en Nederland; de smid gold als onmisbare vakman voor werktuig, slot en smeedkunst.',
    parts: [
      { morpheme: 'De', meaning: 'bepaald lidwoord' },
      { morpheme: 'Smet / Smid', meaning: 'ijzer- of edelsmid, vakman van vuur en metaal' },
    ],
    suggestedCharge: 'key',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sabel',
  },
  {
    key: 'brouwer',
    pattern: /^(de\s+)?brouwer(s)?$/i,
    literalMeaning: 'De Bierbrouwer',
    originNote:
      'Historische Vlaams-Nederlandse gilden- en beroepsnaam, verbonden met graan, zuiver water en gastvrije ambachtstraditie.',
    parts: [
      { morpheme: 'Brouw-', meaning: 'brouwen, verwerken van graan en hop' },
      { morpheme: '-er', meaning: 'beroepsbeoefenaar, ambachtsman' },
    ],
    suggestedCharge: 'wheat',
    suggestedOrdinary: 'fess',
    suggestedTincture: 'keel',
  },
  {
    key: 'bogaert',
    pattern: /^(van\s+(den\s+)?)?(bogaert|bogaerts|bogaard|boomgaard|boogaard)$/i,
    literalMeaning: 'Boomgaard',
    originNote:
      'Middelnederlandse samentrekking van "boomgaard": verwijst naar een vruchtbaar erf omringd door fruitbomen, symbool van bloei en zorg voor het land.',
    parts: [
      { morpheme: 'Bo(om)-', meaning: 'vruchtboom, groei' },
      { morpheme: '-gaert / Gaard', meaning: 'omheinde tuin, erf' },
    ],
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'timmermans',
    pattern: /^timmerman(s|nen)?$/i,
    literalMeaning: 'Zoon van de Timmerman',
    originNote:
      'Klassieke bouw- en houtambachtsnaam; de keper (dakspant) en toren verbeelden in de heraldiek vakmanschap, draagkracht en duurzaam bouwen.',
    parts: [
      { morpheme: 'Timmer-', meaning: 'bouwen in hout, constructie' },
      { morpheme: '-mans', meaning: 'vakman of zoon van de vakman' },
    ],
    suggestedCharge: 'tower',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'keel',
  },
  {
    key: 'verhoeven',
    pattern: /^(verhoeven|van\s+(der|de)\s+hoeven?|van\s+den\s+hove|van\s+’t\s+hof|van\s+'t\s+hof|van\s+het\s+hof)$/i,
    literalMeaning: 'Van de Hoeve (Hofstede)',
    originNote:
      'Samentrekking van "van der Hoeven": een Brabants-Vlaamse naam voor een familie verbonden aan een grote boerderij of vrije hofstede.',
    parts: [
      { morpheme: 'Ver-', meaning: 'samentrekking van "van der"' },
      { morpheme: 'Hoeven / Hof', meaning: 'hofstede, erf met akkers' },
    ],
    suggestedCharge: 'wheat',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'claessens',
    pattern: /^(claessens|claes|klaassen|klaassens|nicolaas)$/i,
    literalMeaning: 'Geslacht van Nicolaas ("Overwinnaar bij het Volk")',
    originNote:
      'Vlaams-Brabants patroniem afgeleid van de voornaam Nicolaas (Grieks "nikè" + "laos"), historisch verbonden met handel, scheepvaart en gemeenschapszin.',
    parts: [
      { morpheme: 'Claes / Nicolaas', meaning: 'overwinning en verbondenheid met het volk' },
      { morpheme: '-sens', meaning: 'patroniem (zoon of familie van)' },
    ],
    suggestedCharge: 'anchor',
    suggestedOrdinary: 'chief',
    suggestedTincture: 'azuur',
  },
  {
    key: 'willems',
    pattern: /^(willems|willemsen|willemsens)$/i,
    literalMeaning: 'Geslacht van Willem ("Standvastige Beschermer")',
    originNote:
      'Oud-Germaans patroniem uit "wil" (wilskracht) en "helm" (bescherming), een van de meest eerbiedwaardige namen in de Nederlandse en Vlaamse geschiedenis.',
    parts: [
      { morpheme: 'Wil-', meaning: 'wilskracht, vastberadenheid' },
      { morpheme: '-lem / Helm', meaning: 'bescherming, hoeder' },
    ],
    suggestedCharge: 'eagle',
    suggestedOrdinary: 'chief',
    suggestedTincture: 'azuur',
  },
  {
    key: 'maes',
    pattern: /^(maes|maas|van\s+der\s+maas|vermaas)$/i,
    literalMeaning: 'Van de Maas (of Patroniem Thomas)',
    originNote:
      'In Vlaanderen en Limburg draagt de naam Maes/Maas zowel de klank van de grote rivier de Maas als het korte patroniem van Thomas.',
    parts: [
      { morpheme: 'Maes / Maas', meaning: 'grote rivier of verkorte vorm van Thomas' },
    ],
    suggestedCharge: 'bridge',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
  },
  {
    key: 'jacobs',
    pattern: /^(jacobs|jacobsen|jakobs)$/i,
    literalMeaning: 'Geslacht van Jacob',
    originNote:
      'Wijdverbreid Vlaams en Nederlands patroniem, in de Europese iconografie van oudsher geassocieerd met pelgrimstocht, sterrenkoers en doorzettingsvermogen.',
    parts: [
      { morpheme: 'Jacob', meaning: 'hij die volhardt en de weg vervolgt' },
      { morpheme: '-s', meaning: 'patroniem (zoon of geslacht van)' },
    ],
    suggestedCharge: 'star-8',
    suggestedTincture: 'azuur',
  },
  {
    key: 'mertens',
    pattern: /^(mertens|martens|maertens)$/i,
    literalMeaning: 'Geslacht van Martinus (Moed & Delen)',
    originNote:
      'Vlaams-Nederlands patroniem teruggaand op Martinus — symbool van zowel standvastige moed als de bekende manteldeling van Sint-Maarten.',
    parts: [
      { morpheme: 'Merten / Martinus', meaning: 'moedig en vrijgevig' },
      { morpheme: '-s', meaning: 'patroniem (zoon of familie van)' },
    ],
    suggestedCharge: 'lion',
    suggestedTincture: 'keel',
  },
  {
    key: 'goossens',
    pattern: /^(goossens|goossen|goosens)$/i,
    literalMeaning: 'Geslacht van Gozewijn ("Goede Vriend")',
    originNote:
      'Oud-Nederlands patroniem uit de Germaanse voornaam Gozewijn (stam + vriend), kenmerkend voor Brabant, Oost-Vlaanderen en Holland.',
    parts: [
      { morpheme: 'Goos / Gozewijn', meaning: 'trouwe vriend, metgezel' },
      { morpheme: '-sens', meaning: 'patroniem (geslacht van)' },
    ],
    suggestedCharge: 'swan',
    suggestedTincture: 'azuur',
  },
  {
    key: 'de-backer',
    pattern: /^(de\s+)?(backer|bakker|bakkers)$/i,
    literalMeaning: 'De Bakker',
    originNote:
      'Traditionele ambachtsnaam uit het stedelijke en dorpse gildenleven; in de heraldiek verbeeld door de korenschoof als teken van voeding en zorg.',
    parts: [
      { morpheme: 'De', meaning: 'bepaald lidwoord' },
      { morpheme: 'Backer / Bakker', meaning: 'broodbakker, gildenambacht' },
    ],
    suggestedCharge: 'wheat',
    suggestedTincture: 'keel',
  },
  {
    key: 'visser',
    pattern: /^(de\s+)?(visser|visscher|vissers)$/i,
    literalMeaning: 'De Visser',
    originNote:
      'Oude kust- en rivierberoepsnaam uit Nederland en Vlaanderen, nauw verbonden met geduld, waterkennis en veilige thuiskomst.',
    parts: [
      { morpheme: 'Vis-', meaning: 'water, rivier en zee' },
      { morpheme: '-ser', meaning: 'beoefenaar van het vak' },
    ],
    suggestedCharge: 'anchor',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
  },
  {
    key: 'koster',
    pattern: /^(de\s+)?(koster|coster|de\s+coster)$/i,
    literalMeaning: 'De Koster (Sleutelbewaarder)',
    originNote:
      'Beroepsnaam uit het Latijnse "custos" (bewaarder/hoeder): verantwoordelijk voor het bewaren van goederen, archief en sleutels van de gemeenschap.',
    parts: [
      { morpheme: 'Koster / Custos', meaning: 'hoeder, bewaarder van vertrouwen en sleutels' },
    ],
    suggestedCharge: 'key',
    suggestedTincture: 'azuur',
  },
  {
    key: 'de-groot',
    pattern: /^(de\s+)?(groot|groote|groothuis)$/i,
    literalMeaning: 'De Grote (Gestalte & Aanzien)',
    originNote:
      'Oorspronkelijk een bijnaam voor iemand van krachtige gestalte of aanzien binnen stad en familie — klassiek verbonden met de fiere leeuw.',
    parts: [
      { morpheme: 'De', meaning: 'bepaald lidwoord' },
      { morpheme: 'Groot', meaning: 'groots van gestalte of geest' },
    ],
    suggestedCharge: 'lion',
    suggestedTincture: 'azuur',
  },
  {
    key: 'janssen',
    pattern: /^(janssen|janssens|jansen|jans|janse)$/i,
    literalMeaning: 'Geslacht van Jan (Johannes)',
    originNote:
      'Een van de meest geliefde patroniemen van de Lage Landen, afgeleid van Johannes ("genadig"). In burgerlijke familiewapens vaak onderscheiden door persoonlijke streek- en waardensymbolen.',
    parts: [
      { morpheme: 'Jan / Johannes', meaning: 'genadig, welwillend' },
      { morpheme: '-sen', meaning: 'patroniem (zoon of familie van)' },
    ],
    suggestedCharge: 'lion',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'azuur',
  },
  {
    key: 'roos',
    pattern: /^(de\s+|van\s+der\s+)?(roos|roosen|roose|rozen)$/i,
    literalMeaning: 'De Roos',
    originNote:
      'Sprekende naam, vaak ontleend aan een uithangbord ("In de Roos"), een hof of een symbolische huisnaam — klassiek verbeeld door de vijfbladige heraldische roos.',
    parts: [
      { morpheme: 'Roos', meaning: 'vijfbladige bloem van schoonheid en vertrouwen' },
    ],
    suggestedCharge: 'rose',
    suggestedTincture: 'keel',
  },
  {
    key: 'bos',
    pattern: /^(van\s+(den|het|de)\s+)?(bos|bosch|bosman|bosmans|vandenbosch)$/i,
    literalMeaning: 'Van het Bos',
    originNote:
      'Wijdverbreide landschapsnaam in zowel Vlaanderen als Nederland voor families geworteld nabij bos, woud of bebost domein.',
    parts: [
      { morpheme: 'Bos / Bosch', meaning: 'woud, eikenbos, natuurlijke beschutting' },
    ],
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'valk',
    pattern: /^(de\s+|van\s+der\s+)?(valk|valck|valkenburg|arends|arend|adelaar)$/i,
    literalMeaning: 'De Valk / Arend',
    originNote:
      'Sprekende naam ontleend aan de roofvogel of aan een huisnaam — in de heraldiek een edel symbool van scherp zicht, vrijheid en waakzaamheid.',
    parts: [
      { morpheme: 'Valk / Arend', meaning: 'scherpziende vogel van vrijheid en overzicht' },
    ],
    suggestedCharge: 'eagle',
    suggestedTincture: 'azuur',
  },
  {
    key: 'de-leeuw',
    pattern: /^(de\s+)?(leeuw|leew|lion)$/i,
    literalMeaning: 'De Leeuw',
    originNote:
      'Sprekende naam afgeleid van de leeuw als eigenschap of historisch uithangteken — het oudste en meest trotse wapendier van de Nederlanden en Vlaanderen.',
    parts: [
      { morpheme: 'De', meaning: 'bepaald lidwoord' },
      { morpheme: 'Leeuw', meaning: 'moed, bescherming en kracht' },
    ],
    suggestedCharge: 'lion',
    suggestedTincture: 'keel',
  },
  {
    key: 'de-zwaan',
    pattern: /^(de\s+)?(zwaan|zwaen|swaan|swaen)$/i,
    literalMeaning: 'De Zwaan',
    originNote:
      'Sprekende Vlaams-Nederlandse naam, vaak verbonden met een huisnaam aan het water — symbool van gratie, levenslange trouw en harmonie.',
    parts: [
      { morpheme: 'De', meaning: 'bepaald lidwoord' },
      { morpheme: 'Zwaan', meaning: 'gratie, trouw en waardigheid op het water' },
    ],
    suggestedCharge: 'swan',
    suggestedTincture: 'azuur',
  },
  {
    key: 'hertog',
    pattern: /^(de\s+)?(hertog|hertogh|hert|de\s+hert)$/i,
    literalMeaning: 'De Hertog / Het Hert',
    originNote:
      'Historische naam die in de sprekende heraldiek van de Lage Landen graag wordt verbeeld door het sierlijke springende hert.',
    parts: [
      { morpheme: 'Hert(og)', meaning: 'leiderschap of het waakzame bosdier' },
    ],
    suggestedCharge: 'stag',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'koning',
    pattern: /^(de\s+)?(koning|coninck|koninck|keizer|keyser|de\s+graaf|graaf)$/i,
    literalMeaning: 'De Koning (of Gildenkoning)',
    originNote:
      'Oorspronkelijk vaak gegeven aan de koning van een schuttersgilde of naar een voornaam huis — sprekend verbeeld met een open bladerkroon.',
    parts: [
      { morpheme: 'Koning / Coninck', meaning: 'eer, waardigheid en gildenleiderschap' },
    ],
    suggestedCharge: 'crown',
    suggestedTincture: 'keel',
  },
  {
    key: 'vermeer',
    pattern: /^(vermeer|van\s+(der|de)\s+meer|meerman)$/i,
    literalMeaning: 'Van het Meer',
    originNote:
      'Samentrekking van "van der Meer": verwijst naar een oorsprong bij een binnenmeer of waterplas in Vlaanderen of Holland.',
    parts: [
      { morpheme: 'Ver-', meaning: 'samentrekking van "van der"' },
      { morpheme: 'Meer', meaning: 'waterplas, stil water' },
    ],
    suggestedCharge: 'swan',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
  },
  {
    key: 'akker',
    pattern: /^(van\s+(den\s+)?)?(akker|akkermans|acker|ackermans|van\s+de\s+velde|van\s+der\s+velden?)$/i,
    literalMeaning: 'Van de Akker',
    originNote:
      'Agrarische herkomstnaam uit vruchtbare akkerbouwstreken — sprekend verbeeld door de gouden korenschoof.',
    parts: [
      { morpheme: 'Akker / Veld', meaning: 'bewerkte grond, vruchtbare oogst' },
    ],
    suggestedCharge: 'wheat',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'steen',
    pattern: /^(van\s+(der|den|de)\s+)?(steen|steenberg|versteen|van\s+steen)$/i,
    literalMeaning: 'Van de Steen (Stenen Huis / Burcht)',
    originNote:
      'In het Middelnederlands betekende een "steen" een stenen versterkt huis of stadstoren — een uitgesproken teken van bestendigheid en bouwkunst.',
    parts: [
      { morpheme: 'Steen', meaning: 'stenen huis, rots of versterkte burcht' },
    ],
    suggestedCharge: 'tower',
    suggestedTincture: 'keel',
  },
  {
    key: 'brugge',
    pattern: /^(van\s+(der|de)\s+)?(brugge|bruggen|brug|verbruggen|verbrüggen|van\s+bruggen)$/i,
    literalMeaning: 'Van de Brug',
    originNote:
      'Topografische naam voor een geslacht wonend bij een brug of waterovergang — zinnebeeld van verbinding tussen oevers en mensen.',
    parts: [
      { morpheme: 'Brug(ge)', meaning: 'stenen overgang, verbinding tussen oevers' },
    ],
    suggestedCharge: 'bridge',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
  },
  {
    key: 'toren',
    pattern: /^(van\s+(der|den|de)\s+)?(toren|toorn|burcht|van\s+der\s+burgt)$/i,
    literalMeaning: 'Van de Toren',
    originNote:
      'Herkomstnaam verbonden aan een wachttoren, burcht of stadspoort — in de heraldiek direct herkenbaar aan de gekanteelde burchttoren.',
    parts: [
      { morpheme: 'Toren', meaning: 'versterkte toren, bescherming en overzicht' },
    ],
    suggestedCharge: 'tower',
    suggestedTincture: 'keel',
  },
  {
    key: 'schipper',
    pattern: /^(de\s+)?(schipper|schippers|van\s+den\s+scheepe)$/i,
    literalMeaning: 'De Schipper',
    originNote:
      'Maritieme beroepsnaam uit de rivier- en zeevaart van de Lage Landen — rechtstreeks verbeeld door het zeilschip.',
    parts: [
      { morpheme: 'Schip-', meaning: 'vaartuig, koers over water' },
      { morpheme: '-per', meaning: 'kapitein, bevaren vakman' },
    ],
    suggestedCharge: 'ship',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
  },
  {
    key: 'de-boer',
    pattern: /^(de\s+)?boer(en|s)?$/i,
    literalMeaning: 'De Boer (Landbouwer / Buur)',
    originNote:
      'Klassieke Nederlandse en Vlaamse naam geworteld in het landbouwerf en de dorpsgemeenschap ("gebuur") — verbeeld door de gebonden korenschoof.',
    parts: [
      { morpheme: 'De', meaning: 'bepaald lidwoord' },
      { morpheme: 'Boer', meaning: 'landbouwer, bewerker van het land' },
    ],
    suggestedCharge: 'wheat',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'de-clercq',
    pattern: /^(de\s+)?(clercq|klerk|klerck|schrijver|scryver|meester)$/i,
    literalMeaning: 'De Klerk / Schrijver (Geleerde)',
    originNote:
      'Oude Vlaams-Nederlandse beroepsnaam voor een geletterde, griffier of rechtsgeleerde — in de wapenkunde prachtig verbeeld door het opengeslagen boek.',
    parts: [
      { morpheme: 'Clercq / Klerk', meaning: 'schrijver, geleerde, bewaarder van het woord' },
    ],
    suggestedCharge: 'book',
    suggestedOrdinary: 'pale',
    suggestedTincture: 'azuur',
  },
  {
    key: 'de-wever',
    pattern: /^(de\s+)?wever(s)?$/i,
    literalMeaning: 'De Wever (Lakenambacht)',
    originNote:
      'Beroepsnaam met diepe wortels in het glorieuze Vlaamse en Brabantse lakengilde — symbool van fijn vakmanschap en samenhang.',
    parts: [
      { morpheme: 'Wever', meaning: 'ambachtsman van het weefgetouw en lakengilde' },
    ],
    suggestedCharge: 'fleur-de-lis',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'azuur',
  },
  {
    key: 'van-eyck',
    pattern: /^van\s+(den\s+)?(eyck|eijk|eik|eeckhout|eekhout)$/i,
    literalMeaning: 'Van de Eik',
    originNote:
      'Beroemde Vlaams-Nederlandse herkomstnaam verwijzend naar een krachtige eikenboom of eikenbos.',
    parts: [
      { morpheme: 'Van', meaning: 'afkomstig van' },
      { morpheme: 'Eyck / Eik', meaning: 'eikenboom, kracht en duurzaamheid' },
    ],
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'de-wit',
    pattern: /^(de\s+)?(wit|witte|witt)$/i,
    literalMeaning: 'De Witte (Helderheid & Zilver)',
    originNote:
      'Oorspronkelijk een bijnaam voor licht haar of een lichte gelaatskleur — in de heraldiek vertaald in stralend zilver op een diep contrasterend veld.',
    parts: [
      { morpheme: 'De', meaning: 'bepaald lidwoord' },
      { morpheme: 'Wit(te)', meaning: 'helderheid, zuiverheid, heraldisch zilver' },
    ],
    suggestedCharge: 'swan',
    suggestedTincture: 'azuur',
  },
  {
    key: 'goudsmit',
    pattern: /^goudsmi[dt]$/i,
    literalMeaning: 'Goudsmid',
    originNote:
      'Verfijnde ambachtsnaam voor de bewerker van edelmetaal — sprekend verbeeld in warm goud.',
    parts: [
      { morpheme: 'Goud', meaning: 'edelmetaal, licht en waardigheid' },
      { morpheme: 'Smit', meaning: 'fijnvakman en smid' },
    ],
    suggestedCharge: 'crown',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'keel',
  },
  {
    key: 'zilverberg',
    pattern: /^zilverberg$/i,
    literalMeaning: 'Zilveren Berg',
    originNote:
      'Samengestelde sprekende naam die rechtstreeks vraagt om een zilveren drieberg op een diep veld.',
    parts: [
      { morpheme: 'Zilver', meaning: 'heraldisch metaal van zuiverheid' },
      { morpheme: 'Berg', meaning: 'heuvel, verhevenheid' },
    ],
    suggestedCharge: 'triple-mount',
    suggestedTincture: 'azuur',
  },
  {
    key: 'sterrenburg',
    pattern: /^(sterrenburg|van\s+der\s+ster|sterre|sterren)$/i,
    literalMeaning: 'Sterrenburcht / Van de Ster',
    originNote:
      'Sprekende naam waarin het licht van de ster als kompas en baken centraal staat.',
    parts: [
      { morpheme: 'Ster(re)', meaning: 'achtpuntige ster, baken en richting' },
    ],
    suggestedCharge: 'star-8',
    suggestedTincture: 'azuur',
  },
  {
    key: 'boekhorst',
    pattern: /^(boekhorst|van\s+den\s+boek|boek)$/i,
    literalMeaning: 'Beukenbos / Boek',
    originNote:
      'Topografische naam ("horst" = begroeide hoogte met beuken), in de sprekende heraldiek vaak elegant verbonden met het opengeslagen boek.',
    parts: [
      { morpheme: 'Boek', meaning: 'beuk of opengeslagen boek van kennis' },
      { morpheme: 'Horst', meaning: 'hoger gelegen bosgrond' },
    ],
    suggestedCharge: 'book',
    suggestedOrdinary: 'pale',
    suggestedTincture: 'azuur',
  },
];

/**
 * Composable Dutch & Flemish morphemes for compound surnames & root extraction (40+ roots).
 */
const MORPHEME_DICTIONARY: MorphemeEntry[] = [
  // Landscape & topography
  {
    id: 'berg',
    pattern: /(berg|bergh|mont|heuvel|hoevel|top)/i,
    morpheme: 'Berg / Mont',
    meaning: 'berg, heuvel, hoogte',
    originHint: 'verwijst naar een hoger gelegen landschap, heuvelrug of berg',
    suggestedCharge: 'triple-mount',
    suggestedTincture: 'azuur',
    priority: 10,
  },
  {
    id: 'molen',
    pattern: /(meul|molen|mull|molenaar)/i,
    morpheme: 'Molen / Meulen',
    meaning: 'wind- of watermolen',
    originHint: 'verwijst naar het klassieke molenaarsambacht in de Lage Landen',
    suggestedCharge: 'windmill',
    suggestedOrdinary: 'chief',
    suggestedTincture: 'keel',
    priority: 10,
  },
  {
    id: 'brug',
    pattern: /(brug|brugg|pont)/i,
    morpheme: 'Brug',
    meaning: 'overgang, verbinding tussen oevers',
    originHint: 'verwijst naar een woonplaats bij een brug of waterovergang',
    suggestedCharge: 'bridge',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
    priority: 10,
  },
  {
    id: 'dijk',
    pattern: /(dijk|dyck|dijck|dam\b|damme)/i,
    morpheme: 'Dijk / Dam',
    meaning: 'waterkering, beschermende oever',
    originHint: 'wortelt in het rivieren- en polderlandschap van Nederland en Vlaanderen',
    suggestedCharge: 'bridge',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
    priority: 9,
  },
  {
    id: 'meer',
    pattern: /(meer\b|meeren|beek|beke|water|vliet|stroom|rivier|zee|broek|brouck|poel)/i,
    morpheme: 'Water / Beek / Meer',
    meaning: 'stromend of stilstaand water, moerasland',
    originHint: 'verwijst naar een waterrijke oorsprong nabij beek, meer of rivier',
    suggestedCharge: 'swan',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
    priority: 8,
  },
  {
    id: 'bos',
    pattern: /(bosch|bos\b|bosman|woud|wout|hout|horst|lo\b|loo\b|forest)/i,
    morpheme: 'Bos / Woud / Hout',
    meaning: 'bosgrond, geboomte, beschutting',
    originHint: 'wijst op herkomst uit een bosrijke streek of beboste hoogte',
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
    priority: 9,
  },
  {
    id: 'eik',
    pattern: /(eik|eijk|eyck|eek|eeck)/i,
    morpheme: 'Eik / Eyck',
    meaning: 'eikenboom, diepe wortels',
    originHint: 'verwijst rechtstreeks naar de eik als herkenningspunt in het landschap',
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
    priority: 10,
  },
  {
    id: 'linde',
    pattern: /(linde|boom|bomen|beuk|wilg|els\b|es\b|bogaer|boomgaard)/i,
    morpheme: 'Linde / Boom',
    meaning: 'loofboom, boomgaard, ontmoetingsplek',
    originHint: 'verwijst naar een kenmerkende boom of boomgaard bij het familie-erf',
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
    priority: 9,
  },
  {
    id: 'akker',
    pattern: /(akker|acker|veld|velde|koren|koorn|graan|tarwe|boer|land|hoeve|weide|kamp|camp)/i,
    morpheme: 'Akker / Veld / Hoeve',
    meaning: 'vruchtbaar land, oogst, hofstede',
    originHint: 'verwijst naar bewerkte akkers, een hoeve of landbouwtraditie',
    suggestedCharge: 'wheat',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sinopel',
    priority: 8,
  },
  {
    id: 'toren',
    pattern: /(toren|toorn|burcht|burgt|burg\b|borch|kasteel|slot|poort|muur|steen|kerk|kerck|kapel)/i,
    morpheme: 'Toren / Burcht / Steen',
    meaning: 'versterkt bouwwerk, bescherming, fundament',
    originHint: 'verwijst naar een stenen huis, burcht, stadspoort of toren',
    suggestedCharge: 'tower',
    suggestedTincture: 'keel',
    priority: 9,
  },
  {
    id: 'dal',
    pattern: /(dal\b|daal|dael|vallei|hoek|hoeck|heide|heijde)/i,
    morpheme: 'Dal / Heide / Hoek',
    meaning: 'vallei, open landschap, beschutte hoek',
    originHint: 'wijst op een ligging in een dal, vallei of aan de rand van de heide',
    suggestedCharge: 'stag',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sinopel',
    priority: 7,
  },
  {
    id: 'hof',
    pattern: /(hof\b|hove|hoeven|gaard|gaarde|tuin)/i,
    morpheme: 'Hof / Gaarde',
    meaning: 'omheinde hofstede, tuin, gastvrij erf',
    originHint: 'verwijst naar een familiehof of boomgaard',
    suggestedCharge: 'rose',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sinopel',
    priority: 7,
  },
  // Flora & fauna
  {
    id: 'pioen',
    pattern: /(pioen|paeon)/i,
    morpheme: 'Pioen',
    meaning: 'bloem van genezing en bloei',
    originHint: 'verwijst rechtstreeks naar de heraldische pioen',
    suggestedCharge: 'peony',
    suggestedTincture: 'azuur',
    priority: 10,
  },
  {
    id: 'roos',
    pattern: /(roos|rose|roose|roz|bloem|blom)/i,
    morpheme: 'Roos / Bloem',
    meaning: 'bloei, schoonheid, vertrouwen',
    originHint: 'verwijst naar een roos, bloemhof of historische huisnaam',
    suggestedCharge: 'rose',
    suggestedTincture: 'keel',
    priority: 9,
  },
  {
    id: 'lelie',
    pattern: /(lelie|lely|lille|lis\b)/i,
    morpheme: 'Lelie',
    meaning: 'zuiverheid, bloei, verfijning',
    originHint: 'verwijst naar de klassieke heraldische lelie',
    suggestedCharge: 'fleur-de-lis',
    suggestedTincture: 'azuur',
    priority: 9,
  },
  {
    id: 'leeuw',
    pattern: /(leeuw|leew|lion|leon)/i,
    morpheme: 'Leeuw',
    meaning: 'moed, kracht, bescherming',
    originHint: 'een krachtige sprekende verwijzing naar het Vlaams-Nederlandse wapendier',
    suggestedCharge: 'lion',
    suggestedTincture: 'keel',
    priority: 10,
  },
  {
    id: 'arend',
    pattern: /(arend|adelaar|valk|valck|havik|vogel)/i,
    morpheme: 'Arend / Valk',
    meaning: 'scherpe blik, vrijheid, waakzaamheid',
    originHint: 'verwijst naar de edele vogel van overzicht en onafhankelijkheid',
    suggestedCharge: 'eagle',
    suggestedTincture: 'azuur',
    priority: 10,
  },
  {
    id: 'zwaan',
    pattern: /(zwaan|zwaen|swaan|swaen)/i,
    morpheme: 'Zwaan',
    meaning: 'gratie, trouw, harmonie',
    originHint: 'verwijst naar de zwaan als klassiek water- en huissymbool',
    suggestedCharge: 'swan',
    suggestedTincture: 'azuur',
    priority: 10,
  },
  {
    id: 'hert',
    pattern: /(hert|hart\b|vos\b|voss|wild|jager)/i,
    morpheme: 'Hert / Wild',
    meaning: 'natuurverbondenheid, rust, vernieuwing',
    originHint: 'verwijst naar boswild of een jagers- en natuurtraditie',
    suggestedCharge: 'stag',
    suggestedTincture: 'sinopel',
    priority: 9,
  },
  // Maritime, craft & society
  {
    id: 'schip',
    pattern: /(schip|scheep|schuit|zeil|boot|kapitein|stuurman|koopman|coopman|kramer|handel|markt)/i,
    morpheme: 'Schip / Handel',
    meaning: 'scheepvaart, ondernemingszin, koers',
    originHint: 'verwijst naar scheepvaart, handel of maritieme bedrijvigheid',
    suggestedCharge: 'ship',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
    priority: 9,
  },
  {
    id: 'anker',
    pattern: /(anker|visser|visscher|haven|kade|kust)/i,
    morpheme: 'Anker / Haven',
    meaning: 'houvast, thuishaven, kustleven',
    originHint: 'verwijst naar kust, haven of visserij',
    suggestedCharge: 'anchor',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
    priority: 9,
  },
  {
    id: 'ster',
    pattern: /(ster\b|sterre|sterren|licht|maan|zon\b|zonne)/i,
    morpheme: 'Ster / Licht / Zon',
    meaning: 'baken, helderheid, richting',
    originHint: 'verwijst naar hemellichamen, licht of oriëntatie',
    suggestedCharge: 'star-8',
    suggestedTincture: 'azuur',
    priority: 9,
  },
  {
    id: 'sleutel',
    pattern: /(sleutel|sluyter|koster|coster|smid|smit|smet|smits|smeets|ijzer|hamer)/i,
    morpheme: 'Sleutel / Smid',
    meaning: 'beheer, vertrouwen, smeedkunst',
    originHint: 'verwijst naar het beheren van sleutels of het smeden van ijzer en sloten',
    suggestedCharge: 'key',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sabel',
    priority: 9,
  },
  {
    id: 'boek',
    pattern: /(boek|schrijver|scryver|meester|leraar|klerk|clercq|notaris|recht)/i,
    morpheme: 'Boek / Recht / Schrift',
    meaning: 'kennis, schrift, rechtvaardigheid',
    originHint: 'verwijst naar onderwijs, schrift, bestuur of rechtsgeleerdheid',
    suggestedCharge: 'book',
    suggestedOrdinary: 'pale',
    suggestedTincture: 'azuur',
    priority: 9,
  },
  {
    id: 'timmer',
    pattern: /(timmer|bouwer|bouwman|metsel|dekker|decker|kuiper|kuijper|wagen)/i,
    morpheme: 'Bouw / Timmer',
    meaning: 'bouwkunst, vakmanschap, constructie',
    originHint: 'verwijst naar een historisch bouw- of houtambacht',
    suggestedCharge: 'tower',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'keel',
    priority: 9,
  },
  {
    id: 'kroon',
    pattern: /(kroon|croon|koning|coninck|koninck|keizer|keyser|vorst|prins|graaf)/i,
    morpheme: 'Kroon / Koning',
    meaning: 'waardigheid, eer, gildenleiderschap',
    originHint: 'verwijst naar een huisnaam, gildenkoning of waardigheidstitel',
    suggestedCharge: 'crown',
    suggestedTincture: 'keel',
    priority: 9,
  },
  {
    id: 'kruis',
    pattern: /(kruis|kruys|croix)/i,
    morpheme: 'Kruis',
    meaning: 'richting, kruispunt, bezieling',
    originHint: 'verwijst naar een kruispunt, kapel of heraldisch kruis',
    suggestedCharge: 'star-8',
    suggestedOrdinary: 'cross',
    suggestedTincture: 'keel',
    priority: 9,
  },
  {
    id: 'bakker',
    pattern: /(bakker|backer|brood|brouwer|mout|hop)/i,
    morpheme: 'Bakker / Brouwer',
    meaning: 'graanambacht, voeding, gastvrijheid',
    originHint: 'verwijst naar het bakkers- of brouwersgilde',
    suggestedCharge: 'wheat',
    suggestedTincture: 'keel',
    priority: 9,
  },
  {
    id: 'ruiter',
    pattern: /(ruiter|ruyter|ridder|schild|zwaard)/i,
    morpheme: 'Ruiter / Ridder',
    meaning: 'weerbaarheid, moed, beweging',
    originHint: 'verwijst naar ruiter- of schutterstraditie',
    suggestedCharge: 'lion',
    suggestedOrdinary: 'bend',
    suggestedTincture: 'keel',
    priority: 9,
  },
  {
    id: 'wever',
    pattern: /(wever|laken|wol\b|spinner)/i,
    morpheme: 'Wever / Laken',
    meaning: 'textielambacht, samenhang, verfijning',
    originHint: 'wortelt in het Vlaamse en Nederlandse laken- en weversambacht',
    suggestedCharge: 'fleur-de-lis',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'azuur',
    priority: 8,
  },
  // Colour & character adjectives
  {
    id: 'goud',
    pattern: /(goud|gold)/i,
    morpheme: 'Goud',
    meaning: 'edelmetaal, warmte, licht',
    originHint: 'verwijst naar goud als kleur of edelsmeedkunst',
    suggestedCharge: 'star-8',
    suggestedTincture: 'azuur',
    priority: 6,
  },
  {
    id: 'zilver',
    pattern: /(zilver|silver|wit\b|witte|blank)/i,
    morpheme: 'Zilver / Wit',
    meaning: 'helderheid, zuiverheid',
    originHint: 'sluit direct aan bij heraldisch zilver',
    suggestedCharge: 'swan',
    suggestedTincture: 'azuur',
    priority: 6,
  },
  {
    id: 'groen',
    pattern: /(groen|groene)/i,
    morpheme: 'Groen',
    meaning: 'natuur, groei, sinopel',
    originHint: 'wijst op een groene, natuurlijke omgeving (heraldisch sinopel)',
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
    priority: 7,
  },
  {
    id: 'blauw',
    pattern: /(blauw|blaauw|blaeu)/i,
    morpheme: 'Blauw',
    meaning: 'azuur, helderheid, trouw',
    originHint: 'sluit direct aan bij heraldisch azuur',
    suggestedCharge: 'star-8',
    suggestedTincture: 'azuur',
    priority: 7,
  },
  {
    id: 'rood',
    pattern: /(roode|rood\b|rooy|rode\b|roijen)/i,
    morpheme: 'Rood',
    meaning: 'keel, levenskracht',
    originHint: 'sluit aan bij heraldisch keel (rood)',
    suggestedCharge: 'rose',
    suggestedTincture: 'keel',
    priority: 6,
  },
  {
    id: 'zwart',
    pattern: /(zwart|swart|bruin|bruyn)/i,
    morpheme: 'Zwart / Bruin',
    meaning: 'standvastigheid, sabel',
    originHint: 'sluit klassiek aan bij een statig veld van sabel',
    suggestedCharge: 'eagle',
    suggestedTincture: 'sabel',
    priority: 6,
  },
  {
    id: 'groot',
    pattern: /(groot|groote|sterk|kracht)/i,
    morpheme: 'Groot / Sterk',
    meaning: 'gestalte, kracht, aanzien',
    originHint: 'karakteriseert gestalte of daadkracht',
    suggestedCharge: 'lion',
    suggestedTincture: 'azuur',
    priority: 6,
  },
];

export const ETYMOLOGY_EXACT_COUNT = EXACT_SURNAMES.length;
export const ETYMOLOGY_MORPHEME_COUNT = MORPHEME_DICTIONARY.length;

export function normalizeSurname(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

interface PrefixSplit {
  prefix?: EtymologyMorpheme;
  stem: string;
}

function splitDutchPrefix(normalized: string): PrefixSplit {
  const prefixPatterns: Array<{ regex: RegExp; morpheme: string; meaning: string }> = [
    { regex: /^van\s+den\s+/, morpheme: 'Van den', meaning: 'afkomstig van, wonend bij' },
    { regex: /^van\s+der\s+/, morpheme: 'Van der', meaning: 'afkomstig van, wonend bij' },
    { regex: /^van\s+de\s+/, morpheme: 'Van de', meaning: 'afkomstig van, wonend bij' },
    { regex: /^van\s+het\s+/, morpheme: 'Van het', meaning: 'afkomstig van, wonend bij' },
    { regex: /^van\s+['’]t\s+/, morpheme: "Van 't", meaning: 'afkomstig van, wonend bij' },
    { regex: /^van\s+/, morpheme: 'Van', meaning: 'herkomst- of plaatsaanduiding' },
    { regex: /^ten\s+/, morpheme: 'Ten', meaning: 'ter hoogte van, nabij' },
    { regex: /^ter\s+/, morpheme: 'Ter', meaning: 'ter hoogte van, nabij' },
    { regex: /^de\s+/, morpheme: 'De', meaning: 'bepaald lidwoord' },
    { regex: /^den\s+/, morpheme: 'Den', meaning: 'bepaald lidwoord' },
  ];

  for (const item of prefixPatterns) {
    if (item.regex.test(normalized)) {
      return {
        prefix: { morpheme: item.morpheme, meaning: item.meaning },
        stem: normalized.replace(item.regex, '').trim(),
      };
    }
  }

  // Flemish "Ver-" contraction (e.g. Verstraeten, Vermeulen, Verbruggen)
  if (/^ver[a-z]{4,}$/.test(normalized)) {
    return {
      prefix: { morpheme: 'Ver-', meaning: 'Vlaamse samentrekking van "van der"' },
      stem: normalized.slice(3),
    };
  }

  return { stem: normalized };
}

function detectPatronymicSuffix(stem: string): EtymologyMorpheme | null {
  if (/sens$/.test(stem) && stem.length > 5) {
    return { morpheme: '-sens', meaning: 'patroniem (zoon of geslacht van)' };
  }
  if (/sen$/.test(stem) && stem.length > 5) {
    return { morpheme: '-sen', meaning: 'patroniem (zoon of geslacht van)' };
  }
  if (/mans$/.test(stem) && stem.length > 5) {
    return { morpheme: '-mans', meaning: 'afstammeling of beoefenaar' };
  }
  return null;
}

/**
 * Performs a deep Dutch & Flemish linguistic analysis of a surname,
 * returning exact morpheme breakdowns, origin notes, and heraldic charge suggestions.
 * When a surname has no literal nature/craft root, provides a dignified, honest linguistic note.
 */
export function analyzeSurnameEtymology(familyName: string): EtymologyAnalysis {
  const clean = familyName.trim();
  const normalized = normalizeSurname(clean);

  if (normalized.length < 2) {
    return {
      surname: clean || 'Uw Familie',
      normalized,
      literalMeaning: 'Familienaam in opbouw',
      originNote:
        'Vul uw familienaam in om taalkundige herkomst, naamelementen en sprekende wapensymboliek te ontdekken.',
      parts: [],
      suggestedCharge: 'star-8',
      suggestedTincture: 'azuur',
      confidence: 'inferred',
    };
  }

  // 1. Exact flagship surname match
  for (const entry of EXACT_SURNAMES) {
    if (entry.pattern.test(normalized)) {
      return {
        surname: clean,
        normalized,
        literalMeaning: entry.literalMeaning,
        originNote: entry.originNote,
        parts: entry.parts,
        suggestedCharge: entry.suggestedCharge,
        suggestedOrdinary: entry.suggestedOrdinary,
        suggestedTincture: entry.suggestedTincture,
        confidence: 'exact',
      };
    }
  }

  // 2. Compound / morpheme decomposition
  const { prefix, stem } = splitDutchPrefix(normalized);
  const matchedMorphemes = MORPHEME_DICTIONARY.filter((m) =>
    m.pattern.test(normalized)
  ).sort((a, b) => b.priority - a.priority);

  if (matchedMorphemes.length > 0) {
    const primary = matchedMorphemes[0];
    const secondary = matchedMorphemes.find((m) => m.id !== primary.id);

    const parts: EtymologyMorpheme[] = [];
    if (prefix) parts.push(prefix);
    parts.push({ morpheme: primary.morpheme, meaning: primary.meaning });
    if (secondary) {
      parts.push({ morpheme: secondary.morpheme, meaning: secondary.meaning });
    }

    const literalMeaning = secondary
      ? `${primary.morpheme.split(' / ')[0]} & ${secondary.morpheme.split(' / ')[0]}`
      : prefix
        ? `${prefix.morpheme.replace('-', '')} ${primary.morpheme.split(' / ')[0]}`
        : primary.morpheme.split(' / ')[0];

    const originNote = secondary
      ? `Samengestelde familienaam waarin de elementen "${primary.morpheme.toLowerCase()}" (${primary.meaning}) en "${secondary.morpheme.toLowerCase()}" (${secondary.meaning}) samenkomen. Dit leent zich uitstekend voor een sprekend wapen.`
      : `De familienaam ${clean} bevat het herkenbare element "${primary.morpheme.toLowerCase()}" en ${primary.originHint}. In de heraldiek van de Lage Landen biedt dit een sterk aanknopingspunt voor een sprekend wapen.`;

    return {
      surname: clean,
      normalized,
      literalMeaning,
      originNote,
      parts,
      suggestedCharge: primary.suggestedCharge,
      suggestedOrdinary: primary.suggestedOrdinary ?? secondary?.suggestedOrdinary,
      suggestedTincture: primary.suggestedTincture,
      confidence: 'root',
    };
  }

  // 3. Dignified, honest linguistic fallback for names without a literal nature/craft root
  const patronymic = detectPatronymicSuffix(stem);
  if (prefix) {
    const capitalizedStem =
      stem.length > 0 ? stem.charAt(0).toUpperCase() + stem.slice(1) : clean;
    return {
      surname: clean,
      normalized,
      literalMeaning: `Herkomstnaam (${clean})`,
      originNote: `Het voorvoegsel "${prefix.morpheme}" wijst op een historische plaats- of herkomstnaam in de Lage Landen. Omdat de stam "${capitalizedStem}" geen eenduidig natuur- of ambachtsbeeld dicteert, bouwen wij uw wapen op uw persoonlijke herkomst, traditie en kernwaarden.`,
      parts: [
        prefix,
        {
          morpheme: capitalizedStem,
          meaning: 'historische plaats-, erf- of stamnaam',
        },
      ],
      suggestedCharge: 'star-8',
      suggestedTincture: 'azuur',
      confidence: 'inferred',
    };
  }

  if (patronymic) {
    const rootName = stem.replace(/(sens|sen|mans)$/, '');
    const displayRoot =
      rootName.length > 0
        ? rootName.charAt(0).toUpperCase() + rootName.slice(1)
        : clean;
    return {
      surname: clean,
      normalized,
      literalMeaning: `Patroniem — geslacht van ${displayRoot}`,
      originNote: `De uitgang "${patronymic.morpheme}" duidt op een klassiek Vlaams of Nederlands patroniem ("zoon of nakomeling van ${displayRoot}"). Omdat een patroniem geen letterlijk voorwerp benoemt, krijgt uw wapen karakter door uw streek, vakgebied en familiewaarden.`,
      parts: [
        { morpheme: displayRoot, meaning: 'voorouderlijke stamnaam' },
        patronymic,
      ],
      suggestedCharge: 'star-8',
      suggestedTincture: 'azuur',
      confidence: 'inferred',
    };
  }

  return {
    surname: clean,
    normalized,
    literalMeaning: `Eigen familienaam (${clean})`,
    originNote: `De familienaam ${clean} heeft geen directe, letterlijke natuur- of ambachtsbetekenis in de klassieke sprekende heraldiek. Dat geeft alle vrijheid om het wapenschild zuiver en persoonlijk op te bouwen vanuit uw plaats van herkomst, traditie en kernwaarden.`,
    parts: [
      {
        morpheme: clean,
        meaning: 'eigen historische familienaam',
      },
    ],
    suggestedCharge: 'star-8',
    suggestedTincture: 'azuur',
    confidence: 'inferred',
  };
}

/**
 * Returns all matching morphemes inside a surname (useful for compound names).
 */
export function extractSurnameMorphemes(familyName: string): EtymologyMorpheme[] {
  const analysis = analyzeSurnameEtymology(familyName);
  return analysis.parts;
}
