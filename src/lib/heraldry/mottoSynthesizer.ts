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

interface MottoTemplate {
  id: string;
  dutch: string;
  latin: string;
  rationale: string;
  imagery: Array<'berg' | 'water' | 'natuur' | 'bouwkunst' | 'zorg' | 'wetenschap' | 'kunst' | 'bestuur' | 'algemeen'>;
  values: ValueId[];
  pillars: [MottoPillar, MottoPillar, MottoPillar];
}

const MOTTO_LIBRARY: MottoTemplate[] = [
  {
    id: 'door-anderen-op-te-tillen',
    dutch: 'Door anderen op te tillen, stijgen wij',
    latin: 'Levando Alios Ascendimus',
    rationale:
      'Verbindt de stijgende lijn van de berg met een levenshouding waarin ware grootheid ontstaat door anderen vooruit te helpen.',
    imagery: ['berg', 'zorg', 'algemeen'],
    values: ['dienstbaarheid', 'bescheidenheid', 'verbondenheid'],
    pillars: [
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
  },
  {
    id: 'hoog-van-blik-dicht-bij-de-mens',
    dutch: 'Hoog van blik, dicht bij de mens',
    latin: 'Alte Spectantes, Homini Proximi',
    rationale:
      'Koppelt overzicht en heldere ambitie aan warme nabijheid — passend bij zowel een bergnaam als zorg of onderwijs.',
    imagery: ['berg', 'zorg', 'wetenschap'],
    values: ['wijsheid', 'dienstbaarheid', 'bescheidenheid'],
    pillars: [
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
  },
  {
    id: 'vast-op-de-rots-open-naar-het-licht',
    dutch: 'Vast op de rots, open naar het licht',
    latin: 'In Petra Firmi, Ad Lucem Aperti',
    rationale:
      'Spreekt van een onwankelbaar fundament gecombineerd met nieuwsgierigheid, hoop en geestelijke openheid.',
    imagery: ['berg', 'bouwkunst', 'wetenschap'],
    values: ['standvastigheid', 'wijsheid', 'integriteit'],
    pillars: [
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
  },
  {
    id: 'zorgzaam-nabij-trouw-in-elke-tijd',
    dutch: 'Zorgzaam nabij, trouw in elke tijd',
    latin: 'Cura Proximi, Fide Perpetua',
    rationale:
      'Gevormd rond geneeskunde, zorg en duurzame trouw — rustig, menselijk en zonder grootspraak.',
    imagery: ['zorg', 'algemeen'],
    values: ['dienstbaarheid', 'standvastigheid', 'verbondenheid'],
    pillars: [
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
  },
  {
    id: 'koersvast-door-elke-stroming',
    dutch: 'Koersvast door elke stroming',
    latin: 'Per Undas Constantes',
    rationale:
      'Roept water, kust en rivieren op en vertaalt beweging en tegenwind in rustige standvastigheid.',
    imagery: ['water', 'algemeen'],
    values: ['moed', 'standvastigheid', 'vrijheid'],
    pillars: [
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
  },
  {
    id: 'wij-bouwen-bruggen-tussen-generaties',
    dutch: 'Wij bouwen bruggen tussen generaties',
    latin: 'Pontes Inter Aetates',
    rationale:
      'Verbindt bouwkunst, rivieren en familiezorg tot een helder beeld van duurzame verbondenheid.',
    imagery: ['water', 'bouwkunst', 'algemeen'],
    values: ['verbondenheid', 'dienstbaarheid', 'standvastigheid'],
    pillars: [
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
  },
  {
    id: 'wat-met-zorg-wordt-gebouwd-blijft-staan',
    dutch: 'Wat met zorg wordt gebouwd, blijft staan',
    latin: 'Quod Cura Aedificatur, Manet',
    rationale:
      'Een ingetogen ambachtsdevies dat geduld, eerlijk werk en duurzaamheid samenbrengt.',
    imagery: ['bouwkunst', 'algemeen'],
    values: ['standvastigheid', 'integriteit', 'creativiteit'],
    pillars: [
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
  },
  {
    id: 'diepe-wortels-open-horizon',
    dutch: 'Diepe wortels, open horizon',
    latin: 'Radices Profundae, Horizon Apertus',
    rationale:
      'Verankert het gezin in landschap en afkomst, met een vrije en nieuwsgierige blik op de toekomst.',
    imagery: ['natuur', 'berg', 'water'],
    values: ['vrijheid', 'standvastigheid', 'verbondenheid'],
    pillars: [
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
  },
  {
    id: 'zaaien-in-vertrouwen-delen-in-dankbaarheid',
    dutch: 'Zaaien in vertrouwen, delen in dankbaarheid',
    latin: 'Fide Serere, Grate Partiri',
    rationale:
      'Spreekt van landbouw, geduld en een gastvrij hart dat de vruchten van inspanning graag deelt.',
    imagery: ['natuur', 'zorg'],
    values: ['bescheidenheid', 'dienstbaarheid', 'verbondenheid'],
    pillars: [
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
  },
  {
    id: 'helder-van-geest-warm-van-hart',
    dutch: 'Helder van geest, warm van hart',
    latin: 'Mente Clara, Corde Calido',
    rationale:
      'Verbindt wetenschap, onderzoek en helder denken met menselijke warmte en betrokkenheid.',
    imagery: ['wetenschap', 'zorg', 'algemeen'],
    values: ['wijsheid', 'dienstbaarheid', 'verbondenheid'],
    pillars: [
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
  },
  {
    id: 'in-stilte-sterk-in-daden-helder',
    dutch: 'In stilte sterk, in daden helder',
    latin: 'In Silentio Fortes, In Factis Clari',
    rationale:
      'Een tijdloos, ingetogen Vlaams-Nederlands devies voor families die integriteit en bescheidenheid boven vertoon stellen.',
    imagery: ['algemeen', 'bestuur', 'bouwkunst'],
    values: ['bescheidenheid', 'integriteit', 'standvastigheid'],
    pillars: [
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
  },
  {
    id: 'met-verbeelding-en-vaste-hand',
    dutch: 'Met verbeelding en vaste hand',
    latin: 'Imaginatione et Manu Firma',
    rationale:
      'Verbindt creativiteit, kunst of vernieuwing met vakmanschap en uitvoeringskracht.',
    imagery: ['kunst', 'wetenschap', 'bouwkunst'],
    values: ['creativiteit', 'wijsheid', 'moed'],
    pillars: [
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
  },
  {
    id: 'recht-door-zee-trouw-aan-ons-woord',
    dutch: 'Recht door zee, trouw aan ons woord',
    latin: 'Recto Cursu, Verbo Fideles',
    rationale:
      'Krachtig devies voor bestuur, recht, ondernemen of zeevaart waarin eerlijkheid en moed samenkomen.',
    imagery: ['bestuur', 'water', 'algemeen'],
    values: ['integriteit', 'moed', 'standvastigheid'],
    pillars: [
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
  },
  {
    id: 'waar-licht-wordt-gedeeld-groeit-hoop',
    dutch: 'Waar licht wordt gedeeld, groeit hoop',
    latin: 'Ubi Lux Partitur, Spes Crescit',
    rationale:
      'Spreekt van inspiratie, onderwijs, kunst en onderlinge steun — warm, poëtisch en persoonlijk.',
    imagery: ['wetenschap', 'kunst', 'zorg'],
    values: ['wijsheid', 'creativiteit', 'vrijheid'],
    pillars: [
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
  },
];

function resolveImageryBuckets(
  etymology: EtymologyAnalysis,
  context: ContextAnalysis
): Set<MottoTemplate['imagery'][number]> {
  const buckets = new Set<MottoTemplate['imagery'][number]>();

  // From surname etymology charge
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

  // From free-text personal context
  const domainMap: Record<ContextDomainId, MottoTemplate['imagery'][number]> = {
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

/**
 * Generates 3 tailored, personal, non-cliché Dutch mottos (with faithful Latin renderings
 * and 3-pillar philosophical breakdowns) based on surname etymology, values, and personal context.
 */
export function synthesizePersonalMottos(
  answers: Partial<SurveyAnswers>,
  existingEtymology?: EtymologyAnalysis,
  existingContext?: ContextAnalysis
): MottoSuggestion[] {
  const etymology =
    existingEtymology ?? analyzeSurnameEtymology(answers.familyName ?? '');
  const context = existingContext ?? analyzePersonalContext(answers);
  const values = answers.values ?? [];
  const imageryBuckets = resolveImageryBuckets(etymology, context);

  const scored = MOTTO_LIBRARY.map((template) => {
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

    // Specific synergy bonus: berg + zorg/dienstbaarheid -> flagship Eggermont-style motto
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

    return { template, score };
  });

  scored.sort((a, b) => b.score - a.score);

  // Pick top 3 distinct suggestions
  return scored.slice(0, 3).map(({ template }) => ({
    id: template.id,
    dutch: template.dutch,
    latin: template.latin,
    rationale: template.rationale,
    pillars: template.pillars.map((p) => ({ ...p })),
  }));
}

const VALUE_PILLAR_DEFAULTS: Record<ValueId, MottoPillar> = {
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

/**
 * Resolves a 3-pillar philosophy breakdown for ANY motto (including completely custom user-typed mottos!).
 */
export function resolveMottoPillars(
  mottoDutch: string,
  mottoLatin: string | undefined,
  answers?: Partial<SurveyAnswers>
): {
  dutch: string;
  latin?: string;
  pillars: MottoPillar[];
} {
  const cleanDutch = mottoDutch.trim();
  const normalizedInput = cleanDutch.toLowerCase();

  // Check if it matches one of our rich templates (by Dutch or Latin)
  const matched = MOTTO_LIBRARY.find(
    (t) =>
      t.dutch.toLowerCase() === normalizedInput ||
      t.latin.toLowerCase() === normalizedInput ||
      (mottoLatin && t.latin.toLowerCase() === mottoLatin.trim().toLowerCase())
  );

  if (matched) {
    return {
      dutch: cleanDutch || matched.dutch,
      latin: mottoLatin?.trim() || matched.latin,
      pillars: matched.pillars.map((p) => ({ ...p })),
    };
  }

  // Synthesize 3 thoughtful custom pillars from the user's chosen values & context
  const chosenValues = answers?.values ?? [];
  const pillars: MottoPillar[] = [];

  for (const valId of chosenValues) {
    if (pillars.length < 3) {
      const def = VALUE_PILLAR_DEFAULTS[valId];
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
      const candidate = VALUE_PILLAR_DEFAULTS[valId];
      if (!existingTitles.has(candidate.title)) {
        pillars.push({
          title: candidate.title,
          description:
            pillars.length === 2 && cleanDutch
              ? `In de woorden "${cleanDutch}" klinkt ${getValue(valId).label.toLowerCase()} door als blijvend kompas voor het geslacht.`
              : candidate.description,
        });
      }
    }
  }

  return {
    dutch: cleanDutch,
    latin: mottoLatin?.trim() || undefined,
    pillars,
  };
}
