import type { TinctureId, TinctureInfo, TinctureKind } from '@/types/heraldry';

export const TINCTURES: TinctureInfo[] = [
  {
    id: 'azuur',
    name: 'Azuur',
    heraldicName: 'azuur',
    commonName: 'Blauw',
    frenchName: 'Azur',
    englishName: 'Azure',
    kind: 'colour',
    hex: '#264B96',
    strokeHex: '#183269',
    contrastTextHex: '#FFFFFF',
    shortMeaning: 'Trouw, bezonnen wijsheid & verbondenheid',
    symbolism:
      'Azuur (blauw) verbeeldt onwankelbare trouw, bezonnen wijsheid, waarachtigheid en een diepe, rustige verbondenheid doorheen de generaties.',
    associatedValue: 'standvastigheid',
    virtues: [
      'Trouw en duurzame betrouwbaarheid',
      'Bezonnen wijsheid en helder oordeel',
      'Rustige kracht en waarheidsliefde',
    ],
  },
  {
    id: 'zilver',
    name: 'Zilver',
    heraldicName: 'zilver',
    commonName: 'Wit / Zilver',
    frenchName: 'Argent',
    englishName: 'Argent',
    kind: 'metal',
    hex: '#EAECEF',
    strokeHex: '#9AA3B2',
    contrastTextHex: '#111827',
    shortMeaning: 'Zuiverheid, oprechtheid & bescheidenheid',
    symbolism:
      'Zilver (Argent) staat in de Nederlandse en Vlaamse heraldiek voor zuiverheid van intentie, oprechtheid, dienstbaarheid en een open, bescheiden karakter.',
    associatedValue: 'dienstbaarheid',
    virtues: [
      'Zuiverheid van intentie en karakter',
      'Oprechtheid en waardige bescheidenheid',
      'Vredelievendheid en openheid',
    ],
  },
  {
    id: 'goud',
    name: 'Goud',
    heraldicName: 'goud',
    commonName: 'Geel / Goud',
    frenchName: 'Or',
    englishName: 'Or',
    kind: 'metal',
    hex: '#D4A72C',
    strokeHex: '#8C6A14',
    contrastTextHex: '#111827',
    shortMeaning: 'Wijsheid, licht & edelmoedigheid',
    symbolism:
      'Goud (Or) is het voornaamste heraldische metaal en verbeeldt edelmoedigheid, geestelijk inzicht, warmte en het licht dat een familie doorgeeft.',
    associatedValue: 'wijsheid',
    virtues: [
      'Wijsheid en helder inzicht',
      'Edelmoedigheid en warmte',
      'Licht dat koers wijst aan volgende generaties',
    ],
  },
  {
    id: 'keel',
    name: 'Keel',
    heraldicName: 'keel',
    commonName: 'Rood',
    frenchName: 'Gueules',
    englishName: 'Gules',
    kind: 'colour',
    hex: '#A6262C',
    strokeHex: '#6E161A',
    contrastTextHex: '#FFFFFF',
    shortMeaning: 'Moed, daadkracht & bescherming',
    symbolism:
      'Keel (rood) is de klassieke kleur van moed, levenskracht, vastberadenheid en de bereidheid om familie en gemeenschap te beschermen.',
    associatedValue: 'moed',
    virtues: [
      'Moed en daadkracht in moeilijke tijden',
      'Beschermende zorg voor dierbaren',
      'Levenskracht en vastberadenheid',
    ],
  },
  {
    id: 'sinopel',
    name: 'Sinopel',
    heraldicName: 'sinopel',
    commonName: 'Groen',
    frenchName: 'Sinople',
    englishName: 'Vert',
    kind: 'colour',
    hex: '#1F6341',
    strokeHex: '#134029',
    contrastTextHex: '#FFFFFF',
    shortMeaning: 'Groei, vrijheid & verbondenheid met natuur',
    symbolism:
      'Sinopel (groen) symboliseert hoop op de toekomst, geestelijke vrijheid, groei en diepe wortels in bos, akker en landschap.',
    associatedValue: 'vrijheid',
    virtues: [
      'Groei, bloei en toekomstgerichtheid',
      'Vrijheid en open blik',
      'Diepe verbondenheid met land en natuur',
    ],
  },
  {
    id: 'sabel',
    name: 'Sabel',
    heraldicName: 'sabel',
    commonName: 'Zwart',
    frenchName: 'Sable',
    englishName: 'Sable',
    kind: 'colour',
    hex: '#1C1E21',
    strokeHex: '#0A0B0D',
    contrastTextHex: '#FFFFFF',
    shortMeaning: 'Integriteit, standvastigheid & diepgang',
    symbolism:
      'Sabel (zwart) is de kleur van onwankelbare integriteit, nuchterheid, waardige bescheidenheid en volharding — geliefd in de Vlaamse en Brabantse heraldiek.',
    associatedValue: 'integriteit',
    virtues: [
      'Integriteit en trouw aan het gegeven woord',
      'Standvastigheid zonder uiterlijk vertoon',
      'Nuchtere diepgang en volharding',
    ],
  },
  {
    id: 'purper',
    name: 'Purper',
    heraldicName: 'purper',
    commonName: 'Paars',
    frenchName: 'Pourpre',
    englishName: 'Purpure',
    kind: 'colour',
    hex: '#5E2D68',
    strokeHex: '#3D1B44',
    contrastTextHex: '#FFFFFF',
    shortMeaning: 'Verbeelding, waardigheid & ruime blik',
    symbolism:
      'Purper is een zeldzame en voorname heraldische kleur die staat voor zelfstandigheid van geest, verbeelding, diplomatie en waardigheid.',
    associatedValue: 'creativiteit',
    virtues: [
      'Creatieve verbeelding en eigenzinnigheid',
      'Waardigheid en ruime blik',
      'Verbindende diplomatie',
    ],
  },
];

