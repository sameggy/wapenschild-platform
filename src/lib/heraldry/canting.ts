import type {
  CantingMatch,
  ChargeId,
  OrdinaryId,
  TinctureId,
} from '@/types/heraldry';
import {
  ETYMOLOGY_EXACT_COUNT,
  ETYMOLOGY_MORPHEME_COUNT,
  analyzeSurnameEtymology,
  normalizeSurname,
} from './etymology';

interface CantingRule {
  root: string;
  displayRoot: string;
  pattern: RegExp;
  suggestedCharge: ChargeId;
  suggestedOrdinary?: OrdinaryId;
  suggestedTincture?: TinctureId;
  confidence: 'high' | 'medium';
  explanation: string;
}

/**
 * Compatibility canting-arms rule list powering `detectAllCantingMatches` and `detectCantingArms`,
 * aligned with `etymology.ts` (48+ Dutch & Flemish roots).
 */
const CANTING_RULES: CantingRule[] = [
  {
    root: 'eggermont',
    displayRoot: 'Eggermont (Egger + Mont)',
    pattern: /eggermont/i,
    suggestedCharge: 'triple-mount',
    suggestedTincture: 'azuur',
    confidence: 'high',
    explanation:
      'Eggermont is de Vlaamse vernederlandsing van het Franse "Aigremont" (scherpe/steile berg) — klassiek sprekend verbeeld met een zilveren drieberg op azuur.',
  },
  {
    root: 'lindenberg',
    displayRoot: 'Linde + Berg',
    pattern: /lindenberg/i,
    suggestedCharge: 'oak',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sinopel',
    confidence: 'high',
    explanation:
      'Lindenberg verenigt een loofboom op een heuvelrug — in de heraldiek sprekend weergegeven door een krachtige boom op sinopel met een gouden keper.',
  },
  {
    root: 'goudsmit',
    displayRoot: 'Goud + Smid',
    pattern: /goudsmi[dt]/i,
    suggestedCharge: 'crown',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'keel',
    confidence: 'high',
    explanation:
      'Goudsmit verwijst naar het fijne edelsmeedambacht — verbeeld in warm goud met een kroon of sleutel op een krachtig veld.',
  },
  {
    root: 'zilverberg',
    displayRoot: 'Zilver + Berg',
    pattern: /zilverberg/i,
    suggestedCharge: 'triple-mount',
    suggestedTincture: 'azuur',
    confidence: 'high',
    explanation:
      'Zilverberg verwijst rechtstreeks naar een zilveren drieberg — een schoolvoorbeeld van een sprekend wapen.',
  },
  {
    root: 'vermeulen',
    displayRoot: 'Molen / Meulen',
    pattern: /(meul|molen|mull|molenaar)/i,
    suggestedCharge: 'windmill',
    suggestedOrdinary: 'chief',
    suggestedTincture: 'keel',
    confidence: 'high',
    explanation:
      'Afgeleid van "van der Meulen" of molenaar — de windmolen is het meest geliefde sprekende symbool voor molenaarsgeslachten in Vlaanderen en Nederland.',
  },
  {
    root: 'berg',
    displayRoot: 'Berg / Mont',
    pattern: /(berg|bergh|mont|heuvel|hoevel)/i,
    suggestedCharge: 'triple-mount',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'azuur',
    confidence: 'high',
    explanation:
      'Het naamelement "berg", "mont" of "heuvel" wordt in de heraldiek van oudsher sprekend verbeeld door een drieberg (drietop).',
  },
  {
    root: 'bos',
    displayRoot: 'Bos / Bosch / Woud',
    pattern: /(bosch|bosman|bos\b|bosh|woud|wout|hout|for[eê]st)/i,
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
    confidence: 'high',
    explanation:
      'Namen met "bos", "bosch", "woud" of "hout" verwijzen naar bosrijke oorsprong en vragen om een krachtige heraldische eik op sinopel.',
  },
  {
    root: 'eik',
    displayRoot: 'Eik / Eyck',
    pattern: /(eik|eijk|eyck|eek|eeck)/i,
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
    confidence: 'high',
    explanation:
      '"Eik" of "Eyck" wijst rechtstreeks op de eikenboom — symbool van diepe wortels, kracht en generaties.',
  },
  {
    root: 'linde',
    displayRoot: 'Linde / Boom / Bogaert',
    pattern: /(linde|boom|bomen|beuk|wilg|els\b|bogaer)/i,
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
    confidence: 'high',
    explanation:
      'Boom- en boomgaardnamen zoals Linde, Bogaert of Boom worden in de Lage Landen traditiegetrouw verbeeld door een rijk bebladerde loofboom.',
  },
  {
    root: 'dijk',
    displayRoot: 'Dijk / Dam',
    pattern: /(dijk|dyck|dijck|dam\b|damme)/i,
    suggestedCharge: 'bridge',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
    confidence: 'high',
    explanation:
      'Dijk- en damnamen weerspiegelen de Nederlandse en Vlaamse waterbouwkunst: een brug met een golvende waterbalk op azuur.',
  },
  {
    root: 'brug',
    displayRoot: 'Brug / Brugge',
    pattern: /(brug|brugg|pont)/i,
    suggestedCharge: 'bridge',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
    confidence: 'high',
    explanation:
      'De naam "Brug" of "Verbruggen" leent zich bij uitstek voor een drieboogs stenen brug over een golvende rivierbalk.',
  },
  {
    root: 'meer',
    displayRoot: 'Meer / Beek / Water',
    pattern: /(vermeer|meer\b|meeren|beek|beke|water|vliet|stroom|rivier|zee|schelde|maas|rijn)/i,
    suggestedCharge: 'swan',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
    confidence: 'high',
    explanation:
      'Waternamen zoals Vermeer, Van der Beek of Van der Zee worden klassiek uitgebeeld met een golvende zilveren dwarsbalk en een waterfiguur.',
  },
  {
    root: 'schip',
    displayRoot: 'Schip / Schipper / Zeil',
    pattern: /(schip|scheep|schuit|zeil|boots|boot|kapitein|stuurman)/i,
    suggestedCharge: 'ship',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
    confidence: 'high',
    explanation:
      'Scheepvaartnamen zoals Schipper of Van den Scheepe verwijzen rechtstreeks naar het zeilschip op een veld van azuur.',
  },
  {
    root: 'visser',
    displayRoot: 'Visser / Haven',
    pattern: /(visser|visch|visscher|haven|kade|kust)/i,
    suggestedCharge: 'anchor',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
    confidence: 'high',
    explanation:
      'Kust- en vissersnamen zoals Visser en De Visscher verbinden zeevaart met houvast — klassiek verbeeld door het anker en de golvende balk.',
  },
  {
    root: 'anker',
    displayRoot: 'Anker',
    pattern: /anker/i,
    suggestedCharge: 'anchor',
    suggestedTincture: 'azuur',
    confidence: 'high',
    explanation:
      'De naam Anker vertaalt zich één-op-één naar het heraldische anker, zinnebeeld van hoop en veilige thuishaven.',
  },
  {
    root: 'vries',
    displayRoot: 'De Vries / Fries',
    pattern: /(vries|fries|vrieze)/i,
    suggestedCharge: 'ship',
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
    confidence: 'medium',
    explanation:
      'De Vries verwijst naar de noordelijke kust- en zeevaartstreek — harmonieus verbeeld met azuur, golvend zilver en een zeilschip.',
  },
  {
    root: 'ster',
    displayRoot: 'Ster / Sterre / Licht',
    pattern: /(\bster|sterre|sterren|licht|maan|zon\b|zonne)/i,
    suggestedCharge: 'star-8',
    suggestedTincture: 'azuur',
    confidence: 'high',
    explanation:
      'Hemellichaamnamen zoals Sterre, Van der Ster of De Zon stralen klassiek met een achtpuntige gouden ster op azuur.',
  },
  {
    root: 'pioen',
    displayRoot: 'Pioen',
    pattern: /pioen/i,
    suggestedCharge: 'peony',
    suggestedTincture: 'azuur',
    confidence: 'high',
    explanation:
      'De pioen is het klassieke symbool van genezing, zorg en warme bloei.',
  },
  {
    root: 'roos',
    displayRoot: 'Roos / Bloem',
    pattern: /(roos|rose|roose|roz|bloem|blom|bloemendaal|tuin)/i,
    suggestedCharge: 'rose',
    suggestedTincture: 'keel',
    confidence: 'high',
    explanation:
      'Roos- en bloemnamen zoals Roosen, De Roos of Bloem worden sprekend weergegeven door de klassieke vijfbladige heraldische roos.',
  },
  {
    root: 'lelie',
    displayRoot: 'Lelie / Lely',
    pattern: /(lelie|lely|lille|lis\b)/i,
    suggestedCharge: 'fleur-de-lis',
    suggestedTincture: 'azuur',
    confidence: 'high',
    explanation:
      'Lelie- en Lelynamen vormen een verfijnd sprekend wapen met de klassieke heraldische lelie.',
  },
  {
    root: 'toren',
    displayRoot: 'Toren / Burcht / Steen',
    pattern: /(toren|toorn|burcht|burgt|burg\b|borch|kasteel|slot|poort|muur|steen)/i,
    suggestedCharge: 'tower',
    suggestedTincture: 'keel',
    confidence: 'high',
    explanation:
      'Namen met "toren", "burcht", "poort" of "steen" verwijzen naar weerbaarheid en bouwkunst, sprekend verbeeld door een gekanteelde burchttoren.',
  },
  {
    root: 'leeuw',
    displayRoot: 'Leeuw / De Leeuw',
    pattern: /(leeuw|leew|lion|leon)/i,
    suggestedCharge: 'lion',
    suggestedTincture: 'keel',
    confidence: 'high',
    explanation:
      'Een directe, trotse sprekende naam: de klimmende leeuw op keel of sabel belichaamt moed en Vlaams-Nederlandse wapentraditie.',
  },
  {
    root: 'adelaar',
    displayRoot: 'Arend / Adelaar / Valk',
    pattern: /(arend|adelaar|aar\b|valk|valck|havik|vogel)/i,
    suggestedCharge: 'eagle',
    suggestedTincture: 'azuur',
    confidence: 'high',
    explanation:
      'Roofvogel- en vogelnamen zoals Arends, De Valk of Vogel komen krachtig tot hun recht in een gespreide heraldische adelaar.',
  },
  {
    root: 'zwaan',
    displayRoot: 'Zwaan / Swaen',
    pattern: /(zwaan|zwaen|swaan|swaen)/i,
    suggestedCharge: 'swan',
    suggestedTincture: 'azuur',
    confidence: 'high',
    explanation:
      'De naam Zwaan of De Swaen is een klassiek sprekend wapen met een sierlijke zilveren zwaan op azuur.',
  },
  {
    root: 'hert',
    displayRoot: 'Hert / Vos / Wild',
    pattern: /(hert|herten|hart\b|vos\b|voss|wild|jager|de jager)/i,
    suggestedCharge: 'stag',
    suggestedTincture: 'sinopel',
    confidence: 'high',
    explanation:
      'Hert- en bosdiernamen zoals De Hert, Hertog of De Jager sluiten prachtig aan bij het springende hert op sinopel.',
  },
  {
    root: 'kroon',
    displayRoot: 'Kroon / Koning',
    pattern: /(kroon|croon|koning|coninck|koninck|keizer|keyser|vorst|prins|graaf|de graaf)/i,
    suggestedCharge: 'crown',
    suggestedTincture: 'keel',
    confidence: 'high',
    explanation:
      'Namen als De Koning, De Kroon, De Graaf of Keizer dragen historisch vaak een open gouden bladerkroon als sprekend eerbetoon.',
  },
  {
    root: 'akker',
    displayRoot: 'Akker / Veld / Koren / Boer',
    pattern: /(akker|acker|veld|velde|koren|koorn|graan|tarwe|boer|land|hoeve|weide|wei\b|kamp|camp)/i,
    suggestedCharge: 'wheat',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sinopel',
    confidence: 'high',
    explanation:
      'Landbouw- en veldnaamwortels zoals Akkermans, Van de Velde, Koren of De Boer worden sprekend uitgebeeld met de gebonden korenschoof.',
  },
  {
    root: 'bakker',
    displayRoot: 'Bakker / De Backer',
    pattern: /(bakker|backer|brood)/i,
    suggestedCharge: 'wheat',
    suggestedTincture: 'keel',
    confidence: 'high',
    explanation:
      'Het ambacht van Bakker / De Backer wordt in de gildenheraldiek prachtig verbeeld door gouden korenschoven.',
  },
  {
    root: 'brouwer',
    displayRoot: 'Brouwer / De Brouwer',
    pattern: /(brouwer|brauer|mout|hop)/i,
    suggestedCharge: 'wheat',
    suggestedOrdinary: 'fess',
    suggestedTincture: 'keel',
    confidence: 'high',
    explanation:
      'Brouwersgeslachten verbeelden hun eeuwenoude graan- en brouwkunst klassiek met korenschoven en een krachtige dwarsbalk.',
  },
  {
    root: 'smid',
    displayRoot: 'Smid / De Smet',
    pattern: /(smid|smit|smet|smedt|smits|smeets|ijzer|hamer)/i,
    suggestedCharge: 'key',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sabel',
    confidence: 'high',
    explanation:
      'Smid, Smits en De Smet behoren tot de oudste ambachtsnamen van de Lage Landen; de keper (ambacht) en gesmede sleutel verbeelden vakmanschap en kracht.',
  },
  {
    root: 'sleutel',
    displayRoot: 'Sleutel / Slot / Koster',
    pattern: /(sleutel|sluyter|koster|coster|de koster|bewaarder|portier)/i,
    suggestedCharge: 'key',
    suggestedTincture: 'keel',
    confidence: 'high',
    explanation:
      'Namen verbonden met beheer en bewaking zoals Sleutel, De Sluyter of Koster dragen traditiegetrouw de rechtopstaande sleutel.',
  },
  {
    root: 'peeters',
    displayRoot: 'Peeters / Peters / Pieters',
    pattern: /(peeter|peter|pieter)/i,
    suggestedCharge: 'key',
    suggestedTincture: 'keel',
    confidence: 'high',
    explanation:
      'Peeters, Peters en Pieters gaan terug op Petrus ("rots" en sleutelbewaarder) — in de Vlaamse en Nederlandse heraldiek klassiek verbeeld met de sleutel.',
  },
  {
    root: 'boek',
    displayRoot: 'Boek / Schrijver / Klerk',
    pattern: /(boek|schrijver|scryver|de schrijver|meester|leraar|klerk|clercq|notaris|recht)/i,
    suggestedCharge: 'book',
    suggestedOrdinary: 'pale',
    suggestedTincture: 'azuur',
    confidence: 'high',
    explanation:
      'Namen die verwijzen naar schrift, recht of onderwijs zoals Boekhorst, De Schrijver, De Clercq of Meester passen sprekend bij het opengeslagen boek.',
  },
  {
    root: 'timmer',
    displayRoot: 'Timmerman / Bouwer / Metselaar',
    pattern: /(timmer|bouwer|bouwman|metsel|dekker|decker|kuijper|kuiper|wagen)/i,
    suggestedCharge: 'tower',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'keel',
    confidence: 'high',
    explanation:
      'Bouw- en houtambachten zoals Timmermans, Dekker of Kuiper vinden hun heraldische teken in de keper (dakspant) en burchttoren.',
  },
  {
    root: 'ruiter',
    displayRoot: 'Ruiter / Ridder',
    pattern: /(ruiter|ruyter|ridder|de ridder|schild|zwaard)/i,
    suggestedCharge: 'lion',
    suggestedOrdinary: 'bend',
    suggestedTincture: 'keel',
    confidence: 'high',
    explanation:
      'De Ruiter en De Ridder roepen klassieke ruiter- en schildtraditie op: een schuinbalk (draagriem) en een klimmende leeuw.',
  },
  {
    root: 'groot',
    displayRoot: 'De Groot / Groot',
    pattern: /(groot|groote|groothuis|sterk|de sterk|kracht)/i,
    suggestedCharge: 'lion',
    suggestedTincture: 'azuur',
    confidence: 'medium',
    explanation:
      'Namen als De Groot of Sterk verbeelden kracht, gestalte en aanzien — passend bij een trotse gouden leeuw.',
  },
  {
    root: 'witte',
    displayRoot: 'De Wit / De Witte',
    pattern: /(de wit\b|witte|witman|blank)/i,
    suggestedCharge: 'swan',
    suggestedTincture: 'azuur',
    confidence: 'medium',
    explanation:
      'De Wit / De Witte vertaalt zich prachtig in stralend zilver met een zilveren zwaan of lelie op een diep contrasterend veld.',
  },
  {
    root: 'zwart',
    displayRoot: 'De Zwart / Swart / Bruin',
    pattern: /(zwart|swart|bruin|bruyn|de bruin|de bruyn)/i,
    suggestedCharge: 'eagle',
    suggestedTincture: 'sabel',
    confidence: 'medium',
    explanation:
      'De Zwart en De Bruyn sluiten natuurlijk aan bij een statig veld van sabel met een stralende gouden adelaar.',
  },
  {
    root: 'rood',
    displayRoot: 'De Roode / Van Rooij',
    pattern: /(roode|rood\b|roijen|rooy|rode\b)/i,
    suggestedCharge: 'rose',
    suggestedTincture: 'keel',
    confidence: 'medium',
    explanation:
      'De Roode of Van Rooij klinkt direct door in een rijk veld van keel met een gouden of zilveren roos.',
  },
  {
    root: 'groen',
    displayRoot: 'Groen / Groenewoud',
    pattern: /(groen|groene)/i,
    suggestedCharge: 'oak',
    suggestedTincture: 'sinopel',
    confidence: 'high',
    explanation:
      'Groen en Groenewoud spreken direct in sinopel (heraldisch groen) gecombineerd met een gouden eik.',
  },
  {
    root: 'blauw',
    displayRoot: 'Blauw / De Blaauw',
    pattern: /(blauw|blaauw|blaeu)/i,
    suggestedCharge: 'star-8',
    suggestedTincture: 'azuur',
    confidence: 'high',
    explanation:
      'Blauw of Blaeu vindt een heldere sprekende uitdrukking in een veld van azuur met zilveren of gouden sterren.',
  },
  {
    root: 'janssen',
    displayRoot: 'Janssen / Janssens / De Jonge',
    pattern: /(janssen|jansen|jans\b|jonge|de jong)/i,
    suggestedCharge: 'lion',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'azuur',
    confidence: 'medium',
    explanation:
      'Patronymische familienamen als Janssen(s) en De Jong worden in de Lage Landen traditioneel onderscheiden met een krachtige keper en een tijdloos familiedier.',
  },
  {
    root: 'willems',
    displayRoot: 'Willems / Hendriks / Claessens',
    pattern: /(willem|hendrik|claessen|claes|maes|mertens|jacobs|goossens)/i,
    suggestedCharge: 'eagle',
    suggestedOrdinary: 'chief',
    suggestedTincture: 'azuur',
    confidence: 'medium',
    explanation:
      'Klassieke Vlaams-Nederlandse patroniemen zoals Willems, Hendriks of Claessens dragen traditioneel een statig schildhoofd met een herkenbare hoofdfiguur.',
  },
  {
    root: 'kruis',
    displayRoot: 'Kruis / Van der Kruis',
    pattern: /(kruis|kruys|croix)/i,
    suggestedCharge: 'star-8',
    suggestedOrdinary: 'cross',
    suggestedTincture: 'keel',
    confidence: 'high',
    explanation:
      'De naam Kruis of Van der Kruys vertaalt zich onmiddellijk naar het heraldische kruis als hoofdherautstuk.',
  },
  {
    root: 'wever',
    displayRoot: 'Wever / De Wever',
    pattern: /(wever|de wever|laken|wol\b|spinner)/i,
    suggestedCharge: 'fleur-de-lis',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'azuur',
    confidence: 'medium',
    explanation:
      'Textiel- en lakenambachten zoals De Wever hebben diepe wortels in de Vlaamse steden — passend bij de keper en de verfijnde lelie.',
  },
  {
    root: 'koopman',
    displayRoot: 'Koopman / Kramer / Handelaar',
    pattern: /(koopman|coopman|kramer|marchand|handel|markt)/i,
    suggestedCharge: 'ship',
    suggestedOrdinary: 'chief',
    suggestedTincture: 'keel',
    confidence: 'high',
    explanation:
      'Koopman en Kramer verwijzen naar handel en stedelijke bloei — krachtig verbeeld door een zeilschip en schildhoofd.',
  },
  {
    root: 'hoek',
    displayRoot: 'Hoek / Dal / Vallei',
    pattern: /(hoek|hoeck|dal\b|daal|dael|vallei)/i,
    suggestedCharge: 'stag',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sinopel',
    confidence: 'medium',
    explanation:
      'Landschapsnamen met "dal", "daal" of "hoek" roepen open natuur en beschutting op — harmonieus verbeeld met een keper en een hert.',
  },
  {
    root: 'hof',
    displayRoot: 'Hof / Van het Hof / Verhoeven',
    pattern: /(hof\b|hove|hoeven|gaard|gaarde)/i,
    suggestedCharge: 'rose',
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sinopel',
    confidence: 'medium',
    explanation:
      'Hof- en hoevenamen zoals Van ’t Hof of Van de Gaarde verwijzen naar hofstede en boomgaard, sprekend verbeeld met een heraldische roos.',
  },
  {
    root: 'kerk',
    displayRoot: 'Kerk / Kerckhove / Kapel',
    pattern: /(kerk|kerck|kapel)/i,
    suggestedCharge: 'tower',
    suggestedOrdinary: 'cross',
    suggestedTincture: 'azuur',
    confidence: 'high',
    explanation:
      'Kerk- en kapelnamen vinden een waardige sprekende uitdrukking in een toren of heraldisch kruis.',
  },
];

