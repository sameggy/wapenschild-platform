# Wapenschild Platform - Architectuur & Implementatieplan

## 1. Project Overzicht

Een platform waar gebruikers hun eigen familiewapen kunnen ontwerpen op basis van:
- Familie-informatie en achtergrond
- Kernwaarden en betekenis
- Etymologie van de familienaam
- Heraldische regels en tradities

**Eindresultaat**: Een gepersonaliseerd wapenschild met presentatie (via Gamma) en downloadbare assets.

---

## 2. Tech Stack

| Component | Technologie |
|-----------|-------------|
| **Framework** | Next.js 14+ (App Router) |
| **Styling** | Tailwind CSS + shadcn/ui |
| **Database** | Supabase (PostgreSQL) |
| **Auth** | Supabase Auth (later) |
| **State** | Zustand (client state) |
| **Forms** | React Hook Form + Zod |
| **AI Visualisatie** | Gemini API |
| **Presentaties** | Gamma API |
| **Deployment** | Vercel |
| **Version Control** | GitHub |

---

## 3. Architectuur

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
├─────────────────────────────────────────────────────────────────┤
│  Homepage  │  Wizard Module  │  Configurator  │  Results Page   │
│            │  (multi-step)   │  (fine-tune)   │  (download/share)│
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                       API ROUTES (Next.js)                       │
├─────────────────────────────────────────────────────────────────┤
│  /api/etymology     │  Naam etymologie lookup                    │
│  /api/generate      │  Heraldische voorstellen genereren         │
│  /api/visualize     │  Gemini API → afbeelding genereren         │
│  /api/presentation  │  Gamma API → presentatie maken             │
│  /api/export        │  SVG/PNG export (future: betaald)          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         SUPABASE                                 │
├─────────────────────────────────────────────────────────────────┤
│  sessions      │ Tijdelijke sessie data                          │
│  designs       │ Opgeslagen ontwerpen (future: per user)         │
│  users         │ User accounts (future)                          │
│  payments      │ Betalingen/subscriptions (future)               │
└─────────────────────────────────────────────────────────────────┘
```

---

## 4. Database Schema (Supabase)

### Fase 1 (MVP)
```sql
-- Sessies voor niet-ingelogde gebruikers
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  session_data JSONB NOT NULL,
  expires_at TIMESTAMP
);

-- Opgeslagen ontwerpen
CREATE TABLE designs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES sessions(id),
  user_id UUID REFERENCES auth.users(id), -- NULL voor nu
  created_at TIMESTAMP DEFAULT NOW(),

  -- Familie info
  family_name TEXT NOT NULL,
  origin_location TEXT,
  etymology JSONB,

  -- Waarden & context
  values JSONB,
  family_context TEXT,

  -- Ontwerp keuzes
  selected_elements JSONB,
  colors JSONB,
  motto TEXT,
  motto_translation TEXT,

  -- Gegenereerde content
  blazon_nl TEXT,
  blazon_en TEXT,
  blazon_fr TEXT,

  -- Assets
  image_url TEXT,
  presentation_url TEXT,

  -- Status
  status TEXT DEFAULT 'draft', -- draft, completed, exported
  is_paid BOOLEAN DEFAULT FALSE -- voor toekomstige betaalde features
);
```

### Fase 2 (Future - Auth & Payments)
```sql
-- Wordt later toegevoegd
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  display_name TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  design_id UUID REFERENCES designs(id),
  amount INTEGER,
  currency TEXT DEFAULT 'EUR',
  status TEXT,
  stripe_payment_id TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 5. User Flow

