'use client';

import React, { useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import {
  buildVariantLabel,
  formatPriceEur,
  getDefaultOptionsForProduct,
  type Product,
} from '@/data/products';
import { useLocale } from '@/lib/i18n';
import { useCartStore } from '@/store/cartStore';
import type { CoatOfArmsConfig } from '@/types/heraldry';
import { cn } from '@/lib/utils';
import { ProductMockup } from './ProductMockup';

export interface ProductCardProps {
  product: Product;
  config: CoatOfArmsConfig;
  illustratedImageUrl?: string | null;
  featuredWide?: boolean;
}

export function ProductCard({
  product,
  config,
  illustratedImageUrl,
  featuredWide = false,
}: ProductCardProps) {
  const { locale, t } = useLocale();
  const addItem = useCartStore((s) => s.addItem);

  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(
    () => getDefaultOptionsForProduct(product)
  );
  const [preferVectorPoster, setPreferVectorPoster] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const supportsIllustration =
    product.id === 'framed-poster' && Boolean(illustratedImageUrl);
  const showIllustrated = supportsIllustration && !preferVectorPoster;

  const handleOptionChange = (groupKey: string, choiceId: string) => {
    setSelectedOptions((prev) => ({ ...prev, [groupKey]: choiceId }));
  };

  const handleAddToCart = () => {
    const baseVariantLabel = buildVariantLabel(product, selectedOptions, locale);
    const editionSuffix = supportsIllustration
      ? showIllustrated
        ? locale === 'nl'
          ? 'Geïllustreerde editie'
          : 'Illustrated Edition'
        : locale === 'nl'
          ? 'Vector-editie'
          : 'Vector Edition'
      : null;
    const variantLabel = editionSuffix
      ? `${baseVariantLabel} · ${editionSuffix}`
      : baseVariantLabel;
    const finalOptions = supportsIllustration
      ? {
          ...selectedOptions,
          artwork: showIllustrated ? 'illustrated' : 'vector',
        }
      : selectedOptions;

    addItem({
      productId: product.id,
      variantLabel,
      options: finalOptions,
      quantity: 1,
      unitPriceCents: product.priceCents,
      crestSnapshot: config,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  const deliveryNote =
    product.fulfillmentType === 'digital'
      ? t.shop.product.instantDownloadNote
      : t.shop.product.madeToOrderNote;

  return (
    <article
      id={product.id}
      className={cn(
        'scroll-mt-24 overflow-hidden rounded-2xl border border-zinc-200/80 bg-white transition-shadow duration-300 hover:shadow-[0_12px_32px_-16px_rgba(9,9,11,0.12)]',
        featuredWide
          ? 'grid grid-cols-1 lg:col-span-2 lg:grid-cols-12'
          : 'flex flex-col'
      )}
    >
      {/* Photography-First Studio Stage */}
      <div
        className={cn(
          'relative overflow-hidden bg-[#F5F6F8]',
          featuredWide
            ? 'border-b border-zinc-200/75 lg:col-span-7 lg:border-r lg:border-b-0'
            : 'border-b border-zinc-200/75'
        )}
      >
        <ProductMockup
          productId={product.id}
          config={config}
          colorOption={selectedOptions.color}
          frameOption={selectedOptions.frame}
          finishOption={selectedOptions.finish}
          illustratedImageUrl={showIllustrated ? illustratedImageUrl : null}
          className="h-full"
        />

        {supportsIllustration && (
          <div className="absolute right-3.5 bottom-3.5 z-10 inline-flex items-center gap-0.5 rounded-lg border border-zinc-200/90 bg-white/90 p-1 shadow-sm backdrop-blur-md">
            <button
              type="button"
              onClick={() => setPreferVectorPoster(false)}
              aria-pressed={showIllustrated}
              className={cn(
                'rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors',
                showIllustrated
                  ? 'bg-[#09090B] text-white'
                  : 'text-zinc-600 hover:text-zinc-950'
              )}
            >
              {locale === 'nl' ? 'Geïllustreerd' : 'Illustrated'}
            </button>
            <button
              type="button"
              onClick={() => setPreferVectorPoster(true)}
              aria-pressed={!showIllustrated}
              className={cn(
                'rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors',
                !showIllustrated
                  ? 'bg-[#09090B] text-white'
                  : 'text-zinc-600 hover:text-zinc-950'
              )}
            >
              {locale === 'nl' ? 'Vector' : 'Vector'}
            </button>
          </div>
        )}
      </div>

      {/* Clean Modern SaaS Product Details & Variant Controls */}
      <div
        className={cn(
          'flex min-w-0 flex-1 flex-col p-6 md:p-7',
          featuredWide && 'lg:col-span-5 lg:p-8'
        )}
      >
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-zinc-950">
            {product.title[locale]}
          </h2>
          <span className="shrink-0 text-base font-medium tabular-nums text-zinc-950">
            {formatPriceEur(product.priceCents, locale)}
          </span>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-zinc-500">
          {product.description[locale]}
        </p>

        {/* Interactive Option Groups */}
        <div className="mt-6 space-y-5 border-t border-zinc-100 pt-5">
          {product.optionGroups.map((group) => {
            const selectedId =
              selectedOptions[group.key] ?? group.defaultChoiceId;
            const activeChoice =
              group.choices.find((c) => c.id === selectedId) ??
              group.choices[0];
            const isSwatchGroup = group.choices.some((c) => Boolean(c.hex));

            return (
              <div key={group.key}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-medium text-zinc-500">
                    {group.label[locale]}
                  </span>
                  {activeChoice && (
                    <span className="text-xs font-medium text-zinc-900">
                      {activeChoice.label[locale]}
                    </span>
                  )}
                </div>

                {isSwatchGroup ? (
                  <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                    {group.choices.map((choice) => {
                      const isSelected = choice.id === selectedId;
                      return (
                        <button
                          key={choice.id}
                          type="button"
                          onClick={() => handleOptionChange(group.key, choice.id)}
                          aria-pressed={isSelected}
                          className={cn(
                            'inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-all',
                            isSelected
                              ? 'border-zinc-900 bg-zinc-50 font-medium text-zinc-950'
                              : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-950'
                          )}
                        >
                          <span
                            className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                            style={{ backgroundColor: choice.hex }}
                          />
                          <span>{choice.label[locale]}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {group.choices.map((choice) => {
                      const isSelected = choice.id === selectedId;
                      return (
                        <button
                          key={choice.id}
                          type="button"
                          onClick={() => handleOptionChange(group.key, choice.id)}
                          aria-pressed={isSelected}
                          className={cn(
                            'rounded-lg border px-3 py-1.5 text-xs transition-all',
                            isSelected
                              ? 'border-zinc-900 bg-[#09090B] font-medium text-white'
                              : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-950'
                          )}
                        >
                          {choice.label[locale]}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Minimal Specifications */}
        <dl className="mt-6 space-y-2 border-t border-zinc-100 pt-4 text-xs">
          {product.specs.map((spec, idx) => (
            <div
              key={idx}
              className="flex items-baseline justify-between gap-4"
            >
              <dt className="text-zinc-500">{spec.label[locale]}</dt>
              <dd className="text-right font-medium text-zinc-800">
                {spec.value[locale]}
              </dd>
            </div>
          ))}
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-zinc-500">{t.shop.product.fulfillmentLabel}</dt>
            <dd className="text-right font-medium text-zinc-800">
              {product.productionDays[locale]}
            </dd>
          </div>
        </dl>

        {/* Primary CTA */}
        <div className="mt-auto pt-6">
          <button
            type="button"
            onClick={handleAddToCart}
            className={cn(
              'inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium transition-colors',
              justAdded
                ? 'bg-zinc-800 text-white'
                : 'bg-[#09090B] text-white hover:bg-zinc-800'
            )}
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4" />
                <span>{t.shop.product.addedToCart}</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                <span>
                  {t.shop.product.addToCart} —{' '}
                  {formatPriceEur(product.priceCents, locale)}
                </span>
              </>
            )}
          </button>

          <p className="mt-2.5 text-center text-[11px] text-zinc-400">
            {deliveryNote}
          </p>
        </div>
      </div>
    </article>
  );
}
