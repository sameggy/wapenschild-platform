import { z } from 'zod';
import type {
  ChargeId,
  ChargeLayout,
  DivisionId,
  EtymologyMorpheme,
  MottoPillar,
  OrdinaryId,
  OrnamentStyle,
  ShieldShape,
  TinctureId,
  ValueId,
} from '@/types/heraldry';

export const CANONICAL_CHARGE_IDS = [
  'lion',
  'eagle',
  'swan',
  'stag',
  'oak',
  'wheat',
  'rose',
  'peony',
  'fleur-de-lis',
  'ship',
  'anchor',
  'tower',
  'bridge',
  'key',
  'star-8',
  'triple-mount',
  'windmill',
  'crown',
  'book',
] as const satisfies readonly ChargeId[];

export const CANONICAL_TINCTURE_IDS = [
  'keel',
  'azuur',
  'sinopel',
  'sabel',
  'purper',
  'goud',
  'zilver',
] as const satisfies readonly TinctureId[];

export const CANONICAL_ORDINARY_IDS = [
  'none',
  'fess',
  'fess-wavy',
  'pale',
  'chevron',
  'bend',
  'cross',
  'chief',
] as const satisfies readonly OrdinaryId[];

export const CANONICAL_DIVISION_IDS = [
  'plain',
  'per-pale',
  'per-fess',
  'quarterly',
  'per-bend',
  'per-chevron',
] as const satisfies readonly DivisionId[];

export const CANONICAL_SHIELD_SHAPES = [
  'spanish',
  'french',
  'english',
  'lozenge',
] as const satisfies readonly ShieldShape[];

export const CANONICAL_CHARGE_LAYOUTS = [
  'single',
  'three-2-1',
  'in-chief-two',
  'with-ordinary',
  'chief-triad',
] as const satisfies readonly ChargeLayout[];

export const CANONICAL_ORNAMENT_STYLES = [
  'none',
  'helmet',
  'full',
] as const satisfies readonly OrnamentStyle[];

export const CANONICAL_VALUE_IDS = [
  'dienstbaarheid',
  'standvastigheid',
  'wijsheid',
  'bescheidenheid',
  'verbondenheid',
  'moed',
  'creativiteit',
  'vrijheid',
  'integriteit',
] as const satisfies readonly ValueId[];

export const CANONICAL_PRODUCT_IDS = [
  'digital-dossier',
  'framed-poster',
  'heritage-polo',
  'heritage-cap',
  'letterpress-stationery',
] as const;

export const VALID_CHARGE_SET = new Set<string>(CANONICAL_CHARGE_IDS);
export const VALID_TINCTURE_SET = new Set<string>(CANONICAL_TINCTURE_IDS);
export const VALID_ORDINARY_SET = new Set<string>(CANONICAL_ORDINARY_IDS);
export const VALID_DIVISION_SET = new Set<string>(CANONICAL_DIVISION_IDS);
export const VALID_SHIELD_SHAPE_SET = new Set<string>(CANONICAL_SHIELD_SHAPES);
export const VALID_CHARGE_LAYOUT_SET = new Set<string>(CANONICAL_CHARGE_LAYOUTS);
export const VALID_ORNAMENT_STYLE_SET = new Set<string>(CANONICAL_ORNAMENT_STYLES);
export const VALID_VALUE_SET = new Set<string>(CANONICAL_VALUE_IDS);

export const LocaleSchema = z.enum(['nl', 'en']).default('nl');

