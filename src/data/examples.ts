import type {
  CoatOfArmsConfig,
  ExampleCrest,
  SurveyAnswers,
} from '@/types/heraldry';

export const DEFAULT_SURVEY_ANSWERS: SurveyAnswers = {
  familyName: '',
  originPlace: '',
  craftOrTradition: '',
  foundedYear: '',
  values: ['standvastigheid', 'verbondenheid'],
  familyStory: '',
  motto: '',
  mottoLatin: '',
  useLatinOnRibbon: false,
};

export const EXAMPLE_CRESTS: ExampleCrest[] = [
  {
    id: 'eggermont',
    familyName: 'Eggermont',
    regionLabel: 'Leuven & Vlaams-Brabant',
    tagline: 'Steile berg — drieberg, pioenen en gouden ster op azuur',
    isHeroPreset: true,
    cantingNote:
      'Eggermont is de Vlaamse vernederlandsing van het Franse "Aigremont" (scherpe/steile berg), sprekend verbeeld door de zilveren drieberg.',
    surveyAnswers: {
      familyName: 'Eggermont',
      originPlace: 'Leuven / Gasthuisberg',
      craftOrTradition: 'Geneeskunde, zorg en wetenschappelijk onderzoek',
      foundedYear: '2026',
      values: ['dienstbaarheid', 'bescheidenheid', 'verbondenheid'],
      familyStory:
        'Geworteld in de zorg voor mensen en medische wetenschap rond Gasthuisberg, met de overtuiging dat wie anderen vooruit helpt zelf groeit.',
      motto: 'Door anderen op te tillen, stijgen wij',
      mottoLatin: 'Levando Alios Ascendimus',
      useLatinOnRibbon: false,
    },
    config: {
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
      useLatinMotto: false,
      mottoTranslation: 'Levando Alios Ascendimus',
      showMotto: true,
    },
    blazon:
      'In azuur, een drieberg van zilver; vergezeld in het schildhoofd van twee pioenen van zilver, geknopt van goud, ter weerszijden van een achtpuntige ster van goud. Op het schild een gesloten steekhelm van staal, met wrong en dekkleden van azuur, gevoerd van zilver. Helmteken: een achtpuntige ster van goud. Wapenspreuk: "DOOR ANDEREN OP TE TILLEN, STIJGEN WIJ" in zilveren letters op een lint van azuur.',
    story:
      'Op een klassiek veld van azuur verrijst een zilveren drieberg als directe verwijzing naar "Aigremont" (steile berg). In het schildhoofd flankeren twee zilveren pioenen — symbool van geneeskunde en toegewijde zorg — een gouden achtpuntige ster als kompas van kennis en hoop.',
  },
  {
    id: 'vermeulen',
    familyName: 'Vermeulen',
    regionLabel: 'Vlaamse & Brabantse Molenstreek',
    tagline: 'Sprekend ambachtswapen — windmolen en korenschoven',
    isHeroPreset: true,
    cantingNote:
      '"Vermeulen" (van der Meulen) betekent letterlijk "van de molen", rechtstreeks verbeeld door de gouden windmolen.',
    surveyAnswers: {
      familyName: 'Vermeulen',
      originPlace: 'Brugge & West-Vlaanderen',
      craftOrTradition: 'Ambacht, bouwkunst en graanverwerking',
      foundedYear: '1685',
      values: ['standvastigheid', 'integriteit', 'verbondenheid'],
      familyStory:
        'Generaties vakmensen die met geduld, eerlijk materiaal en wederzijds vertrouwen duurzame werken nalieten.',
      motto: 'Wat met zorg wordt gebouwd, blijft staan',
      mottoLatin: 'Quod Cura Aedificatur, Manet',
      useLatinOnRibbon: false,
    },
    config: {
      familyName: 'Vermeulen',
      foundedYear: '1685',
      shieldShape: 'spanish',
      division: 'plain',
      fieldColor: 'keel',
      ordinary: 'chief',
      ordinaryColor: 'goud',
      mainCharge: 'windmill',
      chargeColor: 'goud',
      chargeLayout: 'with-ordinary',
      chiefCharge: 'wheat',
      chiefChargeColor: 'keel',
      ornaments: 'full',
      crestCharge: 'windmill',
      motto: 'Wat met zorg wordt gebouwd, blijft staan',
      mottoLatin: 'Quod Cura Aedificatur, Manet',
      useLatinMotto: false,
      mottoTranslation: 'Quod Cura Aedificatur, Manet',
      showMotto: true,
    },
    blazon:
      'In keel een windmolen van goud, en een schildhoofd van goud beladen met drie korenschoven van keel. Op het schild een gesloten steekhelm van staal, met wrong en dekkleden van keel, gevoerd van goud. Helmteken: vier gekruiste molenwieken van goud. Wapenspreuk: "WAT MET ZORG WORDT GEBOUWD, BLIJFT STAAN" in gouden letters op een lint van keel.',
    story:
      'In krachtig keel en warm goud brengt dit sprekende wapen het eeuwenoude molenaarsambacht tot leven. De windmolen in het hoofdveld en de rode korenschoven in het gouden schildhoofd verbeelden vlijt, vernuft en gedeelde oogst.',
  },
  {
    id: 'van-dijk',
    familyName: 'Van Dijk',
    regionLabel: 'Rivierenland & Scheldepolders',
    tagline: 'Waterbouwkunst — gouden brug over golvend zilver',
    isHeroPreset: true,
    cantingNote:
      'De dijk- en waternaam "Van Dijk" komt samen in de stenen boogbrug en de golvende zilveren rivierband.',
    surveyAnswers: {
      familyName: 'Van Dijk',
      originPlace: 'Antwerpen & Scheldeland',
      craftOrTradition: 'Waterbouwkunst, bruggenbouw en techniek',
      foundedYear: '1750',
      values: ['verbondenheid', 'standvastigheid', 'dienstbaarheid'],
      familyStory:
        'Altijd gericht op het verbinden van oevers, dorpen en generaties langs het water.',
      motto: 'Wij bouwen bruggen tussen generaties',
      mottoLatin: 'Pontes Inter Aetates',
      useLatinOnRibbon: false,
    },
    config: {
      familyName: 'Van Dijk',
      foundedYear: '1750',
      shieldShape: 'spanish',
      division: 'plain',
      fieldColor: 'azuur',
      ordinary: 'fess-wavy',
      ordinaryColor: 'zilver',
      mainCharge: 'bridge',
      chargeColor: 'goud',
      chargeLayout: 'in-chief-two',
      chiefCharge: 'swan',
      chiefChargeColor: 'zilver',
      ornaments: 'full',
      crestCharge: 'swan',
      motto: 'Wij bouwen bruggen tussen generaties',
      mottoLatin: 'Pontes Inter Aetates',
      useLatinMotto: false,
      mottoTranslation: 'Pontes Inter Aetates',
      showMotto: true,
    },
    blazon:
      'In azuur een golvende dwarsbalk van zilver, vergezeld van een drieboogs brug van goud in de schildvoet en twee zwanen van zilver in het schildhoofd. Op het schild een gesloten steekhelm van staal, met wrong en dekkleden van azuur, gevoerd van goud. Helmteken: een uitkomende zwaan van goud. Wapenspreuk: "WIJ BOUWEN BRUGGEN TUSSEN GENERATIES" in gouden letters op een lint van azuur.',
    story:
      'Geworteld in het rivieren- en polderlandschap verbindt dit wapen waterbouwkunst met gastvrije openheid. De gouden brug staat voor duurzame verbinding tussen oevers en generaties, begeleid door twee zilveren zwanen.',
  },
  {
    id: 'de-vries',
    familyName: 'De Vries',
    regionLabel: 'Friesland & Noordzeekust',
    tagline: 'Maritieme traditie — zeilschip en golvende zilveren balk',
    isHeroPreset: true,
    cantingNote:
      'De naam "De Vries" verwijst naar de noordelijke kust- en zeevaarttraditie van de Lage Landen.',
    surveyAnswers: {
      familyName: 'De Vries',
      originPlace: 'Friesland & Noordzeekust',
      craftOrTradition: 'Zeevaart, handel en internationale reizen',
      foundedYear: '1718',
      values: ['moed', 'vrijheid', 'standvastigheid'],
      familyStory:
        'Ondernemend en koersvast over open water, met steeds een veilige thuishaven voor de familie.',
      motto: 'Koersvast door elke stroming',
      mottoLatin: 'Per Undas Constantes',
      useLatinOnRibbon: false,
    },
    config: {
      familyName: 'De Vries',
      foundedYear: '1718',
      shieldShape: 'french',
      division: 'plain',
      fieldColor: 'azuur',
      ordinary: 'fess-wavy',
      ordinaryColor: 'zilver',
      mainCharge: 'ship',
      chargeColor: 'goud',
      chargeLayout: 'single',
      ornaments: 'full',
      crestCharge: 'star-8',
      motto: 'Koersvast door elke stroming',
      mottoLatin: 'Per Undas Constantes',
      useLatinMotto: false,
      mottoTranslation: 'Per Undas Constantes',
      showMotto: true,
    },
    blazon:
      'In azuur een golvende dwarsbalk van zilver, vergezeld van een driemaster zeilschip van goud. Op het schild een gesloten steekhelm van staal, met wrong en dekkleden van azuur, gevoerd van goud. Helmteken: een achtpuntige ster van goud. Wapenspreuk: "KOERSVAST DOOR ELKE STROMING" in gouden letters op een lint van azuur.',
    story:
      'Azuur en een golvende zilveren dwarsbalk roepen onmiddellijk kust, getijde en verre horizonten op. Het gouden zeilschip herinnert aan ondernemingszin en handel over zee, terwijl de ster in het helmteken koers en vrijheid aangeeft.',
  },
];

export const HERO_PRESETS: ExampleCrest[] = EXAMPLE_CRESTS.filter(
  (crest) => crest.isHeroPreset
);

export const DEFAULT_CREST_CONFIG: CoatOfArmsConfig = {
  ...EXAMPLE_CRESTS[0].config,
};

export function getExampleCrestById(id: string): ExampleCrest | undefined {
  return EXAMPLE_CRESTS.find((c) => c.id === id);
}
