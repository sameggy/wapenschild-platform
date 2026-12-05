import { getCharge } from '@/data/charges';
import {
  getDivision,
  getOrdinary,
  getShieldShape,
  getValue,
} from '@/data/surveyOptions';
import { getTincture, isColour, isMetal } from '@/data/tinctures';
import type {
  ChargeId,
  CoatOfArmsConfig,
  DossierColorMeaning,
  DossierData,
  DossierElement,
  DossierSymbolDeepMeaning,
  EtymologyAnalysis,
  SurveyAnswers,
  SymbolismItem,
  SymbolismStory,
  TinctureId,
} from '@/types/heraldry';
import { generateBlazon, generateShortBlazon, resolveRibbonMotto } from './blazon';
import { detectCantingArms } from './canting';
import { analyzePersonalContext } from './contextAnalyzer';
import { analyzeSurnameEtymology, normalizeSurname } from './etymology';
import { resolveMottoPillars } from './mottoSynthesizer';

export interface DossierOptions {
  locale?: 'nl' | 'en';
  aiEtymology?: EtymologyAnalysis | null;
}

function resolveDossierEtymology(
  familyName: string,
  locale: 'nl' | 'en',
  aiEtymology?: EtymologyAnalysis | null
): EtymologyAnalysis {
  const local = analyzeSurnameEtymology(familyName, locale);
  if (!aiEtymology) return local;
  const aiNorm =
    aiEtymology.normalized?.trim().toLowerCase() ||
    normalizeSurname(aiEtymology.surname || '');
  const matchesFamily = Boolean(aiNorm && aiNorm === local.normalized);
  const matchesLocale =
    !aiEtymology.locale || aiEtymology.locale === locale;
  return matchesFamily && matchesLocale ? aiEtymology : local;
}

function getCleanCustomValues(answers?: Partial<SurveyAnswers>): string[] {
  if (!Array.isArray(answers?.customValues)) return [];
  const seen = new Set<string>();
  const clean: string[] = [];
  for (const raw of answers.customValues) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      clean.push(trimmed);
    }
  }
  return clean;
}

/**
 * Computes a deterministic 32-bit FNV-1a hash as a 4-char uppercase hex suffix.
 */
function shortStableHash(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return ((hash >>> 0) & 0xffff).toString(16).toUpperCase().padStart(4, '0');
}

function extractInitials(familyName: string): string {
  const words = familyName
    .trim()
    .replace(/[^a-zA-ZÀ-ÿ\s-]/g, '')
    .split(/[\s-]+/)
    .filter(Boolean);

  if (words.length === 0) return 'WAP';
  if (words.length === 1) {
    return words[0].slice(0, 3).toUpperCase();
  }
  return words
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase();
}

/**
 * Generates a deterministic archival reference code like `WP-2026-EGG-4F2A`.
 */
export function generateCrestReferenceId(config: CoatOfArmsConfig): string {
  const year =
    config.foundedYear && /^\d{4}$/.test(config.foundedYear.trim())
      ? config.foundedYear.trim()
      : '2026';
  const initials = extractInitials(config.familyName);
  const fingerprint = [
    config.familyName.trim().toLowerCase(),
    config.shieldShape,
    config.division,
    config.fieldColor,
    config.secondaryFieldColor ?? '',
    config.ordinary,
    config.ordinaryColor ?? '',
    config.mainCharge,
    config.chargeColor,
    config.chargeLayout,
    config.chiefCharge ?? '',
    config.chiefChargeColor ?? '',
    config.chiefCenterCharge ?? '',
    config.chiefCenterChargeColor ?? '',
    config.ornaments,
    config.motto.trim().toLowerCase(),
    config.useLatinMotto ? 'la' : 'nl',
  ].join('|');

  return `WP-${year}-${initials}-${shortStableHash(fingerprint)}`;
}

