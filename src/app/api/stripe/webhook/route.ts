import { NextResponse } from 'next/server';
import {
  RetryableFulfillmentError,
  outcomeFromSession,
  syncOrderFromStripeSession,
  type SessionOutcome,
} from '@/lib/commerce/fulfillOrder';
import type { StripeCheckoutSession } from '@/lib/commerce/stripeSession';
import { verifyStripeWebhookSignature } from '@/lib/commerce/webhookSignature';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface StripeEvent {
  id?: string;
  type?: string;
  data?: { object?: StripeCheckoutSession };
}

export async function POST(request: Request) {
  const secret = (process.env.STRIPE_WEBHOOK_SECRET ?? '').trim();
  if (!secret) {
    return NextResponse.json(
      { error: 'STRIPE_WEBHOOK_SECRET is not set.' },
      { status: 500 }
    );
  }

  const payload = await request.text();
  const signature = request.headers.get('stripe-signature');
  if (!verifyStripeWebhookSignature(payload, signature, secret)) {
    return NextResponse.json({ error: 'Invalid signature.' }, { status: 400 });
  }

  let event: StripeEvent;
  try {
    event = JSON.parse(payload) as StripeEvent;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const session = event.data?.object;
  const outcome = outcomeForEvent(event.type, session);
  if (!session || !outcome) {
    return NextResponse.json({ received: true, ignored: true });
  }

  try {
    const order = await syncOrderFromStripeSession(session, event.id ?? null, outcome);
    if (!order) {
      return NextResponse.json({ received: true, ignored: 'unknown_order' });
    }
    return NextResponse.json({ received: true, orderId: order.id, status: order.status });
  } catch (error) {
    if (error instanceof RetryableFulfillmentError) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    console.error('Stripe webhook failed', error);
    return NextResponse.json({ error: 'Webhook handler failed.' }, { status: 500 });
  }
}

function outcomeForEvent(
  type: string | undefined,
  session: StripeCheckoutSession | undefined
): SessionOutcome | null {
  if (!session) return null;
  if (type === 'checkout.session.async_payment_succeeded') return 'paid';
  if (type === 'checkout.session.async_payment_failed') return 'failed';
  if (type === 'checkout.session.completed') return outcomeFromSession(session);
  return null;
}
