import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST as dossierPost } from '@/app/api/ai/dossier/route';
import { buildMergedDossier } from '@/components/wapenbrief/dossierMerge';
import { EXAMPLE_CRESTS } from '@/data/examples';
import { clearOpenRouterCache } from '@/lib/ai';
import { useDesignStore } from '@/store/designStore';
import type { CoatOfArmsConfig, SurveyAnswers } from '@/types/heraldry';
import { generateBlazon, generateShortBlazon } from '../blazon';
import { validateCoatOfArms } from '../rules';
import { generateDossier, generateSymbolismStory } from '../story';
import { synthesizeFromSurvey } from '../synthesizer';

const FORBIDDEN_DUTCH_STRINGS = [
  'Vruchtbaarheid',
  'Wijsheid',
  'Edelmoedigheid',
  'Standvastigheid',
  'Dienstbaarheid',
  'Verbondenheid',
  'Bescheidenheid',
  'In sinopel',
  'In azuur',
  'In keel',
  'In sabel',
  'In purper',
  'van goud',
  'van zilver',
  'Veld van',
  'Schildveld',
  'Schildhoofd',
  'Hoofdfiguur',
  'Herautstuk',
  'Kleurregel',
  'Kleurenregel',
  'Wapenspreuk',
  'Steekhelm',
  'steekhelm',
  'Helmteken',
  'Dekkleden',
  'dekkleden',
  'geknopt van',
  'Gevierendeeld',
  'Doorsneden',
  'Gedeeld van',
  'Geschuind',
  'Hoop',
  'Harmonie',
];

const TEST_CRESTS: Array<{
  label: string;
  config: CoatOfArmsConfig;
  answers: Partial<SurveyAnswers>;
}> = [
  {
    label: 'Vert & Or lion crest (screenshot case)',
    config: {
      familyName: 'Van Loo',
      foundedYear: '1840',
      shieldShape: 'spanish',
      division: 'plain',
      fieldColor: 'sinopel',
      ordinary: 'none',
      mainCharge: 'lion',
      chargeColor: 'goud',
      chargeLayout: 'single',
      ornaments: 'full',
      crestCharge: 'lion',
      motto: 'Deep roots, open horizon',
      mottoLatin: 'Radices Profundae, Horizon Apertus',
      useLatinMotto: false,
      showMotto: true,
    },
    answers: {
      familyName: 'Van Loo',
      originPlace: 'West Flanders',
      craftOrTradition: 'Forestry & Carpentry',
      values: ['vrijheid', 'wijsheid', 'standvastigheid'],
      customValues: ['Stewardship'],
    },
  },
  {
    label: 'Eggermont Azure chief-triad with peonies & 8-pointed star',
    config: {
      ...EXAMPLE_CRESTS[0].config,
      motto: 'By lifting others, we rise',
      useLatinMotto: false,
    },
    answers: {
      familyName: 'Eggermont',
      originPlace: 'Leuven',
      craftOrTradition: 'Medicine & Academic Research',
      values: ['dienstbaarheid', 'bescheidenheid', 'verbondenheid'],
    },
  },
  {
    label: 'Quarterly Purpure & Argent with chevron & key',
    config: {
      familyName: 'Miller',
      foundedYear: '1792',
      shieldShape: 'english',
      division: 'quarterly',
      fieldColor: 'purper',
      secondaryFieldColor: 'sabel',
      ordinary: 'none',
      mainCharge: 'windmill',
      chargeColor: 'goud',
      chargeLayout: 'three-2-1',
      ornaments: 'full',
      crestCharge: 'windmill',
      motto: 'What is built with care endures',
      mottoLatin: 'Quod Cura Aedificatur, Manet',
      useLatinMotto: true,
      showMotto: true,
    },
    answers: {
      familyName: 'Miller',
      originPlace: 'Yorkshire',
      craftOrTradition: 'Milling & Craftsmanship',
      values: ['creativiteit', 'integriteit'],
    },
  },
  {
    label: 'Gules with chief Argent charged with eagles',
    config: {
      familyName: 'Dupont',
      shieldShape: 'french',
      division: 'plain',
      fieldColor: 'keel',
      ordinary: 'chief',
      ordinaryColor: 'zilver',
      mainCharge: 'bridge',
      chargeColor: 'goud',
      chargeLayout: 'with-ordinary',
      chiefCharge: 'eagle',
      chiefChargeColor: 'keel',
      ornaments: 'helmet',
      motto: 'We build bridges between generations',
      showMotto: true,
    },
    answers: {
      familyName: 'Dupont',
      originPlace: 'Lyon',
      craftOrTradition: 'Architecture',
      values: ['moed', 'verbondenheid'],
    },
  },
];

