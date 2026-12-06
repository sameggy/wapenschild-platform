'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { CoatOfArmsSvg } from '@/components/heraldry';
import { formatPriceEur } from '@/data/products';
import { downloadCoatOfArmsPng } from '@/lib/export/exportCrest';
import { useLocale } from '@/lib/i18n';
import { useCartStore } from '@/store/cartStore';
import type { CoatOfArmsConfig } from '@/types/heraldry';

interface PublicDesign {
  index: number;
  familyName: string;
  blazon: string;
  shareParam: string;
  config: CoatOfArmsConfig;
  downloadPath: string;
}

interface PublicOrder {
  orderId: string;
  status: 'pending' | 'processing' | 'paid' | 'failed';
  currency: string;
  customerEmail?: string;
  hasDigital: boolean;
  hasPhysical: boolean;
  pricing: {
    subtotalCents: number;
    shippingCents: number;
    totalCents: number;
    vatCents: number;
    vatRatePercent: number;
    pricesIncludeVat: boolean;
  };
  items: Array<{
    title: string;
    variantLabel: string;
    quantity: number;
    lineTotalCents: number;
  }>;
  designs?: PublicDesign[];
}

export function CheckoutSuccess() {
  const params = useSearchParams();
  const sessionId = params.get('session_id') ?? '';
  const { locale, t } = useLocale();
  const clearCart = useCartStore((state) => state.clearCart);
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [error, setError] = useState<string | null>(null);
  const svgRefs = useRef(new Map<number, SVGSVGElement | null>());
  const copy = t.shop.result;

  useEffect(() => {
    if (!sessionId) return;
    let stopped = false;
    let attempts = 0;

    const tick = async () => {
      attempts += 1;
      try {
        const response = await fetch(`/api/checkout/status?session_id=${encodeURIComponent(sessionId)}`);
        const data = (await response.json().catch(() => null)) as PublicOrder | { error?: string } | null;
        if (!response.ok || !data || !('orderId' in data)) {
          if (!stopped) setError(data && 'error' in data ? data.error ?? copy.missingSession : copy.missingSession);
          return;
        }
        if (!stopped) {
          setOrder(data);
          setError(null);
          if (data.status === 'paid') clearCart();
        }
        if (data.status === 'pending' || data.status === 'processing') {
          if (attempts < 20 && !stopped) window.setTimeout(tick, 2000);
        }
      } catch {
        if (!stopped) setError(copy.pendingSubtitle);
      }
    };

    void tick();
    return () => {
      stopped = true;
    };
  }, [sessionId, clearCart, copy.missingSession, copy.pendingSubtitle]);

  const status = order?.status ?? 'pending';
  const title =
    status === 'paid'
      ? copy.paidTitle
      : status === 'processing'
        ? copy.processingTitle
        : status === 'failed'
          ? copy.failedTitle
          : copy.pendingTitle;
  const subtitle =
    status === 'paid'
      ? copy.paidSubtitle
      : status === 'processing'
        ? copy.processingSubtitle
        : status === 'failed'
          ? copy.failedSubtitle
          : copy.pendingSubtitle;

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-16">
      <p className="text-xs font-medium tracking-[0.14em] text-zinc-500 uppercase">Atelier</p>
      <h1 className="mt-2 font-serif text-3xl tracking-[-0.03em] text-zinc-950 sm:text-4xl">{title}</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-600">
        {!sessionId ? copy.missingSession : error && !order ? error : subtitle}
      </p>

      {order && (
        <div className="mt-8 rounded-2xl border border-zinc-200 bg-white p-5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-zinc-500">{copy.orderLabel}</span>
            <span className="font-mono text-xs font-semibold text-zinc-950">{order.orderId}</span>
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            {order.items.map((item, index) => (
              <li key={`${item.title}-${index}`} className="flex justify-between gap-4">
                <span>
                  {item.quantity}× {item.title}
                  <span className="mt-0.5 block text-xs text-zinc-500">{item.variantLabel}</span>
                </span>
                <span className="tabular-nums">{formatPriceEur(item.lineTotalCents, locale)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-zinc-100 pt-3 text-sm font-semibold">
            {formatPriceEur(order.pricing.totalCents, locale)}
            <span className="ml-2 text-xs font-normal text-zinc-500">
              {order.pricing.pricesIncludeVat
                ? locale === 'nl'
                  ? `incl. ${order.pricing.vatRatePercent}% btw`
                  : `incl. ${order.pricing.vatRatePercent}% VAT`
                : locale === 'nl'
                  ? 'excl. btw'
                  : 'excl. VAT'}
            </span>
          </p>
          {order.customerEmail && (
            <p className="mt-2 text-xs text-zinc-500">{order.customerEmail}</p>
          )}
          {status === 'paid' && order.hasDigital && (
            <p className="mt-4 text-sm text-zinc-700">{copy.digitalReady}</p>
          )}
          {status === 'paid' && order.hasPhysical && (
            <p className="mt-2 text-sm text-zinc-700">{copy.physicalNote}</p>
          )}
        </div>
      )}

      {status === 'paid' && order?.designs && (
        <ul className="mt-6 space-y-4">
          {order.designs.map((design) => (
            <li key={design.index} className="flex gap-4 rounded-2xl border border-zinc-200 p-4">
              <div className="h-28 w-24 shrink-0 rounded-xl border border-zinc-200 bg-[#F5F6F8] p-2">
                <CoatOfArmsSvg
                  config={design.config}
                  className="h-full w-full"
                  ref={(node) => {
                    svgRefs.current.set(design.index, node);
                  }}
                />
              </div>
              <div className="min-w-0">
                <p className="font-medium text-zinc-950">{design.familyName || 'Armorial'}</p>
                <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-zinc-500">{design.blazon}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={design.downloadPath}
                    className="inline-flex h-9 items-center rounded-lg bg-[#09090B] px-3 text-xs font-medium text-white"
                  >
                    {copy.downloadSvg}
                  </a>
                  <button
                    type="button"
                    className="inline-flex h-9 items-center rounded-lg border border-zinc-200 px-3 text-xs font-medium"
                    onClick={() => {
                      const svg = svgRefs.current.get(design.index);
                      if (svg) {
                        void downloadCoatOfArmsPng(svg, design.config, {
                          background: 'white',
                          blazon: design.blazon,
                        });
                      }
                    }}
                  >
                    {copy.downloadPng}
                  </button>
                  <Link
                    href={`/result?w=${design.shareParam}`}
                    className="inline-flex h-9 items-center rounded-lg border border-zinc-200 px-3 text-xs font-medium"
                  >
                    {copy.openDossier}
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        {(status === 'pending' || status === 'processing') && sessionId && (
          <button
            type="button"
            className="inline-flex h-10 items-center rounded-lg border border-zinc-200 px-4 text-sm"
            onClick={() => window.location.reload()}
          >
            {copy.refresh}
          </button>
        )}
        <Link
          href="/shop"
          className="inline-flex h-10 items-center rounded-lg bg-[#09090B] px-4 text-sm font-medium text-white"
        >
          {copy.backToShop}
        </Link>
      </div>
    </div>
  );
}