```
┌─────────────┐
│  Homepage   │ → Introductie, voorbeelden, CTA "Start je wapenschild"
└──────┬──────┘
       ▼
┌─────────────────────────────────────────────────────────────────┐
│                    WIZARD MODULE (5 stappen)                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  STAP 1: Familie Informatie                                      │
│  ├─ Familienaam (verplicht)                                      │
│  ├─ Land/regio van oorsprong                                     │
│  └─ Korte familiegeschiedenis (optioneel)                        │
│                                                                  │
│  STAP 2: Waarden & Betekenis                                     │
│  ├─ Selecteer kernwaarden (multi-select uit lijst)               │
│  ├─ Belangrijke beroepen/tradities in familie                    │
│  └─ Wat moet het wapen uitstralen?                               │
│                                                                  │
│  STAP 3: Etymologie Review                                       │
│  ├─ Automatisch opgezochte etymologie tonen                      │
│  ├─ User kan bevestigen/aanpassen                                │
│  └─ Suggesties voor elementen op basis van naam                  │
│                                                                  │
│  STAP 4: Element Selectie (tekstueel)                            │
│  ├─ Voorgestelde schildelementen (3-5 opties)                    │
│  ├─ Voorgestelde kleuren met betekenis                           │
│  ├─ Voorgestelde motto's (3-5 opties)                            │
│  └─ Keuze maken per categorie                                    │
│                                                                  │
│  STAP 5: Bevestiging                                             │
│  ├─ Samenvatting van alle keuzes                                 │
│  ├─ Heraldische beschrijving (blazoen) preview                   │
│  └─ "Genereer Visualisatie" knop                                 │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
       ▼
┌─────────────────────────────────────────────────────────────────┐
│                      CONFIGURATOR                                │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────────┬────────────────────────────────────────┐  │
│  │                  │                                        │  │
│  │   Live Preview   │   Aanpassing Opties                    │  │
│  │   (Gegenereerd   │   ├─ Schildvorm                        │  │
│  │    via Gemini)   │   ├─ Kleurschakeringen                 │  │
│  │                  │   ├─ Element positionering             │  │
│  │                  │   ├─ Helmteken aan/uit                 │  │
│  │                  │   └─ Motto stijl                       │  │
│  │                  │                                        │  │
│  └──────────────────┴────────────────────────────────────────┘  │
│                                                                  │
│  [Regenereer] [Vorige versie] [Bevestig & Ga verder]            │
└─────────────────────────────────────────────────────────────────┘
       ▼
┌─────────────────────────────────────────────────────────────────┐
│                      RESULTS PAGE                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │              Jouw Familiewapen                          │    │
│  │                                                         │    │
│  │              [Wapenschild Afbeelding]                   │    │
│  │                                                         │    │
│  │         "LEVANDO ALIOS ASCENDIMUS"                     │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
│  Heraldische Beschrijving:                                       │
│  "In azuur, een drieberg van zilver..."                          │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  [📊 Bekijk Presentatie]  [🖼️ Download PNG]             │    │
│  │  [📄 Download PDF]        [🔒 Download Vector (Pro)]    │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 6. Features Breakdown

### MVP (Fase 1)
- [ ] Homepage met uitleg en voorbeelden
- [ ] 5-staps wizard voor familie input
- [ ] Etymologie lookup (via web search of database)
- [ ] AI-gegenereerde heraldische voorstellen
- [ ] Element/kleur/motto selectie interface
- [ ] Gemini API integratie voor visualisatie
- [ ] Basis configurator (regenereren, aanpassen)
- [ ] Gamma API integratie voor presentatie (16:9)
- [ ] PNG download van wapenschild
- [ ] Sessie-gebaseerde opslag (geen login nodig)

### Fase 2 (Post-MVP)
- [ ] User authentication (Supabase Auth)
- [ ] Ontwerpen opslaan per account
- [ ] Meerdere ontwerpen per gebruiker
- [ ] Betaalde features (Stripe):
  - [ ] Vector (SVG) download
  - [ ] High-res PNG download
  - [ ] Volledige wapenschikking (met helm, dekkleden)
  - [ ] Aparte shield-only cutout

### Fase 3 (Future)
- [ ] Social sharing
- [ ] Gallery van publieke wapens
- [ ] Templates/inspiratie bibliotheek
- [ ] Heraldiek cursus/uitleg sectie

---

## 7. API Integraties

### Gemini API (Visualisatie)
```typescript
// Prompt template voor wapenschild generatie
const generateShieldPrompt = (design: DesignConfig) => `
Generate a heraldic coat of arms with the following specifications:
- Shield shape: ${design.shieldShape} (French/Belgian style)
- Field color: ${design.fieldColor} (${design.fieldColorHeraldic})
- Main charge: ${design.mainCharge}
- Secondary charges: ${design.secondaryCharges.join(', ')}
- Colors: ${design.colors.map(c => `${c.name} (${c.heraldic})`).join(', ')}
- Style: Traditional European heraldry, clean vector-like appearance
- Include motto banner below: "${design.motto}"
- Aspect ratio: 3:4 (portrait)
- No text except the motto
`;
```

### Gamma API (Presentatie)
```typescript
// Slide structuur voor presentatie
const presentationSlides = [
  { title: "Familiewapen [Naam]", type: "title" },
  { title: "De Familie", content: "achtergrond..." },
  { title: "Etymologie", content: "naam betekenis..." },
  { title: "Symboliek", content: "elementen uitleg..." },
  { title: "Kleuren & Betekenis", content: "..." },
  { title: "Het Motto", content: "..." },
  { title: "Volledige Wapenschikking", content: "afbeelding + blazoen" },
];
```

---

## 8. File Structure

```
wapenschild-platform/
├── app/
│   ├── layout.tsx                 # Root layout
│   ├── page.tsx                   # Homepage
│   ├── wizard/
│   │   ├── layout.tsx             # Wizard layout met progress bar
│   │   ├── page.tsx               # Redirect naar stap 1
│   │   ├── [step]/
│   │   │   └── page.tsx           # Dynamische wizard stappen
│   ├── configurator/
│   │   └── page.tsx               # Configurator met live preview
│   ├── result/
│   │   └── [id]/
│   │       └── page.tsx           # Resultaat pagina
│   └── api/
│       ├── etymology/
│       │   └── route.ts           # Naam etymologie lookup
│       ├── generate/
│       │   └── route.ts           # Heraldische voorstellen
│       ├── visualize/
│       │   └── route.ts           # Gemini API wrapper
│       ├── presentation/
│       │   └── route.ts           # Gamma API wrapper
│       └── export/
│           └── route.ts           # Download endpoints
├── components/
│   ├── ui/                        # shadcn/ui components
│   ├── wizard/
│   │   ├── FamilyInfoStep.tsx
│   │   ├── ValuesStep.tsx
│   │   ├── EtymologyStep.tsx
│   │   ├── ElementSelectionStep.tsx
│   │   └── ConfirmationStep.tsx
│   ├── configurator/
│   │   ├── ShieldPreview.tsx
│   │   ├── ConfigPanel.tsx
│   │   └── RegenerateButton.tsx
│   ├── result/
│   │   ├── CoatOfArmsDisplay.tsx
│   │   ├── DownloadOptions.tsx
│   │   └── PresentationEmbed.tsx
│   └── shared/
│       ├── Header.tsx
│       ├── Footer.tsx
│       └── ProgressBar.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts              # Browser client
│   │   ├── server.ts              # Server client
│   │   └── types.ts               # Database types
│   ├── gemini/
│   │   └── client.ts              # Gemini API wrapper
│   ├── gamma/
│   │   └── client.ts              # Gamma API wrapper
│   ├── heraldry/
│   │   ├── colors.ts              # Heraldische kleuren
│   │   ├── elements.ts            # Beschikbare elementen
│   │   ├── rules.ts               # Heraldische regels (tinctuur etc)
│   │   ├── blazon.ts              # Blazoen generator
│   │   └── suggestions.ts         # AI suggestie logica
│   └── etymology/
│       └── lookup.ts              # Naam etymologie functie
├── store/
│   └── designStore.ts             # Zustand store voor wizard state
├── types/
│   ├── design.ts                  # Design types
│   ├── heraldry.ts                # Heraldry types
│   └── api.ts                     # API response types
├── data/
│   ├── values.json                # Lijst van waarden
│   ├── elements.json              # Heraldische elementen
│   ├── colors.json                # Kleuren met betekenis
│   └── mottos.json                # Motto templates
├── public/
│   ├── examples/                  # Voorbeeld wapenschilden
│   └── icons/
├── .env.local                     # API keys (niet in git)
├── .env.example                   # Template voor env vars
└── package.json
```

---

## 9. Implementatie Fasen

### Fase 1: Project Setup
1. Next.js project initialiseren met App Router
2. Tailwind CSS + shadcn/ui setup
3. Supabase project aanmaken en schema deployen
4. GitHub repo aanmaken en koppelen
5. Environment variables configureren
6. Basis layout en navigatie

### Fase 2: Homepage
1. Hero sectie met value proposition
2. "Hoe het werkt" uitleg (3 stappen)
3. Voorbeelden van wapenschilden
4. CTA naar wizard

### Fase 3: Wizard Module
1. Multi-step form architectuur
2. Zustand store voor wizard state
3. Stap 1: Familie informatie form
4. Stap 2: Waarden selectie (multi-select chips)
5. Stap 3: Etymologie lookup + review
6. Stap 4: Element/kleur/motto selectie
7. Stap 5: Bevestiging en samenvatting
8. Data opslaan naar Supabase

### Fase 4: Heraldiek Logica
1. Heraldische regels implementeren (tinctuur regel)
2. Suggestie algoritme op basis van input
3. Blazoen generator (NL/EN/FR)
4. Motto generator/suggesties

### Fase 5: API Integraties
1. Gemini API wrapper bouwen
2. Prompt engineering voor wapenschild generatie
3. Gamma API wrapper bouwen
4. Presentatie template structuur

### Fase 6: Configurator
1. Live preview component
2. Aanpassing opties panel
3. Regenereer functionaliteit
4. Versie geschiedenis (simpel)

### Fase 7: Results & Export
1. Resultaat pagina layout
2. Presentatie embed/link
3. PNG download functionaliteit
4. Share functionality (URL)

### Fase 8: Polish & Testing
1. Error handling
2. Loading states
3. Mobile responsiveness
4. E2E testing
5. Performance optimalisatie

---

## 10. Kritieke Beslissingen

### Gemini API Model
- Gebruik `gemini-2.0-flash-exp` voor image generatie
- Fallback naar `imagen-3.0-generate-002` indien beschikbaar

### Heraldische Kleuren (Tinctuur Regel)
```typescript
const METALS = ['or', 'argent']; // Goud, Zilver
const COLORS = ['azure', 'gules', 'vert', 'sable', 'purpure'];

