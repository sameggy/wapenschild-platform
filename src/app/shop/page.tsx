'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Feather, Globe, Layers } from 'lucide-react';
import { CoatOfArmsSvg } from '@/components/heraldry';
import { ProductCard } from '@/components/shop';
import { DEFAULT_CREST_CONFIG, EXAMPLE_CRESTS } from '@/data/examples';
import { PRODUCTS, type ProductCategory } from '@/data/products';
import { useLocale } from '@/lib/i18n';
import { useDesignStore, type DesignStore } from '@/store/designStore';
import { cn } from '@/lib/utils';

type FilterCategory = 'all' | ProductCategory;

const FILTER_TABS: FilterCategory[] = [
  'all',
  'prints',
  'apparel',
  'stationery',
  'digital',
];

export default function ShopPage() {
  const { locale, t, hydrated } = useLocale();
  const userConfig = useDesignStore((s) => s.config);
  const hasCompletedSurvey = useDesignStore((s) => s.hasCompletedSurvey);
  const storeIllustrationUrl = useDesignStore(
    (s) =>
      (s as DesignStore & { aiIllustrationUrl?: string | null })
        .aiIllustrationUrl ?? null
  );

  const [activeCategory, setActiveCategory] = useState<FilterCategory>('all');
  const [previewExampleId, setPreviewExampleId] = useState<string | null>(null);

  const hasCustomCrest =
    hydrated &&
    (hasCompletedSurvey || Boolean(userConfig.familyName?.trim()));

  const activeIllustrationUrl =
    hasCustomCrest && previewExampleId === null ? storeIllustrationUrl : null;

  const activeConfig = useMemo(() => {
    if (previewExampleId) {
      const matched = EXAMPLE_CRESTS.find((ex) => ex.id === previewExampleId);
      if (matched) return matched.config;
    }
    if (hasCustomCrest) {
      return userConfig;
    }
    return DEFAULT_CREST_CONFIG;
  }, [previewExampleId, hasCustomCrest, userConfig]);

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'all') return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const displayFamilyName = activeConfig.familyName?.trim() || 'Eggermont';

  return (
    <div className="bg-white">
      {/* Clean Modern SaaS Store Header */}
      <section className="border-b border-zinc-200/75 bg-white pt-12 pb-10 md:pt-16 md:pb-12">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-semibold tracking-[-0.035em] text-zinc-950 sm:text-4xl md:text-[42px] md:leading-[1.1]">
              {t.shop.title}
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-zinc-500 md:text-base">
              {t.shop.subtitle}
            </p>
            <p className="mt-2 text-xs text-zinc-400">{t.shop.cart.vatIncluded}</p>
          </div>

          {/* Live Crest Context Bar */}
          <div className="mt-8 flex flex-col justify-between gap-5 rounded-2xl border border-zinc-200/80 bg-[#F5F6F8] p-4 sm:p-5 md:flex-row md:items-center">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-14 w-12 shrink-0 items-center justify-center rounded-xl border border-zinc-200/80 bg-white p-1.5 shadow-[0_1px_2px_rgba(9,9,11,0.03)]">
                <CoatOfArmsSvg
                  config={{ ...activeConfig, showMotto: false }}
                  renderMode="color"
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-zinc-500">
                  {t.shop.usingCrestPrefix}{' '}
                  <span className="font-serif text-sm font-medium text-zinc-950">
                    {displayFamilyName}
                  </span>
                </p>

                {!hasCustomCrest || previewExampleId ? (
                  <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                    {t.shop.exampleCrestNotice}
                  </p>
                ) : (
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                    <Link
                      href="/configurator"
                      className="font-medium text-zinc-900 transition-colors hover:text-[#264B96]"
                    >
                      {locale === 'nl'
                        ? 'Pas ontwerp aan in Studio'
                        : 'Refine crest in Studio'}
                    </Link>
                    <Link
                      href="/result"
                      className="text-zinc-500 transition-colors hover:text-zinc-950"
                    >
                      {locale === 'nl'
                        ? 'Bekijk Wapendossier'
                        : 'View Armorial Dossier'}
                    </Link>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col items-start gap-2.5 md:items-end">
              <Link
                href="/wizard"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-900 transition-colors hover:text-[#264B96]"
              >
                <span>{t.shop.customizeCrestLink}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

              {/* Archive Crest Switcher */}
              <div className="flex flex-wrap items-center gap-1.5">
                {hasCustomCrest && (
                  <button
                    type="button"
                    onClick={() => setPreviewExampleId(null)}
                    className={cn(
                      'rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors',
                      previewExampleId === null
                        ? 'border-zinc-900 bg-[#09090B] text-white'
                        : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-950'
                    )}
                  >
                    {userConfig.familyName?.trim() ||
                      (locale === 'nl' ? 'Eigen wapen' : 'Your crest')}
                  </button>
                )}
                {EXAMPLE_CRESTS.map((example) => {
                  const isActive =
                    previewExampleId === example.id ||
                    (!hasCustomCrest &&
                      previewExampleId === null &&
                      example.id === 'eggermont');
                  return (
                    <button
                      key={example.id}
                      type="button"
                      onClick={() => setPreviewExampleId(example.id)}
                      className={cn(
                        'rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors',
                        isActive
                          ? 'border-zinc-900 bg-[#09090B] text-white'
                          : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-950'
                      )}
                    >
                      {example.familyName}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Segmented Category Filter Bar */}
          <nav
            aria-label={t.shop.eyebrow}
            className="mt-7 inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#F5F6F8] p-1"
          >
            {FILTER_TABS.map((cat) => {
              const isSelected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  aria-pressed={isSelected}
                  className={cn(
                    'rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all',
                    isSelected
                      ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(9,9,11,0.06)]'
                      : 'text-zinc-500 hover:text-zinc-900'
                  )}
                >
                  {t.shop.categories[cat]}
                </button>
              );
            })}
          </nav>
        </div>
      </section>

      {/* Main Collection Gallery */}
      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
            {filteredProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                config={activeConfig}
                illustratedImageUrl={activeIllustrationUrl}
                featuredWide={
                  (activeCategory === 'all' && index === 0) ||
                  filteredProducts.length === 1
                }
              />
            ))}
          </div>
        </div>
      </section>

      {/* Quiet Atelier Standards Strip */}
      <section className="border-t border-zinc-200/75 bg-[#FAFAFA] py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 sm:text-3xl">
              {t.shop.craftsmanship.title}
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-zinc-200/80 bg-white p-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F5F6F8] text-zinc-900">
                <Layers className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-[15px] font-semibold tracking-[-0.015em] text-zinc-950">
                {t.shop.craftsmanship.archivalTitle}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-500">
                {t.shop.craftsmanship.archivalText}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200/80 bg-white p-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F5F6F8] text-zinc-900">
                <Feather className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-[15px] font-semibold tracking-[-0.015em] text-zinc-950">
                {t.shop.craftsmanship.embroideryTitle}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-500">
                {t.shop.craftsmanship.embroideryText}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200/80 bg-white p-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F5F6F8] text-zinc-900">
                <Globe className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-[15px] font-semibold tracking-[-0.015em] text-zinc-950">
                {t.shop.craftsmanship.shippingTitle}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-500">
                {t.shop.craftsmanship.shippingText}
              </p>
            </div>
          </div>

          {!hasCustomCrest && (
            <div className="mt-12 flex flex-col items-start justify-between gap-5 rounded-2xl bg-[#09090B] p-7 text-white md:flex-row md:items-center md:p-9">
              <div className="max-w-xl">
                <h3 className="text-xl font-semibold tracking-[-0.025em] text-white">
                  {locale === 'nl'
                    ? 'Nog geen eigen familiewapen ontworpen?'
                    : 'Haven’t designed your own family crest yet?'}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                  {locale === 'nl'
                    ? 'Begin met uw familienaam en waarden — binnen drie minuten ziet u elk object in deze collectie met uw eigen wapen.'
                    : 'Start with your surname and family story — within minutes you can preview every edition in this collection with your own arms.'}
                </p>
              </div>
              <Link
                href="/wizard"
                className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-white px-5 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-100"
              >
                <span>
                  {locale === 'nl'
                    ? 'Ontwerp uw familiewapen'
                    : 'Design your family crest'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
