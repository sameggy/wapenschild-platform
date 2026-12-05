import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST as valuesPost } from '@/app/api/ai/values/route';
import { POST as composePost } from '@/app/api/ai/compose/route';
import { getValue } from '@/data/surveyOptions';
import { clearOpenRouterCache } from '@/lib/ai/openrouter';
import { analyzeSurnameEtymology } from '@/lib/heraldry/etymology';
import { validateCoatOfArms } from '@/lib/heraldry/rules';
import { generateDossier } from '@/lib/heraldry/story';
import { synthesizeFromSurvey } from '@/lib/heraldry/synthesizer';
import { useDesignStore } from '@/store/designStore';
import type { EtymologyAnalysis, SurveyAnswers } from '@/types/heraldry';

const ORIGINAL_ENV = { ...process.env };

function jsonRequest(body: unknown): Request {
  return new Request('http://localhost:3000/api/test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('De-Eggermonted Synthesis & True Heraldic Diversity', () => {
  it('removes triple-mount from standvastigheid default suggestedCharges', () => {
    const standvastigheid = getValue('standvastigheid');
    expect(standvastigheid.suggestedCharges).not.toContain('triple-mount');
    expect(standvastigheid.suggestedCharges).toEqual(['oak', 'tower', 'anchor']);
  });

  it('gives Familie Huyghe from Lo-Reninge a bespoke polder coat of arms (zero Eggermont cloning)', () => {
    const huygheAnswers: SurveyAnswers = {
      familyName: 'Huyghe',
      originPlace: 'Lo-Reninge',
      craftOrTradition: '',
      foundedYear: '',
      values: ['standvastigheid', 'verbondenheid'],
      familyStory: '',
      motto: '',
      mottoLatin: '',
      useLatinOnRibbon: false,
    };

    const result = synthesizeFromSurvey(huygheAnswers);

    expect(result.proposals).toHaveLength(3);
    // Primary must NOT be the Eggermont clone (azuur + triple-mount + chief-triad + star-8)
    expect(result.primary.fieldColor).toBe('sinopel');
    expect(result.primary.mainCharge).not.toBe('triple-mount');
    expect(result.primary.chargeLayout).not.toBe('chief-triad');
    expect(result.primary.crestCharge).not.toBe('star-8');

    // None of the 3 proposals may contain triple-mount for a flat West-Flemish polder village
    for (const proposal of result.proposals) {
      expect(proposal.config.mainCharge).not.toBe('triple-mount');
      expect(proposal.config.chiefCharge).not.toBe('triple-mount');
      expect(proposal.config.chiefCenterCharge).not.toBe('triple-mount');
      expect(proposal.config.crestCharge).not.toBe('triple-mount');
      const check = validateCoatOfArms(proposal.config);
      expect(check.isValid).toBe(true);
      expect(check.score).toBe(100);
    }

    // All 3 proposals must be genuinely visually distinct in structure / palette
    const signatures = new Set(
      result.proposals.map(
        (p) =>
          `${p.config.fieldColor}|${p.config.division}|${p.config.ordinary}|${p.config.chargeLayout}`
      )
    );
    expect(signatures.size).toBe(3);
  });

  it('produces genuinely diverse tinctures, divisions/ordinaries, shapes, and charges across 6 different families', () => {
    const families: SurveyAnswers[] = [
      {
        familyName: 'Huyghe',
        originPlace: 'Lo-Reninge',
        craftOrTradition: 'Landbouw en akkerbouw',
        foundedYear: '',
        values: ['standvastigheid', 'verbondenheid'],
        familyStory: '',
        motto: '',
        mottoLatin: '',
        useLatinOnRibbon: false,
      },
      {
        familyName: 'Vermeulen',
        originPlace: 'Brugge',
        craftOrTradition: 'Ambacht en molenbouw',
        foundedYear: '',
        values: ['standvastigheid', 'integriteit'],
        familyStory: '',
        motto: '',
        mottoLatin: '',
        useLatinOnRibbon: false,
      },
      {
        familyName: 'De Smet',
        originPlace: 'Hasselt',
        craftOrTradition: 'Architectuur en steenhouwerij',
        foundedYear: '',
        values: ['integriteit', 'standvastigheid'],
        familyStory: '',
        motto: '',
        mottoLatin: '',
        useLatinOnRibbon: false,
      },
      {
        familyName: 'De Vries',
        originPlace: 'Friesland',
        craftOrTradition: 'Zeevaart en handel',
        foundedYear: '',
        values: ['moed', 'vrijheid'],
        familyStory: '',
        motto: '',
        mottoLatin: '',
        useLatinOnRibbon: false,
      },
      {
        familyName: 'Maeterlinck',
        originPlace: 'Gent',
        craftOrTradition: 'Muziek, literatuur en kunst',
        foundedYear: '',
        values: ['creativiteit', 'wijsheid'],
        familyStory: '',
        motto: '',
        mottoLatin: '',
        useLatinOnRibbon: false,
      },
      {
        familyName: 'Van der Linden',
        originPlace: 'Kempen',
        craftOrTradition: 'Bosbeheer en natuur',
        foundedYear: '',
        values: ['vrijheid', 'verbondenheid'],
        familyStory: '',
        motto: '',
        mottoLatin: '',
        useLatinOnRibbon: false,
      },
    ];

    const fieldColors = new Set<string>();
    const mainCharges = new Set<string>();
    const structures = new Set<string>();
    const crestCharges = new Set<string>();

    for (const answers of families) {
      const res = synthesizeFromSurvey(answers);
      fieldColors.add(res.primary.fieldColor);
      mainCharges.add(res.primary.mainCharge);
      structures.add(
        `${res.primary.division}|${res.primary.ordinary}|${res.primary.chargeLayout}`
      );
      if (res.primary.crestCharge) crestCharges.add(res.primary.crestCharge);

      for (const p of res.proposals) {
        expect(p.config.mainCharge).not.toBe('triple-mount');
        expect(validateCoatOfArms(p.config).score).toBe(100);
      }
    }

    expect(fieldColors.size).toBeGreaterThanOrEqual(4);
    expect(mainCharges.size).toBeGreaterThanOrEqual(4);
    expect(structures.size).toBeGreaterThanOrEqual(3);
    expect(crestCharges.size).toBeGreaterThanOrEqual(4);
  });

  it('uses matching aiEtymology to drive primary charge and field colour and guards locale leaks', () => {
    const answers: SurveyAnswers = {
      familyName: 'Huyghe',
      originPlace: 'Lo-Reninge',
      craftOrTradition: '',
      foundedYear: '',
      values: ['standvastigheid', 'verbondenheid'],
      customValues: ['Rust in de polder', 'Gastvrijheid'],
      familyStory: '',
      motto: '',
      mottoLatin: '',
      useLatinOnRibbon: false,
    };

    const dutchAiEtymology: EtymologyAnalysis = {
      surname: 'Huyghe',
      normalized: 'huyghe',
      literalMeaning: 'Geest & Helder Verstand (Hugo)',
      originNote:
        'Oud-Vlaams patroniem afgeleid van de Germaanse voornaam Hugo ("hugu": geest, inzicht, bezonnenheid).',
      parts: [{ morpheme: 'Huygh / Hugo', meaning: 'geest, scherp inzicht' }],
      suggestedCharge: 'eagle',
      suggestedTincture: 'keel',
      confidence: 'exact',
      locale: 'nl',
    };

    const synth = synthesizeFromSurvey(answers, {
      aiEtymology: dutchAiEtymology,
      locale: 'nl',
    });
    expect(synth.primary.mainCharge).toBe('eagle');
    expect(synth.primary.fieldColor).toBe('keel');
    expect(validateCoatOfArms(synth.primary).score).toBe(100);

    // Cross-locale guard: English aiEtymology MUST NOT leak into a Dutch dossier!
    const englishAiEtymology: EtymologyAnalysis = {
      ...dutchAiEtymology,
      literalMeaning: 'Spirit & Lucid Mind (Hugh)',
      originNote: 'Old Flemish patronymic from Germanic Hugo.',
      locale: 'en',
    };

    const nlDossier = generateDossier(synth.primary, answers, {
      locale: 'nl',
      aiEtymology: englishAiEtymology,
    });
    expect(nlDossier.etymology.literalMeaning).not.toBe('Spirit & Lucid Mind (Hugh)');
    expect(nlDossier.mottoPhilosophy.intro.toLowerCase()).toContain('rust in de polder');

    // Same-locale Dutch aiEtymology IS used cleanly
    const nlWithMatchingAi = generateDossier(synth.primary, answers, {
      locale: 'nl',
      aiEtymology: dutchAiEtymology,
    });
    expect(nlWithMatchingAi.etymology.literalMeaning).toBe(
      'Geest & Helder Verstand (Hugo)'
    );
  });
});

