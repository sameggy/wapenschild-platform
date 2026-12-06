import type { RenderMode } from '@/types/heraldry';

export type ProductId =
  | 'digital-dossier'
  | 'framed-poster'
  | 'heritage-polo'
  | 'heritage-cap'
  | 'letterpress-stationery';

export type FulfillmentType =
  | 'digital'
  | 'printful-print'
  | 'printful-embroidery'
  | 'atelier-print';

export type ProductCategory = 'digital' | 'prints' | 'apparel' | 'stationery';

export type ShopLocale = 'en' | 'nl';

export interface LocalizedText {
  en: string;
  nl: string;
}

export interface ProductOptionChoice {
  id: string;
  label: LocalizedText;
  /** Primary swatch hex for colors, frame wood/metal, or ink tones */
  hex?: string;
  /** Optional secondary border/highlight swatch hex */
  secondaryHex?: string;
  /** Maps stationery finish to live CoatOfArmsSvg renderMode */
  renderMode?: RenderMode;
}

export type OptionGroupKey = 'size' | 'frame' | 'color' | 'finish';

export interface ProductOptionGroup {
  key: OptionGroupKey;
  label: LocalizedText;
  choices: ProductOptionChoice[];
  defaultChoiceId: string;
}

export interface ProductSpec {
  label: LocalizedText;
  value: LocalizedText;
}

export interface Product {
  id: ProductId;
  category: ProductCategory;
  priceCents: number;
  currency: 'EUR';
  fulfillmentType: FulfillmentType;
  fulfillmentPartner: string;
  productionDays: LocalizedText;
  shippingWeightGrams: number;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  craftNote: LocalizedText;
  specs: ProductSpec[];
  optionGroups: ProductOptionGroup[];
  featured?: boolean;
}

