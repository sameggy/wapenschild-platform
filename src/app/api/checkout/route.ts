import { NextResponse } from 'next/server';
import {
  CANONICAL_PRODUCT_PRICES_CENTS,
  calculateShippingCents,
  getProductById,
  type ProductId,
} from '@/data/products';
import { CheckoutRequestSchema } from '@/lib/ai';
import { encodeCrestToParam } from '@/lib/heraldry/shareUrl';
import { generateCrestReferenceId } from '@/lib/heraldry/story';
import type { CoatOfArmsConfig } from '@/types/heraldry';

const DEFAULT_SITE_URL = 'https://armorial.vercel.app';
const STRIPE_API_URL = 'https://api.stripe.com/v1/checkout/sessions';

interface FulfillmentSpecRow {
  productId: ProductId;
  title: string;
  variantLabel: string;
  quantity: number;
  partner: string;
  fulfillmentType: string;
  printSpec: string;
  dimensions: string;
  crestShareParam: string;
  notes: string;
}

function buildPrintSpecForProduct(
  productId: ProductId,
  variantLabel: string,
  locale: 'nl' | 'en'
): { printSpec: string; dimensions: string; notes: string } {
  switch (productId) {
    case 'framed-poster': {
      const isGallery = /50|gallery|galerie/i.test(variantLabel);
      return {
        printSpec:
          locale === 'nl'
            ? '300 DPI Giclée pigmentdruk op 310g Hahnemühle katoenpapier, verdiept passe-partout'
            : '300 DPI Giclée pigment print on 310gsm Hahnemühle cotton rag, bevelled museum mat',
        dimensions: isGallery ? '50 × 70 cm (Gallery)' : '30 × 42 cm (A3)',
        notes: `Gelato / Printful museum framing · ${variantLabel}`,
      };
    }
    case 'heritage-polo':
      return {
        printSpec:
          locale === 'nl'
            ? 'Hoogwaardig satijnsteek borstborduurwerk (6.500–9.000 steken), op maat gedigitaliseerd DST-bestand'
            : 'High-density satin-stitch left-chest embroidery (6,500–9,000 stitches), custom digitized DST file',
        dimensions: '5.5 × 6.5 cm left chest placement',
        notes: `Printful precision embroidery · ${variantLabel}`,
      };
    case 'heritage-cap':
      return {
        printSpec:
          locale === 'nl'
            ? 'Gestabiliseerd 3D-vlakborduurwerk op geborstelde katoenen 6-panel twill'
            : 'Stabilized flat crown embroidery on brushed cotton 6-panel twill',
        dimensions: '5.0 × 5.5 cm centered front crown',
        notes: `Printful precision embroidery · ${variantLabel}`,
      };
    case 'letterpress-stationery':
      return {
        printSpec:
          locale === 'nl'
            ? 'Drukklare vector-master (CMYK / kopergravure / goudzegel) op 350g Europees katoenpapier'
            : 'Press-ready vector master (CMYK / copperplate / gold signet) on 350gsm European cotton stock',
        dimensions: '50× A4 (210×297 mm) + 25× A6 cards + 50× C6 envelopes',
        notes: `Armorial Paper Atelier · ${variantLabel}`,
      };
    case 'digital-dossier':
      return {
        printSpec:
          locale === 'nl'
            ? 'Master SVG vectoren (Volkleur, Goudzegel, Gravure), 4000px PNG, A4 Wapenbrief + 7-delig Dossier PDF'
            : 'Master SVG vectors (Full Colour, Gold Signet, Engraving), 4000px PNG, A4 Certificate + 7-Section Dossier PDF',
        dimensions: 'Vector SVG + 4000×4800 px PNG + A4 300 DPI PDF',
        notes: 'Instant digital archive delivery',
      };
  }
}

