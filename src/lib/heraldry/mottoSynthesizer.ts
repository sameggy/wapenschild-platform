import type {
  ContextAnalysis,
  ContextDomainId,
  EtymologyAnalysis,
  MottoPillar,
  MottoSuggestion,
  SurveyAnswers,
  ValueId,
} from '@/types/heraldry';
import { getValue } from '@/data/surveyOptions';
import { analyzePersonalContext } from './contextAnalyzer';
import { analyzeSurnameEtymology } from './etymology';

export type MottoLocale = 'nl' | 'en';

export interface SynthesizeMottosOptions {
  count?: number;
  locale?: MottoLocale;
  excludeMottos?: string[];
  seed?: number;
  existingEtymology?: EtymologyAnalysis;
  existingContext?: ContextAnalysis;
}

export interface LocalizedMottoSuggestion extends MottoSuggestion {
  english: string;
  text: string;
}

type ImageryBucket =
  | 'berg'
  | 'water'
  | 'natuur'
  | 'bouwkunst'
  | 'zorg'
  | 'wetenschap'
  | 'kunst'
  | 'bestuur'
  | 'algemeen';

interface MottoTemplate {
  id: string;
  dutch: string;
  english: string;
  latin: string;
  rationaleNl: string;
  rationaleEn: string;
  imagery: ImageryBucket[];
  values: ValueId[];
  pillarsNl: [MottoPillar, MottoPillar, MottoPillar];
  pillarsEn: [MottoPillar, MottoPillar, MottoPillar];
}

