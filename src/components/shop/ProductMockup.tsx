'use client';

import React, { useId } from 'react';
import { CoatOfArmsSvg } from '@/components/heraldry';
import type { ProductId } from '@/data/products';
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

interface FramePalette {
  outer: string;
  mid: string;
  highlight: string;
  innerShadow: string;
  grain: string;
}

const FRAME_PALETTES: Record<string, FramePalette> = {
  'natural-oak': {
    outer: '#A67C49',
    mid: '#B78B56',
    highlight: '#CCA471',
    innerShadow: '#7A5931',
    grain: '#8F683A',
  },
  'matte-black': {
    outer: '#15171A',
    mid: '#1C1E21',
    highlight: '#30343B',
    innerShadow: '#0A0B0D',
    grain: '#26292E',
  },
  'warm-walnut': {
    outer: '#492F1E',
    mid: '#5A3B26',
    highlight: '#744E34',
    innerShadow: '#301E12',
    grain: '#3E2718',
  },
};

interface FabricPalette {
  base: string;
  highlight: string;
  shadow: string;
  rib: string;
  seam: string;
  outline: string;
  button: string;
  isLight?: boolean;
}

const POLO_PALETTES: Record<string, FabricPalette> = {
  'heritage-navy': {
    base: '#1B2A4A',
    highlight: '#243861',
    shadow: '#121D34',
    rib: '#15223D',
    seam: '#2F4674',
    outline: '#101A2E',
    button: '#111A2E',
  },
  'archival-white': {
    base: '#F9FAFB',
    highlight: '#FFFFFF',
    shadow: '#E4E8EE',
    rib: '#F0F2F5',
    seam: '#D5DAE2',
    outline: '#D1D5DB',
    button: '#E3E7EE',
    isLight: true,
  },
  'forest-green': {
    base: '#1E3F32',
    highlight: '#285241',
    shadow: '#132B21',
    rib: '#183429',
    seam: '#31604D',
    outline: '#11251D',
    button: '#12261E',
  },
};

