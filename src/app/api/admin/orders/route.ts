import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE,
  adminConfigured,
  adminPassword,
  verifyAdminSessionToken,
} from '@/lib/commerce/adminAuth';
import { listOrders, orderStoreKind } from '@/lib/commerce/orderStore';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  if (!adminConfigured()) {
    return NextResponse.json(
      { error: 'ADMIN_PASSWORD is niet ingesteld.' },
      { status: 503 }
    );
  }
  const token = readCookie(request.headers.get('cookie'), ADMIN_COOKIE);
  if (!verifyAdminSessionToken(token, adminPassword())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const orders = await listOrders(100);
  return NextResponse.json({
    store: orderStoreKind(),
    orders: orders.map((order) => ({
      id: order.id,
      createdAt: order.createdAt,
      status: order.status,
      locale: order.locale,
      currency: order.currency,
      customerEmail: order.customerEmail,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      shippingZone: order.shippingZone,
      shippingAddress: order.shippingAddress,
      pricing: order.pricing,
      flags: order.flags,
      livemode: order.livemode,
      notification: order.notification,
      fulfillment: order.fulfillment,
      items: order.items.map((item, index) => ({
        index,
        productId: item.productId,
        title: item.title,
        variantLabel: item.variantLabel,
        options: item.options,
        quantity: item.quantity,
        fulfillmentType: item.fulfillmentType,
        familyName: item.design.config.familyName,
        blazon: item.design.blazon,
        shareParam: item.design.shareParam,
        config: item.design.config,
        hasSvg: Boolean(item.design.svg),
      })),
    })),
  });
}

function readCookie(header: string | null, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return undefined;
}
