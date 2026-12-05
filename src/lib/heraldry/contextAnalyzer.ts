import type {
  ChargeId,
  ContextAnalysis,
  ContextDomainId,
  ContextSignal,
  OrdinaryId,
  SurveyAnswers,
  TinctureId,
} from '@/types/heraldry';

interface DomainRule {
  domain: ContextDomainId;
  label: string;
  keywords: RegExp[];
  suggestedCharges: ChargeId[];
  suggestedOrdinary?: OrdinaryId;
  suggestedTincture?: TinctureId;
  narrativeCue: string;
}

const DOMAIN_RULES: DomainRule[] = [
  {
    domain: 'zorg',
    label: 'Geneeskunde, Zorg & Dienstbaarheid',
    keywords: [
      /geneeskund/i,
      /\barts\b/i,
      /dokter/i,
      /\bzorg/i,
      /ziekenhuis/i,
      /gasthuis/i,
      /verpleeg/i,
      /heelkund/i,
      /chirurg/i,
      /apothee/i,
      /gezondheid/i,
      /medisch/i,
      /pati[eë]nt/i,
      /therap/i,
      /kliniek/i,
      /vroedvrouw/i,
      /genezen/i,
      /helen/i,
    ],
    suggestedCharges: ['peony', 'bridge'],
    suggestedTincture: 'azuur',
    narrativeCue:
      'toegewijde zorg, geneeskunde en de bereidheid om mensen in kwetsbare momenten nabij te zijn',
  },
  {
    domain: 'wetenschap',
    label: 'Wetenschap, Onderwijs & Innovatie',
    keywords: [
      /innovat/i,
      /wetenschap/i,
      /onderzoek/i,
      /techniek/i,
      /technolog/i,
      /\blicht\b/i,
      /onderwijs/i,
      /universiteit/i,
      /leuven/i,
      /ingenieur/i,
      /software/i,
      /informatica/i,
      /\bdata\b/i,
      /wiskund/i,
      /natuurkund/i,
      /scheikund/i,
      /docent/i,
      /leraar/i,
      /professor/i,
      /academi/i,
      /studie/i,
      /kennis/i,
      /bibliotheek/i,
      /uitvind/i,
    ],
    suggestedCharges: ['star-8', 'book', 'key'],
    suggestedOrdinary: 'pale',
    suggestedTincture: 'azuur',
    narrativeCue:
      'helder inzicht, wetenschappelijke nieuwsgierigheid en het doorgeven van kennis aan nieuwe generaties',
  },
  {
    domain: 'bouwkunst',
    label: 'Bouwkunst, Hout & Ambacht',
    keywords: [
      /bouw/i,
      /architect/i,
      /\bhout\b/i,
      /ambacht/i,
      /timmer/i,
      /smid/i,
      /smeed/i,
      /metsel/i,
      /werkplaats/i,
      /restaurat/i,
      /construct/i,
      /steen/i,
      /molen/i,
      /meubel/i,
      /atelier/i,
      /vakman/i,
      /maker/i,
    ],
    suggestedCharges: ['tower', 'bridge', 'windmill'],
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'keel',
    narrativeCue:
      'duurzaam vakmanschap met hoofd en handen, stevige fundamenten en respect voor eerlijk materiaal',
  },
  {
    domain: 'water',
    label: 'Zeevaart, Rivieren & Handel',
    keywords: [
      /\bzee\b/i,
      /kust/i,
      /haven/i,
      /handel/i,
      /reiz/i,
      /schip/i,
      /scheep/i,
      /rivier/i,
      /schelde/i,
      /maas/i,
      /\brijn\b/i,
      /waal/i,
      /ijssel/i,
      /antwerpen/i,
      /rotterdam/i,
      /oostende/i,
      /zeeland/i,
      /friesland/i,
      /holland/i,
      /polder/i,
      /dijk/i,
      /water/i,
      /maritiem/i,
      /export/i,
      /varen/i,
      /zeil/i,
    ],
    suggestedCharges: ['ship', 'anchor', 'bridge'],
    suggestedOrdinary: 'fess-wavy',
    suggestedTincture: 'azuur',
    narrativeCue:
      'verbondenheid met water, handelsgeest en het koersvast navigeren over veranderende getijden',
  },
  {
    domain: 'natuur',
    label: 'Natuur, Bos & Landbouw',
    keywords: [
      /natuur/i,
      /landbouw/i,
      /\bbos\b/i,
      /woud/i,
      /tuin/i,
      /akker/i,
      /boerderij/i,
      /hoeve/i,
      /kweker/i,
      /oogst/i,
      /bloem/i,
      /boom/i,
      /bomen/i,
      /kempen/i,
      /veluwe/i,
      /ardennen/i,
      /limburg/i,
      /hageland/i,
      /heuvel/i,
      /berg/i,
      /wandelen/i,
      /buitenleven/i,
      /ecolog/i,
    ],
    suggestedCharges: ['oak', 'wheat', 'stag'],
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'sinopel',
    narrativeCue:
      'diepe wortels in het landschap, eerbied voor de seizoenen en zorg voor wat groeit en bloeit',
  },
  {
    domain: 'kunst',
    label: 'Kunst, Muziek & Verhalen',
    keywords: [
      /kunst/i,
      /muziek/i,
      /verha/i,
      /schrijv/i,
      /literatuur/i,
      /schilder/i,
      /theater/i,
      /zang/i,
      /koor/i,
      /piano/i,
      /viool/i,
      /instrument/i,
      /po[eë]zie/i,
      /cultuur/i,
      /erfgoed/i,
      /geschiedenis/i,
      /ontwerp/i,
      /fotograf/i,
    ],
    suggestedCharges: ['swan', 'rose', 'fleur-de-lis', 'book'],
    suggestedOrdinary: 'bend',
    suggestedTincture: 'purper',
    narrativeCue:
      'verbeeldingskracht, zin voor schoonheid en het levend houden van muziek en familieverhalen',
  },
  {
    domain: 'bestuur',
    label: 'Recht, Bestuur & Bescherming',
    keywords: [
      /\brecht/i,
      /bestuur/i,
      /bescherm/i,
      /advocaat/i,
      /rechter/i,
      /notaris/i,
      /jurid/i,
      /burgemeester/i,
      /politiek/i,
      /diplomat/i,
      /defensie/i,
      /veiligheid/i,
      /leiding/i,
      /ondernem/i,
      /bedrijf/i,
      /stichting/i,
      /gemeenschap/i,
    ],
    suggestedCharges: ['lion', 'eagle', 'key', 'crown'],
    suggestedOrdinary: 'chief',
    suggestedTincture: 'keel',
    narrativeCue:
      'verantwoordelijkheidszin, rechtvaardigheid en het beschermen van wat aan de familie is toevertrouwd',
  },
  {
    domain: 'gastvrijheid',
    label: 'Gastvrijheid, Tafel & Samenhorigheid',
    keywords: [
      /gastvrij/i,
      /\bthuis\b/i,
      /\btafel\b/i,
      /koken/i,
      /keuken/i,
      /bakker/i,
      /brouwer/i,
      /herberg/i,
      /samenkomst/i,
      /warmte/i,
      /vriendschap/i,
      /buurt/i,
      /open deur/i,
      /samen/i,
    ],
    suggestedCharges: ['peony', 'rose', 'bridge', 'wheat'],
    suggestedOrdinary: 'chevron',
    suggestedTincture: 'keel',
    narrativeCue:
      'een open huis, warme samenhorigheid en het verbinden van mensen rond dezelfde tafel',
  },
];