const MOTTO_LIBRARY: MottoTemplate[] = [
  {
    id: 'door-anderen-op-te-tillen',
    dutch: 'Door anderen op te tillen, stijgen wij',
    english: 'By lifting others, we rise',
    latin: 'Levando Alios Ascendimus',
    rationaleNl:
      'Verbindt de stijgende lijn van de berg met een levenshouding waarin ware grootheid ontstaat door anderen vooruit te helpen.',
    rationaleEn:
      'Unites the ascent of a mountain with a quiet philosophy in which true stature is reached by elevating others.',
    imagery: ['berg', 'zorg', 'algemeen'],
    values: ['dienstbaarheid', 'bescheidenheid', 'verbondenheid'],
    pillarsNl: [
      {
        title: 'Dienstbaarheid',
        description:
          'Ware verheffing begint bij de zorg voor wie op onze weg komt; niet het eigen gelijk staat centraal, maar het welzijn van de ander.',
      },
      {
        title: 'Bescheidenheid',
        description:
          'Stille daadkracht weegt zwaarder dan uiterlijk vertoon — wie anderen ruimte geeft, groeit in waardigheid.',
      },
      {
        title: 'Verbondenheid',
        description:
          'Geen enkele top wordt alleen bereikt; generaties dragen elkaar omhoog in vertrouwen en nabijheid.',
      },
    ],
    pillarsEn: [
      {
        title: 'Service',
        description:
          'True elevation begins with caring for those along our path; the well-being of others stands above self-importance.',
      },
      {
        title: 'Humility',
        description:
          'Quiet resolve outweighs outward display — those who make room for others grow in lasting dignity.',
      },
      {
        title: 'Fellowship',
        description:
          'No summit is reached alone; generations carry one another upward in trust and closeness.',
      },
    ],
  },
  {
    id: 'hoog-van-blik-dicht-bij-de-mens',
    dutch: 'Hoog van blik, dicht bij de mens',
    english: 'Lofty in vision, close to people',
    latin: 'Alte Spectantes, Homini Proximi',
    rationaleNl:
      'Koppelt overzicht en heldere ambitie aan warme nabijheid — passend bij zowel een bergnaam als zorg of onderwijs.',
    rationaleEn:
      'Pairs far-sighted perspective with human warmth — fitting for mountain lineages, medicine, or teaching.',
    imagery: ['berg', 'zorg', 'wetenschap'],
    values: ['wijsheid', 'dienstbaarheid', 'bescheidenheid'],
    pillarsNl: [
      {
        title: 'Helder Overzicht',
        description:
          'Vooruitkijken met rust en inzicht, zonder het grotere geheel of de volgende generatie uit het oog te verliezen.',
      },
      {
        title: 'Nabijheid',
        description:
          'Kennis en talent krijgen pas betekenis wanneer zij ten dienste staan van mensen van vlees en bloed.',
      },
      {
        title: 'Evenwicht',
        description:
          'Ambitie en zachtheid sluiten elkaar niet uit, maar versterken elkaar in een gedragen levenshouding.',
      },
    ],
    pillarsEn: [
      {
        title: 'Clear Perspective',
        description:
          'Looking ahead with calm insight while keeping the wider horizon and future generations in view.',
      },
      {
        title: 'Human Closeness',
        description:
          'Knowledge and gift find their true worth only when placed at the service of real people.',
      },
      {
        title: 'Measure',
        description:
          'Ambition and gentleness do not compete; together they shape a grounded way of living.',
      },
    ],
  },
  {
    id: 'vast-op-de-rots-open-naar-het-licht',
    dutch: 'Vast op de rots, open naar het licht',
    english: 'Firm on the rock, open to the light',
    latin: 'In Petra Firmi, Ad Lucem Aperti',
    rationaleNl:
      'Spreekt van een onwankelbaar fundament gecombineerd met nieuwsgierigheid, hoop en geestelijke openheid.',
    rationaleEn:
      'Balances an unshakeable foundation with curiosity, intellectual clarity, and spiritual openness.',
    imagery: ['berg', 'bouwkunst', 'wetenschap'],
    values: ['standvastigheid', 'wijsheid', 'integriteit'],
    pillarsNl: [
      {
        title: 'Standvastigheid',
        description:
          'Trouw blijven aan de eigen kernwaarden, ook wanneer de omstandigheden om ons heen veranderen.',
      },
      {
        title: 'Openheid',
        description:
          'Blijven leren, luisteren en nieuwe inzichten verwelkomen zonder de eigen wortels te vergeten.',
      },
      {
        title: 'Integriteit',
        description:
          'Een helder geweten en een recht woord vormen het fundament waarop anderen mogen bouwen.',
      },
    ],
    pillarsEn: [
      {
        title: 'Steadfastness',
        description:
          'Remaining anchored in core principles even as times and tides shift around us.',
      },
      {
        title: 'Openness',
        description:
          'Continuing to learn, listen, and welcome fresh insight without ever forgetting our roots.',
      },
      {
        title: 'Integrity',
        description:
          'A clear conscience and an honest word form the bedrock upon which others can rely.',
      },
    ],
  },
  {
    id: 'zorgzaam-nabij-trouw-in-elke-tijd',
    dutch: 'Zorgzaam nabij, trouw in elke tijd',
    english: 'Watchful in care, faithful in every season',
    latin: 'Cura Proximi, Fide Perpetua',
    rationaleNl:
      'Gevormd rond geneeskunde, zorg en duurzame trouw — rustig, menselijk en zonder grootspraak.',
    rationaleEn:
      'Shaped around medicine, attentive care, and enduring loyalty — calm, human, and understated.',
    imagery: ['zorg', 'algemeen'],
    values: ['dienstbaarheid', 'standvastigheid', 'verbondenheid'],
    pillarsNl: [
      {
        title: 'Zorgzaamheid',
        description:
          'Aandacht hebben voor wat kwetsbaar is en met vakkennis en warmte het verschil maken.',
      },
      {
        title: 'Nabijheid',
        description:
          'Aanwezig blijven wanneer het moeilijk wordt — als familie en in de bredere gemeenschap.',
      },
      {
        title: 'Blijvende Trouw',
        description:
          'Betrouwbaarheid die niet afhangt van het seizoen, maar van generatie op generatie wordt doorgegeven.',
      },
    ],
    pillarsEn: [
      {
        title: 'Attentive Care',
        description:
          'Tending to what is fragile and making a difference through both mastery and warmth.',
      },
      {
        title: 'Presence',
        description:
          'Standing close when the hour is hardest — within the family and across the community.',
      },
      {
        title: 'Enduring Fidelity',
        description:
          'Dependability untouched by passing seasons, handed down steadily from one generation to the next.',
      },
    ],
  },
  {
    id: 'koersvast-door-elke-stroming',
    dutch: 'Koersvast door elke stroming',
    english: 'Steady of course through every current',
    latin: 'Per Undas Constantes',
    rationaleNl:
      'Roept water, kust en rivieren op en vertaalt beweging en tegenwind in rustige standvastigheid.',
    rationaleEn:
      'Evokes coast, river, and seamanship — turning headwinds and changing currents into composed resolve.',
    imagery: ['water', 'algemeen'],
    values: ['moed', 'standvastigheid', 'vrijheid'],
    pillarsNl: [
      {
        title: 'Moed',
        description:
          'Niet terugdeinzen voor onbekend vaarwater, maar met vertrouwen nieuwe horizonten verkennen.',
      },
      {
        title: 'Koersvastheid',
        description:
          'Het eigen kompas bewaren te midden van veranderende getijden en tijdelijke tegenwind.',
      },
      {
        title: 'Vrijheid',
        description:
          'Zelfstandig denken en handelen, met respect voor de kracht van natuur en gemeenschap.',
      },
    ],
    pillarsEn: [
      {
        title: 'Courage',
        description:
          'Meeting uncharted waters without flinching, exploring distant horizons with quiet confidence.',
      },
      {
        title: 'Steady Helm',
        description:
          'Holding true to our inner compass amid shifting tides and passing headwinds.',
      },
      {
        title: 'Independence',
        description:
          'Thinking and acting freely while honouring the force of nature and fellowship.',
      },
    ],
  },
  {
    id: 'wij-bouwen-bruggen-tussen-generaties',
    dutch: 'Wij bouwen bruggen tussen generaties',
    english: 'We build bridges between generations',
    latin: 'Pontes Inter Aetates',
    rationaleNl:
      'Verbindt bouwkunst, rivieren en familiezorg tot een helder beeld van duurzame verbondenheid.',
    rationaleEn:
      'Weaves architecture, rivers, and kinship into a crisp emblem of lasting generational connection.',
    imagery: ['water', 'bouwkunst', 'algemeen'],
    values: ['verbondenheid', 'dienstbaarheid', 'standvastigheid'],
    pillarsNl: [
      {
        title: 'Verbinding',
        description:
          'Oevers, mensen en perspectieven dichter bij elkaar brengen door begrip en dialoog.',
      },
      {
        title: 'Vakmanschap',
        description:
          'Bouwen met aandacht en degelijkheid, zodat wat wij achterlaten de tijd doorstaat.',
      },
      {
        title: 'Continuïteit',
        description:
          'Eerbied voor wie vóór ons kwam verbinden met verantwoordelijkheid voor wie na ons volgt.',
      },
    ],
    pillarsEn: [
      {
        title: 'Connection',
        description:
          'Bringing distant shores, people, and viewpoints closer through understanding and dialogue.',
      },
      {
        title: 'Craftsmanship',
        description:
          'Building with patience and soundness so that our work endures beyond our own years.',
      },
      {
        title: 'Continuity',
        description:
          'Uniting gratitude for those who came before with stewardship for those who will follow.',
      },
    ],
  },
  {
    id: 'wat-met-zorg-wordt-gebouwd-blijft-staan',
    dutch: 'Wat met zorg wordt gebouwd, blijft staan',
    english: 'What is built with care endures',
    latin: 'Quod Cura Aedificatur, Manet',
    rationaleNl:
      'Een ingetogen ambachtsdevies dat geduld, eerlijk werk en duurzaamheid samenbrengt.',
    rationaleEn:
      'A restrained guild motto uniting patience, honest craft, and architectural permanence.',
    imagery: ['bouwkunst', 'algemeen'],
    values: ['standvastigheid', 'integriteit', 'creativiteit'],
    pillarsNl: [
      {
        title: 'Aandacht',
        description:
          'Geen haastwerk maar toewijding tot in het kleinste detail — met hoofd en handen in balans.',
      },
      {
        title: 'Duurzaamheid',
        description:
          'Kiezen voor wat blijft en waarde behoudt voor kinderen en kleinkinderen.',
      },
      {
        title: 'Eerlijk Vakmanschap',
        description:
          'Trots op goed werk zonder hoogmoed, gedragen door integriteit en betrouwbaarheid.',
      },
    ],
    pillarsEn: [
      {
        title: 'Attention',
        description:
          'Rejecting haste in favour of devotion to every joint and detail — mind and hand in balance.',
      },
      {
        title: 'Permanence',
        description:
          'Choosing what lasts and holds its meaning for children and grandchildren.',
      },
      {
        title: 'Honest Craft',
        description:
          'Quiet pride in good work, free of vanity and grounded in integrity.',
      },
    ],
  },
  {
    id: 'diepe-wortels-open-horizon',
    dutch: 'Diepe wortels, open horizon',
    english: 'Deep roots, open horizon',
    latin: 'Radices Profundae, Horizon Apertus',
    rationaleNl:
      'Verankert het gezin in landschap en afkomst, met een vrije en nieuwsgierige blik op de toekomst.',
    rationaleEn:
      'Anchors the family in land and ancestry while welcoming the future with curiosity and freedom.',
    imagery: ['natuur', 'berg', 'water'],
    values: ['vrijheid', 'standvastigheid', 'verbondenheid'],
    pillarsNl: [
      {
        title: 'Wortels',
        description:
          'Weten waar men vandaan komt geeft rust, dankbaarheid en stevigheid in veranderende tijden.',
      },
      {
        title: 'Groei',
        description:
          'Ruimte bieden aan elke generatie om zich op eigen wijze te ontplooien en te bloeien.',
      },
      {
        title: 'Open Horizon',
        description:
          'Met vrijheid en vertrouwen de wereld tegemoet treden, verbonden maar nooit begrensd.',
      },
    ],
    pillarsEn: [
      {
        title: 'Roots',
        description:
          'Knowing where we come from gives stillness, gratitude, and strength in changing times.',
      },
      {
        title: 'Growth',
        description:
          'Granting every generation room to flourish in its own voice and season.',
      },
      {
        title: 'Open Horizon',
        description:
          'Stepping into the wider world with freedom and trust — rooted, yet never confined.',
      },
    ],
  },
  {
    id: 'zaaien-in-vertrouwen-delen-in-dankbaarheid',
    dutch: 'Zaaien in vertrouwen, delen in dankbaarheid',
    english: 'Sowing in trust, sharing in gratitude',
    latin: 'Fide Serere, Grate Partiri',
    rationaleNl:
      'Spreekt van landbouw, geduld en een gastvrij hart dat de vruchten van inspanning graag deelt.',
    rationaleEn:
      'Speaks of harvest, patient stewardship, and a hospitable table that shares the fruits of labour.',
    imagery: ['natuur', 'zorg'],
    values: ['bescheidenheid', 'dienstbaarheid', 'verbondenheid'],
    pillarsNl: [
      {
        title: 'Geduld & Vertrouwen',
        description:
          'Investeren in mensen en werk waarvan de oogst soms pas een generatie later zichtbaar wordt.',
      },
      {
        title: 'Dankbaarheid',
        description:
          'Oog hebben voor het goede dat men ontvangt en daar in bescheidenheid mee omgaan.',
      },
      {
        title: 'Delen',
        description:
          'Welvaart en warmte worden groter wanneer zij aan een open tafel worden gedeeld.',
      },
    ],
    pillarsEn: [
      {
        title: 'Patience & Trust',
        description:
          'Planting seeds in people and work whose fullest harvest may ripen a generation later.',
      },
      {
        title: 'Gratitude',
        description:
          'Recognizing the good we have been given and tending it with humility.',
      },
      {
        title: 'Generosity',
        description:
          'Abundance and warmth multiply whenever they are shared at an open table.',
      },
    ],
  },
  {
    id: 'helder-van-geest-warm-van-hart',
    dutch: 'Helder van geest, warm van hart',
    english: 'Clear of mind, warm of heart',
    latin: 'Mente Clara, Corde Calido',
    rationaleNl:
      'Verbindt wetenschap, onderzoek en helder denken met menselijke warmte en betrokkenheid.',
    rationaleEn:
      'Unites scholarship, inquiry, and lucid judgement with genuine empathy and warmth.',
    imagery: ['wetenschap', 'zorg', 'algemeen'],
    values: ['wijsheid', 'dienstbaarheid', 'verbondenheid'],
    pillarsNl: [
      {
        title: 'Helder Denken',
        description:
          'Nieuwsgierig blijven onderzoeken, vragen durven stellen en oordelen op feiten en inzicht.',
      },
      {
        title: 'Menselijke Warmte',
        description:
          'Wijsheid nooit loskoppelen van mededogen, luisterbereidheid en zorg voor elkaar.',
      },
      {
        title: 'Doorgeven',
        description:
          'Wat men leert en ontdekt als licht doorgeven aan kinderen, leerlingen en naasten.',
      },
    ],
    pillarsEn: [
      {
        title: 'Lucid Thought',
        description:
          'Staying curious, asking honest questions, and judging by reason and evidence.',
      },
      {
        title: 'Warmth of Heart',
        description:
          'Never severing wisdom from compassion, attentive listening, and care for one another.',
      },
      {
        title: 'Passing the Torch',
        description:
          'Sharing what we discover as a lantern for children, students, and neighbours.',
      },
    ],
  },
  {
    id: 'in-stilte-sterk-in-daden-helder',
    dutch: 'In stilte sterk, in daden helder',
    english: 'Strong in stillness, clear in deeds',
    latin: 'In Silentio Fortes, In Factis Clari',
    rationaleNl:
      'Een tijdloos, ingetogen Vlaams-Nederlands devies voor families die integriteit en bescheidenheid boven vertoon stellen.',
    rationaleEn:
      'A timeless, understated motto for families who prize quiet integrity over outward display.',
    imagery: ['algemeen', 'bestuur', 'bouwkunst'],
    values: ['bescheidenheid', 'integriteit', 'standvastigheid'],
    pillarsNl: [
      {
        title: 'Stille Kracht',
        description:
          'Geen behoefte aan grote woorden — rust en standvastigheid spreken voor zich.',
      },
      {
        title: 'Heldere Daden',
        description:
          'Eerlijkheid en betrouwbaarheid blijken uit wat men doet wanneer niemand kijkt.',
      },
      {
        title: 'Waardigheid',
        description:
          'Eenvoud als hoogste vorm van beschaving en innerlijke zekerheid.',
      },
    ],
    pillarsEn: [
      {
        title: 'Quiet Strength',
        description:
          'No need for loud claims — composure and reliability speak for themselves.',
      },
      {
        title: 'Clear Deeds',
        description:
          'Honesty and honour are proved by what we do when no one is watching.',
      },
      {
        title: 'Dignity',
        description:
          'Simplicity as the highest form of refinement and inner assurance.',
      },
    ],
  },
  {
    id: 'met-verbeelding-en-vaste-hand',
    dutch: 'Met verbeelding en vaste hand',
    english: 'With imagination and a steady hand',
    latin: 'Imaginatione et Manu Firma',
    rationaleNl:
      'Verbindt creativiteit, kunst of vernieuwing met vakmanschap en uitvoeringskracht.',
    rationaleEn:
      'Joins creative vision and artistic invention with disciplined execution and craft.',
    imagery: ['kunst', 'wetenschap', 'bouwkunst'],
    values: ['creativiteit', 'wijsheid', 'moed'],
    pillarsNl: [
      {
        title: 'Verbeelding',
        description:
          'Durven dromen, scheppen en schoonheid zien waar anderen enkel het gewone waarnemen.',
      },
      {
        title: 'Vaste Hand',
        description:
          'Ideeën met geduld en discipline omzetten in tastbaar, blijvend werk.',
      },
      {
        title: 'Vernieuwing',
        description:
          'Traditie levend houden door haar in elke generatie opnieuw vorm te geven.',
      },
    ],
    pillarsEn: [
      {
        title: 'Imagination',
        description:
          'Daring to envision beauty and possibility where others see only the commonplace.',
      },
      {
        title: 'Steady Hand',
        description:
          'Shaping ideas with patience and craft into tangible, lasting work.',
      },
      {
        title: 'Renewal',
        description:
          'Keeping living traditions vital by giving them fresh form in each generation.',
      },
    ],
  },
  {
    id: 'recht-door-zee-trouw-aan-ons-woord',
    dutch: 'Recht door zee, trouw aan ons woord',
    english: 'True to our course, faithful to our word',
    latin: 'Recto Cursu, Verbo Fideles',
    rationaleNl:
      'Krachtig devies voor bestuur, recht, ondernemen of zeevaart waarin eerlijkheid en moed samenkomen.',
    rationaleEn:
      'A forthright motto for law, enterprise, or seafaring where straight dealing meets courage.',
    imagery: ['bestuur', 'water', 'algemeen'],
    values: ['integriteit', 'moed', 'standvastigheid'],
    pillarsNl: [
      {
        title: 'Oprechtheid',
        description:
          'Zeggen wat men bedoelt en staan voor gemaakte keuzes, ook als dat moed vergt.',
      },
      {
        title: 'Verantwoordelijkheid',
        description:
          'Beschermen wat waardevol is en het vertrouwen van anderen nooit beschamen.',
      },
      {
        title: 'Moed',
        description:
          'Een rechte koers varen zonder omwegen, gedragen door een helder kompas.',
      },
    ],
    pillarsEn: [
      {
        title: 'Candour',
        description:
          'Speaking plainly and standing by our commitments even when honesty demands courage.',
      },
      {
        title: 'Stewardship',
        description:
          'Guarding what matters and never betraying the trust placed in us.',
      },
      {
        title: 'Resolve',
        description:
          'Sailing a true course without shortcuts, guided by a clear moral compass.',
      },
    ],
  },
  {
    id: 'waar-licht-wordt-gedeeld-groeit-hoop',
    dutch: 'Waar licht wordt gedeeld, groeit hoop',
    english: 'Where light is shared, hope grows',
    latin: 'Ubi Lux Partitur, Spes Crescit',
    rationaleNl:
      'Spreekt van inspiratie, onderwijs, kunst en onderlinge steun — warm, poëtisch en persoonlijk.',
    rationaleEn:
      'Speaks of teaching, art, and mutual encouragement — luminous, poetic, and personal.',
    imagery: ['wetenschap', 'kunst', 'zorg'],
    values: ['wijsheid', 'creativiteit', 'vrijheid'],
    pillarsNl: [
      {
        title: 'Inspiratie',
        description:
          'Kennis, muziek of aandacht verliezen niets wanneer ze worden gedeeld — ze vermenigvuldigen zich.',
      },
      {
        title: 'Hoop',
        description:
          'Met vertrouwen blijven bouwen aan een betere wereld voor wie na ons komt.',
      },
      {
        title: 'Open Geest',
        description:
          'Vrijheid van denken verbonden met oprechte belangstelling voor de ander.',
      },
    ],
    pillarsEn: [
      {
        title: 'Inspiration',
        description:
          'Knowledge, music, and kindness are never diminished by sharing — they multiply.',
      },
      {
        title: 'Hope',
        description:
          'Building steadily toward a more generous world for those who come after us.',
      },
      {
        title: 'Open Mind',
        description:
          'Freedom of thought paired with genuine curiosity toward others.',
      },
    ],
  },
  // =========================================================================
  // EXPANDED HIGH-CRAFT PERSONAL MOTTO LIBRARY (18 NEW ORIGINAL MOTTOS -> 32 TOTAL)
  // =========================================================================
  {
    id: 'uit-steen-en-stilte-groeit-duurzaamheid',
    dutch: 'Uit steen en geduld groeit duurzaamheid',
    english: 'From stone and patience grows endurance',
    latin: 'Ex Lapide et Patientia Perennitas',
    rationaleNl:
      'Verbindt bouwkunst, steen- of bergnamen met de stille kracht van generaties die stap voor stap bouwen.',
    rationaleEn:
      'Connects stonework, architecture, and mountain roots with patient generational building.',
    imagery: ['bouwkunst', 'berg'],
    values: ['standvastigheid', 'bescheidenheid', 'integriteit'],
    pillarsNl: [
      {
        title: 'Fundament',
        description:
          'Elke blijvende onderneming begint bij een eerlijke, zorgvuldig gelegde basis.',
      },
      {
        title: 'Geduld',
        description:
          'Tijd nemen om het juiste te doen in plaats van te zwichten voor haast.',
      },
      {
        title: 'Blijvende Waarde',
        description:
          'Werk en herinneringen nalaten die ook over een eeuw nog overeind staan.',
      },
    ],
    pillarsEn: [
      {
        title: 'Foundation',
        description:
          'Every lasting endeavour begins with an honest, carefully laid cornerstone.',
      },
      {
        title: 'Patience',
        description:
          'Taking the time required to build rightly rather than yielding to haste.',
      },
      {
        title: 'Enduring Worth',
        description:
          'Leaving behind craft and character that still stand a century from now.',
      },
    ],
  },
  {
    id: 'geen-hoogte-zonder-anker',
    dutch: 'Geen hoogte zonder anker',
    english: 'No height without an anchor',
    latin: 'Nulla Altitudo Sine Ancora',
    rationaleNl:
      'Een zeldzame, kernachtige spreuk die ambitie en reislust in evenwicht houdt met thuis en afkomst.',
    rationaleEn:
      'A crisp, original aphorism balancing high aspiration with home, memory, and grounding.',
    imagery: ['water', 'berg', 'algemeen'],
    values: ['standvastigheid', 'vrijheid', 'verbondenheid'],
    pillarsNl: [
      {
        title: 'Verankering',
        description:
          'Hoe ver wij ook reizen, familie en herkomst blijven onze veilige haven.',
      },
      {
        title: 'Stijgingskracht',
        description:
          'Juist een stevig anker geeft het vertrouwen om hoog te mikken en nieuwe wegen te kiezen.',
      },
      {
        title: 'Maatgevoel',
        description:
          'Ambitie bewaren zonder ooit het contact met de eigen grond te verliezen.',
      },
    ],
    pillarsEn: [
      {
        title: 'Anchorage',
        description:
          'However far we travel, family and belonging remain our sure harbour.',
      },
      {
        title: 'Ascent',
        description:
          'A deep anchor gives us the quiet confidence to aim high and explore boldly.',
      },
      {
        title: 'Balance',
        description:
          'Pursuing excellence without ever losing touch with the ground beneath our feet.',
      },
    ],
  },
  {
    id: 'met-open-handen-en-vaste-grond',
    dutch: 'Met open handen en vaste grond',
    english: 'With open hands and firm ground',
    latin: 'Manibus Apertis, Solo Firmo',
    rationaleNl:
      'Drukt gastvrijheid, generositeit en innerlijke stevigheid uit in één zuivere, menselijke zin.',
    rationaleEn:
      'Expresses hospitality, generosity, and grounded steadiness in one lucid, human phrase.',
    imagery: ['natuur', 'zorg', 'algemeen'],
    values: ['dienstbaarheid', 'verbondenheid', 'standvastigheid'],
    pillarsNl: [
      {
        title: 'Gastvrijheid',
        description:
          'Een huis en een hart waar anderen zich welkom, gehoord en op hun gemak voelen.',
      },
      {
        title: 'Stevigheid',
        description:
          'Vrijgevig kunnen zijn omdat het eigen fundament rust op eerlijkheid en vertrouwen.',
      },
      {
        title: 'Wederkerigheid',
        description:
          'Geven zonder rekenen, in het besef dat wij elkaar als gemeenschap dragen.',
      },
    ],
    pillarsEn: [
      {
        title: 'Hospitality',
        description:
          'Keeping a house and heart where guests feel welcomed, heard, and at ease.',
      },
      {
        title: 'Groundedness',
        description:
          'Giving freely because our own footing rests on honesty and trust.',
      },
      {
        title: 'Reciprocity',
        description:
          'Offering support without keeping score, knowing we sustain one another.',
      },
    ],
  },
  {
    id: 'elke-draad-draagt-het-geheel',
    dutch: 'Elke draad draagt het geheel',
    english: 'Every thread upholds the weave',
    latin: 'Quodque Filum Totum Sustinet',
    rationaleNl:
      'Geïnspireerd op de Vlaamse en Europese weef- en ambachtstraditie: elk gezinslid en elke kleine daad telt.',
    rationaleEn:
      'Inspired by European weaving and guild craft: every family member and every quiet act sustains the whole.',
    imagery: ['kunst', 'bouwkunst', 'algemeen'],
    values: ['verbondenheid', 'bescheidenheid', 'creativiteit'],
    pillarsNl: [
      {
        title: 'Samenhang',
        description:
          'Een familie blijft sterk wanneer ieders unieke inbreng zichtbaar en gewaardeerd wordt.',
      },
      {
        title: 'Zorg voor het Detail',
        description:
          'Grote kwaliteit schuilt in de ogenschijnlijk kleine handelingen van elke dag.',
      },
      {
        title: 'Erfgoed',
        description:
          'Elke generatie weeft een eigen kleur in hetzelfde duurzame familiekleed.',
      },
    ],
    pillarsEn: [
      {
        title: 'Cohesion',
        description:
          'A family stays resilient when every individual voice is valued within the pattern.',
      },
      {
        title: 'Devotion to Detail',
        description:
          'Lasting excellence lives in the modest, faithful acts of everyday life.',
      },
      {
        title: 'Living Tapestry',
        description:
          'Each generation weaves its own colour into the shared fabric of the house.',
      },
    ],
  },
  {
    id: 'van-bron-tot-zee-trouw-aan-de-stroom',
    dutch: 'Van bron tot zee, trouw aan de stroom',
    english: 'From spring to sea, true to the stream',
    latin: 'A Fonte Ad Mare, Fide Fluminis',
    rationaleNl:
      'Poëtisch rivier- en beekdevies voor families met waterwortels, verhuisverhalen of internationale vertakkingen.',
    rationaleEn:
      'A poetic waterway motto for families rooted beside brooks and rivers or branching across borders.',
    imagery: ['water', 'natuur'],
    values: ['verbondenheid', 'vrijheid', 'standvastigheid'],
    pillarsNl: [
      {
        title: 'Oorsprong',
        description:
          'De bron blijven herinneren, ook wanneer het leven zich verbreedt tot nieuwe horizonten.',
      },
      {
        title: 'Beweging',
        description:
          'Mee durven groeien met de tijd zonder de eigen richting te verliezen.',
      },
      {
        title: 'Verbinding',
        description:
          'Net als een rivier landschappen verbindt, slaat onze familie bruggen tussen plaatsen en mensen.',
      },
    ],
    pillarsEn: [
      {
        title: 'Source',
        description:
          'Remembering the spring where we began even as life widens toward distant seas.',
      },
      {
        title: 'Flow',
        description:
          'Growing with changing times while remaining faithful to our natural direction.',
      },
      {
        title: 'Passage',
        description:
          'Like a river uniting regions, our family links places, cultures, and generations.',
      },
    ],
  },
  {
    id: 'kijken-met-aandacht-handelen-met-moed',
    dutch: 'Kijken met aandacht, handelen met moed',
    english: 'See with attention, act with courage',
    latin: 'Attente Videre, Fortiter Agere',
    rationaleNl:
      'Verbindt scherp waarnemen (wetenschap, geneeskunde, bestuur) met vastberaden en zorgvuldig optreden.',
    rationaleEn:
      'Pairs keen observation (science, medicine, governance) with decisive, principled action.',
    imagery: ['wetenschap', 'bestuur', 'zorg'],
    values: ['wijsheid', 'moed', 'integriteit'],
    pillarsNl: [
      {
        title: 'Waarneming',
        description:
          'Eerst luisteren, onderzoeken en echt begrijpen voordat men oordeelt.',
      },
      {
        title: 'Daadkracht',
        description:
          'Wanneer het inzicht helder is, zonder aarzelen opkomen voor wat juist is.',
      },
      {
        title: 'Verantwoordelijkheid',
        description:
          'Moed koppelen aan zorgvuldigheid, zodat elke beslissing mensen dient.',
      },
    ],
    pillarsEn: [
      {
        title: 'Observation',
        description:
          'Listening, examining, and truly understanding before passing judgement.',
      },
      {
        title: 'Decisive Courage',
        description:
          'Once truth is clear, stepping forward without hesitation for what is right.',
      },
      {
        title: 'Accountability',
        description:
          'Tempering boldness with care so every decision serves human dignity.',
      },
    ],
  },
  {
    id: 'door-vuur-gevormd-door-rust-geleid',
    dutch: 'Door vuur gevormd, door rust geleid',
    english: 'Forged in fire, guided by calm',
    latin: 'Igne Formati, Quiete Ducti',
    rationaleNl:
      'Geïnspireerd door smeedkunst en veerkracht: beproeving maakt sterker, maar kalmte houdt de koers.',
    rationaleEn:
      'Inspired by the smithy and quiet resilience: trials temper character, while composure holds the course.',
    imagery: ['bouwkunst', 'bestuur'],
    values: ['moed', 'standvastigheid', 'bescheidenheid'],
    pillarsNl: [
      {
        title: 'Veerkracht',
        description:
          'Tegenslag niet vrezen maar omzetten in karakter, vakkennis en mildheid.',
      },
      {
        title: 'Kalmte',
        description:
          'Het hoofd koel houden wanneer de druk hoog is — rust is de ware kracht.',
      },
      {
        title: 'Smeedkunst',
        description:
          'Wat waardevol is, wordt met toewijding en geduld gevormd.',
      },
    ],
    pillarsEn: [
      {
        title: 'Resilience',
        description:
          'Meeting hardship without fear and turning it into wisdom and steadiness.',
      },
      {
        title: 'Composure',
        description:
          'Keeping a clear head under pressure — stillness is the truest form of strength.',
      },
      {
        title: 'Tempering',
        description:
          'Everything of enduring quality is shaped through patience and discipline.',
      },
    ],
  },
  {
    id: 'de-tijd-toetst-het-echte',
    dutch: 'De tijd toetst het echte',
    english: 'Time proves what is true',
    latin: 'Tempus Vera Probat',
    rationaleNl:
      'Een spaarzaam, bijna gebeeldhouwd devies voor families die authenticiteit en duurzaamheid hoger achten dan mode.',
    rationaleEn:
      'A spare, chiselled motto for families who prize authenticity and endurance above passing fashion.',
    imagery: ['bestuur', 'bouwkunst', 'algemeen'],
    values: ['integriteit', 'standvastigheid', 'wijsheid'],
    pillarsNl: [
      {
        title: 'Echtheid',
        description:
          'Kiezen voor wat waar en oprecht is, ongeacht wat op korte termijn gemakkelijker lijkt.',
      },
      {
        title: 'Lange Adem',
        description:
          'Denken in decennia en generaties in plaats van vluchtige indrukken.',
      },
      {
        title: 'Vertrouwen',
        description:
          'Weten dat goed werk en een eerlijk woord uiteindelijk altijd standhouden.',
      },
    ],
    pillarsEn: [
      {
        title: 'Authenticity',
        description:
          'Choosing what is genuine and upright regardless of short-term convenience.',
      },
      {
        title: 'Long View',
        description:
          'Measuring choices in decades and generations rather than fleeting applause.',
      },
      {
        title: 'Quiet Trust',
        description:
          'Knowing that honest work and a kept promise always outlast the moment.',
      },
    ],
  },
  {
    id: 'schaduw-voor-wie-na-ons-komt',
    dutch: 'Schaduw voor wie na ons komt',
    english: 'Shade for those who follow',
    latin: 'Umbra Venturis',
    rationaleNl:
      'Geworteld in boom- en eikensymboliek: bomen planten waarvan men de volle kruin zelf niet meer ziet.',
    rationaleEn:
      'Rooted in oak and woodland heritage: planting trees whose full canopy will shelter future generations.',
    imagery: ['natuur', 'zorg'],
    values: ['dienstbaarheid', 'bescheidenheid', 'verbondenheid'],
    pillarsNl: [
      {
        title: 'Rentmeesterschap',
        description:
          'Zorg dragen voor land, kennis en familie zodat de volgende generatie sterker start.',
      },
      {
        title: 'Onbaatzuchtigheid',
        description:
          'Investeren in de toekomst zonder zelf het laatste applaus te hoeven oogsten.',
      },
      {
        title: 'Beschutting',
        description:
          'Een veilige plek van rust, warmte en steun bieden aan wie op ons pad komt.',
      },
    ],
    pillarsEn: [
      {
        title: 'Stewardship',
        description:
          'Tending land, knowledge, and kinship so the next generation begins on stronger ground.',
      },
      {
        title: 'Generosity of Spirit',
        description:
          'Building for tomorrow without needing to witness the final applause ourselves.',
      },
      {
        title: 'Shelter',
        description:
          'Offering a steady canopy of peace and encouragement to those who walk after us.',
      },
    ],
  },
  {
    id: 'vrij-van-geest-verbonden-in-trouw',
    dutch: 'Vrij van geest, verbonden in trouw',
    english: 'Free in spirit, bound in loyalty',
    latin: 'Spiritu Liberi, Fide Coniuncti',
    rationaleNl:
      'Houdt zelfstandigheid en avontuur in prachtig evenwicht met diepe familiale trouw.',
    rationaleEn:
      'Holds independent thought and adventure in serene balance with deep family loyalty.',
    imagery: ['water', 'kunst', 'algemeen'],
    values: ['vrijheid', 'verbondenheid', 'moed'],
    pillarsNl: [
      {
        title: 'Vrije Geest',
        description:
          'Zelf durven denken, reizen en scheppen zonder angst voor het onbekende.',
      },
      {
        title: 'Familiale Trouw',
        description:
          'Elkaar loslaten in vrijheid en toch altijd terugvinden in onvoorwaardelijke steun.',
      },
      {
        title: 'Respect',
        description:
          'Ruimte geven aan verschillen binnen één gedeelde familiewaarde.',
      },
    ],
    pillarsEn: [
      {
        title: 'Free Spirit',
        description:
          'Daring to think, travel, and create independently without fear of the unfamiliar.',
      },
      {
        title: 'Family Loyalty',
        description:
          'Granting one another wings while always returning to steadfast mutual care.',
      },
      {
        title: 'Mutual Respect',
        description:
          'Honouring each person’s unique path within a single shared bond.',
      },
    ],
  },
  {
    id: 'in-maat-en-klank-vinden-wij-rust',
    dutch: 'In maat en klank vinden wij rust',
    english: 'In measure and harmony we find peace',
    latin: 'In Mensura et Harmonia Quies',
    rationaleNl:
      'Geschreven voor families met liefde voor muziek, kunst, architectuur of harmonieuze levenskunst.',
    rationaleEn:
      'Crafted for families attuned to music, fine arts, architecture, or harmonious living.',
    imagery: ['kunst', 'bouwkunst'],
    values: ['creativiteit', 'bescheidenheid', 'verbondenheid'],
    pillarsNl: [
      {
        title: 'Harmonie',
        description:
          'Verschillende stemmen laten samenklinken zonder dat één stem de andere overheerst.',
      },
      {
        title: 'Maatgevoel',
        description:
          'Schoonheid herkennen in evenwicht, rust en verfijnde eenvoud.',
      },
      {
        title: 'Verstilling',
        description:
          'Tijd maken voor verwondering, muziek en aandacht te midden van de drukte.',
      },
    ],
    pillarsEn: [
      {
        title: 'Harmony',
        description:
          'Allowing distinct voices to resonate together without any single voice overpowering the rest.',
      },
      {
        title: 'Proportion',
        description:
          'Recognizing lasting beauty in balance, restraint, and graceful simplicity.',
      },
      {
        title: 'Stillness',
        description:
          'Preserving room for wonder, music, and unhurried presence amid modern noise.',
      },
    ],
  },
  {
    id: 'sleutel-tot-vertrouwen-schild-van-recht',
    dutch: 'Sleutel tot vertrouwen, schild van recht',
    english: 'Key to trust, shield of justice',
    latin: 'Clavis Fidei, Scutum Iuris',
    rationaleNl:
      'Past opmerkelijk goed bij recht, bestuur, sleutelnamen (Peeters, Koster, De Smet) en publieke verantwoordelijkheid.',
    rationaleEn:
      'Resonates with law, civic stewardship, and key-bearing lineages built on public trust.',
    imagery: ['bestuur', 'algemeen'],
    values: ['integriteit', 'moed', 'wijsheid'],
    pillarsNl: [
      {
        title: 'Vertrouwen',
        description:
          'Beheren wat ons wordt toevertrouwd met onkreukbare zorgvuldigheid.',
      },
      {
        title: 'Rechtvaardigheid',
        description:
          'Opkomen voor eerlijkheid en evenwicht, ook wanneer dat moed vraagt.',
      },
      {
        title: 'Bescherming',
        description:
          'Een betrouwbaar schild vormen voor wie bescherming of een eerlijke stem nodig heeft.',
      },
    ],
    pillarsEn: [
      {
        title: 'Trustworthiness',
        description:
          'Guarding whatever is placed in our keeping with unshakeable integrity.',
      },
      {
        title: 'Justice',
        description:
          'Standing for fairness and balance even when doing so requires resolve.',
      },
      {
        title: 'Protection',
        description:
          'Offering a dependable shield for those in need of defence or an honest advocate.',
      },
    ],
  },
  {
    id: 'vraag-het-licht-deel-de-weg',
    dutch: 'Zoek het licht, deel de weg',
    english: 'Seek the light, share the road',
    latin: 'Quaere Lucem, Partire Viam',
    rationaleNl:
      'Verbindt wetenschappelijke nieuwsgierigheid, reislust en medemenselijkheid in een heldere, tijdloze cadans.',
    rationaleEn:
      'Brings scholarly inquiry, travel, and companionship together in a lucid, timeless cadence.',
    imagery: ['wetenschap', 'water', 'berg'],
    values: ['wijsheid', 'verbondenheid', 'vrijheid'],
    pillarsNl: [
      {
        title: 'Waarheidsliefde',
        description:
          'Nieuwsgierig blijven zoeken naar inzicht, helderheid en dieper begrip.',
      },
      {
        title: 'Reisgenoot',
        description:
          'Niemand onderweg achterlaten — samen reizen verrijkt zowel het pad als de bestemming.',
      },
      {
        title: 'Open Blik',
        description:
          'Over grenzen heen kijken met eerbied voor elke nieuwe ontmoeting.',
      },
    ],
    pillarsEn: [
      {
        title: 'Love of Truth',
        description:
          'Pursuing understanding, clarity, and honest inquiry throughout life.',
      },
      {
        title: 'Companionship',
        description:
          'Leaving no one behind — sharing the road enriches both the journey and the destination.',
      },
      {
        title: 'Wide Horizon',
        description:
          'Looking across borders with warmth and respect for every new encounter.',
      },
    ],
  },
  {
    id: 'zacht-in-woord-sterk-in-trouw',
    dutch: 'Zacht in woord, sterk in trouw',
    english: 'Gentle in speech, steadfast in loyalty',
    latin: 'Mites Verbo, Fortes Fide',
    rationaleNl:
      'Eert bescheidenheid en diplomatie zonder ooit aan innerlijke standvastigheid in te boeten.',
    rationaleEn:
      'Honours gentleness and tact without ever surrendering inner firmness.',
    imagery: ['zorg', 'kunst', 'algemeen'],
    values: ['bescheidenheid', 'standvastigheid', 'dienstbaarheid'],
    pillarsNl: [
      {
        title: 'Mildheid',
        description:
          'Spreken met aandacht en tact; een rustig woord bereikt meer dan harde klank.',
      },
      {
        title: 'Innerlijke Kracht',
        description:
          'Zachtmoedigheid is geen zwakte maar een bewuste keuze uit stevigheid.',
      },
      {
        title: 'Trouw',
        description:
          'Blijven staan naast dierbaren in rustige én stormachtige dagen.',
      },
    ],
    pillarsEn: [
      {
        title: 'Gentleness',
        description:
          'Speaking with grace and restraint; a calm word carries farther than noise.',
      },
      {
        title: 'Inner Strength',
        description:
          'Kindness is not weakness, but a deliberate choice born of quiet assurance.',
      },
      {
        title: 'Loyalty',
        description:
          'Standing beside those we love in both tranquil and turbulent hours.',
      },
    ],
  },
  {
    id: 'de-wind-drijft-het-wiel-de-hand-houdt-maat',
    dutch: 'De wind drijft het wiel, de hand houdt maat',
    english: 'The wind turns the wheel, the hand keeps measure',
    latin: 'Ventus Rotam Agit, Manus Mensuram Tenet',
    rationaleNl:
      'Sprekende verwijzing naar molens, wielen en ambacht: krachten van buiten benutten met beheerste vakkennis.',
    rationaleEn:
      'Evocative of mills, wheels, and mastery: harnessing the winds of change with measured skill.',
    imagery: ['bouwkunst', 'natuur', 'water'],
    values: ['creativiteit', 'wijsheid', 'standvastigheid'],
    pillarsNl: [
      {
        title: 'Beweging Benutten',
        description:
          'Verandering niet vrezen maar met vernuft omzetten in vruchtbare arbeid.',
      },
      {
        title: 'Meesterschap',
        description:
          'Kennis van het vak en gevoel voor timing maken het verschil tussen kracht en chaos.',
      },
      {
        title: 'Evenwicht',
        description:
          'Altijd maat en rust bewaren te midden van versnelling.',
      },
    ],
    pillarsEn: [
      {
        title: 'Harnessing Change',
        description:
          'Turning shifting winds into fruitful work through ingenuity and foresight.',
      },
      {
        title: 'Mastery',
        description:
          'Craftsmanship and timing turn raw energy into purposeful, enduring results.',
      },
      {
        title: 'Measure',
        description:
          'Preserving poise and proportion even when the world accelerates.',
      },
    ],
  },
  {
    id: 'uit-vele-bronnen-een-heldere-koers',
    dutch: 'Uit vele bronnen, één heldere koers',
    english: 'From many springs, one clear course',
    latin: 'Ex Multis Fontibus, Unus Cursus',
    rationaleNl:
      'Ideaal voor families waarin verschillende regio’s, culturen of vakgebieden samenvloeien tot één herkenbare lijn.',
    rationaleEn:
      'Ideal for families where multiple regions, cultures, or callings converge into one clear path.',
    imagery: ['water', 'wetenschap', 'algemeen'],
    values: ['verbondenheid', 'wijsheid', 'vrijheid'],
    pillarsNl: [
      {
        title: 'Rijkdom van Herkomst',
        description:
          'Verschillende verhalen en tradities koesteren als bron van kracht.',
      },
      {
        title: 'Helderheid',
        description:
          'Uit veelheid steeds opnieuw kiezen wat wezenlijk en zuiver is.',
      },
      {
        title: 'Gedeelde Richting',
        description:
          'Samen vooruitkijken met respect voor elke oorsprong.',
      },
    ],
    pillarsEn: [
      {
        title: 'Rich Heritage',
        description:
          'Cherishing diverse roots, stories, and influences as a wellspring of strength.',
      },
      {
        title: 'Clarity',
        description:
          'Distilling complexity into what is essential, true, and enduring.',
      },
      {
        title: 'Shared Direction',
        description:
          'Moving forward together while honouring every tributary that shaped us.',
      },
    ],
  },
  {
    id: 'waar-aandacht-woont-bloeit-het-erf',
    dutch: 'Waar aandacht woont, bloeit het erf',
    english: 'Where attention dwells, the homestead flourishes',
    latin: 'Ubi Cura Habitat, Domus Floret',
    rationaleNl:
      'Warm landelijk-familiaal devies rond tuin, hofstede, boomgaard en dagelijkse zorg voor thuis.',
    rationaleEn:
      'A warm domestic and agrarian motto celebrating orchard, home, and attentive stewardship.',
    imagery: ['natuur', 'zorg', 'bouwkunst'],
    values: ['verbondenheid', 'dienstbaarheid', 'bescheidenheid'],
    pillarsNl: [
      {
        title: 'Aandacht',
        description:
          'Oog hebben voor het kleine en nabije, waar echt geluk begint.',
      },
      {
        title: 'Thuis',
        description:
          'Een plek scheppen waar generaties met warmte naar terugkeren.',
      },
      {
        title: 'Bloei',
        description:
          'Geduldige zorg laat zowel mensen als plaatsen in schoonheid groeien.',
      },
    ],
    pillarsEn: [
      {
        title: 'Attention',
        description:
          'Caring for what is near and modest, where lasting joy takes root.',
      },
      {
        title: 'Home',
        description:
          'Nurturing a hearth to which every generation gladly returns.',
      },
      {
        title: 'Flourishing',
        description:
          'Patient stewardship helps both people and places bloom in their season.',
      },
    ],
  },
  {
    id: 'open-voor-de-wereld-trouw-aan-het-hart',
    dutch: 'Open voor de wereld, trouw aan het hart',
    english: 'Open to the world, true to the heart',
    latin: 'Mundo Aperti, Cordi Fideles',
    rationaleNl:
      'Verbindt kosmopolitische nieuwsgierigheid met oprechte innerlijke verbondenheid.',
    rationaleEn:
      'Balances cosmopolitan curiosity with heartfelt sincerity and fidelity.',
    imagery: ['water', 'kunst', 'wetenschap'],
    values: ['vrijheid', 'integriteit', 'verbondenheid'],
    pillarsNl: [
      {
        title: 'Wereldburgerschap',
        description:
          'Met verwondering en respect over grenzen en culturen heen treden.',
      },
      {
        title: 'Oprechtheid',
        description:
          'Trouw blijven aan het eigen geweten en aan wat werkelijk telt.',
      },
      {
        title: 'Warmte',
        description:
          'Overal ter wereld het menselijke en nabije blijven koesteren.',
      },
    ],
    pillarsEn: [
      {
        title: 'Open Horizons',
        description:
          'Engaging the wider world with curiosity, grace, and respect across cultures.',
      },
      {
        title: 'Sincerity',
        description:
          'Remaining faithful to our conscience and to what truly endures.',
      },
      {
        title: 'Warmth',
        description:
          'Carrying human closeness and kindness wherever our path leads.',
      },
    ],
  },
  {
    id: 'tussen-berg-en-dal-houden-wij-maat',
    dutch: 'Tussen berg en dal houden wij maat',
    english: 'Between summit and valley we keep our measure',
    latin: 'Inter Montem et Vallem Modum Servamus',
    rationaleNl:
      'Een bezonnen levensdevies: in voorspoed bescheiden blijven en in moeilijke dagen standvastig.',
    rationaleEn:
      'A serene philosophy of balance: remaining humble on the heights and steadfast in the valleys.',
    imagery: ['berg', 'natuur', 'bestuur'],
    values: ['bescheidenheid', 'standvastigheid', 'wijsheid'],
    pillarsNl: [
      {
        title: 'Evenmoedigheid',
        description:
          'In hoogtijdagen niet hoogmoedig worden en in dalen de moed niet verliezen.',
      },
      {
        title: 'Bezonnenheid',
        description:
          'Rustig maat houden wanneer emoties of omstandigheden sterk uitslaan.',
      },
      {
        title: 'Uithouding',
        description:
          'Stap voor stap verdergaan met vertrouwen in de weg.',
      },
    ],
    pillarsEn: [
      {
        title: 'Equanimity',
        description:
          'Staying humble upon the heights and resolute when walking through valleys.',
      },
      {
        title: 'Measured Judgement',
        description:
          'Keeping calm proportion when circumstances swing toward extremes.',
      },
      {
        title: 'Perseverance',
        description:
          'Advancing step by step with steady trust in the road ahead.',
      },
    ],
  },
  {
    id: 'handen-die-maken-harten-die-dragen',
    dutch: 'Handen die maken, harten die dragen',
    english: 'Hands that craft, hearts that carry',
    latin: 'Manus Quae Fingunt, Corda Quae Ferunt',
    rationaleNl:
      'Eert zowel het zichtbare ambacht en scheppingswerk als de onzichtbare zorg voor familie en omgeving.',
    rationaleEn:
      'Honours both tangible craftsmanship and the quiet emotional care that sustains a family.',
    imagery: ['bouwkunst', 'kunst', 'zorg'],
    values: ['creativiteit', 'dienstbaarheid', 'verbondenheid'],
    pillarsNl: [
      {
        title: 'Scheppingskracht',
        description:
          'Met aandacht, talent en handen iets echts en moois tot stand brengen.',
      },
      {
        title: 'Draagkracht',
        description:
          'Elkaar steunen wanneer het leven zwaar weegt en vreugde verdubbelen door haar te delen.',
      },
      {
        title: 'Eerlijk Werk',
        description:
          'Vreugde vinden in ambacht, dienstbaarheid en dagelijkse toewijding.',
      },
    ],
    pillarsEn: [
      {
        title: 'Craft & Making',
        description:
          'Bringing honest, lasting things into being with skilled hands and attentive minds.',
      },
      {
        title: 'Steadfast Support',
        description:
          'Carrying one another through heavy hours and doubling joy by sharing it.',
      },
      {
        title: 'Dignity of Work',
        description:
          'Finding quiet fulfilment in daily dedication and service.',
      },
    ],
  },
  {
    id: 'nieuwsgierig-van-geest-trouw-aan-de-oorsprong',
    dutch: 'Nieuwsgierig van geest, trouw aan de oorsprong',
    english: 'Curious in mind, faithful to our origins',
    latin: 'Mente Curiosa, Origini Fideles',
    rationaleNl:
      'Gemaakt voor wetenschappers, ondernemers en ontdekkers die vernieuwing verbinden met familiegeschiedenis.',
    rationaleEn:
      'Tailored to scholars, founders, and explorers who unite discovery with family memory.',
    imagery: ['wetenschap', 'kunst', 'algemeen'],
    values: ['wijsheid', 'creativiteit', 'standvastigheid'],
    pillarsNl: [
      {
        title: 'Ontdekkingszin',
        description:
          'Nooit uitgeleerd zijn en elke nieuwe vraag zien als een uitnodiging.',
      },
      {
        title: 'Dankbaarheid',
        description:
          'De verhalen en lessen van vorige generaties met eerbied meedragen.',
      },
      {
        title: 'Verbinding van Tijden',
        description:
          'Traditie niet als museumstuk bewaren, maar als kompas voor vernieuwing.',
      },
    ],
    pillarsEn: [
      {
        title: 'Discovery',
        description:
          'Never ceasing to learn, welcoming every honest question as a doorway.',
      },
      {
        title: 'Memory',
        description:
          'Carrying forward the lessons and stories of earlier generations with gratitude.',
      },
      {
        title: 'Living Heritage',
        description:
          'Treating tradition not as a relic, but as a living compass for renewal.',
      },
    ],
  },
  {
    id: 'moed-om-te-beginnen-rust-om-te-voltooien',
    dutch: 'Moed om te beginnen, rust om te voltooien',
    english: 'Courage to begin, calm to complete',
    latin: 'Animus Incipiendi, Quies Perficiendi',
    rationaleNl:
      'Verbindt pioniersgeest en ondernemerschap met de discipline om werk zorgvuldig af te ronden.',
    rationaleEn:
      'Pairs pioneering initiative with the quiet discipline required to finish well.',
    imagery: ['bestuur', 'bouwkunst', 'water'],
    values: ['moed', 'standvastigheid', 'integriteit'],
    pillarsNl: [
      {
        title: 'Initiatief',
        description:
          'De eerste stap durven zetten wanneer een idee of roeping daarom vraagt.',
      },
      {
        title: 'Voltooiing',
        description:
          'Met aandacht en geduld afmaken waaraan men begonnen is.',
      },
      {
        title: 'Betrouwbaarheid',
        description:
          'Gekend zijn als mensen op wie men van begin tot einde kan bouwen.',
      },
    ],
    pillarsEn: [
      {
        title: 'Initiative',
        description:
          'Daring to take the first step whenever a worthy calling or idea beckons.',
      },
      {
        title: 'Completion',
        description:
          'Finishing what we begin with patience, care, and unhurried craft.',
      },
      {
        title: 'Dependability',
        description:
          'Being known as people others can rely upon from first stone to final roofbeam.',
      },
    ],
  },
  {
    id: 'een-helder-spoor-voor-wie-volgt',
    dutch: 'Een helder spoor voor wie volgt',
    english: 'A clear trail for those who follow',
    latin: 'Vestigium Clarum Sequentibus',
    rationaleNl:
      'Spreekt van voorbeeldgedrag, leiderschap en het nalaten van een eerlijke naam.',
    rationaleEn:
      'Speaks of quiet leadership, moral clarity, and leaving behind an honourable name.',
    imagery: ['berg', 'bestuur', 'natuur'],
    values: ['integriteit', 'moed', 'dienstbaarheid'],
    pillarsNl: [
      {
        title: 'Voorbeeld',
        description:
          'Leiden door daden en zuiverheid eerder dan door aansporingen.',
      },
      {
        title: 'Helderheid',
        description:
          'Een rechte, eerlijke lijn trekken waarop kinderen met trots kunnen verder bouwen.',
      },
      {
        title: 'Nalatenschap',
        description:
          'Een goede naam en een gastvrije geest als kostbaarste erfenis.',
      },
    ],
    pillarsEn: [
      {
        title: 'Example',
        description:
          'Leading through clear conduct rather than loud instruction.',
      },
      {
        title: 'Clarity',
        description:
          'Tracing an honest path upon which future generations can build with pride.',
      },
      {
        title: 'Legacy',
        description:
          'Valuing a good name and a generous spirit as our truest inheritance.',
      },
    ],
  },
  {
    id: 'klein-in-vertoon-groot-in-aandacht',
    dutch: 'Klein in vertoon, groot in aandacht',
    english: 'Modest in show, generous in care',
    latin: 'Parvi in Pompa, Magni in Cura',
    rationaleNl:
      'Een verfijnd, doorleefd devies voor families waar stille kwaliteit en zorgvuldigheid vooropstaan.',
    rationaleEn:
      'A refined, understated motto for families that place quiet excellence and attentiveness first.',
    imagery: ['zorg', 'kunst', 'algemeen'],
    values: ['bescheidenheid', 'dienstbaarheid', 'integriteit'],
    pillarsNl: [
      {
        title: 'Ingetogenheid',
        description:
          'Geen behoefte aan uiterlijke pracht; ware klasse fluistert.',
      },
      {
        title: 'Grote Aandacht',
        description:
          'Tijd en zorg schenken aan mensen, details en beloften.',
      },
      {
        title: 'Oprechtheid',
        description:
          'Meer zijn dan schijnen — in werk, vriendschap en gezin.',
      },
    ],
    pillarsEn: [
      {
        title: 'Restraint',
        description:
          'Never chasing empty display; true distinction speaks softly.',
      },
      {
        title: 'Generous Care',
        description:
          'Giving unhurried attention to people, craft, and promises kept.',
      },
      {
        title: 'Sincerity',
        description:
          'Choosing substance over appearance in work, friendship, and home.',
      },
    ],
  },
  {
    id: 'waakzaam-als-de-arend-zacht-als-de-thuis',
    dutch: 'Waakzaam over de horizon, warm bij de haard',
    english: 'Watchful on the horizon, warm by the hearth',
    latin: 'Vigiles in Horizonte, Calidi ad Focum',
    rationaleNl:
      'Verbindt waakzaamheid en bescherming met de warmte van het huiselijke familieleven.',
    rationaleEn:
      'Unites keen vigilance and protection with the warmth of domestic family life.',
    imagery: ['berg', 'bestuur', 'natuur'],
    values: ['moed', 'verbondenheid', 'dienstbaarheid'],
    pillarsNl: [
      {
        title: 'Waakzaamheid',
        description:
          'Vooruitzien en beschermen wat dierbaar is met helder oordeel.',
      },
      {
        title: 'Huiselijke Warmte',
        description:
          'Een thuis onderhouden waar rust, verhaal en tafelgenoten centraal staan.',
      },
      {
        title: 'Bescherming',
        description:
          'Kracht altijd inzetten om veiligheid en vertrouwen te scheppen.',
      },
    ],
    pillarsEn: [
      {
        title: 'Vigilance',
        description:
          'Looking ahead with discernment to safeguard what is precious.',
      },
      {
        title: 'Hearth & Home',
        description:
          'Tending a warm home centred on conversation, rest, and kinship.',
      },
      {
        title: 'Stewardship',
        description:
          'Using strength always to nurture safety and quiet confidence.',
      },
    ],
  },
  {
    id: 'elke-oever-vindt-haar-brug',
    dutch: 'Elke oever vindt haar brug',
    english: 'Every shore finds its bridge',
    latin: 'Quaeque Ripa Pontem Invenit',
    rationaleNl:
      'Kort en hoopvol devies voor bemiddelaars, bruggenbouwers, internationale gezinnen en waternamen.',
    rationaleEn:
      'A concise, hopeful motto for bridge-builders, diplomats, international families, and waterside names.',
    imagery: ['water', 'bouwkunst', 'bestuur'],
    values: ['verbondenheid', 'wijsheid', 'creativiteit'],
    pillarsNl: [
      {
        title: 'Dialoog',
        description:
          'Geloven dat begrip en geduld zelfs verre standpunten kunnen verbinden.',
      },
      {
        title: 'Vindingrijkheid',
        description:
          'Wegen zien waar anderen enkel een kloof waarnemen.',
      },
      {
        title: 'Vrede',
        description:
          'Streven naar duurzame harmonie tussen mensen, streken en generaties.',
      },
    ],
    pillarsEn: [
      {
        title: 'Dialogue',
        description:
          'Trusting that patience and listening can connect even distant shores.',
      },
      {
        title: 'Ingenuity',
        description:
          'Envisioning a passage where others see only separation.',
      },
      {
        title: 'Conciliation',
        description:
          'Working toward lasting harmony among people, regions, and generations.',
      },
    ],
  },
  {
    id: 'licht-in-het-werk-rust-in-het-huis',
    dutch: 'Licht in het werk, rust in het huis',
    english: 'Light in our work, peace in our house',
    latin: 'Lux in Opere, Pax in Domo',
    rationaleNl:
      'Een klassiek aandoend huisdevies waarin bezielde arbeid en huiselijke vrede elkaar dragen.',
    rationaleEn:
      'A classic house motto in which purposeful work and domestic peace sustain one another.',
    imagery: ['bouwkunst', 'wetenschap', 'algemeen'],
    values: ['creativiteit', 'verbondenheid', 'bescheidenheid'],
    pillarsNl: [
      {
        title: 'Bezieling',
        description:
          'Werk zien als een plek van helderheid, vakvreugde en betekenis.',
      },
      {
        title: 'Huisvrede',
        description:
          'De deur van het huis bewaken als een oord van rust, mildheid en herstel.',
      },
      {
        title: 'Balans',
        description:
          'Inspanning en verstilling in gezond evenwicht bewaren.',
      },
    ],
    pillarsEn: [
      {
        title: 'Purposeful Work',
        description:
          'Approaching daily labour as a place of clarity, craft, and meaning.',
      },
      {
        title: 'Peace at Home',
        description:
          'Keeping the household a sanctuary of calm, kindness, and renewal.',
      },
      {
        title: 'Equilibrium',
        description:
          'Maintaining a healthy rhythm between striving and stillness.',
      },
    ],
  },
  {
    id: 'sterker-door-eenvoud-rijker-door-delen',
    dutch: 'Sterker door eenvoud, rijker door delen',
    english: 'Stronger by simplicity, richer by sharing',
    latin: 'Simplicitate Fortiores, Partiendo Ditiores',
    rationaleNl:
      'Verbindt de essentie van goede heraldiek (eenvoud) met een vrijgevige levenshouding.',
    rationaleEn:
      'Unites the essence of fine heraldry (simplicity) with a generous philosophy of life.',
    imagery: ['natuur', 'zorg', 'algemeen'],
    values: ['bescheidenheid', 'dienstbaarheid', 'vrijheid'],
    pillarsNl: [
      {
        title: 'Eenvoud',
        description:
          'Weglaten wat overbodig is zodat het wezenlijke helder blijft stralen.',
      },
      {
        title: 'Vrijgevigheid',
        description:
          'Ware rijkdom meten aan wat wij kunnen doorgeven en delen.',
      },
      {
        title: 'Onafhankelijkheid',
        description:
          'Vrij blijven van overdaad door tevredenheid en heldere keuzes.',
      },
    ],
    pillarsEn: [
      {
        title: 'Simplicity',
        description:
          'Setting aside the superfluous so that what truly matters shines clearly.',
      },
      {
        title: 'Generosity',
        description:
          'Measuring true wealth by what we are able to give and share.',
      },
      {
        title: 'Freedom',
        description:
          'Remaining unburdened by excess through contentment and clear priorities.',
      },
    ],
  },
  {
    id: 'met-geduld-en-heldere-blik',
    dutch: 'Met geduld en heldere blik',
    english: 'With patience and clear sight',
    latin: 'Patientia et Oculo Claro',
    rationaleNl:
      'Eenvoudig, waardig en breed inzetbaar — van wetenschap en natuurbeheer tot ondernemerschap.',
    rationaleEn:
      'Dignified, concise, and versatile — fitting scholarship, conservation, and enterprise alike.',
    imagery: ['wetenschap', 'natuur', 'berg'],
    values: ['wijsheid', 'standvastigheid', 'bescheidenheid'],
    pillarsNl: [
      {
        title: 'Geduld',
        description:
          'Groeiprocessen de tijd gunnen die zij nodig hebben om duurzaam te rijpen.',
      },
      {
        title: 'Onderscheidingsvermogen',
        description:
          'Zaken nuchter, eerlijk en zonder vooroordeel bekijken.',
      },
      {
        title: 'Kalm Vertrouwen',
        description:
          'Niet meewaaien met de waan van de dag maar trouw blijven aan de eigen koers.',
      },
    ],
    pillarsEn: [
      {
        title: 'Patience',
        description:
          'Granting worthy endeavours the time they require to mature soundly.',
      },
      {
        title: 'Discernment',
        description:
          'Looking at the world soberly, honestly, and free of prejudice.',
      },
      {
        title: 'Quiet Confidence',
        description:
          'Holding steady rather than swaying with the clamour of the moment.',
      },
    ],
  },
  {
    id: 'het-woord-houdt-stand',
    dutch: 'Het woord houdt stand',
    english: 'Our word stands firm',
    latin: 'Stat Verbum Nostrum',
    rationaleNl:
      'Kort, krachtig en klassiek — ideaal voor zegelringen, briefhoofd en geslachten waar trouw aan het woord centraal staat.',
    rationaleEn:
      'Spare, resonant, and classic — ideal for signet rings, letterhead, and houses anchored in kept promises.',
    imagery: ['bestuur', 'wetenschap', 'algemeen'],
    values: ['integriteit', 'standvastigheid', 'moed'],
    pillarsNl: [
      {
        title: 'Woordvastheid',
        description:
          'Een belofte is geen formaliteit maar een persoonlijk erewoord.',
      },
      {
        title: 'Bestendigheid',
        description:
          'Trouw blijven aan principes, ook wanneer omstandigheden veranderen.',
      },
      {
        title: 'Heldere Taal',
        description:
          'Zonder omwegen spreken, met respect en innerlijke overtuiging.',
      },
    ],
    pillarsEn: [
      {
        title: 'Kept Promises',
        description:
          'A promise is never a formality, but a personal bond of honour.',
      },
      {
        title: 'Constancy',
        description:
          'Standing by core principles even when conditions grow demanding.',
      },
      {
        title: 'Plain Truth',
        description:
          'Speaking directly, respectfully, and from settled conviction.',
      },
    ],
  },
  {
    id: 'van-verbeelding-naar-blijvende-vorm',
    dutch: 'Van verbeelding naar blijvende vorm',
    english: 'From imagination to enduring form',
    latin: 'Ab Imaginatione Ad Formam Manentem',
    rationaleNl:
      'Geschreven voor ontwerpers, architecten, schrijvers en vernieuwers die ideeën tastbaar maken.',
    rationaleEn:
      'Written for architects, writers, makers, and innovators who give lasting form to ideas.',
    imagery: ['kunst', 'bouwkunst', 'wetenschap'],
    values: ['creativiteit', 'standvastigheid', 'vrijheid'],
    pillarsNl: [
      {
        title: 'Visie',
        description:
          'Durven voorstellen wat nog niet bestaat, met open geest en nieuwsgierigheid.',
      },
      {
        title: 'Vormgeving',
        description:
          'Vakkennis en discipline inzetten om ideeën helder en bruikbaar te maken.',
      },
      {
        title: 'Blijvende Sporen',
        description:
          'Schoonheid en nut verenigen in werk dat generaties overleeft.',
      },
    ],
    pillarsEn: [
      {
        title: 'Vision',
        description:
          'Daring to picture what does not yet exist with curiosity and open spirit.',
      },
      {
        title: 'Crafted Form',
        description:
          'Applying discipline and skill so ideas become clear, tangible, and useful.',
      },
      {
        title: 'Lasting Mark',
        description:
          'Uniting beauty and utility in works that outlive a single season.',
      },
    ],
  },
  {
    id: 'samen-dragen-wij-het-licht-verder',
    dutch: 'Samen dragen wij het licht verder',
    english: 'Together we carry the light onward',
    latin: 'Una Lucem Ulterius Ferimus',
    rationaleNl:
      'Warm familiedevies rond gedeelde verantwoordelijkheid, hoop en het doorgeven van waarden aan kinderen.',
    rationaleEn:
      'A warm family motto centred on shared responsibility, hope, and passing values to the next generation.',
    imagery: ['zorg', 'wetenschap', 'algemeen'],
    values: ['verbondenheid', 'dienstbaarheid', 'wijsheid'],
    pillarsNl: [
      {
        title: 'Samenhorigheid',
        description:
          'Het leven wordt lichter en rijker wanneer wij elkaars last en vreugde delen.',
      },
      {
        title: 'Doorgeven',
        description:
          'Wat wij aan wijsheid en warmte ontvingen bewust doorgeven aan jongere generaties.',
      },
      {
        title: 'Toekomstvertrouwen',
        description:
          'Met hoop en daadkracht bijdragen aan de wereld van morgen.',
      },
    ],
    pillarsEn: [
      {
        title: 'Togetherness',
        description:
          'Life grows lighter and richer when we share both burdens and celebrations.',
      },
      {
        title: 'Passing It On',
        description:
          'Consciously handing down the warmth and wisdom we received to younger generations.',
      },
      {
        title: 'Trust in Tomorrow',
        description:
          'Contributing to the world ahead with quiet hope and steady purpose.',
      },
    ],
  },
];

