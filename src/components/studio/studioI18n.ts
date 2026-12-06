import type { Locale } from '@/lib/i18n';
import type {
  ChargeCategory,
  ChargeId,
  ChargeInfo,
  ChargeLayout,
  CrestProposal,
  DivisionId,
  DivisionOption,
  OrdinaryId,
  OrdinaryOption,
  OrnamentStyle,
  ShieldShape,
  ShieldShapeOption,
  TinctureId,
  TinctureInfo,
} from '@/types/heraldry';

const TINCTURE_EN_COMMON: Record<TinctureId, string> = {
  azuur: 'Royal Blue',
  zilver: 'White / Silver',
  goud: 'Gold / Yellow',
  keel: 'Crimson Red',
  sinopel: 'Forest Green',
  sabel: 'Black',
  purper: 'Purple',
};

const SHIELD_SHAPE_EN: Record<
  ShieldShape,
  { label: string; subtitle: string }
> = {
  french: {
    label: 'French Shield',
    subtitle: 'Classic ogee point — timeless European armorial form',
  },
  spanish: {
    label: 'Iberian Shield',
    subtitle: 'Rounded base — dignified Low Countries & Flemish classic',
  },
  english: {
    label: 'Heater Shield',
    subtitle: 'Crisp medieval Gothic taper with pointed base',
  },
  lozenge: {
    label: 'Lozenge',
    subtitle: 'Classical diamond shield form',
  },
};

const DIVISION_EN: Record<DivisionId, string> = {
  plain: 'Plain',
  'per-pale': 'Per Pale',
  'per-fess': 'Per Fess',
  quarterly: 'Quarterly',
  'per-bend': 'Per Bend',
  'per-chevron': 'Per Chevron',
};

const ORDINARY_EN: Record<
  OrdinaryId,
  { label: string; subtitle: string; description: string }
> = {
  none: {
    label: 'None',
    subtitle: 'Undivided field for maximum clarity',
    description:
      'Leaves the field completely open so the central charge commands the shield with classical restraint.',
  },
  fess: {
    label: 'Fess',
    subtitle: 'Horizontal central band',
    description:
      'A bold horizontal band across the centre of the shield — traditionally a mark of civic leadership, stewardship, and defence.',
  },
  'fess-wavy': {
    label: 'Fess Wavy',
    subtitle: 'Horizontal river band',
    description:
      'A classic wavy fess evoking rivers, estuaries, coastal towns, and maritime trade.',
  },
  pale: {
    label: 'Pale',
    subtitle: 'Vertical central stripe',
    description:
      'A strong vertical band symbolizing upright character, architectural balance, and steadfastness.',
  },
  chevron: {
    label: 'Chevron',
    subtitle: 'Inverted V roof-rafter',
    description:
      'Resembling the roof beams of a house, the chevron is the classic heraldic emblem of protection, builders, and craftsmanship.',
  },
  bend: {
    label: 'Bend',
    subtitle: 'Diagonal band across shield',
    description:
      'A diagonal band running from upper dexter to lower sinister, symbolizing resolve, journeys, and active enterprise.',
  },
  cross: {
    label: 'Cross',
    subtitle: 'Full classical cross',
    description:
      'One of Europe’s oldest honourable ordinaries, denoting faith, service, and enduring covenant.',
  },
  chief: {
    label: 'Chief',
    subtitle: 'Distinguished upper band',
    description:
      'An honoured horizontal band at the top of the shield, signifying counsel, authority, and higher perspective.',
  },
};

const CHARGE_CATEGORY_EN: Record<ChargeCategory, string> = {
  dieren: 'Heraldic Beasts',
  natuur: 'Nature & Land',
  ambacht: 'Maritime & Craft',
  symbolen: 'Emblems & Learning',
};

const CHARGE_EN: Record<
  ChargeId,
  { name: string; shortMeaning: string; symbolism: string }
