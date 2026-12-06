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
    <div className="min-h-screen bg-[#F6F5F1] text-[#161613]">
      {/* Editorial Gallery Store Header */}
      <section className="border-b border-[#D6D3CB] bg-[#F6F5F1] pt-12 pb-10 md:pt-16 md:pb-12">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-7">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 text-[11px] tracking-[0.12em] text-[#76746E] uppercase">
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rotate-45 bg-[#B5362B]"
              />
              {t.shop.eyebrow}
            </p>
            <h1 className="mt-3 font-serif text-[44px] font-normal leading-[1.02] tracking-[-0.045em] text-[#161613] sm:text-[58px] md:text-[68px]">
              {t.shop.title}
            </h1>
            <p className="mt-4 max-w-xl font-sans text-[14px] leading-[21px] text-[#76746E] md:text-[15px]">
              {t.shop.subtitle}
            </p>
          </div>

          {/* Live Crest Context Plate */}
          <div className="mt-9 flex flex-col justify-between gap-5 rounded-none border border-[#D6D3CB] bg-[#FFFFFF] p-4 sm:p-5 md:flex-row md:items-center">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-14 w-12 shrink-0 items-center justify-center rounded-none border border-[#D6D3CB] bg-[#EEEDE8] p-1.5">
                <CoatOfArmsSvg
                  config={{ ...activeConfig, showMotto: false }}
                  renderMode="color"
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="min-w-0">
                <p className="text-[12px] text-[#76746E]">
                  {t.shop.usingCrestPrefix}{' '}
                  <span className="font-serif text-[16px] text-[#161613]">
                    {displayFamilyName}
                  </span>
                </p>

                {!hasCustomCrest || previewExampleId ? (
                  <p className="mt-1 text-[12px] leading-[18px] text-[#76746E]">
                    {t.shop.exampleCrestNotice}
                  </p>
                ) : (
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px]">
                    <Link
                      href="/configurator"
                      className="text-[#161613] underline underline-offset-4 transition-colors hover:text-[#333333]"
                    >
                      {locale === 'nl'
                        ? 'Pas ontwerp aan in Studio'
                        : 'Refine crest in Studio'}
                    </Link>
                    <Link
                      href="/result"
                      className="text-[#76746E] transition-colors hover:text-[#161613]"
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
                className="inline-flex items-center gap-1.5 text-[12px] text-[#161613] underline underline-offset-4 transition-colors hover:text-[#333333]"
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
                      'rounded-none border px-2.5 py-1 text-[11px] font-normal transition-colors',
                      previewExampleId === null
                        ? 'border-[#161613] bg-[#161613] text-white'
                        : 'border-[#D6D3CB] bg-[#F6F5F1] text-[#76746E] hover:border-[#777777] hover:text-[#161613]'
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
                        'rounded-none border px-2.5 py-1 text-[11px] font-normal transition-colors',
                        isActive
                          ? 'border-[#161613] bg-[#161613] text-white'
                          : 'border-[#D6D3CB] bg-[#F6F5F1] text-[#76746E] hover:border-[#777777] hover:text-[#161613]'
                      )}
                    >
                      {example.familyName}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Crisp Hairline Category Filter Bar */}
          <nav
            aria-label={t.shop.eyebrow}
            className="mt-8 flex flex-wrap items-center gap-6 border-b border-[#D6D3CB]"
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
                    '-mb-px border-b-2 pb-2.5 text-[13px] font-normal transition-colors',
                    isSelected
                      ? 'border-[#161613] text-[#161613]'
                      : 'border-transparent text-[#76746E] hover:text-[#161613]'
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
        <div className="mx-auto max-w-[1440px] px-6 sm:px-7">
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
      <section className="border-t border-[#D6D3CB] bg-[#EEEDE8] py-16 md:py-20">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-7">
          <div className="max-w-xl">
            <h2 className="font-serif text-[34px] font-normal leading-[1.08] tracking-[-0.035em] text-[#161613] sm:text-[42px]">
              {t.shop.craftsmanship.title}
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-none border border-[#D6D3CB] bg-[#FFFFFF] p-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-none border border-[#D6D3CB] bg-[#F6F5F1] text-[#161613]">
                <Layers className="h-4 w-4" />
              </div>
              <h3 className="mt-4 font-serif text-[20px] font-normal text-[#161613]">
                {t.shop.craftsmanship.archivalTitle}
              </h3>
              <p className="mt-1.5 text-[13px] leading-[20px] text-[#76746E]">
                {t.shop.craftsmanship.archivalText}
              </p>
            </div>

            <div className="rounded-none border border-[#D6D3CB] bg-[#FFFFFF] p-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-none border border-[#D6D3CB] bg-[#F6F5F1] text-[#161613]">
                <Feather className="h-4 w-4" />
              </div>
              <h3 className="mt-4 font-serif text-[20px] font-normal text-[#161613]">
                {t.shop.craftsmanship.embroideryTitle}
              </h3>
              <p className="mt-1.5 text-[13px] leading-[20px] text-[#76746E]">
                {t.shop.craftsmanship.embroideryText}
              </p>
            </div>

            <div className="rounded-none border border-[#D6D3CB] bg-[#FFFFFF] p-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-none border border-[#D6D3CB] bg-[#F6F5F1] text-[#161613]">
                <Globe className="h-4 w-4" />
              </div>
              <h3 className="mt-4 font-serif text-[20px] font-normal text-[#161613]">
                {t.shop.craftsmanship.shippingTitle}
              </h3>
              <p className="mt-1.5 text-[13px] leading-[20px] text-[#76746E]">
                {t.shop.craftsmanship.shippingText}
              </p>
            </div>
          </div>

          {!hasCustomCrest && (
            <div className="mt-12 flex flex-col items-start justify-between gap-5 rounded-none border border-[#161613] bg-[#161613] p-7 text-white md:flex-row md:items-center md:p-9">
              <div className="max-w-xl">
                <h3 className="font-serif text-[28px] font-normal leading-[1.12] tracking-[-0.025em] text-white">
                  {locale === 'nl'
                    ? 'Nog geen eigen familiewapen ontworpen?'
                    : 'Haven’t designed your own family crest yet?'}
                </h3>
                <p className="mt-2 text-[13px] leading-[20px] text-[#D6D3CB]">
                  {locale === 'nl'
                    ? 'Begin met uw familienaam en waarden — binnen drie minuten ziet u elk object in deze collectie met uw eigen wapen.'
                    : 'Start with your surname and family story — within minutes you can preview every edition in this collection with your own arms.'}
                </p>
              </div>
              <Link
                href="/wizard"
                className="inline-flex h-10 shrink-0 items-center gap-2 rounded-none bg-[#F6F5F1] px-5 text-[12px] font-normal text-[#161613] transition-colors hover:bg-[#EEEDE8]"
              >
                <span>
                  {locale === 'nl'
                    ? 'Ontwerp uw familiewapen'
                    : 'Design your family crest'}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