export const MOTTO_LIBRARY_COUNT = MOTTO_LIBRARY.length;

function normalizeMottoKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[“”"'.,;:!?—–-]/g, '')
    .replace(/\s+/g, ' ');
}

function deterministicJitter(id: string, seed: number): number {
  let hash = 2166136261 ^ seed;
  for (let i = 0; i < id.length; i++) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return ((hash >>> 0) % 1000) / 1000;
}

function resolveImageryBuckets(
  etymology: EtymologyAnalysis,
  context: ContextAnalysis
): Set<ImageryBucket> {
  const buckets = new Set<ImageryBucket>();

  switch (etymology.suggestedCharge) {
    case 'triple-mount':
      buckets.add('berg');
      break;
    case 'ship':
    case 'anchor':
    case 'bridge':
    case 'swan':
      buckets.add('water');
      break;
    case 'oak':
    case 'wheat':
    case 'stag':
    case 'rose':
      buckets.add('natuur');
      break;
    case 'peony':
      buckets.add('zorg');
      break;
    case 'windmill':
    case 'tower':
      buckets.add('bouwkunst');
      break;
    case 'star-8':
    case 'book':
      buckets.add('wetenschap');
      break;
    case 'lion':
    case 'eagle':
    case 'crown':
    case 'key':
      buckets.add('bestuur');
      break;
    case 'fleur-de-lis':
      buckets.add('kunst');
      break;
  }

  const domainMap: Record<ContextDomainId, ImageryBucket> = {
    zorg: 'zorg',
    wetenschap: 'wetenschap',
    bouwkunst: 'bouwkunst',
    water: 'water',
    natuur: 'natuur',
    kunst: 'kunst',
    bestuur: 'bestuur',
    gastvrijheid: 'zorg',
  };

  for (const signal of context.signals) {
    buckets.add(domainMap[signal.domain]);
  }

  if (buckets.size === 0) {
    buckets.add('algemeen');
  }

  return buckets;
}