> = {
  lion: {
    name: 'Lion',
    shortMeaning: 'Courage, protection & resolve',
    symbolism:
      'The lion rampant is Europe’s most enduring heraldic beast, representing courage, vigilance, and resolute protection of family.',
  },
  eagle: {
    name: 'Eagle',
    shortMeaning: 'Vision, freedom & lofty spirit',
    symbolism:
      'With outstretched wings, the heraldic eagle embodies sharp foresight, independence, and rising above passing storms.',
  },
  swan: {
    name: 'Swan',
    shortMeaning: 'Grace, fidelity & artistry',
    symbolism:
      'Beloved in European burgher heraldry, the swan denotes lifelong devotion, harmony, eloquence, and artistic sensibility.',
  },
  stag: {
    name: 'Stag',
    shortMeaning: 'Woodland heritage, calm & renewal',
    symbolism:
      'The stag pairs grace with watchful strength; its antlers renew each year, symbolizing vitality and deep kinship with nature.',
  },
  oak: {
    name: 'Oak Tree',
    shortMeaning: 'Deep roots, endurance & generations',
    symbolism:
      'An uprooted oak represents a firmly anchored lineage that weathers storms and shelters future generations.',
  },
  wheat: {
    name: 'Wheatsheaf',
    shortMeaning: 'Harvest, diligence & fellowship',
    symbolism:
      'The bound garb signifies the fruit of shared labour: many stalks tied together in abundance, gratitude, and unity.',
  },
  rose: {
    name: 'Heraldic Rose',
    shortMeaning: 'Beauty, honour & quiet grace',
    symbolism:
      'The stylized five-petalled rose stands for harmony, hospitality, refinement, and enduring family affection.',
  },
  peony: {
    name: 'Peony',
    shortMeaning: 'Healing, care & quiet honour',
    symbolism:
      'Named after Paeon, physician of antiquity, the heraldic peony with a golden heart represents dedicated care, medicine, and flourishing kinship.',
  },
  'fleur-de-lis': {
    name: 'Fleur-de-Lis',
    shortMeaning: 'Light, clarity & noble craft',
    symbolism:
      'A timeless European emblem of purity, light, refinement, and enduring cultural heritage.',
  },
  ship: {
    name: 'Sailing Ship',
    shortMeaning: 'Voyage, enterprise & courage',
    symbolism:
      'The single-masted heraldic ship speaks of seafaring, trade across horizons, and steady navigation through changing tides.',
  },
  anchor: {
    name: 'Anchor',
    shortMeaning: 'Hope, steadfastness & safe harbour',
    symbolism:
      'One of classical heraldry’s clearest signs of hope, composure in rough waters, and a dependable home port.',
  },
  tower: {
    name: 'Tower',
    shortMeaning: 'Steadfastness, shelter & civic roots',
    symbolism:
      'A masonry tower signifies reliability, architectural permanence, and protection of hearth and community.',
  },
  bridge: {
    name: 'Bridge',
    shortMeaning: 'Connection, builders & stewardship',
    symbolism:
      'A three-arched stone bridge represents uniting shores, generations, and perspectives through enduring craft.',
  },
  key: {
    name: 'Key',
    shortMeaning: 'Trust, counsel & stewardship',
    symbolism:
      'The upright heraldic key denotes fidelity, guardianship of knowledge, and the power to open new doors.',
  },
  'star-8': {
    name: 'Eight-Pointed Star',
    shortMeaning: 'Guidance, insight & bright beacon',
    symbolism:
      'An eight-pointed estoile serves as compass and guiding light — symbolizing clarity, wisdom, and steady orientation.',
  },
  'triple-mount': {
    name: 'Triple Mount',
    shortMeaning: 'Height, endurance & homeland',
    symbolism:
      'The classical European trimount rising from the base speaks of hills, mountain surnames, firm ground, and quiet aspiration.',
  },
  windmill: {
    name: 'Windmill',
    shortMeaning: 'Ingenuity, harvest & mastery',
    symbolism:
      'A classic European post mill celebrates turning the wind into sustenance — uniting engineering, diligence, and heritage.',
  },
  crown: {
    name: 'Coronet',
    shortMeaning: 'Dignity, service & responsibility',
    symbolism:
      'An open classical coronet denotes measured dignity, stewardship, and honourable leadership.',
  },
  book: {
    name: 'Open Book',
    shortMeaning: 'Learning, wisdom & memory',
    symbolism:
      'The open book honours scholarship, teaching, law, and the passing down of stories and wisdom across generations.',
  },
};

const CHARGE_LAYOUT_EN: Record<
  ChargeLayout,
  { label: string; description: string }
