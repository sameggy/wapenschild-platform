import { NextResponse } from 'next/server';
import {
  isOpenRouterConfigured,
  requestOpenRouterJson,
} from '@/lib/ai/openrouter';
import {
  CANONICAL_TINCTURE_IDS,
  CANONICAL_VALUE_IDS,
  ValuesRequestSchema,
  isValidTinctureId,
  isValidValueId,
  normalizeComparisonKey,
} from '@/lib/ai/validation';
import { getValue, VALUES } from '@/data/surveyOptions';
import { analyzeSurnameEtymology } from '@/lib/heraldry/etymology';
import type {
  SuggestedValueItem,
  TinctureId,
  ValueId,
} from '@/types/heraldry';

interface RawAiValueItem {
  id?: unknown;
  label?: unknown;
  description?: unknown;
  mappedValueId?: unknown;
  tincture?: unknown;
  reason?: unknown;
}

interface RawAiValuesPayload {
  values?: unknown;
}

interface LocalizedValueSeed {
  id: string;
  labelNl: string;
  labelEn: string;
  descriptionNl: string;
  descriptionEn: string;
  mappedValueId: ValueId;
  tincture: TinctureId;
  reasonNl: string;
  reasonEn: string;
}

interface ContextValueTheme {
  pattern: RegExp;
  items: LocalizedValueSeed[];
}

