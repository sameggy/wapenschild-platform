import {
  analyzeSurnameEtymology,
  generateDossier,
  normalizeSurname,
  resolveMottoPillars,
} from '@/lib/heraldry';
import { slugifyFamilyName } from '@/lib/export';
import type { Locale } from '@/lib/i18n';
import type {
  CoatOfArmsConfig,
  DossierData,
  EtymologyAnalysis,
  SurveyAnswers,
} from '@/types/heraldry';

export interface BuildMergedDossierParams {
  config: CoatOfArmsConfig;
  surveyAnswers?: Partial<SurveyAnswers>;
  locale: Locale;
  aiEtymology?: EtymologyAnalysis | null;
  aiDossierOverrides?: Partial<DossierData> | null;
  aiDossierLocale?: Locale | null;
}

/**
 * Generates the base 7-section DossierData and cleanly merges any active
 * Hybrid OpenRouter AI state (`aiEtymology` and `aiDossierOverrides`) plus
 * locale-appropriate etymology and motto philosophy.
 * Never applies `aiDossierOverrides` when `aiDossierLocale !== locale`.
 */
export function buildMergedDossier({
  config,
  surveyAnswers,
  locale,
  aiEtymology,
  aiDossierOverrides,
  aiDossierLocale,
}: BuildMergedDossierParams): DossierData {
  // Strictly gate AI dossier overrides on matching locale to prevent cross-locale leaks
  const usableOverrides =
    aiDossierOverrides && aiDossierLocale === locale
      ? aiDossierOverrides
      : null;

  const normalizedCurrent = normalizeSurname(config.familyName);
  const matchingAiEtymology =
    aiEtymology &&
    normalizedCurrent &&
    normalizeSurname(aiEtymology.surname) === normalizedCurrent &&
    aiEtymology.locale === locale
      ? aiEtymology
      : null;

  const base = generateDossier(config, surveyAnswers, {
    locale,
    aiEtymology: matchingAiEtymology,
  });

  const overrideEtymology =
    usableOverrides?.etymology &&
    (!usableOverrides.etymology.locale ||
      usableOverrides.etymology.locale === locale)
      ? usableOverrides.etymology
      : null;

  const localizedEtymology: EtymologyAnalysis =
    overrideEtymology ??
    matchingAiEtymology ??
    analyzeSurnameEtymology(base.familyName, locale);

  // Merge symbolDeepMeanings safely (preserving structural charge/tincture/field metadata)
  const mergedSymbolMeanings =
    usableOverrides?.symbolDeepMeanings &&
    usableOverrides.symbolDeepMeanings.length > 0
      ? base.symbolDeepMeanings.map((baseItem) => {
          const override = usableOverrides.symbolDeepMeanings?.find(
            (item) => item.chargeId === baseItem.chargeId
          );
          if (!override) return baseItem;
          return {
            ...baseItem,
            title: override.title?.trim() || baseItem.title,
            subtitle: override.subtitle?.trim() || baseItem.subtitle,
            paragraphs:
              Array.isArray(override.paragraphs) &&
              override.paragraphs.length > 0
                ? override.paragraphs
                : baseItem.paragraphs,
          };
        })
      : base.symbolDeepMeanings;

  // Merge colorMeanings safely (preserving structural tincture/hex/role metadata)
  const mergedColorMeanings =
    usableOverrides?.colorMeanings &&
    usableOverrides.colorMeanings.length > 0
      ? base.colorMeanings.map((baseItem) => {
          const override = usableOverrides.colorMeanings?.find(
            (item) => item.tincture === baseItem.tincture
          );
          if (!override) return baseItem;
          return {
            ...baseItem,
            summary: override.summary?.trim() || baseItem.summary,
            virtues:
              Array.isArray(override.virtues) && override.virtues.length >= 3
                ? ([
                    override.virtues[0],
                    override.virtues[1],
                    override.virtues[2],
                  ] as [string, string, string])
                : baseItem.virtues,
          };
        })
      : base.colorMeanings;

  // Merge mottoPhilosophy (with localized fallback pillars for EN when not AI-enriched)
  let mergedMottoPhilosophy = base.mottoPhilosophy;
  if (usableOverrides?.mottoPhilosophy) {
    const mp = usableOverrides.mottoPhilosophy;
    mergedMottoPhilosophy = {
      ...base.mottoPhilosophy,
      intro: mp.intro?.trim() || base.mottoPhilosophy.intro,
      pillars:
        Array.isArray(mp.pillars) && mp.pillars.length > 0
          ? mp.pillars
          : base.mottoPhilosophy.pillars,
    };
  } else if (locale === 'en') {
    const localizedMotto = resolveMottoPillars(
      config.motto,
      config.mottoLatin,
      surveyAnswers,
      'en'
    );
    mergedMottoPhilosophy = {
      ...base.mottoPhilosophy,
      intro: `The family motto expresses the guiding compass of the ${base.familyName} family in three enduring pillars.`,
      pillars: localizedMotto.pillars,
    };
  }

  return {
    ...base,
    etymology: localizedEtymology,
    symbolDeepMeanings: mergedSymbolMeanings,
    colorMeanings: mergedColorMeanings,
    mottoPhilosophy: mergedMottoPhilosophy,
  };
}

/**
 * Cleanly downloads an AI-generated illustrated coat of arms (supports both
 * base64 data URIs and remote HTTPS image URLs).
 */
export async function downloadIllustrationImage(
  imageUrl: string,
  familyName?: string
): Promise<void> {
  const slug = slugifyFamilyName(familyName);
  const filename = `armorial-illustrated-${slug}.png`;

  const triggerDownload = (href: string, revokeAfter = false) => {
    const link = document.createElement('a');
    link.href = href;
    link.download = filename;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    if (revokeAfter) {
      window.setTimeout(() => URL.revokeObjectURL(href), 1500);
    }
  };

  if (imageUrl.startsWith('data:')) {
    triggerDownload(imageUrl, false);
    return;
  }

  try {
    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error('Image fetch failed');
    }
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    triggerDownload(objectUrl, true);
  } catch {
    // Fallback to direct link download if remote server restricts CORS
    triggerDownload(imageUrl, false);
  }
}
