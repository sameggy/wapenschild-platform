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

  const categoryLabel = t.shop.categories[product.category];
  const deliveryNote =
    product.fulfillmentType === 'digital'
      ? t.shop.product.instantDownloadNote
      : t.shop.product.madeToOrderNote;

  return (
    <article
      id={product.id}
      className={cn(
        'scroll-mt-24 overflow-hidden rounded-[6px] border border-[#E5E7EB] bg-white',
        featuredWide
          ? 'grid grid-cols-1 lg:col-span-2 lg:grid-cols-12'
          : 'flex flex-col'
      )}
    >
      {/* Live Studio Mockup Stage */}
      <div
        className={cn(
          'relative bg-[#F8F9FB]',
          featuredWide
            ? 'border-b border-[#E5E7EB] lg:col-span-7 lg:border-r lg:border-b-0'
            : 'border-b border-[#E5E7EB]'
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
          <div className="absolute right-3 bottom-3 z-10 inline-flex items-center gap-0.5 rounded-[6px] border border-[#E5E7EB]/90 bg-white/90 p-1 shadow-sm backdrop-blur-sm">
            <button
              type="button"
              onClick={() => setPreferVectorPoster(false)}
              aria-pressed={showIllustrated}
              className={cn(
                'rounded-[4px] px-2.5 py-1 text-[11px] font-medium transition-colors',
                showIllustrated
                  ? 'bg-[#264B96] text-white'
                  : 'text-[#4B5563] hover:text-[#111827]'
              )}
            >
              {locale === 'nl' ? 'Geïllustreerde editie' : 'Illustrated Edition'}
            </button>
            <button
              type="button"
              onClick={() => setPreferVectorPoster(true)}
              aria-pressed={!showIllustrated}
              className={cn(
                'rounded-[4px] px-2.5 py-1 text-[11px] font-medium transition-colors',
                !showIllustrated
                  ? 'bg-[#264B96] text-white'
                  : 'text-[#4B5563] hover:text-[#111827]'
              )}
            >
              {locale === 'nl' ? 'Vector-editie' : 'Vector Edition'}
            </button>
          </div>
        )}
      </div>

      {/* Editorial Product Details & Live Variant Controls */}
      <div
        className={cn(
          'flex flex-1 flex-col p-6 md:p-7',
          featuredWide && 'lg:col-span-5 lg:p-8'
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-medium tracking-[0.08em] text-[#264B96] uppercase">
            {categoryLabel}
          </span>
          <span className="text-lg font-medium text-[#111827]">
            {formatPriceEur(product.priceCents, locale)}
          </span>
        </div>

        <h2 className="mt-2 font-serif text-2xl font-medium tracking-tight text-[#111827]">
          {product.title[locale]}
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
          {product.description[locale]}
        </p>

        {/* Interactive Option Groups */}
        <div className="mt-6 space-y-5 border-t border-[#E5E7EB] pt-5">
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
                  <span className="text-[11px] font-medium tracking-[0.08em] text-[#6B7280] uppercase">
                    {group.label[locale]}
                  </span>
                  {activeChoice && (
                    <span className="text-xs font-medium text-[#111827]">
                      {activeChoice.label[locale]}
                    </span>
                  )}
                </div>

                {isSwatchGroup ? (
                  <div className="mt-2.5 flex flex-wrap items-center gap-3">
                    {group.choices.map((choice) => {
                      const isSelected = choice.id === selectedId;
                      return (
                        <button
                          key={choice.id}
                          type="button"
                          onClick={() => handleOptionChange(group.key, choice.id)}
                          aria-pressed={isSelected}
                          className={cn(
                            'inline-flex items-center gap-2 rounded-[5px] border px-2.5 py-1.5 text-xs transition-colors',
                            isSelected
                              ? 'border-[#264B96] bg-[#EEF2FA]/60 font-medium text-[#111827]'
                              : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#D1D5DB] hover:text-[#111827]'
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
                            'rounded-[5px] border px-3 py-1.5 text-xs transition-colors',
                            isSelected
                              ? 'border-[#264B96] bg-[#EEF2FA]/60 font-medium text-[#264B96]'
                              : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#D1D5DB] hover:text-[#111827]'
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

        {/* Archival Craft Specifications */}
        <dl className="mt-6 space-y-2 border-t border-[#E5E7EB] pt-4 text-xs">
          {product.specs.map((spec, idx) => (
            <div
              key={idx}
              className="flex items-baseline justify-between gap-4"
            >
              <dt className="text-[#6B7280]">{spec.label[locale]}</dt>
              <dd className="text-right font-medium text-[#111827]">
                {spec.value[locale]}
              </dd>
            </div>
          ))}
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-[#6B7280]">{t.shop.product.fulfillmentLabel}</dt>
            <dd className="text-right font-medium text-[#111827]">
              {product.productionDays[locale]}
            </dd>
          </div>
        </dl>

        {/* Add to Cart CTA */}
        <div className="mt-auto pt-6">
          <button
            type="button"
            onClick={handleAddToCart}
            className={cn(
              'inline-flex h-11 w-full items-center justify-center gap-2 rounded-[6px] px-5 text-sm font-medium transition-colors',
              justAdded
                ? 'bg-[#1D3B78] text-white'
                : 'bg-[#264B96] text-white hover:bg-[#1D3B78]'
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

          <p className="mt-2.5 text-center text-[11px] text-[#6B7280]">
            {deliveryNote}
          </p>
        </div>
      </div>
    </article>
  );
}
