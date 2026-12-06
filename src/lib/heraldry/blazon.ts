import { getCharge } from '@/data/charges';
import { getDivision, getOrdinary } from '@/data/surveyOptions';
import {
  getPreferredContrastTincture,
  getTincture,
  getTinctureAdjective,
  isColour,
  isMetal,
} from '@/data/tinctures';
import type {
  ChargeId,
  CoatOfArmsConfig,
  DivisionId,
  OrdinaryId,
  TinctureId,
} from '@/types/heraldry';

export type BlazonLocale = 'nl' | 'en';

const EN_DIVISION_PREFIX: Record<DivisionId, string> = {
  plain: '',
  'per-pale': 'Party per pale',
  'per-fess': 'Party per fess',
  quarterly: 'Quarterly',
  'per-bend': 'Party per bend',
  'per-chevron': 'Party per chevron',
};

const EN_ORDINARY_NOUN: Record<OrdinaryId, string> = {
  none: '',
  fess: 'a fess',
  'fess-wavy': 'a fess wavy',
  pale: 'a pale',
  chevron: 'a chevron',
  bend: 'a bend',
  cross: 'a cross',
  chief: 'a chief',
};

const EN_CHARGE_BLAZON: Record<
  ChargeId,
  { singular: string; plural: string; crest: string }
> = {
  lion: {
    singular: 'a lion rampant',
    plural: 'lions rampant',
    crest: 'a demi-lion rampant',
  },
  eagle: {
    singular: 'an eagle displayed',
    plural: 'eagles displayed',
    crest: 'a demi-eagle displayed',
  },
  swan: {
    singular: 'a swan naiant',
    plural: 'swans naiant',
    crest: 'a demi-swan',
  },
  stag: {
    singular: 'a stag springing',
    plural: 'stags springing',
    crest: 'a demi-stag',
  },
  oak: {
    singular: 'an oak tree eradicated',
    plural: 'oak trees eradicated',
    crest: 'an oak branch fructed',
  },
  wheat: {
    singular: 'a wheat garb',
    plural: 'wheat garbs',
    crest: 'a wheat garb',
  },
  rose: {
    singular: 'a heraldic rose',
    plural: 'heraldic roses',
    crest: 'a heraldic rose',
  },
  peony: {
    singular: 'a peony',
    plural: 'peonies',
    crest: 'a peony',
  },
  'fleur-de-lis': {
    singular: 'a fleur-de-lis',
    plural: 'fleurs-de-lis',
    crest: 'a fleur-de-lis',
  },
  'triple-mount': {
    singular: 'a triple mount',
    plural: 'triple mounts',
    crest: 'a triple mount',
  },
  ship: {
    singular: 'a three-masted sailing ship',
    plural: 'sailing ships',
    crest: 'a demi-ship',
  },
  anchor: {
    singular: 'an anchor',
    plural: 'anchors',
    crest: 'an anchor erect',
  },
  tower: {
    singular: 'a tower embattled',
    plural: 'towers embattled',
    crest: 'a tower embattled',
  },
  bridge: {
    singular: 'a three-arched bridge',
    plural: 'bridges',
    crest: 'a stone bridge arch',
  },
  windmill: {
    singular: 'a windmill',
    plural: 'windmills',
    crest: 'four windmill sails in saltire',
  },
  key: {
    singular: 'a key erect',
    plural: 'keys',
    crest: 'a key erect',
  },
  'star-8': {
    singular: 'an eight-pointed star',
    plural: 'eight-pointed stars',
    crest: 'an eight-pointed star',
  },
  crown: {
    singular: 'an open coronet',
    plural: 'open coronets',
    crest: 'an open coronet',
  },
  book: {
    singular: 'an open book',
    plural: 'open books',
    crest: 'an open book',
  },
};

