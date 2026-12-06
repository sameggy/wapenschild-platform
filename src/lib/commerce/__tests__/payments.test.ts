import { createHmac } from 'crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST as checkoutPost } from '@/app/api/checkout/route';
import { GET as statusGet } from '@/app/api/checkout/status/route';
import { GET as downloadGet } from '@/app/api/orders/download/route';
import { POST as webhookPost } from '@/app/api/stripe/webhook/route';
import { POST as adminLogin } from '@/app/api/admin/login/route';
import { GET as adminOrders } from '@/app/api/admin/orders/route';
import { DEFAULT_CREST_CONFIG } from '@/data/examples';
import {
  createAdminSessionToken,
  passwordsMatch,
  verifyAdminSessionToken,
} from '@/lib/commerce/adminAuth';
import { getOrderBySessionId, resetOrderStoreForTests } from '@/lib/commerce/orderStore';
import { extractVatCents } from '@/lib/commerce/pricing';
import {
  assertStripeMetadataWithinLimits,
  buildStripeCheckoutParams,
} from '@/lib/commerce/stripeSession';
import { verifyStripeWebhookSignature } from '@/lib/commerce/webhookSignature';
import { getSiteUrl } from '@/lib/siteUrl';

const ORIGINAL_ENV = { ...process.env };