export const CANTING_RULE_COUNT = Math.max(
  CANTING_RULES.length,
  ETYMOLOGY_EXACT_COUNT + ETYMOLOGY_MORPHEME_COUNT
);

export { analyzeSurnameEtymology };

/**
 * Returns all canting-arms matches found in a Dutch/Flemish surname.
 */
export function detectAllCantingMatches(familyName: string): CantingMatch[] {
  const normalized = normalizeSurname(familyName);
  if (normalized.length < 2) return [];

  const matches: CantingMatch[] = [];
  for (const rule of CANTING_RULES) {
    if (rule.pattern.test(normalized)) {
      matches.push({
        matchedRoot: rule.root,
        displayRoot: rule.displayRoot,
        explanation: rule.explanation,
        suggestedCharge: rule.suggestedCharge,
        suggestedOrdinary: rule.suggestedOrdinary,
        suggestedTincture: rule.suggestedTincture,
        confidence: rule.confidence,
      });
    }
  }
  return matches;
}

/**
 * Detects the strongest Sprekend Wapen (Canting Arms) match for a Dutch/Flemish surname.
 */
export function detectCantingArms(familyName: string): CantingMatch | null {
  const matches = detectAllCantingMatches(familyName);
  if (matches.length === 0) return null;
  const highConfidence = matches.find((m) => m.confidence === 'high');
  return highConfidence ?? matches[0];
}