const EN_TINCTURE_LETTER_ADJECTIVE: Record<TinctureId, string> = {
  goud: 'gold',
  zilver: 'silver',
  keel: 'red',
  azuur: 'blue',
  sinopel: 'green',
  sabel: 'black',
  purper: 'purple',
};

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
  plural: boolean,
  locale: BlazonLocale = 'nl'
): string {
  if (locale === 'en') {
    const enCharge = EN_CHARGE_BLAZON[chargeId] ?? EN_CHARGE_BLAZON.lion;
    const tinctureName = getTincture(tinctureId).englishName;
    const noun = plural ? enCharge.plural : enCharge.singular;

    if (chargeId === 'peony' && tinctureId !== 'goud') {
      return `${noun} ${tinctureName} seeded Or`;
    }
    return `${noun} ${tinctureName}`;
  }

  const info = getCharge(chargeId);
  const tinctureName = getTincture(tinctureId).heraldicName;
  const noun = plural ? info.blazonPlural : info.blazonSingular;

  // Classic Flemish-Dutch blazon detail: silver/coloured peonies have golden stamen centers
  if (chargeId === 'peony' && tinctureId !== 'goud') {
    return `${noun} van ${tinctureName}, geknopt van goud`;
  }

  return `${noun} van ${tinctureName}`;
}

function buildFieldPhrase(
  config: CoatOfArmsConfig,
  locale: BlazonLocale = 'nl'
): string {
  if (locale === 'en') {
    const primary = getTincture(config.fieldColor).englishName;
    if (config.division === 'plain' || !config.secondaryFieldColor) {
      return primary;
    }
    const secondary = getTincture(config.secondaryFieldColor).englishName;
    const prefix = EN_DIVISION_PREFIX[config.division] ?? '';
    return prefix ? `${prefix} ${primary} and ${secondary}` : `${primary} and ${secondary}`;
  }

  const primary = getTincture(config.fieldColor).heraldicName;
  if (config.division === 'plain' || !config.secondaryFieldColor) {
    return `In ${primary}`;
  }
  const secondary = getTincture(config.secondaryFieldColor).heraldicName;
  const divisionInfo = getDivision(config.division);
  return `${divisionInfo.blazonPrefix} ${primary} en ${secondary}`;
}

