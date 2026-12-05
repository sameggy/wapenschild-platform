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
      {/* Editorial Collection Header */}
      <section className="border-b border-[#E5E7EB] bg-white pt-12 pb-10 md:pt-16 md:pb-12">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl">
            <span className="editorial-eyebrow">{t.shop.eyebrow}</span>
            <h1 className="mt-4 font-serif text-4xl font-medium tracking-tight text-[#111827] md:text-[46px] md:leading-[1.12]">
              {t.shop.title}
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-[#4B5563] md:text-base">
              {t.shop.subtitle}
            </p>
          </div>

          {/* Live Crest Context Bar */}
          <div className="mt-9 flex flex-col justify-between gap-5 rounded-[6px] border border-[#E5E7EB] bg-[#F8F9FB] p-5 md:flex-row md:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-14 shrink-0 items-center justify-center rounded-[4px] border border-[#E5E7EB] bg-white p-1.5">
                <CoatOfArmsSvg
                  config={{ ...activeConfig, showMotto: false }}
                  renderMode="color"
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-[#6B7280]">
                  {t.shop.usingCrestPrefix}{' '}
                  <span className="font-serif text-sm font-medium text-[#111827]">
                    {displayFamilyName}
                  </span>
                </p>

                {!hasCustomCrest || previewExampleId ? (
                  <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
                    {t.shop.exampleCrestNotice}
                  </p>
                ) : (
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                    <Link
                      href="/configurator"
                      className="font-medium text-[#264B96] transition-colors hover:text-[#1D3B78]"
                    >
                      {locale === 'nl'
                        ? 'Pas ontwerp aan in Studio'
                        : 'Refine crest in Studio'}
                    </Link>
                    <Link
                      href="/result"
                      className="text-[#4B5563] transition-colors hover:text-[#111827]"
                    >
                      {locale === 'nl'
                        ? 'Bekijk Wapendossier'
                        : 'View Armorial Dossier'}
                    </Link>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col items-start gap-3 md:items-end">
              <Link
                href="/wizard"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#264B96] transition-colors hover:text-[#1D3B78]"
              >
                <span>{t.shop.customizeCrestLink}</span>
              </Link>

              {/* Quiet Archive Crest Switcher */}
              <div className="flex flex-wrap items-center gap-1.5">
                {hasCustomCrest && (
                  <button
                    type="button"
                    onClick={() => setPreviewExampleId(null)}
                    className={cn(
                      'rounded-[4px] border px-2.5 py-1 text-[11px] transition-colors',
                      previewExampleId === null
                        ? 'border-[#264B96] bg-[#EEF2FA] font-medium text-[#264B96]'
                        : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:text-[#111827]'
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
                        'rounded-[4px] border px-2.5 py-1 text-[11px] transition-colors',
                        isActive
                          ? 'border-[#264B96] bg-[#EEF2FA] font-medium text-[#264B96]'
                          : 'border-[#E5E7EB] bg-white text-[#6B7280] hover:border-[#D1D5DB] hover:text-[#111827]'
                      )}
                    >
                      {example.familyName}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quiet Category Filter Bar */}
          <nav
            aria-label={t.shop.eyebrow}
            className="mt-8 flex flex-wrap items-center gap-2"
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
                    'rounded-[5px] border px-3.5 py-1.5 text-xs font-medium transition-colors',
                    isSelected
                      ? 'border-[#111827] bg-[#111827] text-white'
                      : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#D1D5DB] hover:text-[#111827]'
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
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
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

      {/* Atelier Craftsmanship & Standards Section */}
      <section className="border-t border-[#E5E7EB] bg-[#F8F9FB] py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-xl">
            <span className="editorial-eyebrow">
              {t.shop.craftsmanship.eyebrow}
            </span>
            <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-[#111827]">
              {t.shop.craftsmanship.title}
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="rounded-[6px] border border-[#E5E7EB] bg-white p-6">
              <Layers className="h-5 w-5 text-[#264B96]" />
              <h3 className="mt-4 font-serif text-lg font-medium text-[#111827]">
                {t.shop.craftsmanship.archivalTitle}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                {t.shop.craftsmanship.archivalText}
              </p>
            </div>

            <div className="rounded-[6px] border border-[#E5E7EB] bg-white p-6">
              <Feather className="h-5 w-5 text-[#264B96]" />
              <h3 className="mt-4 font-serif text-lg font-medium text-[#111827]">
                {t.shop.craftsmanship.embroideryTitle}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                {t.shop.craftsmanship.embroideryText}
              </p>
            </div>

            <div className="rounded-[6px] border border-[#E5E7EB] bg-white p-6">
              <Globe className="h-5 w-5 text-[#264B96]" />
              <h3 className="mt-4 font-serif text-lg font-medium text-[#111827]">
                {t.shop.craftsmanship.shippingTitle}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                {t.shop.craftsmanship.shippingText}
              </p>
            </div>
          </div>

          {!hasCustomCrest && (
            <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-[6px] border border-[#E5E7EB] bg-white p-6 md:flex-row md:items-center md:p-8">
              <div>
                <h3 className="font-serif text-xl font-medium text-[#111827]">
                  {locale === 'nl'
                    ? 'Nog geen eigen familiewapen ontworpen?'
                    : 'Haven’t designed your own family crest yet?'}
                </h3>
                <p className="mt-1 text-sm text-[#4B5563]">
                  {locale === 'nl'
                    ? 'Begin met uw familienaam en waarden — binnen drie minuten ziet u elk object in deze collectie met uw eigen wapen.'
                    : 'Start with your surname and family story — within minutes you can preview every edition in this collection with your own arms.'}
                </p>
              </div>
              <Link
                href="/wizard"
                className="inline-flex h-10 shrink-0 items-center gap-2 rounded-[6px] bg-[#264B96] px-5 text-sm font-medium text-white transition-colors hover:bg-[#1D3B78]"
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