> = {
  single: {
    label: 'Single Central Charge',
    description: 'One bold emblem centred on the field for timeless clarity.',
  },
  'three-2-1': {
    label: 'Three in Triangle (2 & 1)',
    description: 'Classical European three-charge arrangement filling the shield evenly.',
  },
  'in-chief-two': {
    label: 'Main Charge + Two in Chief',
    description: 'Central charge accompanied by two smaller emblems along the upper shield.',
  },
  'with-ordinary': {
    label: 'Balanced with Ordinary',
    description: 'Harmonizes the main charge alongside or atop the chosen ordinary.',
  },
  'chief-triad': {
    label: 'Base + Chief Triad (2 & 1)',
    description: 'Base motif crowned by two flanking emblems around a central beacon in chief.',
  },
};

const ORNAMENT_STYLE_EN: Record<
  OrnamentStyle,
  { label: string; subtitle: string; description: string }
> = {
  full: {
    label: 'Full Achievement',
    subtitle: 'Helmet, mantling & crest',
    description:
      'Closed steel tournament helmet (burgher tilting helm) with twisted torse, flowing acanthus mantling, and a crest charge above.',
  },
  helmet: {
    label: 'Helmet & Mantling',
    subtitle: 'Without crest charge',
    description:
      'Classic closed steel helmet and mantling in the primary shield tinctures, keeping a dignified architectural silhouette.',
  },
  none: {
    label: 'Escutcheon Only',
    subtitle: 'Pure shield',
    description:
      'Focuses entirely on the crisp geometry of the shield — ideal for modern signet rings, stationery, and minimal marks.',
  },
};

export function localizeTinctureName(
  tincture: TinctureInfo,
  locale: Locale
): { name: string; commonName: string } {
  if (locale === 'en') {
    return {
      name: tincture.englishName,
      commonName: TINCTURE_EN_COMMON[tincture.id] ?? tincture.commonName,
    };
  }
  return { name: tincture.name, commonName: tincture.commonName };
}

export function localizeShieldShape(
  shape: ShieldShapeOption,
  locale: Locale
): { label: string; subtitle: string } {
  if (locale === 'en') {
    return SHIELD_SHAPE_EN[shape.id] ?? { label: shape.label, subtitle: shape.subtitle };
  }
  return { label: shape.label, subtitle: shape.subtitle };
}

export function localizeDivisionLabel(
  division: DivisionOption,
  locale: Locale
): string {
  return locale === 'en' ? (DIVISION_EN[division.id] ?? division.label) : division.label;
}

export function localizeOrdinary(
  ordinary: OrdinaryOption,
  locale: Locale
): { label: string; subtitle: string; description: string } {
  if (locale === 'en') {
    return (
      ORDINARY_EN[ordinary.id] ?? {
        label: ordinary.label,
        subtitle: ordinary.subtitle,
        description: ordinary.description,
      }
    );
  }
  return {
    label: ordinary.label,
    subtitle: ordinary.subtitle,
    description: ordinary.description,
  };
}

export function localizeChargeCategory(
  category: ChargeCategory,
  fallbackNl: string,
  locale: Locale
): string {
  return locale === 'en' ? (CHARGE_CATEGORY_EN[category] ?? fallbackNl) : fallbackNl;
}

export function localizeCharge(
  charge: ChargeInfo,
  locale: Locale
): { name: string; shortMeaning: string; symbolism: string } {
  if (locale === 'en') {
    return (
      CHARGE_EN[charge.id] ?? {
        name: charge.name,
        shortMeaning: charge.shortMeaning,
        symbolism: charge.symbolism,
      }
    );
  }
  return {
    name: charge.name,
    shortMeaning: charge.shortMeaning,
    symbolism: charge.symbolism,
  };
}

export function localizeChargeLayout(
  layout: { id: ChargeLayout; label: string; description: string },
  locale: Locale
): { label: string; description: string } {
  if (locale === 'en') {
    return (
      CHARGE_LAYOUT_EN[layout.id] ?? {
        label: layout.label,
        description: layout.description,
      }
    );
  }
  return { label: layout.label, description: layout.description };
}

