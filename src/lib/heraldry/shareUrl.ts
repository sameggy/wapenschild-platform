import type {
  ChargeId,
  ChargeLayout,
  CoatOfArmsConfig,
  DivisionId,
  OrdinaryId,
  OrnamentStyle,
  ShieldShape,
  TinctureId,
} from '@/types/heraldry';

const SHARE_VERSION = 1;

const VALID_TINCTURES = new Set<TinctureId>([
  'keel',
  'azuur',
  'sinopel',
  'sabel',
  'purper',
  'goud',
  'zilver',
]);

const VALID_SHAPES = new Set<ShieldShape>([
  'spanish',
  'french',
  'english',
  'lozenge',
]);

const VALID_DIVISIONS = new Set<DivisionId>([
  'plain',
  'per-pale',
  'per-fess',
  'quarterly',
  'per-bend',
  'per-chevron',
]);

const VALID_ORDINARIES = new Set<OrdinaryId>([
  'none',
  'fess',
  'fess-wavy',
  'pale',
  'chevron',
  'bend',
  'cross',
  'chief',
]);

const VALID_CHARGES = new Set<ChargeId>([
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
]);

const VALID_LAYOUTS = new Set<ChargeLayout>([
  'single',
  'three-2-1',
  'in-chief-two',
  'with-ordinary',
  'chief-triad',
]);

const VALID_ORNAMENTS = new Set<OrnamentStyle>(['none', 'helmet', 'full']);

