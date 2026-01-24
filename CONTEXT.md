# Wapenschild Platform - Project Context

> Laatst bijgewerkt: 24 januari 2026 (v3 - OpenAI + PDF generatie)

## Project Oorsprong

Dit platform is ontstaan uit een persoonlijk project voor de familie Eggermont. Samuel Eggermont wilde een familiewapen ontwerpen dat:
- De etymologie van de naam "Eggermont" (Steile Berg) weerspiegelt
- De medische traditie van de familie (grootvader/vader als arts bij Gasthuisberg) eert
- Kernwaarden uitdrukt: integriteit, loyaliteit, dienstbaarheid, bescheidenheid

Het resulterende wapen bevat:
- **Veld**: Azuur (blauw) - trouw, integriteit
- **Hoofdelement**: Drieberg van zilver - familienaam + Gasthuisberg
- **Schildhoofd**: Pioenen (zilver/goud) + Achtpuntige ster (goud)
- **Motto**: "Levando Alios Ascendimus" (Door anderen op te tillen, stijgen wij)

De documentatie van dit ontwerp staat in `/Users/samueleggermont/Familiewapen_Eggermont.md`.

---

## Platform Overzicht

Een SaaS-platform waar gebruikers hun eigen familiewapen kunnen ontwerpen volgens traditionele heraldische regels.

### Tech Stack

| Component | Technologie | Versie |
|-----------|-------------|--------|
| Framework | Next.js (App Router) | 16.1.4 |
| Language | TypeScript | 5.x |
| Styling | Tailwind CSS + shadcn/ui | 4.x |
| State | Zustand | 5.0.10 |
| Forms | React Hook Form + Zod | 7.x / 4.x |
| Testing | Vitest | 4.0.18 |
| AI Visualisatie | OpenAI DALL-E 3 | - |
| Presentaties | PDFKit (ingebouwd) | - |
| Database (toekomst) | Supabase | - |

### Repository

- **GitHub**: https://github.com/sameggy/wapenschild-platform
- **Branch**: main
- **Commits**: 3 (initial + MVP + tests)

---

## Projectstructuur

```
wapenschild-platform/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── page.tsx            # Homepage
│   │   ├── layout.tsx          # Root layout met Header/Footer
│   │   ├── wizard/             # 5-staps wizard
│   │   │   ├── layout.tsx      # Wizard layout met progress bar
│   │   │   ├── page.tsx        # Redirect naar huidige stap
│   │   │   └── step-[1-5]/     # Individuele stappen
│   │   ├── configurator/       # Live preview en aanpassingen
│   │   ├── result/             # Eindresultaat met downloads
│   │   └── api/                # API routes
│   │       ├── etymology/      # Naam etymologie lookup (Gemini)
│   │       ├── visualize/      # OpenAI DALL-E 3 wrapper
│   │       ├── generate-mottos/# AI motto generatie (Gemini)
│   │       ├── generate-pdf/   # PDF presentatie generatie
│   │       └── presentation/   # Gamma API wrapper (legacy)
│   │
│   ├── components/
│   │   ├── ui/                 # shadcn/ui componenten
│   │   ├── wizard/             # Wizard step componenten
│   │   ├── shared/             # Header, Footer, ProgressBar
│   │   ├── configurator/       # (toekomst)
│   │   └── result/             # (toekomst)
│   │
│   ├── lib/
│   │   ├── heraldry/           # Heraldiek logica
│   │   │   ├── colors.ts       # Kleuren en metalen
│   │   │   ├── elements.ts     # Elementen en symbolen
│   │   │   ├── rules.ts        # Tinctuur-regel validatie
│   │   │   ├── blazon.ts       # Blazoen generator (NL/EN/FR)
│   │   │   ├── suggestions.ts  # AI suggestie algoritme
│   │   │   ├── index.ts        # Exports
│   │   │   └── __tests__/      # Unit tests (35 tests)
│   │   ├── gemini/             # Gemini API client (etymologie, mottos)
│   │   ├── openai/             # OpenAI DALL-E 3 client (visualisatie)
│   │   ├── gamma/              # Gamma API client (legacy)
│   │   └── utils.ts            # Utility functions (cn)
│   │
│   ├── store/
│   │   └── designStore.ts      # Zustand store voor wizard state
│   │
│   ├── types/
│   │   ├── heraldry.ts         # Heraldiek types
│   │   ├── design.ts           # Design/wizard types
│   │   └── api.ts              # API request/response types
│   │
│   ├── data/
│   │   ├── colors.json         # 7 heraldische kleuren
│   │   ├── elements.json       # 20+ elementen
│   │   ├── values.json         # 15 familiewaarden
│   │   └── mottos.json         # 15 motto templates
│   │
│   └── test/
│       └── setup.ts            # Vitest setup
│
├── public/
│   └── examples/               # (leeg, voor voorbeeld afbeeldingen)
│
├── .env.local                  # API keys (NIET in git)
├── .env.example                # Template voor env vars
├── PLAN.md                     # Origineel architectuurplan
├── CONTEXT.md                  # Dit bestand
├── vitest.config.ts            # Test configuratie
└── package.json
```

