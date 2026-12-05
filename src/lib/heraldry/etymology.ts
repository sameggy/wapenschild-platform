import type {
  ChargeId,
  EtymologyAnalysis,
  EtymologyMorpheme,
  OrdinaryId,
  TinctureId,
} from '@/types/heraldry';

export type EtymologyLocale = 'nl' | 'en';

interface ExactSurnameEntry {
  key: string;
  pattern: RegExp;
  literalMeaning: string;
  literalMeaningEn: string;
  originNote: string;
  originNoteEn: string;
  parts: EtymologyMorpheme[];
  partsEn: EtymologyMorpheme[];
  suggestedCharge: ChargeId;
  suggestedOrdinary?: OrdinaryId;
  suggestedTincture?: TinctureId;
}

interface MorphemeEntry {
  id: string;
  pattern: RegExp;
  morpheme: string;
  morphemeEn: string;
  meaning: string;
  meaningEn: string;
  originHint: string;
  originHintEn: string;
  suggestedCharge: ChargeId;
  suggestedOrdinary?: OrdinaryId;
  suggestedTincture?: TinctureId;
  priority: number;
}

/**
 * Curated exact Dutch, Flemish & International surname etymologies (flagship accuracy).
 */
const EXACT_SURNAMES: ExactSurnameEntry[] = [
  // =========================================================================
  // DUTCH & FLEMISH EXACT SURNAMES
  // =========================================================================
  {
    key: 'eggermont',
    pattern: /^(van\s+)?eggermont$/i,
    literalMeaning: 'Steile Berg',
    literalMeaningEn: 'Steep Mountain',
    originNote:
      'Vlaamse vernederlandsing van het Franse "Aigremont" (scherpe of steile berg), een historische toponiemnaam uit de Zuidelijke Nederlanden en het Frans-Vlaamse grensgebied.',
    originNoteEn:
      'Flemish adaptation of the Old French "Aigremont" (sharp or steep mountain), a historic toponymic surname from the Southern Low Countries and the Franco-Flemish borderlands.',
    parts: [
      { morpheme: 'Egger / Aigre', meaning: 'scherp, steil, puntig' },
      { morpheme: 'Mont', meaning: 'berg, hoogte' },
    ],
    partsEn: [
      { morpheme: 'Egger / Aigre', meaning: 'sharp, steep, pointed' },
      { morpheme: 'Mont', meaning: 'mountain, height' },
    ],
    suggestedCharge: 'triple-mount',
    suggestedTincture: 'azuur',
  },
  {
    key: 'nackaerts',
    pattern: /^(nackaerts|nackaert|nackers|nackaards?)$/i,
    literalMeaning: 'Vlaamse -aerts-stamnaam (Sterk & Standvastig)',
    literalMeaningEn: 'Flemish -aerts Lineage Name (Strong & Steadfast)',
    originNote:
      'Authentieke Brabants-Vlaamse familienaam met het karakteristieke achtervoegsel "-aert(s)" (uit het Oudgermaanse "-hard": sterk, moedig, standvastig) en de patronymische genitief "-s". Historisch geworteld in de Zuidelijke Nederlanden.',
    originNoteEn:
      'Authentic Brabant-Flemish surname formed with the characteristic Flemish suffix "-aert(s)" (from Old Germanic "-hard": strong, bold, steadfast) plus the patronymic genitive "-s", historically rooted in the Southern Low Countries.',
    parts: [
      { morpheme: 'Nack-', meaning: 'Oudgermaanse Brabants-Vlaamse stamnaam' },
      {
        morpheme: '-aerts',
        meaning: 'Vlaams suffix uit "-hard" (sterk, moedig) + patroniem -s',
      },
    ],
    partsEn: [
      { morpheme: 'Nack-', meaning: 'Old Germanic Brabant-Flemish personal stem' },
      {
        morpheme: '-aerts',
        meaning: 'Flemish suffix from "-hard" (strong, bold) + patronymic -s',
      },
    ],
    suggestedCharge: 'lion',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'azuur',
  },
  {
    key: 'ramaekers',
    pattern: /^(ramaekers|raemaekers|rademakers|rademaker|ramaeker)$/i,
    literalMeaning: 'De Rademaker (Wagenwielmaker)',
    literalMeaningEn: 'The Wheelwright',
    originNote:
      'Klassieke Vlaamse, Brabantse en Limburgse ambachtsnaam voor de rademaker (wagenmaker), een onmisbaar hout- en precisieambacht dat vervoer, landbouw en handel verbond.',
    originNoteEn:
      'Classic Flemish, Brabant, and Limburg occupational surname for a wheelwright — an essential master woodworker whose craft connected transport, agriculture, and trade.',
    parts: [
      { morpheme: 'Ra(de)-', meaning: 'rad, wagenwiel' },
      { morpheme: '-maekers', meaning: 'ambachtsman of zoon van de maker' },
    ],
    partsEn: [
      { morpheme: 'Ra(de)-', meaning: 'wheel, carriage wheel' },
      { morpheme: '-maekers', meaning: 'craftsman or son of the maker' },
    ],
    suggestedCharge: 'oak',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'keel',
  },
  {
    key: 'lenaerts',
    pattern: /^(lenaerts|lenaert|leenaerts|leenaert|leenaards?)$/i,
    literalMeaning: 'Zoon van Leonard ("Sterk als een Leeuw")',
    literalMeaningEn: 'Son of Leonard ("Strong as a Lion")',
    originNote:
      'Vlaams-Brabants patroniem uit de Germaanse naam Leonardus ("lewo" = leeuw + "hard" = sterk, moedig) met de karakteristieke Vlaamse uitgang "-aerts".',
    originNoteEn:
      'Flemish-Brabant patronymic from the Germanic personal name Leonard ("lewo" = lion + "hard" = strong, brave) with the characteristic Flemish "-aerts" ending.',
    parts: [
      { morpheme: 'Len- / Lewo', meaning: 'leeuw, moedig hart' },
      { morpheme: '-aerts', meaning: 'uit "-hard" (sterk, standvastig) + patroniem -s' },
    ],
    partsEn: [
      { morpheme: 'Len- / Lewo', meaning: 'lion, courageous heart' },
      { morpheme: '-aerts', meaning: 'from "-hard" (strong, steadfast) + patronymic -s' },
    ],
    suggestedCharge: 'lion',
    suggestedTincture: 'keel',
  },
  {
    key: 'geeraerts',
    pattern: /^(geeraerts|geeraert|geraerts|geraert|geeraards?)$/i,
    literalMeaning: 'Zoon van Gerard ("Sterk met de Speer")',
    literalMeaningEn: 'Son of Gerard ("Strong with the Spear")',
    originNote:
      'Oud-Vlaams patroniem uit de Germaanse voornaam Gerardus ("ger" = speer + "hard" = sterk, koen), wijdverbreid in Oost-Vlaanderen en Brabant.',
    originNoteEn:
      'Old Flemish patronymic derived from Germanic Gerard ("ger" = spear + "hard" = strong, resolute), widespread across East Flanders and Brabant.',
    parts: [
      { morpheme: 'Geer- / Ger', meaning: 'speer, waakzame bescherming' },
      { morpheme: '-aerts', meaning: 'uit "-hard" (sterk, moedig) + patroniem -s' },
    ],
    partsEn: [
      { morpheme: 'Geer- / Ger', meaning: 'spear, vigilant protection' },
      { morpheme: '-aerts', meaning: 'from "-hard" (strong, bold) + patronymic -s' },
    ],
    suggestedCharge: 'eagle',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'azuur',
  },
  {
    key: 'reynaerts',
    pattern: /^(reynaerts|reynaert|reinaert|reinaerts|reynaerds?)$/i,
    literalMeaning: 'Zoon van Reinhard ("Sterk in Raad & Inzicht")',
    literalMeaningEn: 'Son of Reinhard ("Strong in Counsel & Wit")',
    originNote:
      'Beroemde Vlaamse naam uit het Germaanse "ragin" (raad, wijsheid) en "hard" (sterk, scherpzinnig), vereeuwigd in het Middelnederlandse meesterwerk "Van den vos Reynaerde".',
    originNoteEn:
      'Celebrated Flemish surname from Germanic "ragin" (counsel, wisdom) and "hard" (strong, shrewd), immortalised in the medieval Flemish literary classic "Reynard the Fox".',
    parts: [
      { morpheme: 'Reyn- / Ragin', meaning: 'raad, scherpzinnigheid, oordeel' },
      { morpheme: '-aerts', meaning: 'uit "-hard" (sterk, doortastend) + patroniem -s' },
    ],
    partsEn: [
      { morpheme: 'Reyn- / Ragin', meaning: 'counsel, sharp judgement, wisdom' },
      { morpheme: '-aerts', meaning: 'from "-hard" (strong, resolute) + patronymic -s' },
    ],
    suggestedCharge: 'stag',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'van-den-berg',
    pattern: /^(van\s+(den|de|der)\s+)?berg(h|he|en)?$|^vandenberg(h|he)?$/i,
    literalMeaning: 'Van de Berg',
    literalMeaningEn: 'Of the Mountain / Hill',
    originNote:
      'Klassieke herkomstnaam uit de Lage Landen voor een geslacht gevestigd op of nabij een heuvelrug, motte of hoogte in het landschap.',
    originNoteEn:
      'Classic topographic surname from the Low Countries for a family established upon or near a hill, ridge, or historic elevation.',
    parts: [
      { morpheme: 'Van den', meaning: 'afkomstig van, wonend bij' },
      { morpheme: 'Berg', meaning: 'heuvel, verhevenheid, hoogte' },
    ],
    partsEn: [
      { morpheme: 'Van den', meaning: 'from, dwelling by' },
      { morpheme: 'Berg', meaning: 'hill, elevation, mountain' },
    ],
    suggestedCharge: 'triple-mount',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'azuur',
  },
  {
    key: 'vermeulen',
    pattern: /^(vermeulen|van\s+der\s+meulen|van\s+de\s+molen|molenaar|mulder)$/i,
    literalMeaning: 'Van de Molen',
    literalMeaningEn: 'Of the Mill',
    originNote:
      'Samentrekking van "van der Meulen": een van de oudste en meest kenmerkende Vlaamse en Brabantse beroeps- en plaatsnamen rond het molenaarsambacht.',
    originNoteEn:
      'Flemish contraction of "van der Meulen" (from the mill): one of the oldest and most iconic occupational and toponymic surnames of Flanders and Brabant.',
    parts: [
      { morpheme: 'Ver-', meaning: 'samentrekking van "van der"' },
      { morpheme: 'Meulen', meaning: 'wind- of watermolen' },
    ],
    partsEn: [
      { morpheme: 'Ver-', meaning: 'Flemish contraction of "van der" (from the)' },
      { morpheme: 'Meulen', meaning: 'wind- or watermill' },
    ],
    suggestedCharge: 'windmill',
    suggestedOrdinary: 'chief',
    suggestedTincture: 'keel',
  },
  {
    key: 'de-vries',
    pattern: /^(de\s+)?vries(e)?$/i,
    literalMeaning: 'De Fries (Noordelijke Kustbewoner)',
    literalMeaningEn: 'The Frisian (Northern Seafarer)',
    originNote:
      'Herkomstnaam voor families uit de noordelijke kust- en zeevaartstreken van de Lage Landen, historisch verbonden met open water, getijden en handel.',
    originNoteEn:
      'Regional surname for families from the northern coastal and seafaring lands of Frisia, historically tied to open waters, tides, and maritime trade.',
    parts: [
      { morpheme: 'De', meaning: 'lidwoord van afkomst' },
      { morpheme: 'Vries', meaning: 'bewoner van de noordelijke kustlanden' },
    ],
    partsEn: [
      { morpheme: 'De', meaning: 'definite article of origin' },
      { morpheme: 'Vries', meaning: 'inhabitant of the northern Frisian coast' },
    ],
    suggestedCharge: 'ship',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
  },
  {
    key: 'peeters',
    pattern: /^(peeters|peters|pieters|pieterse|pietersen)$/i,
    literalMeaning: 'Zoon van Petrus (Rots & Sleutelbewaarder)',
    literalMeaningEn: 'Son of Peter (Rock & Keeper of the Keys)',
    originNote:
      'Een van de meest verbreide patroniemen in Vlaanderen en Noord-Brabant, teruggaand op de voornaam Petrus (Grieks "petra": rots), in de heraldiek klassiek verbeeld met de sleutel.',
    originNoteEn:
      'One of the most prominent patronymics of Flanders and Brabant, derived from Peter (Greek "petra": rock) and traditionally rendered in heraldry with the key.',
    parts: [
      { morpheme: 'Peeter / Petrus', meaning: 'rots, vast fundament' },
      { morpheme: '-s', meaning: 'patroniem (zoon of geslacht van)' },
    ],
    partsEn: [
      { morpheme: 'Peeter / Petrus', meaning: 'rock, steadfast foundation' },
      { morpheme: '-s', meaning: 'patronymic (son or lineage of)' },
    ],
    suggestedCharge: 'key',
    suggestedTincture: 'keel',
  },
  {
    key: 'van-dijk',
    pattern: /^(van\s+(den\s+|de\s+)?)?(dijk|dyck|dijck)$/i,
    literalMeaning: 'Van de Dijk',
    literalMeaningEn: 'Of the Dyke / Embankment',
    originNote:
      'Topografische naam uit het rivieren- en polderland van Nederland en Vlaanderen, verwijzend naar wonen aan de dijk — symbool van bescherming tegen het water en verbinding tussen oevers.',
    originNoteEn:
      'Topographic surname from the river and polder lands of the Netherlands and Flanders, referring to a home along the dyke — symbol of stewardship and bridging waters.',
    parts: [
      { morpheme: 'Van', meaning: 'afkomstig van, wonend aan' },
      { morpheme: 'Dijk', meaning: 'waterkering, verhoogde oeverweg' },
    ],
    partsEn: [
      { morpheme: 'Van', meaning: 'from, dwelling beside' },
      { morpheme: 'Dijk', meaning: 'dyke, embankment protecting against water' },
    ],
    suggestedCharge: 'bridge',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
  },
  {
    key: 'lindenberg',
    pattern: /^(van\s+)?lindenberg(h)?$/i,
    literalMeaning: 'Berg met Lindenbomen',
    literalMeaningEn: 'Linden-Tree Hill',
    originNote:
      'Samengestelde landschapsnaam die de dorpslinde — oeroude ontmoetings- en gerechtsboom in de Lage Landen — verbindt met een heuvelrug.',
    originNoteEn:
      'Compound landscape surname uniting the village linden tree — ancient gathering and justice tree of the Low Countries — with a wooded ridge.',
    parts: [
      { morpheme: 'Linde', meaning: 'loofboom, bescherming en samenkomst' },
      { morpheme: 'Berg', meaning: 'heuvel, verheven ligging' },
    ],
    partsEn: [
      { morpheme: 'Linde', meaning: 'linden tree, shelter and gathering' },
      { morpheme: 'Berg', meaning: 'hill, elevated ridge' },
    ],
    suggestedCharge: 'oak',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'van-der-linden',
    pattern: /^van\s+(der|de|den)\s+linde(n)?$/i,
    literalMeaning: 'Van de Lindeboom',
    literalMeaningEn: 'By the Linden Tree',
    originNote:
      'Herkomstnaam voor een erf of hofstede bij een opvallende lindeboom — van oudsher een plek van gastvrijheid, schaduw en rechtspraak.',
    originNoteEn:
      'Topographic name for a homestead beside a landmark linden tree — historically a place of hospitality, shade, and community counsel.',
    parts: [
      { morpheme: 'Van der', meaning: 'wonend nabij' },
      { morpheme: 'Linden', meaning: 'lindeboom, schaduw en gemeenschap' },
    ],
    partsEn: [
      { morpheme: 'Van der', meaning: 'dwelling beside' },
      { morpheme: 'Linden', meaning: 'linden tree, shelter and community' },
    ],
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'de-smet',
    pattern: /^(de\s+)?(smet|smedt|smid|smit|smits|smeets)$/i,
    literalMeaning: 'De Smid (Metaalbewerker)',
    literalMeaningEn: 'The Blacksmith',
    originNote:
      'Beroepsnaam behorend tot de oudste ambachtsnamen van Vlaanderen en Nederland; de smid gold als onmisbare vakman voor werktuig, slot en smeedkunst.',
    originNoteEn:
      'Among the oldest occupational surnames of Flanders and the Netherlands; the smith was the indispensable master of ironwork, locks, and craft.',
    parts: [
      { morpheme: 'De', meaning: 'bepaald lidwoord' },
      { morpheme: 'Smet / Smid', meaning: 'ijzer- of edelsmid, vakman van vuur en metaal' },
    ],
    partsEn: [
      { morpheme: 'De', meaning: 'definite article' },
      { morpheme: 'Smet / Smid', meaning: 'blacksmith, master of fire and metal' },
    ],
    suggestedCharge: 'key',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sabel',
  },
  {
    key: 'brouwer',
    pattern: /^(de\s+)?brouwer(s)?$/i,
    literalMeaning: 'De Bierbrouwer',
    literalMeaningEn: 'The Brewer',
    originNote:
      'Historische Vlaams-Nederlandse gilden- en beroepsnaam, verbonden met graan, zuiver water en gastvrije ambachtstraditie.',
    originNoteEn:
      'Historic Flemish-Dutch guild and occupational surname tied to grain, pure water, and a hospitable brewing tradition.',
    parts: [
      { morpheme: 'Brouw-', meaning: 'brouwen, verwerken van graan en hop' },
      { morpheme: '-er', meaning: 'beroepsbeoefenaar, ambachtsman' },
    ],
    partsEn: [
      { morpheme: 'Brouw-', meaning: 'brewing grain and hops' },
      { morpheme: '-er', meaning: 'guild craftsman' },
    ],
    suggestedCharge: 'wheat',
    suggestedOrdinary: 'fess',
    suggestedTincture: 'keel',
  },
  {
    key: 'bogaert',
    pattern: /^(van\s+(den\s+)?)?(bogaert|bogaerts|bogaard|boomgaard|boogaard)$/i,
    literalMeaning: 'Boomgaard',
    literalMeaningEn: 'The Orchard',
    originNote:
      'Middelnederlandse samentrekking van "boomgaard": verwijst naar een vruchtbaar erf omringd door fruitbomen, symbool van bloei en zorg voor het land.',
    originNoteEn:
      'Middle Dutch contraction of "boomgaard" (orchard), referring to a fruitful estate surrounded by fruit trees — emblem of flourishing and stewardship.',
    parts: [
      { morpheme: 'Bo(om)-', meaning: 'vruchtboom, groei' },
      { morpheme: '-gaert / Gaard', meaning: 'omheinde tuin, erf' },
    ],
    partsEn: [
      { morpheme: 'Bo(om)-', meaning: 'fruit tree, living growth' },
      { morpheme: '-gaert / Gaard', meaning: 'enclosed garden, homestead' },
    ],
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'timmermans',
    pattern: /^timmerman(s|nen)?$/i,
    literalMeaning: 'Zoon van de Timmerman',
    literalMeaningEn: 'Son of the Carpenter',
    originNote:
      'Klassieke bouw- en houtambachtsnaam; de keper (dakspant) en toren verbeelden in de heraldiek vakmanschap, draagkracht en duurzaam bouwen.',
    originNoteEn:
      'Classic carpentry and timber-building surname; in heraldry the chevron (roof rafter) and tower represent structural craft and enduring architecture.',
    parts: [
      { morpheme: 'Timmer-', meaning: 'bouwen in hout, constructie' },
      { morpheme: '-mans', meaning: 'vakman of zoon van de vakman' },
    ],
    partsEn: [
      { morpheme: 'Timmer-', meaning: 'timber framing, construction' },
      { morpheme: '-mans', meaning: 'craftsman or son of the craftsman' },
    ],
    suggestedCharge: 'tower',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'keel',
  },
  {
    key: 'verhoeven',
    pattern:
      /^(verhoeven|van\s+(der|de)\s+hoeven?|van\s+den\s+hove|van\s+’t\s+hof|van\s+'t\s+hof|van\s+het\s+hof)$/i,
    literalMeaning: 'Van de Hoeve (Hofstede)',
    literalMeaningEn: 'Of the Homestead / Manor Farm',
    originNote:
      'Samentrekking van "van der Hoeven": een Brabants-Vlaamse naam voor een familie verbonden aan een grote boerderij of vrije hofstede.',
    originNoteEn:
      'Contraction of "van der Hoeven": a Brabant-Flemish surname denoting a family rooted in a free homestead or manor farm.',
    parts: [
      { morpheme: 'Ver-', meaning: 'samentrekking van "van der"' },
      { morpheme: 'Hoeven / Hof', meaning: 'hofstede, erf met akkers' },
    ],
    partsEn: [
      { morpheme: 'Ver-', meaning: 'contraction of "van der" (from the)' },
      { morpheme: 'Hoeven / Hof', meaning: 'homestead, estate with fields' },
    ],
    suggestedCharge: 'wheat',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'claessens',
    pattern: /^(claessens|claes|klaassen|klaassens|nicolaas)$/i,
    literalMeaning: 'Geslacht van Nicolaas ("Overwinnaar bij het Volk")',
    literalMeaningEn: 'Lineage of Nicholas ("Victory of the People")',
    originNote:
      'Vlaams-Brabants patroniem afgeleid van de voornaam Nicolaas (Grieks "nikè" + "laos"), historisch verbonden met handel, scheepvaart en gemeenschapszin.',
    originNoteEn:
      'Flemish-Brabant patronymic from Nicholas (Greek "nike" + "laos"), historically linked to seafaring, guild commerce, and civic fellowship.',
    parts: [
      { morpheme: 'Claes / Nicolaas', meaning: 'overwinning en verbondenheid met het volk' },
      { morpheme: '-sens', meaning: 'patroniem (zoon of familie van)' },
    ],
    partsEn: [
      { morpheme: 'Claes / Nicholas', meaning: 'victory and fellowship of the people' },
      { morpheme: '-sens', meaning: 'patronymic (son or lineage of)' },
    ],
    suggestedCharge: 'anchor',
    suggestedOrdinary: 'chief',
    suggestedTincture: 'azuur',
  },
  {
    key: 'willems',
    pattern: /^(willems|willemsen|willemsens)$/i,
    literalMeaning: 'Geslacht van Willem ("Standvastige Beschermer")',
    literalMeaningEn: 'Lineage of William ("Resolute Protector")',
    originNote:
      'Oud-Germaans patroniem uit "wil" (wilskracht) en "helm" (bescherming), een van de meest eerbiedwaardige namen in de Nederlandse en Vlaamse geschiedenis.',
    originNoteEn:
      'Old Germanic patronymic from "wil" (willpower) and "helm" (protection), among the most venerable lineages in Dutch and Flemish history.',
    parts: [
      { morpheme: 'Wil-', meaning: 'wilskracht, vastberadenheid' },
      { morpheme: '-lem / Helm', meaning: 'bescherming, hoeder' },
    ],
    partsEn: [
      { morpheme: 'Wil-', meaning: 'resolve, determination' },
      { morpheme: '-lem / Helm', meaning: 'helmet, steadfast protector' },
    ],
    suggestedCharge: 'eagle',
    suggestedOrdinary: 'chief',
    suggestedTincture: 'azuur',
  },
  {
    key: 'maes',
    pattern: /^(maes|maas|van\s+der\s+maas|vermaas)$/i,
    literalMeaning: 'Van de Maas (of Patroniem Thomas)',
    literalMeaningEn: 'Of the River Meuse (or Patronymic Thomas)',
    originNote:
      'In Vlaanderen en Limburg draagt de naam Maes/Maas zowel de klank van de grote rivier de Maas als het korte patroniem van Thomas.',
    originNoteEn:
      'In Flanders and Limburg, Maes/Maas evokes both the great River Meuse and the historic short patronymic of Thomas.',
    parts: [
      { morpheme: 'Maes / Maas', meaning: 'grote rivier of verkorte vorm van Thomas' },
    ],
    partsEn: [
      { morpheme: 'Maes / Maas', meaning: 'the River Meuse or short form of Thomas' },
    ],
    suggestedCharge: 'bridge',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
  },
  {
    key: 'jacobs',
    pattern: /^(jacobs|jacobsen|jakobs)$/i,
    literalMeaning: 'Geslacht van Jacob',
    literalMeaningEn: 'Lineage of Jacob',
    originNote:
      'Wijdverbreid Vlaams en Nederlands patroniem, in de Europese iconografie van oudsher geassocieerd met pelgrimstocht, sterrenkoers en doorzettingsvermogen.',
    originNoteEn:
      'Widespread Flemish and Dutch patronymic, traditionally associated in European iconography with pilgrimage, guiding stars, and perseverance.',
    parts: [
      { morpheme: 'Jacob', meaning: 'hij die volhardt en de weg vervolgt' },
      { morpheme: '-s', meaning: 'patroniem (zoon of geslacht van)' },
    ],
    partsEn: [
      { morpheme: 'Jacob', meaning: 'one who perseveres along the path' },
      { morpheme: '-s', meaning: 'patronymic (son or lineage of)' },
    ],
    suggestedCharge: 'star-8',
    suggestedTincture: 'azuur',
  },
  {
    key: 'mertens',
    pattern: /^(mertens|martens|maertens)$/i,
    literalMeaning: 'Geslacht van Martinus (Moed & Delen)',
    literalMeaningEn: 'Lineage of Martin (Courage & Generosity)',
    originNote:
      'Vlaams-Nederlands patroniem teruggaand op Martinus — symbool van zowel standvastige moed als de bekende manteldeling van Sint-Maarten.',
    originNoteEn:
      'Flemish-Dutch patronymic from Martinus — emblem of steadfast courage and the generosity of Saint Martin.',
    parts: [
      { morpheme: 'Merten / Martinus', meaning: 'moedig en vrijgevig' },
      { morpheme: '-s', meaning: 'patroniem (zoon of familie van)' },
    ],
    partsEn: [
      { morpheme: 'Merten / Martinus', meaning: 'courageous and generous' },
      { morpheme: '-s', meaning: 'patronymic (son or lineage of)' },
    ],
    suggestedCharge: 'lion',
    suggestedTincture: 'keel',
  },
  {
    key: 'goossens',
    pattern: /^(goossens|goossen|goosens)$/i,
    literalMeaning: 'Geslacht van Gozewijn ("Goede Vriend")',
    literalMeaningEn: 'Lineage of Gozewijn ("Faithful Friend")',
    originNote:
      'Oud-Nederlands patroniem uit de Germaanse voornaam Gozewijn (stam + vriend), kenmerkend voor Brabant, Oost-Vlaanderen en Holland.',
    originNoteEn:
      'Old Dutch patronymic from Germanic Gozewijn (kin + friend), characteristic of Brabant, East Flanders, and Holland.',
    parts: [
      { morpheme: 'Goos / Gozewijn', meaning: 'trouwe vriend, metgezel' },
      { morpheme: '-sens', meaning: 'patroniem (geslacht van)' },
    ],
    partsEn: [
      { morpheme: 'Goos / Gozewijn', meaning: 'loyal friend, companion' },
      { morpheme: '-sens', meaning: 'patronymic (lineage of)' },
    ],
    suggestedCharge: 'swan',
    suggestedTincture: 'azuur',
  },
  {
    key: 'de-backer',
    pattern: /^(de\s+)?(backer|bakker|bakkers)$/i,
    literalMeaning: 'De Bakker',
    literalMeaningEn: 'The Baker',
    originNote:
      'Traditionele ambachtsnaam uit het stedelijke en dorpse gildenleven; in de heraldiek verbeeld door de korenschoof als teken van voeding en zorg.',
    originNoteEn:
      'Traditional guild surname from town and village life, expressed in heraldry by the golden wheatsheaf of nourishment and care.',
    parts: [
      { morpheme: 'De', meaning: 'bepaald lidwoord' },
      { morpheme: 'Backer / Bakker', meaning: 'broodbakker, gildenambacht' },
    ],
    partsEn: [
      { morpheme: 'De', meaning: 'definite article' },
      { morpheme: 'Backer / Bakker', meaning: 'master baker, guild craft' },
    ],
    suggestedCharge: 'wheat',
    suggestedTincture: 'keel',
  },
  {
    key: 'visser',
    pattern: /^(de\s+)?(visser|visscher|vissers)$/i,
    literalMeaning: 'De Visser',
    literalMeaningEn: 'The Fisherman',
    originNote:
      'Oude kust- en rivierberoepsnaam uit Nederland en Vlaanderen, nauw verbonden met geduld, waterkennis en veilige thuiskomst.',
    originNoteEn:
      'Old coastal and river occupational surname from the Low Countries, closely tied to patience, seamanship, and safe harbour.',
    parts: [
      { morpheme: 'Vis-', meaning: 'water, rivier en zee' },
      { morpheme: '-ser', meaning: 'beoefenaar van het vak' },
    ],
    partsEn: [
      { morpheme: 'Vis-', meaning: 'water, river and sea' },
      { morpheme: '-ser', meaning: 'practitioner of the craft' },
    ],
    suggestedCharge: 'anchor',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
  },
  {
    key: 'koster',
    pattern: /^(de\s+)?(koster|coster|de\s+coster)$/i,
    literalMeaning: 'De Koster (Sleutelbewaarder)',
    literalMeaningEn: 'The Custodian (Keeper of the Keys)',
    originNote:
      'Beroepsnaam uit het Latijnse "custos" (bewaarder/hoeder): verantwoordelijk voor het bewaren van goederen, archief en sleutels van de gemeenschap.',
    originNoteEn:
      'Occupational surname from Latin "custos" (guardian/keeper): entrusted with safeguarding the keys, archives, and treasures of the community.',
    parts: [
      { morpheme: 'Koster / Custos', meaning: 'hoeder, bewaarder van vertrouwen en sleutels' },
    ],
    partsEn: [
      { morpheme: 'Koster / Custos', meaning: 'guardian, keeper of trust and keys' },
    ],
    suggestedCharge: 'key',
    suggestedTincture: 'azuur',
  },
  {
    key: 'de-groot',
    pattern: /^(de\s+)?(groot|groote|groothuis)$/i,
    literalMeaning: 'De Grote (Gestalte & Aanzien)',
    literalMeaningEn: 'The Great (Stature & Standing)',
    originNote:
      'Oorspronkelijk een bijnaam voor iemand van krachtige gestalte of aanzien binnen stad en familie — klassiek verbonden met de fiere leeuw.',
    originNoteEn:
      'Originally a descriptive surname for one of commanding stature or civic standing — classically paired with the heraldic lion.',
    parts: [
      { morpheme: 'De', meaning: 'bepaald lidwoord' },
      { morpheme: 'Groot', meaning: 'groots van gestalte of geest' },
    ],
    partsEn: [
      { morpheme: 'De', meaning: 'definite article' },
      { morpheme: 'Groot', meaning: 'great of stature or spirit' },
    ],
    suggestedCharge: 'lion',
    suggestedTincture: 'azuur',
  },
  {
    key: 'janssen',
    pattern: /^(janssen|janssens|jansen|jans|janse)$/i,
    literalMeaning: 'Geslacht van Jan (Johannes)',
    literalMeaningEn: 'Lineage of Jan (John)',
    originNote:
      'Een van de meest geliefde patroniemen van de Lage Landen, afgeleid van Johannes ("genadig"). In burgerlijke familiewapens vaak onderscheiden door persoonlijke streek- en waardensymbolen.',
    originNoteEn:
      'One of the most beloved patronymics of the Low Countries, from Johannes ("gracious"), traditionally distinguished through regional and family values.',
    parts: [
      { morpheme: 'Jan / Johannes', meaning: 'genadig, welwillend' },
      { morpheme: '-sen', meaning: 'patroniem (zoon of familie van)' },
    ],
    partsEn: [
      { morpheme: 'Jan / Johannes', meaning: 'gracious, benevolent' },
      { morpheme: '-sen', meaning: 'patronymic (son or lineage of)' },
    ],
    suggestedCharge: 'lion',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'azuur',
  },
  {
    key: 'roos',
    pattern: /^(de\s+|van\s+der\s+)?(roos|roosen|roose|rozen)$/i,
    literalMeaning: 'De Roos',
    literalMeaningEn: 'The Rose',
    originNote:
      'Sprekende naam, vaak ontleend aan een uithangbord ("In de Roos"), een hof of een symbolische huisnaam — klassiek verbeeld door de vijfbladige heraldische roos.',
    originNoteEn:
      'Canting surname often drawn from a historic house sign ("At the Rose") or garden — classically depicted by the five-petalled heraldic rose.',
    parts: [
      { morpheme: 'Roos', meaning: 'vijfbladige bloem van schoonheid en vertrouwen' },
    ],
    partsEn: [
      { morpheme: 'Roos', meaning: 'five-petalled rose of beauty and trust' },
    ],
    suggestedCharge: 'rose',
    suggestedTincture: 'keel',
  },
  {
    key: 'bos',
    pattern: /^(van\s+(den|het|de)\s+)?(bos|bosch|bosman|bosmans|vandenbosch)$/i,
    literalMeaning: 'Van het Bos',
    literalMeaningEn: 'Of the Forest / Woodland',
    originNote:
      'Wijdverbreide landschapsnaam in zowel Vlaanderen als Nederland voor families geworteld nabij bos, woud of bebost domein.',
    originNoteEn:
      'Widespread Flemish and Dutch landscape surname for families rooted beside a forest, oak grove, or wooded domain.',
    parts: [
      { morpheme: 'Bos / Bosch', meaning: 'woud, eikenbos, natuurlijke beschutting' },
    ],
    partsEn: [
      { morpheme: 'Bos / Bosch', meaning: 'woodland, oak forest, natural shelter' },
    ],
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'valk',
    pattern: /^(de\s+|van\s+der\s+)?(valk|valck|valkenburg|arends|arend|adelaar)$/i,
    literalMeaning: 'De Valk / Arend',
    literalMeaningEn: 'The Falcon / Eagle',
    originNote:
      'Sprekende naam ontleend aan de roofvogel of aan een huisnaam — in de heraldiek een edel symbool van scherp zicht, vrijheid en waakzaamheid.',
    originNoteEn:
      'Canting surname derived from the noble bird of prey or historic house sign — symbolizing keen vision, freedom, and vigilance.',
    parts: [
      { morpheme: 'Valk / Arend', meaning: 'scherpziende vogel van vrijheid en overzicht' },
    ],
    partsEn: [
      { morpheme: 'Valk / Arend', meaning: 'keen-sighted bird of freedom and vision' },
    ],
    suggestedCharge: 'eagle',
    suggestedTincture: 'azuur',
  },
  {
    key: 'de-leeuw',
    pattern: /^(de\s+)?(leeuw|leew|lion)$/i,
    literalMeaning: 'De Leeuw',
    literalMeaningEn: 'The Lion',
    originNote:
      'Sprekende naam afgeleid van de leeuw als eigenschap of historisch uithangteken — het oudste en meest trotse wapendier van de Nederlanden en Vlaanderen.',
    originNoteEn:
      'Canting surname drawn from the lion as a trait or historic house sign — the oldest and proudest heraldic beast of Flanders and the Netherlands.',
    parts: [
      { morpheme: 'De', meaning: 'bepaald lidwoord' },
      { morpheme: 'Leeuw', meaning: 'moed, bescherming en kracht' },
    ],
    partsEn: [
      { morpheme: 'De', meaning: 'definite article' },
      { morpheme: 'Leeuw', meaning: 'courage, protection, and strength' },
    ],
    suggestedCharge: 'lion',
    suggestedTincture: 'keel',
  },
  {
    key: 'de-zwaan',
    pattern: /^(de\s+)?(zwaan|zwaen|swaan|swaen)$/i,
    literalMeaning: 'De Zwaan',
    literalMeaningEn: 'The Swan',
    originNote:
      'Sprekende Vlaams-Nederlandse naam, vaak verbonden met een huisnaam aan het water — symbool van gratie, levenslange trouw en harmonie.',
    originNoteEn:
      'Canting Flemish-Dutch surname often linked to a waterside house sign — emblem of grace, lifelong fidelity, and harmony.',
    parts: [
      { morpheme: 'De', meaning: 'bepaald lidwoord' },
      { morpheme: 'Zwaan', meaning: 'gratie, trouw en waardigheid op het water' },
    ],
    partsEn: [
      { morpheme: 'De', meaning: 'definite article' },
      { morpheme: 'Zwaan', meaning: 'grace, fidelity, and dignity upon water' },
    ],
    suggestedCharge: 'swan',
    suggestedTincture: 'azuur',
  },
  {
    key: 'hertog',
    pattern: /^(de\s+)?(hertog|hertogh|hert|de\s+hert)$/i,
    literalMeaning: 'De Hertog / Het Hert',
    literalMeaningEn: 'The Duke / The Stag',
    originNote:
      'Historische naam die in de sprekende heraldiek van de Lage Landen graag wordt verbeeld door het sierlijke springende hert.',
    originNoteEn:
      'Historic surname classically depicted in Low Countries canting heraldry by the noble springing stag.',
    parts: [
      { morpheme: 'Hert(og)', meaning: 'leiderschap of het waakzame bosdier' },
    ],
    partsEn: [
      { morpheme: 'Hert(og)', meaning: 'leadership or the watchful woodland stag' },
    ],
    suggestedCharge: 'stag',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'koning',
    pattern: /^(de\s+)?(koning|coninck|koninck|keizer|keyser|de\s+graaf|graaf)$/i,
    literalMeaning: 'De Koning (of Gildenkoning)',
    literalMeaningEn: 'The King (or Guild Champion)',
    originNote:
      'Oorspronkelijk vaak gegeven aan de koning van een schuttersgilde of naar een voornaam huis — sprekend verbeeld met een open bladerkroon.',
    originNoteEn:
      'Historically often bestowed upon the champion ("king") of a civic archery guild or drawn from a house sign — rendered with an open coronet.',
    parts: [
      { morpheme: 'Koning / Coninck', meaning: 'eer, waardigheid en gildenleiderschap' },
    ],
    partsEn: [
      { morpheme: 'Koning / Coninck', meaning: 'honour, dignity, and guild leadership' },
    ],
    suggestedCharge: 'crown',
    suggestedTincture: 'keel',
  },
  {
    key: 'vermeer',
    pattern: /^(vermeer|van\s+(der|de)\s+meer|meerman)$/i,
    literalMeaning: 'Van het Meer',
    literalMeaningEn: 'Of the Lake',
    originNote:
      'Samentrekking van "van der Meer": verwijst naar een oorsprong bij een binnenmeer of waterplas in Vlaanderen of Holland.',
    originNoteEn:
      'Contraction of "van der Meer" (from the lake): pointing to ancestral roots beside an inland lake or waterway in Flanders or Holland.',
    parts: [
      { morpheme: 'Ver-', meaning: 'samentrekking van "van der"' },
      { morpheme: 'Meer', meaning: 'waterplas, stil water' },
    ],
    partsEn: [
      { morpheme: 'Ver-', meaning: 'contraction of "van der" (from the)' },
      { morpheme: 'Meer', meaning: 'lake, tranquil waters' },
    ],
    suggestedCharge: 'swan',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
  },
  {
    key: 'akker',
    pattern:
      /^(van\s+(den\s+)?)?(akker|akkermans|acker|ackermans|van\s+de\s+velde|van\s+der\s+velden?)$/i,
    literalMeaning: 'Van de Akker',
    literalMeaningEn: 'Of the Field / Acre',
    originNote:
      'Agrarische herkomstnaam uit vruchtbare akkerbouwstreken — sprekend verbeeld door de gouden korenschoof.',
    originNoteEn:
      'Agrarian topographic surname from fertile arable lands — cantingly rendered with the golden wheatsheaf.',
    parts: [
      { morpheme: 'Akker / Veld', meaning: 'bewerkte grond, vruchtbare oogst' },
    ],
    partsEn: [
      { morpheme: 'Akker / Veld', meaning: 'cultivated land, fertile harvest' },
    ],
    suggestedCharge: 'wheat',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'steen',
    pattern: /^(van\s+(der|den|de)\s+)?(steen|steenberg|versteen|van\s+steen)$/i,
    literalMeaning: 'Van de Steen (Stenen Huis / Burcht)',
    literalMeaningEn: 'Of the Stone (Fortified Stone House)',
    originNote:
      'In het Middelnederlands betekende een "steen" een stenen versterkt huis of stadstoren — een uitgesproken teken van bestendigheid en bouwkunst.',
    originNoteEn:
      'In Middle Dutch, a "steen" denoted a fortified stone patrician house or town tower — an enduring emblem of architecture and permanence.',
    parts: [
      { morpheme: 'Steen', meaning: 'stenen huis, rots of versterkte burcht' },
    ],
    partsEn: [
      { morpheme: 'Steen', meaning: 'stone house, rock, or fortified keep' },
    ],
    suggestedCharge: 'tower',
    suggestedTincture: 'keel',
  },
  {
    key: 'brugge',
    pattern:
      /^(van\s+(der|de)\s+)?(brugge|bruggen|brug|verbruggen|verbrüggen|van\s+bruggen)$/i,
    literalMeaning: 'Van de Brug',
    literalMeaningEn: 'Of the Bridge',
    originNote:
      'Topografische naam voor een geslacht wonend bij een brug of waterovergang — zinnebeeld van verbinding tussen oevers en mensen.',
    originNoteEn:
      'Topographic surname for a family dwelling by a bridge or river crossing — symbol of connection between shores and people.',
    parts: [
      { morpheme: 'Brug(ge)', meaning: 'stenen overgang, verbinding tussen oevers' },
    ],
    partsEn: [
      { morpheme: 'Brug(ge)', meaning: 'stone bridge, connection across waters' },
    ],
    suggestedCharge: 'bridge',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
  },
  {
    key: 'toren',
    pattern: /^(van\s+(der|den|de)\s+)?(toren|toorn|burcht|van\s+der\s+burgt)$/i,
    literalMeaning: 'Van de Toren',
    literalMeaningEn: 'Of the Tower',
    originNote:
      'Herkomstnaam verbonden aan een wachttoren, burcht of stadspoort — in de heraldiek direct herkenbaar aan de gekanteelde burchttoren.',
    originNoteEn:
      'Topographic name tied to a watchtower, keep, or city gate — immediately recognizable in heraldry by the embattled tower.',
    parts: [
      { morpheme: 'Toren', meaning: 'versterkte toren, bescherming en overzicht' },
    ],
    partsEn: [
      { morpheme: 'Toren', meaning: 'fortified tower, vigilance and protection' },
    ],
    suggestedCharge: 'tower',
    suggestedTincture: 'keel',
  },
  {
    key: 'schipper',
    pattern: /^(de\s+)?(schipper|schippers|van\s+den\s+scheepe)$/i,
    literalMeaning: 'De Schipper',
    literalMeaningEn: 'The Skipper / Sea Captain',
    originNote:
      'Maritieme beroepsnaam uit de rivier- en zeevaart van de Lage Landen — rechtstreeks verbeeld door het zeilschip.',
    originNoteEn:
      'Maritime occupational surname from the river and sea navigation of the Low Countries — directly expressed by the sailing ship.',
    parts: [
      { morpheme: 'Schip-', meaning: 'vaartuig, koers over water' },
      { morpheme: '-per', meaning: 'kapitein, bevaren vakman' },
    ],
    partsEn: [
      { morpheme: 'Schip-', meaning: 'vessel, course across water' },
      { morpheme: '-per', meaning: 'captain, seasoned navigator' },
    ],
    suggestedCharge: 'ship',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
  },
  {
    key: 'de-boer',
    pattern: /^(de\s+)?boer(en|s)?$/i,
    literalMeaning: 'De Boer (Landbouwer / Buur)',
    literalMeaningEn: 'The Farmer (Steward of the Land)',
    originNote:
      'Klassieke Nederlandse en Vlaamse naam geworteld in het landbouwerf en de dorpsgemeenschap ("gebuur") — verbeeld door de gebonden korenschoof.',
    originNoteEn:
      'Classic Dutch and Flemish name rooted in farming and village fellowship ("gebuur") — depicted by the bound golden wheatsheaf.',
    parts: [
      { morpheme: 'De', meaning: 'bepaald lidwoord' },
      { morpheme: 'Boer', meaning: 'landbouwer, bewerker van het land' },
    ],
    partsEn: [
      { morpheme: 'De', meaning: 'definite article' },
      { morpheme: 'Boer', meaning: 'farmer, cultivator of the land' },
    ],
    suggestedCharge: 'wheat',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'de-clercq',
    pattern: /^(de\s+)?(clercq|klerk|klerck|schrijver|scryver|meester)$/i,
    literalMeaning: 'De Klerk / Schrijver (Geleerde)',
    literalMeaningEn: 'The Clerk / Scholar',
    originNote:
      'Oude Vlaams-Nederlandse beroepsnaam voor een geletterde, griffier of rechtsgeleerde — in de wapenkunde prachtig verbeeld door het opengeslagen boek.',
    originNoteEn:
      'Old Flemish-Dutch occupational surname for a scholar, scribe, or jurist — gracefully represented in heraldry by the open book.',
    parts: [
      { morpheme: 'Clercq / Klerk', meaning: 'schrijver, geleerde, bewaarder van het woord' },
    ],
    partsEn: [
      { morpheme: 'Clercq / Clerk', meaning: 'scribe, scholar, keeper of learning' },
    ],
    suggestedCharge: 'book',
    suggestedOrdinary: 'pale',
    suggestedTincture: 'azuur',
  },
  {
    key: 'de-wever',
    pattern: /^(de\s+)?wever(s)?$/i,
    literalMeaning: 'De Wever (Lakenambacht)',
    literalMeaningEn: 'The Weaver (Cloth Guild)',
    originNote:
      'Beroepsnaam met diepe wortels in het glorieuze Vlaamse en Brabantse lakengilde — symbool van fijn vakmanschap en samenhang.',
    originNoteEn:
      'Occupational surname deeply rooted in the celebrated Flemish and Brabant cloth guilds — emblem of fine craft and cohesion.',
    parts: [
      { morpheme: 'Wever', meaning: 'ambachtsman van het weefgetouw en lakengilde' },
    ],
    partsEn: [
      { morpheme: 'Wever', meaning: 'master weaver of the historic cloth guild' },
    ],
    suggestedCharge: 'fleur-de-lis',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'azuur',
  },
  {
    key: 'van-eyck',
    pattern: /^van\s+(den\s+)?(eyck|eijk|eik|eeckhout|eekhout)$/i,
    literalMeaning: 'Van de Eik',
    literalMeaningEn: 'Of the Oak',
    originNote:
      'Beroemde Vlaams-Nederlandse herkomstnaam verwijzend naar een krachtige eikenboom of eikenbos.',
    originNoteEn:
      'Renowned Flemish-Dutch toponymic surname referring to a mighty oak tree or oak woodland.',
    parts: [
      { morpheme: 'Van', meaning: 'afkomstig van' },
      { morpheme: 'Eyck / Eik', meaning: 'eikenboom, kracht en duurzaamheid' },
    ],
    partsEn: [
      { morpheme: 'Van', meaning: 'from, of' },
      { morpheme: 'Eyck / Oak', meaning: 'oak tree, deep roots and endurance' },
    ],
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'de-wit',
    pattern: /^(de\s+)?(wit|witte|witt)$/i,
    literalMeaning: 'De Witte (Helderheid & Zilver)',
    literalMeaningEn: 'The Fair / White (Clarity & Argent)',
    originNote:
      'Oorspronkelijk een bijnaam voor licht haar of een lichte gelaatskleur — in de heraldiek vertaald in stralend zilver op een diep contrasterend veld.',
    originNoteEn:
      'Originally a descriptive name for fair hair or bright countenance — translated in heraldry into luminous silver upon a deep contrasting field.',
    parts: [
      { morpheme: 'De', meaning: 'bepaald lidwoord' },
      { morpheme: 'Wit(te)', meaning: 'helderheid, zuiverheid, heraldisch zilver' },
    ],
    partsEn: [
      { morpheme: 'De', meaning: 'definite article' },
      { morpheme: 'Wit(te)', meaning: 'clarity, purity, heraldic silver' },
    ],
    suggestedCharge: 'swan',
    suggestedTincture: 'azuur',
  },
  {
    key: 'goudsmit',
    pattern: /^goudsmi[dt]$/i,
    literalMeaning: 'Goudsmid',
    literalMeaningEn: 'Goldsmith',
    originNote:
      'Verfijnde ambachtsnaam voor de bewerker van edelmetaal — sprekend verbeeld in warm goud.',
    originNoteEn:
      'Refined occupational surname for a master worker of precious metals — rendered in warm heraldic gold.',
    parts: [
      { morpheme: 'Goud', meaning: 'edelmetaal, licht en waardigheid' },
      { morpheme: 'Smit', meaning: 'fijnvakman en smid' },
    ],
    partsEn: [
      { morpheme: 'Goud', meaning: 'gold, luminous precious metal' },
      { morpheme: 'Smit', meaning: 'fine smith and artisan' },
    ],
    suggestedCharge: 'crown',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'keel',
  },
  {
    key: 'zilverberg',
    pattern: /^zilverberg$/i,
    literalMeaning: 'Zilveren Berg',
    literalMeaningEn: 'Silver Mountain',
    originNote:
      'Samengestelde sprekende naam die rechtstreeks vraagt om een zilveren drieberg op een diep veld.',
    originNoteEn:
      'Compound canting surname calling directly for a silver triple mount upon a deep contrasting field.',
    parts: [
      { morpheme: 'Zilver', meaning: 'heraldisch metaal van zuiverheid' },
      { morpheme: 'Berg', meaning: 'heuvel, verhevenheid' },
    ],
    partsEn: [
      { morpheme: 'Zilver', meaning: 'heraldic silver of purity' },
      { morpheme: 'Berg', meaning: 'mountain, elevation' },
    ],
    suggestedCharge: 'triple-mount',
    suggestedTincture: 'azuur',
  },
  {
    key: 'sterrenburg',
    pattern: /^(sterrenburg|van\s+der\s+ster|sterre|sterren)$/i,
    literalMeaning: 'Sterrenburcht / Van de Ster',
    literalMeaningEn: 'Star Keep / Of the Star',
    originNote:
      'Sprekende naam waarin het licht van de ster als kompas en baken centraal staat.',
    originNoteEn:
      'Canting surname centred upon the eight-pointed star as a compass and guiding beacon.',
    parts: [
      { morpheme: 'Ster(re)', meaning: 'achtpuntige ster, baken en richting' },
    ],
    partsEn: [
      { morpheme: 'Ster(re)', meaning: 'eight-pointed star, beacon and direction' },
    ],
    suggestedCharge: 'star-8',
    suggestedTincture: 'azuur',
  },
  {
    key: 'boekhorst',
    pattern: /^(boekhorst|van\s+den\s+boek|boek)$/i,
    literalMeaning: 'Beukenbos / Boek',
    literalMeaningEn: 'Beech Grove / Open Book',
    originNote:
      'Topografische naam ("horst" = begroeide hoogte met beuken), in de sprekende heraldiek vaak elegant verbonden met het opengeslagen boek.',
    originNoteEn:
      'Topographic surname ("horst" = wooded ridge of beeches), elegantly linked in canting heraldry with the open book of knowledge.',
    parts: [
      { morpheme: 'Boek', meaning: 'beuk of opengeslagen boek van kennis' },
      { morpheme: 'Horst', meaning: 'hoger gelegen bosgrond' },
    ],
    partsEn: [
      { morpheme: 'Boek', meaning: 'beech tree or open book of learning' },
      { morpheme: 'Horst', meaning: 'wooded ridge' },
    ],
    suggestedCharge: 'book',
    suggestedOrdinary: 'pale',
    suggestedTincture: 'azuur',
  },

  // =========================================================================
  // INTERNATIONAL EXACT SURNAMES (27+ major European & Global lineages)
  // =========================================================================
  {
    key: 'smith',
    pattern: /^(smith|smyth|smithe)$/i,
    literalMeaning: 'De Smid (Engels metaalambacht)',
    literalMeaningEn: 'The Blacksmith (Master of Iron & Forge)',
    originNote:
      'Oudengelse beroepsnaam ("smið") voor de smid — de kernfiguur van elk historisch dorp, sprekend verbeeld door de gesmede sleutel en keper.',
    originNoteEn:
      'Old English occupational surname ("smið") for the blacksmith — the indispensable craftsman of forge, tools, and lockwork, classically represented by the key and chevron.',
    parts: [
      { morpheme: 'Smith', meaning: 'smid, meester van vuur en ijzer' },
    ],
    partsEn: [
      { morpheme: 'Smith', meaning: 'blacksmith, master of forge and metalwork' },
    ],
    suggestedCharge: 'key',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sabel',
  },
  {
    key: 'miller',
    pattern: /^miller$/i,
    literalMeaning: 'De Molenaar',
    literalMeaningEn: 'The Miller',
    originNote:
      'Klassieke Engelstalige beroepsnaam (Middelengels "mille", Latijn "molinarius") voor de beheerder van de graanmolen — symbool van voorziening en vakmanschap.',
    originNoteEn:
      'Classic English occupational surname (Middle English "mille", Latin "molinarius") for the keeper of the grain mill — emblem of sustenance and steady craft.',
    parts: [
      { morpheme: 'Mill-', meaning: 'graan-, wind- of watermolen' },
      { morpheme: '-er', meaning: 'vakman, molenaar' },
    ],
    partsEn: [
      { morpheme: 'Mill-', meaning: 'grain, wind, or water mill' },
      { morpheme: '-er', meaning: 'occupational master' },
    ],
    suggestedCharge: 'windmill',
    suggestedOrdinary: 'chief',
    suggestedTincture: 'keel',
  },
  {
    key: 'muller',
    pattern: /^(muller|mueller|moeller|moller)$/i,
    literalMeaning: 'De Molenaar (Duits-Centraal-Europees)',
    literalMeaningEn: 'The Miller (Germanic Craft Tradition)',
    originNote:
      'De meest klassieke Duitstalige beroepsnaam (Middelhoogduits "mülner", Latijn "molinarius") voor het molenaarsgilde — sprekend verbeeld met de molen.',
    originNoteEn:
      'One of the foremost Germanic occupational surnames (Middle High German "mülner", from Latin "molinarius"), cantingly represented by the heraldic windmill.',
    parts: [
      { morpheme: 'Müll- / Mühle', meaning: 'wind- of watermolen' },
      { morpheme: '-er', meaning: 'ambachtsman' },
    ],
    partsEn: [
      { morpheme: 'Müll- / Mühle', meaning: 'wind- or watermill' },
      { morpheme: '-er', meaning: 'guild craftsman' },
    ],
    suggestedCharge: 'windmill',
    suggestedOrdinary: 'chief',
    suggestedTincture: 'keel',
  },
  {
    key: 'schmidt',
    pattern: /^(schmidt|schmitt|schmitz|schmid)$/i,
    literalMeaning: 'De Smid (Duits gildenambacht)',
    literalMeaningEn: 'The Smith (Germanic Forge Guild)',
    originNote:
      'Oud-Germaanse beroepsnaam ("smit") voor de ijzer- en edelsmid in het Duitse en Rijnlandse taalgebied, gedragen door kracht, precisie en vakmanschap.',
    originNoteEn:
      'Old Germanic occupational surname ("smit") for the master smith across Germany and the Rhineland, representing strength, precision, and enduring craft.',
    parts: [
      { morpheme: 'Schmidt / Smit', meaning: 'ijzer- of edelsmid' },
    ],
    partsEn: [
      { morpheme: 'Schmidt / Smit', meaning: 'blacksmith or master metalworker' },
    ],
    suggestedCharge: 'key',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sabel',
  },
  {
    key: 'weber',
    pattern: /^(weber|webber)$/i,
    literalMeaning: 'De Wever',
    literalMeaningEn: 'The Weaver',
    originNote:
      'Duitse en West-Europese ambachtsnaam uit het eerbiedwaardige wevers- en lakengilde — symbool van fijn vakmanschap, structuur en onderlinge verbondenheid.',
    originNoteEn:
      'Germanic and Western European surname from the storied weavers’ guild — emblem of fine craftsmanship, pattern, and woven unity.',
    parts: [
      { morpheme: 'Web-', meaning: 'weven, textielkunst' },
      { morpheme: '-er', meaning: 'gildenmeester' },
    ],
    partsEn: [
      { morpheme: 'Web-', meaning: 'weaving, fine textile craft' },
      { morpheme: '-er', meaning: 'guild artisan' },
    ],
    suggestedCharge: 'fleur-de-lis',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'azuur',
  },
  {
    key: 'fischer',
    pattern: /^(fischer|fisher)$/i,
    literalMeaning: 'De Visser',
    literalMeaningEn: 'The Fisherman',
    originNote:
      'Klassieke Duitse en Engelse beroepsnaam voor de rivier- en zeevisser — verbonden met rustig geduld, waterkennis en een veilige thuishaven.',
    originNoteEn:
      'Classic German and English occupational surname for the river and sea fisherman — tied to quiet patience, seamanship, and safe harbour.',
    parts: [
      { morpheme: 'Fisch / Fish', meaning: 'rivier, zee en water' },
      { morpheme: '-er', meaning: 'beoefenaar van het vak' },
    ],
    partsEn: [
      { morpheme: 'Fisch / Fish', meaning: 'river, sea, and waters' },
      { morpheme: '-er', meaning: 'occupational practitioner' },
    ],
    suggestedCharge: 'anchor',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
  },
  {
    key: 'dupont',
    pattern: /^(dupont|du\s+pont)$/i,
    literalMeaning: 'Van de Brug (Frans)',
    literalMeaningEn: 'Of the Bridge (French)',
    originNote:
      'Klassieke Franse toponiemnaam ("du pont": bij de brug), wijdverbreid in Frankrijk en Wallonië — zinnebeeld van verbinding tussen oevers en generaties.',
    originNoteEn:
      'Classic French topographic surname ("du pont": by the bridge), widespread across France and Wallonia — a natural canting emblem of connection and passage.',
    parts: [
      { morpheme: 'Du', meaning: 'Frans voor "van de"' },
      { morpheme: 'Pont', meaning: 'stenen brug, waterovergang' },
    ],
    partsEn: [
      { morpheme: 'Du', meaning: 'French "of the"' },
      { morpheme: 'Pont', meaning: 'stone bridge, river crossing' },
    ],
    suggestedCharge: 'bridge',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
  },
  {
    key: 'lefevre',
    pattern: /^(lefevre|lefebvre|lefeuvre|fabre|faure)$/i,
    literalMeaning: 'De Smid / Ambachtsman (Latijn: Faber)',
    literalMeaningEn: 'The Smith / Artisan (Latin: Faber)',
    originNote:
      'Oudfranse beroepsnaam uit het Latijnse "faber" (smid, vakman, schepper), een van de voornaamste ambachtsnamen van Frankrijk en Henegouwen.',
    originNoteEn:
      'Old French occupational surname from Latin "faber" (smith, skilled maker), one of the foremost artisan surnames of France and Hainaut.',
    parts: [
      { morpheme: 'Le', meaning: 'Frans bepaald lidwoord' },
      { morpheme: 'Fèvre / Faber', meaning: 'smid, vakman, kunstenaar in metaal' },
    ],
    partsEn: [
      { morpheme: 'Le', meaning: 'French definite article' },
      { morpheme: 'Fèvre / Faber', meaning: 'smith, skilled artisan of metal' },
    ],
    suggestedCharge: 'key',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sabel',
  },
  {
    key: 'laurent',
    pattern: /^(laurent|lawrence|laurence|lorenz|lorenzo)$/i,
    literalMeaning: 'Gekroond met Laurier (Laurentius)',
    literalMeaningEn: 'Crowned with Laurel (Laurentius)',
    originNote:
      'Teruggaand op het Latijnse "Laurentius" (uit Laurentum, "stad van laurierbomen") — klassiek symbool van eer, wijsheid en waardigheid.',
    originNoteEn:
      'Derived from Latin "Laurentius" (of Laurentum, "place of laurel trees") — classical emblem of honour, wisdom, and distinction.',
    parts: [
      { morpheme: 'Laur- / Laurus', meaning: 'laurier, erekrans, onderscheiding' },
    ],
    partsEn: [
      { morpheme: 'Laur- / Laurus', meaning: 'laurel, wreath of honour and merit' },
    ],
    suggestedCharge: 'crown',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'moreau',
    pattern: /^moreau$/i,
    literalMeaning: 'Donker / Moedig (Oudfrans: Morel)',
    literalMeaningEn: 'Dark-Maned / Moorland (Old French: Morel)',
    originNote:
      'Historische Franse familienaam uit Oudfrans "morel" (donker van haardos of gelaat, ook verbonden met statige waardigheid), in de heraldiek krachtig vertaald op sabel of azuur.',
    originNoteEn:
      'Historic French surname from Old French "morel" (dark-haired, swarthy, or of the moorland), classically rendered in heraldry with noble contrast on sable or azure.',
    parts: [
      { morpheme: 'Mor-', meaning: 'donker, krachtig contrast' },
      { morpheme: '-eau', meaning: 'Frans verklein- en verwantschapssuffix' },
    ],
    partsEn: [
      { morpheme: 'Mor-', meaning: 'dark-hued, moorland heritage' },
      { morpheme: '-eau', meaning: 'French diminutive lineage suffix' },
    ],
    suggestedCharge: 'eagle',
    suggestedTincture: 'sabel',
  },
  {
    key: 'rossi',
    pattern: /^(rossi|rosso|russo)$/i,
    literalMeaning: 'De Rode (Italiaans: Rosso)',
    literalMeaningEn: 'The Red / Crimson (Italian: Rosso)',
    originNote:
      'De bekendste Italiaanse familienaam, afgeleid van "rosso" (roodharig of rood blozend) — in de wapenkunde rechtstreeks verbonden met heraldisch keel en de roos.',
    originNoteEn:
      'Italy’s most iconic surname, derived from "rosso" (red-haired or ruddy) — directly expressed in canting heraldry through gules (crimson) and the heraldic rose.',
    parts: [
      { morpheme: 'Ross-', meaning: 'rood, keel, levenskracht' },
      { morpheme: '-i', meaning: 'Italiaans familie-meervoud (geslacht van)' },
    ],
    partsEn: [
      { morpheme: 'Ross-', meaning: 'red, crimson, vitality' },
      { morpheme: '-i', meaning: 'Italian family plural (house of)' },
    ],
    suggestedCharge: 'rose',
    suggestedTincture: 'keel',
  },
  {
    key: 'ferrari',
    pattern: /^(ferrari|ferraro|ferrero)$/i,
    literalMeaning: 'Geslacht van de Smid (Latijn: Ferrarius)',
    literalMeaningEn: 'House of the Blacksmith (Latin: Ferrarius)',
    originNote:
      'Voorname Noord-Italiaanse ambachtsnaam uit het Latijnse "ferrarius" (ijzersmid, van "ferrum": ijzer) — symbool van precisie, smeedkunst en daadkracht.',
    originNoteEn:
      'Distinguished Northern Italian surname from Latin "ferrarius" (ironworker, from "ferrum": iron) — symbolizing precision, mastery, and resolve.',
    parts: [
      { morpheme: 'Ferr-', meaning: 'ijzer, staal, smeedkunst' },
      { morpheme: '-ari', meaning: 'Italiaans beroeps- en geslachtssuffix' },
    ],
    partsEn: [
      { morpheme: 'Ferr-', meaning: 'iron, steel, metalwork' },
      { morpheme: '-ari', meaning: 'Italian occupational lineage suffix' },
    ],
    suggestedCharge: 'key',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'keel',
  },
  {
    key: 'conti',
    pattern: /^(conti|conte|leconte|comte)$/i,
    literalMeaning: 'De Graaf / Metgezel (Latijn: Comes)',
    literalMeaningEn: 'The Count / Companion (Latin: Comes)',
    originNote:
      'Klassieke Italiaanse naam uit het Latijnse "comes" (trouwe metgezel, graaf), historisch verbonden met bestuurlijke waardigheid en de open kroon.',
    originNoteEn:
      'Classic Italian surname from Latin "comes" (trusted companion, count), historically linked with civic leadership and the heraldic coronet.',
    parts: [
      { morpheme: 'Cont- / Comes', meaning: 'graaf, trouwe metgezel, bestuurder' },
      { morpheme: '-i', meaning: 'geslacht van' },
    ],
    partsEn: [
      { morpheme: 'Cont- / Comes', meaning: 'count, trusted companion, steward' },
      { morpheme: '-i', meaning: 'lineage plural' },
    ],
    suggestedCharge: 'crown',
    suggestedTincture: 'azuur',
  },
  {
    key: 'oconnor',
    pattern: /^(o['’]?\s*connor|connor|conor)$/i,
    literalMeaning: 'Afstammeling van Conchobhar (Iers-Gaelisch)',
    literalMeaningEn: 'Descendant of Conchobhar (Irish Gaelic)',
    originNote:
      'Eeuwenoude Ierse naam ("Ó Conchobhair", koninklijke lijn van Connacht), letterlijk "liefhebber van jachthonden / hoog verlangen" — harmonieus verbeeld met het edele hert op sinopel.',
    originNoteEn:
      'Ancient Irish surname ("Ó Conchobhair", royal house of Connacht), literally "descendant of the hound-lover / high desire" — fittingly represented by the noble stag on vert.',
    parts: [
      { morpheme: "O' / Ó", meaning: 'Iers-Gaelisch voor "afstammeling van"' },
      { morpheme: 'Connor / Conchobhar', meaning: 'verheven streven, koninklijke jachttraditie' },
    ],
    partsEn: [
      { morpheme: "O' / Ó", meaning: 'Irish Gaelic "descendant of"' },
      { morpheme: 'Connor / Conchobhar', meaning: 'high desire, noble woodland heritage' },
    ],
    suggestedCharge: 'stag',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'macleod',
    pattern: /^mac\s*leod$/i,
    literalMeaning: 'Zoon van Leòd (Schots-Noors Zeevaardersgeslacht)',
    literalMeaningEn: 'Son of Leòd (Hebridean Maritime Clan)',
    originNote:
      'Beroemde Schotse Hooglandnaam ("Mac Leòid") uit de Hebriden (Skye & Lewis), teruggaand op de Oudnoorse stamvader Leòd en verbonden met zeevaart en bergkust.',
    originNoteEn:
      'Storied Scottish Highland name ("Mac Leòid") of Skye and Lewis, tracing back to Norse-Gaelic ancestor Leòd and renowned for Hebridean seafaring.',
    parts: [
      { morpheme: 'Mac', meaning: 'Schots-Gaelisch voor "zoon van"' },
      { morpheme: 'Leod / Ljótr', meaning: 'Oudnoorse stamvader van de Hebriden' },
    ],
    partsEn: [
      { morpheme: 'Mac', meaning: 'Scottish Gaelic "son of"' },
      { morpheme: 'Leod / Ljótr', meaning: 'Norse-Gaelic clan forebear of the Hebrides' },
    ],
    suggestedCharge: 'ship',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
  },
  {
    key: 'campbell',
    pattern: /^campbell$/i,
    literalMeaning: 'Caimbeul (Schots Hooglandgeslacht)',
    literalMeaningEn: 'Caimbeul (Scottish Highland Clan of Argyll)',
    originNote:
      'Een van de oudste Schotse clannamen uit Argyll (Gaelisch "Caimbeul", "scheve mond", ook gelatiniseerd als "de bello campo": schoon veld) — symbool van moed en verbondenheid.',
    originNoteEn:
      'One of Scotland’s oldest Highland clan names from Argyll (Gaelic "Caimbeul", later Latinized as "de bello campo" — fair field), emblematic of steadfast courage.',
    parts: [
      { morpheme: 'Cam- / Caim', meaning: 'Gaelische bijnaam uit de Hooglanden' },
      { morpheme: '-bell / Beul', meaning: 'geslachtsnaam van Argyll' },
    ],
    partsEn: [
      { morpheme: 'Cam- / Caim', meaning: 'Highland Gaelic descriptive root' },
      { morpheme: '-bell / Beul', meaning: 'historic lineage of Argyll' },
    ],
    suggestedCharge: 'lion',
    suggestedTincture: 'sabel',
  },
  {
    key: 'stewart',
    pattern: /^(stewart|stuart)$/i,
    literalMeaning: 'De Hofmeester / Rentmeester (High Steward)',
    literalMeaningEn: 'The High Steward (Keeper of the Household)',
    originNote:
      'Schotse ambtstitel uit Oudengels "stigweard" (bewaarder van de zaal en het huis) — historisch verbonden met bestuurlijk vertrouwen, zorg en waardigheid.',
    originNoteEn:
      'Scottish office name from Old English "stigweard" (warden of the hall and household) — historically tied to stewardship, trust, and royal dignity.',
    parts: [
      { morpheme: 'Stew- / Stig', meaning: 'huis, zaal, domein' },
      { morpheme: '-art / Weard', meaning: 'hoeder, rentmeester, beschermer' },
    ],
    partsEn: [
      { morpheme: 'Stew- / Stig', meaning: 'hall, household, domain' },
      { morpheme: '-art / Weard', meaning: 'warden, steward, guardian' },
    ],
    suggestedCharge: 'crown',
    suggestedOrdinary: 'fess',
    suggestedTincture: 'azuur',
  },
  {
    key: 'taylor',
    pattern: /^(taylor|tailor)$/i,
    literalMeaning: 'De Kleermaker (Anglo-Normandisch: Tailleur)',
    literalMeaningEn: 'The Tailor (Anglo-Norman: Tailleur)',
    originNote:
      'Anglo-Normandische beroepsnaam uit Oudfrans "tailleur" (snijder van fijn laken) — in de heraldiek verbonden met nauwkeurig vakmanschap en verfijnde vorm.',
    originNoteEn:
      'Anglo-Norman occupational surname from Old French "tailleur" (cutter of fine cloth) — associated in heraldry with precision, elegance, and guild craft.',
    parts: [
      { morpheme: 'Taylor / Tailleur', meaning: 'meester-kleermaker, lakenambacht' },
    ],
    partsEn: [
      { morpheme: 'Taylor / Tailleur', meaning: 'master tailor, fine cloth guild' },
    ],
    suggestedCharge: 'fleur-de-lis',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'azuur',
  },
  {
    key: 'walker',
    pattern: /^walker$/i,
    literalMeaning: 'De Voller (Lakenbewerker)',
    literalMeaningEn: 'The Fuller (Cloth Walker)',
    originNote:
      'Oudengelse beroepsnaam ("wealcere") voor de voller die geweven wol veredelde door stampen en wassen — een sleutelberoep in de middeleeuwse lakenhandel.',
    originNoteEn:
      'Old English occupational surname ("wealcere") for a fuller who cleaned and thickened fine woollen cloth — a cornerstone of the medieval textile trade.',
    parts: [
      { morpheme: 'Walk- / Wealcere', meaning: 'vollen en veredelen van wollen laken' },
      { morpheme: '-er', meaning: 'vakman' },
    ],
    partsEn: [
      { morpheme: 'Walk- / Wealcere', meaning: 'fulling and finishing woollen cloth' },
      { morpheme: '-er', meaning: 'guild craftsman' },
    ],
    suggestedCharge: 'fleur-de-lis',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'hill',
    pattern: /^hills?$/i,
    literalMeaning: 'Van de Heuvel (Engels)',
    literalMeaningEn: 'Dweller by the Hill',
    originNote:
      'Engelse topografische naam uit Oudengels "hyll" voor een familie gevestigd op of nabij een heuvel — rechtstreeks sprekend verbeeld met de heraldische drieberg.',
    originNoteEn:
      'English topographic surname from Old English "hyll" for a family settled upon or near a hill — directly rendered in canting heraldry by the triple mount.',
    parts: [
      { morpheme: 'Hill', meaning: 'heuvel, verheven uitzicht' },
    ],
    partsEn: [
      { morpheme: 'Hill', meaning: 'hill, elevated ridge' },
    ],
    suggestedCharge: 'triple-mount',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'wood',
    pattern: /^(woods?|woodward|atwood)$/i,
    literalMeaning: 'Van het Woud (Engels)',
    literalMeaningEn: 'Of the Woodland',
    originNote:
      'Oudengelse topografische naam ("wudu") voor een woonplaats nabij bos en eikenhout — sprekend verbeeld met de krachtige heraldische eik op sinopel.',
    originNoteEn:
      'Old English topographic surname ("wudu") for a dweller by the forest — cantingly expressed by the rooted heraldic oak upon vert.',
    parts: [
      { morpheme: 'Wood', meaning: 'woud, eikenbos, natuurlijke beschutting' },
    ],
    partsEn: [
      { morpheme: 'Wood', meaning: 'forest, oak woodland, natural shelter' },
    ],
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'stone',
    pattern: /^stone$/i,
    literalMeaning: 'Van de Steen / Rots (Engels)',
    literalMeaningEn: 'Of the Stone / Landmark Rock',
    originNote:
      'Oudengelse herkomstnaam ("stan") voor een familie wonend bij een markante rots, grensteen of stenen bouwwerk — verbeeld door de bestendige burchttoren.',
    originNoteEn:
      'Old English topographic surname ("stan") for a family dwelling by a notable stone, boundary rock, or stone house — represented by the enduring tower.',
    parts: [
      { morpheme: 'Stone', meaning: 'steen, rots, onwankelbaar fundament' },
    ],
    partsEn: [
      { morpheme: 'Stone', meaning: 'stone, rock, enduring foundation' },
    ],
    suggestedCharge: 'tower',
    suggestedTincture: 'sabel',
  },
  {
    key: 'ford',
    pattern: /^fords?$/i,
    literalMeaning: 'Bij de Voorde (Rivierovergang)',
    literalMeaningEn: 'By the River Ford (Crossing)',
    originNote:
      'Engelse topografische naam voor een woonplaats bij een doorwaadbare rivierovergang — in de heraldiek sprekend verbeeld met een brug over golvend water.',
    originNoteEn:
      'English topographic surname for a dweller at a shallow river crossing — cantingly rendered with a stone bridge above a wavy fess.',
    parts: [
      { morpheme: 'Ford', meaning: 'doorwaadbare plaats, rivierovergang' },
    ],
    partsEn: [
      { morpheme: 'Ford', meaning: 'river ford, crossing between shores' },
    ],
    suggestedCharge: 'bridge',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
  },
  {
    key: 'lindqvist',
    pattern: /^(lindqvist|lindquist)$/i,
    literalMeaning: 'Lindentak (Zweeds)',
    literalMeaningEn: 'Linden Twig (Swedish)',
    originNote:
      'Poëtische Zweedse natuurnaam uit "lind" (lindeboom) en "kvist" (tak, twijg) — een verfijnde Scandinavische samengestelde naam met sterke boom- en groeisymboliek.',
    originNoteEn:
      'Poetic Swedish ornamental surname combining "lind" (linden tree) and "kvist" (twig, branch) — a classic Nordic nature compound symbolizing rooted growth.',
    parts: [
      { morpheme: 'Lind', meaning: 'lindeboom, schaduw en harmonie' },
      { morpheme: 'Qvist / Kvist', meaning: 'tak, jonge groei' },
    ],
    partsEn: [
      { morpheme: 'Lind', meaning: 'linden tree, shade and harmony' },
      { morpheme: 'Qvist / Kvist', meaning: 'bough, living branch' },
    ],
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
  },
  {
    key: 'bergstrom',
    pattern: /^(bergstrom|bergstroem)$/i,
    literalMeaning: 'Bergstroom (Zweeds)',
    literalMeaningEn: 'Mountain Stream (Swedish)',
    originNote:
      'Klassieke Zweedse samengestelde landschapsnaam uit "berg" (berg, rots) en "ström" (stroom, rivier) — krachtig sprekend verbeeld met een drieberg en golvende waterbalk.',
    originNoteEn:
      'Classic Swedish ornamental landscape surname uniting "berg" (mountain) and "ström" (stream/river) — cantingly paired with a triple mount and wavy fess.',
    parts: [
      { morpheme: 'Berg', meaning: 'berg, rotsachtige hoogte' },
      { morpheme: 'Ström', meaning: 'stromend water, rivier' },
    ],
    partsEn: [
      { morpheme: 'Berg', meaning: 'mountain, rocky height' },
      { morpheme: 'Ström', meaning: 'flowing stream, river' },
    ],
    suggestedCharge: 'triple-mount',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
  },
  {
    key: 'garcia',
    pattern: /^garcia$/i,
    literalMeaning: 'Jong & Moedig (Iberisch-Baskisch geslacht)',
    literalMeaningEn: 'Young & Spirited (Iberian-Basque Lineage)',
    originNote:
      'Een van de oudste en meest eerbiedwaardige Iberische familienamen, teruggaand op de middeleeuwse vorsten- en edelnamen van Navarra en Castilië (mogelijk Baskisch "gaztea": jong, krachtig).',
    originNoteEn:
      'One of the oldest and most storied Iberian surnames, tracing to medieval Navarrese and Castilian lineages (widely linked to Basque "gaztea": young, vigorous).',
    parts: [
      { morpheme: 'García / Gaztea', meaning: 'jeugdige kracht, Iberische stamnaam' },
    ],
    partsEn: [
      { morpheme: 'García / Gaztea', meaning: 'youthful vigour, historic Iberian lineage' },
    ],
    suggestedCharge: 'lion',
    suggestedTincture: 'keel',
  },
  {
    key: 'fernandez',
    pattern: /^(fernandez|hernandez)$/i,
    literalMeaning: 'Zoon van Fernando ("Dapper op Reis")',
    literalMeaningEn: 'Son of Fernando ("Daring Voyager")',
    originNote:
      'Spaans patroniem met het suffix "-ez" ("zoon van") uit de Visigotisch-Germaanse naam Fernando ("fardi": reis, tocht + "nand": koen, dapper).',
    originNoteEn:
      'Spanish patronymic with the "-ez" ("son of") suffix from Visigothic-Germanic Fernando ("fardi": journey + "nand": daring, courageous).',
    parts: [
      { morpheme: 'Fernand-', meaning: 'koene reiziger, dapper hart' },
      { morpheme: '-ez', meaning: 'Spaans patroniem ("zoon van")' },
    ],
    partsEn: [
      { morpheme: 'Fernand-', meaning: 'daring voyager, courageous spirit' },
      { morpheme: '-ez', meaning: 'Spanish patronymic ("son of")' },
    ],
    suggestedCharge: 'eagle',
    suggestedTincture: 'keel',
  },
];

/**
 * Composable Dutch, Flemish & International morphemes for compound surnames & root extraction.
 */
const MORPHEME_DICTIONARY: MorphemeEntry[] = [
  // Landscape & Flemish/Dutch toponymy
  {
    id: 'berg',
    pattern: /(berghe|bergen|berg|bergh|mont|heuvel|hoevel|hill\b|top)/i,
    morpheme: 'Berg / Mont',
    morphemeEn: 'Mountain / Hill',
    meaning: 'berg, heuvel, hoogte',
    meaningEn: 'mountain, hill, elevation',
    originHint: 'verwijst naar een hoger gelegen landschap, heuvelrug of berg',
    originHintEn: 'refers to an elevated landscape, hill ridge, or mountain',
    suggestedCharge: 'triple-mount',
    suggestedTincture: 'azuur',
    priority: 10,
  },
  {
    id: 'donk',
    pattern: /(donk|donck)/i,
    morpheme: 'Donk / Donck',
    morphemeEn: 'Donk (Sandy Ridge)',
    meaning: 'zandige hoogte te midden van lager water- of moerasland',
    meaningEn: 'sandy elevation rising above marshland (Flemish-Brabant toponym)',
    originHint:
      'is een typisch Vlaams-Brabants toponiem voor een droge zandrug boven laaggelegen weide- of broekland',
    originHintEn:
      'is a quintessential Flemish-Brabant toponym for a dry sandy ridge rising above lowland marshes',
    suggestedCharge: 'triple-mount',
    suggestedTincture: 'sinopel',
    priority: 10,
  },
  {
    id: 'molen',
    pattern: /(meul|molen|mull|miller|molenaar)/i,
    morpheme: 'Molen / Meulen',
    morphemeEn: 'Mill / Meulen',
    meaning: 'wind- of watermolen',
    meaningEn: 'wind- or watermill',
    originHint: 'verwijst naar het klassieke molenaarsambacht in de Lage Landen',
    originHintEn: 'refers to the historic milling craft',
    suggestedCharge: 'windmill',
    suggestedOrdinary: 'chief',
    suggestedTincture: 'keel',
    priority: 10,
  },
  {
    id: 'voort',
    pattern: /(voort|voorde|vorde|ford\b)/i,
    morpheme: 'Voort / Vorde',
    morphemeEn: 'Ford (River Crossing)',
    meaning: 'doorwaadbare rivierovergang, kruispunt over water',
    meaningEn: 'shallow river crossing, passage over water',
    originHint:
      'verwijst naar een historische "voorde" — een doorwaadbare plaats en knooppunt aan een rivier of beek',
    originHintEn:
      'points to a historic river ford and crossing linking communities across water',
    suggestedCharge: 'bridge',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
    priority: 10,
  },
  {
    id: 'brug',
    pattern: /(brug|brugg|bridge|pont)/i,
    morpheme: 'Brug',
    morphemeEn: 'Bridge',
    meaning: 'overgang, verbinding tussen oevers',
    meaningEn: 'crossing, bridge connecting shores',
    originHint: 'verwijst naar een woonplaats bij een brug of waterovergang',
    originHintEn: 'refers to a dwelling beside a bridge or water crossing',
    suggestedCharge: 'bridge',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
    priority: 10,
  },
  {
    id: 'straat',
    pattern: /(straeten|straat|strate|straten)/i,
    morpheme: 'Straet / Straat',
    morphemeEn: 'Road / Causeway',
    meaning: 'verharde heirbaan, oude handelsweg',
    meaningEn: 'paved highway, historic trade road',
    originHint:
      'verwijst naar een woonplaats aan een verharde oude weg of Romeinse heirbaan (zoals Verstraeten)',
    originHintEn:
      'refers to a family living along an old paved highway or Roman road (as in Verstraeten)',
    suggestedCharge: 'bridge',
    suggestedOrdinary: 'bend',
    suggestedTincture: 'azuur',
    priority: 9,
  },
  {
    id: 'dijk',
    pattern: /(dijk|dyck|dijck|dam\b|damme)/i,
    morpheme: 'Dijk / Dam',
    morphemeEn: 'Dyke / Dam',
    meaning: 'waterkering, beschermende oever',
    meaningEn: 'dyke, protective embankment',
    originHint: 'wortelt in het rivieren- en polderlandschap van Nederland en Vlaanderen',
    originHintEn: 'is rooted in the river and polder landscape of the Low Countries',
    suggestedCharge: 'bridge',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
    priority: 9,
  },
  {
    id: 'broeck',
    pattern: /(broeck|broek|brouck|brook)/i,
    morpheme: 'Broeck / Broek',
    morphemeEn: 'Broeck (Marsh / Brook)',
    meaning: 'waterrijk meersland, moerasweide of beek',
    meaningEn: 'wet meadow, marshland, or brook',
    originHint:
      'is een klassiek Vlaams-Nederlands toponiem voor vruchtbaar, waterrijk laag- of meersland',
    originHintEn:
      'is a classic Flemish-Dutch toponym for fertile, water-rich meadowland or brook',
    suggestedCharge: 'swan',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
    priority: 9,
  },
  {
    id: 'beke',
    pattern: /(beke|beek|beeck)/i,
    morpheme: 'Beke / Beek',
    morphemeEn: 'Brook / Stream',
    meaning: 'heldere beek, stromend water',
    meaningEn: 'clear brook, flowing stream',
    originHint: 'verwijst naar een oorsprong nabij een stromende beek of waterloop',
    originHintEn: 'points to origins along a flowing brook or stream',
    suggestedCharge: 'swan',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
    priority: 9,
  },
  {
    id: 'meer',
    pattern: /(meer\b|meeren|water|vliet|stroom|strom|rivier|zee|poel)/i,
    morpheme: 'Water / Beek / Meer',
    morphemeEn: 'Water / Stream / Lake',
    meaning: 'stromend of stilstaand water, moerasland',
    meaningEn: 'flowing or still waters, lake or stream',
    originHint: 'verwijst naar een waterrijke oorsprong nabij beek, meer of rivier',
    originHintEn: 'points to waterside origins beside a lake, stream, or river',
    suggestedCharge: 'swan',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
    priority: 8,
  },
  {
    id: 'hout',
    pattern: /(houte|houten|hout|wood)/i,
    morpheme: 'Hout / Woud',
    morphemeEn: 'Woodland / Timber',
    meaning: 'opgaand bos, eikenhout, bosrijk domein',
    meaningEn: 'high woodland, timber forest, natural shelter',
    originHint: 'verwijst naar een bosrijke streek of hoogstammig houtgebied',
    originHintEn: 'refers to a timbered woodland or forested domain',
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
    priority: 9,
  },
  {
    id: 'bos',
    pattern: /(bosch|bos\b|bosman|woud|wout|horst|loo\b|lo\b|forest)/i,
    morpheme: 'Bos / Woud / Loo',
    morphemeEn: 'Forest / Grove',
    meaning: 'bosgrond, open bosplek (lo/loo), beschutting',
    meaningEn: 'forest, woodland clearing (lo/loo), shelter',
    originHint: 'wijst op herkomst uit een bosrijke streek, open bosplek ("loo") of beboste hoogte',
    originHintEn: 'points to origins in a forest, open woodland glade ("loo"), or wooded ridge',
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
    priority: 9,
  },
  {
    id: 'rode',
    pattern: /(rode\b|rooy\b|rooij\b|roey\b|raey\b)/i,
    morpheme: 'Rode / Rooy',
    morphemeEn: 'Rode (Woodland Clearing)',
    meaning: 'gerooid bosland, ontgonnen erf (Middelnederlands "rode")',
    meaningEn: 'cleared forest homestead (Middle Dutch "rode")',
    originHint:
      'komt van het Middelnederlandse "rode" (gerooide open plek in het bos waar een nieuw erf werd gesticht)',
    originHintEn:
      'stems from Middle Dutch "rode" — a pioneer clearing carved from woodland to establish a settlement',
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
    priority: 9,
  },
  {
    id: 'eik',
    pattern: /(eik|eijk|eyck|eek|eeck)/i,
    morpheme: 'Eik / Eyck',
    morphemeEn: 'Oak / Eyck',
    meaning: 'eikenboom, diepe wortels',
    meaningEn: 'oak tree, deep roots',
    originHint: 'verwijst rechtstreeks naar de eik als herkenningspunt in het landschap',
    originHintEn: 'refers directly to the oak tree as a landmark in the landscape',
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
    priority: 10,
  },
  {
    id: 'linde',
    pattern: /(linde|lind|boom|bomen|beuk|wilg|els\b|es\b|bogaer|boomgaard|qvist|kvist)/i,
    morpheme: 'Linde / Boom',
    morphemeEn: 'Linden / Tree',
    meaning: 'loofboom, boomgaard, ontmoetingsplek',
    meaningEn: 'broadleaf tree, orchard, gathering place',
    originHint: 'verwijst naar een kenmerkende boom of boomgaard bij het familie-erf',
    originHintEn: 'points to a landmark tree or orchard beside the family homestead',
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
    priority: 9,
  },
  {
    id: 'akker',
    pattern: /(akker|acker|veld|velde|velden|field|koren|koorn|graan|tarwe|boer|land|hoeve|weide|kamp|camp)/i,
    morpheme: 'Akker / Veld / Hoeve',
    morphemeEn: 'Field / Meadow / Farm',
    meaning: 'vruchtbaar land, oogst, hofstede',
    meaningEn: 'fertile land, harvest, homestead',
    originHint: 'verwijst naar bewerkte akkers, een open veld of landbouwtraditie',
    originHintEn: 'refers to cultivated fields, open meadows, or an agrarian tradition',
    suggestedCharge: 'wheat',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sinopel',
    priority: 8,
  },
  {
    id: 'heem',
    pattern: /(heem|hem\b|heim)/i,
    morpheme: 'Heem / Hem',
    morphemeEn: 'Heem (Ancestral Home)',
    meaning: 'woonplaats, erf, geboortegrond (Germaans "haima")',
    meaningEn: 'homestead, ancestral settlement (Germanic "haima")',
    originHint:
      'is een oeroud Germaans nederzettingssuffix ("heem/hem") dat verwijst naar een vaste woonplaats en familie-erf',
    originHintEn:
      'is an ancient Germanic settlement suffix ("heem/hem") denoting an enduring family homestead',
    suggestedCharge: 'tower',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'azuur',
    priority: 9,
  },
  {
    id: 'kerk',
    pattern: /(kerke|kercke|kerk|kerck|kapel)/i,
    morpheme: 'Kerke / Kerk',
    morphemeEn: 'Church / Parish',
    meaning: 'parochiekerk, dorpskern, gemeenschap',
    meaningEn: 'parish church, village centre, community',
    originHint: 'verwijst naar een woonplaats bij de dorpskerk of historische parochiekern',
    originHintEn: 'refers to origins beside a parish church or historic village centre',
    suggestedCharge: 'tower',
    suggestedOrdinary: 'cross',
    suggestedTincture: 'azuur',
    priority: 9,
  },
  {
    id: 'toren',
    pattern: /(toren|toorn|burcht|burgt|burg\b|borch|kasteel|slot|poort|muur|steen|stone)/i,
    morpheme: 'Toren / Burcht / Steen',
    morphemeEn: 'Tower / Keep / Stone',
    meaning: 'versterkt bouwwerk, bescherming, fundament',
    meaningEn: 'fortified keep, protection, stone foundation',
    originHint: 'verwijst naar een stenen huis, burcht, stadspoort of toren',
    originHintEn: 'refers to a stone house, keep, town gate, or watchtower',
    suggestedCharge: 'tower',
    suggestedTincture: 'keel',
    priority: 9,
  },
  {
    id: 'dal',
    pattern: /(dal\b|daal|dael|vallei|hoek|hoeck|heide|heijde)/i,
    morpheme: 'Dal / Heide / Hoek',
    morphemeEn: 'Valley / Heath',
    meaning: 'vallei, open landschap, beschutte hoek',
    meaningEn: 'valley, open heathland, sheltered corner',
    originHint: 'wijst op een ligging in een dal, vallei of aan de rand van de heide',
    originHintEn: 'points to origins in a valley, dale, or along the heath',
    suggestedCharge: 'stag',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sinopel',
    priority: 7,
  },
  {
    id: 'hof',
    pattern: /(hof\b|hove|hoeven|gaard|gaarde|tuin)/i,
    morpheme: 'Hof / Gaarde',
    morphemeEn: 'Court / Garden',
    meaning: 'omheinde hofstede, tuin, gastvrij erf',
    meaningEn: 'enclosed courtyard, garden, hospitable estate',
    originHint: 'verwijst naar een familiehof of boomgaard',
    originHintEn: 'refers to a family courtyard, manor, or garden',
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
    morphemeEn: 'Peony',
    meaning: 'bloem van genezing en bloei',
    meaningEn: 'flower of healing and flourishing',
    originHint: 'verwijst rechtstreeks naar de heraldische pioen',
    originHintEn: 'refers directly to the heraldic peony',
    suggestedCharge: 'peony',
    suggestedTincture: 'azuur',
    priority: 10,
  },
  {
    id: 'roos',
    pattern: /(roos|rose|roose|roz|bloem|blom)/i,
    morpheme: 'Roos / Bloem',
    morphemeEn: 'Rose / Blossom',
    meaning: 'bloei, schoonheid, vertrouwen',
    meaningEn: 'blossom, beauty, trust',
    originHint: 'verwijst naar een roos, bloemhof of historische huisnaam',
    originHintEn: 'refers to a rose, flower garden, or historic house sign',
    suggestedCharge: 'rose',
    suggestedTincture: 'keel',
    priority: 9,
  },
  {
    id: 'lelie',
    pattern: /(lelie|lely|lille|lis\b)/i,
    morpheme: 'Lelie',
    morphemeEn: 'Fleur-de-lis',
    meaning: 'zuiverheid, bloei, verfijning',
    meaningEn: 'purity, flourishing, refinement',
    originHint: 'verwijst naar de klassieke heraldische lelie',
    originHintEn: 'refers to the classic heraldic fleur-de-lis',
    suggestedCharge: 'fleur-de-lis',
    suggestedTincture: 'azuur',
    priority: 9,
  },
  {
    id: 'leeuw',
    pattern: /(leeuw|leew|lion|leon)/i,
    morpheme: 'Leeuw',
    morphemeEn: 'Lion',
    meaning: 'moed, kracht, bescherming',
    meaningEn: 'courage, strength, protection',
    originHint: 'een krachtige sprekende verwijzing naar het Vlaams-Nederlandse wapendier',
    originHintEn: 'a proud canting reference to the heraldic lion',
    suggestedCharge: 'lion',
    suggestedTincture: 'keel',
    priority: 10,
  },
  {
    id: 'arend',
    pattern: /(arend|adelaar|valk|valck|havik|vogel|eagle|falcon)/i,
    morpheme: 'Arend / Valk',
    morphemeEn: 'Eagle / Falcon',
    meaning: 'scherpe blik, vrijheid, waakzaamheid',
    meaningEn: 'keen sight, freedom, vigilance',
    originHint: 'verwijst naar de edele vogel van overzicht en onafhankelijkheid',
    originHintEn: 'refers to the noble bird of vision and independence',
    suggestedCharge: 'eagle',
    suggestedTincture: 'azuur',
    priority: 10,
  },
  {
    id: 'zwaan',
    pattern: /(zwaan|zwaen|swaan|swaen|swan)/i,
    morpheme: 'Zwaan',
    morphemeEn: 'Swan',
    meaning: 'gratie, trouw, harmonie',
    meaningEn: 'grace, fidelity, harmony',
    originHint: 'verwijst naar de zwaan als klassiek water- en huissymbool',
    originHintEn: 'refers to the swan as a classic waterside and house emblem',
    suggestedCharge: 'swan',
    suggestedTincture: 'azuur',
    priority: 10,
  },
  {
    id: 'hert',
    pattern: /(hert|hart\b|vos\b|voss|wild|jager|stag|deer)/i,
    morpheme: 'Hert / Wild',
    morphemeEn: 'Stag / Woodland',
    meaning: 'natuurverbondenheid, rust, vernieuwing',
    meaningEn: 'kinship with nature, peace, renewal',
    originHint: 'verwijst naar boswild of een jagers- en natuurtraditie',
    originHintEn: 'refers to woodland deer or a forestry tradition',
    suggestedCharge: 'stag',
    suggestedTincture: 'sinopel',
    priority: 9,
  },
  // Maritime, craft & society
  {
    id: 'schip',
    pattern:
      /(schip|scheep|schuit|zeil|boot|kapitein|stuurman|koopman|coopman|kramer|handel|markt)/i,
    morpheme: 'Schip / Handel',
    morphemeEn: 'Ship / Trade',
    meaning: 'scheepvaart, ondernemingszin, koers',
    meaningEn: 'seafaring, enterprise, steady course',
    originHint: 'verwijst naar scheepvaart, handel of maritieme bedrijvigheid',
    originHintEn: 'refers to seafaring, merchant trade, or maritime heritage',
    suggestedCharge: 'ship',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
    priority: 9,
  },
  {
    id: 'anker',
    pattern: /(anker|anchor|visser|visscher|fischer|fisher|haven|kade|kust)/i,
    morpheme: 'Anker / Haven',
    morphemeEn: 'Anchor / Harbour',
    meaning: 'houvast, thuishaven, kustleven',
    meaningEn: 'steadfastness, safe harbour, coastal life',
    originHint: 'verwijst naar kust, haven of visserij',
    originHintEn: 'points to coast, harbour, or fishing heritage',
    suggestedCharge: 'anchor',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
    priority: 9,
  },
  {
    id: 'ster',
    pattern: /(ster\b|sterre|sterren|star\b|licht|maan|zon\b|zonne)/i,
    morpheme: 'Ster / Licht / Zon',
    morphemeEn: 'Star / Light / Sun',
    meaning: 'baken, helderheid, richting',
    meaningEn: 'beacon, clarity, guidance',
    originHint: 'verwijst naar hemellichamen, licht of oriëntatie',
    originHintEn: 'refers to celestial light, stars, or guidance',
    suggestedCharge: 'star-8',
    suggestedTincture: 'azuur',
    priority: 9,
  },
  {
    id: 'sleutel',
    pattern:
      /(sleutel|sluyter|koster|coster|smid|smit|smet|smits|smeets|smith|schmid|ijzer|hamer)/i,
    morpheme: 'Sleutel / Smid',
    morphemeEn: 'Key / Smith',
    meaning: 'beheer, vertrouwen, smeedkunst',
    meaningEn: 'stewardship, trust, ironcraft',
    originHint: 'verwijst naar het beheren van sleutels of het smeden van ijzer en sloten',
    originHintEn: 'refers to keeping keys or mastering the blacksmith’s craft',
    suggestedCharge: 'key',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sabel',
    priority: 9,
  },
  {
    id: 'boek',
    pattern: /(boek|schrijver|scryver|meester|leraar|klerk|clercq|notaris|recht)/i,
    morpheme: 'Boek / Recht / Schrift',
    morphemeEn: 'Book / Law / Letters',
    meaning: 'kennis, schrift, rechtvaardigheid',
    meaningEn: 'knowledge, letters, justice',
    originHint: 'verwijst naar onderwijs, schrift, bestuur of rechtsgeleerdheid',
    originHintEn: 'refers to scholarship, writing, governance, or law',
    suggestedCharge: 'book',
    suggestedOrdinary: 'pale',
    suggestedTincture: 'azuur',
    priority: 9,
  },
  {
    id: 'timmer',
    pattern: /(timmer|bouwer|bouwman|metsel|dekker|decker|kuiper|kuijper|wagen|maeker)/i,
    morpheme: 'Bouw / Timmer',
    morphemeEn: 'Builder / Craftsman',
    meaning: 'bouwkunst, vakmanschap, constructie',
    meaningEn: 'architecture, craftsmanship, building',
    originHint: 'verwijst naar een historisch bouw- of houtambacht',
    originHintEn: 'points to a historic building or woodworking craft',
    suggestedCharge: 'tower',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'keel',
    priority: 9,
  },
  {
    id: 'kroon',
    pattern: /(kroon|croon|crown|koning|coninck|koninck|keizer|keyser|vorst|prins|graaf|king\b)/i,
    morpheme: 'Kroon / Koning',
    morphemeEn: 'Crown / King',
    meaning: 'waardigheid, eer, gildenleiderschap',
    meaningEn: 'dignity, honour, guild leadership',
    originHint: 'verwijst naar een huisnaam, gildenkoning of waardigheidstitel',
    originHintEn: 'refers to a historic house sign, guild champion, or title of dignity',
    suggestedCharge: 'crown',
    suggestedTincture: 'keel',
    priority: 9,
  },
  {
    id: 'kruis',
    pattern: /(kruis|kruys|croix|cross)/i,
    morpheme: 'Kruis',
    morphemeEn: 'Cross',
    meaning: 'richting, kruispunt, bezieling',
    meaningEn: 'direction, crossroads, conviction',
    originHint: 'verwijst naar een kruispunt, kapel of heraldisch kruis',
    originHintEn: 'refers to a crossroads, chapel, or heraldic cross',
    suggestedCharge: 'star-8',
    suggestedOrdinary: 'cross',
    suggestedTincture: 'keel',
    priority: 9,
  },
  {
    id: 'bakker',
    pattern: /(bakker|backer|baker|brood|brouwer|brewer|mout|hop)/i,
    morpheme: 'Bakker / Brouwer',
    morphemeEn: 'Baker / Brewer',
    meaning: 'graanambacht, voeding, gastvrijheid',
    meaningEn: 'grain craft, nourishment, hospitality',
    originHint: 'verwijst naar het bakkers- of brouwersgilde',
    originHintEn: 'refers to the bakers’ or brewers’ guild',
    suggestedCharge: 'wheat',
    suggestedTincture: 'keel',
    priority: 9,
  },
  {
    id: 'ruiter',
    pattern: /(ruiter|ruyter|ridder|knight|schild|zwaard)/i,
    morpheme: 'Ruiter / Ridder',
    morphemeEn: 'Knight / Rider',
    meaning: 'weerbaarheid, moed, beweging',
    meaningEn: 'valour, courage, chivalry',
    originHint: 'verwijst naar ruiter- of schutterstraditie',
    originHintEn: 'points to cavalry, civic guard, or chivalric tradition',
    suggestedCharge: 'lion',
    suggestedOrdinary: 'bend',
    suggestedTincture: 'keel',
    priority: 9,
  },
  {
    id: 'wever',
    pattern: /(wever|weber|weaver|laken|wol\b|spinner)/i,
    morpheme: 'Wever / Laken',
    morphemeEn: 'Weaver / Cloth',
    meaning: 'textielambacht, samenhang, verfijning',
    meaningEn: 'textile craft, cohesion, refinement',
    originHint: 'wortelt in het Vlaamse en Europese laken- en weversambacht',
    originHintEn: 'is rooted in the European cloth and weaving guilds',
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
    morphemeEn: 'Gold',
    meaning: 'edelmetaal, warmte, licht',
    meaningEn: 'precious metal, warmth, light',
    originHint: 'verwijst naar goud als kleur of edelsmeedkunst',
    originHintEn: 'refers to gold as colour or goldsmith craft',
    suggestedCharge: 'star-8',
    suggestedTincture: 'azuur',
    priority: 6,
  },
  {
    id: 'zilver',
    pattern: /(zilver|silver|wit\b|witte|blank|white)/i,
    morpheme: 'Zilver / Wit',
    morphemeEn: 'Silver / White',
    meaning: 'helderheid, zuiverheid',
    meaningEn: 'clarity, purity',
    originHint: 'sluit direct aan bij heraldisch zilver',
    originHintEn: 'connects directly with heraldic silver (argent)',
    suggestedCharge: 'swan',
    suggestedTincture: 'azuur',
    priority: 6,
  },
  {
    id: 'groen',
    pattern: /(groen|groene|green)/i,
    morpheme: 'Groen',
    morphemeEn: 'Green',
    meaning: 'natuur, groei, sinopel',
    meaningEn: 'nature, growth, heraldic vert',
    originHint: 'wijst op een groene, natuurlijke omgeving (heraldisch sinopel)',
    originHintEn: 'points to verdant nature and heraldic vert',
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
    priority: 7,
  },
  {
    id: 'blauw',
    pattern: /(blauw|blaauw|blaeu)/i,
    morpheme: 'Blauw',
    morphemeEn: 'Blue',
    meaning: 'azuur, helderheid, trouw',
    meaningEn: 'azure, clarity, fidelity',
    originHint: 'sluit direct aan bij heraldisch azuur',
    originHintEn: 'connects directly with heraldic azure',
    suggestedCharge: 'star-8',
    suggestedTincture: 'azuur',
    priority: 7,
  },
  {
    id: 'rood',
    pattern: /(roode|rood\b|roijen)/i,
    morpheme: 'Rood',
    morphemeEn: 'Red',
    meaning: 'keel, levenskracht',
    meaningEn: 'gules, vitality',
    originHint: 'sluit aan bij heraldisch keel (rood)',
    originHintEn: 'connects with heraldic gules (crimson)',
    suggestedCharge: 'rose',
    suggestedTincture: 'keel',
    priority: 6,
  },
  {
    id: 'zwart',
    pattern: /(zwart|swart|bruin|bruyn|black|brown)/i,
    morpheme: 'Zwart / Bruin',
    morphemeEn: 'Sable / Dark',
    meaning: 'standvastigheid, sabel',
    meaningEn: 'constancy, heraldic sable',
    originHint: 'sluit klassiek aan bij een statig veld van sabel',
    originHintEn: 'pairs classically with a dignified field of sable',
    suggestedCharge: 'eagle',
    suggestedTincture: 'sabel',
    priority: 6,
  },
  {
    id: 'groot',
    pattern: /(groot|groote|sterk|kracht)/i,
    morpheme: 'Groot / Sterk',
    morphemeEn: 'Great / Strong',
    meaning: 'gestalte, kracht, aanzien',
    meaningEn: 'stature, strength, standing',
    originHint: 'karakteriseert gestalte of daadkracht',
    originHintEn: 'characterizes stature or resolute strength',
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

function splitDutchPrefix(
  normalized: string,
  locale: EtymologyLocale
): PrefixSplit {
  const isEn = locale === 'en';
  const prefixPatterns: Array<{
    regex: RegExp;
    morpheme: string;
    meaningNl: string;
    meaningEn: string;
  }> = [
    {
      regex: /^van\s+den\s+/,
      morpheme: 'Van den',
      meaningNl: 'afkomstig van, wonend bij',
      meaningEn: 'from, dwelling beside',
    },
    {
      regex: /^van\s+der\s+/,
      morpheme: 'Van der',
      meaningNl: 'afkomstig van, wonend bij',
      meaningEn: 'from, dwelling beside',
    },
    {
      regex: /^van\s+de\s+/,
      morpheme: 'Van de',
      meaningNl: 'afkomstig van, wonend bij',
      meaningEn: 'from, dwelling beside',
    },
    {
      regex: /^van\s+het\s+/,
      morpheme: 'Van het',
      meaningNl: 'afkomstig van, wonend bij',
      meaningEn: 'from, dwelling beside',
    },
    {
      regex: /^van\s+['’]t\s+/,
      morpheme: "Van 't",
      meaningNl: 'afkomstig van, wonend bij',
      meaningEn: 'from, dwelling beside',
    },
    {
      regex: /^van\s+/,
      morpheme: 'Van',
      meaningNl: 'herkomst- of plaatsaanduiding',
      meaningEn: 'origin or place prefix',
    },
    {
      regex: /^ten\s+/,
      morpheme: 'Ten',
      meaningNl: 'ter hoogte van, nabij',
      meaningEn: 'at, near the landmark of',
    },
    {
      regex: /^ter\s+/,
      morpheme: 'Ter',
      meaningNl: 'ter hoogte van, nabij',
      meaningEn: 'at, near the landmark of',
    },
    {
      regex: /^de\s+/,
      morpheme: 'De',
      meaningNl: 'bepaald lidwoord',
      meaningEn: 'definite article ("the")',
    },
    {
      regex: /^den\s+/,
      morpheme: 'Den',
      meaningNl: 'bepaald lidwoord',
      meaningEn: 'definite article ("the")',
    },
    {
      regex: /^du\s+/,
      morpheme: 'Du',
      meaningNl: 'Frans voor "van de"',
      meaningEn: 'French "of the"',
    },
    {
      regex: /^mac\s*/,
      morpheme: 'Mac',
      meaningNl: 'Gaelisch patroniem ("zoon van")',
      meaningEn: 'Gaelic patronymic ("son of")',
    },
    {
      regex: /^o['’]\s*/,
      morpheme: "O'",
      meaningNl: 'Iers-Gaelisch ("afstammeling van")',
      meaningEn: 'Irish Gaelic ("descendant of")',
    },
  ];

  for (const item of prefixPatterns) {
    if (item.regex.test(normalized)) {
      const stripped = normalized.replace(item.regex, '').trim();
      // Guard against short stems on Mac/O' prefixes
      if ((item.morpheme === 'Mac' || item.morpheme === "O'") && stripped.length < 3) {
        continue;
      }
      return {
        prefix: {
          morpheme: item.morpheme,
          meaning: isEn ? item.meaningEn : item.meaningNl,
        },
        stem: stripped,
      };
    }
  }

  // Flemish "Ver-" contraction (e.g. Verstraeten, Vermeulen, Verbruggen)
  if (/^ver[a-z]{4,}$/.test(normalized)) {
    return {
      prefix: {
        morpheme: 'Ver-',
        meaning: isEn
          ? 'Flemish contraction of "van der" (from the)'
          : 'Vlaamse samentrekking van "van der"',
      },
      stem: normalized.slice(3),
    };
  }

  return { stem: normalized };
}

function detectFlemishAertsSuffix(
  stem: string,
  locale: EtymologyLocale
): { root: string; suffix: EtymologyMorpheme } | null {
  const match = stem.match(/^([a-z]{2,})(aerts|aert|aerds|aard|aards)$/);
  if (!match || stem.length < 6) return null;

  const isEn = locale === 'en';
  const rawSuffix = `-${match[2]}`;
  return {
    root: match[1],
    suffix: {
      morpheme: rawSuffix,
      meaning: isEn
        ? 'Flemish suffix from Old Germanic "-hard" (strong, steadfast)'
        : 'Vlaamse uitgang uit het Oudgermaanse "-hard" (sterk, moedig, standvastig)',
    },
  };
}

function detectPatronymicSuffix(
  stem: string,
  locale: EtymologyLocale
): { root: string; suffix: EtymologyMorpheme } | null {
  const isEn = locale === 'en';
  if (/sens$/.test(stem) && stem.length > 5) {
    return {
      root: stem.replace(/sens$/, ''),
      suffix: {
        morpheme: '-sens',
        meaning: isEn
          ? 'patronymic (son or lineage of)'
          : 'patroniem (zoon of geslacht van)',
      },
    };
  }
  if (/sen$/.test(stem) && stem.length > 5) {
    return {
      root: stem.replace(/sen$/, ''),
      suffix: {
        morpheme: '-sen',
        meaning: isEn
          ? 'patronymic (son or lineage of)'
          : 'patroniem (zoon of geslacht van)',
      },
    };
  }
  if (/son$/.test(stem) && stem.length > 5) {
    return {
      root: stem.replace(/son$/, ''),
      suffix: {
        morpheme: '-son',
        meaning: isEn
          ? 'patronymic (son or lineage of)'
          : 'patroniem (zoon of geslacht van)',
      },
    };
  }
  if (/mans$/.test(stem) && stem.length > 5) {
    return {
      root: stem.replace(/mans$/, ''),
      suffix: {
        morpheme: '-mans',
        meaning: isEn
          ? 'descendant or master of a craft'
          : 'afstammeling of beoefenaar',
      },
    };
  }
  if (/(ez|es)$/.test(stem) && stem.length > 5 && /ez$/.test(stem)) {
    return {
      root: stem.replace(/ez$/, ''),
      suffix: {
        morpheme: '-ez',
        meaning: isEn
          ? 'Iberian patronymic (son of)'
          : 'Iberisch patroniem (zoon van)',
      },
    };
  }
  return null;
}

/**
 * Performs a deep Dutch, Flemish & international linguistic analysis of a surname,
 * returning exact morpheme breakdowns, origin notes, and heraldic charge suggestions.
 * Supports both Dutch (`'nl'`, default) and English (`'en'`) output.
 */
export function analyzeSurnameEtymology(
  familyName: string,
  locale: EtymologyLocale = 'nl'
): EtymologyAnalysis {
  const isEn = locale === 'en';
  const clean = familyName.trim();
  const normalized = normalizeSurname(clean);

  if (normalized.length < 2) {
    return {
      surname: clean || (isEn ? 'Your Family' : 'Uw Familie'),
      normalized,
      literalMeaning: isEn ? 'Family name pending' : 'Familienaam in opbouw',
      originNote: isEn
        ? 'Enter your family name to explore its linguistic roots, morphemes, and canting heraldic symbolism.'
        : 'Vul uw familienaam in om taalkundige herkomst, naamelementen en sprekende wapensymboliek te ontdekken.',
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
        literalMeaning: isEn ? entry.literalMeaningEn : entry.literalMeaning,
        originNote: isEn ? entry.originNoteEn : entry.originNote,
        parts: (isEn ? entry.partsEn : entry.parts).map((p) => ({ ...p })),
        suggestedCharge: entry.suggestedCharge,
        suggestedOrdinary: entry.suggestedOrdinary,
        suggestedTincture: entry.suggestedTincture,
        confidence: 'exact',
      };
    }
  }

  // 2. Compound / morpheme decomposition
  const { prefix, stem } = splitDutchPrefix(normalized, locale);
  const matchedMorphemes = MORPHEME_DICTIONARY.filter((m) =>
    m.pattern.test(normalized)
  ).sort((a, b) => b.priority - a.priority);

  if (matchedMorphemes.length > 0) {
    const primary = matchedMorphemes[0];
    const secondary = matchedMorphemes.find((m) => m.id !== primary.id);

    const primaryMorpheme = isEn ? primary.morphemeEn : primary.morpheme;
    const primaryMeaning = isEn ? primary.meaningEn : primary.meaning;
    const primaryHint = isEn ? primary.originHintEn : primary.originHint;

    const secondaryMorpheme = secondary
      ? isEn
        ? secondary.morphemeEn
        : secondary.morpheme
      : null;
    const secondaryMeaning = secondary
      ? isEn
        ? secondary.meaningEn
        : secondary.meaning
      : null;

    const parts: EtymologyMorpheme[] = [];
    if (prefix) parts.push(prefix);
    parts.push({ morpheme: primaryMorpheme, meaning: primaryMeaning });
    if (secondaryMorpheme && secondaryMeaning) {
      parts.push({ morpheme: secondaryMorpheme, meaning: secondaryMeaning });
    }

    const literalMeaning =
      secondaryMorpheme
        ? `${primaryMorpheme.split(' / ')[0]} & ${secondaryMorpheme.split(' / ')[0]}`
        : prefix
          ? `${prefix.morpheme.replace('-', '')} ${primaryMorpheme.split(' / ')[0]}`
          : primaryMorpheme.split(' / ')[0];

    const originNote = isEn
      ? secondaryMorpheme && secondaryMeaning
        ? `Compound surname uniting the elements "${primaryMorpheme.toLowerCase()}" (${primaryMeaning}) and "${secondaryMorpheme.toLowerCase()}" (${secondaryMeaning}) — an ideal foundation for canting heraldry.`
        : `The surname ${clean} contains the recognizable root "${primaryMorpheme.toLowerCase()}" and ${primaryHint}. In European heraldic tradition, this provides a strong foundation for a canting coat of arms.`
      : secondaryMorpheme && secondaryMeaning
        ? `Samengestelde familienaam waarin de elementen "${primaryMorpheme.toLowerCase()}" (${primaryMeaning}) en "${secondaryMorpheme.toLowerCase()}" (${secondaryMeaning}) samenkomen. Dit leent zich uitstekend voor een sprekend wapen.`
        : `De familienaam ${clean} bevat het herkenbare element "${primaryMorpheme.toLowerCase()}" en ${primaryHint}. In de heraldiek van de Lage Landen biedt dit een sterk aanknopingspunt voor een sprekend wapen.`;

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

  // 3. Characteristic Flemish -aerts / -aert / -aard suffix analysis
  const flemishAerts = detectFlemishAertsSuffix(stem, locale);
  if (flemishAerts) {
    const displayRoot =
      flemishAerts.root.charAt(0).toUpperCase() + flemishAerts.root.slice(1);
    const parts: EtymologyMorpheme[] = [];
    if (prefix) parts.push(prefix);
    parts.push({
      morpheme: `${displayRoot}-`,
      meaning: isEn
        ? 'Old Germanic / Flemish personal stem'
        : 'Oudgermaanse of Vlaamse persoonsstam',
    });
    parts.push(flemishAerts.suffix);

    return {
      surname: clean,
      normalized,
      literalMeaning: isEn
        ? `Flemish -aert(s) lineage (${displayRoot} + steadfast)`
        : `Vlaamse -aert(s)-naam (${displayRoot} + sterk/standvastig)`,
      originNote: isEn
        ? `The suffix "${flemishAerts.suffix.morpheme}" is a hallmark of Flemish and Brabant surnames, evolving from Old Germanic "-hard" ("strong, bold, steadfast"). Combined with the stem "${displayRoot}-", it points to a historic Southern Low Countries family lineage.`
        : `De uitgang "${flemishAerts.suffix.morpheme}" is een kenmerkend Vlaams en Brabants achtervoegsel, ontstaan uit het Oudgermaanse "-hard" (sterk, moedig, standvastig). Samen met de stam "${displayRoot}-" duidt dit op een historisch geslacht uit de Zuidelijke Nederlanden.`,
      parts,
      suggestedCharge: 'lion',
      suggestedOrdinary: 'chevron',
      suggestedTincture: 'azuur',
      confidence: 'root',
    };
  }

  // 4. Dignified, honest linguistic fallback for names without a literal nature/craft root
  const patronymic = detectPatronymicSuffix(stem, locale);
  if (prefix) {
    const capitalizedStem =
      stem.length > 0 ? stem.charAt(0).toUpperCase() + stem.slice(1) : clean;
    return {
      surname: clean,
      normalized,
      literalMeaning: isEn
        ? `Topographic surname (${clean})`
        : `Herkomstnaam (${clean})`,
      originNote: isEn
        ? `The prefix "${prefix.morpheme}" indicates a historic place or lineage surname. Because the stem "${capitalizedStem}" does not prescribe a single literal object, your coat of arms is shaped around your heritage, craft, and core values.`
        : `Het voorvoegsel "${prefix.morpheme}" wijst op een historische plaats- of herkomstnaam in de Lage Landen. Omdat de stam "${capitalizedStem}" geen eenduidig natuur- of ambachtsbeeld dicteert, bouwen wij uw wapen op uw persoonlijke herkomst, traditie en kernwaarden.`,
      parts: [
        prefix,
        {
          morpheme: capitalizedStem,
          meaning: isEn
            ? 'historic place, homestead, or lineage stem'
            : 'historische plaats-, erf- of stamnaam',
        },
      ],
      suggestedCharge: 'star-8',
      suggestedTincture: 'azuur',
      confidence: 'inferred',
    };
  }

  if (patronymic) {
    const displayRoot =
      patronymic.root.length > 0
        ? patronymic.root.charAt(0).toUpperCase() + patronymic.root.slice(1)
        : clean;
    return {
      surname: clean,
      normalized,
      literalMeaning: isEn
        ? `Patronymic — lineage of ${displayRoot}`
        : `Patroniem — geslacht van ${displayRoot}`,
      originNote: isEn
        ? `The ending "${patronymic.suffix.morpheme}" marks a classic patronymic surname ("son or descendant of ${displayRoot}"). Because a patronymic does not name a literal object, your coat of arms draws its character from your region, craft, and family values.`
        : `De uitgang "${patronymic.suffix.morpheme}" duidt op een klassiek Vlaams of Nederlands patroniem ("zoon of nakomeling van ${displayRoot}"). Omdat een patroniem geen letterlijk voorwerp benoemt, krijgt uw wapen karakter door uw streek, vakgebied en familiewaarden.`,
      parts: [
        {
          morpheme: displayRoot,
          meaning: isEn ? 'ancestral given-name stem' : 'voorouderlijke stamnaam',
        },
        patronymic.suffix,
      ],
      suggestedCharge: 'star-8',
      suggestedTincture: 'azuur',
      confidence: 'inferred',
    };
  }

  return {
    surname: clean,
    normalized,
    literalMeaning: isEn ? `Family surname (${clean})` : `Eigen familienaam (${clean})`,
    originNote: isEn
      ? `The surname ${clean} does not carry a direct literal nature or craft object in classical canting heraldry. That gives complete freedom to compose an authentic coat of arms rooted in your place of origin, family tradition, and chosen values.`
      : `De familienaam ${clean} heeft geen directe, letterlijke natuur- of ambachtsbetekenis in de klassieke sprekende heraldiek. Dat geeft alle vrijheid om het wapenschild zuiver en persoonlijk op te bouwen vanuit uw plaats van herkomst, traditie en kernwaarden.`,
    parts: [
      {
        morpheme: clean,
        meaning: isEn ? 'distinctive family surname' : 'eigen historische familienaam',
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
export function extractSurnameMorphemes(
  familyName: string,
  locale: EtymologyLocale = 'nl'
): EtymologyMorpheme[] {
  const analysis = analyzeSurnameEtymology(familyName, locale);
  return analysis.parts;
}
