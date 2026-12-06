'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  Loader2,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { CoatOfArmsSvg } from '@/components/heraldry';
import {
  FREE_SHIPPING_THRESHOLD_CENTS,
  SHIPPING_ZONE_LABEL,
  calculateShippingCents,
  formatPriceEur,
  getProductById,
  type ProductId,
  type ShippingZone,
} from '@/data/products';
import { serializeCoatOfArmsSvg } from '@/lib/export/exportCrest';
import { useLocale } from '@/lib/i18n';
import {
  selectCartCount,
  selectCartSubtotalCents,
  useCartStore,
} from '@/store/cartStore';
import { useDesignStore } from '@/store/designStore';
import type { RenderMode } from '@/types/heraldry';

interface FulfillmentSpecItem {
  productId?: string;
  title?: string;
  variantLabel?: string;
  quantity?: number;
  partner?: string;
  fulfillmentType?: string;
  printSpec?: string;
  dimensions?: string;
  crestShareParam?: string;
  notes?: string;
}

interface PreviewCheckoutConfirmation {
  mode: 'preview';
  orderId: string;
  currency: string;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  customerEmail?: string;
  items: Array<{
    productId: ProductId;
    title?: string;
    variantLabel: string;
    quantity: number;
    unitPriceCents?: number;
  }>;
  fulfillmentSpec?:
    | FulfillmentSpecItem[]
    | {
        crestParam?: string;
        crestShareParam?: string;
        familyName?: string;
        provider?: string;
        items?: FulfillmentSpecItem[];
        lines?: FulfillmentSpecItem[];
        [key: string]: unknown;
      };
}

function resolveCartThumbnailRenderMode(
  productId: ProductId,
  options: Record<string, string>
): RenderMode {
  if (productId === 'letterpress-stationery') {
    if (options.finish === 'copperplate-engraving') return 'seal-ink';
    if (options.finish === 'gold-signet') return 'seal-gold';
  }
  return 'color';
}

function extractFulfillmentRows(
  spec: PreviewCheckoutConfirmation['fulfillmentSpec']
): FulfillmentSpecItem[] {
  if (!spec) return [];
  if (Array.isArray(spec)) return spec;
  if (Array.isArray(spec.items)) return spec.items;
  if (Array.isArray(spec.lines)) return spec.lines;
  return [];
}

