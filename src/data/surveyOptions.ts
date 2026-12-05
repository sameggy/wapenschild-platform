import type {
  ChargeLayout,
  DivisionId,
  DivisionOption,
  HeritageId,
  HeritageOption,
  MottoOption,
  OrdinaryId,
  OrdinaryOption,
  OrnamentStyle,
  RegionId,
  RegionOption,
  ShieldShape,
  ShieldShapeOption,
  ValueId,
  ValueOption,
} from '@/types/heraldry';

export const REGIONS: RegionOption[] = [
  {
    id: 'kust',
    label: 'Kust & Zee',
    subtitle: 'Vlaamse Kust, Zeeland, Holland, Friesland',
    description:
      'Gevormd door getijden, zeewind en verre horizonten; klassiek verbonden met azuur en golvende lijnen.',
    defaultTincture: 'azuur',
    secondaryTincture: 'zilver',
    suggestedOrdinary: 'fess-wavy',
    suggestedCharge: 'ship',
  },
  {
    id: 'rivieren',
    label: 'Rivieren & Polders',
    subtitle: 'Schelde, Maas, Rijn, Waal & polderland',
    description:
      'Vruchtbare dijken, veerponten en waterbouwkunst; weerspiegeld in golvende dwarsbalken en bruggen.',
    defaultTincture: 'azuur',
    secondaryTincture: 'goud',
    suggestedOrdinary: 'fess-wavy',
    suggestedCharge: 'bridge',
  },
  {
    id: 'bos',
    label: 'Bos, Kempen & Veluwe',
    subtitle: 'Kempen, Zoniënwoud, Veluwe, Drenthe',
    description:
      'Diepgeworteld in eikenbossen, heide en stille akkers; traditioneel geassocieerd met sinopel en natuurfiguren.',
    defaultTincture: 'sinopel',
    secondaryTincture: 'goud',
    suggestedOrdinary: 'chevron',
    suggestedCharge: 'oak',
  },
  {
    id: 'heuvels',
    label: 'Heuvels & Grensland',
    subtitle: 'Vlaamse Ardennen, Hageland, Limburg, Ardennen',
    description:
      'Glooiende heuvelruggen, holle wegen en steengroeven; klassiek gekenmerkt door sabel, keel en de drieberg.',
    defaultTincture: 'sabel',
    secondaryTincture: 'goud',
    suggestedOrdinary: 'chevron',
    suggestedCharge: 'triple-mount',
  },
  {
    id: 'handelsstad',
    label: 'Historische Handelsstad',
    subtitle: 'Antwerpen, Brugge, Gent, Amsterdam, Utrecht, Leuven',
    description:
      'Gilden, belforten, schepenhuizen en vrije burgerij; fier uitgedrukt in keel, goud en stedelijke tekens.',
    defaultTincture: 'keel',
    secondaryTincture: 'goud',
    suggestedOrdinary: 'chief',
    suggestedCharge: 'tower',
  },
  {
    id: 'internationaal',
    label: 'Internationaal / Meerdere streken',
    subtitle: 'Verbonden over grenzen en generaties heen',
    description:
      'Een familiegeschiedenis die verschillende landen of windstreken verbindt, vaak weerspiegeld in een ster of gevierendeeld schild.',
    defaultTincture: 'purper',
    secondaryTincture: 'goud',
    suggestedOrdinary: 'bend',
    suggestedCharge: 'star-8',
  },
];