const CAP_PALETTES: Record<string, FabricPalette> = {
  'heritage-navy': {
    base: '#1B2A4A',
    highlight: '#263B66',
    shadow: '#111C33',
    rib: '#15223D',
    seam: '#314978',
    outline: '#101A2E',
    button: '#263B66',
  },
  'warm-stone': {
    base: '#DDD5C7',
    highlight: '#EAE4D9',
    shadow: '#B9AF9D',
    rib: '#CEC5B5',
    seam: '#B5AB99',
    outline: '#B8AEA0',
    button: '#CFC6B6',
    isLight: true,
  },
  charcoal: {
    base: '#2C3036',
    highlight: '#3C424A',
    shadow: '#1C1F24',
    rib: '#23272C',
    seam: '#484E57',
    outline: '#1A1C20',
    button: '#3A3F47',
  },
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
  uid,
}: {
  config: CoatOfArmsConfig;
  frameOption?: string;
  illustratedImageUrl?: string | null;
  uid: string;
}) {
  const frame = FRAME_PALETTES[frameOption] ?? FRAME_PALETTES['natural-oak'];
  const familyName = (config.familyName?.trim() || 'ARMORIAL').toUpperCase();
  const motto = getDisplayMottoText(config);

  return (
    <div className="relative aspect-[5/4] w-full overflow-hidden bg-[#F8F9FB] select-none">
      <svg
        viewBox="0 0 500 400"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`${uid}-wall-light`} cx="50%" cy="22%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="58%" stopColor="#F5F6F8" />
            <stop offset="100%" stopColor="#EBEEF2" />
          </radialGradient>
          <linearGradient id={`${uid}-frame-v`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={frame.highlight} />
            <stop offset="48%" stopColor={frame.mid} />
            <stop offset="100%" stopColor={frame.outer} />
          </linearGradient>
          <linearGradient id={`${uid}-frame-h`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={frame.highlight} />
            <stop offset="50%" stopColor={frame.mid} />
            <stop offset="100%" stopColor={frame.outer} />
          </linearGradient>
          <linearGradient id={`${uid}-glass`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.02" />
            <stop offset="100%" stopColor="#111827" stopOpacity="0.03" />
          </linearGradient>
          <filter id={`${uid}-frame-shadow`} x="-20%" y="-20%" width="150%" height="150%">
            <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#111827" floodOpacity="0.16" />
            <feDropShadow dx="4" dy="4" stdDeviation="3" floodColor="#111827" floodOpacity="0.08" />
          </filter>
        </defs>

        {/* Museum Wall Backdrop */}
        <rect x="0" y="0" width="500" height="400" fill={`url(#${uid}-wall-light)`} />
        {/* Subtle gallery dado / baseboard shadow */}
        <line x1="0" y1="366" x2="500" y2="366" stroke="#E2E5EC" strokeWidth="1" />
        <rect x="0" y="367" width="500" height="33" fill="#EEF0F4" opacity="0.55" />

        {/* Framed Print Group */}
        <g filter={`url(#${uid}-frame-shadow)`}>
          {/* Outer frame perimeter */}
          <rect
            x="134"
            y="26"
            width="232"
            height="322"
            rx="1.5"
            fill={frame.mid}
          />
          {/* Top mitered bar */}
          <polygon
            points="134,26 366,26 352,40 148,40"
            fill={`url(#${uid}-frame-h)`}
          />
          {/* Bottom mitered bar */}
          <polygon
            points="148,334 352,334 366,348 134,348"
            fill={frame.outer}
          />
          {/* Left mitered bar */}
          <polygon
            points="134,26 148,40 148,334 134,348"
            fill={`url(#${uid}-frame-v)`}
          />
          {/* Right mitered bar */}
          <polygon
            points="366,26 366,348 352,334 352,40"
            fill={frame.outer}
          />
          {/* Crisp miter joint seams */}
          <g stroke={frame.innerShadow} strokeWidth="0.7" opacity="0.55">
            <line x1="134" y1="26" x2="148" y2="40" />
            <line x1="366" y1="26" x2="352" y2="40" />
            <line x1="134" y1="348" x2="148" y2="334" />
            <line x1="366" y1="348" x2="352" y2="334" />
          </g>
          {/* Inner frame rabbet lip */}
          <rect
            x="148"
            y="40"
            width="204"
            height="294"
            fill="#FAF9F6"
            stroke={frame.innerShadow}
            strokeWidth="1.2"
          />
        </g>

        {/* Museum Matting & Bevel Cut Window */}
        <rect
          x="174"
          y="66"
          width="152"
          height="242"
          fill="#FFFFFF"
          stroke="#DDD9CF"
          strokeWidth="1.2"
        />
        {/* Inner mat bevel depth lines */}
        <polyline
          points="174,308 174,66 326,66"
          fill="none"
          stroke="#CFCAC0"
          strokeWidth="1.3"
        />
        <polyline
          points="326,66 326,308 174,308"
          fill="none"
          stroke="#F2F0EB"
          strokeWidth="1.2"
        />

        {/* Delicate archival inner border line on the cotton rag sheet */}
        <rect
          x="183"
          y="75"
          width="134"
          height="224"
          fill="none"
          stroke="#E5E7EB"
          strokeWidth="0.7"
        />

        {/* Subtle Engraved Typography beneath the Crest */}
        <line
          x1="226"
          y1="258"
          x2="274"
          y2="258"
          stroke="#D1D5DB"
          strokeWidth="0.7"
        />
        <text
          x="250"
          y="272"
          textAnchor="middle"
          fill="#111827"
          fontSize="8.5"
          fontWeight="600"
          letterSpacing="0.2em"
          fontFamily="var(--font-serif), 'Newsreader', Georgia, serif"
        >
          {familyName.slice(0, 22)}
        </text>
        {motto ? (
          <text
            x="250"
            y="285"
            textAnchor="middle"
            fill="#6B7280"
            fontSize="6"
            fontStyle="italic"
            fontFamily="var(--font-serif), 'Newsreader', Georgia, serif"
          >
            {motto.length > 36 ? `${motto.slice(0, 34)}…` : motto}
          </text>
        ) : config.foundedYear ? (
          <text
            x="250"
            y="285"
            textAnchor="middle"
            fill="#6B7280"
            fontSize="5.8"
            letterSpacing="0.18em"
            fontFamily="var(--font-sans), Inter, sans-serif"
          >
            EST. {config.foundedYear}
          </text>
        ) : null}

        {/* Subtle Anti-Reflective Glass Sheen */}
        <rect
          x="148"
          y="40"
          width="204"
          height="294"
          fill={`url(#${uid}-glass)`}
          pointerEvents="none"
        />
      </svg>

      {/* Live CoatOfArmsSvg or AI Illustrated Edition precisely centered inside the museum mat opening */}
      <div
        className="pointer-events-none absolute flex items-center justify-center"
        style={{
          left: '37%',
          top: '21.2%',
          width: '26%',
          height: '41%',
        }}
      >
        {illustratedImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={illustratedImageUrl}
            alt={`Illustrated coat of arms ${familyName}`}
            className="h-full w-full object-contain mix-blend-multiply"
          />
        ) : (
          <CoatOfArmsSvg
            config={config}
            renderMode="color"
            className="h-full w-full object-contain"
          />
        )}
      </div>
    </div>
  );
}

function HeritagePoloMockup({
  config,
  colorOption = 'heritage-navy',
  uid,
}: {
  config: CoatOfArmsConfig;
  colorOption?: string;
  uid: string;
}) {
  const fabric = POLO_PALETTES[colorOption] ?? POLO_PALETTES['heritage-navy'];
  const embroideryConfig: CoatOfArmsConfig = {
    ...config,
    showMotto: false,
  };

  return (
    <div className="relative aspect-[5/4] w-full overflow-hidden bg-[#F8F9FB] select-none">
      <svg
        viewBox="0 0 500 400"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`${uid}-studio-bg`} cx="50%" cy="40%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F2F4F7" />
          </radialGradient>
          <linearGradient id={`${uid}-polo-body`} x1="15%" y1="0%" x2="88%" y2="100%">
            <stop offset="0%" stopColor={fabric.highlight} />
            <stop offset="52%" stopColor={fabric.base} />
            <stop offset="100%" stopColor={fabric.shadow} />
          </linearGradient>
          <linearGradient id={`${uid}-polo-sleeve`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={fabric.base} />
            <stop offset="100%" stopColor={fabric.shadow} />
          </linearGradient>
          {/* Subtle cotton piqué weave texture */}
          <pattern id={`${uid}-pique`} width="4" height="4" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.55" fill={fabric.isLight ? '#111827' : '#FFFFFF'} opacity={fabric.isLight ? '0.035' : '0.045'} />
            <circle cx="3" cy="3" r="0.55" fill="#000000" opacity={fabric.isLight ? '0.03' : '0.07'} />
          </pattern>
          <filter id={`${uid}-polo-shadow`} x="-15%" y="-15%" width="130%" height="135%">
            <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#111827" floodOpacity="0.12" />
          </filter>
        </defs>

        <rect x="0" y="0" width="500" height="400" fill={`url(#${uid}-studio-bg)`} />

        {/* Soft Studio Floor Contact Shadow */}
        <ellipse cx="250" cy="364" rx="126" ry="12" fill="#111827" opacity="0.06" />

        {/* Architectural Draped Piqué Polo Shirt */}
        <g filter={`url(#${uid}-polo-shadow)`}>
          {/* Main Polo Silhouette (Torso + Short Sleeves) */}
          <path
            d="M 196 58
               C 214 66, 286 66, 304 58
               L 354 74
               C 368 79, 378 90, 388 112
               L 418 176
               L 368 198
               L 346 154
               L 342 346
               C 342 353, 336 358, 328 358
               L 172 358
               C 164 358, 158 353, 158 346
               L 154 154
               L 132 198
               L 82 176
               L 112 112
               C 122 90, 132 79, 146 74
               Z"
            fill={`url(#${uid}-polo-body)`}
            stroke={fabric.outline}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Piqué texture overlay */}
          <path
            d="M 196 58
               C 214 66, 286 66, 304 58
               L 354 74
               C 368 79, 378 90, 388 112
               L 418 176
               L 368 198
               L 346 154
               L 342 346
               C 342 353, 336 358, 328 358
               L 172 358
               C 164 358, 158 353, 158 346
               L 154 154
               L 132 198
               L 82 176
               L 112 112
               C 122 90, 132 79, 146 74
               Z"
            fill={`url(#${uid}-pique)`}
          />

          {/* Subtle Tailored Side Drape Shading */}
          <path
            d="M 154 154 L 166 156 L 168 356 L 158 346 Z"
            fill={fabric.shadow}
            opacity="0.35"
          />
          <path
            d="M 346 154 L 334 156 L 332 356 L 342 346 Z"
            fill={fabric.shadow}
            opacity="0.45"
          />

          {/* Ribbed Sleeve Cuffs */}
          <path
            d="M 88 164 L 136 186 L 132 198 L 82 176 Z"
            fill={fabric.rib}
            stroke={fabric.seam}
            strokeWidth="0.7"
          />
          <path
            d="M 412 164 L 364 186 L 368 198 L 418 176 Z"
            fill={fabric.rib}
            stroke={fabric.seam}
            strokeWidth="0.7"
          />

          {/* Shoulder & Armhole Seam Topstitching */}
          <path
            d="M 150 76 C 156 106, 156 130, 154 154"
            fill="none"
            stroke={fabric.seam}
            strokeWidth="0.9"
            strokeDasharray="2.2 2"
            opacity="0.65"
          />
          <path
            d="M 350 76 C 344 106, 344 130, 346 154"
            fill="none"
            stroke={fabric.seam}
            strokeWidth="0.9"
            strokeDasharray="2.2 2"
            opacity="0.65"
          />

          {/* Bottom Hem Topstitch */}
          <line
            x1="160"
            y1="346"
            x2="340"
            y2="346"
            stroke={fabric.seam}
            strokeWidth="0.85"
            strokeDasharray="2.5 2"
            opacity="0.6"
          />

          {/* Inner Neck Band & Woven Atelier Label */}
          <path
            d="M 200 59 C 222 76, 278 76, 300 59 C 282 51, 218 51, 200 59 Z"
            fill={fabric.shadow}
            stroke={fabric.outline}
            strokeWidth="0.8"
          />
          <rect
            x="236"
            y="60"
            width="28"
            height="8"
            rx="1"
            fill={fabric.isLight ? '#E5E7EB' : '#0F172A'}
            opacity="0.85"
          />
          <line
            x1="242"
            y1="64"
            x2="258"
            y2="64"
            stroke={fabric.isLight ? '#6B7280' : '#CBD5E1'}
            strokeWidth="0.9"
            opacity="0.7"
          />

          {/* Two-Button Centre Placket */}
          <rect
            x="239"
            y="84"
            width="22"
            height="72"
            rx="2"
            fill={fabric.rib}
            stroke={fabric.seam}
            strokeWidth="0.9"
          />
          <line
            x1="250"
            y1="85"
            x2="250"
            y2="155"
            stroke={fabric.shadow}
            strokeWidth="0.9"
            opacity="0.7"
          />
          {/* Placket Buttons */}
          <circle
            cx="250"
            cy="108"
            r="4.2"
            fill={fabric.button}
            stroke={fabric.seam}
            strokeWidth="0.9"
          />
          <circle cx="248.8" cy="107.2" r="0.7" fill={fabric.seam} />
          <circle cx="251.2" cy="108.8" r="0.7" fill={fabric.seam} />
          <circle
            cx="250"
            cy="132"
            r="4.2"
            fill={fabric.button}
            stroke={fabric.seam}
            strokeWidth="0.9"
          />
          <circle cx="248.8" cy="131.2" r="0.7" fill={fabric.seam} />
          <circle cx="251.2" cy="132.8" r="0.7" fill={fabric.seam} />

          {/* Folded Rib Knit Collar (Left & Right Flaps) */}
          <path
            d="M 196 58
               C 188 64, 184 74, 189 88
               L 234 100
               L 246 84
               C 226 78, 208 70, 196 58 Z"
            fill={fabric.highlight}
            stroke={fabric.outline}
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path
            d="M 304 58
               C 312 64, 316 74, 311 88
               L 266 100
               L 254 84
               C 274 78, 292 70, 304 58 Z"
            fill={fabric.highlight}
            stroke={fabric.outline}
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </g>
      </svg>

      {/* Embroidered Family Crest cleanly placed on left chest (viewer right) */}
      <div
        className="pointer-events-none absolute flex items-center justify-center"
        style={{
          left: '54.4%',
          top: '31.5%',
          width: '10.8%',
          height: '15.5%',
          filter: 'drop-shadow(0 1px 1.2px rgba(0, 0, 0, 0.34))',
        }}
      >
        <CoatOfArmsSvg
          config={embroideryConfig}
          renderMode="color"
          className="h-full w-full object-contain"
        />
      </div>
    </div>
  );
}