---

## Geïmplementeerde Features

### ✅ Homepage
- Hero sectie met value proposition
- "Hoe het werkt" in 3 stappen
- Voorbeelden van familiewapens (Eggermont, Vanderberg, De Wilde)
- CTA naar wizard

### ✅ 5-Staps Wizard

**Stap 1: Familie Informatie**
- Familienaam (verplicht)
- Land van oorsprong (dropdown)
- Regio/stad (optioneel)
- Familiegeschiedenis (optioneel)

**Stap 2: Waarden & Betekenis**
- Multi-select van 15 kernwaarden
- Beroepen in familie
- Familietradities
- Gewenste uitstraling

**Stap 3: Etymologie Review**
- Automatische naamanalyse via API
- Bekende namen database (Eggermont, Janssen, etc.)
- Pattern matching voor veelvoorkomende elementen
- Bewerkbaar door gebruiker

**Stap 4: Element Selectie**
- Geïntegreerde aanbevelingen bovenaan (combinatie element + kleur)
- Tabs: Elementen | Kleuren | Motto
- AI-gegenereerde suggesties met uitgebreide uitleg waarom elk element past
- AI-gegenereerde persoonlijke motto's via Gemini API (nieuw)
- Custom motto invoer mogelijk
- Tinctuur-regel feedback
- Alle opties ook handmatig te kiezen

**Stap 5: Bevestiging**
- Overzicht van alle selecties
- Blazoen preview in 3 talen
- "Genereer Wapenschild" knop

### ✅ Configurator
- **Nieuw: 3 complete wapenschild-voorstellen** bij eerste bezoek
  - Klassiek ontwerp (effen veld)
  - Gedeeld ontwerp (per fess)
  - Keper ontwerp (per chevron)
  - Met visuele preview en heraldische beschrijving
- Live preview van gegenereerd wapen
- Regenereer functionaliteit
- Versie geschiedenis
- Snelle kleur aanpassingen

### ✅ Results Page
- Groot wapenschild display
- PNG download
- **PDF presentatie generatie** (ingebouwd, geen externe dienst)
  - Multi-pagina PDF met wapen, etymologie, waarden, blazoen
  - Preview modal binnen het platform
  - Direct downloadbaar
- Blazoen in 3 talen
- Etymologie samenvatting
- Pro features placeholder (SVG, high-res)

### ✅ Heraldiek Logica
- **Tinctuur-regel**: Metaal niet op metaal, kleur niet op kleur
- **Blazoen generator**: Formele beschrijving in NL/EN/FR
- **Suggestie algoritme**: Combineert etymologie, waarden, beroepen

### ✅ API Integraties
- **OpenAI DALL-E 3**: Image generatie met gedetailleerde heraldische prompts
- **Gemini API**: Etymologie analyse en motto generatie
- **PDFKit**: Ingebouwde PDF presentatie generatie (vervangt Gamma)

### ✅ Tests
- 35 unit tests voor heraldiek logica
- 100% passing
- Vitest + Testing Library

---

## Data Overzicht

### Heraldische Kleuren (7)
| ID | Nederlands | Heraldisch | Hex | Type |
|----|------------|------------|-----|------|
| azure | Azuur | Azure | #0066B3 | Kleur |
| gules | Keel | Gules | #C41E3A | Kleur |
| vert | Sinopel | Vert | #228B22 | Kleur |
| sable | Sabel | Sable | #000000 | Kleur |
| purpure | Purper | Purpure | #800080 | Kleur |
| or | Goud | Or | #FFD700 | Metaal |
| argent | Zilver | Argent | #FFFFFF | Metaal |

### Elementen (20+)
Categorieën: geometric, natural, artificial, celestial, animal, plant

Voorbeelden:
- `triple-mount` - Drieberg (voor berg-gerelateerde namen)
- `star-8` - Achtpuntige ster
- `lion` - Leeuw
- `eagle` - Adelaar
- `rod-of-asclepius` - Esculaap (medisch)
- `peony` - Pioen
- `oak-tree` - Eikenboom

### Waarden (15)
integrity, loyalty, service, humility, wisdom, courage, perseverance, innovation, family, justice, faith, compassion, honor, growth, stability

### Motto's (15)
- Levando Alios Ascendimus
- Integritas Vera Sapientia
- Fide et Fortitudine
- Semper Fidelis
- Per Aspera ad Astra
- etc.

---

## Environment Variables