export const HERITAGES: HeritageOption[] = [
  {
    id: 'zeevaart',
    label: 'Zeevaart & Handel',
    subtitle: 'Scheepvaart, koopmanschap & havenleven',
    description:
      'Ondernemers, schippers en kooplieden die over water en langs handelsroutes welvaart bouwden.',
    suggestedOrdinary: 'fess-wavy',
    suggestedCharges: ['ship', 'anchor', 'star-8'],
  },
  {
    id: 'landbouw',
    label: 'Landbouw & Natuur',
    subtitle: 'Akkerbouw, bosbeheer & buitenleven',
    description:
      'Generaties die het land bewerkten, zorgden voor oogst en in harmonie met de seizoenen leefden.',
    suggestedOrdinary: 'none',
    suggestedDivision: 'per-fess',
    suggestedCharges: ['wheat', 'oak', 'stag', 'windmill'],
  },
  {
    id: 'ambacht',
    label: 'Ambacht & Bouwkunst',
    subtitle: 'Bouwers, smeden, molenaars & makers',
    description:
      'Vakmanschap met hoofd en handen: de heraldische keper symboliseert van oudsher de dakspant van het ambacht.',
    suggestedOrdinary: 'chevron',
    suggestedCharges: ['tower', 'bridge', 'windmill', 'key'],
  },
  {
    id: 'wetenschap',
    label: 'Wetenschap, Recht & Onderwijs',
    subtitle: 'Studie, geneeskunde, rechtspraak & kennis',
    description:
      'Denkers, leraren en onderzoekers die waarheid, recht en kennis doorgaven aan nieuwe generaties.',
    suggestedOrdinary: 'pale',
    suggestedCharges: ['book', 'key', 'star-8', 'eagle'],
  },
  {
    id: 'bestuur',
    label: 'Bestuur & Bescherming',
    subtitle: 'Gemeenschapsdienst, leiderschap & verantwoordelijkheid',
    description:
      'Hoeders van het algemeen belang, schepenen, bestuurders en beschermers van familie en stad.',
    suggestedOrdinary: 'chief',
    suggestedCharges: ['lion', 'eagle', 'tower', 'crown'],
  },
  {
    id: 'kunst',
    label: 'Kunst, Muziek & Verhalen',
    subtitle: 'Verbeelding, literatuur & schoonheid',
    description:
      'Scheppers van schoonheid, muziek en kronieken die de geest van de familie levend houden.',
    suggestedOrdinary: 'bend',
    suggestedCharges: ['swan', 'rose', 'fleur-de-lis', 'book'],
  },
  {
    id: 'pionieren',
    label: 'Reizen & Pionieren',
    subtitle: 'Ontdekkers, vernieuwers & nieuwe wegen',
    description:
      'Moedige vernieuwers die buiten gebaande paden traden en nieuwe horizonten openden.',
    suggestedOrdinary: 'bend',
    suggestedDivision: 'per-bend',
    suggestedCharges: ['star-8', 'ship', 'eagle', 'triple-mount'],
  },
  {
    id: 'gastvrijheid',
    label: 'Gezin & Gastvrijheid',
    subtitle: 'Warmte, samenhorigheid & open huis',
    description:
      'Een thuis waar tafel en hart openstaan en familiewortels zorgvuldig worden gekoesterd.',
    suggestedOrdinary: 'chevron',
    suggestedCharges: ['oak', 'rose', 'bridge', 'swan'],
  },
];

export const VALUES: ValueOption[] = [
  {
    id: 'moed',
    label: 'Moed & Kracht',
    subtitle: 'Keel (Rood)',
    description: 'Daadkracht, vastberadenheid en opkomen voor wat rechtvaardig is.',
    tincture: 'keel',
  },
  {
    id: 'trouw',
    label: 'Trouw & Wijsheid',
    subtitle: 'Azuur (Blauw)',
    description: 'Betrouwbaarheid, bezonnen oordeel en duurzame verbondenheid.',
    tincture: 'azuur',
  },
  {
    id: 'groei',
    label: 'Groei, Hoop & Vrijheid',
    subtitle: 'Sinopel (Groen)',
    description: 'Levenskracht, vernieuwing en openheid voor de toekomst.',
    tincture: 'sinopel',
  },
  {
    id: 'standvastigheid',
    label: 'Standvastigheid & Diepgang',
    subtitle: 'Sabel (Zwart)',
    description: 'Volharding, nuchterheid en een rustige innerlijke kracht.',
    tincture: 'sabel',
  },
  {
    id: 'waardigheid',
    label: 'Waardigheid & Visie',
    subtitle: 'Purper (Paars)',
    description: 'Ruime blik, diplomatie en zelfstandigheid van geest.',
    tincture: 'purper',
  },
  {
    id: 'edelmoedigheid',
    label: 'Edelmoedigheid & Licht',
    subtitle: 'Goud (Metaal)',
    description: 'Vrijgevigheid, warmte en het doorgeven van wijsheid.',
    tincture: 'goud',
  },
  {
    id: 'zuiverheid',
    label: 'Zuiverheid & Oprechtheid',
    subtitle: 'Zilver (Metaal)',
    description: 'Eerlijkheid, helderheid en vrede in woord en daad.',
    tincture: 'zilver',
  },
];