// Regel: Metaal niet op metaal, kleur niet op kleur
function validateTinctures(field: string, charge: string): boolean {
  const fieldIsMetal = METALS.includes(field);
  const chargeIsMetal = METALS.includes(charge);
  return fieldIsMetal !== chargeIsMetal;
}
```

### Session Management
- UUID-gebaseerde sessies in localStorage
- Automatische cleanup na 7 dagen
- Migratie naar user-based bij toekomstige auth

---

## 11. Environment Variables

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Gemini
GEMINI_API_KEY=

# Gamma
GAMMA_API_KEY=

# Future: Stripe
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
```

---

## 12. Verificatie & Testing

### Na elke fase:
1. **Lokaal testen**: `npm run dev` en handmatig doorlopen
2. **Type checking**: `npm run type-check`
3. **Linting**: `npm run lint`

### E2E Test Scenario:
1. Open homepage → klik "Start"
2. Vul familienaam in: "Eggermont"
3. Selecteer waarden: integriteit, dienstbaarheid
4. Review etymologie (moet "steile berg" tonen)
5. Selecteer elementen: drieberg, ster, pioenen
6. Selecteer kleuren: azuur, zilver, goud
7. Kies motto
8. Genereer visualisatie (Gemini)
9. Pas aan in configurator
10. Bekijk resultaat
11. Download PNG
12. Open presentatie link (Gamma)

---

## 13. Risico's & Mitigatie

| Risico | Impact | Mitigatie |
|--------|--------|-----------|
| Gemini API rate limits | Hoog | Caching, queue systeem, fallback prompts |
| Gamma API downtime | Medium | Fallback naar PDF export |
| Inconsistente AI output | Medium | Strikte prompts, regenereer optie |
| Heraldische fouten | Laag | Validatie regels, review stap |

---

## Samenvatting

Dit plan beschrijft een complete MVP voor het Wapenschild Platform met:
- **Next.js 14** met App Router
- **Supabase** voor database en toekomstige auth
- **5-staps wizard** voor gebruikersinput
- **Gemini API** voor visualisatie
- **Gamma API** voor presentaties
- **Toekomstbestendige architectuur** voor auth en betalingen

De implementatie is opgedeeld in 8 fasen, te beginnen met project setup en eindigend met polish en testing.
