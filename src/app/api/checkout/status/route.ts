import { NextResponse } from 'next/server';
import {
  outcomeFromSession,
  syncOrderFromStripeSession,
  toPublicOrder,
  RetryableFulfillmentError,
} from '@/lib/commerce/fulfillOrder';
import { getOrderBySessionId } from '@/lib/commerce/orderStore';
import { retrieveStripeCheckoutSession } from '@/lib/commerce/stripeSession';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const sessionId = new URL(request.url).searchParams.get('session_id')?.trim() ?? '';
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) {
    return NextResponse.json({ error: 'Missing checkout session.' }, { status: 400 });
  }

  let order = await getOrderBySessionId(sessionId);
  if (!order) {
    return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  }

  if (order.status === 'pending' || order.status === 'processing') {
    const session = await retrieveStripeCheckoutSession(sessionId);
    const outcome = session ? outcomeFromSession(session) : null;
    if (session && outcome && outcome !== 'processing') {
      try {
        const synced = await syncOrderFromStripeSession(session, null, outcome);
        if (synced) order = synced;
      } catch (error) {
        if (!(error instanceof RetryableFulfillmentError)) throw error;
        const refreshed = await getOrderBySessionId(sessionId);
        if (refreshed) order = refreshed;
      }
    } else if (session && outcome === 'processing') {
      const synced = await syncOrderFromStripeSession(session, null, 'processing');
      if (synced) order = synced;
    }
  }

  return NextResponse.json(toPublicOrder(order));
}