function buildChargesPhrase(
  config: CoatOfArmsConfig,
  locale: BlazonLocale = 'nl'
): string {
  const isEn = locale === 'en';
  const mainSingular = formatChargeWithTincture(
    config.mainCharge,
    config.chargeColor,
    false,
    locale
  );
  const mainPlural = formatChargeWithTincture(
    config.mainCharge,
    config.chargeColor,
    true,
    locale
  );

  const chiefChargeId = config.chiefCharge;
  const chiefTinctureId = config.chiefChargeColor ?? config.chargeColor;

  const hasOrdinary = config.ordinary !== 'none';
  const ordinary = hasOrdinary ? getOrdinary(config.ordinary) : null;
  const ordinaryTinctureInfo = config.ordinaryColor
    ? getTincture(config.ordinaryColor)
    : getTincture(getPreferredContrastTincture(config.fieldColor));
  const ordinaryTincture = isEn
    ? ordinaryTinctureInfo.englishName
    : ordinaryTinctureInfo.heraldicName;

  // Case 0: Chief-triad composition (dramatic main charge + chief with 2 flanking charges around 1 central charge)
  if (config.chargeLayout === 'chief-triad') {
    const flankingId = chiefChargeId ?? 'peony';
    const centerId = config.chiefCenterCharge ?? 'star-8';
    const centerTinctureId = config.chiefCenterChargeColor ?? 'goud';

    const flankingPhrase = formatChargeWithTincture(
      flankingId,
      chiefTinctureId,
      true,
      locale
    );
    const centerPhrase = formatChargeWithTincture(
      centerId,
      centerTinctureId,
      false,
      locale
    );

    if (config.ordinary === 'chief' && ordinary) {
      return isEn
        ? `${mainSingular}, and on a chief ${ordinaryTincture} two ${flankingPhrase} flanking ${centerPhrase}`
        : `${mainSingular}, en een schildhoofd van ${ordinaryTincture} beladen met twee ${flankingPhrase}, ter weerszijden van ${centerPhrase}`;
    }

    if (hasOrdinary && ordinary) {
      const ordPhrase = isEn
        ? `${EN_ORDINARY_NOUN[config.ordinary] ?? 'a fess'} ${ordinaryTincture}`
        : `${ordinary.blazonNoun} van ${ordinaryTincture}`;
      return isEn
        ? `${ordPhrase}, accompanied by ${mainSingular}; in chief two ${flankingPhrase} flanking ${centerPhrase}`
        : `${ordPhrase}, vergezeld van ${mainSingular}; in het schildhoofd twee ${flankingPhrase}, ter weerszijden van ${centerPhrase}`;
    }

    return isEn
      ? `${mainSingular}; in chief two ${flankingPhrase} flanking ${centerPhrase}`
      : `${mainSingular}; vergezeld in het schildhoofd van twee ${flankingPhrase}, ter weerszijden van ${centerPhrase}`;
  }

  // Case A: Shield with Chief (Schildhoofd)
  if (config.ordinary === 'chief' && ordinary) {
    const mainPart =
      config.chargeLayout === 'three-2-1'
        ? isEn
          ? `three ${mainPlural}, two and one`
          : `drie ${mainPlural}, geplaatst twee en een`
        : mainSingular;

    if (
      chiefChargeId &&
      (config.chargeLayout === 'with-ordinary' ||
        config.chargeLayout === 'in-chief-two')
    ) {
      const useThree =
        config.chargeLayout === 'with-ordinary' &&
        config.shieldShape !== 'lozenge';
      const chiefCount = isEn
        ? useThree
          ? 'three'
          : 'two'
        : useThree
          ? 'drie'
          : 'twee';
      const chiefPhrase = formatChargeWithTincture(
        chiefChargeId,
        chiefTinctureId,
        true,
        locale
      );
      return isEn
        ? `${mainPart}, and a chief ${ordinaryTincture} charged with ${chiefCount} ${chiefPhrase}`
        : `${mainPart}, en een schildhoofd van ${ordinaryTincture} beladen met ${chiefCount} ${chiefPhrase}`;
    }

    return isEn
      ? `${mainPart}, and a chief ${ordinaryTincture}`
      : `${mainPart}, en een schildhoofd van ${ordinaryTincture}`;
  }

  // Case B: Other ordinaries (fess, fess-wavy, pale, chevron, bend, cross)
  if (hasOrdinary && ordinary) {
    const ordPhrase = isEn
      ? `${EN_ORDINARY_NOUN[config.ordinary]} ${ordinaryTincture}`
      : `${ordinary.blazonNoun} van ${ordinaryTincture}`;

    if (config.chargeLayout === 'with-ordinary') {
      return isEn
        ? `${ordPhrase} charged with three ${mainPlural}`
        : `${ordPhrase}, beladen met drie ${mainPlural}`;
    }

    if (config.chargeLayout === 'three-2-1') {
      return isEn
        ? `${ordPhrase} between three ${mainPlural}, two in chief and one in base`
        : `${ordPhrase}, vergezeld van drie ${mainPlural}, twee boven en een onder`;
    }

    if (config.chargeLayout === 'in-chief-two') {
      const topId = chiefChargeId ?? config.mainCharge;
      const topTinctureId = chiefChargeId ? chiefTinctureId : config.chargeColor;
      const topPhrase = formatChargeWithTincture(
        topId,
        topTinctureId,
        true,
        locale
      );
      return isEn
        ? `${ordPhrase}, accompanied by ${mainSingular} in base and two ${topPhrase} in chief`
        : `${ordPhrase}, vergezeld van ${mainSingular} in de schildvoet en twee ${topPhrase} in het schildhoofd`;
    }

    return isEn
      ? `${ordPhrase}, accompanied by ${mainSingular}`
      : `${ordPhrase}, vergezeld van ${mainSingular}`;
  }

  // Case C: No ordinary
  if (config.chargeLayout === 'three-2-1') {
    return isEn
      ? `three ${mainPlural}, two and one`
      : `drie ${mainPlural}, geplaatst twee en een`;
  }

  if (config.chargeLayout === 'in-chief-two') {
    const topId = chiefChargeId ?? config.mainCharge;
    const topTinctureId = chiefChargeId ? chiefTinctureId : config.chargeColor;
    const topPhrase = formatChargeWithTincture(
      topId,
      topTinctureId,
      true,
      locale
    );
    return isEn
      ? `${mainSingular}, accompanied in chief by two ${topPhrase}`
      : `${mainSingular}, in het schildhoofd vergezeld van twee ${topPhrase}`;
  }

  return mainSingular;
}

