import { NextResponse } from 'next/server';
import { z } from 'zod';

export const maxDuration = 60;
import { getTincture, isColour, isMetal } from '@/data/tinctures';
import {
  IllustrateRequestSchema,
  isOpenRouterConfigured,
  requestOpenRouterImage,
  requestOpenRouterJson,
} from '@/lib/ai';
import { generateBlazon } from '@/lib/heraldry/blazon';
import { resolveMottoPillars } from '@/lib/heraldry/mottoSynthesizer';
import { generateCrestReferenceId } from '@/lib/heraldry/story';
import type {
  ChargeId,
  CoatOfArmsConfig,
  DivisionId,
  OrdinaryId,
  ShieldShape,
  TinctureId,
} from '@/types/heraldry';

const ExtendedIllustrateRequestSchema = IllustrateRequestSchema.extend({
  referenceImageDataUrl: z.string().max(4_000_000).optional(),
});

const SHIELD_SHAPE_DESCRIPTIONS: Record<ShieldShape, string> = {
  french:
    'classic French-Flemish heraldic heater shield with gently rounded base and subtle point',
  spanish: 'traditional Iberian-Flemish U-shaped rounded-base shield',
  english: 'classic medieval gothic heater shield with crisp pointed base',
  lozenge: 'traditional diamond-shaped heraldic lozenge shield',
};

const DIVISION_DESCRIPTIONS: Record<DivisionId, string> = {
  plain: 'solid undivided field',
  'per-pale': 'vertically divided per pale (left and right halves)',
  'per-fess': 'horizontally divided per fess (upper and lower halves)',
  quarterly: 'quartered into four equal alternating quadrants',
  'per-bend': 'diagonally divided per bend from upper-left to lower-right',
  'per-chevron': 'divided per chevron (inverted V partition)',
};

const ORDINARY_DESCRIPTIONS: Record<OrdinaryId, string> = {
  none: 'no ordinary',
  fess: 'a bold horizontal central band (fess)',
  'fess-wavy': 'a horizontal wavy river band (fess wavy)',
  pale: 'a bold vertical central stripe (pale)',
  chevron: 'a classic architectural chevron (inverted V band)',
  bend: 'a diagonal band from upper-left to lower-right (bend)',
  cross: 'a full-width classical heraldic cross',
  chief: 'a distinguished horizontal upper band (chief)',
};

const CHARGE_ENGLISH_DESCRIPTIONS: Record<ChargeId, string> = {
  lion: 'a heraldic lion rampant in crisp profile with raised forepaws and tufted tail',
  eagle: 'a heraldic eagle displayed with symmetrical outstretched wings',
  swan: 'a graceful heraldic swan swimming with arched neck and raised wings',
  stag: 'a noble heraldic stag springing with branched antlers',
  oak: 'an uprooted heraldic oak tree with rich balanced foliage and roots',
  wheat: 'a classical bound heraldic wheatsheaf (garb) tied cleanly at the waist',
  rose: 'a stylized five-petalled heraldic rose with golden centre and barbed sepals',
  peony:
    'a stylized heraldic peony blossom with lush symmetrical petals and a golden centre',
  'fleur-de-lis': 'a crisp classical heraldic fleur-de-lis',
  ship: 'a traditional European single-masted heraldic sailing ship with billowing sail',
  anchor: 'a vertical heraldic naval anchor with crossbar and ring',
  tower: 'a masonry embattled castle tower with arched doorway',
  bridge: 'a classical three-arched stone masonry bridge',
  key: 'an upright medieval heraldic key with ornate trefoil bow',
  'star-8':
    'a sharp symmetrical eight-pointed heraldic star (estoile / mullet of eight points)',
  'triple-mount':
    'a classical European heraldic triple mount (trimount / drieberg) of three rounded hill peaks anchored cleanly to the base of the shield, centre peak tallest',
  windmill:
    'a traditional Flemish-Dutch post windmill with four symmetrical lattice sails',
  crown: 'an open classical heraldic coronet with fleuron leaves',
  book: 'an open heraldic leather-bound book showing crisp lined pages',
};