function isEtymologyAnalysis(value: unknown): value is EtymologyAnalysis {
  return (
    Boolean(value) &&
    typeof value === 'object' &&
    'surname' in (value as Record<string, unknown>) &&
    'confidence' in (value as Record<string, unknown>)
  );
}

/**
 * Generates tailored, personal, non-cliché Dutch & English mottos (with faithful Latin renderings
 * and 3-pillar philosophical breakdowns) based on surname etymology, values, and personal context.
 *
 * Supports both:
 * - Legacy signature: `synthesizePersonalMottos(answers, existingEtymology?, existingContext?)`
 * - Extended options: `synthesizePersonalMottos(answers, { count, locale, excludeMottos, seed })`
 */
export function synthesizePersonalMottos(
  answers: Partial<SurveyAnswers>,
  optionsOrEtymology?: SynthesizeMottosOptions | EtymologyAnalysis,
  legacyContext?: ContextAnalysis
): LocalizedMottoSuggestion[] {
  let options: SynthesizeMottosOptions;
  if (isEtymologyAnalysis(optionsOrEtymology)) {
    options = {
      existingEtymology: optionsOrEtymology,
      existingContext: legacyContext,
    };
  } else {
    options = optionsOrEtymology ?? {};
  }

  const locale: MottoLocale = options.locale === 'en' ? 'en' : 'nl';
  const count = Math.max(1, Math.min(10, options.count ?? 3));
  const seed = options.seed;

  const etymology =
    options.existingEtymology ??
    analyzeSurnameEtymology(answers.familyName ?? '', locale);
  const context = options.existingContext ?? analyzePersonalContext(answers);
  const values = answers.values ?? [];
  const imageryBuckets = resolveImageryBuckets(etymology, context);

  const excludedSet = new Set(
    (options.excludeMottos ?? [])
      .map(normalizeMottoKey)
      .filter((k) => k.length > 0)
  );

  const scored = MOTTO_LIBRARY.map((template, index) => {
    let score = 0;

    // Value alignment (highest personal weight)
    for (const val of values) {
      if (template.values.includes(val)) {
        score += 5;
      }
    }

    // Imagery & story alignment
    for (const img of template.imagery) {
      if (img !== 'algemeen' && imageryBuckets.has(img)) {
        score += 4;
      }
    }

    // Specific synergy bonuses
    if (
      template.id === 'door-anderen-op-te-tillen' &&
      imageryBuckets.has('berg') &&
      (imageryBuckets.has('zorg') ||
        values.includes('dienstbaarheid') ||
        values.includes('bescheidenheid'))
    ) {
      score += 6;
    }

    if (
      template.id === 'koersvast-door-elke-stroming' &&
      imageryBuckets.has('water')
    ) {
      score += 3;
    }

    if (
      template.id === 'wat-met-zorg-wordt-gebouwd-blijft-staan' &&
      imageryBuckets.has('bouwkunst')
    ) {
      score += 3;
    }

    // When a refresh seed is supplied, apply a modest deterministic jitter so
    // consecutive refreshes explore different high-fit facets of the library.
    if (seed !== undefined) {
      score += deterministicJitter(template.id, seed) * 4.5;
    }

    const isExcluded =
      excludedSet.has(normalizeMottoKey(template.id)) ||
      excludedSet.has(normalizeMottoKey(template.dutch)) ||
      excludedSet.has(normalizeMottoKey(template.english)) ||
      excludedSet.has(normalizeMottoKey(template.latin));

    return { template, score, index, isExcluded };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.index - b.index;
  });

  const freshPool = scored.filter((item) => !item.isExcluded);
  const fallbackPool = scored.filter((item) => item.isExcluded);

  const chosen = [...freshPool, ...fallbackPool].slice(0, count);

  return chosen.map(({ template }) => {
    const isEn = locale === 'en';
    return {
      id: template.id,
      dutch: template.dutch,
      english: template.english,
      text: isEn ? template.english : template.dutch,
      latin: template.latin,
      rationale: isEn ? template.rationaleEn : template.rationaleNl,
      pillars: (isEn ? template.pillarsEn : template.pillarsNl).map((p) => ({
        ...p,
      })),
    };
  });
}

