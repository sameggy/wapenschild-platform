'use client';

import React from 'react';
import { CoatOfArmsSvg } from '@/components/heraldry';
import { WovenShieldPatch } from './WovenShieldPatch';
import type { ProductId } from '@/data/products';
import { useLocale } from '@/lib/i18n';
import type { CoatOfArmsConfig, RenderMode } from '@/types/heraldry';
import { cn } from '@/lib/utils';

export interface ProductMockupProps {
  productId: ProductId;
  config: CoatOfArmsConfig;
  colorOption?: string;
  frameOption?: string;
  finishOption?: string;
  illustratedImageUrl?: string | null;
  className?: string;
}

interface FrameStyleSpec {
  borderBg: string;
  outerRing: string;
  innerRabbet: string;
}

const FRAME_STYLES: Record<string, FrameStyleSpec> = {
  'natural-oak': {
    borderBg:
      'linear-gradient(135deg, #CFA774 0%, #B78B56 48%, #9C7240 100%)',
    outerRing: 'rgba(122, 89, 49, 0.45)',
    innerRabbet: 'rgba(104, 72, 36, 0.42)',
  },
  'matte-black': {
    borderBg:
      'linear-gradient(135deg, #27292E 0%, #17181B 50%, #0D0E10 100%)',
    outerRing: 'rgba(9, 9, 11, 0.65)',
    innerRabbet: 'rgba(9, 9, 11, 0.7)',
  },
  'warm-walnut': {
    borderBg:
      'linear-gradient(135deg, #744E34 0%, #583924 50%, #3E2617 100%)',
    outerRing: 'rgba(46, 28, 17, 0.55)',
    innerRabbet: 'rgba(42, 24, 14, 0.5)',
  },
};

const POLO_COLOR_FILTERS: Record<string, string> = {
  'heritage-navy': 'none',
  'forest-green': 'hue-rotate(-68deg) saturate(0.95) brightness(0.98)',
  'archival-white': 'grayscale(1) contrast(0.65) brightness(1.78)',
};

const CAP_COLOR_FILTERS: Record<string, string> = {
  'heritage-navy': 'none',
  charcoal: 'saturate(0.15) brightness(1.06) contrast(1.03)',
  'warm-stone': 'grayscale(0.72) sepia(0.28) brightness(1.56) contrast(0.78)',
};

function resolveStationeryRenderMode(finishOption?: string): RenderMode {
  if (finishOption === 'copperplate-engraving') return 'seal-ink';
  if (finishOption === 'gold-signet') return 'seal-gold';
  return 'color';
}

function getDisplayMottoText(config: CoatOfArmsConfig): string {
  if (!config.showMotto) return '';
  if (config.useLatinMotto && config.mottoLatin?.trim()) {
    return config.mottoLatin.trim();
  }
  return config.motto?.trim() ?? '';
}

