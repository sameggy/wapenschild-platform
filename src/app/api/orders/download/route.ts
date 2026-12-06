import { NextResponse } from 'next/server';
import { adminPassword, verifyAdminSessionToken, ADMIN_COOKIE } from '@/lib/commerce/adminAuth';
import { getOrder, getOrderByDownloadToken } from '@/lib/commerce/orderStore';
import { renderCrestSvg } from '@/lib/commerce/renderCrestSvg';
import type { StoredOrder } from '@/lib/commerce/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function slug(name: string): string {
  const value = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return value || 'wapen';
}

async function artworkSvg(order: StoredOrder, index: number): Promise<string | null> {
  const item = order.items[index];
  if (!item) return null;
  if (item.design.svg) return item.design.svg;
  try {
    return await renderCrestSvg(item.design.config, item.design.blazon);
  } catch {
    return null;
  }
}

function productionSheet(order: StoredOrder, index: number): string {
  const item = order.items[index];
  if (!item) return '';
  return [
    `Bestelling ${order.id}`,
    `Status: ${order.status}`,
    `Product: ${item.title}`,
    `Uitvoering: ${item.variantLabel}`,
    `Aantal: ${item.quantity}`,
    `Opties: ${Object.entries(item.options).map(([key, value]) => `${key}=${value}`).join(', ') || '—'}`,
    `Familie: ${item.design.config.familyName || '—'}`,
    `Blazoen: ${item.design.blazon}`,
    `Klant: ${order.customerName || '—'} <${order.customerEmail || '—'}>`,
    `Telefoon: ${order.customerPhone || '—'}`,
    `Adres: ${
      [
        order.shippingAddress?.line1,
        order.shippingAddress?.postalCode,
        order.shippingAddress?.city,
        order.shippingAddress?.country,
      ]
        .filter(Boolean)
        .join(', ') || '—'
    }`,
    'Uitvoering: handmatig door het atelier.',
  ].join('\n');
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get('token')?.trim();
  const orderId = url.searchParams.get('orderId')?.trim();
  const itemRaw = url.searchParams.get('item') ?? '0';
  const format = url.searchParams.get('format') === 'spec' ? 'spec' : 'svg';
  const index = Number(itemRaw);
  if (!Number.isInteger(index) || index < 0) {
    return NextResponse.json({ error: 'Invalid item.' }, { status: 400 });
  }

  let order: StoredOrder | null = null;
  if (token) {
    order = await getOrderByDownloadToken(token);
    if (!order || order.status !== 'paid') {
      return NextResponse.json({ error: 'Download not available.' }, { status: 404 });
    }
  } else if (orderId) {
    const cookie = request.headers.get('cookie') ?? '';
    const session = readCookie(cookie, ADMIN_COOKIE);
    if (!verifyAdminSessionToken(session, adminPassword())) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }
    order = await getOrder(orderId);
    if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  } else {
    return NextResponse.json({ error: 'Missing token.' }, { status: 400 });
  }

  const item = order.items[index];
  if (!item) return NextResponse.json({ error: 'Item not found.' }, { status: 404 });
  const filename = `${slug(item.design.config.familyName)}-${order.id}`;

  if (format === 'spec') {
    return new NextResponse(productionSheet(order, index), {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}.txt"`,
        'Cache-Control': 'private, no-store',
      },
    });
  }

  const svg = await artworkSvg(order, index);
  if (!svg) {
    return NextResponse.json({ error: 'Artwork is not available.' }, { status: 422 });
  }
  return new NextResponse(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}.svg"`,
      'Cache-Control': 'private, no-store',
    },
  });
}

function readCookie(header: string, name: string): string | undefined {
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return undefined;
}
