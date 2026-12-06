import { randomBytes } from 'crypto';
import {
  CANONICAL_PRODUCT_PRICES_CENTS,
  buildVariantLabel,
  calculateShippingCents,
  getProductById,
  isPhysicalProduct,
  type Product,
  type ProductId,
  type ShippingZone,
} from '@/data/products';
import { generateBlazon } from '@/lib/heraldry/blazon';
import { encodeCrestToParam } from '@/lib/heraldry/shareUrl';
import { generateCrestReferenceId } from '@/lib/heraldry/story';
import type { CoatOfArmsConfig } from '@/types/heraldry';
import { extractVatCents, PRICES_INCLUDE_VAT, VAT_RATE_PERCENT } from './pricing';
import { resolveProductionSvg } from './renderCrestSvg';
import type { OrderLine, StoredOrder } from './types';

export interface CheckoutItemInput {
  productId: ProductId;
  variantLabel: string;
  quantity: number;
  options?: Record<string, string>;
  config?: CoatOfArmsConfig;
  svg?: string;
}

export function normalizeLineOptions(
  product: Product,
  options: Record<string, string> | undefined,
  fallbackLabel: string,
  locale: 'nl' | 'en'
): { options: Record<string, string>; variantLabel: string } | { error: string } {
  if (!options || Object.keys(options).length === 0) {
    return { options: {}, variantLabel: fallbackLabel };
  }
  const normalized: Record<string, string> = {};
  for (const group of product.optionGroups) {
    const requested = options[group.key];
    if (!requested) {
      normalized[group.key] = group.defaultChoiceId;
      continue;
    }
    const choice = group.choices.find((candidate) => candidate.id === requested);
    if (!choice) {
      return { error: `Unknown ${group.key} for ${product.id}.` };
    }
    normalized[group.key] = choice.id;
  }
  return {
    options: normalized,
    variantLabel: buildVariantLabel(product, normalized, locale),
  };
}

export async function buildStoredOrder(input: {
  items: CheckoutItemInput[];
  fallbackConfig: CoatOfArmsConfig;
  customerEmail?: string;
  locale: 'nl' | 'en';
  shippingZone: ShippingZone;
}): Promise<StoredOrder | { error: string }> {
  const lines: OrderLine[] = [];

  for (const item of input.items) {
    const product = getProductById(item.productId);
    const unitPriceCents = CANONICAL_PRODUCT_PRICES_CENTS[item.productId];
    if (!product || typeof unitPriceCents !== 'number') {
      return { error: `Unknown productId: ${item.productId}` };
    }
    const normalized = normalizeLineOptions(
      product,
      item.options,
      item.variantLabel,
      input.locale
    );
    if ('error' in normalized) return normalized;

    const config = item.config ?? input.fallbackConfig;
    const blazon = generateBlazon(config);
    const shareParam = encodeCrestToParam(config);
    lines.push({
      productId: item.productId,
      title: product.title[input.locale],
      variantLabel: normalized.variantLabel,
      options: normalized.options,
      quantity: item.quantity,
      unitPriceCents,
      lineTotalCents: unitPriceCents * item.quantity,
      fulfillmentType: product.fulfillmentType,
      design: {
        config,
        blazon,
        shareParam,
        svg: await resolveProductionSvg(config, blazon, item.svg),
      },
    });
  }

  const subtotalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);
  const physical = lines.some((line) => isPhysicalProduct(line.productId));
  const shippingZone = physical ? input.shippingZone : null;
  const shippingCents = calculateShippingCents(
    lines.map((line) => ({ productId: line.productId, quantity: line.quantity })),
    subtotalCents,
    input.shippingZone
  );
  const totalCents = subtotalCents + shippingCents;
  const primary = lines[0]?.design.config ?? input.fallbackConfig;
  const now = new Date().toISOString();
  const referenceId = generateCrestReferenceId(primary);

  return {
    id: generateOrderId(referenceId),
    referenceId,
    createdAt: now,
    updatedAt: now,
    status: 'pending',
    locale: input.locale,
    currency: 'EUR',
    customerEmail: input.customerEmail,
    shippingZone,
    items: lines,
    pricing: {
      subtotalCents,
      shippingCents,
      totalCents,
      pricesIncludeVat: PRICES_INCLUDE_VAT,
      vatRatePercent: VAT_RATE_PERCENT,
      vatCents: extractVatCents(totalCents),
    },
    downloadToken: randomBytes(24).toString('base64url'),
    notification: { customer: 'pending', atelier: 'pending' },
    flags: [],
    processedEventIds: [],
    fulfillment: 'manual',
  };
}

function generateOrderId(referenceId: string): string {
  const suffix = randomBytes(2).toString('hex').toUpperCase();
  const shortRef = referenceId.replace(/[^A-Z0-9]/gi, '').slice(-6).toUpperCase() || 'CREST';
  return `ARM-${shortRef}-${suffix}`;
}

export function fulfillmentSpecFor(order: StoredOrder, siteUrl: string) {
  const primary = order.items[0];
  return {
    orderId: order.id,
    referenceId: order.referenceId,
    familyName: primary?.design.config.familyName?.trim() || 'Armorial',
    crestShareParam: primary?.design.shareParam ?? '',
    crestUrl: primary ? `${siteUrl}/result?w=${primary.design.shareParam}` : siteUrl,
    provider: 'Handmatige uitvoering door het atelier',
    items: order.items.map((item) => ({
      productId: item.productId,
      title: item.title,
      variantLabel: item.variantLabel,
      quantity: item.quantity,
      partner: 'Atelier (handmatig)',
      fulfillmentType: item.fulfillmentType,
      printSpec: manualPrintSpec(item.productId, order.locale),
      dimensions: item.variantLabel,
      crestShareParam: item.design.shareParam,
      notes: 'Handmatige uitvoering door Samuel. Geen Printful- of Gelato-koppeling.',
    })),
  };
}

function manualPrintSpec(productId: ProductId, locale: 'nl' | 'en'): string {
  const nl = locale === 'nl';
  switch (productId) {
    case 'framed-poster':
      return nl
        ? '300 DPI reproductie op 310g katoenpapier, lijst volgens gekozen uitvoering'
        : '300 DPI reproduction on 310gsm cotton rag, frame as selected';
    case 'heritage-polo':
      return nl
        ? 'Borstborduurwerk op biologisch piqué, maat en kleur volgens bestelling'
        : 'Chest embroidery on organic piqué, size and colour as ordered';
    case 'heritage-cap':
      return nl
        ? 'Voorpandborduurwerk op katoenen twill, kleur volgens bestelling'
        : 'Front-crown embroidery on cotton twill, colour as ordered';
    case 'letterpress-stationery':
      return nl
        ? 'Briefpapier met het wapen in de gekozen afwerking'
        : 'Stationery printed with the crest in the chosen finish';
    case 'digital-dossier':
      return nl
        ? 'Digitaal SVG-bestand van het wapen, plus blazoenering'
        : 'Digital SVG of the coat of arms, plus the blazon';
  }
}