function HeritageCapMockup({
  config,
  colorOption = 'heritage-navy',
  uid,
}: {
  config: CoatOfArmsConfig;
  colorOption?: string;
  uid: string;
}) {
  const fabric = CAP_PALETTES[colorOption] ?? CAP_PALETTES['heritage-navy'];
  const embroideryConfig: CoatOfArmsConfig = {
    ...config,
    showMotto: false,
  };

  return (
    <div className="relative aspect-[5/4] w-full overflow-hidden bg-[#F8F9FB] select-none">
      <svg
        viewBox="0 0 500 400"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`${uid}-cap-bg`} cx="50%" cy="42%" r="68%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F1F3F6" />
          </radialGradient>
          <radialGradient id={`${uid}-crown-grad`} cx="42%" cy="28%" r="72%">
            <stop offset="0%" stopColor={fabric.highlight} />
            <stop offset="58%" stopColor={fabric.base} />
            <stop offset="100%" stopColor={fabric.shadow} />
          </radialGradient>
          <linearGradient id={`${uid}-brim-grad`} x1="18%" y1="0%" x2="82%" y2="100%">
            <stop offset="0%" stopColor={fabric.highlight} />
            <stop offset="50%" stopColor={fabric.base} />
            <stop offset="100%" stopColor={fabric.shadow} />
          </linearGradient>
          <pattern id={`${uid}-twill`} width="5" height="5" patternUnits="userSpaceOnUse">
            <path
              d="M -1 5 L 5 -1"
              stroke={fabric.isLight ? '#111827' : '#FFFFFF'}
              strokeWidth="0.6"
              opacity={fabric.isLight ? '0.035' : '0.04'}
            />
          </pattern>
          <filter id={`${uid}-cap-shadow`} x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow dx="0" dy="16" stdDeviation="12" floodColor="#111827" floodOpacity="0.14" />
          </filter>
        </defs>

        <rect x="0" y="0" width="500" height="400" fill={`url(#${uid}-cap-bg)`} />

        {/* Soft Studio Ground Shadow */}
        <ellipse cx="250" cy="322" rx="146" ry="16" fill="#111827" opacity="0.075" />

        <g filter={`url(#${uid}-cap-shadow)`}>
          {/* Top Fabric Squatchee Button */}
          <ellipse
            cx="250"
            cy="79"
            rx="12"
            ry="5.5"
            fill={fabric.button}
            stroke={fabric.outline}
            strokeWidth="1"
          />

          {/* Structured 6-Panel Crown Dome */}
          <path
            d="M 122 232
               C 122 142, 174 82, 250 82
               C 326 82, 378 142, 378 232
               C 340 218, 160 218, 122 232 Z"
            fill={`url(#${uid}-crown-grad)`}
            stroke={fabric.outline}
            strokeWidth="1.2"
          />
          {/* Brushed Cotton Twill Texture on Crown */}
          <path
            d="M 122 232
               C 122 142, 174 82, 250 82
               C 326 82, 378 142, 378 232
               C 340 218, 160 218, 122 232 Z"
            fill={`url(#${uid}-twill)`}
          />

          {/* Authentic 6-Panel Seam Curves */}
          <path
            d="M 250 84 L 250 220"
            fill="none"
            stroke={fabric.seam}
            strokeWidth="1"
            opacity="0.55"
          />
          <path
            d="M 244 84 C 194 114, 166 168, 162 224"
            fill="none"
            stroke={fabric.seam}
            strokeWidth="1"
            opacity="0.7"
          />
          <path
            d="M 256 84 C 306 114, 334 168, 338 224"
            fill="none"
            stroke={fabric.seam}
            strokeWidth="1"
            opacity="0.7"
          />

          {/* Subtle Embroidered Side Eyelets */}
          <circle
            cx="154"
            cy="158"
            r="3.2"
            fill={fabric.shadow}
            stroke={fabric.seam}
            strokeWidth="1.1"
          />
          <circle
            cx="346"
            cy="158"
            r="3.2"
            fill={fabric.shadow}
            stroke={fabric.seam}
            strokeWidth="1.1"
          />
          <circle
            cx="210"
            cy="112"
            r="2.8"
            fill={fabric.shadow}
            stroke={fabric.seam}
            strokeWidth="1"
            opacity="0.8"
          />
          <circle
            cx="290"
            cy="112"
            r="2.8"
            fill={fabric.shadow}
            stroke={fabric.seam}
            strokeWidth="1"
            opacity="0.8"
          />

          {/* Under-Brim Shadow Lip */}
          <path
            d="M 102 266
               C 162 316, 338 316, 398 266
               C 350 288, 150 288, 102 266 Z"
            fill={fabric.shadow}
            stroke={fabric.outline}
            strokeWidth="0.8"
          />

          {/* Curved Pre-Bent Heritage Brim (Visor) */}
          <path
            d="M 122 232
               C 162 214, 338 214, 378 232
               C 394 242, 404 256, 398 266
               C 338 302, 162 302, 102 266
               C 96 256, 106 242, 122 232 Z"
            fill={`url(#${uid}-brim-grad)`}
            stroke={fabric.outline}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M 122 232
               C 162 214, 338 214, 378 232
               C 394 242, 404 256, 398 266
               C 338 302, 162 302, 102 266
               C 96 256, 106 242, 122 232 Z"
            fill={`url(#${uid}-twill)`}
          />

          {/* Concentric Visor Topstitching Lines */}
          <path
            d="M 114 261 C 170 293, 330 293, 386 261"
            fill="none"
            stroke={fabric.seam}
            strokeWidth="0.9"
            strokeDasharray="2.4 2"
            opacity="0.72"
          />
          <path
            d="M 122 252 C 174 281, 326 281, 378 252"
            fill="none"
            stroke={fabric.seam}
            strokeWidth="0.85"
            strokeDasharray="2.4 2"
            opacity="0.62"
          />
          <path
            d="M 130 243 C 178 269, 322 269, 370 243"
            fill="none"
            stroke={fabric.seam}
            strokeWidth="0.8"
            strokeDasharray="2.4 2"
            opacity="0.52"
          />
        </g>
      </svg>

      {/* Embroidered Family Crest centered cleanly on the front crown */}
      <div
        className="pointer-events-none absolute flex items-center justify-center"
        style={{
          left: '42.4%',
          top: '30.5%',
          width: '15.2%',
          height: '21.8%',
          filter: 'drop-shadow(0 1.2px 1.5px rgba(0, 0, 0, 0.36))',
        }}
      >
        <CoatOfArmsSvg
          config={embroideryConfig}
          renderMode="color"
          className="h-full w-full object-contain"
        />
      </div>
    </div>
  );
}