export const SHIELD_SHAPES: ShieldShapeOption[] = [
  {
    id: 'spanish',
    label: 'Spaans Schild',
    subtitle: 'Afgeronde onderzijde — standaard in NL & Vlaanderen',
    description:
      'De klassieke, evenwichtige schildvorm met ronde schildvoet; meest gebruikt door de Vlaamse Heraldische Raad en het CBG.',
    blazonLabel: 'een Spaans schild',
  },
  {
    id: 'french',
    label: 'Frans Schild',
    subtitle: 'Accoladevormige punt — elegant 17e–18e eeuws',
    description:
      'Herkenbaar aan de sierlijke spitse accolade aan de onderzijde, geliefd in klassieke wapenboeken.',
    blazonLabel: 'een Frans schild',
  },
  {
    id: 'english',
    label: 'Engels / Strijkschild',
    subtitle: 'Middeleeuws driehoekig toernooischild',
    description:
      'Krachtige, sobere gotische lijnvoering uit de vroege riddertijd met spitse schildvoet.',
    blazonLabel: 'een vroegmiddeleeuws strijkschild',
  },
  {
    id: 'lozenge',
    label: 'Ruitschild',
    subtitle: 'Traditionele ruitvorm — verfijnd en tijdloos',
    description:
      'Historische geometrische ruitvorm, in de heraldiek van oudsher verbonden met persoonlijke en vrouwelijke wapens.',
    blazonLabel: 'een ruitschild',
  },
];

export const DIVISIONS: DivisionOption[] = [
  {
    id: 'plain',
    label: 'Effen veld',
    subtitle: 'Eén hoofdtinctuur — krachtig en tijdloos',
    description:
      'Het meest oorspronkelijke en best leesbare schild: één heldere achtergrond waarop de wapenfiguur voluit spreekt.',
    usesSecondaryColor: false,
    blazonPrefix: '',
  },
  {
    id: 'per-pale',
    label: 'Gedeeld',
    subtitle: 'Verticaal in twee helften gesplitst',
    description:
      'Verbindt twee tradities, families of kernwaarden zij aan zij in een harmonieuze verticale deling.',
    usesSecondaryColor: true,
    blazonPrefix: 'Gedeeld van',
  },
  {
    id: 'per-fess',
    label: 'Doorsneden',
    subtitle: 'Horizontaal in boven- en onderhelft',
    description:
      'Roept land en lucht of boven- en benedenloop op; biedt een rustige horizontale balans.',
    usesSecondaryColor: true,
    blazonPrefix: 'Doorsneden van',
  },
  {
    id: 'quarterly',
    label: 'Gevierendeeld',
    subtitle: 'Vier afwisselende kwartieren',
    description:
      'Statige vierdeling die traditiegetrouw meerdere stamlinies, streken of eigenschappen samenbrengt.',
    usesSecondaryColor: true,
    blazonPrefix: 'Gevierendeeld van',
  },
  {
    id: 'per-bend',
    label: 'Geschuind',
    subtitle: 'Diagonale deling van rechtsboven naar linksonder',
    description:
      'Dynamische schuine schildverdeling die beweging, reislust en vooruitgang suggereert.',
    usesSecondaryColor: true,
    blazonPrefix: 'Geschuind van',
  },
  {
    id: 'per-chevron',
    label: 'Kepersgewijs doorsneden',
    subtitle: 'Dakvormige verdeling met krachtige punt',
    description:
      'Verbeeldt bescherming, een hecht dak boven het hoofd en opwaartse gerichtheid.',
    usesSecondaryColor: true,
    blazonPrefix: 'Kepersgewijs doorsneden van',
  },
];

