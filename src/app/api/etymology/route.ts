import { NextRequest, NextResponse } from 'next/server';
import type { Etymology } from '@/types/design';
import type { EtymologyResponse } from '@/types/api';

// Common etymology patterns for family names
const ETYMOLOGY_PATTERNS: Record<string, (name: string) => Etymology | null> = {
  // Dutch/Flemish patterns
  'berg|mont|mount': (name) => ({
    meaning: 'Berg of heuvel - verwijst naar een plaats op of bij een berg',
    language: 'Nederlands/Vlaams',
    components: [
      { part: name.toLowerCase().includes('berg') ? 'berg' : 'mont', meaning: 'berg, heuvel' }
    ],
    suggestedElements: ['triple-mount'],
  }),
  'bos|woud|forest': (name) => ({
    meaning: 'Bos of woud - verwijst naar een bosrijke omgeving',
    language: 'Nederlands',
    components: [{ part: 'bos/woud', meaning: 'bos, woud' }],
    suggestedElements: ['oak-tree'],
  }),
  'beek|bach|brook': (name) => ({
    meaning: 'Beek of stroom - verwijst naar een waterloop',
    language: 'Nederlands/Duits',
    suggestedElements: [],
  }),
  'huis|hof|house': (name) => ({
    meaning: 'Huis of hoeve - verwijst naar een woning of boerderij',
    language: 'Nederlands',
    suggestedElements: ['chevron'],
  }),
  'van der|van den|van de': (name) => ({
    meaning: 'Verwijst naar een plaats of locatie',
    language: 'Nederlands',
    suggestedElements: [],
  }),
  'de |le |la ': (name) => ({
    meaning: 'Adellijk voorvoegsel of locatie-aanduiding',
    language: 'Frans/Nederlands',
    suggestedElements: [],
  }),
  'smit|smid|smith': (name) => ({
    meaning: 'Smid - ambachtelijk beroep',
    language: 'Nederlands/Engels',
    suggestedElements: ['wheel'],
  }),
  'bakker|baker': (name) => ({
    meaning: 'Bakker - beroepsnaam',
    language: 'Nederlands',
    suggestedElements: ['wheel'],
  }),
  'mulder|moller|miller': (name) => ({
    meaning: 'Molenaar - beroepsnaam',
    language: 'Nederlands',
    suggestedElements: ['wheel'],
  }),
};

// Specific known family names
const KNOWN_ETYMOLOGIES: Record<string, Etymology> = {
  eggermont: {
    meaning: 'Steile Berg of Scherpe Berg - samengesteld uit "egger/aigre" (scherp, steil) en "mont" (berg)',
    language: 'Vlaams (vernederlandsing van Frans "Aigremont")',
    components: [
      { part: 'Egger/Aigre', meaning: 'scherp, steil, puntig' },
      { part: 'Mont', meaning: 'berg' },
    ],
    suggestedElements: ['triple-mount', 'star-8'],
    source: 'Geneanet, Forebears',
  },
  janssen: {
    meaning: 'Zoon van Jan',
    language: 'Nederlands',
    components: [
      { part: 'Jan', meaning: 'voornaam (Johannes)' },
      { part: 'sen', meaning: 'zoon van' },
    ],
    suggestedElements: [],
  },
  devries: {
    meaning: 'De Fries - afkomstig uit Friesland',
    language: 'Nederlands',
    suggestedElements: [],
  },
  vandenberg: {
    meaning: 'Van de berg - wonend bij of op een berg',
    language: 'Nederlands',
    components: [
      { part: 'van de', meaning: 'van de, afkomstig van' },
      { part: 'berg', meaning: 'berg, heuvel' },
    ],
    suggestedElements: ['triple-mount'],
  },
  dekoning: {
    meaning: 'De Koning - mogelijk afstammeling van koninklijk personeel of bijnaam',
    language: 'Nederlands',
    suggestedElements: ['lion', 'fleur-de-lis'],
  },
};

function analyzeEtymology(familyName: string, originCountry?: string): Etymology {
  const normalizedName = familyName.toLowerCase().replace(/\s+/g, '');

  // Check known etymologies first
  if (KNOWN_ETYMOLOGIES[normalizedName]) {
    return KNOWN_ETYMOLOGIES[normalizedName];
  }

  // Check patterns
  for (const [pattern, generator] of Object.entries(ETYMOLOGY_PATTERNS)) {
    const regex = new RegExp(pattern, 'i');
    if (regex.test(familyName)) {
      const result = generator(familyName);
      if (result) return result;
    }
  }

  // Default fallback - analyze the name components
  const etymology: Etymology = {
    meaning: `De etymologie van "${familyName}" kon niet automatisch worden bepaald. ` +
      'Dit is gebruikelijk voor unieke of regionale familienamen. ' +
      'Geen zorgen - u kunt hieronder zelf de betekenis invullen of onze suggesties verfijnen.',
    language: 'Onbekend',
    suggestedElements: [],
  };

  // Try to suggest elements based on common word patterns
  if (/leeuw|lion|leo/i.test(familyName)) {
    etymology.suggestedElements?.push('lion');
    etymology.meaning = 'Mogelijk gerelateerd aan het woord "leeuw" - symbool van moed en kracht';
  }
  if (/adelaar|eagle|arend/i.test(familyName)) {
    etymology.suggestedElements?.push('eagle');
    etymology.meaning = 'Mogelijk gerelateerd aan "adelaar" - symbool van macht en vrijheid';
  }
  if (/roos|rose|rosa/i.test(familyName)) {
    etymology.suggestedElements?.push('rose');
    etymology.meaning = 'Mogelijk gerelateerd aan "roos" - symbool van schoonheid en liefde';
  }
  if (/ster|star|stella/i.test(familyName)) {
    etymology.suggestedElements?.push('star-8');
    etymology.meaning = 'Mogelijk gerelateerd aan "ster" - symbool van hoop en leiding';
  }

  return etymology;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { familyName, originCountry } = body;

    if (!familyName || typeof familyName !== 'string') {
      return NextResponse.json<EtymologyResponse>(
        { success: false, error: 'Family name is required' },
        { status: 400 }
      );
    }

    const etymology = analyzeEtymology(familyName, originCountry);

    return NextResponse.json<EtymologyResponse>({
      success: true,
      data: etymology,
    });
  } catch (error) {
    console.error('Etymology API error:', error);
    return NextResponse.json<EtymologyResponse>(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
