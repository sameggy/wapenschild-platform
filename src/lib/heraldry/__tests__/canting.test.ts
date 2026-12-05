import { describe, expect, it } from 'vitest';
import {
  CANTING_RULE_COUNT,
  detectAllCantingMatches,
  detectCantingArms,
} from '../canting';

describe('Sprekend Wapen (Canting Arms) engine', () => {
  it('supports at least 40 Dutch and Flemish surname roots', () => {
    expect(CANTING_RULE_COUNT).toBeGreaterThanOrEqual(40);
  });

  it.each([
    ['Van den Berg', 'triple-mount'],
    ['Eggermont', 'triple-mount'],
    ['Vermeulen', 'windmill'],
    ['Van der Molen', 'windmill'],
    ['Van Dijk', 'bridge'],
    ['Verbruggen', 'bridge'],
    ['Lindenberg', 'oak'],
    ['Van den Bosch', 'oak'],
    ['Van Eyck', 'oak'],
    ['De Vries', 'ship'],
    ['Schipper', 'ship'],
    ['Visser', 'anchor'],
    ['Anker', 'anchor'],
    ['Peeters', 'key'],
    ['De Smet', 'key'],
    ['Sleutel', 'key'],
    ['De Leeuw', 'lion'],
    ['De Zwaan', 'swan'],
    ['Vermeer', 'swan'],
    ['Hertog', 'stag'],
    ['De Roos', 'rose'],
    ['Lely', 'fleur-de-lis'],
    ['Sterrenburg', 'star-8'],
    ['De Koning', 'crown'],
    ['Akkermans', 'wheat'],
    ['Bakker', 'wheat'],
    ['Brouwer', 'wheat'],
    ['De Boer', 'wheat'],
    ['Boekhorst', 'book'],
    ['Van der Toren', 'tower'],
    ['Janssen', 'lion'],
    ['De Groot', 'lion'],
  ] as const)(
    'detects expected canting charge for "%s" -> %s',
    (surname, expectedCharge) => {
      const match = detectCantingArms(surname);
      expect(match).not.toBeNull();
      expect(match?.suggestedCharge).toBe(expectedCharge);
      expect(match?.explanation.length).toBeGreaterThan(20);
      expect(match?.matchedRoot.length).toBeGreaterThan(0);
    }
  );

  it('normalizes casing, whitespace, and diacritics', () => {
    const match = detectCantingArms('  Ván dèn Bérgh  ');
    expect(match).not.toBeNull();
    expect(match?.suggestedCharge).toBe('triple-mount');
  });

  it('returns multiple matches for compound surnames via detectAllCantingMatches', () => {
    const matches = detectAllCantingMatches('Lindenberg');
    expect(matches.length).toBeGreaterThanOrEqual(2);
  });

  it('returns null safely for empty or unrecognized names', () => {
    expect(detectCantingArms('')).toBeNull();
    expect(detectCantingArms('A')).toBeNull();
    expect(detectCantingArms('Xyzqwr')).toBeNull();
  });
});
