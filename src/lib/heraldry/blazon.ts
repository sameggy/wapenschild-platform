import { getCharge } from '@/data/charges';
import { getDivision, getOrdinary } from '@/data/surveyOptions';
import {
  getPreferredContrastTincture,
  getTincture,
  getTinctureAdjective,
  isColour,
  isMetal,
} from '@/data/tinctures';
import type { ChargeId, CoatOfArmsConfig, TinctureId } from '@/types/heraldry';

function resolveMantlingTinctures(config: CoatOfArmsConfig): {
  colour: TinctureId;
  metal: TinctureId;
} {
  const candidates: TinctureId[] = [
    config.fieldColor,
    config.chargeColor,
    ...(config.secondaryFieldColor ? [config.secondaryFieldColor] : []),
    ...(config.ordinaryColor ? [config.ordinaryColor] : []),
  ];

  const colour =
    candidates.find((t) => isColour(t)) ??
    getPreferredContrastTincture(config.fieldColor);
  const metal =
    candidates.find((t) => isMetal(t)) ??
    getPreferredContrastTincture(colour);

  return { colour, metal };
}

function formatChargeWithTincture(
  chargeId: ChargeId,
  tinctureId: TinctureId,
  plural: boolean
): string {
  const info = getCharge(chargeId);
  const tinctureName = getTincture(tinctureId).heraldicName;
  const noun = plural ? info.blazonPlural : info.blazonSingular;

  // Classic Flemish-Dutch blazon detail: silver/coloured peonies have golden stamen centers
  if (chargeId === 'peony' && tinctureId !== 'goud') {
    return `${noun} van ${tinctureName}, geknopt van goud`;
  }

  return `${noun} van ${tinctureName}`;
}

function buildFieldPhrase(config: CoatOfArmsConfig): string {
  const primary = getTincture(config.fieldColor).heraldicName;
  if (config.division === 'plain' || !config.secondaryFieldColor) {
    return `In ${primary}`;
  }
  const secondary = getTincture(config.secondaryFieldColor).heraldicName;
  const divisionInfo = getDivision(config.division);
  return `${divisionInfo.blazonPrefix} ${primary} en ${secondary}`;
}

function buildChargesPhrase(config: CoatOfArmsConfig): string {
  const mainSingular = formatChargeWithTincture(
    config.mainCharge,
    config.chargeColor,
    false
  );
  const mainPlural = formatChargeWithTincture(
    config.mainCharge,
    config.chargeColor,
    true
  );

  const chiefChargeId = config.chiefCharge;
  const chiefTinctureId = config.chiefChargeColor ?? config.chargeColor;

  const hasOrdinary = config.ordinary !== 'none';
  const ordinary = hasOrdinary ? getOrdinary(config.ordinary) : null;
  const ordinaryTincture = config.ordinaryColor
    ? getTincture(config.ordinaryColor).heraldicName
    : getTincture(getPreferredContrastTincture(config.fieldColor)).heraldicName;

  // Case 0: Chief-triad composition (dramatic main charge + chief with 2 flanking charges around 1 central charge)
  if (config.chargeLayout === 'chief-triad') {
    const flankingId = chiefChargeId ?? 'peony';
    const centerId = config.chiefCenterCharge ?? 'star-8';
    const centerTinctureId = config.chiefCenterChargeColor ?? 'goud';

    const flankingPhrase = formatChargeWithTincture(
      flankingId,
      chiefTinctureId,
      true
    );
    const centerPhrase = formatChargeWithTincture(
      centerId,
      centerTinctureId,
      false
    );

    if (config.ordinary === 'chief' && ordinary) {
      return `${mainSingular}, en een schildhoofd van ${ordinaryTincture} beladen met twee ${flankingPhrase}, ter weerszijden van ${centerPhrase}`;
    }

    if (hasOrdinary && ordinary) {
      const ordPhrase = `${ordinary.blazonNoun} van ${ordinaryTincture}`;
      return `${ordPhrase}, vergezeld van ${mainSingular}; in het schildhoofd twee ${flankingPhrase}, ter weerszijden van ${centerPhrase}`;
    }

    return `${mainSingular}; vergezeld in het schildhoofd van twee ${flankingPhrase}, ter weerszijden van ${centerPhrase}`;
  }

  // Case A: Shield with Chief (Schildhoofd)
  if (config.ordinary === 'chief' && ordinary) {
    const mainPart =
      config.chargeLayout === 'three-2-1'
        ? `drie ${mainPlural}, geplaatst twee en een`
        : mainSingular;

    if (
      chiefChargeId &&
      (config.chargeLayout === 'with-ordinary' ||
        config.chargeLayout === 'in-chief-two')
    ) {
      const chiefCount =
        config.chargeLayout === 'with-ordinary' &&
        config.shieldShape !== 'lozenge'
          ? 'drie'
          : 'twee';
      const chiefPhrase = formatChargeWithTincture(
        chiefChargeId,
        chiefTinctureId,
        true
      );
      return `${mainPart}, en een schildhoofd van ${ordinaryTincture} beladen met ${chiefCount} ${chiefPhrase}`;
    }

    return `${mainPart}, en een schildhoofd van ${ordinaryTincture}`;
  }

  // Case B: Other ordinaries (fess, fess-wavy, pale, chevron, bend, cross)
  if (hasOrdinary && ordinary) {
    const ordPhrase = `${ordinary.blazonNoun} van ${ordinaryTincture}`;

    if (config.chargeLayout === 'with-ordinary') {
      return `${ordPhrase}, beladen met drie ${mainPlural}`;
    }

    if (config.chargeLayout === 'three-2-1') {
      return `${ordPhrase}, vergezeld van drie ${mainPlural}, twee boven en een onder`;
    }

    if (config.chargeLayout === 'in-chief-two') {
      const topId = chiefChargeId ?? config.mainCharge;
      const topTinctureId = chiefChargeId ? chiefTinctureId : config.chargeColor;
      const topPhrase = formatChargeWithTincture(topId, topTinctureId, true);
      return `${ordPhrase}, vergezeld van ${mainSingular} in de schildvoet en twee ${topPhrase} in het schildhoofd`;
    }

    return `${ordPhrase}, vergezeld van ${mainSingular}`;
  }

  // Case C: No ordinary
  if (config.chargeLayout === 'three-2-1') {
    return `drie ${mainPlural}, geplaatst twee en een`;
  }

  if (config.chargeLayout === 'in-chief-two') {
    const topId = chiefChargeId ?? config.mainCharge;
    const topTinctureId = chiefChargeId ? chiefTinctureId : config.chargeColor;
    const topPhrase = formatChargeWithTincture(topId, topTinctureId, true);
    return `${mainSingular}, in het schildhoofd vergezeld van twee ${topPhrase}`;
  }

  return mainSingular;
}