function FramedPosterMockup({
  config,
  frameOption = 'natural-oak',
  illustratedImageUrl,
}: {
  config: CoatOfArmsConfig;
  frameOption?: string;
  illustratedImageUrl?: string | null;
}) {
  const frame = FRAME_STYLES[frameOption] ?? FRAME_STYLES['natural-oak'];
  const familyName = (config.familyName?.trim() || 'ARMORIAL').toUpperCase();
  const motto = getDisplayMottoText(config);

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EEEDE8] select-none">
      {/* Studio Gallery Wall Photograph */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/studio-poster-wall.png"
        alt=""
        aria-hidden="true"
        className="h-full w-full object-cover"
      />

      {/* Realistic Framed Archival Print Mounted Centered on Wall */}
      <div
        className="absolute top-[46%] left-1/2 flex aspect-[3/4] h-[74%] -translate-x-1/2 -translate-y-1/2 p-[3.2%] transition-all duration-300"
        style={{
          background: frame.borderBg,
          boxShadow:
            '0 24px 38px -12px rgba(9, 9, 11, 0.32), 0 10px 18px -6px rgba(9, 9, 11, 0.16), 8px 12px 22px rgba(9, 9, 11, 0.10)',
          borderRadius: '2px',
          outline: `1px solid ${frame.outerRing}`,
        }}
      >
        {/* Archival Off-White Museum Mat */}
        <div
          className="relative flex h-full w-full flex-col bg-[#FAF9F5] p-[11%]"
          style={{
            boxShadow: `inset 0 0 0 1px ${frame.innerRabbet}, inset 0 2px 5px rgba(9, 9, 11, 0.12)`,
          }}
        >
          {/* Bevel-Cut Mat Window */}
          <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden border border-[#E5E2D9] bg-white px-[10%] py-[10%] shadow-[inset_0_1px_2px_rgba(9,9,11,0.06)]">
            <div className="flex min-h-0 flex-1 w-full items-center justify-center">
              {illustratedImageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={illustratedImageUrl}
                  alt={config.familyName || 'Family Coat of Arms'}
                  className="max-h-full max-w-full object-contain mix-blend-multiply"
                />
              ) : (
                <CoatOfArmsSvg
                  config={{ ...config, showMotto: false }}
                  renderMode="color"
                  className="h-full max-h-[88%] w-full object-contain"
                />
              )}
            </div>

            {/* Archival Family Inscription */}
            <div className="mt-1.5 flex w-full shrink-0 flex-col items-center text-center">
              <div className="mb-1 h-px w-8 bg-zinc-200" />
              <p className="w-full truncate font-serif text-[8px] font-medium tracking-[0.22em] text-zinc-900 uppercase sm:text-[9px]">
                {familyName}
              </p>
              {motto && (
                <p className="mt-0.5 w-full truncate font-serif text-[6.5px] italic text-zinc-500 sm:text-[7.5px]">
                  {motto}
                </p>
              )}
            </div>
          </div>

          {/* Subtle Anti-Reflective Museum Glass Sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(125deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.02) 38%, rgba(9,9,11,0.03) 100%)',
            }}
          />
        </div>
      </div>
    </div>
  );
}

function HeritagePoloMockup({
  config,
  colorOption = 'heritage-navy',
}: {
  config: CoatOfArmsConfig;
  colorOption?: string;
}) {
  const filter =
    POLO_COLOR_FILTERS[colorOption] ?? POLO_COLOR_FILTERS['heritage-navy'];
  const isLightFabric = colorOption === 'archival-white';

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EEEDE8] select-none">
      {/* Studio Piqué Polo Flatlay Photograph */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/studio-polo-navy.png"
        alt=""
        aria-hidden="true"
        className="h-full w-full object-cover transition-[filter] duration-300"
        style={{ filter }}
      />

      {/* Precision Left-Chest Woven Embroidered Shield Patch */}
      <div
        className="pointer-events-none absolute top-[34.5%] left-[59.0%] w-[6.1%] -translate-x-1/2 -translate-y-1/2"
        style={{
          filter: isLightFabric
            ? 'drop-shadow(0 0.8px 1px rgba(18,18,22,0.28)) drop-shadow(0 1.8px 2.4px rgba(18,18,22,0.16))'
            : 'drop-shadow(0 0.8px 1px rgba(5,8,14,0.62)) drop-shadow(0 2px 3px rgba(5,8,14,0.36)) drop-shadow(0 -0.4px 0.4px rgba(255,255,255,0.14))',
        }}
      >
        <WovenShieldPatch
          config={config}
          fabricTone={isLightFabric ? 'light' : 'dark'}
          className="h-auto w-full opacity-[0.97]"
        />
      </div>
    </div>
  );
}

