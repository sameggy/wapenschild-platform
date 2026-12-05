# Wapenatelier — Ontwerp uw authentiek familiewapen

**Live demo:** [https://sameggy.github.io/wapenschild-platform/](https://sameggy.github.io/wapenschild-platform/)

**Wapenatelier** is a Swiss-editorial Dutch & Flemish heraldry studio for designing authentic personal family coats of arms (*burgerlijke familiewapens*). Built with Next.js (static export), TypeScript, Tailwind CSS v4, and Zustand, it runs 100% client-side with zero external API dependencies.

## Kernfuncties

- **4-stappen verhaalgedreven interview (`/wizard`)**: Begeleid familieverhaal zonder heraldiekjargon — van familienaam, herkomst en roeping (met directe etymologiekaart), kernwaarden en familieverhaal, persoonlijke Nederlandse wapenspreuk, tot 3 uitgewerkte voorstellen met persoonlijk symboliekverhaal (*Waarom dit wapen bij jullie past*).
- **Etymologie- & sprekend-wapen-engine (80+ naamstammen)**: Analyseert Nederlandse en Vlaamse familienamen (zoals *Eggermont*, *Vermeulen*, *Van Dijk*, *De Vries*, *De Vos*, *Bakker*), legt hun taalkundige herkomst uit en vertaalt naam, streek en beroep naar authentieke *sprekende* composities.
- **Persoonlijke Nederlandse wapenspreuk-synthesizer**: Genereert op maat gemaakte, eigentijdse Nederlandse wapenspreuken vanuit naam, herkomst, roeping en waarden — met een optionele klassieke Latijnse variant op het lint.
- **19 vectoriële wapenfiguren & klassieke composities**: Handgetekende heraldische SVG-figuren (waaronder leeuw, adelaar, pioenroos, grondverankerde drieberg, windmolen, korenaren, eik, anker, sleutels, hert, zwaan, ster, burcht) met ondersteuning voor schildhoofd-triades (*chief-triad*) en traditionele verdelingen.
- **Authentieke heraldische regels & blazoenering**: Realtime controle op de **kleurregel** (*Rule of Tincture* — geen kleur op kleur, geen metaal op metaal) met 100-puntenscore, directe correctie met één klik, en automatische generatie van een formele Nederlandse *blazoenering*.
- **Weergavemodi**: Bekijk uw wapen in traditionele heraldische **kleur**, als **lakzegel**, **gouden zegelring**, of **gravure**.
- **Wapenstudio (`/configurator`)**: Verfijnde Zwitsers-redactionele studio met volledige controle over tincturen, verdelingen, wapenfiguren (incl. schildhoofd-triade), ornamenten (helm, dekkleden, helmkroon, helmteken, wapenspreuk), kleurregel-coach, ongedaan maken/opnieuw uitvoeren (*undo/redo*) en lokale opslag.
- **7-secties Wapendossier & printbare A4 Wapenbrief (`/result`)**: Redactioneel familiedossier met symboolmedaillons en verweven familiecontext, plus een strakke typografische A4-wapenbrief geoptimaliseerd voor afdrukken (`@media print`) met formele blazoenering en verwijzing naar de *Vlaamse Heraldische Raad (VHR)* en *CBG / NGH*.
- **Export & delen**: Directe export naar opzichzelfstaande schaalbare **SVG** (met `<title>` en `<desc>`), hoge-resolutie **PNG** (`2048×2400`), en stateloze **deellinks** (`?w=...`).

## Lokaal ontwikkelen

Vereisten: Node.js 22+ en npm.

```bash
# Afhankelijkheden installeren
npm install

# Ontwikkelserver starten (http://localhost:3000)
npm run dev

# Unit tests uitvoeren (Vitest)
npm run test:run

# Typecheck & lint
npx tsc --noEmit
npm run lint

# Statische productiebuild (output in ./out)
npm run build

# Statische build met GitHub Pages basePath
NEXT_PUBLIC_BASE_PATH=/wapenschild-platform npm run build
```

## Deployment

De applicatie wordt automatisch als statische site gebouwd en gedeployed naar **GitHub Pages** via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) bij elke push naar `main`.