const CONTEXT_VALUE_THEMES: ContextValueTheme[] = [
  {
    // Polders, Westhoek, Lo-Reninge, agriculture, rural Flanders/Netherlands
    pattern:
      /lo-?reninge|westhoek|diksmuide|veurne|ieper|poperinge|ijzer|polder|landbouw|akker|boerderij|hoeve|weide|natuur|\bbos\b|kempen|veluwe|hageland|haspengouw|waasland|drenthe|platteland|oogst/i,
    items: [
      {
        id: 'aardverbondenheid',
        labelNl: 'Aardverbondenheid',
        labelEn: 'Rootedness in the Land',
        descriptionNl:
          'Diep geworteld in vruchtbare grond, seizoenen en eerbied voor het open landschap.',
        descriptionEn:
          'Deeply anchored in fertile soil, the rhythm of the seasons, and respect for open land.',
        mappedValueId: 'vrijheid',
        tincture: 'sinopel',
        reasonNl: 'Verwijst naar het open polder- en akkerlandschap van uw herkomststreek.',
        reasonEn: 'Echoes the open polder and rural landscape of your region of origin.',
      },
      {
        id: 'nuchtere-volharding',
        labelNl: 'Nuchtere Volharding',
        labelEn: 'Quiet Perseverance',
        descriptionNl:
          'Zonder grote woorden gestaag doorwerken, ook wanneer wind en tij keren.',
        descriptionEn:
          'Steadily seeing things through without fanfare, even when winds and tides shift.',
        mappedValueId: 'standvastigheid',
        tincture: 'sabel',
        reasonNl: 'Kenmerkend voor generaties die dijken, erven en gemeenschappen onderhielden.',
        reasonEn: 'Characteristic of generations who tended dykes, homesteads, and villages.',
      },
      {
        id: 'burenhulp-warmte',
        labelNl: 'Burenhulp & Open Tafel',
        labelEn: 'Neighbourliness & Open Table',
        descriptionNl:
          'Elkaar bijstaan op het erf en in het dorp, met een deur die altijd openstaat.',
        descriptionEn:
          'Standing by neighbours and kin with a warm hearth and an open door.',
        mappedValueId: 'verbondenheid',
        tincture: 'keel',
        reasonNl: 'Weerspiegelt de warme dorps- en familiebanden van de streek.',
        reasonEn: 'Reflects close-knit village and family bonds across generations.',
      },
    ],
  },
  {
    // Craft, architecture, builders, guild towns (Brugge, Gent, Kortrijk, etc.)
    pattern:
      /brugge|gent|kortrijk|roeselare|mechelen|brussel|bouw|timmer|smid|bakker|brouwer|molen|ambacht|vakman|werkplaats|restaurat|maker|architect|steen|hout/i,
    items: [
      {
        id: 'eerlijk-vakmanschap',
        labelNl: 'Eerlijk Vakmanschap',
        labelEn: 'Honest Craftsmanship',
        descriptionNl:
          'Liefde voor zuiver materiaal, degelijk handwerk en iets bouwen dat generaties meegaat.',
        descriptionEn:
          'Devotion to honest materials, patient handiwork, and building things meant to endure.',
        mappedValueId: 'creativiteit',
        tincture: 'keel',
        reasonNl: 'Sluit rechtstreeks aan bij uw ambachtelijke of bouwkundige achtergrond.',
        reasonEn: 'Connects directly to your family craft and building tradition.',
      },
      {
        id: 'woord-is-woord',
        labelNl: 'Woord is Woord',
        labelEn: 'One’s Word as Bond',
        descriptionNl:
          'Betrouwbaarheid in gilde, handel en gezin: afspraken nakomen met rechte rug.',
        descriptionEn:
          'Dependability in guild, trade, and home — honouring every commitment.',
        mappedValueId: 'integriteit',
        tincture: 'sabel',
        reasonNl: 'De ruggengraat van de Vlaamse en Nederlandse gildetraditie.',
        reasonEn: 'The backbone of historic Flemish and Dutch guild ethics.',
      },
      {
        id: 'vindingrijkheid',
        labelNl: 'Vindingrijkheid',
        labelEn: 'Resourcefulness',
        descriptionNl:
          'Met helder verstand en bekwame handen oplossingen vinden waar anderen stoppen.',
        descriptionEn:
          'Pairing clear thinking with skilled hands to find lasting solutions.',
        mappedValueId: 'wijsheid',
        tincture: 'goud',
        reasonNl: 'Eert het vernuft waarmee uw traditie zich steeds vernieuwde.',
        reasonEn: 'Honours the ingenuity that kept your family tradition thriving.',
      },
    ],
  },
  {
    // Maritime, coast, rivers, trade (Antwerpen, Rotterdam, Zeeland, Friesland, Oostende, Amsterdam)
    pattern:
      /\bzee\b|kust|haven|oostende|knokke|zeeland|friesland|rotterdam|amsterdam|antwerpen|schelde|maas|\brijn\b|maritiem|scheep|schip|varen|zeil|handel|export|reiz/i,
    items: [
      {
        id: 'koersvastheid',
        labelNl: 'Koersvastheid',
        labelEn: 'Steadfast Course',
        descriptionNl:
          'Rustig op kompas blijven varen, ook bij tegenwind en onbekend water.',
        descriptionEn:
          'Holding a true compass heading through shifting currents and open water.',
        mappedValueId: 'standvastigheid',
        tincture: 'azuur',
        reasonNl: 'Geworteld in een maritieme en riviergebonden herkomst.',
        reasonEn: 'Rooted in maritime, coastal, and riverine heritage.',
      },
      {
        id: 'wijde-horizon',
        labelNl: 'Wijde Horizon',
        labelEn: 'Wide Horizon',
        descriptionNl:
          'Nieuwsgierigheid naar de wereld, ondernemingszin en openheid over grenzen heen.',
        descriptionEn:
          'Curiosity toward the wider world, enterprise, and openness across borders.',
        mappedValueId: 'vrijheid',
        tincture: 'goud',
        reasonNl: 'Verbindt handelsgeest en reislust met vrijheid van geest.',
        reasonEn: 'Unites enterprise and voyaging spirit with independence of mind.',
      },
      {
        id: 'veilige-thuishaven',
        labelNl: 'Veilige Thuishaven',
        labelEn: 'Safe Harbour',
        descriptionNl:
          'Hoe ver de reis ook voert, de familie blijft het anker waar iedereen kan thuiskomen.',
        descriptionEn:
          'However far the voyage leads, family remains the anchor to return to.',
        mappedValueId: 'verbondenheid',
        tincture: 'zilver',
        reasonNl: 'Brengt maritieme symboliek samen met warmte en thuisbasis.',
        reasonEn: 'Bridges seafaring imagery with warmth and enduring kinship.',
      },
    ],
  },
  {
    // Medicine, care, academia, scholarship (Leuven, geneeskunde, zorg, wetenschap)
    pattern:
      /geneeskund|dokter|\barts\b|\bzorg|ziekenhuis|gasthuis|verpleeg|apothee|medisch|wetenschap|onderzoek|onderwijs|universiteit|leuven|docent|leraar|professor|studie|kennis/i,
    items: [
      {
        id: 'zorgzame-nabijheid',
        labelNl: 'Zorgzame Nabijheid',
        labelEn: 'Attentive Care',
        descriptionNl:
          'Erbij zijn wanneer het erop aankomt, met zachte aandacht en oprechte toewijding.',
        descriptionEn:
          'Being present when it matters most, with quiet attention and genuine devotion.',
        mappedValueId: 'dienstbaarheid',
        tincture: 'zilver',
        reasonNl: 'Verankerd in een traditie van zorg, geneeskunde of onderwijs.',
        reasonEn: 'Anchored in a heritage of care, healing, or teaching.',
      },
      {
        id: 'helder-onderzoek',
        labelNl: 'Helder Inzicht',
        labelEn: 'Lucid Inquiry',
        descriptionNl:
          'Blijven vragen, toetsen en leren om kennis door te geven aan volgende generaties.',
        descriptionEn:
          'Questioning, testing, and passing hard-won understanding to future generations.',
        mappedValueId: 'wijsheid',
        tincture: 'goud',
        reasonNl: 'Weerspiegelt wetenschappelijke nieuwsgierigheid en bezonnen oordeel.',
        reasonEn: 'Reflects scholarly curiosity and measured judgment.',
      },
      {
        id: 'stille-waardigheid',
        labelNl: 'Stille Waardigheid',
        labelEn: 'Quiet Dignity',
        descriptionNl:
          'Grootheid tonen in daden en zorgvuldigheid, zonder behoefte aan uiterlijk vertoon.',
        descriptionEn:
          'Showing stature through deeds and care, never needing outward display.',
        mappedValueId: 'bescheidenheid',
        tincture: 'azuur',
        reasonNl: 'Klassieke deugd in burgerlijke academische en medische tradities.',
        reasonEn: 'A classic virtue of civic scholarly and medical callings.',
      },
    ],
  },
  {
    // Arts, music, literature, culture, law, public service
    pattern:
      /kunst|muziek|schilder|schrijv|literatuur|theater|zang|koor|piano|viool|po[eë]zie|cultuur|ontwerp|erfgoed|advocaat|rechter|notaris|\brecht\b|bestuur|diplomat/i,
    items: [
      {
        id: 'verbeeldingskracht',
        labelNl: 'Verbeeldingskracht',
        labelEn: 'Creative Vision',
        descriptionNl:
          'Ruimte geven aan schoonheid, verhalen en eigenzinnige scheppingskracht.',
        descriptionEn:
          'Giving room to beauty, storytelling, and an independent creative voice.',
        mappedValueId: 'creativiteit',
        tincture: 'purper',
        reasonNl: 'Verbeeldt de culturele en artistieke rijkdom van uw achtergrond.',
        reasonEn: 'Expresses the artistic and cultural richness of your story.',
      },
      {
        id: 'rechtvaardig-oordeel',
        labelNl: 'Rechtvaardig Oordeel',
        labelEn: 'Fair Judgment',
        descriptionNl:
          'Zorgvuldig wegen, luisteren naar alle stemmen en staan voor wat billijk is.',
        descriptionEn:
          'Weighing carefully, listening to every voice, and standing for fairness.',
        mappedValueId: 'integriteit',
        tincture: 'sabel',
        reasonNl: 'Sluit aan bij bestuur, recht en verantwoordelijk rentmeesterschap.',
        reasonEn: 'Aligns with civic stewardship, law, and moral clarity.',
      },
      {
        id: 'bezielde-moed',
        labelNl: 'Bezielde Moed',
        labelEn: 'Principled Courage',
        descriptionNl:
          'Durven spreken en handelen vanuit overtuiging, ook tegen de stroom in.',
        descriptionEn:
          'Having the conviction to speak and act with courage, even against the tide.',
        mappedValueId: 'moed',
        tincture: 'keel',
        reasonNl: 'Geeft kracht aan het bewaken van vrijheid en overtuiging.',
        reasonEn: 'Gives voice to protecting freedom and principle.',
      },
    ],
  },
];