export function resolveRibbonMotto(config: CoatOfArmsConfig): string {
  if (config.useLatinMotto && config.mottoLatin?.trim()) {
    return config.mottoLatin.trim();
  }
  return config.motto.trim();
}

/**
 * Generates an authentic, grammatically natural Dutch heraldic blazon (blazoenering)
 * describing the shield field/division, ordinary, charges, helmet, mantling, crest, and motto.
 */
export function generateBlazon(config: CoatOfArmsConfig): string {
  const fieldPhrase = buildFieldPhrase(config);
  const chargesPhrase = buildChargesPhrase(config);

  const shieldSentence =
    config.division === 'plain'
      ? config.chargeLayout === 'chief-triad' && config.ordinary === 'none'
        ? `${fieldPhrase}, ${chargesPhrase}.`
        : `${fieldPhrase} ${chargesPhrase}.`
      : `${fieldPhrase}, over alles heen ${chargesPhrase}.`;

  const sentences: string[] = [shieldSentence];
  const { colour, metal } = resolveMantlingTinctures(config);
  const colourName = getTincture(colour).heraldicName;
  const metalName = getTincture(metal).heraldicName;

  if (config.ornaments === 'helmet' || config.ornaments === 'full') {
    sentences.push(
      `Op het schild een gesloten steekhelm van staal, met wrong en dekkleden van ${colourName}, gevoerd van ${metalName}.`
    );
  }

  if (config.ornaments === 'full') {
    const crestChargeId = config.crestCharge ?? config.mainCharge;
    const crestCharge = getCharge(crestChargeId);
    const crestTinctureId =
      config.chargeLayout === 'chief-triad' &&
      config.chiefCenterCharge &&
      crestChargeId === config.chiefCenterCharge &&
      config.chiefCenterChargeColor
        ? config.chiefCenterChargeColor
        : config.chargeColor;
    const crestTincture = getTincture(crestTinctureId).heraldicName;
    sentences.push(
      `Helmteken: ${crestCharge.blazonCrest} van ${crestTincture}.`
    );
  }

  const ribbonMotto = resolveRibbonMotto(config);
  if (config.showMotto && ribbonMotto.length > 0) {
    const cleanMotto = ribbonMotto.toUpperCase();
    const letterAdj = getTinctureAdjective(metal);
    sentences.push(
      `Wapenspreuk: "${cleanMotto}" in ${letterAdj} letters op een lint van ${colourName}.`
    );
  }

  return sentences.join(' ');
}

/**
 * Generates a short 1-sentence shield-only blazon ideal for preview strips and gallery cards.
 */
export function generateShortBlazon(config: CoatOfArmsConfig): string {
  const fieldPhrase = buildFieldPhrase(config);
  const chargesPhrase = buildChargesPhrase(config);
  if (config.division === 'plain') {
    return config.chargeLayout === 'chief-triad' && config.ordinary === 'none'
      ? `${fieldPhrase}, ${chargesPhrase}.`
      : `${fieldPhrase} ${chargesPhrase}.`;
  }
  return `${fieldPhrase}, over alles heen ${chargesPhrase}.`;
}