export const CoatOfArmsConfigSchema = z.object({
  familyName: z.string().max(100),
  foundedYear: z.string().max(16).optional(),
  shieldShape: z.enum(CANONICAL_SHIELD_SHAPES),
  division: z.enum(CANONICAL_DIVISION_IDS),
  fieldColor: z.enum(CANONICAL_TINCTURE_IDS),
  secondaryFieldColor: z.enum(CANONICAL_TINCTURE_IDS).optional(),
  ordinary: z.enum(CANONICAL_ORDINARY_IDS),
  ordinaryColor: z.enum(CANONICAL_TINCTURE_IDS).optional(),
  mainCharge: z.enum(CANONICAL_CHARGE_IDS),
  chargeColor: z.enum(CANONICAL_TINCTURE_IDS),
  chargeLayout: z.enum(CANONICAL_CHARGE_LAYOUTS),
  chiefCharge: z.enum(CANONICAL_CHARGE_IDS).optional(),
  chiefChargeColor: z.enum(CANONICAL_TINCTURE_IDS).optional(),
  chiefCenterCharge: z.enum(CANONICAL_CHARGE_IDS).optional(),
  chiefCenterChargeColor: z.enum(CANONICAL_TINCTURE_IDS).optional(),
  ornaments: z.enum(CANONICAL_ORNAMENT_STYLES),
  crestCharge: z.enum(CANONICAL_CHARGE_IDS).optional(),
  motto: z.string().max(160),
  mottoLatin: z.string().max(160).optional(),
  useLatinMotto: z.boolean().optional(),
  mottoTranslation: z.string().max(160).optional(),
  showMotto: z.boolean(),
});

export const PartialSurveyAnswersSchema = z
  .object({
    familyName: z.string().max(100).optional(),
    originPlace: z.string().max(160).optional(),
    craftOrTradition: z.string().max(240).optional(),
    foundedYear: z.string().max(16).optional(),
    values: z.array(z.enum(CANONICAL_VALUE_IDS)).max(6).optional(),
    customValues: z.array(z.string().trim().min(1).max(60)).max(6).optional(),
    familyStory: z.string().max(1200).optional(),
    motto: z.string().max(160).optional(),
    mottoLatin: z.string().max(160).optional(),
    useLatinOnRibbon: z.boolean().optional(),
  })
  .passthrough();

export const EtymologyPayloadSchema = z
  .object({
    surname: z.string().max(100).optional(),
    normalized: z.string().max(100).optional(),
    literalMeaning: z.string().max(160).optional(),
    originNote: z.string().max(600).optional(),
    parts: z
      .array(
        z.object({
          morpheme: z.string().max(80),
          meaning: z.string().max(160),
        })
      )
      .max(6)
      .optional(),
    suggestedCharge: z.enum(CANONICAL_CHARGE_IDS).optional(),
    suggestedOrdinary: z.enum(CANONICAL_ORDINARY_IDS).optional(),
    suggestedTincture: z.enum(CANONICAL_TINCTURE_IDS).optional(),
    confidence: z.enum(['exact', 'root', 'inferred']).optional(),
    locale: z.enum(['nl', 'en']).optional(),
  })
  .passthrough();

// =========================================================================
// API REQUEST SCHEMAS
// =========================================================================

export const EtymologyRequestSchema = z.object({
  familyName: z.string().trim().min(1).max(100),
  locale: z.enum(['nl', 'en']).optional().default('nl'),
  forceAi: z.boolean().optional().default(false),
});

export const MottosRequestSchema = z.object({
  answers: PartialSurveyAnswersSchema.optional().default({}),
  locale: z.enum(['nl', 'en']).optional().default('nl'),
  excludeMottos: z.array(z.string().max(200)).max(60).optional().default([]),
  seed: z.number().int().min(0).max(1_000_000).optional(),
});

export const DossierRequestSchema = z.object({
  config: CoatOfArmsConfigSchema,
  answers: PartialSurveyAnswersSchema.optional().default({}),
  locale: z.enum(['nl', 'en']).optional().default('nl'),
});

export const IllustrateRequestSchema = z.object({
  config: CoatOfArmsConfigSchema,
  blazon: z.string().max(800).optional(),
  locale: z.enum(['nl', 'en']).optional().default('nl'),
});

export const ValuesRequestSchema = z.object({
  familyName: z.string().trim().max(100).optional().default(''),
  originPlace: z.string().trim().max(160).optional().default(''),
  craftOrTradition: z.string().trim().max(240).optional().default(''),
  etymology: EtymologyPayloadSchema.nullable().optional(),
  locale: z.enum(['nl', 'en']).optional().default('nl'),
  excludeLabels: z.array(z.string().max(80)).max(40).optional().default([]),
});

export const ComposeRequestSchema = z.object({
  answers: PartialSurveyAnswersSchema.optional().default({}),
  aiEtymology: EtymologyPayloadSchema.nullable().optional(),
  locale: z.enum(['nl', 'en']).optional().default('nl'),
  seed: z.number().int().min(0).max(1_000_000).optional(),
});