function HeritageCapMockup({
  config,
  colorOption = 'heritage-navy',
}: {
  config: CoatOfArmsConfig;
  colorOption?: string;
}) {
  const filter =
    CAP_COLOR_FILTERS[colorOption] ?? CAP_COLOR_FILTERS['heritage-navy'];
  const isLightFabric = colorOption === 'warm-stone';

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EEEDE8] select-none">
      {/* Studio Cotton Twill Cap Product Photograph */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/studio-cap-navy.png"
        alt=""
        aria-hidden="true"
        className="h-full w-full object-cover transition-[filter] duration-300"
        style={{ filter }}
      />

      {/* Front Crown Woven Embroidered Shield Patch */}
      <div
        className="pointer-events-none absolute top-[45.2%] left-1/2 w-[13.6%] -translate-x-1/2 -translate-y-1/2"
        style={{
          filter: isLightFabric
            ? 'drop-shadow(0 1px 1.2px rgba(22,18,14,0.34)) drop-shadow(0 2.5px 3.5px rgba(22,18,14,0.20))'
            : 'drop-shadow(0 1.2px 1.2px rgba(5,8,14,0.68)) drop-shadow(0 3px 4.5px rgba(5,8,14,0.42)) drop-shadow(0 -0.5px 0.6px rgba(255,255,255,0.14))',
        }}
      >
        <WovenShieldPatch
          config={config}
          fabricTone={isLightFabric ? 'light' : 'dark'}
          className="h-auto w-full opacity-[0.97]"
        />
      </div>
    </div>
  );
}

function LetterpressStationeryMockup({
  config,
  finishOption = 'full-colour',
}: {
  config: CoatOfArmsConfig;
  finishOption?: string;
}) {
  const renderMode = resolveStationeryRenderMode(finishOption);
  const isGold = renderMode === 'seal-gold';
  const familyName = (config.familyName?.trim() || 'ARMORIAL').toUpperCase();
  const motto = getDisplayMottoText(config);

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EEEDE8] select-none">
      {/* Overhead Editorial Stationery Flatlay Photograph */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/studio-stationery.png"
        alt=""
        aria-hidden="true"
        className="h-full w-full object-cover"
      />

      {/* A4 Cotton Letterhead Top-Center Crest & Engraved Heading */}
      <div
        className={cn(
          'pointer-events-none absolute top-[18.5%] left-[32.6%] flex w-[30%] -translate-x-1/2 flex-col items-center text-center',
          !isGold && 'mix-blend-multiply'
        )}
      >
        <div className="w-[38%]">
          <CoatOfArmsSvg
            config={{ ...config, showMotto: false }}
            renderMode={renderMode}
            className="h-auto w-full opacity-95"
          />
        </div>
        <div
          className="mt-1.5 h-px w-6"
          style={{
            backgroundColor: isGold
              ? 'rgba(180, 138, 44, 0.45)'
              : 'rgba(24, 24, 27, 0.16)',
          }}
        />
        <p
          className="mt-1 w-full truncate font-serif text-[7px] font-medium tracking-[0.22em] uppercase sm:text-[8px]"
          style={{ color: isGold ? '#9A7422' : '#18181B' }}
        >
          {familyName}
        </p>
        {motto && (
          <p
            className="mt-0.5 w-full truncate font-serif text-[5.5px] italic sm:text-[6.5px]"
            style={{
              color: isGold ? 'rgba(154, 116, 34, 0.85)' : 'rgba(63, 63, 70, 0.75)',
            }}
          >
            {motto}
          </p>
        )}
      </div>

      {/* Subtle Matching Seal on Envelope Flap */}
      <div
        className={cn(
          'pointer-events-none absolute top-[74.5%] left-[74.8%] w-[5.2%] -translate-x-1/2 -translate-y-1/2',
          !isGold && 'mix-blend-multiply'
        )}
      >
        <CoatOfArmsSvg
          config={{ ...config, showMotto: false }}
          renderMode={renderMode}
          className="h-auto w-full opacity-85"
        />
      </div>
    </div>
  );
}

