'use client';

import React, { useEffect, useState } from 'react';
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
  calculateShippingCents,
  formatPriceEur,
  getProductById,
  type ProductId,
} from '@/data/products';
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmation, setConfirmation] =
    useState<PreviewCheckoutConfirmation | null>(null);

  const shippingCents = calculateShippingCents(items, subtotalCents);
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
          items: items.map((item) => ({
            productId: item.productId,
            variantLabel: item.variantLabel,
            quantity: item.quantity,
            options: item.options,
          })),
          config: primaryConfig,
          customerEmail: email.trim() || undefined,
          locale,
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
        className="fixed inset-0 bg-[#111827]/30 backdrop-blur-[1px] transition-opacity"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Slide-over Museum Drawer */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#E5E7EB] bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-5">
          <div>
            <h2 className="font-serif text-xl font-medium tracking-tight text-[#111827]">
              {confirmation ? t.shop.checkout.confirmationEyebrow : t.shop.cart.title}
            </h2>
            {!confirmation && (
              <p className="mt-0.5 text-xs text-[#6B7280]">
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
            className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-transparent text-[#4B5563] transition-colors hover:border-[#E5E7EB] hover:bg-[#F8F9FB] hover:text-[#111827]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Body */}
        {confirmation ? (
          <div className="flex flex-1 flex-col overflow-y-auto px-6 py-6">
            <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-full bg-[#EEF2FA] text-[#264B96]">
              <Check className="h-5 w-5" />
            </div>

            <span className="editorial-eyebrow w-fit">
              {t.shop.checkout.confirmationEyebrow}
            </span>
            <h3 className="mt-3 font-serif text-2xl font-medium text-[#111827]">
              {t.shop.checkout.confirmationTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
              {t.shop.checkout.confirmationSubtitle}
            </p>

            {/* Reference & Totals Card */}
            <div className="mt-6 rounded-[6px] border border-[#E5E7EB] bg-[#F8F9FB] p-4">
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                <span className="text-[11px] font-medium tracking-[0.08em] text-[#6B7280] uppercase">
                  {t.shop.checkout.orderReferenceLabel}
                </span>
                <span className="font-mono text-xs font-semibold text-[#111827]">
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
                        <p className="font-medium text-[#111827]">
                          {item.quantity}×{' '}
                          {catalogProduct
                            ? catalogProduct.title[locale]
                            : item.title ?? item.productId}
                        </p>
                        <p className="text-xs text-[#6B7280]">
                          {item.variantLabel}
                        </p>
                      </div>
                      {typeof item.unitPriceCents === 'number' && (
                        <span className="shrink-0 text-xs font-medium text-[#111827]">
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

              <div className="mt-4 space-y-1.5 border-t border-[#E5E7EB] pt-3 text-xs">
                <div className="flex justify-between text-[#4B5563]">
                  <span>{t.shop.cart.subtotal}</span>
                  <span>
                    {formatPriceEur(confirmation.subtotalCents, locale)}
                  </span>
                </div>
                <div className="flex justify-between text-[#4B5563]">
                  <span>{t.shop.cart.shipping}</span>
                  <span>
                    {confirmation.shippingCents === 0
                      ? t.shop.cart.shippingFree
                      : formatPriceEur(confirmation.shippingCents, locale)}
                  </span>
                </div>
                <div className="flex justify-between pt-1 text-sm font-medium text-[#111827]">
                  <span>{t.shop.cart.total}</span>
                  <span>
                    {formatPriceEur(confirmation.totalCents, locale)}
                  </span>
                </div>
              </div>
            </div>

            {/* Printful / Gelato Production Specifications */}
            <div className="mt-5 rounded-[6px] border border-[#E5E7EB] bg-white p-4">
              <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.08em] text-[#264B96] uppercase">
                <Package className="h-3.5 w-3.5" />
                <span>{t.shop.checkout.fulfillmentSpecLabel}</span>
              </div>

              {fulfillmentRows.length > 0 ? (
                <ul className="mt-3 space-y-2.5 text-xs text-[#4B5563]">
                  {fulfillmentRows.map((row, idx) => (
                    <li
                      key={idx}
                      className="border-b border-[#F3F4F6] pb-2 last:border-b-0 last:pb-0"
                    >
                      <p className="font-medium text-[#111827]">
                        {row.title ?? row.productId}
                        {row.partner ? ` · ${row.partner}` : ''}
                      </p>
                      {(row.printSpec || row.dimensions || row.notes) && (
                        <p className="mt-0.5 text-[#6B7280]">
                          {row.printSpec ?? row.dimensions ?? row.notes}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-[#4B5563]">
                  {locale === 'nl'
                    ? 'Vectormaster (SVG / 300 DPI) en productierouting via Printful/Gelato zijn gekoppeld aan uw referentienummer.'
                    : 'Master vector artwork (SVG / 300 DPI) and Printful/Gelato production routing have been linked to your order reference.'}
                </p>
              )}

              {confirmation.customerEmail && (
                <p className="mt-3 border-t border-[#F3F4F6] pt-2.5 text-xs text-[#6B7280]">
                  {locale === 'nl' ? 'Bevestiging voor:' : 'Confirmation for:'}{' '}
                  <span className="font-medium text-[#111827]">
                    {confirmation.customerEmail}
                  </span>
                </p>
              )}
            </div>

            {/* Preview Mode Notice */}
            <p className="mt-4 rounded-[4px] border border-[#E5E7EB] bg-[#F8F9FB] px-3.5 py-2.5 text-xs leading-relaxed text-[#4B5563]">
              {t.shop.checkout.previewModeNotice}
            </p>

            {/* Post-checkout Actions */}
            <div className="mt-auto flex flex-col gap-2.5 pt-6">
              <button
                type="button"
                onClick={handleStartFresh}
                className="inline-flex h-10 w-full items-center justify-center rounded-[6px] bg-[#264B96] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1D3B78]"
              >
                {t.shop.checkout.continueExploringCta}
              </button>
              <Link
                href="/result"
                onClick={handleStartFresh}
                className="inline-flex h-10 w-full items-center justify-center rounded-[6px] border border-[#E5E7EB] bg-white px-4 text-sm font-medium text-[#111827] transition-colors hover:bg-[#F8F9FB]"
              >
                {t.shop.checkout.returnToDossierCta}
              </Link>
            </div>
          </div>
        ) : items.length === 0 ? (
          /* Empty Cart State */
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F8F9FB] text-[#6B7280]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <h3 className="mt-5 font-serif text-xl font-medium text-[#111827]">
              {t.shop.cart.emptyTitle}
            </h3>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#4B5563]">
              {t.shop.cart.emptySubtitle}
            </p>
            <Link
              href="/shop"
              onClick={handleClose}
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-[6px] border border-[#E5E7EB] bg-white px-5 text-sm font-medium text-[#111827] transition-colors hover:border-[#264B96] hover:text-[#264B96]"
            >
              <span>{t.shop.cart.browseCollectionCta}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          /* Active Cart Line Items + Checkout Footer */
          <>
            <div className="flex-1 overflow-y-auto px-6">
              <ul className="divide-y divide-[#E5E7EB]">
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
                      <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-[4px] border border-[#E5E7EB] bg-[#F8F9FB] p-1.5">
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
                            <p className="truncate font-serif text-[15px] font-medium text-[#111827]">
                              {product
                                ? product.title[locale]
                                : item.productId}
                            </p>
                            <p className="mt-0.5 text-xs text-[#4B5563]">
                              {item.variantLabel}
                            </p>
                            <p className="mt-0.5 text-[11px] tracking-[0.04em] text-[#6B7280] uppercase">
                              {locale === 'nl' ? 'Wapen' : 'Crest'}: {crestName}
                            </p>
                          </div>
                          <span className="shrink-0 text-sm font-medium text-[#111827]">
                            {formatPriceEur(
                              item.unitPriceCents * item.quantity,
                              locale
                            )}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-[4px] border border-[#E5E7EB] bg-white">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.id, item.quantity - 1)
                              }
                              aria-label={`${t.shop.cart.quantity} -`}
                              className="flex h-7 w-7 items-center justify-center text-[#4B5563] transition-colors hover:bg-[#F8F9FB] hover:text-[#111827]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-7 text-center text-xs font-medium text-[#111827]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.id, item.quantity + 1)
                              }
                              aria-label={`${t.shop.cart.quantity} +`}
                              className="flex h-7 w-7 items-center justify-center text-[#4B5563] transition-colors hover:bg-[#F8F9FB] hover:text-[#111827]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="inline-flex items-center gap-1 text-xs text-[#6B7280] transition-colors hover:text-[#111827]"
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
              className="border-t border-[#E5E7EB] bg-[#F8F9FB] px-6 py-5"
            >
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between text-[#4B5563]">
                  <span>{t.shop.cart.subtotal}</span>
                  <span className="font-medium text-[#111827]">
                    {formatPriceEur(subtotalCents, locale)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#4B5563]">
                  <span>{t.shop.cart.shipping}</span>
                  <span className="text-[#111827]">
                    {shippingCents === 0
                      ? t.shop.cart.shippingFree
                      : formatPriceEur(shippingCents, locale)}
                  </span>
                </div>
                {hasPhysicalItem && remainingForFreeShipping > 0 && (
                  <p className="text-[11px] text-[#6B7280]">
                    {locale === 'nl'
                      ? `Kosteloze verzekerde verzending vanaf €150 (nog ${formatPriceEur(remainingForFreeShipping, locale)}).`
                      : `Complimentary tracked shipping on orders over €150 (${formatPriceEur(remainingForFreeShipping, locale)} remaining).`}
                  </p>
                )}
                <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-3 text-base font-medium text-[#111827]">
                  <span>{t.shop.cart.total}</span>
                  <span>{formatPriceEur(totalCents, locale)}</span>
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="armorial-checkout-email"
                  className="block text-xs font-medium text-[#4B5563]"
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
                  className="mt-1.5 h-10 w-full rounded-[6px] border border-[#D1D5DB] bg-white px-3 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#264B96] focus:ring-1 focus:ring-[#264B96] focus:outline-none"
                />
              </div>

              {errorMessage && (
                <p
                  role="alert"
                  className="mt-3 rounded-[4px] border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]"
                >
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[6px] bg-[#264B96] px-5 text-sm font-medium text-white transition-colors hover:bg-[#1D3B78] disabled:cursor-not-allowed disabled:opacity-60"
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