interface CompactPayloadV1 {
  v: 1;
  fn: string;
  fy?: string;
  sh: ShieldShape;
  dv: DivisionId;
  fc: TinctureId;
  sc?: TinctureId;
  or: OrdinaryId;
  oc?: TinctureId;
  mc: ChargeId;
  cc: TinctureId;
  cl: ChargeLayout;
  ch?: ChargeId;
  hc?: TinctureId;
  cm?: ChargeId;
  mc2?: TinctureId;
  on: OrnamentStyle;
  cr?: ChargeId;
  mo: string;
  ml?: string;
  ul?: 0 | 1;
  mt?: string;
  sm: 0 | 1;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(bytes).toString('base64');

  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(base64Url: string): Uint8Array {
  const padded =
    base64Url.replace(/-/g, '+').replace(/_/g, '/') +
    '='.repeat((4 - (base64Url.length % 4)) % 4);

  if (typeof atob === 'function') {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  return new Uint8Array(Buffer.from(padded, 'base64'));
}

function isTincture(value: unknown): value is TinctureId {
  return typeof value === 'string' && VALID_TINCTURES.has(value as TinctureId);
}

function isCharge(value: unknown): value is ChargeId {
  return typeof value === 'string' && VALID_CHARGES.has(value as ChargeId);
}

/**
 * Encodes a CoatOfArmsConfig into a compact, UTF-8 safe URL-safe base64 parameter (`?w=...`).
 * Fully backward-compatible with v1 links while preserving chief-triad and Latin motto fields.
 */
export function encodeCrestToParam(config: CoatOfArmsConfig): string {
  const payload: CompactPayloadV1 = {
    v: SHARE_VERSION,
    fn: config.familyName.slice(0, 80),
    sh: config.shieldShape,
    dv: config.division,
    fc: config.fieldColor,
    or: config.ordinary,
    mc: config.mainCharge,
    cc: config.chargeColor,
    cl: config.chargeLayout,
    on: config.ornaments,
    mo: config.motto.slice(0, 120),
    sm: config.showMotto ? 1 : 0,
  };

  if (config.foundedYear) payload.fy = config.foundedYear.slice(0, 12);
  if (config.secondaryFieldColor) payload.sc = config.secondaryFieldColor;
  if (config.ordinaryColor) payload.oc = config.ordinaryColor;
  if (config.chiefCharge) payload.ch = config.chiefCharge;
  if (config.chiefChargeColor) payload.hc = config.chiefChargeColor;
  if (config.chiefCenterCharge) payload.cm = config.chiefCenterCharge;
  if (config.chiefCenterChargeColor) payload.mc2 = config.chiefCenterChargeColor;
  if (config.crestCharge) payload.cr = config.crestCharge;
  if (config.mottoLatin) payload.ml = config.mottoLatin.slice(0, 120);
  if (config.useLatinMotto !== undefined) payload.ul = config.useLatinMotto ? 1 : 0;
  if (config.mottoTranslation) payload.mt = config.mottoTranslation.slice(0, 120);

  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

/**
 * Decodes and strictly validates a `?w=...` parameter back into a CoatOfArmsConfig.
 * Returns null safely on malformed, corrupted, or tampered input.
 */
export function decodeCrestFromParam(
  param: string | null | undefined
): CoatOfArmsConfig | null {
  if (!param || typeof param !== 'string') return null;
  const trimmed = param.trim();
  if (trimmed.length === 0 || trimmed.length > 4096) return null;

  try {
    const bytes = base64UrlToBytes(trimmed);
    const json = new TextDecoder().decode(bytes);
    const raw = JSON.parse(json) as Partial<CompactPayloadV1> | null;

    if (!raw || typeof raw !== 'object' || raw.v !== SHARE_VERSION) {
      return null;
    }

    if (
      typeof raw.fn !== 'string' ||
      typeof raw.mo !== 'string' ||
      typeof raw.sh !== 'string' ||
      !VALID_SHAPES.has(raw.sh as ShieldShape) ||
      typeof raw.dv !== 'string' ||
      !VALID_DIVISIONS.has(raw.dv as DivisionId) ||
      !isTincture(raw.fc) ||
      typeof raw.or !== 'string' ||
      !VALID_ORDINARIES.has(raw.or as OrdinaryId) ||
      !isCharge(raw.mc) ||
      !isTincture(raw.cc) ||
      typeof raw.cl !== 'string' ||
      !VALID_LAYOUTS.has(raw.cl as ChargeLayout) ||
      typeof raw.on !== 'string' ||
      !VALID_ORNAMENTS.has(raw.on as OrnamentStyle)
    ) {
      return null;
    }

    const config: CoatOfArmsConfig = {
      familyName: raw.fn.slice(0, 80),
      foundedYear: typeof raw.fy === 'string' ? raw.fy.slice(0, 12) : undefined,
      shieldShape: raw.sh as ShieldShape,
      division: raw.dv as DivisionId,
      fieldColor: raw.fc,
      secondaryFieldColor: isTincture(raw.sc) ? raw.sc : undefined,
      ordinary: raw.or as OrdinaryId,
      ordinaryColor: isTincture(raw.oc) ? raw.oc : undefined,
      mainCharge: raw.mc,
      chargeColor: raw.cc,
      chargeLayout: raw.cl as ChargeLayout,
      chiefCharge: isCharge(raw.ch) ? raw.ch : undefined,
      chiefChargeColor: isTincture(raw.hc) ? raw.hc : undefined,
      chiefCenterCharge: isCharge(raw.cm) ? raw.cm : undefined,
      chiefCenterChargeColor: isTincture(raw.mc2) ? raw.mc2 : undefined,
      ornaments: raw.on as OrnamentStyle,
      crestCharge: isCharge(raw.cr) ? raw.cr : undefined,
      motto: raw.mo.slice(0, 120),
      mottoLatin: typeof raw.ml === 'string' ? raw.ml.slice(0, 120) : undefined,
      useLatinMotto: raw.ul !== undefined ? raw.ul === 1 : undefined,
      mottoTranslation:
        typeof raw.mt === 'string' ? raw.mt.slice(0, 120) : undefined,
      showMotto: raw.sm === 1,
    };

    return config;
  } catch {
    return null;
  }
}

/**
 * Builds a complete shareable URL pointing to the Wapenbrief / result view with `?w=...`.
 */
export function buildShareUrl(
  config: CoatOfArmsConfig,
  originAndPath?: string
): string {
  const param = encodeCrestToParam(config);
  if (originAndPath) {
    const separator = originAndPath.includes('?') ? '&' : '?';
    return `${originAndPath}${separator}w=${param}`;
  }
  if (typeof window !== 'undefined') {
    const url = new URL(window.location.href);
    url.searchParams.set('w', param);
    return url.toString();
  }
  return `?w=${param}`;
}