const NON_LATIN_STOPWORDS = new Set([
  // English
  'the',
  'and',
  'for',
  'with',
  'through',
  'from',
  'we',
  'our',
  'by',
  'of',
  'to',
  'in',
  'on',
  'that',
  'this',
  'they',
  'rise',
  'lifting',
  'others',
  'together',
  'strength',
  'honor',
  'honour',
  'family',
  'always',
  'ever',
  'forward',
  'light',
  'heart',
  'hand',
  'hands',
  'roots',
  'every',
  'quiet',
  // Dutch
  'door',
  'voor',
  'met',
  'van',
  'wij',
  'ons',
  'onze',
  'naar',
  'het',
  'een',
  'de',
  'en',
  'op',
  'uit',
  'samen',
  'stijgen',
  'dragen',
  'anderen',
  'elkaar',
  'sterk',
  'trouw',
  'waar',
  'altijd',
  'licht',
  'kracht',
  'eer',
  'hart',
  'hand',
  'handen',
  'wortels',
  'groeien',
  'blijven',
  'bouwen',
  'tillen',
  'te',
  'aan',
  'bij',
  'tot',
]);

/**
 * Normalizes any candidate Latin motto into pure uppercase ASCII Latin letters
 * and single spaces (zero diacritics, zero punctuation glitches).
 */
export function sanitizeLatinMotto(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const cleaned = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();

  if (!cleaned) return '';
  const words = cleaned.split(' ').filter(Boolean).slice(0, 6);
  return words.join(' ').slice(0, 60).trim();
}

/**
 * Heuristically determines whether a motto string is already valid Classical Latin
 * rather than Dutch or English.
 */
export function isLikelyLatinMotto(text?: string | null): boolean {
  const sanitized = sanitizeLatinMotto(text);
  if (!sanitized) return false;
  const words = sanitized.toLowerCase().split(' ').filter(Boolean);
  if (words.length === 0) return false;
  // Reject obvious Dutch/English words (note: 'in' is valid in both Latin and English,
  // so only reject 'in' if paired with another non-Latin word or non-Latin endings)
  const definiteNonLatin = words.filter(
    (w) => w !== 'in' && NON_LATIN_STOPWORDS.has(w)
  );
  if (definiteNonLatin.length > 0) return false;
  // Reject words containing 'ij', 'oe', 'eu', 'aa', 'oo', 'ee', 'uu', 'w', 'k', 'y' typical of Dutch/English
  if (
    words.some(
      (w) =>
        /(?:ij|oe|aa|oo|ee|uu|ck|sh|th|wh|gh|ng|w)/.test(w) ||
        /[k]/.test(w)
    )
  ) {
    return false;
  }
  return true;
}

/**
 * Always resolves a crisp, noble, uppercase Classical Latin motto for the
 * Illustrated Edition scroll ribbon. Uses existing valid Latin, local canonical
 * motto library lookup, or OpenRouter Classical Latin translation as needed.
 */
export async function resolveClassicalLatinMotto(
  config: CoatOfArmsConfig
): Promise<string | null> {
  if (!config.showMotto) return null;

  // 1. Existing mottoLatin field if valid Latin
  if (config.mottoLatin && isLikelyLatinMotto(config.mottoLatin)) {
    return sanitizeLatinMotto(config.mottoLatin);
  }

  // 2. Existing motto field if it is already Classical Latin
  if (config.motto && isLikelyLatinMotto(config.motto)) {
    return sanitizeLatinMotto(config.motto);
  }

  // 3. Deterministic canonical library match (e.g. "Door anderen op te tillen, stijgen wij" -> "LEVANDO ALIOS ASCENDIMUS")
  const sourceMotto = config.motto?.trim() || config.mottoLatin?.trim() || '';
  if (sourceMotto) {
    const resolved = resolveMottoPillars(sourceMotto, config.mottoLatin);
    if (resolved.latin && isLikelyLatinMotto(resolved.latin)) {
      return sanitizeLatinMotto(resolved.latin);
    }
  }

  // 4. Live Classical Latin translation via OpenRouter JSON helper
  if (sourceMotto && isOpenRouterConfigured()) {
    const translationResult = await requestOpenRouterJson<{
      latinMotto?: string;
    }>({
      cacheKey: `latin-motto:${sourceMotto.toLowerCase()}`,
      temperature: 0.2,
      maxTokens: 300,
      timeoutMs: 6_000,
      messages: [
        {
          role: 'system',
          content:
            'You are a Classical Latin philologist and European heraldic scholar. Translate the given family motto into a crisp, noble, grammatically flawless Classical Latin heraldic motto of 2 to 5 words. Return ONLY a JSON object: {"latinMotto": "PURE UPPERCASE ASCII LATIN WORDS"}. Use ONLY standard Latin letters A-Z and single spaces — no punctuation, no macrons, no quotes, no explanations.',
        },
        {
          role: 'user',
          content: `Translate this family motto into a 2-5 word Classical Latin heraldic motto:\n"${sourceMotto}"`,
        },
      ],
    });

    if (translationResult.ok && translationResult.data?.latinMotto) {
      const candidate = sanitizeLatinMotto(translationResult.data.latinMotto);
      if (candidate && isLikelyLatinMotto(candidate)) {
        return candidate;
      }
    }
  }

  // 5. Fallback to sanitized mottoLatin if present, otherwise a dignified classical fallback
  const fallbackExisting = sanitizeLatinMotto(config.mottoLatin);
  if (fallbackExisting && isLikelyLatinMotto(fallbackExisting)) {
    return fallbackExisting;
  }

  return 'FIDE ET CONSTANTIA';
}