const VALUE_PILLAR_DEFAULTS_NL: Record<ValueId, MottoPillar> = {
  dienstbaarheid: {
    title: 'Dienstbaarheid',
    description:
      'Klaarstaan voor de ander en betekenis vinden in zorg, aandacht en het dragen van gedeelde verantwoordelijkheid.',
  },
  standvastigheid: {
    title: 'Standvastigheid',
    description:
      'Koers houden in veranderende tijden, geduldig bouwen en trouw blijven aan wat blijvend waardevol is.',
  },
  wijsheid: {
    title: 'Wijsheid',
    description:
      'Nieuwsgierig blijven onderzoeken, bezonnen oordelen en opgedane kennis doorgeven aan de volgende generatie.',
  },
  bescheidenheid: {
    title: 'Bescheidenheid',
    description:
      'Kracht tonen zonder uiterlijk vertoon — spreken door oprechte daden in plaats van grote woorden.',
  },
  verbondenheid: {
    title: 'Verbondenheid',
    description:
      'Generaties samenbrengen, bruggen slaan en een warm thuis vormen waarop familie altijd kan terugvallen.',
  },
  moed: {
    title: 'Moed',
    description:
      'Opkomen voor wat rechtvaardig is en met vertrouwen nieuwe wegen inslaan wanneer het moment daarom vraagt.',
  },
  creativiteit: {
    title: 'Creativiteit',
    description:
      'Met verbeelding en vakmanschap schoonheid en vernieuwing scheppen die de tijd doorstaan.',
  },
  vrijheid: {
    title: 'Vrijheid',
    description:
      'Zelfstandigheid van geest bewaren, met een open blik op de wereld en eerbied voor het eigen pad.',
  },
  integriteit: {
    title: 'Integriteit',
    description:
      'Woord houden, eerlijk handelen en een rechte rug tonen — ook wanneer niemand toekijkt.',
  },
};