export const TINCTURE_MAP: Record<TinctureId, TinctureInfo> = TINCTURES.reduce(
  (acc, tincture) => {
    acc[tincture.id] = tincture;
    return acc;
  },
  {} as Record<TinctureId, TinctureInfo>
);

export const METALS: TinctureInfo[] = TINCTURES.filter((t) => t.kind === 'metal');
export const COLOURS: TinctureInfo[] = TINCTURES.filter((t) => t.kind === 'colour');

export function getTincture(id: TinctureId): TinctureInfo {
  return TINCTURE_MAP[id] ?? TINCTURE_MAP.azuur;
}

export function getTinctureKind(id: TinctureId): TinctureKind {
  return getTincture(id).kind;
}

export function isMetal(id: TinctureId): boolean {
  return getTincture(id).kind === 'metal';
}

export function isColour(id: TinctureId): boolean {
  return getTincture(id).kind === 'colour';
}

export function getContrastingTinctures(base: TinctureId): TinctureInfo[] {
  return isMetal(base) ? COLOURS : METALS;
}

/**
 * Returns the most historically harmonious contrasting tincture for a given base.
 * Keel/Sabel/Purper pair classically with Goud; Azuur/Sinopel pair gracefully with Zilver or Goud.
 */
export function getPreferredContrastTincture(
  base: TinctureId,
  preference?: 'warm' | 'cool'
): TinctureId {
  if (isMetal(base)) {
    return preference === 'warm' ? 'keel' : 'azuur';
  }

  if (preference === 'warm') return 'goud';
  if (preference === 'cool') return 'zilver';

  switch (base) {
    case 'keel':
    case 'sabel':
    case 'purper':
      return 'goud';
    case 'azuur':
    case 'sinopel':
      return 'zilver';
    default:
      return 'goud';
  }
}

export function getSecondaryMetal(metal: TinctureId): TinctureId {
  return metal === 'goud' ? 'zilver' : 'goud';
}

export function getTinctureAdjective(id: TinctureId): string {
  switch (id) {
    case 'goud':
      return 'gouden';
    case 'zilver':
      return 'zilveren';
    case 'keel':
      return 'rode';
    case 'azuur':
      return 'blauwe';
    case 'sinopel':
      return 'groene';
    case 'sabel':
      return 'zwarte';
    case 'purper':
      return 'purperen';
    default:
      return 'gouden';
  }
}