export function resolveRibbonMotto(config: CoatOfArmsConfig): string {
  if (config.useLatinMotto && config.mottoLatin?.trim()) {
    return config.mottoLatin.trim();
  }
  return (config.motto ?? '').trim();
}

/**
 * Generates an authentic, grammatically natural Dutch (`'nl'`, default) or
 * classical English (`'en'`) heraldic blazon describing the shield field/division,
 * ordinary, charges, helmet, mantling, crest, and motto.
 */
export function generateBlazon(
  config: CoatOfArmsConfig,
  locale: BlazonLocale = 'nl'
): string {
  const isEn = locale === 'en';
  const fieldPhrase = buildFieldPhrase(config, locale);
  const chargesPhrase = buildChargesPhrase(config, locale);

  const shieldSentence = isEn
    ? config.division === 'plain'
      ? `${fieldPhrase}, ${chargesPhrase}.`
      : `${fieldPhrase}, overall ${chargesPhrase}.`
    : config.division === 'plain'
      ? config.chargeLayout === 'chief-triad' && config.ordinary === 'none'
        ? `${fieldPhrase}, ${chargesPhrase}.`
        : `${fieldPhrase} ${chargesPhrase}.`
      : `${fieldPhrase}, over alles heen ${chargesPhrase}.`;

  const sentences: string[] = [shieldSentence];
  const { colour, metal } = resolveMantlingTinctures(config);
  const colourName = isEn
    ? getTincture(colour).englishName
    : getTincture(colour).heraldicName;
  const metalName = isEn
    ? getTincture(metal).englishName
    : getTincture(metal).heraldicName;

  if (config.ornaments === 'helmet' || config.ornaments === 'full') {
    sentences.push(
      isEn
        ? `On the shield a closed steel tilting helmet with torse and mantling ${colourName} lined ${metalName}.`
        : `Op het schild een gesloten steekhelm van staal, met wrong en dekkleden van ${colourName}, gevoerd van ${metalName}.`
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
    const crestTincture = isEn
      ? getTincture(crestTinctureId).englishName
      : getTincture(crestTinctureId).heraldicName;
    const enCrest = EN_CHARGE_BLAZON[crestChargeId] ?? EN_CHARGE_BLAZON.lion;
    sentences.push(
      isEn
        ? `Crest: ${enCrest.crest} ${crestTincture}.`
        : `Helmteken: ${crestCharge.blazonCrest} van ${crestTincture}.`
    );
  }

  const ribbonMotto = resolveRibbonMotto(config);
  if (config.showMotto && ribbonMotto.length > 0) {
    const cleanMotto = ribbonMotto.toUpperCase();
    const letterAdj = isEn
      ? EN_TINCTURE_LETTER_ADJECTIVE[metal] ?? 'gold'
      : getTinctureAdjective(metal);
    sentences.push(
      isEn
        ? `Motto: "${cleanMotto}" in ${letterAdj} letters on a scroll ${colourName}.`
        : `Wapenspreuk: "${cleanMotto}" in ${letterAdj} letters op een lint van ${colourName}.`
    );
  }

  return sentences.join(' ');
}

/**
 * Generates a short 1-sentence shield-only blazon ideal for preview strips and gallery cards.
 */
export function generateShortBlazon(
  config: CoatOfArmsConfig,
  locale: BlazonLocale = 'nl'
): string {
  const isEn = locale === 'en';
  const fieldPhrase = buildFieldPhrase(config, locale);
  const chargesPhrase = buildChargesPhrase(config, locale);

  if (isEn) {
    if (config.division === 'plain') {
      return `${fieldPhrase}, ${chargesPhrase}.`;
    }
    return `${fieldPhrase}, overall ${chargesPhrase}.`;
  }

  if (config.division === 'plain') {
    return config.chargeLayout === 'chief-triad' && config.ordinary === 'none'
      ? `${fieldPhrase}, ${chargesPhrase}.`
      : `${fieldPhrase} ${chargesPhrase}.`;
  }
  return `${fieldPhrase}, over alles heen ${chargesPhrase}.`;
}