function DigitalDossierMockup({ config }: { config: CoatOfArmsConfig }) {
  const { locale } = useLocale();
  const isEn = locale === 'en';
  const familyName = (config.familyName?.trim() || 'ARMORIAL').toUpperCase();

  return (
    <div className="relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden bg-[#EEEDE8] p-6 select-none sm:p-8">
      {/* Subtle Archival Hairline Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(22, 22, 19, 0.14) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      {/* Three-Plate Archival Digital Asset Showcase */}
      <div className="relative z-10 grid w-full max-w-[420px] grid-cols-3 items-center gap-3 sm:gap-4">
        {/* Left Plate: Copperplate Engraving */}
        <div className="flex flex-col items-center rounded-none border border-[#D6D3CB] bg-[#FFFFFF] p-3">
          <div className="flex aspect-square w-full items-center justify-center rounded-none bg-[#F6F5F1] p-2.5">
            <CoatOfArmsSvg
              config={{ ...config, showMotto: false }}
              renderMode="seal-ink"
              className="h-full w-full object-contain"
            />
          </div>
          <span className="mt-2.5 text-[10px] font-normal tracking-tight text-[#161613]">
            {isEn ? 'Engraving' : 'Gravure'}
          </span>
          <span className="text-[9px] text-[#76746E]">SVG · PNG</span>
        </div>

        {/* Center Featured Plate: Full Colour Vector */}
        <div className="flex -translate-y-1.5 flex-col items-center rounded-none border border-[#161613] bg-[#FFFFFF] p-3.5">
          <div className="flex aspect-square w-full items-center justify-center rounded-none bg-[#F6F5F1] p-2.5">
            <CoatOfArmsSvg
              config={{ ...config, showMotto: false }}
              renderMode="color"
              className="h-full w-full object-contain"
            />
          </div>
          <span className="mt-2.5 text-[10px] font-normal tracking-tight text-[#161613]">
            {isEn ? 'Master Vector' : 'Volkleur Vector'}
          </span>
          <span className="text-[9px] text-[#76746E]">4K · CMYK · PDF</span>
        </div>

        {/* Right Plate: Gold Signet */}
        <div className="flex flex-col items-center rounded-none border border-[#D6D3CB] bg-[#FFFFFF] p-3">
          <div className="flex aspect-square w-full items-center justify-center rounded-none bg-[#161613] p-2.5">
            <CoatOfArmsSvg
              config={{ ...config, showMotto: false }}
              renderMode="seal-gold"
              className="h-full w-full object-contain"
            />
          </div>
          <span className="mt-2.5 text-[10px] font-normal tracking-tight text-[#161613]">
            {isEn ? 'Gold Signet' : 'Goudzegel'}
          </span>
          <span className="text-[9px] text-[#76746E]">SVG · PNG</span>
        </div>
      </div>

      {/* Minimal File Archive Footer */}
      <div className="relative z-10 mt-5 flex items-center gap-2 text-[10px] font-normal tracking-[0.14em] text-[#76746E] uppercase">
        <span className="truncate font-serif text-[11px] tracking-[0.16em] text-[#161613]">
          {familyName}
        </span>
        <span className="text-[#D6D3CB]">·</span>
        <span>SVG</span>
        <span className="text-[#D6D3CB]">·</span>
        <span>4K PNG</span>
        <span className="text-[#D6D3CB]">·</span>
        <span>A4 PDF</span>
      </div>
    </div>
  );
}

export function ProductMockup({
  productId,
  config,
  colorOption,
  frameOption,
  finishOption,
  illustratedImageUrl,
  className,
}: ProductMockupProps) {
  return (
    <div className={cn('w-full overflow-hidden', className)}>
      {productId === 'framed-poster' && (
        <FramedPosterMockup
          config={config}
          frameOption={frameOption}
          illustratedImageUrl={illustratedImageUrl}
        />
      )}
      {productId === 'heritage-polo' && (
        <HeritagePoloMockup config={config} colorOption={colorOption} />
      )}
      {productId === 'heritage-cap' && (
        <HeritageCapMockup config={config} colorOption={colorOption} />
      )}
      {productId === 'letterpress-stationery' && (
        <LetterpressStationeryMockup
          config={config}
          finishOption={finishOption}
        />
      )}
      {productId === 'digital-dossier' && (
        <DigitalDossierMockup config={config} />
      )}
    </div>
  );
}