function LetterpressStationeryMockup({
  config,
  finishOption = 'full-colour',
  uid,
}: {
  config: CoatOfArmsConfig;
  finishOption?: string;
  uid: string;
}) {
  const renderMode = resolveStationeryRenderMode(finishOption);
  const familyName = (config.familyName?.trim() || 'ARMORIAL').toUpperCase();
  const accentColor =
    renderMode === 'seal-gold'
      ? '#B68A1B'
      : renderMode === 'seal-ink'
        ? '#1C1E21'
        : '#264B96';

  return (
    <div className="relative aspect-[5/4] w-full overflow-hidden bg-[#F3F4F6] select-none">
      <svg
        viewBox="0 0 500 400"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-stone-desk`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5F6F8" />
            <stop offset="100%" stopColor="#EAECEF" />
          </linearGradient>
          <filter id={`${uid}-paper-shadow`} x="-15%" y="-15%" width="140%" height="140%">
            <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#111827" floodOpacity="0.1" />
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#111827" floodOpacity="0.06" />
          </filter>
          <filter id={`${uid}-card-shadow`} x="-15%" y="-15%" width="140%" height="140%">
            <feDropShadow dx="0" dy="10" stdDeviation="9" floodColor="#111827" floodOpacity="0.12" />
          </filter>
        </defs>

        {/* Light Stone Flatlay Studio Surface */}
        <rect x="0" y="0" width="500" height="400" fill={`url(#${uid}-stone-desk)`} />

        {/* 1. Cotton A4 Letterhead Sheet (Left) */}
        <g filter={`url(#${uid}-paper-shadow)`}>
          <rect
            x="64"
            y="34"
            width="224"
            height="324"
            rx="1.5"
            fill="#FFFDF9"
            stroke="#E5E3DC"
            strokeWidth="1"
          />
        </g>

        {/* Letterhead Engraved Name & Rule */}
        <text
          x="176"
          y="130"
          textAnchor="middle"
          fill="#111827"
          fontSize="8.5"
          fontWeight="600"
          letterSpacing="0.22em"
          fontFamily="var(--font-serif), 'Newsreader', Georgia, serif"
        >
          {familyName.slice(0, 22)}
        </text>
        <line
          x1="144"
          y1="138"
          x2="208"
          y2="138"
          stroke={accentColor}
          strokeWidth="0.9"
          opacity="0.7"
        />

        {/* Subtle Editorial Letter Body Lines */}
        <g stroke="#D9DCE2" strokeWidth="1.2" strokeLinecap="round" opacity="0.85">
          <line x1="94" y1="168" x2="152" y2="168" />
          <line x1="94" y1="186" x2="254" y2="186" />
          <line x1="94" y1="199" x2="258" y2="199" />
          <line x1="94" y1="212" x2="246" y2="212" />
          <line x1="94" y1="225" x2="220" y2="225" />

          <line x1="94" y1="248" x2="256" y2="248" />
          <line x1="94" y1="261" x2="248" y2="261" />
          <line x1="94" y1="274" x2="230" y2="274" />

          <line x1="94" y1="300" x2="146" y2="300" />
        </g>

        {/* Quiet archival footer line */}
        <line x1="94" y1="334" x2="258" y2="334" stroke="#EAECEF" strokeWidth="0.8" />
        <text
          x="176"
          y="346"
          textAnchor="middle"
          fill="#9CA3AF"
          fontSize="5.2"
          letterSpacing="0.18em"
          fontFamily="var(--font-sans), Inter, sans-serif"
        >
          350GSM COTTON ARCHIVAL PAPER
        </text>

        {/* 2. Matching Lined Envelope (Bottom Right) */}
        <g transform="translate(342, 276) rotate(2.5) translate(-342, -276)" filter={`url(#${uid}-paper-shadow)`}>
          <rect
            x="248"
            y="212"
            width="188"
            height="128"
            rx="1.5"
            fill="#FAF9F5"
            stroke="#DFDCD4"
            strokeWidth="1"
          />
          {/* Subtle Royal Cobalt Envelope Liner Peek */}
          <polygon
            points="252,214 432,214 342,272"
            fill={renderMode === 'seal-gold' ? '#172540' : renderMode === 'seal-ink' ? '#2C3036' : '#264B96'}
            opacity="0.12"
          />
          {/* Crisp Envelope Flap Lines */}
          <polyline
            points="248,212 342,276 436,212"
            fill="#FFFDF9"
            stroke="#D6D3CB"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <line x1="248" y1="340" x2="314" y2="262" stroke="#E8E6DF" strokeWidth="0.9" />
          <line x1="436" y1="340" x2="370" y2="262" stroke="#E8E6DF" strokeWidth="0.9" />
          {/* Wax / Foil Medallion Seal Dot at Flap Tip */}
          <circle
            cx="342"
            cy="276"
            r="9.5"
            fill={accentColor}
            stroke="#FFFFFF"
            strokeWidth="1.2"
          />
          <circle
            cx="342"
            cy="276"
            r="6.2"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="0.6"
            opacity="0.7"
          />
        </g>

        {/* 3. Heavyweight Correspondence Card (Upper Right, overlapping letterhead edge) */}
        <g transform="translate(344, 134) rotate(-2) translate(-344, -134)" filter={`url(#${uid}-card-shadow)`}>
          <rect
            x="262"
            y="76"
            width="168"
            height="114"
            rx="1.5"
            fill="#FFFFFF"
            stroke="#E2E5EC"
            strokeWidth="1"
          />
          <rect
            x="268"
            y="82"
            width="156"
            height="102"
            fill="none"
            stroke="#F0F1F4"
            strokeWidth="0.8"
          />
          <text
            x="346"
            y="162"
            textAnchor="middle"
            fill="#111827"
            fontSize="7"
            fontWeight="600"
            letterSpacing="0.2em"
            fontFamily="var(--font-serif), 'Newsreader', Georgia, serif"
          >
            {familyName.slice(0, 18)}
          </text>
          <line
            x1="322"
            y1="170"
            x2="370"
            y2="170"
            stroke={accentColor}
            strokeWidth="0.75"
            opacity="0.6"
          />
        </g>
      </svg>

      {/* Live CoatOfArmsSvg on A4 Letterhead Header */}
      <div
        className="pointer-events-none absolute flex items-center justify-center"
        style={{
          left: '28.2%',
          top: '12.2%',
          width: '14%',
          height: '17.2%',
        }}
      >
        <CoatOfArmsSvg
          config={{ ...config, showMotto: false }}
          renderMode={renderMode}
          className="h-full w-full object-contain"
        />
      </div>

      {/* Live CoatOfArmsSvg on Overlapping Correspondence Card */}
      <div
        className="pointer-events-none absolute flex items-center justify-center -rotate-2"
        style={{
          left: '63.6%',
          top: '22.4%',
          width: '11.4%',
          height: '14.5%',
        }}
      >
        <CoatOfArmsSvg
          config={{ ...config, showMotto: false }}
          renderMode={renderMode}
          className="h-full w-full object-contain"
        />
      </div>
    </div>
  );
}

function DigitalDossierMockup({
  config,
  uid,
}: {
  config: CoatOfArmsConfig;
  uid: string;
}) {
  const familyName = (config.familyName?.trim() || 'ARMORIAL').toUpperCase();

  return (
    <div className="relative aspect-[5/4] w-full overflow-hidden bg-[#F8F9FB] select-none">
      <svg
        viewBox="0 0 500 400"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`${uid}-dig-bg`} cx="50%" cy="35%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F0F2F6" />
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="500" height="400" fill={`url(#${uid}-dig-bg)`} />
      </svg>

      {/* Left Back Card: Copperplate Engraving (seal-ink) */}
      <div
        className="absolute flex flex-col items-center justify-between rounded-[4px] border border-[#E5E7EB] bg-[#FCFBF7] p-2.5 shadow-sm"
        style={{
          left: '11%',
          top: '19%',
          width: '30%',
          height: '58%',
          transform: 'rotate(-6deg)',
        }}
      >
        <span className="text-[7px] font-medium tracking-[0.14em] text-[#6B7280] uppercase">
          Engraving
        </span>
        <div className="my-auto h-[68%] w-full px-1">
          <CoatOfArmsSvg
            config={config}
            renderMode="seal-ink"
            className="h-full w-full object-contain"
          />
        </div>
        <span className="font-mono text-[6.5px] tracking-[0.12em] text-[#6B7280] uppercase">
          SVG · EPS
        </span>
      </div>

      {/* Right Back Card: Gold Signet Medallion (seal-gold) */}
      <div
        className="absolute flex flex-col items-center justify-between rounded-[4px] border border-[#243046] bg-[#131A26] p-2.5 shadow-md"
        style={{
          right: '11%',
          top: '19%',
          width: '30%',
          height: '58%',
          transform: 'rotate(6deg)',
        }}
      >
        <span className="text-[7px] font-medium tracking-[0.14em] text-[#D4A72C] uppercase">
          Gold Signet
        </span>
        <div className="my-auto h-[68%] w-full px-1">
          <CoatOfArmsSvg
            config={config}
            renderMode="seal-gold"
            className="h-full w-full object-contain"
          />
        </div>
        <span className="font-mono text-[6.5px] tracking-[0.12em] text-[#9CA3AF] uppercase">
          4K PNG · SEAL
        </span>
      </div>

      {/* Center Hero Card: Full-Colour Master Archive + Dossier */}
      <div
        className="absolute flex flex-col items-center justify-between rounded-[4px] border border-[#D8DCE3] bg-white px-3.5 py-3 shadow-lg"
        style={{
          left: '31%',
          top: '11%',
          width: '38%',
          height: '76%',
        }}
      >
        <div className="flex w-full items-center justify-between border-b border-[#E5E7EB] pb-1.5">
          <span className="text-[7px] font-semibold tracking-[0.16em] text-[#264B96] uppercase">
            Wapendossier
          </span>
          <span className="font-mono text-[6.5px] text-[#6B7280]">A4 PDF</span>
        </div>

        <div className="my-1.5 flex h-[60%] w-full items-center justify-center">
          <CoatOfArmsSvg
            config={config}
            renderMode="color"
            className="h-full w-full object-contain"
          />
        </div>

        <div className="w-full border-t border-[#E5E7EB] pt-1.5 text-center">
          <p className="truncate font-serif text-[9px] font-semibold tracking-[0.14em] text-[#111827] uppercase">
            {familyName}
          </p>
          <p className="mt-0.5 font-mono text-[6.5px] tracking-[0.1em] text-[#6B7280] uppercase">
            SVG · 4K PNG · 7-SECTION PDF
          </p>
        </div>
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
  const rawUid = useId();
  const uid = `pm-${rawUid.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <div className={cn('w-full overflow-hidden', className)}>
      {productId === 'framed-poster' && (
        <FramedPosterMockup
          config={config}
          frameOption={frameOption}
          illustratedImageUrl={illustratedImageUrl}
          uid={uid}
        />
      )}
      {productId === 'heritage-polo' && (
        <HeritagePoloMockup
          config={config}
          colorOption={colorOption}
          uid={uid}
        />
      )}
      {productId === 'heritage-cap' && (
        <HeritageCapMockup
          config={config}
          colorOption={colorOption}
          uid={uid}
        />
      )}
      {productId === 'letterpress-stationery' && (
        <LetterpressStationeryMockup
          config={config}
          finishOption={finishOption}
          uid={uid}
        />
      )}
      {productId === 'digital-dossier' && (
        <DigitalDossierMockup config={config} uid={uid} />
      )}
    </div>
  );
}
