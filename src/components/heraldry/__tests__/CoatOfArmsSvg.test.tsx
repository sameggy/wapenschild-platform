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
import {
  CoatOfArmsSvg,
  ChargeIcon,
  SymbolMedallion,
  SHIELD_BOX,
  TINCTURE_VISUALS,
  getChargePlacements,
  resolveCrestTincture,
  resolveDisplayMotto,
} from '../index';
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

const EGGERMONT_CONFIG: CoatOfArmsConfig = {
  familyName: 'Eggermont',
  foundedYear: '2026',
  shieldShape: 'french',
  division: 'plain',
  fieldColor: 'azuur',
  ordinary: 'none',
  mainCharge: 'triple-mount',
  chargeColor: 'zilver',
  chargeLayout: 'chief-triad',
  chiefCharge: 'peony',
  chiefChargeColor: 'zilver',
  chiefCenterCharge: 'star-8',
  chiefCenterChargeColor: 'goud',
  ornaments: 'full',
  crestCharge: 'star-8',
  motto: 'Door anderen op te tillen, stijgen wij',
  mottoLatin: 'Levando Alios Ascendimus',
  useLatinMotto: true,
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
  'peony',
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

describe('CoatOfArmsSvg, ChargeIcon & SymbolMedallion', () => {
  it('exposes the calibrated Flemish-Dutch editorial tincture palette', () => {
    expect(TINCTURE_VISUALS.azuur.hex).toBe('#264B96');
    expect(TINCTURE_VISUALS.zilver.hex).toBe('#EAECEF');
    expect(TINCTURE_VISUALS.goud.hex).toBe('#D4A72C');
    expect(TINCTURE_VISUALS.keel.hex).toBe('#A6262C');
    expect(TINCTURE_VISUALS.sinopel.hex).toBe('#1F6341');
    expect(TINCTURE_VISUALS.sabel.hex).toBe('#1C1E21');
    expect(TINCTURE_VISUALS.purper.hex).toBe('#5E2D68');
  });

  it('renders all 19 heraldic charges cleanly in CoatOfArmsSvg and ChargeIcon', () => {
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

  it('renders all shield shapes, divisions, ordinaries, layouts (including chief-triad), ornaments, and render modes', () => {
    const shapes: ShieldShape[] = ['spanish', 'french', 'english', 'lozenge'];
    const divisions: DivisionId[] = ['plain', 'per-pale', 'per-fess', 'quarterly', 'per-bend', 'per-chevron'];
    const ordinaries: OrdinaryId[] = ['none', 'fess', 'fess-wavy', 'pale', 'chevron', 'bend', 'cross', 'chief'];
    const layouts: ChargeLayout[] = ['single', 'three-2-1', 'in-chief-two', 'with-ordinary', 'chief-triad'];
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
            config={{ ...EGGERMONT_CONFIG, ornaments: ornament }}
            renderMode={mode}
            showSubtitle
          />
        );
        expect(container.querySelector('svg')?.getAttribute('data-render-mode')).toBe(mode);
        unmount();
      }
    }
  });

  it('renders chief-triad with horizontal ~31% chief line, base-anchored triple-mount, and Latin/Dutch motto toggle', () => {
    const placements = getChargePlacements(EGGERMONT_CONFIG);
    expect(placements).toHaveLength(4);
    expect(placements[0]).toMatchObject({
      charge: 'triple-mount',
      tincture: 'zilver',
      baseAnchored: true,
      hasChiefAbove: true,
    });
    expect(placements[1]).toMatchObject({ charge: 'peony', tincture: 'zilver' });
    expect(placements[2]).toMatchObject({ charge: 'star-8', tincture: 'goud', x: 250 });
    expect(placements[3]).toMatchObject({ charge: 'peony', tincture: 'zilver' });

    // Crest inherits gold from chiefCenterChargeColor when crestCharge matches chiefCenterCharge
    expect(resolveCrestTincture(EGGERMONT_CONFIG)).toBe('goud');

    // Latin motto enabled
    expect(resolveDisplayMotto(EGGERMONT_CONFIG)).toBe('Levando Alios Ascendimus');
    const { container: latinContainer, unmount: unmountLatin } = render(
      <CoatOfArmsSvg config={EGGERMONT_CONFIG} />
    );
    expect(latinContainer.textContent).toContain('LEVANDO ALIOS ASCENDIMUS');
    const chiefLine = latinContainer.querySelector(`line[y1="${SHIELD_BOX.chiefTriadY}"]`);
    expect(chiefLine).not.toBeNull();
    // Silver metallic gradient exists in defs
    expect(latinContainer.querySelector('linearGradient[id$="-silver-grad"]')).not.toBeNull();
    unmountLatin();

    // Dutch motto fallback when useLatinMotto is false
    const dutchConfig: CoatOfArmsConfig = { ...EGGERMONT_CONFIG, useLatinMotto: false };
    expect(resolveDisplayMotto(dutchConfig)).toBe('Door anderen op te tillen, stijgen wij');
    const { container: dutchContainer, unmount: unmountDutch } = render(
      <CoatOfArmsSvg config={dutchConfig} />
    );
    expect(dutchContainer.textContent).toContain('DOOR ANDEREN OP TE TILLEN, STIJGEN WIJ');
    unmountDutch();
  });

  it('renders SymbolMedallion cleanly in circle and square shapes', () => {
    const { container } = render(
      <div>
        <SymbolMedallion charge="triple-mount" chargeColor="zilver" fieldColor="azuur" shape="circle" label="Drieberg" />
        <SymbolMedallion charge="star-8" chargeColor="goud" fieldColor="azuur" shape="circle" label="Achtpuntige Ster" />
        <SymbolMedallion charge="peony" chargeColor="zilver" fieldColor="azuur" shape="square" label="Pioenen" />
      </div>
    );

    const svgs = container.querySelectorAll('svg');
    expect(svgs.length).toBe(3);
    const clipIds = Array.from(container.querySelectorAll('clipPath')).map((el) =>
      el.getAttribute('id')
    );
    expect(new Set(clipIds).size).toBe(3);
  });

  it('generates unique non-colliding SVG def IDs across multiple crests on the same page', () => {
    const { container } = render(
      <div>
        <CoatOfArmsSvg config={{ ...BASE_CONFIG, familyName: 'Van Dijk' }} />
        <CoatOfArmsSvg config={{ ...EGGERMONT_CONFIG, familyName: 'Eggermont' }} />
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
        config={EGGERMONT_CONFIG}
        blazonText="In azuur een drieberg van zilver; vergezeld in het schildhoofd van twee pioenen van zilver, geknopt van goud, ter weerszijden van een achtpuntige ster van goud."
      />
    );
    const svg = container.querySelector('svg') as SVGSVGElement;
    const output = serializeCoatOfArmsSvg(
      svg,
      EGGERMONT_CONFIG,
      'In azuur een drieberg van zilver; vergezeld in het schildhoofd van twee pioenen van zilver, geknopt van goud, ter weerszijden van een achtpuntige ster van goud.'
    );

    expect(output.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(output).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(output).toContain('<title>Familiewapen Eggermont</title>');
    expect(output).toContain('drieberg van zilver');
    expect(output).not.toContain('var(--font-display)');
    expect(output).not.toContain('var(--font-serif)');
    expect(output).toContain('width="1000"');
    expect(output).toContain('height="1160"');
  });

  it('slugifies Dutch/Flemish family names safely for export filenames', () => {
    expect(slugifyFamilyName('Van den Berg')).toBe('van-den-berg');
    expect(slugifyFamilyName("D'Hondt-Égmont")).toBe('d-hondt-egmont');
    expect(slugifyFamilyName('   ')).toBe('wapen');
  });
});