function generateOrderId(referenceId: string): string {
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  const shortRef = referenceId.replace(/[^A-Z0-9]/gi, '').slice(-6).toUpperCase();
  return `ARM-${shortRef}-${suffix}`;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const parsed = CheckoutRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Invalid checkout payload.',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { items, config, customerEmail, locale } = parsed.data;
  const typedConfig = config as CoatOfArmsConfig;
  const cleanEmail = customerEmail?.trim() || undefined;

  // Strictly resolve canonical server-side prices — never trust client amounts
  const validatedItems = items.map((item) => {
    const product = getProductById(item.productId);
    const canonicalUnitPrice = CANONICAL_PRODUCT_PRICES_CENTS[item.productId];
    if (!product || typeof canonicalUnitPrice !== 'number') {
      throw new Error(`Unknown productId: ${item.productId}`);
    }
    return {
      productId: item.productId,
      title: product.title[locale],
      variantLabel: item.variantLabel,
      quantity: item.quantity,
      unitPriceCents: canonicalUnitPrice,
      lineTotalCents: canonicalUnitPrice * item.quantity,
      partner: product.fulfillmentPartner,
      fulfillmentType: product.fulfillmentType,
    };
  });

  const subtotalCents = validatedItems.reduce(
    (sum, item) => sum + item.lineTotalCents,
    0
  );
  const shippingCents = calculateShippingCents(
    validatedItems.map((i) => ({
      productId: i.productId,
      quantity: i.quantity,
    })),
    subtotalCents
  );
  const totalCents = subtotalCents + shippingCents;

  const referenceId = generateCrestReferenceId(typedConfig);
  const crestShareParam = encodeCrestToParam(typedConfig);
  const orderId = generateOrderId(referenceId);
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL
  ).replace(/\/+$/, '');

  const fulfillmentRows: FulfillmentSpecRow[] = validatedItems.map((item) => {
    const specs = buildPrintSpecForProduct(
      item.productId,
      item.variantLabel,
      locale
    );
    return {
      productId: item.productId,
      title: item.title,
      variantLabel: item.variantLabel,
      quantity: item.quantity,
      partner: item.partner,
      fulfillmentType: item.fulfillmentType,
      printSpec: specs.printSpec,
      dimensions: specs.dimensions,
      crestShareParam,
      notes: specs.notes,
    };
  });

  const fulfillmentSpec = {
    orderId,
    referenceId,
    familyName: typedConfig.familyName.trim() || 'Armorial',
    crestShareParam,
    crestUrl: `${siteUrl}/result?w=${crestShareParam}`,
    provider: 'Printful / Gelato / Armorial Atelier',
    items: fulfillmentRows,
  };

  // If STRIPE_SECRET_KEY is configured, create a real Stripe Checkout Session
  const stripeSecretKey = (process.env.STRIPE_SECRET_KEY ?? '').trim();
  if (stripeSecretKey.length > 0) {
    const form = new URLSearchParams();
    form.set('mode', 'payment');
    form.set(
      'success_url',
      `${siteUrl}/shop?checkout=success&order=${encodeURIComponent(orderId)}&session_id={CHECKOUT_SESSION_ID}`
    );
    form.set('cancel_url', `${siteUrl}/shop?checkout=cancelled`);
    form.set('metadata[orderId]', orderId);
    form.set('metadata[referenceId]', referenceId);
    form.set(
      'metadata[familyName]',
      (typedConfig.familyName || 'Armorial').slice(0, 100)
    );
    form.set('metadata[crestShareParam]', crestShareParam.slice(0, 480));
    if (cleanEmail) {
      form.set('customer_email', cleanEmail);
    }

    validatedItems.forEach((item, index) => {
      form.set(`line_items[${index}][price_data][currency]`, 'eur');
      form.set(
        `line_items[${index}][price_data][unit_amount]`,
        String(item.unitPriceCents)
      );
      form.set(
        `line_items[${index}][price_data][product_data][name]`,
        `${item.title} — ${typedConfig.familyName || 'Armorial'}`
      );
      form.set(
        `line_items[${index}][price_data][product_data][description]`,
        item.variantLabel
      );
      form.set(`line_items[${index}][quantity]`, String(item.quantity));
    });

    if (shippingCents > 0) {
      const shipIdx = validatedItems.length;
      form.set(`line_items[${shipIdx}][price_data][currency]`, 'eur');
      form.set(
        `line_items[${shipIdx}][price_data][unit_amount]`,
        String(shippingCents)
      );
      form.set(
        `line_items[${shipIdx}][price_data][product_data][name]`,
        locale === 'nl'
          ? 'Verzekerde Europese verzending'
          : 'Tracked European & International Shipping'
      );
      form.set(`line_items[${shipIdx}][quantity]`, '1');
    }

    try {
      const stripeResponse = await fetch(STRIPE_API_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${stripeSecretKey}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: form.toString(),
      });

      const stripePayload = (await stripeResponse.json().catch(() => null)) as {
        id?: string;
        url?: string;
        error?: { message?: string };
      } | null;

      if (stripeResponse.ok && stripePayload?.url) {
        return NextResponse.json({
          mode: 'stripe' as const,
          checkoutUrl: stripePayload.url,
          sessionId: stripePayload.id,
          orderId,
          currency: 'EUR' as const,
          subtotalCents,
          shippingCents,
          totalCents,
          items: validatedItems.map((i) => ({
            productId: i.productId,
            title: i.title,
            variantLabel: i.variantLabel,
            quantity: i.quantity,
            unitPriceCents: i.unitPriceCents,
            lineTotalCents: i.lineTotalCents,
          })),
          fulfillmentSpec,
        });
      }

      return NextResponse.json(
        {
          error:
            stripePayload?.error?.message ||
            'Unable to initialize Stripe checkout session.',
        },
        { status: 502 }
      );
    } catch {
      return NextResponse.json(
        { error: 'Unable to reach Stripe checkout service.' },
        { status: 502 }
      );
    }
  }

  // Graceful preview / fulfillment-spec order confirmation when STRIPE_SECRET_KEY is not configured
  return NextResponse.json({
    mode: 'preview' as const,
    orderId,
    currency: 'EUR' as const,
    subtotalCents,
    shippingCents,
    totalCents,
    customerEmail: cleanEmail,
    items: validatedItems.map((i) => ({
      productId: i.productId,
      title: i.title,
      variantLabel: i.variantLabel,
      quantity: i.quantity,
      unitPriceCents: i.unitPriceCents,
      lineTotalCents: i.lineTotalCents,
    })),
    fulfillmentSpec,
  });
}
