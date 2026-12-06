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
        className="fixed inset-0 bg-[#161613]/40 transition-opacity"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Slide-over Gallery Drawer */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col rounded-none border-l border-[#D6D3CB] bg-[#F6F5F1]">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#D6D3CB] bg-[#F6F5F1] px-6 py-5">
          <div>
            <h2 className="font-serif text-[24px] font-normal leading-[1.15] tracking-[-0.025em] text-[#161613]">
              {confirmation
                ? t.shop.checkout.confirmationEyebrow
                : t.shop.cart.title}
            </h2>
            {!confirmation && (
              <p className="mt-0.5 text-[12px] text-[#76746E]">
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
            className="flex h-8 w-8 items-center justify-center rounded-none border border-transparent text-[#76746E] transition-colors hover:border-[#D6D3CB] hover:bg-[#EEEDE8] hover:text-[#161613]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Body */}
        {confirmation ? (
          <div className="flex flex-1 flex-col overflow-y-auto px-6 py-6">
            <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-none bg-[#161613] text-white">
              <Check className="h-4 w-4" />
            </div>

            <h3 className="font-serif text-[26px] font-normal leading-[1.15] tracking-[-0.025em] text-[#161613]">
              {t.shop.checkout.confirmationTitle}
            </h3>
            <p className="mt-1.5 text-[13px] leading-[20px] text-[#76746E]">
              {t.shop.checkout.confirmationSubtitle}
            </p>

            {/* Reference & Totals Card */}
            <div className="mt-6 rounded-none border border-[#D6D3CB] bg-[#FFFFFF] p-4">
              <div className="flex items-center justify-between border-b border-[#D6D3CB] pb-3">
                <span className="text-[11px] tracking-[0.06em] text-[#76746E] uppercase">
                  {t.shop.checkout.orderReferenceLabel}
                </span>
                <span className="font-mono text-[12px] text-[#161613]">
                  {confirmation.orderId}
                </span>
              </div>

              <div className="mt-3 space-y-2.5 text-[13px]">
                {confirmation.items.map((item, idx) => {
                  const catalogProduct = getProductById(item.productId);
                  return (
                    <div
                      key={`${item.productId}-${idx}`}
                      className="flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[#161613]">
                          {item.quantity}×{' '}
                          {catalogProduct
                            ? catalogProduct.title[locale]
                            : item.title ?? item.productId}
                        </p>
                        <p className="text-[12px] text-[#76746E]">
                          {item.variantLabel}
                        </p>
                      </div>
                      {typeof item.unitPriceCents === 'number' && (
                        <span className="shrink-0 text-[12px] tabular-nums text-[#161613]">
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

              <div className="mt-4 space-y-1.5 border-t border-[#D6D3CB] pt-3 text-[12px]">
                <div className="flex justify-between text-[#76746E]">
                  <span>{t.shop.cart.subtotal}</span>
                  <span className="tabular-nums">
                    {formatPriceEur(confirmation.subtotalCents, locale)}
                  </span>
                </div>
                <div className="flex justify-between text-[#76746E]">
                  <span>{t.shop.cart.shipping}</span>
                  <span className="tabular-nums">
                    {confirmation.shippingCents === 0
                      ? t.shop.cart.shippingFree
                      : formatPriceEur(confirmation.shippingCents, locale)}
                  </span>
                </div>
                <div className="flex justify-between pt-1.5 text-[14px] text-[#161613]">
                  <span>{t.shop.cart.total}</span>
                  <span className="tabular-nums">
                    {formatPriceEur(confirmation.totalCents, locale)}
                  </span>
                </div>
              </div>
            </div>

            {/* Production Specifications */}
            <div className="mt-4 rounded-none border border-[#D6D3CB] bg-[#FFFFFF] p-4">
              <div className="flex items-center gap-2 text-[11px] tracking-[0.06em] text-[#161613] uppercase">
                <Package className="h-3.5 w-3.5 text-[#76746E]" />
                <span>{t.shop.checkout.fulfillmentSpecLabel}</span>
              </div>

              {fulfillmentRows.length > 0 ? (
                <ul className="mt-3 space-y-2.5 text-[12px] text-[#76746E]">
                  {fulfillmentRows.map((row, idx) => (
                    <li
                      key={idx}
                      className="border-b border-[#D6D3CB] pb-2 last:border-b-0 last:pb-0"
                    >
                      <p className="text-[#161613]">
                        {row.title ?? row.productId}
                        {row.partner ? ` · ${row.partner}` : ''}
                      </p>
                      {(row.printSpec || row.dimensions || row.notes) && (
                        <p className="mt-0.5 text-[#76746E]">
                          {row.printSpec ?? row.dimensions ?? row.notes}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[12px] leading-[18px] text-[#76746E]">
                  {locale === 'nl'
                    ? 'Vectormaster (SVG / 300 DPI) en productierouting via Printful/Gelato zijn gekoppeld aan uw referentienummer.'
                    : 'Master vector artwork (SVG / 300 DPI) and Printful/Gelato production routing have been linked to your order reference.'}
                </p>
              )}

              {confirmation.customerEmail && (
                <p className="mt-3 border-t border-[#D6D3CB] pt-2.5 text-[12px] text-[#76746E]">
                  {locale === 'nl' ? 'Bevestiging voor:' : 'Confirmation for:'}{' '}
                  <span className="text-[#161613]">
                    {confirmation.customerEmail}
                  </span>
                </p>
              )}
            </div>

            {/* Preview Mode Notice */}
            <p className="mt-4 rounded-none border border-[#D6D3CB] bg-[#EEEDE8] px-3.5 py-2.5 text-[12px] leading-[18px] text-[#76746E]">
              {t.shop.checkout.previewModeNotice}
            </p>

            {/* Post-checkout Actions */}
            <div className="mt-auto flex flex-col gap-2.5 pt-6">
              <button
                type="button"
                onClick={handleStartFresh}
                className="inline-flex h-10 w-full items-center justify-center rounded-none bg-[#161613] px-4 text-[12px] font-normal text-white transition-colors hover:bg-[#333333]"
              >
                {t.shop.checkout.continueExploringCta}
              </button>
              <Link
                href="/result"
                onClick={handleStartFresh}
                className="inline-flex h-10 w-full items-center justify-center rounded-none border border-[#D6D3CB] bg-[#FFFFFF] px-4 text-[12px] font-normal text-[#161613] transition-colors hover:border-[#161613]"
              >
                {t.shop.checkout.returnToDossierCta}
              </Link>
            </div>
          </div>
        ) : items.length === 0 ? (
          /* Empty Cart State */
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-none border border-[#D6D3CB] bg-[#EEEDE8] text-[#76746E]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <h3 className="mt-5 font-serif text-[24px] font-normal leading-[1.15] tracking-[-0.02em] text-[#161613]">
              {t.shop.cart.emptyTitle}
            </h3>
            <p className="mt-2 max-w-xs text-[13px] leading-[20px] text-[#76746E]">
              {t.shop.cart.emptySubtitle}
            </p>
            <Link
              href="/shop"
              onClick={handleClose}
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-none bg-[#161613] px-5 text-[12px] font-normal text-white transition-colors hover:bg-[#333333]"
            >
              <span>{t.shop.cart.browseCollectionCta}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          /* Active Cart Line Items + Checkout Footer */
          <>
            <div className="flex-1 overflow-y-auto bg-[#FFFFFF] px-6">
              <ul className="divide-y divide-[#D6D3CB]">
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
                      <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-none border border-[#D6D3CB] bg-[#EEEDE8] p-1.5">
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
                            <p className="truncate font-serif text-[16px] font-normal text-[#161613]">
                              {product
                                ? product.title[locale]
                                : item.productId}
                            </p>
                            <p className="mt-0.5 text-[12px] text-[#76746E]">
                              {item.variantLabel}
                            </p>
                            <p className="mt-0.5 font-serif text-[12px] text-[#76746E]">
                              {crestName}
                            </p>
                          </div>
                          <span className="shrink-0 text-[13px] tabular-nums text-[#161613]">
                            {formatPriceEur(
                              item.unitPriceCents * item.quantity,
                              locale
                            )}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-none border border-[#D6D3CB] bg-[#FFFFFF]">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.id, item.quantity - 1)
                              }
                              aria-label={`${t.shop.cart.quantity} -`}
                              className="flex h-7 w-7 items-center justify-center text-[#76746E] transition-colors hover:bg-[#EEEDE8] hover:text-[#161613]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-7 text-center text-[12px] tabular-nums text-[#161613]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.id, item.quantity + 1)
                              }
                              aria-label={`${t.shop.cart.quantity} +`}
                              className="flex h-7 w-7 items-center justify-center text-[#76746E] transition-colors hover:bg-[#EEEDE8] hover:text-[#161613]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="inline-flex items-center gap-1 text-[11px] text-[#76746E] transition-colors hover:text-[#161613]"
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
              className="border-t border-[#D6D3CB] bg-[#F6F5F1] px-6 py-5"
            >
              <div className="space-y-2 text-[13px]">
                <div className="flex items-center justify-between text-[#76746E]">
                  <span>{t.shop.cart.subtotal}</span>
                  <span className="tabular-nums text-[#161613]">
                    {formatPriceEur(subtotalCents, locale)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#76746E]">
                  <span>{t.shop.cart.shipping}</span>
                  <span className="tabular-nums text-[#161613]">
                    {shippingCents === 0
                      ? t.shop.cart.shippingFree
                      : formatPriceEur(shippingCents, locale)}
                  </span>
                </div>
                {hasPhysicalItem && remainingForFreeShipping > 0 && (
                  <p className="text-[11px] text-[#76746E]">
                    {locale === 'nl'
                      ? `Kosteloze verzekerde verzending vanaf €150 (nog ${formatPriceEur(remainingForFreeShipping, locale)}).`
                      : `Complimentary tracked shipping on orders over €150 (${formatPriceEur(remainingForFreeShipping, locale)} remaining).`}
                  </p>
                )}
                <div className="flex items-center justify-between border-t border-[#777777] pt-3 font-serif text-[18px] text-[#161613]">
                  <span>{t.shop.cart.total}</span>
                  <span className="font-sans text-[15px] tabular-nums">
                    {formatPriceEur(totalCents, locale)}
                  </span>
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="armorial-checkout-email"
                  className="block text-[11px] tracking-[0.06em] text-[#76746E] uppercase"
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
                  className="mt-1.5 h-10 w-full rounded-none border border-[#D6D3CB] bg-[#FFFFFF] px-3 text-[13px] text-[#161613] placeholder:text-[#76746E] focus:border-[#161613] focus:outline-none"
                />
              </div>

              {errorMessage && (
                <p
                  role="alert"
                  className="mt-3 rounded-none border border-[#B5362B] bg-[#FFFFFF] px-3 py-2 text-[12px] text-[#B5362B]"
                >
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-none bg-[#161613] px-5 text-[12px] font-normal tracking-[0.02em] text-white transition-colors hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>{t.shop.cart.checkingOut}</span>
                  </>
                ) : (
                  <>
                    <span>{t.shop.cart.checkoutCta}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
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
