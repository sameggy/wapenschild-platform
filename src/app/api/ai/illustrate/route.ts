import { NextResponse } from 'next/server';
import { getTincture, isColour, isMetal } from '@/data/tinctures';
import {
  IllustrateRequestSchema,
  isOpenRouterConfigured,
  requestOpenRouterImage,
} from '@/lib/ai';
import { generateBlazon, resolveRibbonMotto } from '@/lib/heraldry/blazon';
import { generateCrestReferenceId } from '@/lib/heraldry/story';
import type { ChargeId, CoatOfArmsConfig, DivisionId, OrdinaryId, ShieldShape, TinctureId } from '@/types/heraldry';

const SHIELD_SHAPE_DESCRIPTIONS: Record<ShieldShape, string> = {
  french: 'classic French-Flemish heraldic heater shield with gently rounded base and subtle point',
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
  peony: 'a stylized heraldic peony blossom with lush symmetrical petals and a golden centre',
  'fleur-de-lis': 'a crisp classical heraldic fleur-de-lis',
  ship: 'a traditional European single-masted heraldic sailing ship with billowing sail',
  anchor: 'a vertical heraldic naval anchor with crossbar and ring',
  tower: 'a masonry embattled castle tower with arched doorway',
  bridge: 'a classical three-arched stone masonry bridge',
  key: 'an upright medieval heraldic key with ornate trefoil bow',
  'star-8': 'a sharp symmetrical eight-pointed heraldic star (estoile / mullet of eight points)',
  'triple-mount': 'a classical European heraldic triple mount (trimount / drieberg) of three rounded hill peaks rising neatly from the base of the shield, centre peak tallest',
  windmill: 'a traditional Flemish-Dutch post windmill with four symmetrical lattice sails',
  crown: 'an open classical heraldic coronet with fleuron leaves',
  book: 'an open heraldic leather-bound book showing crisp lined pages',
};

function describeTincture(id: TinctureId): string {
  const info = getTincture(id);
  return `${info.englishName} (${info.commonName.toLowerCase()}, ${info.hex})`;
}

export function buildHeraldicIllustrationPrompt(
  config: CoatOfArmsConfig,
  blazon?: string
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
        ? `In the lower half (base) of the shield: ${mainChargeDesc}. In the upper section (chief) arranged symmetrically in a horizontal triad: two identical ${flankDesc} flanking a central ${centerDesc}.`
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

  // Mantling tinctures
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
    ornamentClause = `Above the shield: a finely engraved closed polished steel tournament helmet (Flemish burgher steekhelm), topped with a twisted torse (wreath) and graceful symmetrical hand-painted acanthus-leaf mantling in ${describeTincture(mantlingColour)} doubled (lined) with ${describeTincture(mantlingMetal)}. No crest charge atop the helmet.`;
  } else {
    const crestChargeId = config.crestCharge ?? config.mainCharge;
    const crestColor =
      config.chargeLayout === 'chief-triad' &&
      config.chiefCenterCharge &&
      crestChargeId === config.chiefCenterCharge &&
      config.chiefCenterChargeColor
        ? config.chiefCenterChargeColor
        : config.chargeColor;
    ornamentClause = `Above the shield: a finely engraved closed polished steel tournament helmet (Flemish burgher steekhelm) facing slightly left, topped with a twisted torse (wreath) in ${describeTincture(mantlingColour)} and ${describeTincture(mantlingMetal)}, flowing symmetrical acanthus-leaf mantling in ${describeTincture(mantlingColour)} lined with ${describeTincture(mantlingMetal)}, and issuing from the torse as the crest: ${CHARGE_ENGLISH_DESCRIPTIONS[crestChargeId]} in ${describeTincture(crestColor)}.`;
  }

  const ribbonMotto = resolveRibbonMotto(config);
  const mottoClause =
    config.showMotto && ribbonMotto
      ? `Beneath the shield: an elegant unfurled heraldic motto scroll in ${describeTincture(mantlingColour)} lined in ${describeTincture(mantlingMetal)}, bearing the EXACT inscription "${ribbonMotto.toUpperCase()}" in crisp classical serif capitals — spelled letter-for-letter accurately with no typos.`
      : 'No motto scroll and no text anywhere in the image.';

  const officialBlazon = blazon?.trim() || generateBlazon(config);

  return [
    'Create a museum-grade hand-painted Flemish-Dutch classical heraldic coat of arms illustration (illuminated armorial plate style, reminiscent of 19th-century European Rietstap & Rijksmuseum archival armorial gouache and fine ink engraving).',
    '',
    'COMPOSITION & HERALDIC SPECIFICATION (FOLLOW STRICTLY):',
    `- Shield shape: ${SHIELD_SHAPE_DESCRIPTIONS[config.shieldShape]}.`,
    `- Field: ${fieldDesc}.`,
    ordinaryClause ? `- Ordinary: ${ordinaryClause}` : null,
    `- Charges & layout: ${layoutClause}`,
    `- Helmet, mantling & crest: ${ornamentClause}`,
    `- Motto ribbon: ${mottoClause}`,
    `- Reference blazon (Dutch): ${officialBlazon}`,
    '',
    'ARTISTIC & TECHNICAL CONSTRAINTS:',
    '- Centered vertical armorial achievement with generous clean breathing margin around the entire coat of arms.',
    '- Pure, flat, completely solid crisp white background (#FFFFFF) — no parchment texture, no frame, no drop shadow box, no vignette, no page edges.',
    '- Rich hand-painted heraldic gouache shading with crisp black archival ink outlines, subtle metallic sheen on gold and silver, refined painterly acanthus mantling.',
    '- STRICTLY NO extra labels, NO family name header, NO artist signature, NO watermarks, NO extraneous symbols beyond those specified above.',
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

  const parsed = IllustrateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Invalid illustration request.',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { config, blazon, locale } = parsed.data;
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

  const referenceId = generateCrestReferenceId(typedConfig);
  const prompt = buildHeraldicIllustrationPrompt(typedConfig, blazon);

  const result = await requestOpenRouterImage({
    prompt,
    cacheKey: `illustrate:${referenceId}`,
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
    cached: result.cached,
    source: 'ai' as const,
  });
}