```env
# .env.local (NIET committen)

# OpenAI API (DALL-E 3 voor visualisatie)
OPENAI_API_KEY=sk-proj-...

# Gemini API (voor etymologie en motto's)
GEMINI_API_KEY=AIzaSy...

# Gamma API (legacy, niet meer gebruikt)
GAMMA_API_KEY=sk-gamma-...

# Supabase (toekomst)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

---

## Commands

```bash
# Development
npm run dev           # Start dev server (localhost:3000)
npm run build         # Production build
npm run start         # Start production server

# Testing
npm run test          # Watch mode
npm run test:run      # Single run
npm run test:coverage # Met coverage rapport

# Linting
npm run lint          # ESLint
```

---

## Toekomstige Features (Architectuur Voorbereid)

### Fase 2: User Authentication
- Supabase Auth integratie
- Ontwerpen opslaan per account
- Database schema al gedefinieerd in PLAN.md

### Fase 3: Betalingen
- Stripe integratie
- Pro features:
  - SVG/vector download
  - High-resolution PNG
  - Volledige wapenschikking (met helm, dekkleden)
  - Aparte shield-only cutout

### Fase 4: Social Features
- Gallery van publieke wapens
- Sharing functionality
- Templates bibliotheek

---

## Recente Updates (24 jan 2026 - v3)

### OpenAI Integratie & PDF Generatie

1. **OpenAI DALL-E 3 voor visualisatie**:
   - Vervangt Gemini API voor image generatie (rate limits)
   - Betere heraldische stijl en consistentie
   - Base64 image response voor directe weergave

2. **Ingebouwde PDF presentatie**:
   - Vervangt Gamma API volledig
   - Multi-pagina PDF met:
     - Titelpagina met wapenschild en motto
     - Etymologie sectie
     - Kernwaarden
     - Schild details (kleuren, elementen, symboliek)
     - Heraldische beschrijving (NL/EN/FR)
     - Afsluitingspagina
   - Preview modal binnen het platform
   - Direct downloadbaar als PDF

3. **Nieuwe bestanden**:
   - `src/lib/openai/client.ts` - OpenAI DALL-E 3 client
   - `src/app/api/generate-pdf/route.ts` - PDF generatie met PDFKit

4. **Updated configuratie**:
   - `next.config.ts` - PDFKit serverExternalPackages

### Eerdere Updates (24 jan - avond)

1. **Gemini API Fix**: `responseMimeType: 'image/png'` verwijderd (was niet geldig)

2. **Etymology tekst verbeterd**: "niet in onze database gevonden" vervangen door vriendelijkere tekst die niet naar een database verwijst

3. **AI-gegenereerde motto's**: Nieuwe `/api/generate-mottos` endpoint die Gemini gebruikt om 3 unieke, persoonlijke motto's te genereren op basis van familienaam, etymologie en waarden

4. **Geïntegreerde ontwerp-aanbevelingen**: Stap 4 toont nu gecombineerde element + kleur suggesties met uitgebreide uitleg waarom elk element past bij de familie

5. **3 Complete wapenschild-voorstellen in configurator**:
   - Bij eerste bezoek worden 3 verschillende ontwerpen getoond
   - Verschillende schildindelingen (plain, per-fess, per-chevron)
   - Visuele preview met kleuren
   - Heraldische beschrijving (blazoen preview)
   - Uitleg waarom elk ontwerp past

### Nieuwe Types:
- `IntegratedRecommendation` - Voor gecombineerde element/kleur aanbevelingen
- `ShieldProposal` - Voor complete wapenschild-voorstellen
- `ShieldDivision` - Schildindelingen (plain, per-pale, per-fess, etc.)

### Nieuwe Functies:
- `generateIntegratedRecommendations()` - Maakt gecombineerde aanbevelingen
- `generateShieldProposals()` - Genereert 3 complete ontwerpen

---

## Bekende Beperkingen

1. **OpenAI DALL-E 3**: Kan soms afwijken van strikte heraldische stijl
2. **Etymologie**: Beperkte bekende namen, veel vallen terug op AI-analyse
3. **Geen persistentie**: Alles in localStorage, verloren bij clear
4. **PDF**: Basis styling, geen complexe heraldische illustraties in PDF

---

## Development Workflow

1. **Feature branch maken**: `git checkout -b feature/naam`
2. **Ontwikkelen** met `npm run dev`
3. **Tests schrijven/runnen**: `npm run test`
4. **Build checken**: `npm run build`
5. **Commit**: Volg conventional commits (feat:, fix:, test:, etc.)
6. **Push & PR**: Naar main branch

---

## Contact & Bronnen

- **Heraldiek gids**: `/Users/samueleggermont/Downloads/Heraldiek-Complete-Gids.docx`
- **Eggermont wapen**: `/Users/samueleggermont/Familiewapen_Eggermont.md`
- **GitHub**: https://github.com/sameggy/wapenschild-platform

---

*Dit document wordt bijgewerkt bij significante wijzigingen aan het project.*
