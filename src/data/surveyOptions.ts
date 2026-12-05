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

export const VALUES: ValueOption[] = [
  {
    id: 'dienstbaarheid',
    label: 'Dienstbaarheid',
    subtitle: 'Zorg, toewijding & nabijheid',
    description:
      'Erbij zijn voor anderen, zorg dragen en kracht putten uit wat men voor de gemeenschap betekent.',
    tincture: 'zilver',
    suggestedCharges: ['peony', 'bridge', 'anchor'],
  },
  {
    id: 'standvastigheid',
    label: 'Standvastigheid',
    subtitle: 'Trouw, volharding & vast fundament',
    description:
      'Koers houden in veranderende tijden, geduldig bouwen en trouw blijven aan wie men is.',
    tincture: 'azuur',
    suggestedCharges: ['triple-mount', 'tower', 'oak'],
  },
  {
    id: 'wijsheid',
    label: 'Wijsheid',
    subtitle: 'Inzicht, onderzoek & bezonnen oordeel',
    description:
      'Nieuwsgierigheid, helder denken en het doorgeven van kennis aan volgende generaties.',
    tincture: 'goud',
    suggestedCharges: ['star-8', 'book', 'key'],
  },
  {
    id: 'bescheidenheid',
    label: 'Bescheidenheid',
    subtitle: 'Eenvoud, oprechtheid & stille waardigheid',
    description:
      'Grootheid zonder uiterlijk vertoon: spreken door daden in plaats van grote woorden.',
    tincture: 'zilver',
    suggestedCharges: ['peony', 'rose', 'wheat'],
  },
  {
    id: 'verbondenheid',
    label: 'Verbondenheid',
    subtitle: 'Familieband, warmte & bruggen slaan',
    description:
      'Generaties samenbrengen, een warm thuis bieden en mensen over grenzen heen verbinden.',
    tincture: 'azuur',
    suggestedCharges: ['bridge', 'wheat', 'oak'],
  },
  {
    id: 'moed',
    label: 'Moed',
    subtitle: 'Daadkracht, bescherming & initiatief',
    description:
      'Durven opstaan voor wat rechtvaardig is en nieuwe wegen inslaan wanneer het erop aankomt.',
    tincture: 'keel',
    suggestedCharges: ['lion', 'eagle', 'ship'],
  },
  {
    id: 'creativiteit',
    label: 'Creativiteit',
    subtitle: 'Verbeelding, vakmanschap & vernieuwing',
    description:
      'Schoonheid, vindingrijkheid en het vermogen om met hoofd en handen iets blijvends te scheppen.',
    tincture: 'purper',
    suggestedCharges: ['swan', 'fleur-de-lis', 'star-8'],
  },
  {
    id: 'vrijheid',
    label: 'Vrijheid',
    subtitle: 'Ruime blik, onafhankelijkheid & open horizon',
    description:
      'Zelfstandigheid van geest, liefde voor de natuur en de moed om het eigen pad te kiezen.',
    tincture: 'sinopel',
    suggestedCharges: ['eagle', 'ship', 'stag'],
  },
  {
    id: 'integriteit',
    label: 'Integriteit',
    subtitle: 'Eerlijkheid, rechtvaardigheid & woord houden',
    description:
      'Een rechte rug, oprechte keuzes en verantwoordelijkheid nemen voor elke generatie na ons.',
    tincture: 'sabel',
    suggestedCharges: ['key', 'book', 'crown'],
  },
];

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
      'Glooiende heuvelruggen, holle wegen en steengroeven; klassiek gekenmerkt door azuur, sabel en de drieberg.',
    defaultTincture: 'azuur',
    secondaryTincture: 'zilver',
    suggestedOrdinary: 'chevron',
    suggestedCharge: 'triple-mount',
  },
  {
    id: 'handelsstad',
    label: 'Historische Handelsstad',
    subtitle: 'Antwerpen, Brugge, Gent, Amsterdam, Utrecht, Leuven',
    description:
      'Gilden, universiteiten, belforten en vrije burgerij; fier uitgedrukt in azuur, keel en goud.',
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
    defaultTincture: 'azuur',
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
    label: 'Wetenschap, Zorg & Onderwijs',
    subtitle: 'Studie, geneeskunde, rechtspraak & kennis',
    description:
      'Denkers, artsen, leraren en onderzoekers die zorg, recht en kennis doorgaven aan nieuwe generaties.',
    suggestedOrdinary: 'pale',
    suggestedCharges: ['peony', 'star-8', 'book', 'key'],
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
    suggestedCharges: ['oak', 'peony', 'bridge', 'swan'],
  },
];

