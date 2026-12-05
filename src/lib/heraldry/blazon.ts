import { getCharge } from '@/data/charges';
import { getDivision, getOrdinary } from '@/data/surveyOptions';
import {
  getPreferredContrastTincture,
  getTincture,
  getTinctureAdjective,
  isColour,
  isMetal,
} from '@/data/tinctures';
import type { CoatOfArmsConfig, TinctureId } from '@/types/heraldry';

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
  const main = getCharge(config.mainCharge);
  const chargeTincture = getTincture(config.chargeColor).heraldicName;
  const chief = config.chiefCharge ? getCharge(config.chiefCharge) : null;
  const chiefTincture = getTincture(
    config.chiefChargeColor ?? config.chargeColor
  ).heraldicName;

  const hasOrdinary = config.ordinary !== 'none';
  const ordinary = hasOrdinary ? getOrdinary(config.ordinary) : null;
  const ordinaryTincture = config.ordinaryColor
    ? getTincture(config.ordinaryColor).heraldicName
    : getTincture(getPreferredContrastTincture(config.fieldColor)).heraldicName;

  // Case A: Shield with Chief (Schildhoofd)
  if (config.ordinary === 'chief' && ordinary) {
    let mainPart = '';
    if (config.chargeLayout === 'three-2-1') {
      mainPart = `drie ${main.blazonPlural} van ${chargeTincture}, geplaatst twee en een`;
    } else {
      mainPart = `${main.blazonSingular} van ${chargeTincture}`;
    }

    if (
      chief &&
      (config.chargeLayout === 'with-ordinary' ||
        config.chargeLayout === 'in-chief-two')
    ) {
      const chiefCount =
        config.chargeLayout === 'with-ordinary' &&
        config.shieldShape !== 'lozenge'
          ? 'drie'
          : 'twee';
      return `${mainPart}, en een schildhoofd van ${ordinaryTincture} beladen met ${chiefCount} ${chief.blazonPlural} van ${chiefTincture}`;
    }

    return `${mainPart}, en een schildhoofd van ${ordinaryTincture}`;
  }

  // Case B: Other ordinaries (fess, fess-wavy, pale, chevron, bend, cross)
  if (hasOrdinary && ordinary) {
    const ordPhrase = `${ordinary.blazonNoun} van ${ordinaryTincture}`;

    if (config.chargeLayout === 'with-ordinary') {
      return `${ordPhrase}, beladen met drie ${main.blazonPlural} van ${chargeTincture}`;
    }

    if (config.chargeLayout === 'three-2-1') {
      return `${ordPhrase}, vergezeld van drie ${main.blazonPlural} van ${chargeTincture}, twee boven en een onder`;
    }

    if (config.chargeLayout === 'in-chief-two') {
      const topCharge = chief ?? main;
      const topTincture = chief ? chiefTincture : chargeTincture;
      return `${ordPhrase}, vergezeld van ${main.blazonSingular} van ${chargeTincture} in de schildvoet en twee ${topCharge.blazonPlural} van ${topTincture} in het schildhoofd`;
    }

    return `${ordPhrase}, vergezeld van ${main.blazonSingular} van ${chargeTincture}`;
  }

  // Case C: No ordinary
  if (config.chargeLayout === 'three-2-1') {
    return `drie ${main.blazonPlural} van ${chargeTincture}, geplaatst twee en een`;
  }

  if (config.chargeLayout === 'in-chief-two') {
    const topCharge = chief ?? main;
    const topTincture = chief ? chiefTincture : chargeTincture;
    return `${main.blazonSingular} van ${chargeTincture}, in het schildhoofd vergezeld van twee ${topCharge.blazonPlural} van ${topTincture}`;
  }

  return `${main.blazonSingular} van ${chargeTincture}`;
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
      ? `${fieldPhrase} ${chargesPhrase}.`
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
    const crestCharge = getCharge(config.crestCharge ?? config.mainCharge);
    const crestTincture = getTincture(config.chargeColor).heraldicName;
    sentences.push(
      `Helmteken: ${crestCharge.blazonCrest} van ${crestTincture}.`
    );
  }

  if (config.showMotto && config.motto.trim().length > 0) {
    const cleanMotto = config.motto.trim().toUpperCase();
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
  return config.division === 'plain'
    ? `${fieldPhrase} ${chargesPhrase}.`
    : `${fieldPhrase}, over alles heen ${chargesPhrase}.`;
}