const CANONICAL_EN_DEFAULTS: Record<
  ValueId,
  { label: string; description: string; reason: string }
> = {
  standvastigheid: {
    label: 'Steadfastness',
    description: 'Holding true through changing times and building on solid ground.',
    reason: 'A classic heraldic virtue of endurance and fidelity.',
  },
  verbondenheid: {
    label: 'Kinship & Warmth',
    description: 'Bringing generations together and keeping an open, welcoming hearth.',
    reason: 'Honours enduring bonds across family and community.',
  },
  integriteit: {
    label: 'Integrity',
    description: 'Honesty, keeping one’s word, and taking responsibility for the future.',
    reason: 'Grounded in quiet dignity and steadfast character.',
  },
  moed: {
    label: 'Courage',
    description: 'Resolve to stand up for what is right and open new paths.',
    reason: 'One of the oldest virtues of Flemish and European heraldry.',
  },
  vrijheid: {
    label: 'Freedom & Horizon',
    description: 'Independence of spirit, love of nature, and choosing your own path.',
    reason: 'Expresses openness, growth, and self-reliance.',
  },
  creativiteit: {
    label: 'Craft & Imagination',
    description: 'Shaping lasting beauty and thoughtful work with head and hands.',
    reason: 'Celebrates invention, artistry, and skilled making.',
  },
  wijsheid: {
    label: 'Wisdom',
    description: 'Curiosity, clear judgment, and passing knowledge to the next generation.',
    reason: 'Illuminates thoughtful leadership and learning.',
  },
  dienstbaarheid: {
    label: 'Devoted Service',
    description: 'Caring for others and finding strength in what you give the community.',
    reason: 'Reflects quiet generosity and human presence.',
  },
  bescheidenheid: {
    label: 'Quiet Humility',
    description: 'Letting actions speak louder than boastful words.',
    reason: 'A hallmark of understated Low Countries civic heraldry.',
  },
};