function extractVisibleDossierText(dossier: ReturnType<typeof generateDossier>): string {
  return [
    dossier.etymology.literalMeaning,
    dossier.etymology.originNote,
    ...dossier.etymology.parts.flatMap((p) => [p.morpheme, p.meaning]),
    ...dossier.elements.flatMap((e) => [e.title, e.subtitle, e.description]),
    ...dossier.colorMeanings.flatMap((c) => [
      c.name,
      c.commonName,
      c.role,
      c.summary,
      ...c.virtues,
    ]),
    ...dossier.symbolDeepMeanings.flatMap((s) => [
      s.title,
      s.subtitle,
      ...s.paragraphs,
    ]),
    dossier.mottoPhilosophy.displayOnRibbon,
    dossier.mottoPhilosophy.intro,
    ...dossier.mottoPhilosophy.pillars.flatMap((p) => [p.title, p.description]),
    dossier.blazon,
    dossier.shortBlazon,
  ].join('\n');
}

function assertZeroDutchLeak(text: string, context: string) {
  for (const forbidden of FORBIDDEN_DUTCH_STRINGS) {
    const regex = new RegExp(`\\b${forbidden.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    expect(
      regex.test(text),
      `Dutch leak "${forbidden}" found in ${context}:\n${text}`
    ).toBe(false);
  }
}

const ORIGINAL_ENV = { ...process.env };

describe('Comprehensive EN <-> NL Zero-Leak i18n Audit', () => {
  beforeEach(() => {
    process.env = { ...ORIGINAL_ENV };
    delete process.env.OPENROUTER_API_KEY;
    clearOpenRouterCache();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
    vi.restoreAllMocks();
  });

  it('produces classical English blazon with ZERO Dutch words across diverse coats of arms', () => {
    const lionVert = TEST_CRESTS[0].config;
    const lionShort = generateShortBlazon(lionVert, 'en');
    const lionFull = generateBlazon(lionVert, 'en');

    expect(lionShort).toBe('Vert, a lion rampant Or.');
    expect(lionFull).toContain('Vert, a lion rampant Or.');
    expect(lionFull).toContain(
      'On the shield a closed steel tilting helmet with torse and mantling Vert lined Or.'
    );
    expect(lionFull).toContain('Crest: a demi-lion rampant Or.');
    expect(lionFull).toContain(
      'Motto: "DEEP ROOTS, OPEN HORIZON" in gold letters on a scroll Vert.'
    );

    const eggermontShort = generateShortBlazon(TEST_CRESTS[1].config, 'en');
    expect(eggermontShort).toBe(
      'Azure, a triple mount Argent; in chief two peonies Argent seeded Or flanking an eight-pointed star Or.'
    );

    for (const tc of TEST_CRESTS) {
      assertZeroDutchLeak(generateShortBlazon(tc.config, 'en'), `shortBlazon (${tc.label})`);
      assertZeroDutchLeak(generateBlazon(tc.config, 'en'), `fullBlazon (${tc.label})`);
    }
  });

  it('generates 100% English DossierData and SymbolismStory with ZERO Dutch words', () => {
    for (const tc of TEST_CRESTS) {
      const dossier = generateDossier(tc.config, tc.answers, { locale: 'en' });
      const visibleText = extractVisibleDossierText(dossier);
      assertZeroDutchLeak(visibleText, `generateDossier (${tc.label})`);

      for (const cm of dossier.colorMeanings) {
        expect(cm.virtues).toHaveLength(3);
        for (const v of cm.virtues) {
          assertZeroDutchLeak(v, `colorMeaning virtue (${tc.label} / ${cm.tincture})`);
        }
      }

      const story = generateSymbolismStory(tc.config, tc.answers, { locale: 'en' });
      const storyVisibleText = [
        story.headline,
        ...story.items.flatMap((i) => [i.label, i.meaning]),
        ...story.paragraphs,
      ].join('\n');
      assertZeroDutchLeak(storyVisibleText, `generateSymbolismStory (${tc.label})`);
    }
  });

  it('generates 100% English Rule-of-Tincture Coach validation messages with ZERO Dutch words', () => {
    const brokenConfigs: CoatOfArmsConfig[] = [
      // Missing secondary field on divided shield
      {
        ...TEST_CRESTS[0].config,
        division: 'per-pale',
        secondaryFieldColor: undefined,
      },
      // Identical division tinctures
      {
        ...TEST_CRESTS[0].config,
        division: 'per-fess',
        fieldColor: 'azuur',
        secondaryFieldColor: 'azuur',
      },
      // Ordinary colour-on-colour + charge colour-on-colour
      {
        ...TEST_CRESTS[0].config,
        fieldColor: 'sinopel',
        ordinary: 'chevron',
        ordinaryColor: 'keel',
        chargeColor: 'azuur',
      },
      // Charge on ordinary metal-on-metal
      {
        ...TEST_CRESTS[0].config,
        fieldColor: 'azuur',
        ordinary: 'fess',
        ordinaryColor: 'goud',
        chargeColor: 'zilver',
        chargeLayout: 'with-ordinary',
      },
      // Chief-triad colour-on-colour violations
      {
        ...TEST_CRESTS[1].config,
        chiefChargeColor: 'keel',
        chiefCenterChargeColor: 'sinopel',
      },
      // Simplicity warnings (too many tinctures + busy composition)
      {
        ...TEST_CRESTS[0].config,
        division: 'per-pale',
        fieldColor: 'azuur',
        secondaryFieldColor: 'keel',
        ordinary: 'chevron',
        ordinaryColor: 'goud',
        chargeColor: 'zilver',
        chargeLayout: 'in-chief-two',
        chiefCharge: 'star-8',
        chiefChargeColor: 'goud',
      },
      // Clean valid crest
      TEST_CRESTS[0].config,
    ];

    for (const cfg of brokenConfigs) {
      const result = validateCoatOfArms(cfg, 'en');
      const blob = JSON.stringify({
        summary: result.summary,
        issues: result.issues,
      });
      assertZeroDutchLeak(blob, 'validateCoatOfArms(en)');
    }
  });

  it('never applies cross-locale NL aiDossierOverrides in EN mode and preserves coat of arms on locale switch', () => {
    const cfg = TEST_CRESTS[0].config;
    const dutchOverrides = {
      colorMeanings: [
        {
          tincture: 'sinopel' as const,
          name: 'Sinopel',
          commonName: 'Groen',
          hex: '#1F6341',
          role: 'Schildveld',
          summary: 'Sinopel verbeeldt vruchtbaarheid en hoop.',
          virtues: ['Vruchtbaarheid', 'Hoop', 'Harmonie'] as [string, string, string],
        },
        {
          tincture: 'goud' as const,
          name: 'Goud',
          commonName: 'Geel / Goud',
          hex: '#D4A72C',
          role: 'Leeuw',
          summary: 'Goud staat voor wijsheid en edelmoedigheid.',
          virtues: ['Wijsheid', 'Edelmoedigheid', 'Standvastigheid'] as [
            string,
            string,
            string,
          ],
        },
      ],
    };

    // Merging with mismatched aiDossierLocale ('nl' vs 'en') MUST discard NL overrides
    const merged = buildMergedDossier({
      config: cfg,
      surveyAnswers: TEST_CRESTS[0].answers,
      locale: 'en',
      aiDossierOverrides: dutchOverrides,
      aiDossierLocale: 'nl',
    });
    assertZeroDutchLeak(
      JSON.stringify(merged.colorMeanings),
      'buildMergedDossier cross-locale guard'
    );

    // Store behavior: switching locale NL -> EN clears aiDossierOverrides but keeps config & aiProposals intact!
    const store = useDesignStore.getState();
    store.resetAll();
    const synth = synthesizeFromSurvey(
      {
        familyName: 'Van Loo',
        originPlace: 'West Flanders',
        craftOrTradition: 'Forestry',
        foundedYear: '1840',
        values: ['vrijheid', 'wijsheid'],
        familyStory: '',
        motto: 'Deep roots, open horizon',
        mottoLatin: 'Radices Profundae, Horizon Apertus',
        useLatinOnRibbon: false,
      },
      { locale: 'nl' }
    );
    store.setAiLocale('nl');
    store.setAiProposals(synth.proposals, 'nl');
    store.setAiDossierOverrides(dutchOverrides, 'nl');
    const originalConfig = { ...useDesignStore.getState().config };
    const originalProposalCount = useDesignStore.getState().aiProposals?.length;

    // Toggle to EN
    useDesignStore.getState().setAiLocale('en');
    const afterToggle = useDesignStore.getState();
    expect(afterToggle.aiDossierOverrides).toBeNull();
    expect(afterToggle.aiDossierLocale).toBeNull();
    // Coat of arms and proposals MUST NOT be regenerated or lost
    expect(afterToggle.config).toEqual(originalConfig);
    expect(afterToggle.aiProposals?.length).toBe(originalProposalCount);

    // Late-arriving stale NL dossier response MUST be rejected when active aiLocale is 'en'
    useDesignStore.getState().setAiDossierOverrides(dutchOverrides, 'nl');
    expect(useDesignStore.getState().aiDossierOverrides).toBeNull();
  });

  it('POST /api/ai/dossier returns 100% English in local mode AND strips Dutch leaks from mocked OpenRouter output', async () => {
    const reqBody = {
      config: TEST_CRESTS[0].config,
      answers: TEST_CRESTS[0].answers,
      locale: 'en' as const,
    };

    // 1. Unconfigured local path -> must use locale: 'en' (zero Dutch!)
    const localRes = await dossierPost(
      new Request('http://localhost:3000/api/ai/dossier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reqBody),
      })
    );
    expect(localRes.status).toBe(200);
    const localJson = await localRes.json();
    expect(localJson.locale).toBe('en');
    assertZeroDutchLeak(
      extractVisibleDossierText(localJson.dossier),
      'POST /api/ai/dossier (local EN)'
    );

    // 2. Mocked OpenRouter slipping Dutch virtue bullets -> leak guard replaces with clean English virtues
    process.env.OPENROUTER_API_KEY = 'test-key-never-logged';
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  symbolDeepMeanings: [
                    {
                      chargeId: 'lion',
                      title: 'Golden Lion',
                      subtitle: 'Or on Vert',
                      paragraphs: [
                        'The golden lion stands as a timeless emblem of protective resolve for the Van Loo lineage.',
                        'Set against forest green, it unites woodland stewardship with steadfast courage across generations.',
                      ],
                    },
                  ],
                  colorMeanings: [
                    {
                      tincture: 'sinopel',
                      summary: 'Vert evokes woodland stewardship and hopeful growth.',
                      virtues: ['Vruchtbaarheid', 'Hoop', 'Harmonie'],
                    },
                    {
                      tincture: 'goud',
                      summary: 'Or represents luminous clarity and generosity.',
                      virtues: ['Wijsheid', 'Edelmoedigheid', 'Standvastigheid'],
                    },
                  ],
                  mottoPhilosophy: {
                    intro: 'The motto anchors the Van Loo ethos in three guiding principles.',
                    pillars: [
                      { title: 'Roots', description: 'Honouring ancestral ground and memory.' },
                      { title: 'Horizon', description: 'Welcoming the future with quiet courage.' },
                      { title: 'Stewardship', description: 'Tending what is entrusted to each generation.' },
                    ],
                  },
                }),
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const aiRes = await dossierPost(
      new Request('http://localhost:3000/api/ai/dossier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reqBody),
      })
    );
    expect(aiRes.status).toBe(200);
    const aiJson = await aiRes.json();
    expect(aiJson.source).toBe('openrouter');
    expect(aiJson.locale).toBe('en');
    assertZeroDutchLeak(
      extractVisibleDossierText(aiJson.dossier),
      'POST /api/ai/dossier (openrouter EN leak-guarded)'
    );
  });

  it('synthesizes proposals in EN with English blazon and zero Dutch leakage', () => {
    const result = synthesizeFromSurvey(
      {
        familyName: 'Miller',
        originPlace: 'Yorkshire',
        craftOrTradition: 'Architecture',
        foundedYear: '1890',
        values: ['wijsheid', 'integriteit'],
        customValues: ['Craftsmanship'],
        familyStory: 'Generations of stone builders.',
        motto: 'What is built with care endures',
        mottoLatin: 'Quod Cura Aedificatur, Manet',
        useLatinOnRibbon: false,
      },
      { locale: 'en' }
    );

    for (const proposal of result.proposals) {
      assertZeroDutchLeak(
        JSON.stringify({
          title: proposal.title,
          subtitle: proposal.subtitle,
          reasoning: proposal.reasoning,
          blazon: proposal.blazon,
        }),
        `synthesizeFromSurvey EN proposal (${proposal.id})`
      );
    }
  });
});
