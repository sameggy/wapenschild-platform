import { NextResponse } from 'next/server';
import type { ShippingZone } from '@/data/products';
import { CheckoutRequestSchema } from '@/lib/ai';
import { buildStoredOrder, fulfillmentSpecFor } from '@/lib/commerce/checkoutOrder';
import { canPersistOrders, OrderStoreNotConfiguredError, saveOrder } from '@/lib/commerce/orderStore';
import {
  buildStripeCheckoutParams,
  createStripeCheckoutSession,
  resolvePaymentMethods,
} from '@/lib/commerce/stripeSession';
import { getSiteUrl } from '@/lib/siteUrl';
import type { CoatOfArmsConfig } from '@/types/heraldry';
import type { StoredOrder } from '@/lib/commerce/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function linePayload(order: StoredOrder) {
  return order.items.map((item) => ({
    productId: item.productId,
    title: item.title,
    variantLabel: item.variantLabel,
    quantity: item.quantity,
    unitPriceCents: item.unitPriceCents,
    lineTotalCents: item.lineTotalCents,
  }));
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = CheckoutRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid checkout payload.', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { items, config, customerEmail, locale, shippingZone } = parsed.data;
  const zone: ShippingZone = shippingZone ?? 'BE';
  const built = await buildStoredOrder({
    items: items.map((item) => ({
      productId: item.productId,
      variantLabel: item.variantLabel,
      quantity: item.quantity,
      options: item.options,
      config: item.config as CoatOfArmsConfig | undefined,
      svg: item.svg,
    })),
    fallbackConfig: config as CoatOfArmsConfig,
    customerEmail: customerEmail?.trim() || undefined,
    locale,
    shippingZone: zone,
  });

  if ('error' in built) {
    return NextResponse.json({ error: built.error }, { status: 400 });
  }

  const siteUrl = getSiteUrl();
  const fulfillmentSpec = fulfillmentSpecFor(built, siteUrl);
  const stripeSecretKey = (process.env.STRIPE_SECRET_KEY ?? '').trim();

  if (!stripeSecretKey) {
    return NextResponse.json({
      mode: 'preview' as const,
      orderId: built.id,
      currency: 'EUR' as const,
      subtotalCents: built.pricing.subtotalCents,
      shippingCents: built.pricing.shippingCents,
      totalCents: built.pricing.totalCents,
      vatCents: built.pricing.vatCents,
      pricesIncludeVat: built.pricing.pricesIncludeVat,
      customerEmail: built.customerEmail,
      items: linePayload(built),
      fulfillmentSpec,
    });
  }

  if (!canPersistOrders()) {
    return NextResponse.json(
      {
        error:
          locale === 'nl'
            ? 'Betalingen zijn nog niet klaar: koppel Upstash Redis zodat elke bestelling bewaard blijft vóór de betaling.'
            : 'Payments are not ready yet: connect Upstash Redis so every order is stored before payment.',
      },
      { status: 503 }
    );
  }

  const physical = built.items.some((item) => item.fulfillmentType !== 'digital');
  const form = buildStripeCheckoutParams({
    orderId: built.id,
    locale,
    customerEmail: built.customerEmail,
    lines: built.items.map((item) => ({
      name: `${item.title} — ${item.design.config.familyName || 'Armorial'}`.slice(0, 250),
      description: item.variantLabel,
      unitAmountCents: item.unitPriceCents,
      quantity: item.quantity,
    })),
    shippingCents: built.pricing.shippingCents,
    shippingZone: physical ? zone : null,
    physical,
    successUrl: `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancelUrl: `${siteUrl}/checkout/cancel`,
    paymentMethods: resolvePaymentMethods(),
  });

  try {
    await saveOrder(built, { addToIndex: true });
    const session = await createStripeCheckoutSession(form, built.id);
    built.stripeSessionId = session.id;
    await saveOrder(built);
    return NextResponse.json({
      mode: 'stripe' as const,
      checkoutUrl: session.url,
      sessionId: session.id,
      orderId: built.id,
      currency: 'EUR' as const,
      subtotalCents: built.pricing.subtotalCents,
      shippingCents: built.pricing.shippingCents,
      totalCents: built.pricing.totalCents,
      vatCents: built.pricing.vatCents,
      pricesIncludeVat: built.pricing.pricesIncludeVat,
      items: linePayload(built),
      fulfillmentSpec,
    });
  } catch (error) {
    if (error instanceof OrderStoreNotConfiguredError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    const message =
      error instanceof Error ? error.message : 'Unable to initialize Stripe checkout session.';
    const unreachable = /fetch|network|reach/i.test(message);
    return NextResponse.json(
      { error: unreachable ? 'Unable to reach Stripe checkout service.' : message },
      { status: 502 }
    );
  }
}