const VALUE_PILLAR_DEFAULTS_EN: Record<ValueId, MottoPillar> = {
  dienstbaarheid: {
    title: 'Service',
    description:
      'Standing ready for others and finding meaning in care, attentiveness, and shared responsibility.',
  },
  standvastigheid: {
    title: 'Steadfastness',
    description:
      'Holding our course in changing times, building patiently, and staying true to what endures.',
  },
  wijsheid: {
    title: 'Wisdom',
    description:
      'Remaining curious, judging thoughtfully, and handing down insight to the next generation.',
  },
  bescheidenheid: {
    title: 'Humility',
    description:
      'Showing strength without ostentation — speaking through honest deeds rather than loud words.',
  },
  verbondenheid: {
    title: 'Fellowship',
    description:
      'Uniting generations, building bridges, and tending a warm home the family can always rely upon.',
  },
  moed: {
    title: 'Courage',
    description:
      'Standing up for what is right and stepping confidently onto new paths when the hour calls.',
  },
  creativiteit: {
    title: 'Creativity',
    description:
      'Shaping beauty and renewal through imagination and disciplined craft that endures.',
  },
  vrijheid: {
    title: 'Freedom',
    description:
      'Guarding independence of spirit with an open view of the world and respect for one’s own path.',
  },
  integriteit: {
    title: 'Integrity',
    description:
      'Keeping our word, dealing fairly, and standing upright even when no one is watching.',
  },
};

