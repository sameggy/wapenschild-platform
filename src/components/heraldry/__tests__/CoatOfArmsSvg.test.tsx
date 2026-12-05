import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import type {
  ChargeId,
  ChargeLayout,
  CoatOfArmsConfig,
  DivisionId,
  OrdinaryId,
  OrnamentStyle,
  RenderMode,
  ShieldShape,
} from '@/types/heraldry';
import { CoatOfArmsSvg, ChargeIcon } from '../index';
import {
  serializeCoatOfArmsSvg,
  slugifyFamilyName,
} from '@/lib/export/exportCrest';

const BASE_CONFIG: CoatOfArmsConfig = {
  familyName: 'Van den Berg',
  foundedYear: '1642',
  shieldShape: 'french',
  division: 'plain',
  fieldColor: 'azuur',
  secondaryFieldColor: 'goud',
  ordinary: 'none',
  ordinaryColor: 'goud',
  mainCharge: 'lion',
  chargeColor: 'goud',
  chargeLayout: 'single',
  chiefCharge: 'star-8',
  chiefChargeColor: 'goud',
  ornaments: 'full',
  crestCharge: 'lion',
  motto: 'Standvastig in Trouw',
  mottoTranslation: 'Standvastig in Trouw',
  showMotto: true,
};

const ALL_CHARGES: ChargeId[] = [
  'lion',
  'eagle',
  'swan',
  'stag',
  'oak',
  'wheat',
  'rose',
  'fleur-de-lis',
  'ship',
  'anchor',
  'tower',
  'bridge',
  'key',
  'star-8',
  'triple-mount',
  'windmill',
  'crown',
  'book',
];

describe('CoatOfArmsSvg & ChargeIcon', () => {
  it('renders all 18 heraldic charges cleanly in CoatOfArmsSvg and ChargeIcon', () => {
    for (const charge of ALL_CHARGES) {
      const { container: crestContainer, unmount: unmountCrest } = render(
        <CoatOfArmsSvg config={{ ...BASE_CONFIG, mainCharge: charge, crestCharge: charge }} />
      );
      const svg = crestContainer.querySelector('svg');
      expect(svg).not.toBeNull();
      expect(svg?.getAttribute('viewBox')).toBe('0 0 500 580');
      unmountCrest();

      const { container: iconContainer, unmount: unmountIcon } = render(
        <ChargeIcon charge={charge} tincture="goud" label={charge} />
      );
      expect(iconContainer.querySelector('svg')).not.toBeNull();
      unmountIcon();
    }
  });

  it('renders all shield shapes, divisions, ordinaries, layouts, ornaments, and render modes', () => {
    const shapes: ShieldShape[] = ['spanish', 'french', 'english', 'lozenge'];
    const divisions: DivisionId[] = ['plain', 'per-pale', 'per-fess', 'quarterly', 'per-bend', 'per-chevron'];
    const ordinaries: OrdinaryId[] = ['none', 'fess', 'fess-wavy', 'pale', 'chevron', 'bend', 'cross', 'chief'];
    const layouts: ChargeLayout[] = ['single', 'three-2-1', 'in-chief-two', 'with-ordinary'];
    const ornaments: OrnamentStyle[] = ['none', 'helmet', 'full'];
    const modes: RenderMode[] = ['color', 'seal-gold', 'seal-ink'];

    for (const shieldShape of shapes) {
      const { container, unmount } = render(
        <CoatOfArmsSvg config={{ ...BASE_CONFIG, shieldShape }} />
      );
      expect(container.querySelector('clipPath path')?.getAttribute('d')).toBeTruthy();
      unmount();
    }

    for (const division of divisions) {
      const { container, unmount } = render(
        <CoatOfArmsSvg config={{ ...BASE_CONFIG, division }} />
      );
      expect(container.querySelector('svg')).not.toBeNull();
      unmount();
    }

    for (const ordinary of ordinaries) {
      for (const chargeLayout of layouts) {
        const { container, unmount } = render(
          <CoatOfArmsSvg config={{ ...BASE_CONFIG, ordinary, chargeLayout }} />
        );
        expect(container.querySelector('svg')).not.toBeNull();
        unmount();
      }
    }

    for (const ornament of ornaments) {
      for (const mode of modes) {
        const { container, unmount } = render(
          <CoatOfArmsSvg
            config={{ ...BASE_CONFIG, ornaments: ornament }}
            renderMode={mode}
            showSubtitle
          />
        );
        expect(container.querySelector('svg')?.getAttribute('data-render-mode')).toBe(mode);
        unmount();
      }
    }
  });

  it('generates unique non-colliding SVG def IDs across multiple crests on the same page', () => {
    const { container } = render(
      <div>
        <CoatOfArmsSvg config={{ ...BASE_CONFIG, familyName: 'Van Dijk' }} />
        <CoatOfArmsSvg config={{ ...BASE_CONFIG, familyName: 'De Vries', shieldShape: 'spanish' }} />
        <CoatOfArmsSvg config={{ ...BASE_CONFIG, familyName: 'Peeters', shieldShape: 'english' }} />
      </div>
    );

    const clipPaths = Array.from(container.querySelectorAll('clipPath'));
    const ids = clipPaths.map((el) => el.getAttribute('id'));
    expect(ids.length).toBe(3);
    expect(new Set(ids).size).toBe(3);
  });

  it('serializes a clean standalone SVG with XML header, metadata, and fallback fonts', () => {
    const { container } = render(
      <CoatOfArmsSvg
        config={BASE_CONFIG}
        blazonText="In azuur een klimmende leeuw van goud."
      />
    );
    const svg = container.querySelector('svg') as SVGSVGElement;
    const output = serializeCoatOfArmsSvg(
      svg,
      BASE_CONFIG,
      'In azuur een klimmende leeuw van goud.'
    );

    expect(output.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(output).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(output).toContain('<title>Familiewapen Van den Berg</title>');
    expect(output).toContain('<desc>In azuur een klimmende leeuw van goud.</desc>');
    expect(output).not.toContain('var(--font-display)');
    expect(output).toContain('width="1000"');
    expect(output).toContain('height="1160"');
  });

  it('slugifies Dutch/Flemish family names safely for export filenames', () => {
    expect(slugifyFamilyName('Van den Berg')).toBe('van-den-berg');
    expect(slugifyFamilyName("D'Hondt-Égmont")).toBe('d-hondt-egmont');
    expect(slugifyFamilyName('   ')).toBe('wapen');
  });
});