function slugifyId(text: string, idx: number): string {
  const slug = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 42);
  return slug || `value-${idx + 1}`;
}

function hashSeed(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Builds 6 context-reordered & place/craft-adapted localized value suggestions
 * when offline or as padding for AI results. Never returns an empty list.
 */
function buildLocalSuggestedValues(params: {
  familyName: string;
  originPlace: string;
  craftOrTradition: string;
  etymologyText: string;
  locale: 'nl' | 'en';
  excludeLabels: string[];
}): SuggestedValueItem[] {
  const { familyName, originPlace, craftOrTradition, etymologyText, locale, excludeLabels } =
    params;
  const isEn = locale === 'en';
  const combined = [familyName, originPlace, craftOrTradition, etymologyText]
    .filter(Boolean)
    .join(' ');
  const excludedSet = new Set(
    excludeLabels.map(normalizeComparisonKey).filter(Boolean)
  );

  const results: SuggestedValueItem[] = [];
  const usedLabels = new Set<string>(excludedSet);
  const usedIds = new Set<string>();

  const pushItem = (item: SuggestedValueItem) => {
    const key = normalizeComparisonKey(item.label);
    if (!key || usedLabels.has(key) || usedIds.has(item.id)) return;
    usedLabels.add(key);
    usedIds.add(item.id);
    results.push(item);
  };

  // 1. Add place/craft/etymology-matched contextual value suggestions first
  for (const theme of CONTEXT_VALUE_THEMES) {
    if (combined && theme.pattern.test(combined)) {
      for (const seed of theme.items) {
        const placeSnippet = originPlace.trim();
        pushItem({
          id: seed.id,
          label: isEn ? seed.labelEn : seed.labelNl,
          description: isEn ? seed.descriptionEn : seed.descriptionNl,
          mappedValueId: seed.mappedValueId,
          tincture: seed.tincture,
          reason: placeSnippet
            ? isEn
              ? `${seed.reasonEn.replace(/\.$/, '')} (${placeSnippet}).`
              : `${seed.reasonNl.replace(/\.$/, '')} (${placeSnippet}).`
            : isEn
              ? seed.reasonEn
              : seed.reasonNl,
        });
      }
    }
  }

  // 2. Deterministically rotate the 9 canonical values based on familyName + place
  //    so different families see fresh, non-Eggermont ordering even without keyword hits
  const seed = hashSeed(`${familyName.toLowerCase()}|${originPlace.toLowerCase()}|${craftOrTradition.toLowerCase()}`);
  const diverseOrder: ValueId[] = [
    'vrijheid',
    'moed',
    'integriteit',
    'creativiteit',
    'verbondenheid',
    'standvastigheid',
    'wijsheid',
    'dienstbaarheid',
    'bescheidenheid',
  ];
  const offset = seed % diverseOrder.length;
  const rotatedIds = [
    ...diverseOrder.slice(offset),
    ...diverseOrder.slice(0, offset),
  ];

  // Ensure diverse tinctures in fallback (avoid stacking multiple azuur defaults)
  for (const valId of rotatedIds) {
    if (results.length >= 6) break;
    const base = getValue(valId);
    const enMeta = CANONICAL_EN_DEFAULTS[valId];
    pushItem({
      id: `local-${valId}`,
      label: isEn ? enMeta.label : base.label,
      description: isEn ? enMeta.description : base.description,
      mappedValueId: valId,
      tincture: base.tincture,
      reason: isEn
        ? enMeta.reason
        : originPlace.trim()
          ? `Passend bij de familiewaarden van ${familyName || 'uw familie'} uit ${originPlace.trim()}.`
          : base.subtitle,
    });
  }

  // Absolute guarantee: never return empty even if excludeLabels excluded everything
  if (results.length === 0) {
    for (const base of VALUES.slice(0, 6)) {
      const enMeta = CANONICAL_EN_DEFAULTS[base.id];
      results.push({
        id: `fallback-${base.id}`,
        label: isEn ? enMeta.label : base.label,
        description: isEn ? enMeta.description : base.description,
        mappedValueId: base.id,
        tincture: base.tincture,
        reason: isEn ? enMeta.reason : base.subtitle,
      });
    }
  }

  return results.slice(0, 6);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const parsed = ValuesRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Invalid values request.',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const {
    familyName,
    originPlace,
    craftOrTradition,
    etymology: inputEtymology,
    locale,
    excludeLabels,
  } = parsed.data;

  const resolvedEtymology =
    inputEtymology?.literalMeaning || !familyName
      ? inputEtymology
      : analyzeSurnameEtymology(familyName, locale);

  const etymologyText = [
    resolvedEtymology?.literalMeaning ?? '',
    resolvedEtymology?.originNote ?? '',
  ]
    .filter(Boolean)
    .join(' — ');

  const localValues = buildLocalSuggestedValues({
    familyName,
    originPlace,
    craftOrTradition,
    etymologyText,
    locale,
    excludeLabels,
  });

  if (!isOpenRouterConfigured()) {
    return NextResponse.json({
      values: localValues,
      source: 'local' as const,
      fallbackReason: 'unconfigured' as const,
    });
  }

  const languageLabel = locale === 'en' ? 'English' : 'Dutch';
  const systemPrompt = [
    'You are an insightful European heraldic advisor helping a family articulate their authentic core values before designing their coat of arms.',
    `Write strictly in natural, understated, idiomatic ${languageLabel}.`,
    'Generate EXACTLY 6 context-specific, culturally authentic family values tailored directly to THIS family’s surname meaning, place/region of origin (e.g. West-Flemish polders like Lo-Reninge/Westhoek, historic guild towns like Brugge/Gent, port cities like Antwerpen/Rotterdam, university cities like Leuven, etc.), and craft/tradition.',
    'RULES:',
    '- Each label should be concise (1 to 3 words), dignified, and specific to this family’s world — avoid repeating generic boilerplate labels.',
    '- Description: 1 crisp sentence (max 120 characters) explaining what this value means in daily family life.',
    '- Reason: 1 brief sentence connecting the value to their surname, region, or craft.',
    `- mappedValueId MUST be one of: ${CANONICAL_VALUE_IDS.join(', ')}.`,
    `- tincture MUST be one of: ${CANONICAL_TINCTURE_IDS.join(', ')}. Distribute tinctures thoughtfully across the 6 items (do NOT make them all azuur!).`,
    '- NEVER repeat any label in the excluded list.',
    'Return strict JSON:',
    '{ "values": [{ "id": string, "label": string, "description": string, "mappedValueId": ValueId, "tincture": TinctureId, "reason": string }] }',
  ].join('\n');

  const userLines = [
    `Locale: ${locale} (${languageLabel})`,
    `Family name: ${familyName || '(not yet entered)'}`,
    etymologyText ? `Surname etymology: ${etymologyText}` : null,
    originPlace ? `Origin place / region: ${originPlace}` : null,
    craftOrTradition ? `Craft or family tradition: ${craftOrTradition}` : null,
    excludeLabels.length > 0
      ? `EXCLUDED labels (do not repeat): ${excludeLabels.join(' | ')}`
      : null,
  ].filter(Boolean);

  const shouldCache = excludeLabels.length === 0;
  const cacheKey = shouldCache
    ? `values:${locale}:${familyName.toLowerCase()}:${originPlace.toLowerCase()}:${craftOrTradition.toLowerCase()}`
    : undefined;

  const aiResult = await requestOpenRouterJson<RawAiValuesPayload>({
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userLines.join('\n') },
    ],
    temperature: excludeLabels.length > 0 ? 0.8 : 0.65,
    maxTokens: 1200,
    cacheKey,
  });

  if (!aiResult.ok) {
    return NextResponse.json({
      values: localValues,
      source: 'local' as const,
      fallbackReason: aiResult.reason,
    });
  }

  const rawList = Array.isArray(aiResult.data?.values)
    ? (aiResult.data.values as RawAiValueItem[])
    : [];

  const seenLabels = new Set<string>(
    excludeLabels.map(normalizeComparisonKey).filter(Boolean)
  );
  const seenIds = new Set<string>();
  const accepted: SuggestedValueItem[] = [];

  for (let i = 0; i < rawList.length; i++) {
    const item = rawList[i];
    if (!item || typeof item !== 'object') continue;

    const label =
      typeof item.label === 'string' ? item.label.trim().slice(0, 48) : '';
    const description =
      typeof item.description === 'string'
        ? item.description.trim().slice(0, 180)
        : '';
    const reason =
      typeof item.reason === 'string' ? item.reason.trim().slice(0, 180) : undefined;

    if (!label || !description) continue;
    const labelKey = normalizeComparisonKey(label);
    if (!labelKey || seenLabels.has(labelKey)) continue;

    const mappedValueId: ValueId = isValidValueId(item.mappedValueId)
      ? item.mappedValueId
      : CANONICAL_VALUE_IDS[i % CANONICAL_VALUE_IDS.length];

    const tincture: TinctureId = isValidTinctureId(item.tincture)
      ? item.tincture
      : getValue(mappedValueId).tincture;

    let id =
      typeof item.id === 'string' && item.id.trim()
        ? slugifyId(item.id, i)
        : slugifyId(label, i);
    if (seenIds.has(id)) {
      id = `${id}-${i + 1}`;
    }

    seenLabels.add(labelKey);
    seenIds.add(id);

    accepted.push({
      id,
      label,
      description,
      mappedValueId,
      tincture,
      reason,
    });

    if (accepted.length === 6) break;
  }

  if (accepted.length === 0) {
    return NextResponse.json({
      values: localValues,
      source: 'local' as const,
      fallbackReason: 'filtered_empty' as const,
    });
  }

  // Pad to 6 from context-adapted local values if AI returned fewer than 6 valid items
  if (accepted.length < 6) {
    for (const candidate of localValues) {
      if (accepted.length >= 6) break;
      const key = normalizeComparisonKey(candidate.label);
      if (!seenLabels.has(key) && !seenIds.has(candidate.id)) {
        seenLabels.add(key);
        seenIds.add(candidate.id);
        accepted.push(candidate);
      }
    }
  }

  return NextResponse.json({
    values: accepted.slice(0, 6),
    source: 'openrouter' as const,
    model: aiResult.model,
    cached: aiResult.cached,
  });
}