function collectUsedTincturesWithRoles(
  config: CoatOfArmsConfig
): Array<{ tincture: TinctureId; role: string }> {
  const rolesByTincture = new Map<TinctureId, string[]>();

  const add = (t: TinctureId | undefined, role: string) => {
    if (!t) return;
    const existing = rolesByTincture.get(t) ?? [];
    if (!existing.includes(role)) {
      existing.push(role);
    }
    rolesByTincture.set(t, existing);
  };

  add(config.fieldColor, 'Schildveld');
  if (config.division !== 'plain' && config.secondaryFieldColor) {
    add(config.secondaryFieldColor, 'Schildverdeling');
  }
  if (config.ordinary !== 'none' && config.ordinaryColor) {
    add(config.ordinaryColor, getOrdinary(config.ordinary).label);
  }
  add(config.chargeColor, getCharge(config.mainCharge).name);

  if (config.chargeLayout === 'chief-triad') {
    const flank = config.chiefCharge ?? 'peony';
    const center = config.chiefCenterCharge ?? 'star-8';
    add(
      config.chiefChargeColor ?? config.chargeColor,
      getCharge(flank).pluralName
    );
    add(
      config.chiefCenterChargeColor ?? 'goud',
      getCharge(center).name
    );
  } else if (
    config.chiefCharge &&
    (config.chargeLayout === 'in-chief-two' ||
      (config.chargeLayout === 'with-ordinary' && config.ordinary === 'chief'))
  ) {
    add(
      config.chiefChargeColor ?? config.chargeColor,
      getCharge(config.chiefCharge).pluralName
    );
  }

  return Array.from(rolesByTincture.entries()).map(([tincture, roles]) => ({
    tincture,
    role: roles.join(' & '),
  }));
}