describe('POST /api/ai/values and POST /api/ai/compose', () => {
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

  it('POST /api/ai/values returns 6 context-adapted values offline and sanitizes OpenRouter responses', async () => {
    const localRes = await valuesPost(
      jsonRequest({
        familyName: 'Huyghe',
        originPlace: 'Lo-Reninge',
        craftOrTradition: 'Landbouw',
        locale: 'nl',
      })
    );
    expect(localRes.status).toBe(200);
    const localJson = await localRes.json();
    expect(localJson.source).toBe('local');
    expect(localJson.values).toHaveLength(6);
    expect(
      localJson.values.some(
        (v: { label: string; tincture: string }) =>
          v.label === 'Aardverbondenheid' && v.tincture === 'sinopel'
      )
    ).toBe(true);

    // Exclusions are respected and result is never empty
    const excludedRes = await valuesPost(
      jsonRequest({
        familyName: 'Huyghe',
        originPlace: 'Lo-Reninge',
        locale: 'en',
        excludeLabels: ['Rootedness in the Land', 'Quiet Perseverance'],
      })
    );
    expect(excludedRes.status).toBe(200);
    const excludedJson = await excludedRes.json();
    expect(excludedJson.values).toHaveLength(6);
    expect(
      excludedJson.values.some(
        (v: { label: string }) => v.label === 'Rootedness in the Land'
      )
    ).toBe(false);

    // Configured OpenRouter with invalid tincture/mappedValueId -> safely sanitized & padded to 6
    process.env.OPENROUTER_API_KEY = 'test-key-never-logged';
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  values: [
                    {
                      id: 'ijzer-trouw',
                      label: 'Poldertrouw',
                      description: 'Standvastige zorg voor grond en familie.',
                      mappedValueId: 'standvastigheid',
                      tincture: 'sinopel',
                      reason: 'Geworteld in Lo-Reninge.',
                    },
                    {
                      id: 'bad-enum',
                      label: 'Open Erf',
                      description: 'Gastvrijheid voor buren en familie.',
                      mappedValueId: 'NOT_A_VALUE',
                      tincture: 'NOT_A_COLOR',
                      reason: 'Westhoekse warmte.',
                    },
                  ],
                }),
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const aiRes = await valuesPost(
      jsonRequest({
        familyName: 'Huyghe',
        originPlace: 'Lo-Reninge',
        locale: 'nl',
      })
    );
    expect(aiRes.status).toBe(200);
    const aiJson = await aiRes.json();
    expect(aiJson.source).toBe('openrouter');
    expect(aiJson.values).toHaveLength(6);
    expect(aiJson.values[0].label).toBe('Poldertrouw');
    expect(aiJson.values[0].tincture).toBe('sinopel');
    // Invalid enums replaced by canonical values
    expect(aiJson.values[1].label).toBe('Open Erf');
    expect(aiJson.values[1].mappedValueId).not.toBe('NOT_A_VALUE');
    expect(aiJson.values[1].tincture).not.toBe('NOT_A_COLOR');
  });

  it('POST /api/ai/compose falls back safely offline and strips forbidden triple-mount + fixes contrast from AI', async () => {
    const localRes = await composePost(
      jsonRequest({
        answers: {
          familyName: 'Huyghe',
          originPlace: 'Lo-Reninge',
          values: ['standvastigheid', 'verbondenheid'],
          customValues: ['Poldertrouw'],
        },
        locale: 'nl',
      })
    );
    expect(localRes.status).toBe(200);
    const localJson = await localRes.json();
    expect(localJson.source).toBe('local');
    expect(localJson.proposals).toHaveLength(3);
    for (const p of localJson.proposals) {
      expect(p.config.mainCharge).not.toBe('triple-mount');
      expect(validateCoatOfArms(p.config).score).toBe(100);
    }

    // Configured OpenRouter tries to sneak in triple-mount + colour-on-colour violation for Huyghe
    process.env.OPENROUTER_API_KEY = 'test-key-never-logged';
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  proposals: [
                    {
                      id: 'voorstel',
                      title: 'Polderwapen Huyghe',
                      subtitle: 'Sinopel met golvende rivierband voor Lo-Reninge',
                      reasoning:
                        'Verbindt de vruchtbare velden rond Lo-Reninge met de waterlopen van de Westhoek.',
                      shieldShape: 'spanish',
                      division: 'plain',
                      fieldColor: 'sinopel',
                      ordinary: 'fess-wavy',
                      ordinaryColor: 'azuur', // intentional colour-on-colour violation -> autoFixed!
                      mainCharge: 'triple-mount', // forbidden for flat Lo-Reninge -> stripped!
                      chargeColor: 'goud',
                      chargeLayout: 'single',
                      ornaments: 'full',
                      crestCharge: 'wheat',
                    },
                    {
                      id: 'klassiek',
                      title: 'Gedeeld Westhoekschild',
                      subtitle: 'Tweeveldig schild van sinopel en sabel',
                      reasoning:
                        'Brengt de vruchtbare kleigrond en nuchtere standvastigheid samen in een rustig gedeeld schild.',
                      shieldShape: 'english',
                      division: 'per-pale',
                      fieldColor: 'sinopel',
                      secondaryFieldColor: 'sabel',
                      ordinary: 'none',
                      mainCharge: 'windmill',
                      chargeColor: 'goud',
                      chargeLayout: 'single',
                      ornaments: 'full',
                      crestCharge: 'windmill',
                    },
                    {
                      id: 'herautstuk',
                      title: 'Vlaamse Keper',
                      subtitle: 'Keel met gouden keper en korenschoven',
                      reasoning:
                        'Verbeeldt huis, bescherming en gedeelde oogst in krachtige Vlaamse tincturen.',
                      shieldShape: 'french',
                      division: 'plain',
                      fieldColor: 'keel',
                      ordinary: 'chevron',
                      ordinaryColor: 'goud',
                      mainCharge: 'wheat',
                      chargeColor: 'goud',
                      chargeLayout: 'in-chief-two',
                      chiefCharge: 'oak',
                      chiefChargeColor: 'zilver',
                      ornaments: 'full',
                      crestCharge: 'oak',
                    },
                  ],
                }),
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const aiRes = await composePost(
      jsonRequest({
        answers: {
          familyName: 'Huyghe',
          originPlace: 'Lo-Reninge',
          values: ['standvastigheid', 'verbondenheid'],
        },
        locale: 'nl',
      })
    );
    expect(aiRes.status).toBe(200);
    const aiJson = await aiRes.json();
    expect(aiJson.source).toBe('openrouter');
    expect(aiJson.proposals).toHaveLength(3);
    expect(aiJson.proposals[0].title).toBe('Polderwapen Huyghe');
    expect(aiJson.proposals[0].config.mainCharge).not.toBe('triple-mount');
    expect(aiJson.proposals[1].config.division).toBe('per-pale');
    expect(aiJson.proposals[1].config.mainCharge).toBe('windmill');
    expect(aiJson.proposals[2].config.ordinary).toBe('chevron');

    for (const p of aiJson.proposals) {
      const check = validateCoatOfArms(p.config);
      expect(check.isValid).toBe(true);
      expect(check.score).toBe(100);
      expect(p.blazon.length).toBeGreaterThan(20);
    }
  });
});