function jsonRequest(body: unknown): Request {
  return new Request('http://localhost:3000/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

function sign(payload: string, secret: string, timestamp = Math.floor(Date.now() / 1000)): string {
  const digest = createHmac('sha256', secret).update(`${timestamp}.${payload}`).digest('hex');
  return `t=${timestamp},v1=${digest}`;
}

describe('payments', () => {
  beforeEach(() => {
    process.env = { ...ORIGINAL_ENV };
    delete process.env.STRIPE_SECRET_KEY;
    delete process.env.STRIPE_WEBHOOK_SECRET;
    delete process.env.RESEND_API_KEY;
    delete process.env.ORDER_NOTIFY_EMAIL;
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    process.env.ORDER_STORE = 'memory';
    process.env.SITE_URL = 'https://wapenschild-platform.vercel.app';
    resetOrderStoreForTests();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
    vi.restoreAllMocks();
  });

  it('uses the live site when SITE_URL is unset and never the old alias', () => {
    delete process.env.SITE_URL;
    delete process.env.NEXT_PUBLIC_SITE_URL;
    expect(getSiteUrl()).toBe('https://wapenschild-platform.vercel.app');
    expect(getSiteUrl()).not.toContain('armorial.vercel.app');
    process.env.SITE_URL = 'https://wapenschild.be/shop';
    expect(getSiteUrl()).toBe('https://wapenschild.be');
  });

  it('prices Belgium, the Netherlands and the EU on the server, with VAT extracted from the inclusive total', async () => {
    expect(extractVatCents(3900)).toBe(Math.round((3900 * 21) / 121));

    const nl = await checkoutPost(
      jsonRequest({
        items: [{ productId: 'heritage-cap', variantLabel: 'tampered', quantity: 1, unitPriceCents: 1 }],
        config: DEFAULT_CREST_CONFIG,
        locale: 'nl',
        shippingZone: 'NL',
      })
    );
    expect(nl.status).toBe(200);
    const nlJson = await nl.json();
    expect(nlJson.mode).toBe('preview');
    expect(nlJson.subtotalCents).toBe(4900);
    expect(nlJson.shippingCents).toBe(1200);
    expect(nlJson.totalCents).toBe(6100);
    expect(nlJson.pricesIncludeVat).toBe(true);

    const eu = await checkoutPost(
      jsonRequest({
        items: [{ productId: 'heritage-cap', variantLabel: 'One size', quantity: 1 }],
        config: DEFAULT_CREST_CONFIG,
        shippingZone: 'EU',
      })
    );
    expect((await eu.json()).shippingCents).toBe(1800);

    const digital = await checkoutPost(
      jsonRequest({
        items: [{ productId: 'digital-dossier', variantLabel: 'Master', quantity: 1 }],
        config: DEFAULT_CREST_CONFIG,
        shippingZone: 'EU',
      })
    );
    expect((await digital.json()).shippingCents).toBe(0);
  });

  it('keeps Stripe metadata small and offers card, Bancontact and iDEAL in EUR', () => {
    const form = buildStripeCheckoutParams({
      orderId: 'ARM-TEST-ABCD',
      locale: 'nl',
      customerEmail: 'klant@example.com',
      lines: [
        {
          name: 'Geborduurde Katoenen Pet — Eggermont',
          description: 'Erfgoed Marine · Eén maat',
          unitAmountCents: 4900,
          quantity: 1,
        },
      ],
      shippingCents: 900,
      shippingZone: 'BE',
      physical: true,
      successUrl: 'https://wapenschild-platform.vercel.app/checkout/success?session_id={CHECKOUT_SESSION_ID}',
      cancelUrl: 'https://wapenschild-platform.vercel.app/checkout/cancel',
      paymentMethods: ['card', 'bancontact', 'ideal'],
    });
    expect(form.get('currency')).toBe('eur');
    expect(form.get('line_items[0][price_data][unit_amount]')).toBe('4900');
    expect(form.get('line_items[0][price_data][tax_behavior]')).toBe('inclusive');
    expect(form.get('payment_method_types[0]')).toBe('card');
    expect(form.get('payment_method_types[1]')).toBe('bancontact');
    expect(form.get('payment_method_types[2]')).toBe('ideal');
    expect(form.get('phone_number_collection[enabled]')).toBe('true');
    expect(form.get('shipping_address_collection[allowed_countries][0]')).toBe('BE');
    expect(form.get('shipping_options[0][shipping_rate_data][fixed_amount][amount]')).toBe('900');
    expect(form.get('metadata[orderId]')).toBe('ARM-TEST-ABCD');
    expect(form.get('success_url')).toContain('/checkout/success');
    expect(form.get('cancel_url')).toContain('/checkout/cancel');
    assertStripeMetadataWithinLimits(form);
    const joined = form.toString();
    expect(joined).not.toContain('<svg');
    expect(joined.length).toBeLessThan(8000);
  });

  it('runs checkout → signed webhook → stored order → emails → digital download', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_payments';
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test_secret';
    process.env.RESEND_API_KEY = 're_test';
    process.env.ORDER_FROM_EMAIL = 'Armorial <bestellingen@example.com>';
    process.env.ORDER_NOTIFY_EMAIL = 'samuel@example.com';

    const resendBodies: Array<Record<string, unknown>> = [];
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input);
      if (url === 'https://api.stripe.com/v1/checkout/sessions' && init?.method === 'POST') {
        const body = String(init.body);
        expect(body).toContain('payment_method_types%5B1%5D=bancontact');
        expect(body).toContain('currency=eur');
        expect(body).not.toContain('%3Csvg');
        expect(body).not.toContain('<svg');
        return new Response(
          JSON.stringify({ id: 'cs_test_flow', url: 'https://checkout.stripe.com/c/pay/cs_test_flow' }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.startsWith('https://api.resend.com/emails')) {
        resendBodies.push(JSON.parse(String(init?.body)) as Record<string, unknown>);
        return new Response(JSON.stringify({ id: 'email_1' }), { status: 200 });
      }
      throw new Error(`Unexpected fetch ${url}`);
    });

    const checkout = await checkoutPost(
      jsonRequest({
        items: [
          {
            productId: 'digital-dossier',
            variantLabel: 'Complete Master Pack',
            quantity: 1,
            unitPriceCents: 100,
          },
        ],
        config: DEFAULT_CREST_CONFIG,
        customerEmail: 'klant@example.com',
        locale: 'nl',
      })
    );
    expect(checkout.status).toBe(200);
    const checkoutJson = await checkout.json();
    expect(checkoutJson.mode).toBe('stripe');
    expect(checkoutJson.subtotalCents).toBe(3900);
    expect(checkoutJson.shippingCents).toBe(0);
    expect(checkoutJson.checkoutUrl).toContain('cs_test_flow');

    const pending = await getOrderBySessionId('cs_test_flow');
    expect(pending?.status).toBe('pending');
    expect(pending?.items[0]?.design.svg).toContain('<svg');
    expect(pending?.items[0]?.design.config.familyName).toBe(DEFAULT_CREST_CONFIG.familyName);
    expect(pending?.pricing.totalCents).toBe(3900);

    const session = {
      id: 'cs_test_flow',
      payment_status: 'paid',
      status: 'complete',
      client_reference_id: checkoutJson.orderId,
      customer_details: { email: 'klant@example.com', name: 'Sam Klant', phone: '+32470111222' },
      metadata: { orderId: checkoutJson.orderId },
      payment_intent: 'pi_test_flow',
      amount_total: 3900,
      currency: 'eur',
      livemode: false,
    };
    const payload = JSON.stringify({
      id: 'evt_paid',
      type: 'checkout.session.completed',
      data: { object: session },
    });
    const webhook = await webhookPost(
      new Request('http://localhost:3000/api/stripe/webhook', {
        method: 'POST',
        headers: { 'stripe-signature': sign(payload, 'whsec_test_secret'), 'content-type': 'application/json' },
        body: payload,
      })
    );
    expect(webhook.status).toBe(200);
    const paid = await getOrderBySessionId('cs_test_flow');
    expect(paid?.status).toBe('paid');
    expect(paid?.customerPhone).toBe('+32470111222');
    expect(paid?.emailsSentAt).toBeTruthy();
    expect(resendBodies).toHaveLength(2);
    expect(resendBodies.map((mail) => mail.to)).toEqual([['klant@example.com'], ['samuel@example.com']]);
    const atelier = resendBodies[1];
    const attachments = atelier.attachments as Array<{ filename: string; content: string }>;
    expect(attachments[0]?.filename).toMatch(/\.svg$/);
    expect(Buffer.from(attachments[0].content, 'base64').toString('utf8')).toContain('<svg');
    expect(String(atelier.text)).toContain(checkoutJson.orderId);

    const replay = await webhookPost(
      new Request('http://localhost:3000/api/stripe/webhook', {
        method: 'POST',
        headers: { 'stripe-signature': sign(payload, 'whsec_test_secret') },
        body: payload,
      })
    );
    expect(replay.status).toBe(200);
    expect(resendBodies).toHaveLength(2);

    const status = await statusGet(
      new Request('http://localhost:3000/api/checkout/status?session_id=cs_test_flow')
    );
    expect(status.status).toBe(200);
    const statusJson = await status.json();
    expect(statusJson.status).toBe('paid');
    expect(statusJson.hasDigital).toBe(true);
    expect(statusJson.designs[0].downloadPath).toContain('token=');

    const download = await downloadGet(
      new Request(`http://localhost:3000${statusJson.designs[0].downloadPath}`)
    );
    expect(download.status).toBe(200);
    expect(download.headers.get('content-type')).toContain('image/svg+xml');
    expect(await download.text()).toContain('<svg');

    const tampered = payload.replace('paid', 'unpaid');
    const bad = await webhookPost(
      new Request('http://localhost:3000/api/stripe/webhook', {
        method: 'POST',
        headers: { 'stripe-signature': sign(payload, 'whsec_test_secret') },
        body: tampered,
      })
    );
    expect(bad.status).toBe(400);
  });

  it('marks Bancontact async failure and does not email', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_payments';
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test_secret';
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({ id: 'cs_test_async', url: 'https://checkout.stripe.com/c/pay/cs_test_async' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );
    const checkout = await checkoutPost(
      jsonRequest({
        items: [{ productId: 'heritage-polo', variantLabel: 'Marine · M', quantity: 1, options: { color: 'heritage-navy', size: 'm' } }],
        config: DEFAULT_CREST_CONFIG,
        customerEmail: 'klant@example.com',
        shippingZone: 'BE',
        locale: 'nl',
      })
    );
    const checkoutJson = await checkout.json();
    expect(checkoutJson.shippingCents).toBe(900);
    expect(checkoutJson.items[0].variantLabel).toContain('Marine');

    const payload = JSON.stringify({
      id: 'evt_fail',
      type: 'checkout.session.async_payment_failed',
      data: {
        object: {
          id: 'cs_test_async',
          payment_status: 'unpaid',
          status: 'complete',
          metadata: { orderId: checkoutJson.orderId },
          amount_total: checkoutJson.totalCents,
          currency: 'eur',
        },
      },
    });
    const webhook = await webhookPost(
      new Request('http://localhost:3000/api/stripe/webhook', {
        method: 'POST',
        headers: { 'stripe-signature': sign(payload, 'whsec_test_secret') },
        body: payload,
      })
    );
    expect(webhook.status).toBe(200);
    const order = await getOrderBySessionId('cs_test_async');
    expect(order?.status).toBe('failed');
    expect(order?.emailsSentAt).toBeUndefined();

    const successPayload = JSON.stringify({
      id: 'evt_async_ok',
      type: 'checkout.session.async_payment_succeeded',
      data: {
        object: {
          id: 'cs_test_async',
          payment_status: 'paid',
          status: 'complete',
          metadata: { orderId: checkoutJson.orderId },
          customer_details: {
            email: 'klant@example.com',
            name: 'Sam Klant',
            phone: '+32470111222',
            address: { line1: 'Steenstraat 1', city: 'Brugge', postal_code: '8000', country: 'BE' },
          },
          shipping_details: {
            name: 'Sam Klant',
            address: { line1: 'Steenstraat 1', city: 'Brugge', postal_code: '8000', country: 'BE' },
          },
          amount_total: checkoutJson.totalCents,
          currency: 'eur',
        },
      },
    });
    const succeeded = await webhookPost(
      new Request('http://localhost:3000/api/stripe/webhook', {
        method: 'POST',
        headers: { 'stripe-signature': sign(successPayload, 'whsec_test_secret') },
        body: successPayload,
      })
    );
    expect(succeeded.status).toBe(200);
    const recovered = await getOrderBySessionId('cs_test_async');
    expect(recovered?.status).toBe('paid');
    expect(recovered?.shippingAddress?.city).toBe('Brugge');
    expect(recovered?.shippingAddress?.country).toBe('BE');
  });

  it('rejects a stale or missing webhook signature', () => {
    const payload = '{"id":"evt"}';
    expect(verifyStripeWebhookSignature(payload, sign(payload, 'whsec', 100), 'whsec', 500)).toBe(false);
    expect(verifyStripeWebhookSignature(payload, sign(payload, 'whsec', 100), 'whsec', 100)).toBe(true);
    expect(verifyStripeWebhookSignature(payload, null, 'whsec', 100)).toBe(false);
  });

  it('protects the atelier order list with the admin password', async () => {
    expect(passwordsMatch('juist-wachtwoord', 'juist-wachtwoord')).toBe(true);
    expect(passwordsMatch('fout', 'juist-wachtwoord')).toBe(false);
    const token = createAdminSessionToken('atelier-geheim', 1_000);
    expect(verifyAdminSessionToken(token, 'atelier-geheim', 1_000)).toBe(true);
    expect(verifyAdminSessionToken(token, 'ander', 1_000)).toBe(false);
    expect(verifyAdminSessionToken(token, 'atelier-geheim', 1_000 + 20 * 24 * 60 * 60 * 1000)).toBe(false);

    process.env.ADMIN_PASSWORD = 'atelier-geheim';
    const denied = await adminOrders(new Request('http://localhost:3000/api/admin/orders'));
    expect(denied.status).toBe(401);
    const login = await adminLogin(jsonRequest({ password: 'atelier-geheim' }));
    expect(login.status).toBe(200);
    const cookie = login.headers.get('set-cookie') ?? '';
    expect(cookie).toContain('armorial_admin=');
    const allowed = await adminOrders(
      new Request('http://localhost:3000/api/admin/orders', { headers: { cookie: cookie.split(';')[0] } })
    );
    expect(allowed.status).toBe(200);
    const listed = await allowed.json();
    expect(Array.isArray(listed.orders)).toBe(true);
  });
});