function buildDeepSymbolParagraphs(
  chargeId: ChargeId,
  tinctureId: TinctureId,
  role: 'main' | 'flanking' | 'center',
  familyName: string,
  etymology: ReturnType<typeof analyzeSurnameEtymology>,
  answers?: Partial<SurveyAnswers>,
  locale: 'nl' | 'en' = 'nl'
): string[] {
  const info = getCharge(chargeId);
  const tincture = getTincture(tinctureId);
  const place = answers?.originPlace?.trim();
  const craft = answers?.craftOrTradition?.trim();
  const story = answers?.familyStory?.trim();
  const customValues = getCleanCustomValues(answers);
  const isEn = locale === 'en';

  const paragraphs: string[] = [];

  if (isEn) {
    if (
      role === 'main' &&
      etymology.confidence !== 'inferred' &&
      etymology.suggestedCharge === chargeId
    ) {
      paragraphs.push(
        `As a canting central emblem in ${tincture.englishName.toLowerCase()}, this charge directly echoes the meaning of the surname ${familyName} ("${etymology.literalMeaning}").`
      );
    } else {
      paragraphs.push(
        `Rendered in ${tincture.englishName.toLowerCase()}, this classical heraldic figure brings timeless legibility and symbolic weight to the shield of ${familyName}.`
      );
    }

    const contextPieces = [
      place ? `ancestral ties to ${place}` : '',
      craft ? `the family tradition of ${craft}` : '',
      customValues.length > 0
        ? `personal family values such as ${customValues.join(', ')}`
        : '',
    ].filter(Boolean);

    if (contextPieces.length > 0) {
      paragraphs.push(
        `For the ${familyName} family, it weaves together ${contextPieces.join(' and ')} into an enduring mark meant to be passed down across generations.`
      );
    } else if (story) {
      paragraphs.push(
        `Shaped around your family story ("${story.slice(0, 140)}${story.length > 140 ? '…' : ''}"), it carries a personal layer beyond generic heraldic ornament.`
      );
    } else {
      paragraphs.push(
        `Balanced within the shield composition, it serves as the lasting visual signature of the ${familyName} lineage.`
      );
    }

    return paragraphs;
  }

  // Paragraph 1: Historical heraldic meaning & visual form
  if (role === 'main' && etymology.confidence !== 'inferred' && etymology.suggestedCharge === chargeId) {
    paragraphs.push(
      `Als sprekend hoofdfiguur vertaalt ${info.article} ${info.name.toLowerCase()} in ${tincture.name.toLowerCase()} rechtstreeks de betekenis van de familienaam ${familyName} ("${etymology.literalMeaning}"). ${info.symbolism}`
    );
  } else if (chargeId === 'peony') {
    paragraphs.push(
      `De pioen (Paeonia) dankt haar naam aan Paeon, de geneesheer uit de oudheid. In ${tincture.name.toLowerCase()} met gouden hart belichaamt zij toegewijde zorg, geneeskunde, bescheiden eerbaarheid en bloeiende familiebanden.`
    );
  } else if (chargeId === 'star-8') {
    paragraphs.push(
      `De achtpuntige ster in ${tincture.name.toLowerCase()} functioneert in de klassieke heraldiek als lichtbaken en kompas. Haar acht stralen staan voor helder inzicht, oriëntatie en toekomstgerichtheid over alle windstreken heen.`
    );
  } else {
    paragraphs.push(
      `${info.name} in ${tincture.name.toLowerCase()} is een krachtig teken van ${info.shortMeaning.toLowerCase()}. ${info.symbolism}`
    );
  }

  const customSuffix =
    customValues.length > 0
      ? ` Ook de eigen familiewaarden (${customValues.join(', ')}) klinken hierin door.`
      : '';

  // Paragraph 2: Personal connection weaving in originPlace, craftOrTradition, customValues, and familyStory
  if (role === 'main') {
    if (place && craft) {
      paragraphs.push(
        `Voor het geslacht ${familyName} verbindt dit centrale beeld de wortels in ${place} met de familietraditie van ${craft}. Zo blijft de visuele kern van het schild onlosmakelijk verbonden met zowel herkomst als roeping.${customSuffix}`
      );
    } else if (place) {
      paragraphs.push(
        `Voor de familie ${familyName} verankert dit centrale motief de band met ${place} in een blijvend herkenbaar familiewapen dat door generaties heen zijn kracht behoudt.${customSuffix}`
      );
    } else if (craft) {
      paragraphs.push(
        `Binnen het familiewapen ${familyName} geeft ${info.article} ${info.name.toLowerCase()} een waardige heraldische vorm aan de traditie van ${craft}.${customSuffix}`
      );
    } else if (story) {
      paragraphs.push(
        `In samenhang met het eigen familieverhaal ("${story.slice(0, 140)}${story.length > 140 ? '…' : ''}") draagt dit hoofdsymbool een persoonlijke laag die verder reikt dan algemene heraldische vorm.${customSuffix}`
      );
    } else {
      paragraphs.push(
        `Geplaatst in het hart van het schild vormt ${info.article} ${info.name.toLowerCase()} het blijvende herkenningsteken van de familie ${familyName}.${customSuffix}`
      );
    }
  } else if (role === 'flanking') {
    if (craft) {
      paragraphs.push(
        `In het schildhoofd flankeren twee ${info.pluralName.toLowerCase()} het centrale baken als rechtstreekse verwijzing naar ${craft}${place ? ` in en rond ${place}` : ''}. De symmetrische plaatsing drukt balans, zorgvuldigheid en wederkerigheid uit.`
      );
    } else if (story) {
      paragraphs.push(
        `De twee flankerende ${info.pluralName.toLowerCase()} in het schildhoofd verweven het persoonlijke familieverhaal met het hoofdsymbool en brengen harmonie en rust in de bovenzijde van het schild.`
      );
    } else {
      paragraphs.push(
        `De twee ${info.pluralName.toLowerCase()} aan weerszijden van het schildhoofd ondersteunen de hoofdfiguur en symboliseren ${info.shortMeaning.toLowerCase()} binnen de familie.`
      );
    }
  } else {
    // Center chief beacon
    if (story) {
      paragraphs.push(
        `Als centraal teken in het schildhoofd — en herhaald in het helmteken — brengt ${info.article} ${info.name.toLowerCase()} de geest van het familieverhaal samen: "${story.slice(0, 160)}${story.length > 160 ? '…' : ''}".`
      );
    } else if (place || craft) {
      const contextBits = [place, craft].filter(Boolean).join(' en ');
      paragraphs.push(
        `Op het hoogste punt van het schild verbindt ${info.article} ${info.name.toLowerCase()} het verleden met de toekomst en verlicht zij het pad van de familie vanuit ${contextBits}.`
      );
    } else {
      paragraphs.push(
        `Centraal boven de hoofdfiguur verenigt ${info.article} ${info.name.toLowerCase()} de verschillende lagen van het wapen tot één helder kompas voor komende generaties.`
      );
    }
  }

  return paragraphs;
}

/**
 * Generates the complete 7-section editorial DossierData (inspired by classical Flemish family dossiers):
 * 1. Title & Overview metadata
 * 2. Surname Etymology (morpheme breakdown & linguistic origin)
 * 3. Heraldic Structure (numbered elements 1..5)
 * 4. Tincture Symbolism (each color + 3 tailored virtue bullets)
 * 5. Deep Symbolism (each charge with medallion data & personal context paragraphs)
 * 6. Motto Philosophy (Dutch + optional Latin + 3 pillars)
 * 7. Official Dutch Blazon
 */