export function localizeOrnamentStyle(
  style: { id: OrnamentStyle; label: string; subtitle: string; description: string },
  locale: Locale
): { label: string; subtitle: string; description: string } {
  if (locale === 'en') {
    return (
      ORNAMENT_STYLE_EN[style.id] ?? {
        label: style.label,
        subtitle: style.subtitle,
        description: style.description,
      }
    );
  }
  return {
    label: style.label,
    subtitle: style.subtitle,
    description: style.description,
  };
}

/**
 * Localizes proposal title, subtitle, and reasoning whenever the active UI locale
 * differs from the locale in which the proposals were originally synthesized,
 * preserving the coat of arms config untouched without regenerating it.
 */
export function localizeProposalMeta(
  proposal: Pick<
    CrestProposal,
    'id' | 'style' | 'title' | 'subtitle' | 'reasoning' | 'config'
  >,
  proposalsLocale: Locale | null,
  locale: Locale
): { title: string; subtitle: string; reasoning: string } {
  if (proposalsLocale === locale) {
    return {
      title: proposal.title,
      subtitle: proposal.subtitle,
      reasoning: proposal.reasoning,
    };
  }

  const isEn = locale === 'en';
  const chargeName = isEn
    ? (CHARGE_EN[proposal.config.mainCharge] ?? CHARGE_EN.lion).name.toLowerCase()
    : proposal.config.mainCharge;
  const fieldName = isEn
    ? (TINCTURE_EN_COMMON[proposal.config.fieldColor] ?? TINCTURE_EN_COMMON.azuur).toLowerCase()
    : proposal.config.fieldColor;
  const ordinaryLabel =
    proposal.config.ordinary !== 'none'
      ? isEn
        ? (ORDINARY_EN[proposal.config.ordinary] ?? ORDINARY_EN.none).label.toLowerCase()
        : proposal.config.ordinary
      : null;

  if (proposal.style === 'klassiek') {
    const isDivided = proposal.config.division !== 'plain';
    return isEn
      ? {
          title: isDivided ? 'Divided & Classic' : 'Classical & Restrained',
          subtitle: isDivided
            ? 'Two-part heraldic field uniting complementary tinctures'
            : 'Timeless simplicity in two contrasting tinctures',
          reasoning: `A clean, enduring interpretation in ${fieldName} highlighting the ${chargeName} with crisp legibility at any scale.`,
        }
      : {
          title: isDivided ? 'Gedeeld & Klassiek' : 'Klassiek & Sober',
          subtitle: isDivided
            ? 'Tweedelig schildveld met heldere hoofdsymboliek'
            : 'Tijdloze eenvoud in twee contrasterende tincturen',
          reasoning:
            'Een tijdloze, ingetogen uitvoering waarin de hoofdfiguur op elk formaat — van briefhoofd tot zegelring — direct herkenbaar blijft.',
        };
  }

  if (proposal.style === 'herautstuk') {
    return isEn
      ? {
          title: 'Shield with Ordinary',
          subtitle: ordinaryLabel
            ? `Classical ${ordinaryLabel} paired with your primary charge`
            : 'Classical geometric structure paired with your primary charge',
          reasoning: `Pairs a classical geometric ${ordinaryLabel ?? 'ordinary'} on ${fieldName} with your ${chargeName} for unmistakable architectural balance.`,
        }
      : {
          title: 'Schild met Herautstuk',
          subtitle: 'Klassieke geometrische structuur met uw hoofdfiguur',
          reasoning:
            'Versterkt het wapenschild met een klassiek herautstuk in harmonieus evenwicht met uw centrale wapenfiguur.',
        };
  }

  return isEn
    ? {
        title: 'Recommended Coat of Arms',
        subtitle: 'Tailored to your surname, origin, tradition, and family values',
        reasoning: `Composed around your surname heritage, origin, and chosen virtues — pairing ${fieldName} with the ${chargeName} in strict accordance with the rule of tincture.`,
      }
    : {
        title: 'Aanbevolen Familiewapen',
        subtitle: 'Afgestemd op uw familienaam, herkomst, traditie en kernwaarden',
        reasoning:
          'Opgebouwd vanuit uw naamherkomst, streek, familietraditie en gekozen kernwaarden — volledig volgens de klassieke heraldische kleurenregel.',
      };
}
