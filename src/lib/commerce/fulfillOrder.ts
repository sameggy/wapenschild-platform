import { countriesForShippingZone } from './pricing';
import { sendOrderEmails } from './email';
import { getOrder, getOrderBySessionId, saveOrder } from './orderStore';
import {
  paymentIntentId,
  readShippingBlock,
  readStripeAddress,
  type StripeCheckoutSession,
} from './stripeSession';
import type { PublicOrder, StoredOrder } from './types';

export class RetryableFulfillmentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RetryableFulfillmentError';
  }
}

export type SessionOutcome = 'paid' | 'processing' | 'failed';

export function outcomeFromSession(session: StripeCheckoutSession): SessionOutcome | null {
  const payment = session.payment_status ?? '';
  const status = session.status ?? '';
  if (payment === 'paid' || payment === 'no_payment_required') return 'paid';
  if (status === 'expired') return 'failed';
  if (payment === 'unpaid' && status === 'complete') return 'processing';
  return null;
}

function orderIdFromSession(session: StripeCheckoutSession): string | undefined {
  return session.metadata?.orderId || session.client_reference_id || undefined;
}

export function toPublicOrder(order: StoredOrder): PublicOrder {
  const hasDigital = order.items.some((item) => item.fulfillmentType === 'digital');
  const hasPhysical = order.items.some((item) => item.fulfillmentType !== 'digital');
  const paid = order.status === 'paid';
  return {
    orderId: order.id,
    status: order.status,
    locale: order.locale,
    currency: order.currency,
    customerEmail: order.customerEmail,
    hasDigital,
    hasPhysical,
    pricing: order.pricing,
    items: order.items.map((item) => ({
      productId: item.productId,
      title: item.title,
      variantLabel: item.variantLabel,
      quantity: item.quantity,
      unitPriceCents: item.unitPriceCents,
      lineTotalCents: item.lineTotalCents,
      fulfillmentType: item.fulfillmentType,
      familyName: item.design.config.familyName,
    })),
    designs: paid
      ? order.items.map((item, index) => ({
          index,
          familyName: item.design.config.familyName,
          blazon: item.design.blazon,
          shareParam: item.design.shareParam,
          config: item.design.config,
          downloadPath: `/api/orders/download?token=${encodeURIComponent(order.downloadToken)}&item=${index}`,
        }))
      : undefined,
  };
}

export async function syncOrderFromStripeSession(
  session: StripeCheckoutSession,
  eventId: string | null,
  outcome: SessionOutcome
): Promise<StoredOrder | null> {
  const orderId = orderIdFromSession(session);
  let order = orderId ? await getOrder(orderId) : null;
  if (!order && session.id) order = await getOrderBySessionId(session.id);
  if (!order) return null;

  if (eventId && order.processedEventIds.includes(eventId)) return order;

  const shipping = readStripeAddress(readShippingBlock(session));
  const billing = readStripeAddress(
    session.customer_details
      ? { name: session.customer_details.name, address: session.customer_details.address }
      : null
  );
  const email = session.customer_details?.email?.trim() || order.customerEmail;
  const phone = session.customer_details?.phone?.trim() || order.customerPhone;
  const name = shipping?.name || billing?.name || session.customer_details?.name?.trim() || order.customerName;

  order.customerEmail = email || undefined;
  order.customerPhone = phone || undefined;
  order.customerName = name || undefined;
  if (shipping) order.shippingAddress = shipping;
  if (billing) order.billingAddress = billing;
  if (session.id) order.stripeSessionId = session.id;
  order.stripePaymentIntentId = paymentIntentId(session) || order.stripePaymentIntentId;
  if (typeof session.livemode === 'boolean') order.livemode = session.livemode;

  const flags = new Set(order.flags);
  if (typeof session.amount_total === 'number' && session.amount_total !== order.pricing.totalCents) {
    flags.add('amount_mismatch');
  }
  if (session.currency && session.currency.toLowerCase() !== 'eur') {
    flags.add('currency_mismatch');
  }
  if (order.shippingZone && shipping?.country) {
    const allowed = countriesForShippingZone(order.shippingZone);
    if (!allowed.includes(shipping.country)) flags.add('shipping_zone_mismatch');
  }
  order.flags = [...flags];

  if (outcome === 'failed') {
    order.status = 'failed';
  } else if (outcome === 'processing') {
    if (order.status !== 'paid') order.status = 'processing';
  } else if (outcome === 'paid') {
    order.status = 'paid';
    order.paidAt = order.paidAt || new Date().toISOString();
  }

  await saveOrder(order);

  if (outcome === 'paid' && !order.emailsSentAt) {
    const emails = await sendOrderEmails(order);
    order.notification = {
      customer: emails.customer,
      atelier: emails.atelier,
      detail: emails.detail,
    };
    if (emails.retryable) {
      await saveOrder(order);
      throw new RetryableFulfillmentError(emails.detail || 'Email delivery should be retried.');
    }
    if (emails.customer !== 'failed' && emails.atelier !== 'failed') {
      order.emailsSentAt = new Date().toISOString();
    }
  }

  if (eventId && !order.processedEventIds.includes(eventId)) {
    order.processedEventIds = [...order.processedEventIds, eventId].slice(-30);
  }
  await saveOrder(order);
  return order;
}