export const ORDINARIES: OrdinaryOption[] = [
  {
    id: 'none',
    label: 'Geen herautstuk',
    subtitle: 'Vrij veld rond de hoofdfiguur',
    description: 'Alle aandacht gaat naar het veld en de centrale wapenfiguur.',
    symbolism: 'Eenvoud en onmiddellijke herkenbaarheid.',
    blazonNoun: '',
  },
  {
    id: 'fess',
    label: 'Dwarsbalk',
    subtitle: 'Horizontale ereband over het midden',
    description:
      'Een krachtige horizontale balk door het hart van het schild, symbool van draagkracht en evenwicht.',
    symbolism: 'De dwarsbalk staat voor standvastigheid, eer en bescherming.',
    blazonNoun: 'een dwarsbalk',
  },
  {
    id: 'fess-wavy',
    label: 'Golvende dwarsbalk',
    subtitle: 'Heraldische rivier- of zeeband',
    description:
      'Een golvende horizontale balk die in de Lage Landen bij uitstek rivieren, kanalen en de zee verbeeldt.',
    symbolism: 'De golvende dwarsbalk verwijst naar water, scheepvaart en rivierland.',
    blazonNoun: 'een golvende dwarsbalk',
  },
  {
    id: 'pale',
    label: 'Paal',
    subtitle: 'Verticale erebalk door het midden',
    description:
      'Een rechte verticale baan in het midden van het schild, teken van rechtlijnigheid en steunpilaar.',
    symbolism: 'De paal symboliseert oprechtheid, rechtvaardigheid en steun.',
    blazonNoun: 'een paal',
  },
  {
    id: 'chevron',
    label: 'Keper',
    subtitle: 'Dakspantvormige balk — ambacht & huis',
    description:
      'Een omgekeerde V-balk die traditioneel de dakspant van een huis of werkplaats voorstelt.',
    symbolism: 'De keper verbeeldt bouwkunst, bescherming van het huis en trouwe volharding.',
    blazonNoun: 'een keper',
  },
  {
    id: 'bend',
    label: 'Schuinbalk',
    subtitle: 'Diagonale ereband van rechtsboven naar linksonder',
    description:
      'Een schuine band geïnspireerd op de schouderriem van het schild; krachtig en dynamisch.',
    symbolism: 'De schuinbalk duidt op ondernemingszin, bescherming en koersvastheid.',
    blazonNoun: 'een schuinbalk',
  },
  {
    id: 'cross',
    label: 'Kruis',
    subtitle: 'Recht doorlopend heraldisch kruis',
    description:
      'Een eeuwenoud geometrisch hoofdteken dat alle vier windstreken van het schild samenbindt.',
    symbolism: 'Het kruis staat voor bezieling, offerbereidheid en richting in het leven.',
    blazonNoun: 'een kruis',
  },
  {
    id: 'chief',
    label: 'Schildhoofd',
    subtitle: 'Ereband over het bovenste derde deel',
    description:
      'Een voorname band bovenaan het schild, ideaal als rustpunt voor kleine begeleidende figuren of als eerbewijs.',
    symbolism: 'Het schildhoofd verbeeldt beleid, wijsheid en een helder overzicht.',
    blazonNoun: 'een schildhoofd',
  },
];

export const CHARGE_LAYOUTS: {
  id: ChargeLayout;
  label: string;
  description: string;
}[] = [
  {
    id: 'single',
    label: 'Enkel hoofdsymbool',
    description: 'Eén krachtige centrale figuur — maximaal leesbaar op afstand.',
  },
  {
    id: 'three-2-1',
    label: 'Drie figuren (2 en 1)',
    description: 'Klassieke Vlaams-Nederlandse triade: twee boven en één onder.',
  },
  {
    id: 'in-chief-two',
    label: 'Hoofdsymbool met twee in het hoofd',
    description: 'Hoofdfiguur onderaan, begeleid door twee kleinere symbolen bovenin.',
  },
  {
    id: 'with-ordinary',
    label: 'Verweven met herautstuk',
    description: 'Figuren harmonisch geplaatst op of langs het gekozen herautstuk.',
  },
];