export function generateDossier(
  config: CoatOfArmsConfig,
  answers?: Partial<SurveyAnswers>,
  options?: DossierOptions
): DossierData {
  const locale = options?.locale ?? 'nl';
  const familyName = config.familyName.trim() || (locale === 'en' ? 'Your Family' : 'Uw Familie');
  const referenceId = generateCrestReferenceId(config);
  const etymology = resolveDossierEtymology(
    familyName,
    locale,
    options?.aiEtymology
  );
  const context = analyzePersonalContext(answers ?? {});
  const customValues = getCleanCustomValues(answers);

  const fieldTincture = getTincture(config.fieldColor);
  const secondaryTincture =
    config.division !== 'plain' && config.secondaryFieldColor
      ? getTincture(config.secondaryFieldColor)
      : null;
  const mainInfo = getCharge(config.mainCharge);
  const mainTincture = getTincture(config.chargeColor);
  const shapeInfo = getShieldShape(config.shieldShape);
  const divisionInfo = getDivision(config.division);
  const ordinaryInfo =
    config.ordinary !== 'none' ? getOrdinary(config.ordinary) : null;
  const ordinaryTincture =
    config.ordinary !== 'none' && config.ordinaryColor
      ? getTincture(config.ordinaryColor)
      : null;

  // Determine mantling tinctures for element 4
  const mantlingColour = isColour(config.fieldColor)
    ? fieldTincture
    : isColour(config.chargeColor)
      ? mainTincture
      : getTincture('azuur');
  const mantlingMetal = isMetal(config.chargeColor)
    ? mainTincture
    : isMetal(config.fieldColor)
      ? fieldTincture
      : getTincture('zilver');

  // Numbered Heraldic Elements (1..5)
  const elements: DossierElement[] = [];

  // 1. Veld
  elements.push({
    number: 1,
    category: 'veld',
    title: secondaryTincture
      ? `${divisionInfo.label} van ${fieldTincture.name} en ${secondaryTincture.name}`
      : `Veld van ${fieldTincture.name}`,
    subtitle: `${shapeInfo.label} — ${fieldTincture.commonName}`,
    description: secondaryTincture
      ? `${divisionInfo.description} Het samenspel van ${fieldTincture.name.toLowerCase()} en ${secondaryTincture.name.toLowerCase()} draagt het volledige schild.`
      : fieldTincture.symbolism,
  });

  // 2. Hoofdfiguur
  elements.push({
    number: 2,
    category: 'hoofdfiguur',
    title: `${mainInfo.name} van ${mainTincture.name}`,
    subtitle:
      etymology.confidence !== 'inferred' &&
      etymology.suggestedCharge === config.mainCharge
        ? `Sprekend op "${etymology.literalMeaning}"`
        : mainInfo.shortMeaning,
    description:
      etymology.confidence !== 'inferred' &&
      etymology.suggestedCharge === config.mainCharge
        ? `${mainInfo.name} verbeeldt rechtstreeks de naam ${familyName} ("${etymology.literalMeaning}"). ${mainInfo.symbolism}`
        : mainInfo.symbolism,
  });

  // 3. Schildhoofd / Begeleiding / Herautstuk
  if (config.chargeLayout === 'chief-triad') {
    const flankInfo = getCharge(config.chiefCharge ?? 'peony');
    const flankTincture = getTincture(
      config.chiefChargeColor ?? config.chargeColor
    );
    const centerInfo = getCharge(config.chiefCenterCharge ?? 'star-8');
    const centerTincture = getTincture(config.chiefCenterChargeColor ?? 'goud');

    elements.push({
      number: 3,
      category: 'schildhoofd',
      title: `Schildhoofd met ${flankInfo.pluralName.toLowerCase()} & ${centerInfo.name.toLowerCase()}`,
      subtitle: `Twee ${flankInfo.pluralName.toLowerCase()} van ${flankTincture.name.toLowerCase()} rond ${centerInfo.article} ${centerInfo.name.toLowerCase()} van ${centerTincture.name.toLowerCase()}`,
      description: `Boven de hoofdfiguur verenigt het schildhoofd twee flankerende ${flankInfo.pluralName.toLowerCase()} (${flankInfo.shortMeaning.toLowerCase()}) met centraal ${centerInfo.article} ${centerInfo.name.toLowerCase()} (${centerInfo.shortMeaning.toLowerCase()})${
        context.signals[0]
          ? ` — geïnspireerd door ${context.signals[0].narrativeCue}`
          : ''
      }.`,
    });
  } else if (ordinaryInfo && ordinaryTincture) {
    elements.push({
      number: 3,
      category: 'schildhoofd',
      title: `${ordinaryInfo.label} van ${ordinaryTincture.name}`,
      subtitle: ordinaryInfo.subtitle,
      description: `${ordinaryInfo.symbolism} Uitgevoerd in ${ordinaryTincture.name.toLowerCase()} zorgt dit klassieke herautstuk voor structuur en balans op het schild.`,
    });
  } else if (config.chargeLayout === 'in-chief-two' && config.chiefCharge) {
    const chiefInfo = getCharge(config.chiefCharge);
    const chiefTincture = getTincture(
      config.chiefChargeColor ?? config.chargeColor
    );
    elements.push({
      number: 3,
      category: 'schildhoofd',
      title: `Twee ${chiefInfo.pluralName.toLowerCase()} van ${chiefTincture.name}`,
      subtitle: 'Begeleiding in het schildhoofd',
      description: `In de bovenzijde van het schild begeleiden twee ${chiefInfo.pluralName.toLowerCase()} de hoofdfiguur als teken van ${chiefInfo.shortMeaning.toLowerCase()}.`,
    });
  } else {
    elements.push({
      number: 3,
      category: 'schildhoofd',
      title:
        config.chargeLayout === 'three-2-1'
          ? 'Klassieke triade (2 en 1)'
          : 'Zuivere enkele plaatsing',
      subtitle: 'Heraldische eenvoud & leesbaarheid',
      description:
        config.chargeLayout === 'three-2-1'
          ? 'De drievoudige 2-1-plaatsing is een geliefde Vlaams-Nederlandse klassieker die het schild harmonieus vult.'
          : 'Door het veld vrij te houden rond de hoofdfiguur bereikt het schild maximale herkenbaarheid, van groot drukwerk tot zegelring.',
    });
  }

  // 4. Helm & Dekkleden
  const crestChargeInfo = getCharge(config.crestCharge ?? config.mainCharge);
  const crestTincture = getTincture(
    config.chargeLayout === 'chief-triad' &&
      config.chiefCenterCharge &&
      config.crestCharge === config.chiefCenterCharge &&
      config.chiefCenterChargeColor
      ? config.chiefCenterChargeColor
      : config.chargeColor
  );

  elements.push({
    number: 4,
    category: 'helm',
    title:
      config.ornaments === 'none'
        ? 'Zuiver wapenschild'
        : config.ornaments === 'helmet'
          ? 'Steekhelm & dekkleden'
          : 'Steekhelm, dekkleden & helmteken',
    subtitle:
      config.ornaments === 'none'
        ? 'Eigentijdse uitvoering zonder helm'
        : `Dekkleden van ${mantlingColour.name.toLowerCase()}, gevoerd van ${mantlingMetal.name.toLowerCase()}`,
    description:
      config.ornaments === 'full'
        ? `Een gesloten stalen steekhelm — het eerbiedwaardige teken van de burgerlijke heraldiek in Vlaanderen en Nederland — met wrong, vloeiende dekkleden en als helmteken ${crestChargeInfo.blazonCrest} van ${crestTincture.name.toLowerCase()}.`
        : config.ornaments === 'helmet'
          ? 'Een gesloten stalen steekhelm met wrong en acanthusdekkleden in de hoofdkleuren van het schild verleent het wapen klassieke waardigheid.'
          : 'Het zuivere wapenschild zonder helm of dekkleden legt alle nadruk op de geometrische kracht van het schildontwerp.',
  });

  // 5. Wapenspreuk
  const displayOnRibbon = resolveRibbonMotto(config);
  const resolvedMotto = resolveMottoPillars(
    config.motto,
    config.mottoLatin,
    answers,
    locale
  );

  elements.push({
    number: 5,
    category: 'wapenspreuk',
    title: displayOnRibbon ? `“${displayOnRibbon}”` : 'Persoonlijk familiedevies',
    subtitle:
      config.useLatinMotto && resolvedMotto.dutch
        ? `Nederlands: ${resolvedMotto.dutch}`
        : resolvedMotto.latin
          ? `Latijn: ${resolvedMotto.latin}`
          : 'Nederlandse wapenspreuk',
    description: displayOnRibbon
      ? `Gedragen op een devieslint van ${mantlingColour.name.toLowerCase()} onder het schild vat deze spreuk de levenshouding samen die de familie ${familyName} wil doorgeven.`
      : `Het schild kan op elk moment worden vervolledigd met een persoonlijke Nederlandse of Latijnse wapenspreuk.`,
  });

  // Color Meanings (each used tincture + 3 tailored virtue bullets)
  const chosenValueLabels = [
    ...(answers?.values ?? []).map((v) => getValue(v).label),
    ...customValues,
  ];
  const colorMeanings: DossierColorMeaning[] = collectUsedTincturesWithRoles(
    config
  ).map(({ tincture, role }) => {
    const info = getTincture(tincture);
    const matchingValues = (answers?.values ?? []).filter(
      (v) => getValue(v).tincture === tincture
    );
    const virtues: [string, string, string] = [...info.virtues];
    if (matchingValues[0]) {
      const valOpt = getValue(matchingValues[0]);
      virtues[0] = `${valOpt.label} — ${valOpt.subtitle.toLowerCase()}`;
    }

    return {
      tincture,
      name: info.name,
      commonName: info.commonName,
      hex: info.hex,
      role,
      summary:
        matchingValues.length > 0
          ? `${info.symbolism} Sluit binnen dit wapen rechtstreeks aan bij de gekozen kernwaarde ${getValue(matchingValues[0]).label.toLowerCase()}.`
          : info.symbolism,
      virtues,
    };
  });

  // Deep Symbol Meanings (for SymbolMedallion cards)
  const symbolDeepMeanings: DossierSymbolDeepMeaning[] = [];
  const addedCharges = new Set<ChargeId>();

  const pushSymbol = (
    chargeId: ChargeId,
    tincture: TinctureId,
    fieldColor: TinctureId,
    role: 'main' | 'flanking' | 'center'
  ) => {
    if (addedCharges.has(chargeId)) return;
    addedCharges.add(chargeId);
    const info = getCharge(chargeId);
    const tInfo = getTincture(tincture);
    symbolDeepMeanings.push({
      chargeId,
      tincture,
      fieldColor,
      title: role === 'flanking' ? info.pluralName : info.name,
      subtitle:
        chargeId === 'peony' && tincture !== 'goud'
          ? `${tInfo.name}, geknopt van goud`
          : `${tInfo.name} op ${getTincture(fieldColor).name.toLowerCase()}`,
      paragraphs: buildDeepSymbolParagraphs(
        chargeId,
        tincture,
        role,
        familyName,
        etymology,
        answers,
        locale
      ),
    });
  };

  pushSymbol(config.mainCharge, config.chargeColor, config.fieldColor, 'main');

  if (config.chargeLayout === 'chief-triad') {
    const centerId = config.chiefCenterCharge ?? 'star-8';
    const centerColor = config.chiefCenterChargeColor ?? 'goud';
    const flankId = config.chiefCharge ?? 'peony';
    const flankColor = config.chiefChargeColor ?? config.chargeColor;
    const chiefField =
      config.ordinary === 'chief' && config.ordinaryColor
        ? config.ordinaryColor
        : config.fieldColor;

    pushSymbol(centerId, centerColor, chiefField, 'center');
    pushSymbol(flankId, flankColor, chiefField, 'flanking');
  } else if (
    config.chiefCharge &&
    (config.chargeLayout === 'in-chief-two' ||
      (config.chargeLayout === 'with-ordinary' && config.ordinary === 'chief'))
  ) {
    const chiefField =
      config.ordinary === 'chief' && config.ordinaryColor
        ? config.ordinaryColor
        : config.fieldColor;
    pushSymbol(
      config.chiefCharge,
      config.chiefChargeColor ?? config.chargeColor,
      chiefField,
      'flanking'
    );
  }

  // Motto Philosophy
  const mottoIntro =
    locale === 'en'
      ? chosenValueLabels.length > 0
        ? `The motto articulates the compass of the ${familyName} family in three enduring pillars, anchored in ${chosenValueLabels.map((l) => l.toLowerCase()).join(', ')}.`
        : `The motto distils the character and guiding ethos of the ${familyName} lineage into three timeless pillars.`
      : chosenValueLabels.length > 0
        ? `De wapenspreuk verwoordt het kompas van de familie ${familyName} in drie dragende pijlers, verankerd in ${chosenValueLabels.map((l) => l.toLowerCase()).join(', ')}.`
        : `De wapenspreuk vat het karakter en de levenshouding van het geslacht ${familyName} samen in drie tijdloze pijlers.`;

  return {
    familyName,
    foundedYear: config.foundedYear?.trim() || undefined,
    originPlace: answers?.originPlace?.trim() || undefined,
    craftOrTradition: answers?.craftOrTradition?.trim() || undefined,
    referenceId,
    etymology,
    elements,
    colorMeanings,
    symbolDeepMeanings,
    mottoPhilosophy: {
      dutch: resolvedMotto.dutch || displayOnRibbon,
      latin: resolvedMotto.latin,
      displayOnRibbon: displayOnRibbon || resolvedMotto.dutch,
      intro: mottoIntro,
      pillars: resolvedMotto.pillars,
    },
    blazon: generateBlazon(config),
    shortBlazon: generateShortBlazon(config),
  };
}