function describeTincture(id: TinctureId): string {
  const info = getTincture(id);
  return `${info.englishName} (${info.commonName.toLowerCase()}, ${info.hex})`;
}

export interface BuildIllustrationPromptOptions {
  latinMotto?: string | null;
  hasReferenceImage?: boolean;
}

export function buildHeraldicIllustrationPrompt(
  config: CoatOfArmsConfig,
  blazon?: string,
  options?: BuildIllustrationPromptOptions
): string {
  const fieldDesc =
    config.division === 'plain' || !config.secondaryFieldColor
      ? `a ${DIVISION_DESCRIPTIONS.plain} of ${describeTincture(config.fieldColor)}`
      : `a field ${DIVISION_DESCRIPTIONS[config.division]} of ${describeTincture(config.fieldColor)} and ${describeTincture(config.secondaryFieldColor)}`;

  const ordinaryClause =
    config.ordinary !== 'none' && config.ordinaryColor
      ? `Bearing ${ORDINARY_DESCRIPTIONS[config.ordinary]} in ${describeTincture(config.ordinaryColor)}.`
      : '';

  const mainChargeDesc = `${CHARGE_ENGLISH_DESCRIPTIONS[config.mainCharge]} in ${describeTincture(config.chargeColor)}`;

  let layoutClause: string;
  if (config.chargeLayout === 'chief-triad') {
    const flankId = config.chiefCharge ?? 'peony';
    const flankColor = config.chiefChargeColor ?? config.chargeColor;
    const centerId = config.chiefCenterCharge ?? 'star-8';
    const centerColor = config.chiefCenterChargeColor ?? 'goud';
    const flankDesc = `${CHARGE_ENGLISH_DESCRIPTIONS[flankId]} in ${describeTincture(flankColor)}`;
    const centerDesc = `${CHARGE_ENGLISH_DESCRIPTIONS[centerId]} in ${describeTincture(centerColor)}`;
    layoutClause =
      config.mainCharge === 'triple-mount'
        ? `Anchored cleanly to the lower base of the shield: ${mainChargeDesc}. Arranged symmetrically across the upper section (chief) in a horizontal triad: two identical ${flankDesc} flanking a central ${centerDesc}.`
        : `Centered in the lower/main portion of the shield: ${mainChargeDesc}. Arranged symmetrically across the upper section (chief): two identical ${flankDesc} flanking a central ${centerDesc}.`;
  } else if (config.chargeLayout === 'three-2-1') {
    layoutClause = `Three identical charges arranged in classic 2-over-1 triangle formation: ${mainChargeDesc}.`;
  } else if (config.chargeLayout === 'in-chief-two' && config.chiefCharge) {
    const flankColor = config.chiefChargeColor ?? config.chargeColor;
    layoutClause = `Main central charge: ${mainChargeDesc}. Accompanied in the upper chief by two smaller symmetrical ${CHARGE_ENGLISH_DESCRIPTIONS[config.chiefCharge]} in ${describeTincture(flankColor)}.`;
  } else if (
    config.chargeLayout === 'with-ordinary' &&
    config.ordinary === 'chief' &&
    config.chiefCharge
  ) {
    const flankColor = config.chiefChargeColor ?? config.fieldColor;
    layoutClause = `Main charge below the chief: ${mainChargeDesc}. On the chief band: two symmetrical ${CHARGE_ENGLISH_DESCRIPTIONS[config.chiefCharge]} in ${describeTincture(flankColor)}.`;
  } else {
    layoutClause = `Single bold, well-proportioned central charge: ${mainChargeDesc}.`;
  }

  // Mantling tinctures: primary colour outside, lined (doubled) with primary metal
  const mantlingColour = isColour(config.fieldColor)
    ? config.fieldColor
    : isColour(config.chargeColor)
      ? config.chargeColor
      : 'azuur';
  const mantlingMetal = isMetal(config.chargeColor)
    ? config.chargeColor
    : isMetal(config.fieldColor)
      ? config.fieldColor
      : 'zilver';

  let ornamentClause: string;
  if (config.ornaments === 'none') {
    ornamentClause =
      'Escutcheon (shield) ONLY — no helmet, no mantling, and no crest above the shield.';
  } else if (config.ornaments === 'helmet') {
    ornamentClause = `Directly above the shield: a finely engraved front-facing polished steel tilting helmet (Flemish burgher steekhelm), topped with a two-tone twisted torse (wreath) in ${describeTincture(mantlingColour)} and ${describeTincture(mantlingMetal)}, with symmetrical flowing acanthus-leaf mantling in ${describeTincture(mantlingColour)} lined with ${describeTincture(mantlingMetal)}. No crest charge atop the torse.`;
  } else {
    const crestChargeId = config.crestCharge ?? config.mainCharge;
    const crestColor =
      config.chargeLayout === 'chief-triad' &&
      config.chiefCenterCharge &&
      crestChargeId === config.chiefCenterCharge &&
      config.chiefCenterChargeColor
        ? config.chiefCenterChargeColor
        : config.chargeColor;
    ornamentClause = `Directly above the shield: a finely engraved front-facing polished steel tilting helmet (Flemish burgher steekhelm), topped with a two-tone twisted torse (wreath) in ${describeTincture(mantlingColour)} and ${describeTincture(mantlingMetal)}, symmetrical flowing acanthus-leaf mantling in ${describeTincture(mantlingColour)} lined with ${describeTincture(mantlingMetal)}, and a single clean crest issuing from atop the torse: ${CHARGE_ENGLISH_DESCRIPTIONS[crestChargeId]} in ${describeTincture(crestColor)}.`;
  }

  const effectiveLatinMotto = config.showMotto
    ? sanitizeLatinMotto(
        options?.latinMotto ??
          (config.mottoLatin && isLikelyLatinMotto(config.mottoLatin)
            ? config.mottoLatin
            : undefined) ??
          (config.motto && isLikelyLatinMotto(config.motto)
            ? config.motto
            : undefined) ??
          resolveMottoPillars(config.motto, config.mottoLatin).latin
      )
    : '';

  const mottoWords = effectiveLatinMotto
    ? effectiveLatinMotto.split(' ').filter(Boolean)
    : [];

  const mottoClause =
    config.showMotto && effectiveLatinMotto
      ? [
          `Beneath the shield: a graceful curved heraldic scroll ribbon with crisp dark ink borders in ${describeTincture(mantlingMetal)} (or pale archival vellum) with folded ends in ${describeTincture(mantlingColour)}.`,
          `EXACT SCROLL RIBBON TEXT (ALL UPPERCASE, SPELL LETTER-FOR-LETTER WITH ZERO TYPOS, ZERO EXTRA WORDS, ZERO WATERMARKS): "${effectiveLatinMotto}"`,
          `Exact word-by-word Latin spelling (${mottoWords.length} words): ${mottoWords.join(' | ')}. Every single letter must match "${effectiveLatinMotto}" in crisp dark classical Roman serif capitals, centered evenly along the curve of the ribbon.`,
        ].join('\n  ')
      : 'No motto scroll and strictly zero text or lettering anywhere in the image.';

  const officialBlazon = blazon?.trim() || generateBlazon(config);

  const referenceClause = options?.hasReferenceImage
    ? [
        'REFERENCE IMAGE FIDELITY (CRITICAL):',
        '- An exact vector reference image of this coat of arms is attached.',
        '- Follow its exact 1:1 layout, shield proportions, tincture placement, charge silhouettes, and spatial alignment faithfully.',
        '- Elevate the flat vector artwork into an authentic, museum-grade hand-inked and gouache-shaded European heraldic bookplate illustration while keeping every heraldic element in its exact position.',
        effectiveLatinMotto
          ? `- IMPORTANT: Regardless of any text shown on the reference ribbon, render ONLY the exact uppercase Classical Latin motto "${effectiveLatinMotto}" on the scroll ribbon.`
          : '- Do not include any text on the scroll ribbon.',
        '',
      ].join('\n')
    : '';

  return [
    'Create an authentic European museum heraldic bookplate illustration of this coat of arms (19th-century Flemish-Dutch archival armorial engraving & fine gouache style, reminiscent of Rietstap Armorial Général and Rijksmuseum heraldic plates).',
    '',
    referenceClause || null,
    'COMPOSITION & HERALDIC SPECIFICATION (FOLLOW STRICTLY):',
    `- Shield shape: ${SHIELD_SHAPE_DESCRIPTIONS[config.shieldShape]}.`,
    `- Field: ${fieldDesc}.`,
    ordinaryClause ? `- Ordinary: ${ordinaryClause}` : null,
    `- Charges & layout: ${layoutClause}`,
    `- Helmet, torse, mantling & crest: ${ornamentClause}`,
    `- Motto scroll ribbon:\n  ${mottoClause}`,
    `- Reference blazon (Dutch): ${officialBlazon}`,
    '',
    'ART DIRECTION & TECHNICAL CONSTRAINTS:',
    '- Crisp dark archival ink contours with refined flat-plus-subtle-gouache shading and restrained metallic lustre on gold and silver.',
    '- Pure, completely flat, solid #FFFFFF white background — zero parchment texture, zero frame, zero border lines, zero drop-shadow box, zero vignette, zero page edges.',
    '- Perfectly centered vertical armorial achievement with generous clean white breathing margin on all four sides.',
    '- STRICTLY NO extra labels, NO family surname header, NO artist signature, NO captions, NO watermarks, and NO extraneous symbols beyond those specified above.',
  ]
    .filter((line) => line !== null)
    .join('\n');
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

  const parsed = ExtendedIllustrateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Invalid illustration request.',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { config, blazon, locale, referenceImageDataUrl } = parsed.data;
  const typedConfig = config as CoatOfArmsConfig;

  if (!isOpenRouterConfigured()) {
    return NextResponse.json({
      imageUrl: null,
      error:
        locale === 'nl'
          ? 'AI-illustratie is momenteel niet geconfigureerd op deze server.'
          : 'AI illustration is currently not configured on this server.',
      source: 'unavailable' as const,
    });
  }

  const validRefImage =
    typeof referenceImageDataUrl === 'string' &&
    referenceImageDataUrl.trim().startsWith('data:image/')
      ? referenceImageDataUrl.trim()
      : undefined;

  const latinMotto = await resolveClassicalLatinMotto(typedConfig);
  const referenceId = generateCrestReferenceId(typedConfig);
  const prompt = buildHeraldicIllustrationPrompt(typedConfig, blazon, {
    latinMotto,
    hasReferenceImage: Boolean(validRefImage),
  });

  const mottoKey = latinMotto ? latinMotto.toLowerCase().replace(/\s+/g, '-') : 'none';
  const refKey = validRefImage ? 'ref' : 'noref';

  const result = await requestOpenRouterImage({
    prompt,
    referenceImageDataUrl: validRefImage,
    cacheKey: `illustrate:v2:${referenceId}:${mottoKey}:${refKey}`,
  });

  if (!result.ok || !result.imageUrl) {
    return NextResponse.json({
      imageUrl: null,
      error:
        result.error ||
        (locale === 'nl'
          ? 'Kon geen geïllustreerde editie genereren. Probeer het later opnieuw.'
          : 'Unable to generate illustrated edition right now. Please try again shortly.'),
      source: 'unavailable' as const,
    });
  }

  return NextResponse.json({
    imageUrl: result.imageUrl,
    model: result.model,
    latinMotto,
    cached: result.cached,
    source: 'ai' as const,
  });
}
