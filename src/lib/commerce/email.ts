import { formatPriceEur } from '@/data/products';
import { getSiteUrl } from '@/lib/siteUrl';
import { vatLabel } from './pricing';
import type { StoredOrder } from './types';

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
  attachments?: Array<{ filename: string; content: string }>;
}

export interface SendEmailsResult {
  customer: 'sent' | 'skipped' | 'failed';
  atelier: 'sent' | 'skipped' | 'failed';
  detail?: string;
  /** Transient Resend/network failure. The webhook should retry. */
  retryable: boolean;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function addressLines(order: StoredOrder): string[] {
  const address = order.shippingAddress;
  if (!address) return [];
  return [
    address.name,
    address.line1,
    address.line2,
    [address.postalCode, address.city].filter(Boolean).join(' '),
    address.country,
  ].filter((line): line is string => Boolean(line));
}

function itemLines(order: StoredOrder): string[] {
  return order.items.map(
    (item) =>
      `${item.quantity}× ${item.title} — ${item.variantLabel} (${formatPriceEur(item.lineTotalCents, order.locale)})`
  );
}

export function buildCustomerEmail(order: StoredOrder): EmailMessage | null {
  if (!order.customerEmail) return null;
  const nl = order.locale !== 'en';
  const site = getSiteUrl();
  const successUrl = order.stripeSessionId
    ? `${site}/checkout/success?session_id=${encodeURIComponent(order.stripeSessionId)}`
    : `${site}/checkout/success`;
  const downloads = order.items.map((item, index) => {
    const href = `${site}/api/orders/download?token=${encodeURIComponent(order.downloadToken)}&item=${index}`;
    const name = item.design.config.familyName || item.title;
    return { href, name };
  });
  const hasDigital = order.items.some((item) => item.fulfillmentType === 'digital');
  const hasPhysical = order.items.some((item) => item.fulfillmentType !== 'digital');

  const subject = nl
    ? `Bestelling ${order.id} bevestigd — Armorial`
    : `Order ${order.id} confirmed — Armorial`;

  const intro = nl
    ? 'Bedankt voor uw bestelling. De betaling is ontvangen.'
    : 'Thank you for your order. Payment has been received.';
  const digitalNote = hasDigital
    ? nl
      ? 'Uw digitale wapendossier staat klaar. Download het vectorbestand via de knop hieronder. Op de bevestigingspagina kunt u ook een PNG bewaren.'
      : 'Your digital armorial dossier is ready. Download the vector file below. The confirmation page also saves a PNG.'
    : '';
  const physicalNote = hasPhysical
    ? nl
      ? 'Fysieke stukken worden met de hand door het atelier uitgevoerd en daarna verzonden. U ontvangt geen automatische tracking tot het atelier de zending verstuurt.'
      : 'Physical pieces are made by hand in the atelier and then shipped. Tracking follows once the atelier dispatches the parcel.'
    : '';

  const rows = itemLines(order).map((line) => `<li>${escapeHtml(line)}</li>`).join('');
  const ship = addressLines(order)
    .map((line) => escapeHtml(line))
    .join('<br/>');
  const downloadHtml = downloads
    .map(
      (file) =>
        `<p><a href="${file.href}">${nl ? 'Download SVG' : 'Download SVG'} — ${escapeHtml(file.name)}</a></p>`
    )
    .join('');

  const html = `
    <div style="font-family:Georgia,serif;color:#18181b;line-height:1.5">
      <p>${escapeHtml(intro)}</p>
      <p><strong>${nl ? 'Bestelnummer' : 'Order'}:</strong> ${escapeHtml(order.id)}</p>
      <ul>${rows}</ul>
      <p>
        ${nl ? 'Subtotaal' : 'Subtotal'}: ${formatPriceEur(order.pricing.subtotalCents, order.locale)}<br/>
        ${nl ? 'Verzending' : 'Shipping'}: ${formatPriceEur(order.pricing.shippingCents, order.locale)}<br/>
        <strong>${nl ? 'Totaal' : 'Total'}: ${formatPriceEur(order.pricing.totalCents, order.locale)}</strong>
        (${escapeHtml(vatLabel(order.locale))}, ${nl ? 'waarvan btw' : 'of which VAT'} ${formatPriceEur(order.pricing.vatCents, order.locale)})
      </p>
      ${ship ? `<p><strong>${nl ? 'Verzendadres' : 'Shipping address'}</strong><br/>${ship}</p>` : ''}
      ${digitalNote ? `<p>${escapeHtml(digitalNote)}</p>${downloadHtml}` : ''}
      ${physicalNote ? `<p>${escapeHtml(physicalNote)}</p>` : ''}
      <p><a href="${successUrl}">${nl ? 'Bekijk uw bestelling' : 'View your order'}</a></p>
      <p style="color:#71717a;font-size:13px">${nl ? 'Armorial atelier' : 'Armorial atelier'} · ${site}</p>
    </div>
  `;

  const text = [
    intro,
    `${nl ? 'Bestelnummer' : 'Order'}: ${order.id}`,
    ...itemLines(order),
    `${nl ? 'Totaal' : 'Total'}: ${formatPriceEur(order.pricing.totalCents, order.locale)} (${vatLabel(order.locale)})`,
    digitalNote,
    physicalNote,
    ...downloads.map((file) => `${file.name}: ${file.href}`),
    successUrl,
  ]
    .filter(Boolean)
    .join('\n');

  return { to: order.customerEmail, subject, html, text };
}

export function buildAtelierEmail(order: StoredOrder): EmailMessage | null {
  const to = (process.env.ORDER_NOTIFY_EMAIL ?? '').trim();
  if (!to) return null;
  const site = getSiteUrl();
  const adminUrl = `${site}/admin`;
  const lines = order.items.map((item, index) => {
    const href = `${site}/api/orders/download?token=${encodeURIComponent(order.downloadToken)}&item=${index}`;
    return [
      `${item.quantity}× ${item.title}`,
      `Variant: ${item.variantLabel}`,
      `Opties: ${Object.entries(item.options).map(([k, v]) => `${k}=${v}`).join(', ') || '—'}`,
      `Familie: ${item.design.config.familyName || '—'}`,
      `Blazoen: ${item.design.blazon}`,
      `SVG: ${href}`,
      `Deellink: ${site}/result?w=${item.design.shareParam}`,
    ].join('\n');
  });

  const subject = `Nieuwe betaalde bestelling ${order.id}`;
  const text = [
    'Er is een betaalde bestelling. Uitvoering is handmatig.',
    `Bestelling: ${order.id}`,
    `E-mail: ${order.customerEmail || '—'}`,
    `Naam: ${order.customerName || order.shippingAddress?.name || '—'}`,
    `Telefoon: ${order.customerPhone || '—'}`,
    `Zone: ${order.shippingZone || 'digitaal'}`,
    'Adres:',
    ...addressLines(order),
    `Totaal: ${formatPriceEur(order.pricing.totalCents, 'nl')} (${vatLabel('nl')})`,
    order.flags.length ? `Aandacht: ${order.flags.join(', ')}` : '',
    '',
    ...lines,
    '',
    `Overzicht: ${adminUrl}`,
  ]
    .filter((line) => line !== '')
    .join('\n');

  const html = `<pre style="font-family:ui-monospace,monospace;white-space:pre-wrap">${escapeHtml(text)}</pre>`;
  const attachments = order.items
    .map((item, index) => {
      if (!item.design.svg) return null;
      const slug = (item.design.config.familyName || 'wapen')
        .toLowerCase()
        .replace(/[^a-z0-9]+/gi, '-')
        .replace(/^-+|-+$/g, '') || 'wapen';
      return {
        filename: `${order.id}-${index + 1}-${slug}.svg`,
        content: Buffer.from(item.design.svg, 'utf8').toString('base64'),
      };
    })
    .filter((file): file is { filename: string; content: string } => Boolean(file));

  return { to, subject, html, text, attachments };
}

async function postResend(message: EmailMessage, apiKey: string): Promise<'sent' | 'retry' | 'failed'> {
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: (process.env.ORDER_FROM_EMAIL ?? '').trim() || 'Armorial <onboarding@resend.dev>',
        to: [message.to],
        subject: message.subject,
        html: message.html,
        text: message.text,
        attachments: message.attachments,
      }),
    });
    if (response.ok) return 'sent';
    if (response.status === 429 || response.status >= 500) return 'retry';
    const body = await response.text().catch(() => '');
    console.error('Resend rejected the order email', response.status, body.slice(0, 500));
    return 'failed';
  } catch (error) {
    console.error('Resend request failed', error);
    return 'retry';
  }
}