describe('designStore AI Locale, Proposals & CustomValues Extensions', () => {
  it('clears stale cross-locale AI state on locale change and applies aiProposals cleanly', () => {
    const store = useDesignStore.getState();
    store.resetAll();

    store.updateSurvey({
      familyName: 'Huyghe',
      originPlace: 'Lo-Reninge',
      customValues: ['Poldertrouw', 'Open Tafel'],
    });
    expect(useDesignStore.getState().surveyAnswers.customValues).toEqual([
      'Poldertrouw',
      'Open Tafel',
    ]);

    const enEtymology = {
      ...analyzeSurnameEtymology('Huyghe', 'en'),
      suggestedCharge: 'swan' as const,
      suggestedTincture: 'purper' as const,
      confidence: 'exact' as const,
    };
    useDesignStore.getState().setAiEtymology(enEtymology, 'en');
    expect(useDesignStore.getState().aiLocale).toBe('en');
    expect(useDesignStore.getState().aiEtymology?.locale).toBe('en');
    expect(useDesignStore.getState().config.mainCharge).toBe('swan');
    expect(useDesignStore.getState().config.fieldColor).toBe('purper');

    // Setting AI proposals immediately updates active proposals & config
    const customProposals = synthesizeFromSurvey(
      {
        ...useDesignStore.getState().surveyAnswers,
        familyName: 'Huyghe',
        originPlace: 'Lo-Reninge',
      },
      { locale: 'en' }
    ).proposals;
    useDesignStore.getState().setAiProposals(customProposals, 'en');
    expect(useDesignStore.getState().aiProposals).toHaveLength(3);
    expect(useDesignStore.getState().proposals).toEqual(customProposals);
    expect(useDesignStore.getState().config).toEqual(customProposals[0].config);

    // Switching locale to 'nl' preserves aiProposals & active config (never regenerates coat of arms)
    // while clearing cross-locale AI etymology and dossier text overrides so text re-translates
    useDesignStore.getState().setAiLocale('nl');
    const afterSwitch = useDesignStore.getState();
    expect(afterSwitch.aiLocale).toBe('nl');
    expect(afterSwitch.aiEtymology).toBeNull();
    expect(afterSwitch.aiProposals).toEqual(customProposals);
    expect(afterSwitch.config).toEqual(customProposals[0].config);
    expect(afterSwitch.aiDossierText).toBeNull();
    expect(afterSwitch.aiDossierOverrides).toBeNull();
  });
});