export const ORNAMENT_STYLES: {
  id: OrnamentStyle;
  label: string;
  subtitle: string;
  description: string;
}[] = [
  {
    id: 'none',
    label: 'Alleen wapenschild',
    subtitle: 'Strak & eigentijds',
    description:
      'Het zuivere wapenschild zonder helm of dekkleden — ideaal voor zegels, briefhoofden en moderne toepassingen.',
  },
  {
    id: 'helmet',
    label: 'Schild met helm & dekkleden',
    subtitle: 'Klassiek burgerlijk wapen',
    description:
      'Gesloten stalen steekhelm met wrong en vloeiende dekkleden in de hoofdkleuren van het schild.',
  },
  {
    id: 'full',
    label: 'Volledig familiewapen',
    subtitle: 'Helm, dekkleden, helmteken & devieslint',
    description:
      'De complete heraldische uitvoering met steekhelm, wrong, dekkleden, uitkomend helmteken en wapenspreuk.',
  },
];

export const CURATED_MOTTOS: MottoOption[] = [
  {
    id: 'standvastig-in-trouw',
    text: 'Standvastig in Trouw',
    translation: 'Standvastig in Trouw',
    language: 'nl',
    meaning: 'Onwankelbare loyaliteit aan familie en overtuiging.',
    themes: ['trouw', 'standvastigheid'],
  },
  {
    id: 'met-moed-en-beleid',
    text: 'Met Moed en Beleid',
    translation: 'Met Moed en Beleid',
    language: 'nl',
    meaning: 'Daadkracht verbonden met wijs en doordacht handelen.',
    themes: ['moed', 'trouw'],
  },
  {
    id: 'diepe-wortels-hoge-kruin',
    text: 'Diepe Wortels, Hoge Kruin',
    translation: 'Diepe Wortels, Hoge Kruin',
    language: 'nl',
    meaning: 'Groeien naar de toekomst vanuit eerbied voor de voorouders.',
    themes: ['groei', 'standvastigheid'],
  },
  {
    id: 'eendracht-geeft-kracht',
    text: 'Eendracht Geeft Kracht',
    translation: 'Eendracht Geeft Kracht',
    language: 'nl',
    meaning: 'Samenhorigheid als blijvend fundament van het geslacht.',
    themes: ['moed', 'edelmoedigheid'],
  },
  {
    id: 'helder-van-geest-vast-van-hand',
    text: 'Helder van Geest, Vast van Hand',
    translation: 'Helder van Geest, Vast van Hand',
    language: 'nl',
    meaning: 'Helder inzicht gekoppeld aan betrouwbaar vakmanschap.',
    themes: ['zuiverheid', 'standvastigheid'],
  },
  {
    id: 'door-arbeid-en-trouw',
    text: 'Door Arbeid en Trouw',
    translation: 'Door Arbeid en Trouw',
    language: 'nl',
    meaning: 'Vlijt, eerlijk werk en trouw aan elkaar.',
    themes: ['standvastigheid', 'trouw'],
  },
  {
    id: 'over-water-en-tijd',
    text: 'Over Water en Tijd',
    translation: 'Over Water en Tijd',
    language: 'nl',
    meaning: 'Bestendig blijven in veranderende getijden en generaties.',
    themes: ['trouw', 'groei'],
  },
  {
    id: 'in-eer-en-eenvoud',
    text: 'In Eer en Eenvoud',
    translation: 'In Eer en Eenvoud',
    language: 'nl',
    meaning: 'Oprechte waardigheid zonder uiterlijk vertoon.',
    themes: ['zuiverheid', 'waardigheid'],
  },
  {
    id: 'wij-bouwen-bruggen',
    text: 'Wij Bouwen Bruggen',
    translation: 'Wij Bouwen Bruggen',
    language: 'nl',
    meaning: 'Verbinding leggen tussen mensen, streken en generaties.',
    themes: ['edelmoedigheid', 'groei'],
  },
  {
    id: 'fortiter-et-fideliter',
    text: 'Fortiter et Fideliter',
    translation: 'Moedig en Trouw',
    language: 'la',
    meaning: 'Klassiek devies voor kracht gekoppeld aan blijvende trouw.',
    themes: ['moed', 'trouw'],
  },
  {
    id: 'per-aspera-ad-astra',
    text: 'Per Aspera ad Astra',
    translation: 'Langs Ruwe Wegen naar de Sterren',
    language: 'la',
    meaning: 'Door volharding en moed het hoogste bereiken.',
    themes: ['moed', 'standvastigheid'],
  },
  {
    id: 'virtute-et-labore',
    text: 'Virtute et Labore',
    translation: 'Door Deugd en Arbeid',
    language: 'la',
    meaning: 'Eervol karakter en nijvere inzet.',
    themes: ['standvastigheid', 'edelmoedigheid'],
  },
  {
    id: 'semper-fidelis',
    text: 'Semper Fidelis',
    translation: 'Altijd Trouw',
    language: 'la',
    meaning: 'Onveranderlijke trouw aan familie en woord.',
    themes: ['trouw', 'zuiverheid'],
  },
  {
    id: 'sapientia-et-constantia',
    text: 'Sapientia et Constantia',
    translation: 'Wijsheid en Standvastigheid',
    language: 'la',
    meaning: 'Bezonnen kennis ondersteund door volharding.',
    themes: ['trouw', 'standvastigheid'],
  },
  {
    id: 'crescit-sub-pondere-virtus',
    text: 'Crescit sub Pondere Virtus',
    translation: 'Deugd Groeit onder Beproeving',
    language: 'la',
    meaning: 'Tegenspoed maakt de wortels van de familie sterker.',
    themes: ['groei', 'moed'],
  },
  {
    id: 'lux-in-tenebris',
    text: 'Lux in Tenebris',
    translation: 'Licht in de Duisternis',
    language: 'la',
    meaning: 'Hoop, helderheid en richting in moeilijke tijden.',
    themes: ['edelmoedigheid', 'zuiverheid'],
  },
  {
    id: 'concordia-parvae-res-crescunt',
    text: 'Concordia Res Parvae Crescunt',
    translation: 'Door Eendracht Groeien Kleine Dingen',
    language: 'la',
    meaning: 'Historisch devies uit de Lage Landen over samenhorigheid.',
    themes: ['groei', 'edelmoedigheid'],
  },
  {
    id: 'veritas-et-honestas',
    text: 'Veritas et Honestas',
    translation: 'Waarheid en Eerbaarheid',
    language: 'la',
    meaning: 'Leven in oprechtheid, rechtvaardigheid en waardigheid.',
    themes: ['zuiverheid', 'waardigheid'],
  },
];