export const CheckoutRequestSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.enum(CANONICAL_PRODUCT_IDS),
        variantLabel: z.string().trim().min(1).max(160),
        quantity: z.number().int().min(1).max(50),
        options: z.record(z.string(), z.string().max(80)).optional(),
        config: CoatOfArmsConfigSchema.optional(),
        svg: z.string().max(450_000).optional(),
      })
    )
    .min(1)
    .max(25),
  config: CoatOfArmsConfigSchema,
  customerEmail: z
    .string()
    .trim()
    .email()
    .max(160)
    .optional()
    .or(z.literal('')),
  locale: z.enum(['nl', 'en']).optional().default('nl'),
  shippingZone: z.enum(['BE', 'NL', 'EU']).optional(),
});

// =========================================================================
// AI RESPONSE SANITIZERS & CLICHÉ GUARD
// =========================================================================

export const CLICHE_MOTTO_BLACKLIST = [
  'fortiter et fideliter',
  'per aspera ad astra',
  'ad astra per aspera',
  'semper fidelis',
  'veni vidi vici',
  'carpe diem',
  'in hoc signo vinces',
  'e pluribus unum',
  'nil desperandum',
  'audaces fortuna iuvat',
  'strength and honor',
  'strength and honour',
  'kracht en eer',
  'altijd trouw',
  'door doornen naar de sterren',
];

export function normalizeComparisonKey(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[“”"'.,;:!?—–-]/g, '')
    .replace(/\s+/g, ' ');
}

export function isClicheMotto(text: string): boolean {
  const norm = normalizeComparisonKey(text);
  if (!norm) return true;
  return CLICHE_MOTTO_BLACKLIST.some(
    (cliche) => norm === cliche || norm.includes(cliche)
  );
}

export function isValidChargeId(value: unknown): value is ChargeId {
  return typeof value === 'string' && VALID_CHARGE_SET.has(value);
}

export function isValidTinctureId(value: unknown): value is TinctureId {
  return typeof value === 'string' && VALID_TINCTURE_SET.has(value);
}

export function isValidOrdinaryId(value: unknown): value is OrdinaryId {
  return typeof value === 'string' && VALID_ORDINARY_SET.has(value);
}

export function isValidDivisionId(value: unknown): value is DivisionId {
  return typeof value === 'string' && VALID_DIVISION_SET.has(value);
}

export function isValidShieldShape(value: unknown): value is ShieldShape {
  return typeof value === 'string' && VALID_SHIELD_SHAPE_SET.has(value);
}

export function isValidChargeLayout(value: unknown): value is ChargeLayout {
  return typeof value === 'string' && VALID_CHARGE_LAYOUT_SET.has(value);
}

export function isValidOrnamentStyle(value: unknown): value is OrnamentStyle {
  return typeof value === 'string' && VALID_ORNAMENT_STYLE_SET.has(value);
}

export function isValidValueId(value: unknown): value is ValueId {
  return typeof value === 'string' && VALID_VALUE_SET.has(value);
}

export function sanitizeMorphemes(raw: unknown): EtymologyMorpheme[] {
  if (!Array.isArray(raw)) return [];
  const clean: EtymologyMorpheme[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const morpheme =
      typeof rec.morpheme === 'string' ? rec.morpheme.trim().slice(0, 60) : '';
    const meaning =
      typeof rec.meaning === 'string' ? rec.meaning.trim().slice(0, 140) : '';
    if (morpheme && meaning) {
      clean.push({ morpheme, meaning });
    }
    if (clean.length >= 5) break;
  }
  return clean;
}

export function sanitizePillars(raw: unknown): MottoPillar[] {
  if (!Array.isArray(raw)) return [];
  const clean: MottoPillar[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const title =
      typeof rec.title === 'string' ? rec.title.trim().slice(0, 60) : '';
    const description =
      typeof rec.description === 'string'
        ? rec.description.trim().slice(0, 320)
        : '';
    if (title && description) {
      clean.push({ title, description });
    }
    if (clean.length >= 3) break;
  }
  return clean;
}
