import type { HeraldryColor, Tincture } from '@/types/heraldry';
import colorsData from '@/data/colors.json';

export const COLORS: HeraldryColor[] = colorsData as HeraldryColor[];

export const METALS: Tincture[] = ['or', 'argent'];
export const TINCTURES: Tincture[] = ['azure', 'gules', 'vert', 'sable', 'purpure'];

export function getColorById(id: string): HeraldryColor | undefined {
  return COLORS.find(c => c.id === id);
}

export function getColorByHeraldic(heraldic: Tincture): HeraldryColor | undefined {
  return COLORS.find(c => c.heraldic === heraldic);
}

export function isMetal(tincture: Tincture): boolean {
  return METALS.includes(tincture);
}

export function isColor(tincture: Tincture): boolean {
  return TINCTURES.includes(tincture);
}

export function getMetals(): HeraldryColor[] {
  return COLORS.filter(c => c.isMetal);
}

export function getNonMetals(): HeraldryColor[] {
  return COLORS.filter(c => !c.isMetal);
}