export function getRegion(id: RegionId): RegionOption {
  return REGIONS.find((r) => r.id === id) ?? REGIONS[0];
}

export function getHeritage(id: HeritageId): HeritageOption {
  return HERITAGES.find((h) => h.id === id) ?? HERITAGES[0];
}

export function getValue(id: ValueId): ValueOption {
  return VALUES.find((v) => v.id === id) ?? VALUES[0];
}

export function getShieldShape(id: ShieldShape): ShieldShapeOption {
  return SHIELD_SHAPES.find((s) => s.id === id) ?? SHIELD_SHAPES[0];
}

export function getDivision(id: DivisionId): DivisionOption {
  return DIVISIONS.find((d) => d.id === id) ?? DIVISIONS[0];
}

export function getOrdinary(id: OrdinaryId): OrdinaryOption {
  return ORDINARIES.find((o) => o.id === id) ?? ORDINARIES[0];
}

export function getMottoById(id: string): MottoOption | undefined {
  return CURATED_MOTTOS.find((m) => m.id === id);
}

export function getMottosForValues(values: ValueId[]): MottoOption[] {
  if (values.length === 0) return CURATED_MOTTOS;
  const scored = CURATED_MOTTOS.map((motto) => ({
    motto,
    score: motto.themes.filter((t) => values.includes(t)).length,
  }));
  scored.sort((a, b) => b.score - a.score);
  return scored.map((s) => s.motto);
}
