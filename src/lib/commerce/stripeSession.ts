import type { ShippingZone } from '@/data/products';
import {
  countriesForShippingZone,
  PRICES_INCLUDE_VAT,
  shippingOptionName,
} from './pricing';

export interface StripeLineInput {
  name: string;
  description: string;
  unitAmountCents: number;
  quantity: number;
}

export interface StripeCheckoutInput {
  orderId: string;
  locale: 'nl' | 'en';
  customerEmail?: string;
  lines: StripeLineInput[];
  shippingCents: number;
  shippingZone: ShippingZone | null;
  physical: boolean;
  successUrl: string;
  cancelUrl: string;
  paymentMethods: string[];
}

const ALLOWED_PAYMENT_METHODS = new Set([
  'card',
  'bancontact',
  'ideal',
]);

/**
 * Card and Bancontact are always offered for a Belgian shop.
 * iDEAL is included by default for Dutch customers and can be removed
 * with STRIPE_PAYMENT_METHODS=card,bancontact.
 */
export function resolvePaymentMethods(): string[] {
  const raw = process.env.STRIPE_PAYMENT_METHODS?.trim();
  const requested = raw
    ? raw.split(',').map((part) => part.trim().toLowerCase()).filter(Boolean)
    : ['card', 'bancontact', 'ideal'];
  const methods = requested.filter((method) => ALLOWED_PAYMENT_METHODS.has(method));
  if (!methods.includes('card')) methods.unshift('card');
  if (!methods.includes('bancontact')) methods.push('bancontact');
  return methods;
}

/**
 * Build the Checkout Session body. Prices, currency, and shipping come only
 * from the server. Metadata stays tiny: Stripe allows 500 characters per value,
 * so the coat of arms itself is stored in our order record, not here.
 */
export function buildStripeCheckoutParams(input: StripeCheckoutInput): URLSearchParams {
  const form = new URLSearchParams();
  form.set('mode', 'payment');
  form.set('currency', 'eur');
  form.set('success_url', input.successUrl);
  form.set('cancel_url', input.cancelUrl);
  form.set('client_reference_id', input.orderId.slice(0, 200));
  form.set('locale', input.locale === 'en' ? 'en' : 'nl');
  form.set('customer_creation', 'always');
  form.set('billing_address_collection', input.physical ? 'required' : 'auto');
  form.set(
    'custom_text[submit][message]',
    input.locale === 'nl'
      ? 'Prijzen zijn inclusief btw. Gepersonaliseerde stukken worden met de hand uitgevoerd.'
      : 'Prices include VAT. Personalised pieces are made by hand.'
  );

  input.paymentMethods.forEach((method, index) => {
    form.set(`payment_method_types[${index}]`, method);
  });

  form.set('metadata[orderId]', input.orderId.slice(0, 500));
  form.set('metadata[fulfillment]', 'manual');
  if (input.shippingZone) form.set('metadata[shippingZone]', input.shippingZone);
  form.set('payment_intent_data[metadata][orderId]', input.orderId.slice(0, 500));
  form.set(
    'payment_intent_data[description]',
    `Armorial ${input.orderId}`.slice(0, 500)
  );

  if (input.customerEmail) {
    form.set('customer_email', input.customerEmail);
  }

  input.lines.forEach((line, index) => {
    form.set(`line_items[${index}][quantity]`, String(line.quantity));
    form.set(`line_items[${index}][price_data][currency]`, 'eur');
    form.set(
      `line_items[${index}][price_data][unit_amount]`,
      String(line.unitAmountCents)
    );
    form.set(
      `line_items[${index}][price_data][tax_behavior]`,
      PRICES_INCLUDE_VAT ? 'inclusive' : 'exclusive'
    );
    form.set(
      `line_items[${index}][price_data][product_data][name]`,
      line.name.slice(0, 250)
    );
    form.set(
      `line_items[${index}][price_data][product_data][description]`,
      line.description.slice(0, 500)
    );
  });

  if (input.physical && input.shippingZone) {
    const countries = countriesForShippingZone(input.shippingZone);
    countries.forEach((country, index) => {
      form.set(`shipping_address_collection[allowed_countries][${index}]`, country);
    });
    form.set('phone_number_collection[enabled]', 'true');
    form.set('shipping_options[0][shipping_rate_data][type]', 'fixed_amount');
    form.set(
      'shipping_options[0][shipping_rate_data][fixed_amount][amount]',
      String(input.shippingCents)
    );
    form.set('shipping_options[0][shipping_rate_data][fixed_amount][currency]', 'eur');
    form.set(
      'shipping_options[0][shipping_rate_data][display_name]',
      shippingOptionName(input.shippingZone, input.locale).slice(0, 100)
    );
    form.set(
      'shipping_options[0][shipping_rate_data][tax_behavior]',
      PRICES_INCLUDE_VAT ? 'inclusive' : 'exclusive'
    );
  }

  return form;
}