function extractMatches(text: string, patterns: RegExp[]): string[] {
  const matched = new Set<string>();
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[0]) {
      matched.add(match[0].trim().toLowerCase());
    }
  }
  return Array.from(matched);
}

/**
 * Analyzes free-text answers (`originPlace`, `craftOrTradition`, `familyStory`)
 * to extract authentic domain signals, supporting heraldic charges, ordinaries, and narrative cues.
 */
export function analyzePersonalContext(
  answers: Partial<
    Pick<SurveyAnswers, 'originPlace' | 'craftOrTradition' | 'familyStory'>
  >
): ContextAnalysis {
  const place = answers.originPlace?.trim() ?? '';
  const craft = answers.craftOrTradition?.trim() ?? '';
  const story = answers.familyStory?.trim() ?? '';

  const combined = [place, craft, story].filter(Boolean).join(' • ');

  if (!combined) {
    return {
      signals: [],
      primaryDomain: null,
      secondaryDomain: null,
      suggestedSupportingCharges: [],
    };
  }

  const scored: Array<{ signal: ContextSignal; score: number }> = [];

  for (const rule of DOMAIN_RULES) {
    const craftMatches = craft ? extractMatches(craft, rule.keywords) : [];
    const placeMatches = place ? extractMatches(place, rule.keywords) : [];
    const storyMatches = story ? extractMatches(story, rule.keywords) : [];

    const allMatched = Array.from(
      new Set([...craftMatches, ...placeMatches, ...storyMatches])
    );

    if (allMatched.length > 0) {
      // Craft/tradition carries strongest weight, then story, then place
      const score =
        craftMatches.length * 3 +
        storyMatches.length * 2 +
        placeMatches.length * 1.5;

      scored.push({
        score,
        signal: {
          domain: rule.domain,
          label: rule.label,
          matchedTerms: allMatched,
          suggestedCharges: rule.suggestedCharges,
          suggestedOrdinary: rule.suggestedOrdinary,
          suggestedTincture: rule.suggestedTincture,
          narrativeCue: rule.narrativeCue,
        },
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const signals = scored.map((entry) => entry.signal);

  const supportingCharges: ChargeId[] = [];
  for (const signal of signals) {
    for (const charge of signal.suggestedCharges) {
      if (!supportingCharges.includes(charge)) {
        supportingCharges.push(charge);
      }
    }
  }

  return {
    signals,
    primaryDomain: signals[0]?.domain ?? null,
    secondaryDomain: signals[1]?.domain ?? null,
    suggestedSupportingCharges: supportingCharges,
    suggestedOrdinary: signals.find((s) => s.suggestedOrdinary)?.suggestedOrdinary,
    suggestedFieldColor: signals[0]?.suggestedTincture,
    placeNote: place || undefined,
    craftNote: craft || undefined,
    storyNote: story || undefined,
  };
}
