import type { TinctureId, TinctureInfo, TinctureKind } from '@/types/heraldry';

export const TINCTURES: TinctureInfo[] = [
  {
    id: 'goud',
    name: 'Goud',
    heraldicName: 'goud',
    commonName: 'Geel / Goud',
    frenchName: 'Or',
    englishName: 'Or',
    kind: 'metal',
    hex: '#D4A024',
    strokeHex: '#8C6610',
    contrastTextHex: '#1C1917',
    shortMeaning: 'Edelmoedigheid, licht & geestelijke rijkdom',
    symbolism:
      'Goud (Or) is het voornaamste heraldische metaal en verbeeldt edelmoedigheid, wijsheid, vrijgevigheid en het licht dat een geslacht door de generaties draagt.',
    associatedValue: 'edelmoedigheid',
  },
  {
    id: 'zilver',
    name: 'Zilver',
    heraldicName: 'zilver',
    commonName: 'Wit / Zilver',
    frenchName: 'Argent',
    englishName: 'Argent',
    kind: 'metal',
    hex: '#F4F2EC',
    strokeHex: '#C8C4B8',
    contrastTextHex: '#1C1917',
    shortMeaning: 'Zuiverheid, oprechtheid & vredelievendheid',
    symbolism:
      'Zilver (Argent) staat in de Nederlandse en Vlaamse heraldiek voor zuiverheid van geest, oprechtheid, waarheidsliefde en een open, betrouwbaar karakter.',
    associatedValue: 'zuiverheid',
  },
  {
    id: 'keel',
    name: 'Keel',
    heraldicName: 'keel',
    commonName: 'Rood',
    frenchName: 'Gueules',
    englishName: 'Gules',
    kind: 'colour',
    hex: '#B3262A',
    strokeHex: '#7A1619',
    contrastTextHex: '#F7F3EB',
    shortMeaning: 'Moed, daadkracht & opofferingsgezindheid',
    symbolism:
      'Keel (rood) is de klassieke kleur van moed, levenskracht, vastberadenheid en de bereidheid om familie en gemeenschap te beschermen.',
    associatedValue: 'moed',
  },
  {
    id: 'azuur',
    name: 'Azuur',
    heraldicName: 'azuur',
    commonName: 'Blauw',
    frenchName: 'Azur',
    englishName: 'Azure',
    kind: 'colour',
    hex: '#1C4E80',
    strokeHex: '#113356',
    contrastTextHex: '#F7F3EB',
    shortMeaning: 'Trouw, wijsheid & verbondenheid met water',
    symbolism:
      'Azuur (blauw) verbeeldt onwankelbare trouw, bezonnen wijsheid, waarachtigheid en de diepe band van de Lage Landen met rivieren, kust en zee.',
    associatedValue: 'trouw',
  },
  {
    id: 'sinopel',
    name: 'Sinopel',
    heraldicName: 'sinopel',
    commonName: 'Groen',
    frenchName: 'Sinople',
    englishName: 'Vert',
    kind: 'colour',
    hex: '#236B43',
    strokeHex: '#15462B',
    contrastTextHex: '#F7F3EB',
    shortMeaning: 'Groei, hoop, natuur & vruchtbaarheid',
    symbolism:
      'Sinopel (groen) symboliseert groei, hoop op de toekomst, vrijheid en diepe wortels in bos, akker en landschap.',
    associatedValue: 'groei',
  },
  {
    id: 'sabel',
    name: 'Sabel',
    heraldicName: 'sabel',
    commonName: 'Zwart',
    frenchName: 'Sable',
    englishName: 'Sable',
    kind: 'colour',
    hex: '#1E1E22',
    strokeHex: '#0A0A0C',
    contrastTextHex: '#F7F3EB',
    shortMeaning: 'Standvastigheid, diepgang & volharding',
    symbolism:
      'Sabel (zwart) is de kleur van standvastigheid, voorzichtigheid, waardige bescheidenheid en onverzettelijke volharding — geliefd in de Vlaamse en Brabantse heraldiek.',
    associatedValue: 'standvastigheid',
  },
  {
    id: 'purper',
    name: 'Purper',
    heraldicName: 'purper',
    commonName: 'Paars',
    frenchName: 'Pourpre',
    englishName: 'Purpure',
    kind: 'colour',
    hex: '#6A2E6E',
    strokeHex: '#461B49',
    contrastTextHex: '#F7F3EB',
    shortMeaning: 'Waardigheid, visie & geestelijke soevereiniteit',
    symbolism:
      'Purper is een zeldzame en voorname heraldische kleur die staat voor waardigheid, ruime blik, diplomatie en zelfstandigheid van geest.',
    associatedValue: 'waardigheid',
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
  return TINCTURE_MAP[id];
}

export function getTinctureKind(id: TinctureId): TinctureKind {
  return TINCTURE_MAP[id].kind;
}

export function isMetal(id: TinctureId): boolean {
  return TINCTURE_MAP[id].kind === 'metal';
}

export function isColour(id: TinctureId): boolean {
  return TINCTURE_MAP[id].kind === 'colour';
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
    if (base === 'goud') {
      return preference === 'warm' ? 'keel' : 'azuur';
    }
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
  }
}