export async function sendOrderEmails(order: StoredOrder): Promise<SendEmailsResult> {
  const apiKey = (process.env.RESEND_API_KEY ?? '').trim();
  const result: SendEmailsResult = {
    customer: 'skipped',
    atelier: 'skipped',
    retryable: false,
  };

  if (!apiKey) {
    return {
      customer: 'skipped',
      atelier: 'skipped',
      detail: 'RESEND_API_KEY is not set. The paid order is stored; no email was sent.',
      retryable: false,
    };
  }

  const customer = buildCustomerEmail(order);
  if (!customer || order.notification.customer === 'sent') {
    result.customer = customer ? 'sent' : 'skipped';
  } else {
    const outcome = await postResend(customer, apiKey);
    result.customer = outcome === 'retry' ? 'failed' : outcome;
    if (outcome === 'retry') result.retryable = true;
  }

  const atelier = buildAtelierEmail(order);
  if (!atelier || order.notification.atelier === 'sent') {
    result.atelier = atelier ? 'sent' : 'skipped';
    if (!atelier) {
      result.detail = 'ORDER_NOTIFY_EMAIL is not set, so the atelier was not emailed.';
    }
  } else {
    const outcome = await postResend(atelier, apiKey);
    result.atelier = outcome === 'retry' ? 'failed' : outcome;
    if (outcome === 'retry') result.retryable = true;
  }

  if (!result.detail && (result.customer === 'failed' || result.atelier === 'failed')) {
    result.detail = result.retryable
      ? 'Email delivery failed temporarily.'
      : 'Email was rejected. Check RESEND_API_KEY, ORDER_FROM_EMAIL, and the verified domain.';
  }

  return result;
}