export function assertStripeMetadataWithinLimits(form: URLSearchParams): void {
  const metadata = [...form.entries()].filter(([key]) => key.startsWith('metadata['));
  if (metadata.length > 50) {
    throw new Error('Stripe metadata has more than 50 keys.');
  }
  for (const [key, value] of metadata) {
    if (value.length > 500) {
      throw new Error(`Stripe metadata value too long: ${key}`);
    }
  }
  const blob = form.toString();
  if (blob.includes('<svg') || blob.includes('%3Csvg')) {
    throw new Error('Stripe payload must not contain the coat-of-arms SVG.');
  }
}

export interface StripeAddress {
  line1?: string | null;
  line2?: string | null;
  city?: string | null;
  postal_code?: string | null;
  country?: string | null;
}

export interface StripeCheckoutSession {
  id?: string;
  url?: string;
  payment_status?: string | null;
  status?: string | null;
  client_reference_id?: string | null;
  customer_details?: {
    email?: string | null;
    name?: string | null;
    phone?: string | null;
    address?: StripeAddress | null;
  } | null;
  shipping_details?: { name?: string | null; address?: StripeAddress | null } | null;
  shipping?: { name?: string | null; address?: StripeAddress | null } | null;
  collected_information?: {
    shipping_details?: { name?: string | null; address?: StripeAddress | null } | null;
  } | null;
  metadata?: Record<string, string> | null;
  payment_intent?: string | { id?: string } | null;
  amount_total?: number | null;
  currency?: string | null;
  livemode?: boolean;
}

export function paymentIntentId(session: StripeCheckoutSession): string | undefined {
  const value = session.payment_intent;
  if (typeof value === 'string' && value) return value;
  if (value && typeof value === 'object' && value.id) return value.id;
  return undefined;
}

export function readStripeAddress(
  block: { name?: string | null; address?: StripeAddress | null } | null | undefined
): {
  name?: string;
  line1?: string;
  line2?: string;
  city?: string;
  postalCode?: string;
  country?: string;
} | undefined {
  if (!block?.address && !block?.name) return undefined;
  const address = block.address;
  return {
    name: clean(block.name),
    line1: clean(address?.line1),
    line2: clean(address?.line2),
    city: clean(address?.city),
    postalCode: clean(address?.postal_code),
    country: clean(address?.country)?.toUpperCase(),
  };
}

function clean(value: string | null | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export function readShippingBlock(session: StripeCheckoutSession) {
  return (
    session.collected_information?.shipping_details ||
    session.shipping_details ||
    session.shipping ||
    null
  );
}

const STRIPE_API = 'https://api.stripe.com/v1/checkout/sessions';

export async function createStripeCheckoutSession(
  form: URLSearchParams,
  orderId: string
): Promise<{ id: string; url: string }> {
  const secret = (process.env.STRIPE_SECRET_KEY ?? '').trim();
  if (!secret) throw new Error('STRIPE_SECRET_KEY is not set.');
  assertStripeMetadataWithinLimits(form);

  const response = await fetch(STRIPE_API, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secret}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'Idempotency-Key': `checkout-${orderId}`,
    },
    body: form.toString(),
  });
  const payload = (await response.json().catch(() => null)) as {
    id?: string;
    url?: string;
    error?: { message?: string };
  } | null;
  if (!response.ok || !payload?.url || !payload.id) {
    throw new Error(payload?.error?.message || 'Unable to initialize Stripe checkout session.');
  }
  return { id: payload.id, url: payload.url };
}

export async function retrieveStripeCheckoutSession(
  sessionId: string
): Promise<StripeCheckoutSession | null> {
  const secret = (process.env.STRIPE_SECRET_KEY ?? '').trim();
  if (!secret || !sessionId.startsWith('cs_')) return null;
  const response = await fetch(`${STRIPE_API}/${encodeURIComponent(sessionId)}`, {
    headers: { Authorization: `Bearer ${secret}` },
  });
  if (!response.ok) return null;
  return (await response.json().catch(() => null)) as StripeCheckoutSession | null;
}