/**
 * Backward-compatible symbolism narrative builder used by Studio's StoryTab & WapenbriefSheet.
 * Produces structured provenance items and 3 readable Dutch narrative paragraphs.
 */
export function generateSymbolismStory(
  config: CoatOfArmsConfig,
  answers?: Partial<SurveyAnswers>,
  options?: DossierOptions
): SymbolismStory {
  const locale = options?.locale ?? 'nl';
  const familyName = config.familyName.trim() || 'Uw Familie';
  const referenceId = generateCrestReferenceId(config);
  const items: SymbolismItem[] = [];

  const fieldTincture = getTincture(config.fieldColor);
  const secondaryTincture =
    config.division !== 'plain' && config.secondaryFieldColor
      ? getTincture(config.secondaryFieldColor)
      : null;
  const chargeInfo = getCharge(config.mainCharge);
  const chargeTincture = getTincture(config.chargeColor);
  const ordinaryInfo =
    config.ordinary !== 'none' ? getOrdinary(config.ordinary) : null;
  const ordinaryTincture =
    config.ordinary !== 'none' && config.ordinaryColor
      ? getTincture(config.ordinaryColor)
      : null;
  const divisionInfo = getDivision(config.division);
  const shapeInfo = getShieldShape(config.shieldShape);
  const etymology = resolveDossierEtymology(
    familyName,
    locale,
    options?.aiEtymology
  );
  const canting = detectCantingArms(familyName);
  const customValues = getCleanCustomValues(answers);

  items.push({
    element: 'field',
    label: `Schildveld in ${fieldTincture.name} (${fieldTincture.commonName})`,
    tincture: config.fieldColor,
    meaning: fieldTincture.symbolism,
  });

  if (secondaryTincture) {
    items.push({
      element: 'division',
      label: `${divisionInfo.label} met ${secondaryTincture.name}`,
      tincture: secondaryTincture.id,
      meaning: `${divisionInfo.description} ${secondaryTincture.shortMeaning}.`,
    });
  }

  if (ordinaryInfo && ordinaryTincture) {
    items.push({
      element: 'ordinary',
      label: `${ordinaryInfo.label} van ${ordinaryTincture.name}`,
      tincture: ordinaryTincture.id,
      meaning: `${ordinaryInfo.symbolism} Uitgevoerd in ${ordinaryTincture.name.toLowerCase()} (${ordinaryTincture.shortMeaning.toLowerCase()}).`,
    });
  }

  items.push({
    element: 'charge',
    label: `${chargeInfo.name} van ${chargeTincture.name}`,
    tincture: chargeTincture.id,
    meaning: chargeInfo.symbolism,
  });

  if (config.chargeLayout === 'chief-triad') {
    const flankInfo = getCharge(config.chiefCharge ?? 'peony');
    const flankTincture = getTincture(
      config.chiefChargeColor ?? config.chargeColor
    );
    const centerInfo = getCharge(config.chiefCenterCharge ?? 'star-8');
    const centerTincture = getTincture(config.chiefCenterChargeColor ?? 'goud');
    items.push({
      element: 'chief',
      label: `Schildhoofd: twee ${flankInfo.pluralName.toLowerCase()} van ${flankTincture.name} en ${centerInfo.article} ${centerInfo.name.toLowerCase()} van ${centerTincture.name}`,
      tincture: centerTincture.id,
      meaning: `In het schildhoofd flankeren twee ${flankInfo.pluralName.toLowerCase()} (${flankInfo.shortMeaning.toLowerCase()}) centraal ${centerInfo.article} ${centerInfo.name.toLowerCase()} (${centerInfo.shortMeaning.toLowerCase()}).`,
    });
  } else if (
    config.chiefCharge &&
    (config.chargeLayout === 'in-chief-two' ||
      (config.chargeLayout === 'with-ordinary' && config.ordinary === 'chief'))
  ) {
    const chiefInfo = getCharge(config.chiefCharge);
    const chiefTincture = getTincture(
      config.chiefChargeColor ?? config.chargeColor
    );
    items.push({
      element: 'chief',
      label: `Twee ${chiefInfo.pluralName.toLowerCase()} van ${chiefTincture.name}`,
      tincture: chiefTincture.id,
      meaning: `In het schildhoofd begeleiden twee ${chiefInfo.pluralName.toLowerCase()} de hoofdfiguur als symbool van ${chiefInfo.shortMeaning.toLowerCase()}.`,
    });
  }

  if (canting) {
    items.push({
      element: 'canting',
      label: `Sprekend wapen — "${etymology.literalMeaning}"`,
      meaning: etymology.originNote,
    });
  }

  if (config.ornaments !== 'none') {
    items.push({
      element: 'ornaments',
      label:
        config.ornaments === 'full'
          ? 'Steekhelm, wrong, dekkleden & helmteken'
          : 'Gesloten steekhelm met dekkleden',
      meaning:
        'Volgens de traditie van de Nederlandse en Vlaamse burgerlijke heraldiek draagt het schild een gesloten stalen steekhelm, met wrong en dekkleden in de hoofdkleuren van het schild.',
    });
  }

  const ribbonMotto = resolveRibbonMotto(config);
  if (config.showMotto && ribbonMotto) {
    const altNote =
      config.useLatinMotto && config.motto.trim()
        ? ` ("${config.motto.trim()}")`
        : config.mottoLatin?.trim()
          ? ` (Latijn: "${config.mottoLatin.trim()}")`
          : '';
    items.push({
      element: 'motto',
      label: `Wapenspreuk: "${ribbonMotto}"`,
      meaning: `Het devies${altNote} vat de levenshouding samen die de familie ${familyName} aan volgende generaties wil meegeven.`,
    });
  }

  const placeClause = answers?.originPlace?.trim()
    ? ` met wortels in ${answers.originPlace.trim()}`
    : '';
  const yearClause = config.foundedYear
    ? ` (traditie sinds ${config.foundedYear})`
    : '';
  const allValueLabels = [
    ...(answers?.values ?? []).map((v) => getValue(v).label.toLowerCase()),
    ...customValues.map((v) => v.toLowerCase()),
  ];
  const valuesClause =
    allValueLabels.length > 0
      ? ` De gekozen tincturen sluiten rechtstreeks aan bij de kernwaarden ${allValueLabels.join(', ')}.`
      : '';

  const p1 = `Het familiewapen van het geslacht ${familyName}${yearClause} is opgebouwd op ${shapeInfo.blazonLabel}${placeClause}. De achtergrond in ${fieldTincture.name.toLowerCase()}${
    secondaryTincture
      ? `, ${divisionInfo.label.toLowerCase()} met ${secondaryTincture.name.toLowerCase()},`
      : ''
  } verbeeldt ${fieldTincture.shortMeaning.toLowerCase()}.${valuesClause}`;

  const craftClause = answers?.craftOrTradition?.trim()
    ? ` Daarmee weerspiegelt de compositie de familietraditie van ${answers.craftOrTradition.trim()}.`
    : '';
  const ordinaryClause =
    ordinaryInfo && ordinaryTincture ? ` ${ordinaryInfo.symbolism}` : '';
  const cantingClause =
    etymology.confidence !== 'inferred'
      ? ` Bovendien bevat het schild een sprekend element op "${etymology.literalMeaning}": ${etymology.originNote}`
      : '';

  const p2 = `Centraal op het schild staat ${chargeInfo.article} ${chargeInfo.name.toLowerCase()} in ${chargeTincture.name.toLowerCase()}: ${chargeInfo.symbolism.charAt(0).toLowerCase()}${chargeInfo.symbolism.slice(1)}${ordinaryClause}${cantingClause}${craftClause}`;

  const ornamentClause =
    config.ornaments === 'full'
      ? `De gesloten stalen steekhelm met dekkleden en het helmteken (${getCharge(
          config.crestCharge ?? config.mainCharge
        ).blazonCrest}) voltooien het wapen in overeenstemming met de Vlaamse en Nederlandse burgerlijke wapenkunde.`
      : config.ornaments === 'helmet'
        ? 'De gesloten stalen steekhelm en dekkleden in de schildkleuren verlenen het wapen een waardige, klassieke uitstraling.'
        : 'Door te kiezen voor het zuivere wapenschild zonder helmteken ontstaat een helder, tijdloos teken dat zowel op papier als in een zegel scherp overkomt.';

  const mottoClause =
    config.showMotto && ribbonMotto
      ? ` Onder het schild draagt het devieslint de spreuk "${ribbonMotto}", als blijvend kompas voor het geslacht ${familyName}.`
      : ` Zo vormt dit ontwerp een duurzaam en herkenbaar familie-embleem voor de generaties ${familyName}.`;

  const p3 = `${ornamentClause}${mottoClause}`;

  return {
    headline: `Symboliek & Herkomst — Familiewapen ${familyName}`,
    referenceId,
    items,
    paragraphs: [p1, p2, p3],
  };
}