/**
 * Resolves a 3-pillar philosophy breakdown for ANY motto (including completely custom user-typed mottos!)
 * in either Dutch (`'nl'`) or English (`'en'`).
 */
export function resolveMottoPillars(
  mottoText: string,
  mottoLatin: string | undefined,
  answers?: Partial<SurveyAnswers>,
  locale: MottoLocale = 'nl'
): {
  dutch: string;
  english?: string;
  latin?: string;
  pillars: MottoPillar[];
} {
  const isEn = locale === 'en';
  const cleanInput = (mottoText ?? '').trim();
  const normalizedInput = normalizeMottoKey(cleanInput);
  const normalizedLatin = mottoLatin ? normalizeMottoKey(mottoLatin) : '';

  const matched = MOTTO_LIBRARY.find(
    (t) =>
      normalizeMottoKey(t.dutch) === normalizedInput ||
      normalizeMottoKey(t.english) === normalizedInput ||
      normalizeMottoKey(t.latin) === normalizedInput ||
      (normalizedLatin.length > 0 &&
        normalizeMottoKey(t.latin) === normalizedLatin)
  );

  if (matched) {
    return {
      dutch: cleanInput || (isEn ? matched.english : matched.dutch),
      english: matched.english,
      latin: mottoLatin?.trim() || matched.latin,
      pillars: (isEn ? matched.pillarsEn : matched.pillarsNl).map((p) => ({
        ...p,
      })),
    };
  }

  const defaults = isEn ? VALUE_PILLAR_DEFAULTS_EN : VALUE_PILLAR_DEFAULTS_NL;
  const chosenValues = answers?.values ?? [];
  const pillars: MottoPillar[] = [];

  for (const valId of chosenValues) {
    if (pillars.length < 3) {
      const def = defaults[valId];
      if (def) {
        pillars.push({ ...def });
      }
    }
  }

  const fallbackOrder: ValueId[] = [
    'verbondenheid',
    'standvastigheid',
    'integriteit',
  ];
  for (const valId of fallbackOrder) {
    if (pillars.length < 3) {
      const existingTitles = new Set(pillars.map((p) => p.title));
      const candidate = defaults[valId];
      if (!existingTitles.has(candidate.title)) {
        pillars.push({
          title: candidate.title,
          description:
            pillars.length === 2 && cleanInput
              ? isEn
                ? `In the words "${cleanInput}", ${candidate.title.toLowerCase()} resonates as a lasting compass for the family.`
                : `In de woorden "${cleanInput}" klinkt ${getValue(valId).label.toLowerCase()} door als blijvend kompas voor het geslacht.`
              : candidate.description,
        });
      }
    }
  }

  return {
    dutch: cleanInput,
    english: isEn ? cleanInput : undefined,
    latin: mottoLatin?.trim() || undefined,
    pillars,
  };
}
