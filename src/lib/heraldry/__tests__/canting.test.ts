import { describe, expect, it } from 'vitest';
import {
  CANTING_RULE_COUNT,
  detectAllCantingMatches,
  detectCantingArms,
} from '../canting';
import {
  ETYMOLOGY_EXACT_COUNT,
  ETYMOLOGY_MORPHEME_COUNT,
  analyzeSurnameEtymology,
} from '../etymology';

describe('Deep Dutch/Flemish Etymology & Sprekend Wapen engine', () => {
  it('supports 60+ combined exact surnames and composable morphemes', () => {
    expect(ETYMOLOGY_EXACT_COUNT + ETYMOLOGY_MORPHEME_COUNT).toBeGreaterThanOrEqual(60);
    expect(CANTING_RULE_COUNT).toBeGreaterThanOrEqual(40);
  });

  it('delivers flagship linguistic accuracy for Eggermont (Aigremont -> Steile Berg)', () => {
    const analysis = analyzeSurnameEtymology('Eggermont');
    expect(analysis.confidence).toBe('exact');
    expect(analysis.literalMeaning).toBe('Steile Berg');
    expect(analysis.originNote).toContain('Aigremont');
    expect(analysis.parts).toEqual([
      { morpheme: 'Egger / Aigre', meaning: 'scherp, steil, puntig' },
      { morpheme: 'Mont', meaning: 'berg, hoogte' },
    ]);
    expect(analysis.suggestedCharge).toBe('triple-mount');
    expect(analysis.suggestedTincture).toBe('azuur');
  });

  it.each([
    ['Van den Berg', 'triple-mount'],
    ['Eggermont', 'triple-mount'],
    ['Vermeulen', 'windmill'],
    ['Van der Molen', 'windmill'],
    ['Molenaar', 'windmill'],
    ['Van Dijk', 'bridge'],
    ['Verbruggen', 'bridge'],
    ['Lindenberg', 'oak'],
    ['Van der Linden', 'oak'],
    ['Bogaert', 'oak'],
    ['Van den Bosch', 'oak'],
    ['Van Eyck', 'oak'],
    ['De Vries', 'ship'],
    ['Schipper', 'ship'],
    ['Visser', 'anchor'],
    ['Anker', 'anchor'],
    ['Peeters', 'key'],
    ['De Smet', 'key'],
    ['Koster', 'key'],
    ['De Leeuw', 'lion'],
    ['De Zwaan', 'swan'],
    ['Vermeer', 'swan'],
    ['Hertog', 'stag'],
    ['De Roos', 'rose'],
    ['Lely', 'fleur-de-lis'],
    ['Sterrenburg', 'star-8'],
    ['De Koning', 'crown'],
    ['Akkermans', 'wheat'],
    ['De Backer', 'wheat'],
    ['Brouwer', 'wheat'],
    ['De Boer', 'wheat'],
    ['Boekhorst', 'book'],
    ['De Clercq', 'book'],
    ['Van der Toren', 'tower'],
    ['Van der Steen', 'tower'],
    ['Timmermans', 'tower'],
    ['De Valk', 'eagle'],
    ['Willems', 'eagle'],
    ['Janssen', 'lion'],
    ['De Groot', 'lion'],
  ] as const)(
    'analyzes surname "%s" -> suggested charge %s',
    (surname, expectedCharge) => {
      const etymology = analyzeSurnameEtymology(surname);
      expect(etymology.suggestedCharge).toBe(expectedCharge);
      expect(etymology.parts.length).toBeGreaterThanOrEqual(1);
      expect(etymology.originNote.length).toBeGreaterThan(25);

      const canting = detectCantingArms(surname);
      expect(canting).not.toBeNull();
    }
  );

  it('decomposes unknown compound Dutch/Flemish surnames into morphemes', () => {
    const compound = analyzeSurnameEtymology('Van der Zonneberg');
    expect(compound.confidence).toBe('root');
    expect(compound.suggestedCharge).toBe('triple-mount');
    expect(compound.parts.some((p) => p.morpheme === 'Van der')).toBe(true);
    expect(compound.parts.length).toBeGreaterThanOrEqual(2);
  });

  it('provides an honest, dignified linguistic fallback for non-literal surnames', () => {
    const patronym = analyzeSurnameEtymology('Hermanssens');
    expect(patronym.confidence).toBe('inferred');
    expect(patronym.originNote).toContain('patroniem');

    const unknown = analyzeSurnameEtymology('Xyzqwr');
    expect(unknown.confidence).toBe('inferred');
    expect(unknown.originNote).toContain('geen directe, letterlijke');
    expect(detectCantingArms('Xyzqwr')).toBeNull();
  });

  it('normalizes casing, whitespace, and diacritics', () => {
    const match = detectCantingArms('  Ván dèn Bérgh  ');
    expect(match).not.toBeNull();
    expect(match?.suggestedCharge).toBe('triple-mount');
  });

  it('returns multiple matches for compound surnames via detectAllCantingMatches', () => {
    const matches = detectAllCantingMatches('Lindenberg');
    expect(matches.length).toBeGreaterThanOrEqual(2);
  });

  it('handles empty or single-char inputs safely', () => {
    expect(detectCantingArms('')).toBeNull();
    expect(detectCantingArms('A')).toBeNull();
    expect(analyzeSurnameEtymology('').confidence).toBe('inferred');
  });
});