export function CartDrawer() {
  const { locale, t } = useLocale();
  const isOpen = useCartStore((s) => s.isOpen);
  const items = useCartStore((s) => s.items);
  const closeCart = useCartStore((s) => s.closeCart);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const clearCart = useCartStore((s) => s.clearCart);
  const itemCount = useCartStore(selectCartCount);
  const subtotalCents = useCartStore(selectCartSubtotalCents);
  const activeConfig = useDesignStore((s) => s.config);

  const [email, setEmail] = useState('');
  const [shippingZone, setShippingZone] = useState<ShippingZone>('BE');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const crestSvgRefs = useRef(new Map<string, SVGSVGElement | null>());
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmation, setConfirmation] =
    useState<PreviewCheckoutConfirmation | null>(null);

  const shippingCents = calculateShippingCents(items, subtotalCents, shippingZone);
  const totalCents = subtotalCents + shippingCents;
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_CENTS - subtotalCents
  );
  const hasPhysicalItem = items.some((item) => {
    const product = getProductById(item.productId);
    return product && product.fulfillmentType !== 'digital';
  });

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeCart();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, closeCart]);

  const handleClose = () => {
    setErrorMessage(null);
    closeCart();
  };

  const handleStartFresh = () => {
    setConfirmation(null);
    setErrorMessage(null);
    closeCart();
  };

  const handleCheckout = async (event: React.FormEvent) => {
    event.preventDefault();
    if (items.length === 0 || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const primaryConfig = items[0]?.crestSnapshot ?? activeConfig;
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: items.map((item) => {
            const svgElement = crestSvgRefs.current.get(item.id);
            let svg: string | undefined;
            if (svgElement) {
              try {
                svg = serializeCoatOfArmsSvg(svgElement, item.crestSnapshot);
              } catch {
                svg = undefined;
              }
            }
            return {
              productId: item.productId,
              variantLabel: item.variantLabel,
              quantity: item.quantity,
              options: item.options,
              config: item.crestSnapshot,
              svg,
            };
          }),
          config: primaryConfig,
          customerEmail: email.trim() || undefined,
          locale,
          shippingZone: hasPhysicalItem ? shippingZone : undefined,
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok || !data) {
        throw new Error(
          (data && typeof data.error === 'string' && data.error) ||
            t.shop.checkout.errorMessage
        );
      }

      if (data.mode === 'stripe' && typeof data.checkoutUrl === 'string') {
        window.location.assign(data.checkoutUrl);
        return;
      }

      const confirmed: PreviewCheckoutConfirmation = {
        mode: 'preview',
        orderId:
          typeof data.orderId === 'string'
            ? data.orderId
            : `ARM-${Date.now().toString(36).toUpperCase()}`,
        currency: typeof data.currency === 'string' ? data.currency : 'EUR',
        subtotalCents:
          typeof data.subtotalCents === 'number'
            ? data.subtotalCents
            : subtotalCents,
        shippingCents:
          typeof data.shippingCents === 'number'
            ? data.shippingCents
            : shippingCents,
        totalCents:
          typeof data.totalCents === 'number' ? data.totalCents : totalCents,
        customerEmail: email.trim() || undefined,
        items: Array.isArray(data.items)
          ? data.items
          : items.map((i) => ({
              productId: i.productId,
              variantLabel: i.variantLabel,
              quantity: i.quantity,
              unitPriceCents: i.unitPriceCents,
            })),
        fulfillmentSpec: data.fulfillmentSpec,
      };

      setConfirmation(confirmed);
      clearCart();
    } catch (err) {
      setErrorMessage(
        err instanceof Error && err.message
          ? err.message
          : t.shop.checkout.errorMessage
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const fulfillmentRows = confirmation
    ? extractFulfillmentRows(confirmation.fulfillmentSpec)
    : [];

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t.shop.cart.title}
    >
      {/* Subtle Backdrop */}
      <div
        className="fixed inset-0 bg-zinc-950/35 backdrop-blur-[2px] transition-opacity"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Slide-over Studio Drawer */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-zinc-200/80 bg-white shadow-2xl">
        <div className="pointer-events-none absolute h-0 w-0 overflow-hidden" aria-hidden="true">
          {items.map((item) => (
            <CoatOfArmsSvg
              key={item.id}
              config={item.crestSnapshot}
              ref={(node) => {
                crestSvgRefs.current.set(item.id, node);
              }}
            />
          ))}
        </div>
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-zinc-200/75 px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold tracking-[-0.02em] text-zinc-950">
              {confirmation ? t.shop.checkout.confirmationEyebrow : t.shop.cart.title}
            </h2>
            {!confirmation && (
              <p className="mt-0.5 text-xs text-zinc-500">
                {itemCount}{' '}
                {itemCount === 1
                  ? t.shop.cart.itemsSingular
                  : t.shop.cart.itemsPlural}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t.shop.cart.close}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-zinc-500 transition-colors hover:border-zinc-200 hover:bg-[#F5F6F8] hover:text-zinc-950"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Body */}
        {confirmation ? (
          <div className="flex flex-1 flex-col overflow-y-auto px-6 py-6">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-zinc-950 text-white">
              <Check className="h-5 w-5" />
            </div>

            <h3 className="text-xl font-semibold tracking-[-0.025em] text-zinc-950">
              {t.shop.checkout.confirmationTitle}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-500">
              {t.shop.checkout.confirmationSubtitle}
            </p>

            {/* Reference & Totals Card */}
            <div className="mt-6 rounded-xl border border-zinc-200/80 bg-[#F5F6F8] p-4">
              <div className="flex items-center justify-between border-b border-zinc-200/80 pb-3">
                <span className="text-xs font-medium text-zinc-500">
                  {t.shop.checkout.orderReferenceLabel}
                </span>
                <span className="font-mono text-xs font-semibold text-zinc-950">
                  {confirmation.orderId}
                </span>
              </div>

              <div className="mt-3 space-y-2 text-sm">
                {confirmation.items.map((item, idx) => {
                  const catalogProduct = getProductById(item.productId);
                  return (
                    <div
                      key={`${item.productId}-${idx}`}
                      className="flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-zinc-950">
                          {item.quantity}×{' '}
                          {catalogProduct
                            ? catalogProduct.title[locale]
                            : item.title ?? item.productId}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {item.variantLabel}
                        </p>
                      </div>
                      {typeof item.unitPriceCents === 'number' && (
                        <span className="shrink-0 text-xs font-medium tabular-nums text-zinc-950">
                          {formatPriceEur(
                            item.unitPriceCents * item.quantity,
                            locale
                          )}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 space-y-1.5 border-t border-zinc-200/80 pt-3 text-xs">
                <div className="flex justify-between text-zinc-500">
                  <span>{t.shop.cart.subtotal}</span>
                  <span className="tabular-nums">
                    {formatPriceEur(confirmation.subtotalCents, locale)}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-500">
                  <span>{t.shop.cart.shipping}</span>
                  <span className="tabular-nums">
                    {confirmation.shippingCents === 0
                      ? t.shop.cart.shippingFree
                      : formatPriceEur(confirmation.shippingCents, locale)}
                  </span>
                </div>
                <div className="flex justify-between pt-1 text-sm font-semibold text-zinc-950">
                  <span>{t.shop.cart.total}</span>
                  <span className="tabular-nums">
                    {formatPriceEur(confirmation.totalCents, locale)}
                  </span>
                </div>
              </div>
            </div>

            {/* Production Specifications */}
            <div className="mt-4 rounded-xl border border-zinc-200/80 bg-white p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-zinc-900">
                <Package className="h-3.5 w-3.5 text-zinc-500" />
                <span>{t.shop.checkout.fulfillmentSpecLabel}</span>
              </div>

              {fulfillmentRows.length > 0 ? (
                <ul className="mt-3 space-y-2.5 text-xs text-zinc-600">
                  {fulfillmentRows.map((row, idx) => (
                    <li
                      key={idx}
                      className="border-b border-zinc-100 pb-2 last:border-b-0 last:pb-0"
                    >
                      <p className="font-medium text-zinc-950">
                        {row.title ?? row.productId}
                        {row.partner ? ` · ${row.partner}` : ''}
                      </p>
                      {(row.printSpec || row.dimensions || row.notes) && (
                        <p className="mt-0.5 text-zinc-500">
                          {row.printSpec ?? row.dimensions ?? row.notes}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-zinc-500">
                  {locale === 'nl'
                    ? 'Vectormaster (SVG / 300 DPI) en productierouting via Printful/Gelato zijn gekoppeld aan uw referentienummer.'
                    : 'Master vector artwork (SVG / 300 DPI) and Printful/Gelato production routing have been linked to your order reference.'}
                </p>
              )}

              {confirmation.customerEmail && (
                <p className="mt-3 border-t border-zinc-100 pt-2.5 text-xs text-zinc-500">
                  {locale === 'nl' ? 'Bevestiging voor:' : 'Confirmation for:'}{' '}
                  <span className="font-medium text-zinc-950">
                    {confirmation.customerEmail}
                  </span>
                </p>
              )}
            </div>

            {/* Preview Mode Notice */}
            <p className="mt-4 rounded-lg border border-zinc-200/80 bg-[#F5F6F8] px-3.5 py-2.5 text-xs leading-relaxed text-zinc-500">
              {t.shop.checkout.previewModeNotice}
            </p>

            {/* Post-checkout Actions */}
            <div className="mt-auto flex flex-col gap-2.5 pt-6">
              <button
                type="button"
                onClick={handleStartFresh}
                className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#09090B] px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-800"
              >
                {t.shop.checkout.continueExploringCta}
              </button>
              <Link
                href="/result"
                onClick={handleStartFresh}
                className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-900 transition-colors hover:bg-[#F5F6F8]"
              >
                {t.shop.checkout.returnToDossierCta}
              </Link>
            </div>
          </div>
        ) : items.length === 0 ? (
          /* Empty Cart State */
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-zinc-200/80 bg-[#F5F6F8] text-zinc-500">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <h3 className="mt-5 text-lg font-semibold tracking-[-0.02em] text-zinc-950">
              {t.shop.cart.emptyTitle}
            </h3>
            <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-zinc-500">
              {t.shop.cart.emptySubtitle}
            </p>
            <Link
              href="/shop"
              onClick={handleClose}
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-[#09090B] px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800"
            >
              <span>{t.shop.cart.browseCollectionCta}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          /* Active Cart Line Items + Checkout Footer */
          <>
            <div className="flex-1 overflow-y-auto px-6">
              <ul className="divide-y divide-zinc-200/75">
                {items.map((item) => {
                  const product = getProductById(item.productId);
                  const thumbRenderMode = resolveCartThumbnailRenderMode(
                    item.productId,
                    item.options
                  );
                  const crestName =
                    item.crestSnapshot.familyName?.trim() || 'Armorial';

                  return (
                    <li key={item.id} className="flex gap-4 py-5">
                      {/* Mini Live Crest Thumbnail */}
                      <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-xl border border-zinc-200/80 bg-[#F5F6F8] p-1.5">
                        <CoatOfArmsSvg
                          config={{ ...item.crestSnapshot, showMotto: false }}
                          renderMode={thumbRenderMode}
                          className="h-full w-full object-contain"
                        />
                      </div>

                      {/* Item Info & Quantity Controls */}
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold tracking-[-0.01em] text-zinc-950">
                              {product
                                ? product.title[locale]
                                : item.productId}
                            </p>
                            <p className="mt-0.5 text-xs text-zinc-500">
                              {item.variantLabel}
                            </p>
                            <p className="mt-0.5 font-serif text-xs text-zinc-500">
                              {crestName}
                            </p>
                          </div>
                          <span className="shrink-0 text-sm font-medium tabular-nums text-zinc-950">
                            {formatPriceEur(
                              item.unitPriceCents * item.quantity,
                              locale
                            )}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-lg border border-zinc-200 bg-white">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.id, item.quantity - 1)
                              }
                              aria-label={`${t.shop.cart.quantity} -`}
                              className="flex h-7 w-7 items-center justify-center text-zinc-500 transition-colors hover:bg-[#F5F6F8] hover:text-zinc-950"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-7 text-center text-xs font-medium tabular-nums text-zinc-950">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.id, item.quantity + 1)
                              }
                              aria-label={`${t.shop.cart.quantity} +`}
                              className="flex h-7 w-7 items-center justify-center text-zinc-500 transition-colors hover:bg-[#F5F6F8] hover:text-zinc-950"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="inline-flex items-center gap-1 text-xs text-zinc-400 transition-colors hover:text-zinc-900"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>{t.shop.cart.remove}</span>
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Checkout Footer */}
            <form
              onSubmit={handleCheckout}
              className="border-t border-zinc-200/75 bg-[#FAFAFA] px-6 py-5"
            >
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between text-zinc-500">
                  <span>{t.shop.cart.subtotal}</span>
                  <span className="font-medium tabular-nums text-zinc-950">
                    {formatPriceEur(subtotalCents, locale)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-zinc-500">
                  <span>{t.shop.cart.shipping}</span>
                  <span className="tabular-nums text-zinc-900">
                    {shippingCents === 0
                      ? t.shop.cart.shippingFree
                      : formatPriceEur(shippingCents, locale)}
                  </span>
                </div>
                {hasPhysicalItem && remainingForFreeShipping > 0 && (
                  <p className="text-[11px] text-zinc-400">
                    {locale === 'nl'
                      ? `Kosteloze verzekerde verzending vanaf €150 (nog ${formatPriceEur(remainingForFreeShipping, locale)}).`
                      : `Complimentary tracked shipping on orders over €150 (${formatPriceEur(remainingForFreeShipping, locale)} remaining).`}
                  </p>
                )}
                <div className="flex items-center justify-between border-t border-zinc-200/75 pt-3 text-base font-semibold text-zinc-950">
                  <span>{t.shop.cart.total}</span>
                  <span className="tabular-nums">
                    {formatPriceEur(totalCents, locale)}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400">{t.shop.cart.vatIncluded}</p>
              </div>

              {hasPhysicalItem && (
                <div className="mt-4">
                  <label
                    htmlFor="armorial-shipping-zone"
                    className="block text-xs font-medium text-zinc-600"
                  >
                    {t.shop.cart.shippingZoneLabel}
                  </label>
                  <select
                    id="armorial-shipping-zone"
                    value={shippingZone}
                    onChange={(event) => setShippingZone(event.target.value as ShippingZone)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-950 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:outline-none"
                  >
                    {(Object.keys(SHIPPING_ZONE_LABEL) as ShippingZone[]).map((zone) => (
                      <option key={zone} value={zone}>
                        {SHIPPING_ZONE_LABEL[zone][locale]}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="mt-4">
                <label
                  htmlFor="armorial-checkout-email"
                  className="block text-xs font-medium text-zinc-600"
                >
                  {t.shop.cart.emailLabel}
                </label>
                <input
                  id="armorial-checkout-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.shop.cart.emailPlaceholder}
                  autoComplete="email"
                  required
                  className="mt-1.5 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:outline-none"
                />
              </div>

              <p className="mt-3 text-[11px] leading-relaxed text-zinc-400">
                {t.shop.cart.personalisedNote}{' '}
                <Link href="/juridisch/herroeping" className="underline hover:text-zinc-700">
                  {t.footer.legalLinks.withdrawal}
                </Link>
              </p>

              {errorMessage && (
                <p
                  role="alert"
                  className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
                >
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#09090B] px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{t.shop.cart.checkingOut}</span>
                  </>
                ) : (
                  <>
                    <span>{t.shop.cart.checkoutCta}</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </>
        )}
      </aside>
    </div>
  );
}
