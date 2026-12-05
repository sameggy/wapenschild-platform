import { describe, expect, it } from 'vitest';
import { EXAMPLE_CRESTS } from '@/data/examples';
import type { CoatOfArmsConfig } from '@/types/heraldry';
import { generateBlazon, generateShortBlazon } from '../blazon';
import {
  generateCrestReferenceId,
  generateDossier,
  generateSymbolismStory,
} from '../story';

const baseConfig: CoatOfArmsConfig = {
  familyName: 'De Vries',
  foundedYear: '1718',
  shieldShape: 'spanish',
  division: 'plain',
  fieldColor: 'azuur',
  ordinary: 'none',
  mainCharge: 'lion',
  chargeColor: 'goud',
  chargeLayout: 'single',
  ornaments: 'full',
  crestCharge: 'lion',
  motto: 'Koersvast door elke stroming',
  mottoLatin: 'Per Undas Constantes',
  useLatinMotto: false,
  mottoTranslation: 'Per Undas Constantes',
  showMotto: true,
};

describe('Dutch Blazon, Dossier & Symbolism Story engine', () => {
  it('generates an authentic Dutch blazon for a plain field with full ornaments', () => {
    const blazon = generateBlazon(baseConfig);
    expect(blazon).toContain('In azuur een klimmende leeuw van goud.');
    expect(blazon).toContain(
      'Op het schild een gesloten steekhelm van staal, met wrong en dekkleden van azuur, gevoerd van goud.'
    );
    expect(blazon).toContain('Helmteken: een uitkomende leeuw van goud.');
    expect(blazon).toContain('Wapenspreuk: "KOERSVAST DOOR ELKE STROMING"');
  });

  it('generates crisp Flemish-Dutch blazon for chief-triad with silver peonies and gold star', () => {
    const eggermont = EXAMPLE_CRESTS[0].config;
    const shortBlazon = generateShortBlazon(eggermont);
    expect(shortBlazon).toBe(
      'In azuur, een drieberg van zilver; vergezeld in het schildhoofd van twee pioenen van zilver, geknopt van goud, ter weerszijden van een achtpuntige ster van goud.'
    );

    const fullBlazon = generateBlazon(eggermont);
    expect(fullBlazon).toContain(shortBlazon);
    expect(fullBlazon).toContain('Helmteken: een achtpuntige ster van goud.');
    expect(fullBlazon).toContain(
      'Wapenspreuk: "DOOR ANDEREN OP TE TILLEN, STIJGEN WIJ"'
    );

    // Optional Latin motto on ribbon
    const latinBlazon = generateBlazon({
      ...eggermont,
      useLatinMotto: true,
    });
    expect(latinBlazon).toContain('Wapenspreuk: "LEVANDO ALIOS ASCENDIMUS"');
  });

  it('respects chargeColor without hardcoding zilver or geknopt phrasing on non-peony charges', () => {
    const config: CoatOfArmsConfig = {
      ...baseConfig,
      fieldColor: 'goud',
      chargeColor: 'keel',
      mainCharge: 'eagle',
      chargeLayout: 'in-chief-two',
      chiefCharge: 'star-8',
      chiefChargeColor: 'sabel',
      ornaments: 'none',
      showMotto: false,
    };

    const blazon = generateBlazon(config);
    expect(blazon).toContain('In goud een adelaar van keel');
    expect(blazon).toContain('twee achtpuntige sterren van sabel');
    expect(blazon).not.toContain('van zilver');
    expect(blazon).not.toContain('geknopt');
    expect(blazon).not.toContain('steekhelm');
    expect(blazon).not.toContain('Wapenspreuk');
  });

  it('handles divided fields, ordinaries, chief with charges, and three-2-1 layout', () => {
    const divided = generateShortBlazon({
      ...baseConfig,
      division: 'quarterly',
      fieldColor: 'azuur',
      secondaryFieldColor: 'goud',
      chargeColor: 'zilver',
      chargeLayout: 'three-2-1',
      mainCharge: 'key',
    });
    expect(divided).toContain('Gevierendeeld van azuur en goud');
    expect(divided).toContain('drie sleutels van zilver, geplaatst twee en een');

    const withChief = generateShortBlazon({
      ...baseConfig,
      fieldColor: 'keel',
      ordinary: 'chief',
      ordinaryColor: 'goud',
      mainCharge: 'windmill',
      chargeColor: 'goud',
      chargeLayout: 'with-ordinary',
      chiefCharge: 'wheat',
      chiefChargeColor: 'keel',
    });
    expect(withChief).toContain('In keel een windmolen van goud');
    expect(withChief).toContain(
      'een schildhoofd van goud beladen met drie korenschoven van keel'
    );

    const withChiefInChiefTwo = generateShortBlazon({
      ...baseConfig,
      fieldColor: 'keel',
      ordinary: 'chief',
      ordinaryColor: 'goud',
      mainCharge: 'windmill',
      chargeColor: 'goud',
      chargeLayout: 'in-chief-two',
      chiefCharge: 'wheat',
      chiefChargeColor: 'keel',
    });
    expect(withChiefInChiefTwo).toContain(
      'een schildhoofd van goud beladen met twee korenschoven van keel'
    );

    const withChiefLozenge = generateShortBlazon({
      ...baseConfig,
      shieldShape: 'lozenge',
      fieldColor: 'keel',
      ordinary: 'chief',
      ordinaryColor: 'goud',
      mainCharge: 'windmill',
      chargeColor: 'goud',
      chargeLayout: 'with-ordinary',
      chiefCharge: 'wheat',
      chiefChargeColor: 'keel',
    });
    expect(withChiefLozenge).toContain(
      'een schildhoofd van goud beladen met twee korenschoven van keel'
    );

    const withWavyFess = generateShortBlazon({
      ...baseConfig,
      ordinary: 'fess-wavy',
      ordinaryColor: 'zilver',
      mainCharge: 'ship',
      chargeColor: 'goud',
      chargeLayout: 'single',
    });
    expect(withWavyFess).toContain('een golvende dwarsbalk van zilver');
    expect(withWavyFess).toContain('een driemaster zeilschip van goud');
  });

  it('omits crest when ornaments is helmet-only', () => {
    const blazon = generateBlazon({
      ...baseConfig,
      ornaments: 'helmet',
      showMotto: false,
    });
    expect(blazon).toContain('steekhelm');
    expect(blazon).not.toContain('Helmteken:');
  });

  it('generates deterministic archival reference IDs', () => {
    const id1 = generateCrestReferenceId(baseConfig);
    const id2 = generateCrestReferenceId({ ...baseConfig });
    const id3 = generateCrestReferenceId({
      ...baseConfig,
      fieldColor: 'keel',
    });

    expect(id1).toMatch(/^WP-1718-DV-[0-9A-F]{4}$/);
    expect(id1).toBe(id2);
    expect(id1).not.toBe(id3);
  });

  it('generates the complete 7-section Eggermont-style DossierData weaving personal context', () => {
    const eggermont = EXAMPLE_CRESTS[0];
    const dossier = generateDossier(eggermont.config, eggermont.surveyAnswers);

    expect(dossier.familyName).toBe('Eggermont');
    expect(dossier.etymology.literalMeaning).toBe('Steile Berg');
    expect(dossier.etymology.parts.length).toBe(2);
    expect(dossier.elements).toHaveLength(5);
    expect(dossier.elements.map((e) => e.number)).toEqual([1, 2, 3, 4, 5]);
    expect(dossier.colorMeanings.map((c) => c.tincture)).toEqual([
      'azuur',
      'zilver',
      'goud',
    ]);
    for (const color of dossier.colorMeanings) {
      expect(color.virtues).toHaveLength(3);
    }

    expect(dossier.symbolDeepMeanings.map((s) => s.chargeId)).toEqual([
      'triple-mount',
      'star-8',
      'peony',
    ]);
    const joinedParagraphs = dossier.symbolDeepMeanings
      .flatMap((s) => s.paragraphs)
      .join(' ');
    expect(joinedParagraphs).toContain('Leuven / Gasthuisberg');
    expect(joinedParagraphs).toContain('Geneeskunde');

    expect(dossier.mottoPhilosophy.dutch).toBe(
      'Door anderen op te tillen, stijgen wij'
    );
    expect(dossier.mottoPhilosophy.latin).toBe('Levando Alios Ascendimus');
    expect(dossier.mottoPhilosophy.pillars).toHaveLength(3);
    expect(dossier.blazon).toContain('drieberg van zilver');
  });

  it('generates 3 custom pillars even for completely user-invented Dutch mottos', () => {
    const dossier = generateDossier(
      {
        ...baseConfig,
        motto: 'Samen sterk aan de Schelde',
        mottoLatin: undefined,
      },
      {
        familyName: 'De Vries',
        originPlace: 'Antwerpen',
        craftOrTradition: 'Scheepvaart',
        values: ['moed', 'vrijheid', 'verbondenheid'],
      }
    );
    expect(dossier.mottoPhilosophy.dutch).toBe('Samen sterk aan de Schelde');
    expect(dossier.mottoPhilosophy.pillars).toHaveLength(3);
  });

  it('generates structured provenance items and 3 narrative Dutch paragraphs', () => {
    const story = generateSymbolismStory(
      {
        ...baseConfig,
        familyName: 'Van den Berg',
        mainCharge: 'triple-mount',
        ordinary: 'chevron',
        ordinaryColor: 'goud',
      },
      {
        originPlace: 'Vlaamse Ardennen',
        craftOrTradition: 'Bouwkunst',
        values: ['standvastigheid', 'wijsheid'],
      }
    );

    expect(story.headline).toContain('Van den Berg');
    expect(story.referenceId).toMatch(/^WP-1718-VDB-[0-9A-F]{4}$/);
    expect(story.paragraphs).toHaveLength(3);
    expect(story.items.some((i) => i.element === 'field')).toBe(true);
    expect(story.items.some((i) => i.element === 'ordinary')).toBe(true);
    expect(story.items.some((i) => i.element === 'charge')).toBe(true);
    expect(story.items.some((i) => i.element === 'canting')).toBe(true);
    expect(story.items.some((i) => i.element === 'motto')).toBe(true);
  });
});
