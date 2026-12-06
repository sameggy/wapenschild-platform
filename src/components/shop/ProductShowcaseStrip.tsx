'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, Plus } from 'lucide-react';
import { DEFAULT_CREST_CONFIG } from '@/data/examples';
import {
  PRODUCTS,
  buildVariantLabel,
  formatPriceEur,
  getDefaultOptionsForProduct,
  type Product,
  type ProductId,
} from '@/data/products';
import { useLocale } from '@/lib/i18n';
import { useCartStore } from '@/store/cartStore';
import { useDesignStore, type DesignStore } from '@/store/designStore';
import type { CoatOfArmsConfig } from '@/types/heraldry';
import { cn } from '@/lib/utils';
import { ProductMockup } from './ProductMockup';

export interface ProductShowcaseStripProps {
  config?: CoatOfArmsConfig;
  illustratedImageUrl?: string | null;
  variant?: 'result' | 'landing';
  className?: string;
}

const SHOWCASE_IDS: ProductId[] = [
  'framed-poster',
  'heritage-polo',
  'heritage-cap',
  'letterpress-stationery',
];

function ShowcaseTile({
  product,
  config,
  illustratedImageUrl,
}: {
  product: Product;
  config: CoatOfArmsConfig;
  illustratedImageUrl?: string | null;
}) {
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

  const primarySwatchGroup = product.optionGroups.find((group) =>
    group.choices.some((c) => Boolean(c.hex))
  );

  const categoryLabel = t.shop.categories[product.category];

  const handleSelectOption = (groupKey: string, choiceId: string) => {
    setSelectedOptions((prev) => ({ ...prev, [groupKey]: choiceId }));
  };

  const handleQuickAdd = () => {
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

  return (
    <article className="group flex min-w-0 flex-col rounded-none">
      {/* Tall #EEEDE8 Gallery Photography Plate (0px sharp edges) */}
      <div className="relative flex aspect-[5/6] w-full items-center justify-center overflow-hidden rounded-none bg-[#EEEDE8]">
        <Link
          href={`/shop#${product.id}`}
          className="flex h-full w-full items-center justify-center overflow-hidden"
          aria-label={product.title[locale]}
        >
          <div className="h-full aspect-[4/3] shrink-0 transition-transform duration-300 ease-out group-hover:scale-[1.03]">
            <ProductMockup
              productId={product.id}
              config={config}
              colorOption={selectedOptions.color}
              frameOption={selectedOptions.frame}
              finishOption={selectedOptions.finish}
              illustratedImageUrl={showIllustrated ? illustratedImageUrl : null}
              className="h-full w-full"
            />
          </div>
        </Link>

        {supportsIllustration && (
          <div className="absolute right-2.5 bottom-2.5 z-10 inline-flex items-center border border-[#D6D3CB] bg-[#F6F5F1]/95 p-0.5 backdrop-blur-sm">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPreferVectorPoster(false);
              }}
              aria-pressed={showIllustrated}
              className={cn(
                'rounded-none px-2 py-0.5 text-[10px] font-normal transition-colors',
                showIllustrated
                  ? 'bg-[#161613] text-white'
                  : 'text-[#76746E] hover:text-[#161613]'
              )}
            >
              {locale === 'nl' ? 'Geïllustreerd' : 'Illustrated'}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPreferVectorPoster(true);
              }}
              aria-pressed={!showIllustrated}
              className={cn(
                'rounded-none px-2 py-0.5 text-[10px] font-normal transition-colors',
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

      {/* Crisp 1px Hairline Rule */}
      <div className="mt-3.5 h-px w-full bg-[#777777] transition-colors duration-200 group-hover:bg-[#161613]" />

      {/* Refined Gallery Caption */}
      <div className="mt-3.5 flex min-w-0 flex-1 flex-col">
        <h3 className="truncate font-sans text-[13px] font-normal leading-[18px] text-[#161613]">
          <Link
            href={`/shop#${product.id}`}
            className="transition-colors hover:text-[#333333]"
          >
            {product.title[locale]}
          </Link>
        </h3>

        <p className="mt-0.5 font-sans text-[12px] leading-[16px] text-[#76746E] tabular-nums">
          {categoryLabel} · {formatPriceEur(product.priceCents, locale)}
        </p>

        {/* Clean Inline Swatch Dots */}
        {primarySwatchGroup && (
          <div className="mt-3 flex items-center gap-2">
            {primarySwatchGroup.choices.map((choice) => {
              const isSelected =
                selectedOptions[primarySwatchGroup.key] === choice.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() =>
                    handleSelectOption(primarySwatchGroup.key, choice.id)
                  }
                  title={choice.label[locale]}
                  aria-label={`${primarySwatchGroup.label[locale]}: ${choice.label[locale]}`}
                  aria-pressed={isSelected}
                  className={cn(
                    'h-3 w-3 rounded-full border border-black/20 transition-all',
                    isSelected
                      ? 'ring-1 ring-[#161613] ring-offset-2 ring-offset-[#F6F5F1]'
                      : 'opacity-80 hover:opacity-100'
                  )}
                  style={{ backgroundColor: choice.hex ?? '#D6D3CB' }}
                />
              );
            })}
            <span className="ml-0.5 truncate text-[11px] text-[#76746E]">
              {
                primarySwatchGroup.choices.find(
                  (c) => c.id === selectedOptions[primarySwatchGroup.key]
                )?.label[locale]
              }
            </span>
          </div>
        )}

        <div className="mt-auto pt-4">
          <button
            type="button"
            onClick={handleQuickAdd}
            className={cn(
              'inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-none border px-3 text-[12px] font-normal transition-colors',
              justAdded
                ? 'border-[#161613] bg-[#161613] text-white'
                : 'border-[#161613] bg-transparent text-[#161613] hover:bg-[#161613] hover:text-white'
            )}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>{t.result.shopStrip.addedFeedback}</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                <span>{t.result.shopStrip.addToCartCta}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductShowcaseStrip({
  config,
  illustratedImageUrl,
  variant = 'result',
  className,
}: ProductShowcaseStripProps) {
  const { t, hydrated } = useLocale();
  const storeConfig = useDesignStore((s) => s.config);
  const storeIllustrationUrl = useDesignStore(
    (s) =>
      (s as DesignStore & { aiIllustrationUrl?: string | null })
        .aiIllustrationUrl ?? null
  );
  const activeConfig =
    config ??
    (hydrated ? storeConfig : DEFAULT_CREST_CONFIG) ??
    DEFAULT_CREST_CONFIG;
  const activeIllustrationUrl =
    illustratedImageUrl !== undefined
      ? illustratedImageUrl
      : hydrated &&
          (!config ||
            config.familyName.trim().toLowerCase() ===
              storeConfig.familyName.trim().toLowerCase())
        ? storeIllustrationUrl
        : null;

  const showcaseProducts = SHOWCASE_IDS.map((id) =>
    PRODUCTS.find((p) => p.id === id)
  ).filter((p): p is Product => Boolean(p));

  const title =
    variant === 'landing' ? t.landing.objectsTitle : t.result.shopStrip.title;
  const subtitle =
    variant === 'landing'
      ? t.landing.objectsSubtitle
      : t.result.shopStrip.subtitle;
  const viewAllCta =
    variant === 'landing'
      ? t.landing.exploreCollectionCta
      : t.result.shopStrip.viewAllCta;

  return (
    <section
      className={cn(
        'no-print border-t border-[#D6D3CB] bg-[#F6F5F1] py-16 md:py-24',
        className
      )}
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-7">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-serif text-[40px] font-normal leading-[1.02] tracking-[-0.045em] text-[#161613] sm:text-[54px] md:text-[64px]">
            {title}
          </h2>
          <p className="mx-auto mt-4 max-w-md font-sans text-[14px] leading-[21px] text-[#76746E] sm:text-[15px]">
            {subtitle}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {showcaseProducts.map((product) => (
            <ShowcaseTile
              key={product.id}
              product={product}
              config={activeConfig}
              illustratedImageUrl={activeIllustrationUrl}
            />
          ))}
        </div>

        <div className="mt-14 flex justify-center">
          <Link
            href="/shop"
            className="inline-flex min-h-[36px] items-center justify-center rounded-none bg-[#161613] px-5 py-2 font-sans text-[12px] font-normal text-white transition-colors hover:bg-[#333333]"
          >
            {viewAllCta}
          </Link>
        </div>
      </div>
    </section>
  );
}