export const PRODUCTS: Product[] = [
  {
    id: 'framed-poster',
    category: 'prints',
    priceCents: 11900,
    currency: 'EUR',
    fulfillmentType: 'printful-print',
    fulfillmentPartner: 'Printful / Gelato Museum Framing',
    productionDays: {
      en: '4–6 business days',
      nl: '4–6 werkdagen',
    },
    shippingWeightGrams: 1650,
    featured: true,
    title: {
      en: 'Framed Archival Print',
      nl: 'Ingelijste Museum-Poster',
    },
    subtitle: {
      en: 'Giclée pigment print on 310gsm cotton rag, bespoke gallery frame',
      nl: 'Giclée pigmentdruk op 310g katoenpapier, handgemaakte galerielijst',
    },
    description: {
      en: 'Your family coat of arms reproduced at archival museum resolution on acid-free Hahnemühle cotton paper, set behind anti-reflective glass with a bevel-cut museum mat and engraved family inscription.',
      nl: 'Uw familiewapen gedrukt op zuurvrij Hahnemühle-katoenpapier in museumkwaliteit, gevat achter ontspiegeld glas met een verdiept passe-partout en subtiele familievermelding.',
    },
    craftNote: {
      en: '12-colour archival pigment inks rated 100+ years lightfastness. Solid sustainably sourced timber frame, ready to hang.',
      nl: '12-kleuren archiefpigmentinkt met 100+ jaar lichtechtheid. Massief houten lijst uit duurzaam bosbeheer, direct ophangklaar.',
    },
    specs: [
      {
        label: { en: 'Paper', nl: 'Papier' },
        value: {
          en: '310gsm acid-free cotton rag',
          nl: '310g zuurvrij katoenpapier',
        },
      },
      {
        label: { en: 'Glazing', nl: 'Glas' },
        value: {
          en: 'Museum acrylic, UV-filtering',
          nl: 'Museumglas, UV-werend',
        },
      },
      {
        label: { en: 'Matting', nl: 'Passe-partout' },
        value: {
          en: 'Archival off-white 4-ply bevel',
          nl: 'Zuurvrij gebroken wit, 4-laags',
        },
      },
    ],
    optionGroups: [
      {
        key: 'frame',
        label: { en: 'Frame', nl: 'Lijst' },
        defaultChoiceId: 'natural-oak',
        choices: [
          {
            id: 'natural-oak',
            label: { en: 'Natural Oak', nl: 'Natuur Eik' },
            hex: '#B78B56',
            secondaryHex: '#936D3E',
          },
          {
            id: 'matte-black',
            label: { en: 'Matte Black', nl: 'Mat Zwart' },
            hex: '#1C1E21',
            secondaryHex: '#0F1114',
          },
          {
            id: 'warm-walnut',
            label: { en: 'Warm Walnut', nl: 'Warm Notelaar' },
            hex: '#5A3B26',
            secondaryHex: '#3E2718',
          },
        ],
      },
      {
        key: 'size',
        label: { en: 'Dimensions', nl: 'Formaat' },
        defaultChoiceId: 'a3',
        choices: [
          {
            id: 'a3',
            label: { en: 'A3 (30×42 cm)', nl: 'A3 (30×42 cm)' },
          },
          {
            id: 'gallery',
            label: { en: 'Gallery (50×70 cm)', nl: 'Galerie (50×70 cm)' },
          },
        ],
      },
    ],
  },
  {
    id: 'heritage-polo',
    category: 'apparel',
    priceCents: 8900,
    currency: 'EUR',
    fulfillmentType: 'printful-embroidery',
    fulfillmentPartner: 'Printful Precision Embroidery',
    productionDays: {
      en: '5–7 business days',
      nl: '5–7 werkdagen',
    },
    shippingWeightGrams: 340,
    featured: true,
    title: {
      en: 'Embroidered Heritage Polo',
      nl: 'Geborduurde Erfgoed-Polo',
    },
    subtitle: {
      en: 'Combed organic cotton piqué with high-density chest embroidery',
      nl: 'Gekamd biologisch katoenpiqué met verfijnd borstborduurwerk',
    },
    description: {
      en: 'Tailored European-cut 230gsm organic piqué polo featuring your bespoke family crest embroidered directly onto the left chest using fine-gauge satin stitch threadwork.',
      nl: 'Verfijnde Europese snit in 230g biologisch katoenpiqué, met uw eigen familiewapen in hoge steekdichtheid op de linkerborst geborduurd.',
    },
    craftNote: {
      en: 'Custom digitized embroidery file calibrated to your shield tinctures (6,500–9,000 stitches). Mother-of-pearl style tonal buttons.',
      nl: 'Op maat gedigitaliseerd borduurpatroon afgestemd op uw wapenkleuren (6.500–9.000 steken). Ton-sur-ton knopen.',
    },
    specs: [
      {
        label: { en: 'Fabric', nl: 'Stof' },
        value: {
          en: '100% organic cotton piqué, 230gsm',
          nl: '100% biologisch katoenpiqué, 230g',
        },
      },
      {
        label: { en: 'Embroidery', nl: 'Borduurwerk' },
        value: {
          en: 'Left chest, 5.5 cm precision crest',
          nl: 'Linkerborst, 5,5 cm precisiewapen',
        },
      },
      {
        label: { en: 'Fit', nl: 'Pasvorm' },
        value: {
          en: 'Tailored unisex European cut',
          nl: 'Verfijnde Europese snit',
        },
      },
    ],
    optionGroups: [
      {
        key: 'color',
        label: { en: 'Colour', nl: 'Kleur' },
        defaultChoiceId: 'heritage-navy',
        choices: [
          {
            id: 'heritage-navy',
            label: { en: 'Heritage Navy', nl: 'Erfgoed Marine' },
            hex: '#1B2A4A',
            secondaryHex: '#121D35',
          },
          {
            id: 'archival-white',
            label: { en: 'Archival White', nl: 'Archief Wit' },
            hex: '#F9FAFB',
            secondaryHex: '#E5E7EB',
          },
          {
            id: 'forest-green',
            label: { en: 'Forest Green', nl: 'Bosgroen' },
            hex: '#1E3F32',
            secondaryHex: '#132B21',
          },
        ],
      },
      {
        key: 'size',
        label: { en: 'Size', nl: 'Maat' },
        defaultChoiceId: 'm',
        choices: [
          { id: 's', label: { en: 'S', nl: 'S' } },
          { id: 'm', label: { en: 'M', nl: 'M' } },
          { id: 'l', label: { en: 'L', nl: 'L' } },
          { id: 'xl', label: { en: 'XL', nl: 'XL' } },
          { id: 'xxl', label: { en: 'XXL', nl: 'XXL' } },
        ],
      },
    ],
  },
  {
    id: 'heritage-cap',
    category: 'apparel',
    priceCents: 4900,
    currency: 'EUR',
    fulfillmentType: 'printful-embroidery',
    fulfillmentPartner: 'Printful Precision Embroidery',
    productionDays: {
      en: '4–6 business days',
      nl: '4–6 werkdagen',
    },
    shippingWeightGrams: 160,
    featured: true,
    title: {
      en: 'Embroidered Heritage Cap',
      nl: 'Geborduurde Katoenen Pet',
    },
    subtitle: {
      en: 'Brushed cotton twill 6-panel cap with antique brass clasp',
      nl: 'Zesdelige geborstelde katoenen twill-pet met messing gesp',
    },
    description: {
      en: 'A low-profile structured six-panel cap crafted from heavy brushed cotton twill, finished with your embroidered coat of arms centered cleanly on the front crown and an adjustable antique brass closure.',
      nl: 'Een ingetogen zesdelige pet van stevige geborstelde katoenen twill, afgewerkt met uw geborduurde familiewapen op het voorpand en een verstelbare antiek-messing sluiting.',
    },
    craftNote: {
      en: '3D-stabilized flat embroidery ensures crisp shield contours and fine heraldic details at 5 cm scale.',
      nl: 'Gestabiliseerd fijn borduurwerk garandeert scherpe schildcontouren en heraldische details op 5 cm formaat.',
    },
    specs: [
      {
        label: { en: 'Material', nl: 'Materiaal' },
        value: {
          en: '100% brushed cotton twill',
          nl: '100% geborstelde katoenen twill',
        },
      },
      {
        label: { en: 'Closure', nl: 'Sluiting' },
        value: {
          en: 'One Size, antique brass buckle',
          nl: 'Eén maat, antiek messing gesp',
        },
      },
      {
        label: { en: 'Crown', nl: 'Pasvorm' },
        value: {
          en: 'Classic 6-panel low profile',
          nl: 'Klassiek 6-panel laag profiel',
        },
      },
    ],
    optionGroups: [
      {
        key: 'color',
        label: { en: 'Colour', nl: 'Kleur' },
        defaultChoiceId: 'heritage-navy',
        choices: [
          {
            id: 'heritage-navy',
            label: { en: 'Heritage Navy', nl: 'Erfgoed Marine' },
            hex: '#1B2A4A',
            secondaryHex: '#121D35',
          },
          {
            id: 'warm-stone',
            label: { en: 'Warm Stone', nl: 'Warm Zand' },
            hex: '#DDD5C7',
            secondaryHex: '#C2B7A5',
          },
          {
            id: 'charcoal',
            label: { en: 'Charcoal', nl: 'Antraciet' },
            hex: '#2C3036',
            secondaryHex: '#1D2025',
          },
        ],
      },
      {
        key: 'size',
        label: { en: 'Sizing', nl: 'Maat' },
        defaultChoiceId: 'one-size',
        choices: [
          {
            id: 'one-size',
            label: {
              en: 'One Size (Adjustable Brass Clasp)',
              nl: 'Eén Maat (Verstelbare Messing Gesp)',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'letterpress-stationery',
    category: 'stationery',
    priceCents: 6900,
    currency: 'EUR',
    fulfillmentType: 'atelier-print',
    fulfillmentPartner: 'Armorial European Paper Atelier',
    productionDays: {
      en: '5–8 business days',
      nl: '5–8 werkdagen',
    },
    shippingWeightGrams: 720,
    featured: true,
    title: {
      en: 'Archival Stationery & Letterhead Set',
      nl: 'Persoonlijk Briefpapier & Zegelset',
    },
    subtitle: {
      en: '50 sheets 350gsm cotton paper, correspondence cards & lined envelopes',
      nl: '50 vel 350g katoenpapier, correspondentiekaarten & gevoerde enveloppen',
    },
    description: {
      en: 'Presented in a linen archival box: bespoke A4 writing sheets, heavyweight correspondence cards, and matching gummed envelopes crowned with your family crest in full colour, copperplate engraving, or gold signet.',
      nl: 'Geleverd in een linnen archiefdoos: persoonlijk A4-briefpapier, zware correspondentiekaarten en bijpassende enveloppen bekroond met uw familiewapen in volkleur, kopergravure of goudzegel.',
    },
    craftNote: {
      en: 'Milled European cotton stock with subtle deckled feel, suitable for fountain pen ink without feathering.',
      nl: 'Europees katoenpapier met verfijnde structuur, uitermate geschikt voor vulpeninkt zonder doorbloeden.',
    },
    specs: [
      {
        label: { en: 'Contents', nl: 'Inhoud' },
        value: {
          en: '50 A4 sheets + 25 cards + 50 envelopes',
          nl: '50 vel A4 + 25 kaarten + 50 enveloppen',
        },
      },
      {
        label: { en: 'Paper Weight', nl: 'Papiergewicht' },
        value: {
          en: '350gsm cotton cards, 120gsm letterhead',
          nl: '350g katoenkaarten, 120g briefpapier',
        },
      },
      {
        label: { en: 'Presentation', nl: 'Verpakking' },
        value: {
          en: 'Archival slate keepsake box',
          nl: 'Linnen bewaardoos in archiefgrijs',
        },
      },
    ],
    optionGroups: [
      {
        key: 'finish',
        label: { en: 'Crest Finish', nl: 'Afwerking' },
        defaultChoiceId: 'full-colour',
        choices: [
          {
            id: 'full-colour',
            label: { en: 'Full Colour Crest', nl: 'Volkleur Wapen' },
            hex: '#264B96',
            renderMode: 'color',
          },
          {
            id: 'copperplate-engraving',
            label: { en: 'Copperplate Engraving', nl: 'Kopergravure' },
            hex: '#1C1E21',
            renderMode: 'seal-ink',
          },
          {
            id: 'gold-signet',
            label: { en: 'Gold Signet', nl: 'Goudzegel' },
            hex: '#D4A72C',
            renderMode: 'seal-gold',
          },
        ],
      },
    ],
  },
  {
    id: 'digital-dossier',
    category: 'digital',
    priceCents: 3900,
    currency: 'EUR',
    fulfillmentType: 'digital',
    fulfillmentPartner: 'Instant Armorial Digital Delivery',
    productionDays: {
      en: 'Instant delivery',
      nl: 'Direct beschikbaar',
    },
    shippingWeightGrams: 0,
    featured: false,
    title: {
      en: 'Digital Armorial Dossier & Vector Pack',
      nl: 'Digitaal Wapendossier & Vectorpakket',
    },
    subtitle: {
      en: 'Master SVG vectors, 4K PNGs, Gold Signet & Copperplate, A4 Certificate + 7-Section PDF',
      nl: 'Master SVG-vectoren, 4K PNG’s, Goudzegel & Gravure, A4 Wapenbrief + 7-delig Dossier PDF',
    },
    description: {
      en: 'The complete master production archive of your coat of arms: infinitely scalable SVG vectors for engravers and jewellers, 4K transparent PNGs across all three styles, the formal A4 certificate, and the full 7-section Armorial Dossier.',
      nl: 'Het volledige digitale productiearchief van uw familiewapen: schaalbare SVG-vectoren voor graveurs en drukkerijen, 4K transparante PNG’s in alle drie uitvoeringen, de A4 Wapenbrief en het 7-delige Wapendossier.',
    },
    craftNote: {
      en: 'Print-ready CMYK & RGB specifications, heraldic blazon text, and unlimited personal family usage rights.',
      nl: 'Drukklare specificaties, officiële Nederlandse en Engelse blazoenering, en onbeperkt persoonlijk familiegebruik.',
    },
    specs: [
      {
        label: { en: 'Vector Files', nl: 'Vectorbestanden' },
        value: {
          en: 'SVG (Full Colour, Gold Signet, Engraving)',
          nl: 'SVG (Volkleur, Goudzegel, Kopergravure)',
        },
      },
      {
        label: { en: 'High-Res Raster', nl: 'Hoge resolutie' },
        value: {
          en: '4000px transparent PNG & print files',
          nl: '4000px transparante PNG & drukbestanden',
        },
      },
      {
        label: { en: 'Publications', nl: 'Documenten' },
        value: {
          en: 'A4 Certificate + 7-section Dossier PDF',
          nl: 'A4 Wapenbrief + 7-delig Wapendossier PDF',
        },
      },
    ],
    optionGroups: [
      {
        key: 'finish',
        label: { en: 'Archive Edition', nl: 'Editie' },
        defaultChoiceId: 'complete-archive',
        choices: [
          {
            id: 'complete-archive',
            label: {
              en: 'Complete Master Pack (SVG + 4K PNG + PDF)',
              nl: 'Volledig Masterpakket (SVG + 4K PNG + PDF)',
            },
          },
        ],
      },
    ],
  },
];

export const PRODUCTS_BY_ID: Record<ProductId, Product> = PRODUCTS.reduce(
  (acc, product) => {
    acc[product.id] = product;
    return acc;
  },
  {} as Record<ProductId, Product>
);

/**
 * Catalog prices in euro cents. These are the only prices Checkout may charge.
 * Edit them here — the browser total is never trusted.
 * Amounts are VAT-inclusive; the rate lives in `src/lib/commerce/pricing.ts`.
 */
export const CANONICAL_PRODUCT_PRICES_CENTS: Record<ProductId, number> = {
  'digital-dossier': 3900,
  'framed-poster': 11900,
  'heritage-polo': 8900,
  'heritage-cap': 4900,
  'letterpress-stationery': 6900,
};

/** Free tracked shipping once the goods subtotal reaches this amount (cents). */
export const FREE_SHIPPING_THRESHOLD_CENTS = 15000;

/**
 * Destination rates in euro cents (VAT-inclusive), before the free-shipping threshold.
 * BE is the default zone. Edit these three numbers to change what customers pay.
 */
export type ShippingZone = 'BE' | 'NL' | 'EU';

export const SHIPPING_RATE_CENTS: Record<ShippingZone, number> = {
  BE: 900,
  NL: 1200,
  EU: 1800,
};

/** Kept for callers that still want the historical Belgium flat rate. */
export const STANDARD_SHIPPING_CENTS = SHIPPING_RATE_CENTS.BE;

export const SHIPPING_ZONE_LABEL: Record<ShippingZone, { nl: string; en: string }> = {
  BE: { nl: 'België', en: 'Belgium' },
  NL: { nl: 'Nederland', en: 'Netherlands' },
  EU: { nl: 'Europese Unie', en: 'European Union' },
};

export function getProductById(id: string): Product | undefined {
  return PRODUCTS_BY_ID[id as ProductId];
}

export function getDefaultOptionsForProduct(
  product: Product
): Record<string, string> {
  const defaults: Record<string, string> = {};
  for (const group of product.optionGroups) {
    defaults[group.key] = group.defaultChoiceId;
  }
  return defaults;
}

export function getOptionChoice(
  product: Product,
  groupKey: OptionGroupKey,
  choiceId?: string
): ProductOptionChoice | undefined {
  const group = product.optionGroups.find((g) => g.key === groupKey);
  if (!group) return undefined;
  return (
    group.choices.find((c) => c.id === choiceId) ??
    group.choices.find((c) => c.id === group.defaultChoiceId) ??
    group.choices[0]
  );
}

export function buildVariantLabel(
  product: Product,
  selectedOptions: Record<string, string>,
  locale: ShopLocale = 'en'
): string {
  const parts: string[] = [];
  for (const group of product.optionGroups) {
    const chosenId = selectedOptions[group.key] ?? group.defaultChoiceId;
    const choice =
      group.choices.find((c) => c.id === chosenId) ?? group.choices[0];
    if (choice) {
      parts.push(choice.label[locale]);
    }
  }
  return parts.join(' · ');
}

export function formatPriceEur(
  cents: number,
  locale: ShopLocale = 'en'
): string {
  const euros = cents / 100;
  const hasRemainder = cents % 100 !== 0;
  if (locale === 'nl') {
    const formatted = hasRemainder
      ? euros.toFixed(2).replace('.', ',')
      : String(Math.round(euros));
    return `€${formatted}`;
  }
  const formatted = hasRemainder ? euros.toFixed(2) : String(Math.round(euros));
  return `€${formatted}`;
}

export function isPhysicalProduct(productId: ProductId): boolean {
  const product = getProductById(productId);
  return Boolean(product && product.fulfillmentType !== 'digital');
}

export function calculateShippingCents(
  items: Array<{ productId: ProductId; quantity: number }>,
  subtotalCents: number,
  zone: ShippingZone = 'BE'
): number {
  if (items.length === 0) return 0;
  const hasPhysical = items.some((item) => isPhysicalProduct(item.productId));
  if (!hasPhysical) return 0;
  if (subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS) return 0;
  return SHIPPING_RATE_CENTS[zone] ?? SHIPPING_RATE_CENTS.BE;
}
