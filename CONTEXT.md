# Wapenschild Platform - Project Context

> Laatst bijgewerkt: 24 januari 2026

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
| AI Visualisatie | Gemini API | - |
| Presentaties | Gamma API | - |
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
│   │       ├── etymology/      # Naam etymologie lookup
│   │       ├── visualize/      # Gemini API wrapper
│   │       └── presentation/   # Gamma API wrapper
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
│   │   ├── gemini/             # Gemini API client
│   │   ├── gamma/              # Gamma API client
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
- Tabs: Elementen | Kleuren | Motto
- AI-gegenereerde suggesties op basis van input
- Tinctuur-regel feedback
- Alle opties ook handmatig te kiezen

**Stap 5: Bevestiging**
- Overzicht van alle selecties
- Blazoen preview in 3 talen
- "Genereer Wapenschild" knop

### ✅ Configurator
- Live preview van gegenereerd wapen
- Regenereer functionaliteit
- Versie geschiedenis
- Snelle kleur aanpassingen

### ✅ Results Page
- Groot wapenschild display
- PNG download
- Presentatie generatie (Gamma)
- Blazoen in 3 talen
- Etymologie samenvatting
- Pro features placeholder (SVG, high-res)

### ✅ Heraldiek Logica
- **Tinctuur-regel**: Metaal niet op metaal, kleur niet op kleur
- **Blazoen generator**: Formele beschrijving in NL/EN/FR
- **Suggestie algoritme**: Combineert etymologie, waarden, beroepen

### ✅ API Integraties
- **Gemini API**: Image generatie met gedetailleerde prompts
- **Gamma API**: Presentatie generatie (10 slides, 16:9)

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

# Gemini API
GEMINI_API_KEY=AIzaSy...

# Gamma API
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

## Bekende Beperkingen

1. **Gemini API Image Generation**: Kan inconsistent zijn in heraldische stijl
2. **Gamma API**: Vereist actieve API key, geen fallback
3. **Etymologie**: Beperkte database, veel namen vallen terug op generiek antwoord
4. **Geen persistentie**: Alles in localStorage, verloren bij clear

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
