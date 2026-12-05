import { getCharge } from '@/data/charges';
import {
  getDivision,
  getHeritage,
  getOrdinary,
  getRegion,
  getShieldShape,
  getValue,
} from '@/data/surveyOptions';
import { getTincture } from '@/data/tinctures';
import type {
  CoatOfArmsConfig,
  SurveyAnswers,
  SymbolismItem,
  SymbolismStory,
} from '@/types/heraldry';
import { detectCantingArms } from './canting';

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
 * Generates a deterministic archival reference code like `WP-2026-VDB-4F2A`.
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
    config.ornaments,
    config.motto.trim().toLowerCase(),
  ].join('|');

  return `WP-${year}-${initials}-${shortStableHash(fingerprint)}`;
}

/**
 * Builds structured provenance items and 3 readable Dutch narrative paragraphs
 * explaining "Waarom dit wapen?" for the Studio and printable Wapenbrief.
 */
export function generateSymbolismStory(
  config: CoatOfArmsConfig,
  answers?: Partial<SurveyAnswers>
): SymbolismStory {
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
  const canting = detectCantingArms(familyName);

  // Structured provenance items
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

  if (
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
      label: `Sprekend wapen — "${canting.displayRoot}"`,
      meaning: canting.explanation,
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

  if (config.showMotto && config.motto.trim()) {
    const translationNote =
      config.mottoTranslation &&
      config.mottoTranslation.trim().toLowerCase() !==
        config.motto.trim().toLowerCase()
        ? ` ("${config.mottoTranslation.trim()}")`
        : '';
    items.push({
      element: 'motto',
      label: `Wapenspreuk: "${config.motto.trim()}"`,
      meaning: `Het devies${translationNote} vat de levenshouding samen die de familie ${familyName} aan volgende generaties wil meegeven.`,
    });
  }

  // Paragraph 1: Identity, origin & tinctures
  const regionClause = answers?.region
    ? ` met wortels in ${getRegion(answers.region).label.toLowerCase()}`
    : '';
  const yearClause = config.foundedYear
    ? ` (traditie sinds ${config.foundedYear})`
    : '';
  const valuesClause =
    answers?.values && answers.values.length > 0
      ? ` De gekozen kleuren sluiten rechtstreeks aan bij de kernwaarden ${answers.values
          .map((v) => getValue(v).label.toLowerCase())
          .join(' en ')}.`
      : '';

  const p1 = `Het familiewapen van het geslacht ${familyName}${yearClause} is opgebouwd op ${shapeInfo.blazonLabel}${regionClause}. De achtergrond in ${fieldTincture.name.toLowerCase()}${
    secondaryTincture
      ? `, ${divisionInfo.label.toLowerCase()} met ${secondaryTincture.name.toLowerCase()},`
      : ''
  } verbeeldt ${fieldTincture.shortMeaning.toLowerCase()}.${valuesClause}`;

  // Paragraph 2: Main charge, ordinary & canting provenance
  const heritageClause =
    answers?.heritages && answers.heritages.length > 0
      ? ` Daarmee weerspiegelt de compositie de familietraditie van ${answers.heritages
          .map((h) => getHeritage(h).label.toLowerCase())
          .join(' en ')}.`
      : '';
  const ordinaryClause =
    ordinaryInfo && ordinaryTincture
      ? ` ${ordinaryInfo.symbolism}`
      : '';
  const cantingClause = canting
    ? ` Bovendien bevat het schild een historisch "sprekend" element: ${canting.explanation}`
    : '';

  const p2 = `Centraal op het schild staat ${chargeInfo.article} ${chargeInfo.name.toLowerCase()} in ${chargeTincture.name.toLowerCase()}: ${chargeInfo.symbolism.charAt(0).toLowerCase()}${chargeInfo.symbolism.slice(1)}${ordinaryClause}${cantingClause}${heritageClause}`;

  // Paragraph 3: Craftsmanship, ornaments & motto
  const ornamentClause =
    config.ornaments === 'full'
      ? `De gesloten stalen steekhelm met dekkleden en het helmteken (${getCharge(
          config.crestCharge ?? config.mainCharge
        ).blazonCrest}) voltooien het wapen in overeenstemming met de Vlaamse en Nederlandse burgerlijke wapenkunde.`
      : config.ornaments === 'helmet'
        ? 'De gesloten stalen steekhelm en dekkleden in de schildkleuren verlenen het wapen een waardige, klassieke uitstraling.'
        : 'Door te kiezen voor het zuivere wapenschild zonder helmteken ontstaat een helder, tijdloos teken dat zowel op papier als in een zegel scherp overkomt.';

  const mottoClause =
    config.showMotto && config.motto.trim()
      ? ` Onder het schild draagt het devieslint de spreuk "${config.motto.trim()}"${
          config.mottoTranslation &&
          config.mottoTranslation.trim().toLowerCase() !==
            config.motto.trim().toLowerCase()
            ? ` — vrij vertaald: "${config.mottoTranslation.trim()}"`
            : ''
        }, als blijvend kompas voor het geslacht ${familyName}.`
      : ` Zo vormt dit ontwerp een duurzaam en herkenbaar familie-embleem voor de generaties ${familyName}.`;

  const p3 = `${ornamentClause}${mottoClause}`;

  return {
    headline: `Symboliek & Herkomst — Familiewapen ${familyName}`,
    referenceId,
    items,
    paragraphs: [p1, p2, p3],
  };
}
