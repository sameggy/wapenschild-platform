'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Plus } from 'lucide-react';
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
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-zinc-200/80 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-zinc-300/90 hover:shadow-[0_10px_28px_-14px_rgba(9,9,11,0.12)]">
      <div className="relative overflow-hidden bg-[#F5F6F8]">
        <Link
          href={`/shop#${product.id}`}
          className="block"
          aria-label={product.title[locale]}
        >
          <ProductMockup
            productId={product.id}
            config={config}
            colorOption={selectedOptions.color}
            frameOption={selectedOptions.frame}
            finishOption={selectedOptions.finish}
            illustratedImageUrl={showIllustrated ? illustratedImageUrl : null}
            className="transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
        </Link>

        {supportsIllustration && (
          <div className="absolute right-2.5 bottom-2.5 z-10 inline-flex items-center gap-0.5 rounded-lg border border-zinc-200/90 bg-white/90 p-0.5 shadow-sm backdrop-blur-md">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPreferVectorPoster(false);
              }}
              aria-pressed={showIllustrated}
              className={cn(
                'rounded-md px-2 py-0.5 text-[10px] font-medium transition-colors',
                showIllustrated
                  ? 'bg-[#09090B] text-white'
                  : 'text-zinc-600 hover:text-zinc-950'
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
                'rounded-md px-2 py-0.5 text-[10px] font-medium transition-colors',
                !showIllustrated
                  ? 'bg-[#09090B] text-white'
                  : 'text-zinc-600 hover:text-zinc-950'
              )}
            >
              Vector
            </button>
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="truncate text-[15px] font-semibold tracking-[-0.015em] text-zinc-950">
            <Link
              href={`/shop#${product.id}`}
              className="transition-colors hover:text-zinc-600"
            >
              {product.title[locale]}
            </Link>
          </h3>
          <span className="shrink-0 text-sm font-medium tabular-nums text-zinc-900">
            {formatPriceEur(product.priceCents, locale)}
          </span>
        </div>

        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-500">
          {product.subtitle[locale]}
        </p>

        {/* Clean Swatch Dots */}
        {primarySwatchGroup && (
          <div className="mt-3.5 flex items-center gap-2">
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
                    'h-3.5 w-3.5 rounded-full border border-black/15 transition-all',
                    isSelected
                      ? 'ring-2 ring-zinc-900 ring-offset-2'
                      : 'hover:scale-110'
                  )}
                  style={{ backgroundColor: choice.hex ?? '#E5E7EB' }}
                />
              );
            })}
            <span className="ml-1 truncate text-[11px] text-zinc-500">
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
              'inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors',
              justAdded
                ? 'border-zinc-900 bg-[#09090B] text-white'
                : 'border-zinc-200 bg-white text-zinc-900 hover:border-[#09090B] hover:bg-[#09090B] hover:text-white'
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
    config ?? (hydrated ? storeConfig : DEFAULT_CREST_CONFIG) ?? DEFAULT_CREST_CONFIG;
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
        'no-print border-t border-zinc-200/75 bg-white py-16 md:py-24',
        className
      )}
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 sm:text-3xl">
              {title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-500 sm:text-[15px]">
              {subtitle}
            </p>
          </div>

          <Link
            href="/shop"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-zinc-900 transition-colors hover:text-[#264B96]"
          >
            <span>{viewAllCta}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {showcaseProducts.map((product) => (
            <ShowcaseTile
              key={product.id}
              product={product}
              config={activeConfig}
              illustratedImageUrl={activeIllustrationUrl}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
