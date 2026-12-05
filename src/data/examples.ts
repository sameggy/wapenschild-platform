import type {
  CoatOfArmsConfig,
  ExampleCrest,
  SurveyAnswers,
} from '@/types/heraldry';

export const DEFAULT_SURVEY_ANSWERS: SurveyAnswers = {
  familyName: '',
  foundedYear: '',
  region: 'handelsstad',
  heritages: ['ambacht'],
  values: ['trouw', 'edelmoedigheid'],
  preferredCharge: undefined,
  preferredOrdinary: undefined,
  preferredShieldShape: 'spanish',
  preferredOrnaments: 'full',
  motto: 'Standvastig in Trouw',
  mottoTranslation: 'Standvastig in Trouw',
};

export const EXAMPLE_CRESTS: ExampleCrest[] = [
  {
    id: 'van-den-berg',
    familyName: 'Van den Berg',
    regionLabel: 'Vlaamse Ardennen & Limburg',
    tagline: 'Sprekend wapen — drieberg en sterren op sabel',
    isHeroPreset: true,
    cantingNote:
      'De familienaam "Berg" klinkt direct door in de gouden drieberg — een schoolvoorbeeld van een sprekend wapen.',
    config: {
      familyName: 'Van den Berg',
      foundedYear: '1642',
      shieldShape: 'spanish',
      division: 'plain',
      fieldColor: 'sabel',
      ordinary: 'chevron',
      ordinaryColor: 'goud',
      mainCharge: 'triple-mount',
      chargeColor: 'goud',
      chargeLayout: 'in-chief-two',
      chiefCharge: 'star-8',
      chiefChargeColor: 'goud',
      ornaments: 'full',
      crestCharge: 'triple-mount',
      motto: 'Standvastig in Trouw',
      mottoTranslation: 'Standvastig in Trouw',
      showMotto: true,
    },
    blazon:
      'In sabel een keper van goud, vergezeld van een drieberg van goud in de schildvoet en twee achtpuntige sterren van goud in het schildhoofd. Op het schild een gesloten steekhelm van staal, met wrong en dekkleden van sabel, gevoerd van goud. Helmteken: een drieberg van goud. Wapenspreuk: "STANDVASTIG IN TROUW" in gouden letters op een lint van sabel.',
    story:
      'Het veld van sabel verbeeldt de rustige standvastigheid van een heuvelgeslacht, terwijl de gouden keper het beschermende dak en het ambacht symboliseert. De drieberg vormt een sprekende verwijzing naar de familienaam, bekroond door twee gouden achtpuntige sterren als bakens voor toekomstige generaties.',
  },
  {
    id: 'de-vries',
    familyName: 'De Vries',
    regionLabel: 'Kust & Noordelijke Zeevaart',
    tagline: 'Maritieme traditie — zeilschip en golvende zilveren balk',
    isHeroPreset: true,
    cantingNote:
      'De naam "De Vries" verwijst naar de kust- en zeevaarttraditie van de noordelijke Lage Landen.',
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
      motto: 'Over Water en Tijd',
      mottoTranslation: 'Over Water en Tijd',
      showMotto: true,
    },
    blazon:
      'In azuur een golvende dwarsbalk van zilver, vergezeld van een driemaster zeilschip van goud. Op het schild een gesloten steekhelm van staal, met wrong en dekkleden van azuur, gevoerd van goud. Helmteken: een achtpuntige ster van goud tussen een vlucht. Wapenspreuk: "OVER WATER EN TIJD" in gouden letters op een lint van azuur.',
    story:
      'Azuur en een golvende zilveren dwarsbalk roepen onmiddellijk kust, getijde en verre reizen op. Het gouden zeilschip herinnert aan ondernemingszin en handel over zee, terwijl de ster in het helmteken koers en trouw aangeeft.',
  },
  {
    id: 'vermeulen',
    familyName: 'Vermeulen',
    regionLabel: 'Vlaamse & Brabantse Molenstreek',
    tagline: 'Sprekend ambachtswapen — windmolen en korenschoven',
    isHeroPreset: true,
    cantingNote:
      '"Vermeulen" (van der Meulen) betekent letterlijk "van de molen", direct verbeeld door de gouden windmolen.',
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
      motto: 'Door Arbeid en Trouw',
      mottoTranslation: 'Door Arbeid en Trouw',
      showMotto: true,
    },
    blazon:
      'In keel een windmolen van goud, en een schildhoofd van goud beladen met twee gebonden korenschoven van keel. Op het schild een gesloten steekhelm van staal, met wrong en dekkleden van keel, gevoerd van goud. Helmteken: vier gekruiste molenwieken van goud. Wapenspreuk: "DOOR ARBEID EN TROUW" in gouden letters op een lint van keel.',
    story:
      'In krachtig keel en warm goud brengt dit sprekende wapen het eeuwenoude molenaarsambacht tot leven. De windmolen in het hoofdveld en de rode korenschoven in het gouden schildhoofd verbeelden vlijt, vernuft en de gedeelde oogst.',
  },
  {
    id: 'peeters',
    familyName: 'Peeters',
    regionLabel: 'Antwerpen & Kempen',
    tagline: 'Klassieke triade — drie gouden sleutels op keel',
    isHeroPreset: true,
    cantingNote:
      'De naam "Peeters" (afgeleid van Petrus) draagt historisch de sleutel als herkenbaar attribuut.',
    config: {
      familyName: 'Peeters',
      foundedYear: '1594',
      shieldShape: 'english',
      division: 'plain',
      fieldColor: 'keel',
      ordinary: 'none',
      mainCharge: 'key',
      chargeColor: 'goud',
      chargeLayout: 'three-2-1',
      ornaments: 'full',
      crestCharge: 'key',
      motto: 'Fortiter et Fideliter',
      mottoTranslation: 'Moedig en Trouw',
      showMotto: true,
    },
    blazon:
      'In keel drie rechtopstaande sleutels van goud, geplaatst twee en een. Op het schild een gesloten steekhelm van staal, met wrong en dekkleden van keel, gevoerd van goud. Helmteken: een rechtopstaande sleutel van goud. Wapenspreuk: "FORTITER ET FIDELITER" in gouden letters op een lint van keel.',
    story:
      'Een toonbeeld van heraldische eenvoud: drie gouden sleutels in de klassieke 2-1-plaatsing op een krachtig veld van keel. Zij verbeelden vertrouwen, betrouwbaar beheer en de historische oorsprong van de naam Peeters.',
  },
  {
    id: 'van-dijk',
    familyName: 'Van Dijk',
    regionLabel: 'Rivierenland & Polders',
    tagline: 'Waterbouwkunst — gouden brug over golvend zilver',
    isHeroPreset: false,
    cantingNote:
      'De dijk- en waternaam "Van Dijk" komt samen in de stenen boogbrug en de golvende zilveren rivierband.',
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
      ornaments: 'helmet',
      crestCharge: 'swan',
      motto: 'Wij Bouwen Bruggen',
      mottoTranslation: 'Wij Bouwen Bruggen',
      showMotto: true,
    },
    blazon:
      'In azuur een golvende dwarsbalk van zilver, vergezeld van een drieboogs brug van goud in de schildvoet en twee zwanen van zilver in het schildhoofd. Op het schild een gesloten steekhelm van staal, met wrong en dekkleden van azuur, gevoerd van zilver. Wapenspreuk: "WIJ BOUWEN BRUGGEN" in zilveren letters op een lint van azuur.',
    story:
      'Geworteld in het rivieren- en polderlandschap verbindt dit wapen waterbouwkunst met gastvrije openheid. De brug staat voor blijvende verbinding tussen oevers en generaties, begeleid door twee zilveren zwanen.',
  },
  {
    id: 'lindenberg',
    familyName: 'Lindenberg',
    regionLabel: 'Kempen, Veluwe & Bosstreek',
    tagline: 'Natuur & generaties — gouden eik en zilveren rozen op sinopel',
    isHeroPreset: false,
    cantingNote:
      'De boom- en heuvelnaam "Lindenberg" vindt uitdrukking in het groene veld, de krachtige boom en de keper.',
    config: {
      familyName: 'Lindenberg',
      foundedYear: '1792',
      shieldShape: 'french',
      division: 'plain',
      fieldColor: 'sinopel',
      ordinary: 'chevron',
      ordinaryColor: 'goud',
      mainCharge: 'oak',
      chargeColor: 'goud',
      chargeLayout: 'in-chief-two',
      chiefCharge: 'rose',
      chiefChargeColor: 'zilver',
      ornaments: 'full',
      crestCharge: 'oak',
      motto: 'Diepe Wortels, Hoge Kruin',
      mottoTranslation: 'Diepe Wortels, Hoge Kruin',
      showMotto: true,
    },
    blazon:
      'In sinopel een keper van goud, vergezeld van een uitgerukte eik van goud in de schildvoet en twee vijfbladige rozen van zilver in het schildhoofd. Op het schild een gesloten steekhelm van staal, met wrong en dekkleden van sinopel, gevoerd van goud. Helmteken: een eikentak met eikels van goud. Wapenspreuk: "DIEPE WORTELS, HOGE KRUIN" in gouden letters op een lint van sinopel.',
    story:
      'Sinopel geeft dit familiewapen een rijke, natuurlijke rust. De gouden boom symboliseert een diepgeworteld geslacht dat bescherming biedt, terwijl de twee zilveren vijfbladige rozen herinneren aan warmte, bloei en genegenheid.',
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
