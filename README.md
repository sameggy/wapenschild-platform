# Wapenatelier — Ontwerp uw authentiek familiewapen

**Live demo:** [https://sameggy.github.io/wapenschild-platform/](https://sameggy.github.io/wapenschild-platform/)

**Wapenatelier** is an archival Dutch & Flemish heraldry studio for designing authentic personal family coats of arms (*burgerlijke familiewapens*). Built with Next.js (static export), TypeScript, Tailwind CSS v4, and Zustand, it runs 100% client-side with zero external API dependencies.

## Kernfuncties

- **6-stappen familieverhaal-vragenlijst (`/wizard`)**: Begeleide vragenlijst over familienaam en streek, erfgoed en ambacht, kernwaarden, compositie & symbool, stijl & wapenspreuk, en 3 uitgewerkte voorstellen met live voorbeeld.
- **Sprekend wapen-engine (48 stamwoorden)**: Herkent Nederlandse en Vlaamse familienamen (zoals *Vermeulen*, *Van den Berg*, *De Vos*, *Bakker*, *Van Dijk*) en stelt direct passende *sprekende* wapenfiguren en historische toelichting voor.
- **Authentieke heraldische regels & blazoenering**: Realtime controle op de **kleurregel** (*Rule of Tincture* — geen kleur op kleur, geen metaal op metaal) met 100-puntenscore, directe correctie met één klik, en automatische generatie van een formele Nederlandse *blazoenering*.
- **18 vectoriële wapenfiguren**: Handgetekende heraldische SVG-figuren (o.a. leeuw, adelaar, windmolen, korenaren, eik, anker, sleutels, hert, zwaan, ster, burcht) op klassieke schildvormen en verdelingen.
- **Weergavemodi**: Bekijk uw wapen in traditionele heraldische **kleur**, als **lakzegel**, **gouden zegelring**, of **gravure**.
- **Fijnregeling-studio (`/configurator`)**: Volledige controle over tincturen, verdelingen, stukken, ornamenten (helm, dekkleden, helmkroon, helmteken, wapenspreuk), ongedaan maken/opnieuw uitvoeren (*undo/redo*) en lokale opslag.
- **Printbare A4 Wapenbrief (`/result`)**: Archivaal vormgegeven certificaat geoptimaliseerd voor A4-afdrukken (`@media print`), inclusief formele blazoenering, symboliekverhaal en verwijzing naar de *Vlaamse Heraldische Raad (VHR)* en *CBG / NGH*.
- **Export & delen**: Directe export naar schaalbare **SVG** (met `<title>` en `<desc>`), hoge-resolutie **PNG** (`2048×2400`), en stateloze **deellinks** (`?w=...`).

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
