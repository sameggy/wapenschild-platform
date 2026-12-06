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

  const categoryLabel = t.shop.categories[product.category];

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
        'group scroll-mt-24 overflow-hidden rounded-none border border-[#D6D3CB] bg-[#FFFFFF] transition-colors duration-200 hover:border-[#777777]',
        featuredWide
          ? 'grid grid-cols-1 lg:col-span-2 lg:grid-cols-12'
          : 'flex flex-col'
      )}
    >
      {/* Photography-First Archival Gallery Plate */}
      <div
        className={cn(
          'relative overflow-hidden bg-[#EEEDE8]',
          featuredWide
            ? 'flex items-center justify-center border-b border-[#D6D3CB] lg:col-span-7 lg:border-r lg:border-b-0'
            : 'flex aspect-[4/3] items-center justify-center border-b border-[#D6D3CB]'
        )}
      >
        <ProductMockup
          productId={product.id}
          config={config}
          colorOption={selectedOptions.color}
          frameOption={selectedOptions.frame}
          finishOption={selectedOptions.finish}
          illustratedImageUrl={showIllustrated ? illustratedImageUrl : null}
          className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />

        {supportsIllustration && (
          <div className="absolute right-3.5 bottom-3.5 z-10 inline-flex items-center border border-[#D6D3CB] bg-[#F6F5F1]/95 p-0.5 backdrop-blur-sm">
            <button
              type="button"
              onClick={() => setPreferVectorPoster(false)}
              aria-pressed={showIllustrated}
              className={cn(
                'rounded-none px-2.5 py-1 text-[11px] font-normal transition-colors',
                showIllustrated
                  ? 'bg-[#161613] text-white'
                  : 'text-[#76746E] hover:text-[#161613]'
              )}
            >
              {locale === 'nl' ? 'Geïllustreerd' : 'Illustrated'}
            </button>
            <button
              type="button"
              onClick={() => setPreferVectorPoster(true)}
              aria-pressed={!showIllustrated}
              className={cn(
                'rounded-none px-2.5 py-1 text-[11px] font-normal transition-colors',
                !showIllustrated
                  ? 'bg-[#161613] text-white'
                  : 'text-[#76746E] hover:text-[#161613]'
              )}
            >
              Vector
            </button>
          </div>
        )}
      </div>

      {/* Editorial Product Details & Variant Controls */}
      <div
        className={cn(
          'flex min-w-0 flex-1 flex-col p-6 md:p-7',
          featuredWide && 'lg:col-span-5 lg:p-8'
        )}
      >
        <div className="flex items-center justify-between gap-2 text-[11px] tracking-[0.08em] text-[#76746E] uppercase">
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
            />
            {categoryLabel}
          </span>
          <span className="font-sans text-[13px] tracking-normal text-[#161613] tabular-nums normal-case">
            {formatPriceEur(product.priceCents, locale)}
          </span>
        </div>

        <h2 className="mt-2 font-serif text-[26px] font-normal leading-[1.15] tracking-[-0.025em] text-[#161613]">
          {product.title[locale]}
        </h2>

        <div className="mt-3.5 h-px w-full bg-[#777777] transition-colors duration-200 group-hover:bg-[#161613]" />

        <p className="mt-3.5 font-sans text-[13px] leading-[20px] text-[#76746E]">
          {product.description[locale]}
        </p>

        {/* Interactive Option Groups */}
        <div className="mt-6 space-y-5 border-t border-[#D6D3CB] pt-5">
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
                  <span className="text-[11px] tracking-[0.06em] text-[#76746E] uppercase">
                    {group.label[locale]}
                  </span>
                  {activeChoice && (
                    <span className="text-[12px] text-[#161613]">
                      {activeChoice.label[locale]}
                    </span>
                  )}
                </div>

                {isSwatchGroup ? (
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    {group.choices.map((choice) => {
                      const isSelected = choice.id === selectedId;
                      return (
                        <button
                          key={choice.id}
                          type="button"
                          onClick={() => handleOptionChange(group.key, choice.id)}
                          aria-pressed={isSelected}
                          className={cn(
                            'inline-flex items-center gap-2 rounded-none border px-2.5 py-1.5 text-[12px] transition-colors',
                            isSelected
                              ? 'border-[#161613] bg-[#EEEDE8] text-[#161613]'
                              : 'border-[#D6D3CB] bg-[#FFFFFF] text-[#76746E] hover:border-[#777777] hover:text-[#161613]'
                          )}
                        >
                          <span
                            className="h-3 w-3 shrink-0 rounded-full border border-black/20"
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
                            'rounded-none border px-3 py-1.5 text-[12px] transition-colors',
                            isSelected
                              ? 'border-[#161613] bg-[#161613] text-white'
                              : 'border-[#D6D3CB] bg-[#FFFFFF] text-[#76746E] hover:border-[#777777] hover:text-[#161613]'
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
        <dl className="mt-6 space-y-2 border-t border-[#D6D3CB] pt-4 text-[12px]">
          {product.specs.map((spec, idx) => (
            <div
              key={idx}
              className="flex items-baseline justify-between gap-4"
            >
              <dt className="text-[#76746E]">{spec.label[locale]}</dt>
              <dd className="text-right text-[#161613]">
                {spec.value[locale]}
              </dd>
            </div>
          ))}
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-[#76746E]">{t.shop.product.fulfillmentLabel}</dt>
            <dd className="text-right text-[#161613]">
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
              'inline-flex h-10 w-full items-center justify-center gap-2 rounded-none px-5 text-[12px] font-normal tracking-[0.02em] transition-colors',
              justAdded
                ? 'bg-[#333333] text-white'
                : 'bg-[#161613] text-white hover:bg-[#333333]'
            )}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>{t.shop.product.addedToCart}</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>
                  {t.shop.product.addToCart} —{' '}
                  {formatPriceEur(product.priceCents, locale)}
                </span>
              </>
            )}
          </button>

          <p className="mt-2.5 text-center text-[11px] text-[#76746E]">
            {deliveryNote}
          </p>
        </div>
      </div>
    </article>
  );
}
