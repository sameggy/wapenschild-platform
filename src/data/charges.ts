import type { ChargeCategory, ChargeId, ChargeInfo } from '@/types/heraldry';

export const CHARGE_CATEGORIES: {
  id: ChargeCategory;
  label: string;
  description: string;
}[] = [
  {
    id: 'dieren',
    label: 'Wapendieren',
    description: 'Kracht, waakzaamheid en adeldom van karakter',
  },
  {
    id: 'natuur',
    label: 'Natuur & Land',
    description: 'Wortels, groei, landschap, zorg en bloei',
  },
  {
    id: 'ambacht',
    label: 'Zeevaart & Bouwkunst',
    description: 'Handel, vakmanschap, bruggen en water',
  },
  {
    id: 'symbolen',
    label: 'Symbolen & Kennis',
    description: 'Leiding, wetenschap, licht en traditie',
  },
];

export const CHARGES: ChargeInfo[] = [
  // DIEREN
  {
    id: 'lion',
    name: 'Leeuw',
    pluralName: 'Leeuwen',
    article: 'de',
    blazonSingular: 'een klimmende leeuw',
    blazonPlural: 'klimmende leeuwen',
    blazonCrest: 'een uitkomende leeuw',
    category: 'dieren',
    shortMeaning: 'Moed, bescherming & daadkracht',
    symbolism:
      'De klimmende leeuw is het oudste en meest geliefde wapendier van de Nederlanden en Vlaanderen. Hij belichaamt moed, waakzaamheid en vastberaden leiderschap.',
    heritages: ['bestuur', 'pionieren'],
  },
  {
    id: 'eagle',
    name: 'Adelaar',
    pluralName: 'Adelaars',
    article: 'de',
    blazonSingular: 'een adelaar',
    blazonPlural: 'adelaars',
    blazonCrest: 'een uitkomende adelaar',
    category: 'dieren',
    shortMeaning: 'Ruime blik, vrijheid & verheven geest',
    symbolism:
      'De heraldische adelaar met gespreide vleugels staat voor scherp inzicht, onafhankelijkheid en het vermogen om boven de alledaagse horizon uit te stijgen.',
    heritages: ['bestuur', 'pionieren', 'wetenschap'],
  },
  {
    id: 'swan',
    name: 'Zwaan',
    pluralName: 'Zwanen',
    article: 'de',
    blazonSingular: 'een zwemmende zwaan',
    blazonPlural: 'zwanen',
    blazonCrest: 'een uitkomende zwaan',
    category: 'dieren',
    shortMeaning: 'Gratie, trouw & kunstzinnigheid',
    symbolism:
      'De zwaan is een geliefd figuur in de Nederlandse en Vlaamse burgerlijke heraldiek en staat voor levenslange trouw, harmonie, welsprekendheid en kunstzin.',
    heritages: ['kunst', 'gastvrijheid'],
  },
  {
    id: 'stag',
    name: 'Hert',
    pluralName: 'Herten',
    article: 'het',
    blazonSingular: 'een springend hert',
    blazonPlural: 'herten',
    blazonCrest: 'een uitkomend hert',
    category: 'dieren',
    shortMeaning: 'Natuurverbondenheid, rust & vernieuwing',
    symbolism:
      'Het hert verbindt sierlijkheid met waakzame kracht. Zijn jaarlijks vernieuwende gewei symboliseert levenskracht en diepe verbondenheid met bos en heide.',
    heritages: ['landbouw', 'gastvrijheid'],
  },

  // NATUUR
  {
    id: 'oak',
    name: 'Eik',
    pluralName: 'Eiken',
    article: 'de',
    blazonSingular: 'een uitgerukte eik',
    blazonPlural: 'eiken',
    blazonCrest: 'een eikentak met eikels',
    category: 'natuur',
    shortMeaning: 'Diepe wortels, kracht & generaties',
    symbolism:
      'De eik staat voor een stevig geworteld geslacht dat stormen doorstaat en onderdak biedt aan komende generaties.',
    heritages: ['landbouw', 'gastvrijheid'],
  },
  {
    id: 'wheat',
    name: 'Korenschoof',
    pluralName: 'Korenschoven',
    article: 'de',
    blazonSingular: 'een gebonden korenschoof',
    blazonPlural: 'korenschoven',
    blazonCrest: 'een gebonden korenschoof',
    category: 'natuur',
    shortMeaning: 'Vruchtbaarheid, vlijt & verbondenheid',
    symbolism:
      'De gebonden korenschoof verbeeldt de oogst van gezamenlijke inspanning: vele halmen samen gebonden vormen welvaart, voedsel en samenhorigheid.',
    heritages: ['landbouw', 'gastvrijheid'],
  },
  {
    id: 'rose',
    name: 'Heraldische Roos',
    pluralName: 'Heraldische Rozen',
    article: 'de',
    blazonSingular: 'een vijfbladige roos',
    blazonPlural: 'vijfbladige rozen',
    blazonCrest: 'een vijfbladige roos',
    category: 'natuur',
    shortMeaning: 'Schoonheid, hoop & vertrouwen',
    symbolism:
      'De klassieke vijfbladige roos is een oeroud symbool van schoonheid, genegenheid en discrete wijsheid ("sub rosa") in de Lage Landen.',
    heritages: ['kunst', 'gastvrijheid'],
  },
  {
    id: 'peony',
    name: 'Pioen',
    pluralName: 'Pioenen',
    article: 'de',
    blazonSingular: 'een pioen',
    blazonPlural: 'pioenen',
    blazonCrest: 'een pioen',
    category: 'natuur',
    shortMeaning: 'Genezing, zorg & liefdevolle bloei',
    symbolism:
      'De pioen (Paeonia) dankt haar naam aan Paeon, de geneesheer uit de oudheid. Zij is het klassieke zinnebeeld van geneeskunde, toegewijde zorg, dienstbaarheid en warme familiebanden.',
    heritages: ['wetenschap', 'gastvrijheid'],
  },
  {
    id: 'fleur-de-lis',
    name: 'Lelie',
    pluralName: 'Lelies',
    article: 'de',
    blazonSingular: 'een lelie',
    blazonPlural: 'lelies',
    blazonCrest: 'een lelie',
    category: 'natuur',
    shortMeaning: 'Zuiverheid, verfijning & licht',
    symbolism:
      'De gestileerde heraldische lelie staat in talloze Vlaamse en Nederlandse familiewapens voor zuiverheid van bedoeling, bloei en culturele verfijning.',
    heritages: ['kunst', 'bestuur'],
  },
  {
    id: 'triple-mount',
    name: 'Drieberg',
    pluralName: 'Driebergen',
    article: 'de',
    blazonSingular: 'een drieberg',
    blazonPlural: 'driebergen',
    blazonCrest: 'een drieberg',
    category: 'natuur',
    shortMeaning: 'Standvastigheid, verheffing & heuvels',
    symbolism:
      'De drieberg (drietop) is een klassiek sprekend figuur voor berg- en heuvelnamen en staat voor onwrikbare vastheid, geduldige klim en overzicht over het dal.',
    heritages: ['landbouw', 'pionieren'],
  },

  // AMBACHT & ZEEVAART
  {
    id: 'ship',
    name: 'Zeilschip',
    pluralName: 'Zeilschepen',
    article: 'het',
    blazonSingular: 'een driemaster zeilschip',
    blazonPlural: 'zeilschepen',
    blazonCrest: 'een uitkomend zeilschip',
    category: 'ambacht',
    shortMeaning: 'Ondernemingszin, handel & avontuur',
    symbolism:
      'Het zeilschip roept de rijke maritieme en handelsgeschiedenis van Vlaanderen en Nederland op: moed om koers te zetten naar nieuwe horizonten.',
    heritages: ['zeevaart', 'pionieren'],
  },
  {
    id: 'anchor',
    name: 'Anker',
    pluralName: 'Ankers',
    article: 'het',
    blazonSingular: 'een anker',
    blazonPlural: 'ankers',
    blazonCrest: 'een staand anker',
    category: 'ambacht',
    shortMeaning: 'Hoop, houvast & veilige thuishaven',
    symbolism:
      'Het anker verbeeldt standvastigheid op woelig water, vertrouwen in de toekomst en de familie als veilige thuishaven.',
    heritages: ['zeevaart', 'gastvrijheid'],
  },
  {
    id: 'tower',
    name: 'Burchttoren',
    pluralName: 'Burchttorens',
    article: 'de',
    blazonSingular: 'een gekanteelde burchttoren',
    blazonPlural: 'gekanteelde burchttorens',
    blazonCrest: 'een gekanteelde toren',
    category: 'ambacht',
    shortMeaning: 'Bescherming, bouwkunst & bestendigheid',
    symbolism:
      'De gekanteelde toren staat voor duurzaam vakmanschap, bescherming van wat dierbaar is en een hecht fundament.',
    heritages: ['ambacht', 'bestuur'],
  },
  {
    id: 'bridge',
    name: 'Brug',
    pluralName: 'Bruggen',
    article: 'de',
    blazonSingular: 'een drieboogs brug',
    blazonPlural: 'bruggen',
    blazonCrest: 'een stenen brugboog',
    category: 'ambacht',
    shortMeaning: 'Verbinding, doortocht & verzoening',
    symbolism:
      'De stenen boogbrug verbindt oevers, mensen en generaties. In de heraldiek getuigt zij van bouwkunst, diplomatie en gastvrije openheid.',
    heritages: ['ambacht', 'gastvrijheid', 'zeevaart'],
  },
  {
    id: 'windmill',
    name: 'Windmolen',
    pluralName: 'Windmolens',
    article: 'de',
    blazonSingular: 'een windmolen',
    blazonPlural: 'windmolens',
    blazonCrest: 'vier gekruiste molenwieken',
    category: 'ambacht',
    shortMeaning: 'Vindingrijkheid, arbeid & Lage Landen',
    symbolism:
      'De windmolen is een karakteristiek symbool van de Lage Landen: het benutten van de elementen door vernuft, nijverheid en samenwerking.',
    heritages: ['ambacht', 'landbouw'],
  },

  // SYMBOLEN & KENNIS
  {
    id: 'key',
    name: 'Sleutel',
    pluralName: 'Sleutels',
    article: 'de',
    blazonSingular: 'een rechtopstaande sleutel',
    blazonPlural: 'sleutels',
    blazonCrest: 'een rechtopstaande sleutel',
    category: 'symbolen',
    shortMeaning: 'Vertrouwen, kennis & beheer',
    symbolism:
      'De sleutel staat voor het bewaren van vertrouwen, toegang tot inzicht en verantwoordelijk rentmeesterschap over huis en gemeenschap.',
    heritages: ['wetenschap', 'bestuur', 'ambacht'],
  },
  {
    id: 'star-8',
    name: 'Achtpuntige Ster',
    pluralName: 'Achtpuntige Sterren',
    article: 'de',
    blazonSingular: 'een achtpuntige ster',
    blazonPlural: 'achtpuntige sterren',
    blazonCrest: 'een achtpuntige ster',
    category: 'symbolen',
    shortMeaning: 'Koers, inzicht & helder baken',
    symbolism:
      'De achtpuntige heraldische ster dient als baken en kompas: zij verbeeldt oriëntatie, wetenschappelijke helderheid en het licht dat de weg wijst naar de toekomst.',
    heritages: ['wetenschap', 'pionieren', 'zeevaart'],
  },
  {
    id: 'crown',
    name: 'Bladerkroon',
    pluralName: 'Bladerkronen',
    article: 'de',
    blazonSingular: 'een open bladerkroon',
    blazonPlural: 'bladerkronen',
    blazonCrest: 'een open kroon',
    category: 'symbolen',
    shortMeaning: 'Waardigheid, volharding & eer',
    symbolism:
      'Als schildfiguur verbeeldt de kroon geen adellijke titel maar de bekroning van eervol werk, zelfbeheersing en verantwoordelijkheidszin.',
    heritages: ['bestuur', 'kunst'],
  },
  {
    id: 'book',
    name: 'Opengeslagen Boek',
    pluralName: 'Opengeslagen Boeken',
    article: 'het',
    blazonSingular: 'een opengeslagen boek',
    blazonPlural: 'opengeslagen boeken',
    blazonCrest: 'een opengeslagen boek',
    category: 'symbolen',
    shortMeaning: 'Geleerdheid, recht & familiegeschiedenis',
    symbolism:
      'Het opengeslagen boek staat voor wetenschap, onderwijs, rechtvaardigheid en het doorgeven van verhalen en wijsheid aan volgende generaties.',
    heritages: ['wetenschap', 'kunst'],
  },
];

export const CHARGE_MAP: Record<ChargeId, ChargeInfo> = CHARGES.reduce(
  (acc, charge) => {
    acc[charge.id] = charge;
    return acc;
  },
  {} as Record<ChargeId, ChargeInfo>
);

export function getCharge(id: ChargeId): ChargeInfo {
  return CHARGE_MAP[id] ?? CHARGE_MAP.lion;
}

export function getChargesByCategory(category: ChargeCategory): ChargeInfo[] {
  return CHARGES.filter((c) => c.category === category);
}