export const SHIELD_SHAPES: ShieldShapeOption[] = [
  {
    id: 'french',
    label: 'Frans Schild',
    subtitle: 'Klassieke accoladepunt — elegant Vlaams & Nederlands',
    description:
      'Herkenbaar aan de strakke bovenrand en subtiele spitse punt onderaan; tijdloos in klassieke wapenboeken.',
    blazonLabel: 'een Frans schild',
  },
  {
    id: 'spanish',
    label: 'Spaans Schild',
    subtitle: 'Afgeronde onderzijde — standaard in NL & Vlaanderen',
    description:
      'De klassieke, evenwichtige schildvorm met ronde schildvoet; veelgebruikt door de Vlaamse Heraldische Raad en het CBG.',
    blazonLabel: 'een Spaans schild',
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
    id: 'chief-triad',
    label: 'Hoofdfiguur met schildhoofd-triade',
    description:
      'Krachtige hoofdfiguur onderaan met een subtiel schildhoofd van twee flankerende symbolen rond één centraal teken.',
  },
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
      'De complete heraldische uitvoering met steekhelm, wrong, dekkleden, helmteken en wapenspreuk.',
  },
];

/** Curated personal Dutch mottos (with optional Latin) kept for Studio quick-picks */
export const CURATED_MOTTOS: MottoOption[] = [
  {
    id: 'door-anderen-op-te-tillen',
    text: 'Door anderen op te tillen, stijgen wij',
    translation: 'Levando Alios Ascendimus',
    language: 'nl',
    meaning: 'Ware verheffing ontstaat door dienstbaarheid, bescheidenheid en verbondenheid.',
    themes: ['dienstbaarheid', 'bescheidenheid', 'verbondenheid'],
  },
  {
    id: 'helder-van-geest-vast-van-hand',
    text: 'Helder van geest, vast van hand',
    translation: 'Mente Clara, Manu Firma',
    language: 'nl',
    meaning: 'Helder inzicht gekoppeld aan betrouwbaar vakmanschap.',
    themes: ['wijsheid', 'standvastigheid', 'integriteit'],
  },
  {
    id: 'diepe-wortels-open-horizon',
    text: 'Diepe wortels, open horizon',
    translation: 'Radices Profundae, Horizon Apertus',
    language: 'nl',
    meaning: 'Groeien naar de toekomst vanuit eerbied voor afkomst en natuur.',
    themes: ['vrijheid', 'standvastigheid', 'verbondenheid'],
  },
  {
    id: 'koersvast-door-elke-stroming',
    text: 'Koersvast door elke stroming',
    translation: 'Per Undas Constantes',
    language: 'nl',
    meaning: 'Standvastigheid en moed wanneer tijden en getijden keren.',
    themes: ['moed', 'standvastigheid', 'vrijheid'],
  },
  {
    id: 'in-eenvoud-en-trouw',
    text: 'In eenvoud en trouw',
    translation: 'Simplicitate et Fide',
    language: 'nl',
    meaning: 'Oprechte waardigheid zonder uiterlijk vertoon.',
    themes: ['bescheidenheid', 'integriteit'],
  },
  {
    id: 'wij-bouwen-bruggen-tussen-generaties',
    text: 'Wij bouwen bruggen tussen generaties',
    translation: 'Pontes Inter Aetates',
    language: 'nl',
    meaning: 'Verbinding leggen tussen mensen, streken en tijdperken.',
    themes: ['verbondenheid', 'dienstbaarheid'],
  },
  {
    id: 'met-open-oog-en-warme-hand',
    text: 'Met open oog en warme hand',
    translation: 'Oculo Aperto, Manu Benigna',
    language: 'nl',
    meaning: 'Aandachtige wijsheid verbonden met zorgzame daadkracht.',
    themes: ['wijsheid', 'dienstbaarheid', 'creativiteit'],
  },
  {
    id: 'levando-alios-ascendimus',
    text: 'Levando Alios Ascendimus',
    translation: 'Door anderen op te tillen, stijgen wij',
    language: 'la',
    meaning: 'Door anderen te verheffen, groeien wij zelf.',
    themes: ['dienstbaarheid', 'bescheidenheid', 'verbondenheid'],
  },
  {
    id: 'mente-clara-manu-firma',
    text: 'Mente Clara, Manu Firma',
    translation: 'Helder van geest, vast van hand',
    language: 'la',
    meaning: 'Helder denken en standvastig vakmanschap.',
    themes: ['wijsheid', 'standvastigheid', 'integriteit'],
  },
  {
    id: 'per-undas-constantes',
    text: 'Per Undas Constantes',
    translation: 'Koersvast door elke stroming',
    language: 'la',
    meaning: 'Rustige standvastigheid in beweging en verandering.',
    themes: ['moed', 'standvastigheid', 'vrijheid'],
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
