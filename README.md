# Armorial — Bespoke Family Heraldry & Coats of Arms

**Armorial** is a bilingual (**English & Dutch**) Swiss-editorial heraldry studio and atelier for designing authentic personal family coats of arms (*burgerlijke familiewapens*), generating editorial dossiers and printable certificates, and commissioning custom heirloom objects.

Built with **Next.js 16 (App Router)**, TypeScript, Tailwind CSS v4, Zustand, and a hybrid **OpenRouter AI + deterministic heraldry engine**, deployed full-stack on **Vercel**.

## Key Features

- **Bilingual EN + NL Platform**: Full English and Dutch interface, etymology, mottos, blazons, dossier copy, and shop experience with persistent `EN | NL` language switching.
- **4-Step Story-Driven Interview (`/wizard`)**: Guided family interview covering surname, origin & vocation, core values & family story, personal motto, and tailored coat-of-arms proposals with symbolic explanations.
- **Hybrid OpenRouter AI + Local Heraldry Engine (`/api/ai/*`)**:
  - **Surname Etymology (`/api/ai/etymology`)**: Combines an expanded Dutch, Flemish, and international local etymology engine (0ms instant response) with live OpenRouter AI analysis for arbitrary surnames worldwide.
  - **Refreshable Personal Mottos (`/api/ai/mottos`)**: Generates original, non-cliché bilingual mottos (plus classical Latin ribbon variants and 3-pillar breakdowns) with non-repeating **New suggestions / Andere voorstellen** refresh batches.
  - **Editorial Dossier Enrichment (`/api/ai/dossier`)**: Enriches the 7-section family heraldry dossier (*Wapendossier*) with tailored symbolism, color meanings, and motto philosophy.
  - **AI Illustrated Edition (`/api/ai/illustrate`)**: Optional painterly heraldic illustration generated via OpenRouter image models alongside the crisp vector SVG emblem.
  - Gracefully falls back to the deterministic local engine whenever `OPENROUTER_API_KEY` is omitted or unreachable.
- **Heraldry Studio (`/configurator`)**: Full control over shield shapes, tinctures, divisions & ordinaries, 19 hand-crafted SVG charges (including *chief-triad* and grounded *triple-mount*), helmet, mantling, crest, ribbon motto with live refresh, live **Rule of Tincture** coach, formal blazon, undo/redo, and SVG/PNG/share-link export.
- **Dossier & Printable Certificate (`/result`)**: 7-section editorial *Wapendossier*, print-ready A4 *Wapenbrief* (`@media print`) with VHR / CBG registration guidance, and direct heirloom preview strip.
- **Atelier Shop & Checkout (`/shop`, `/api/checkout`)**: Live `<CoatOfArmsSvg />` product mockups across 5 heirloom items (Archival Framed Poster, Embroidered Heritage Polo, Embroidered Cap, Wax-Seal Stationery Set, and Digital Heraldry Pack) with variant switching, persistent cart drawer, and server-enforced EUR pricing. With Stripe configured, Checkout takes card, Bancontact and iDEAL, stores the paid order (design SVG included) and emails the customer and the atelier. Without `STRIPE_SECRET_KEY` the cart stays in preview mode and nothing is charged. Physical orders are fulfilled by hand.

## Local Development

Requirements: Node.js 22+ and npm.

```bash
# Install dependencies
npm install

# Configure environment variables (optional — works offline with local fallback)
cp .env.example .env.local

# Start development server (http://localhost:3000)
npm run dev

# Run unit tests (Vitest)
npm run test:run

# Typecheck, lint & production build
npx tsc --noEmit
npm run lint
npm run build
```

## Environment Variables

Configure these in `.env.local` (local) or in your **Vercel Project Settings → Environment Variables**:

| Variable | Required | Description |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | Optional | Enables live OpenRouter AI etymology, mottos, dossier enrichment, and illustrated edition. Falls back cleanly to local engine when omitted. |
| `OPENROUTER_MODEL` | Optional | OpenRouter text model ID (default: `google/gemini-3.5-flash-lite`, with automatic fallback models). |
| `OPENROUTER_IMAGE_MODEL` | Optional | OpenRouter image model ID for Illustrated Edition (default: `google/gemini-2.5-flash-image-preview`). |
| `SITE_URL` | Required for payments | Public origin for Stripe return URLs, download links and emails. Production: `https://wapenschild-platform.vercel.app`. Falls back to `NEXT_PUBLIC_SITE_URL`. |
| `NEXT_PUBLIC_SITE_URL` | Optional | Same origin, also used for metadata. Keep it identical to `SITE_URL`. |
| `STRIPE_SECRET_KEY` | Required to charge | Stripe secret key. `sk_test_…` for the sandbox, `sk_live_…` only after the checklist below. Preview mode if omitted. |
| `STRIPE_WEBHOOK_SECRET` | Required to charge | Signing secret (`whsec_…`) of the webhook endpoint. |
| `STRIPE_PAYMENT_METHODS` | Optional | Comma list. Default `card,bancontact,ideal`. Card and Bancontact are always included. |
| `UPSTASH_REDIS_REST_URL` | Required on Vercel | Upstash Redis REST URL (Vercel Marketplace fills this in). |
| `UPSTASH_REDIS_REST_TOKEN` | Required on Vercel | Upstash Redis REST token. |
| `RESEND_API_KEY` | Optional | Sends the customer confirmation and the atelier notification. Orders are still stored when this is empty. |
| `ORDER_FROM_EMAIL` | Optional | From-address, e.g. `Armorial <bestellingen@jouwdomein.be>`. Must be verified in Resend. |
| `ORDER_NOTIFY_EMAIL` | Optional | Inbox that receives the paid-order email with the SVG attached (Samuel). |
| `ADMIN_PASSWORD` | Required to view orders | Password for `/admin`. |
| `LEGAL_COMPANY_NAME`, `LEGAL_FORM`, `LEGAL_ADDRESS`, `LEGAL_EMAIL`, `LEGAL_PHONE`, `LEGAL_VAT_NUMBER`, `LEGAL_KBO` | Before going live | Fill the Dutch legal pages. Empty values stay visible as `[PLACEHOLDERS]`. |
| `NEXT_PUBLIC_LEGAL_TEMPLATES_COMPLETE` | Optional | Set to `true` only after the legal pages have been reviewed, to hide the template banner. |

Product prices and the Belgium / Netherlands / EU shipping rates live in `src/data/products.ts`. The VAT rate (prices are VAT-inclusive, default 21%) lives in `src/lib/commerce/pricing.ts`. Change those files and redeploy; the browser never decides the amount.

## Live gaan met betalingen

De winkel blijft in voorbeeldmodus zolang `STRIPE_SECRET_KEY` leeg is: de klant ziet een bevestiging, er wordt niets afgeschreven en er wordt geen bestelling bewaard. Met de variabelen hieronder wordt dezelfde checkout een echte Stripe-betaling in euro. Testmodus en live modus verschillen alleen in de sleutels.

Uitvoering van polo, pet, briefpapier en poster is **handmatig**. Er is geen Printful- of Gelato-koppeling. Na betaling staat de bestelling in `/admin`, met maat, kleur, adres, telefoon, blazoen en het SVG van het wapen.

### Omgevingsvariabelen

| Variabele | Verplicht | Doel |
| --- | --- | --- |
| `SITE_URL` | ja | `https://wapenschild-platform.vercel.app` (of het eigen domein). Stripe keert hiernaar terug. |
| `NEXT_PUBLIC_SITE_URL` | ja | Zelfde waarde als `SITE_URL`. |
| `STRIPE_SECRET_KEY` | ja | `sk_test_…` tot alles klopt, daarna `sk_live_…`. |
| `STRIPE_WEBHOOK_SECRET` | ja | `whsec_…` van het webhook-endpoint hieronder. |
| `UPSTASH_REDIS_REST_URL` | ja op Vercel | Database voor bestellingen. |
| `UPSTASH_REDIS_REST_TOKEN` | ja op Vercel | Token van die database. |
| `ADMIN_PASSWORD` | ja | Lang wachtwoord voor `/admin`. |
| `RESEND_API_KEY` | sterk aangeraden | Zonder deze sleutel wordt de bestelling wél bewaard, maar gaat er geen mail uit. |
| `ORDER_FROM_EMAIL` | sterk aangeraden | Afzender op een domein dat in Resend geverifieerd is. |
| `ORDER_NOTIFY_EMAIL` | sterk aangeraden | Het adres van Samuel. Krijgt de bestelling met het SVG als bijlage. |
| `STRIPE_PAYMENT_METHODS` | nee | Standaard `card,bancontact,ideal`. |
| `LEGAL_COMPANY_NAME` en de andere `LEGAL_*` | voor echte verkoop | Identiteit op de juridische pagina's. |
| `NEXT_PUBLIC_LEGAL_TEMPLATES_COMPLETE` | nee | `true` verbergt de sjabloonbanner, pas na nalezing. |

Lokaal, zonder Upstash, schrijft de app bestellingen naar `.data/orders.json` (niet committen). Op Vercel weigert checkout met een 503 zolang Redis ontbreekt, zodat niemand betaalt voor een bestelling die nergens blijft staan.

### Webhook in Stripe

Registreer in het Stripe-dashboard (Developers → Webhooks), eerst op de test-sandbox en later opnieuw op de live-account:

`https://wapenschild-platform.vercel.app/api/stripe/webhook`

Gebeurtenissen:

1. `checkout.session.completed`
2. `checkout.session.async_payment_succeeded` (Bancontact kan vertraagd bevestigen)
3. `checkout.session.async_payment_failed`

Plak het signing secret in `STRIPE_WEBHOOK_SECRET`. Het wapen zelf gaat niet in de Stripe-metadata (limiet 500 tekens per veld). Alleen het bestelnummer gaat mee; het SVG en de specificatie staan in Redis.

### Checklist

1. Maak een Stripe-account voor België en blijf in **testmodus**. Kopieer de secret key (`sk_test_…`).
2. Maak in het Vercel-project een Upstash Redis-database via de Marketplace. Vercel vult `UPSTASH_REDIS_REST_URL` en `UPSTASH_REDIS_REST_TOKEN` zelf in.
3. Maak een Resend-account. Voor echte klanten: verifieer het afzenderdomein en zet `ORDER_FROM_EMAIL`. Het adres `onboarding@resend.dev` mailt alleen naar het eigen Resend-account en is enkel voor een rooktest.
4. Zet `ORDER_NOTIFY_EMAIL` op het adres dat de ateliermail moet krijgen.
5. Kies een lang `ADMIN_PASSWORD`.
6. Zet `SITE_URL` en `NEXT_PUBLIC_SITE_URL` op `https://wapenschild-platform.vercel.app` (of het latere eigen domein). Niet op `armorial.vercel.app`.
7. Zet `STRIPE_SECRET_KEY` op de test-sleutel en deploy.
8. Registreer de webhook hierboven op de **test**-sandbox en zet `STRIPE_WEBHOOK_SECRET`.
9. Plaats een testbestelling. Kaart: `4242 4242 4242 4242`, willekeurige toekomstige datum en CVC. Doorloop ook Bancontact in de test-checkout. Controleer daarna `/admin` (bestelling `paid`, SVG en PNG), de klantmail en de ateliermail.
10. Vul `LEGAL_*` in. Laat algemene voorwaarden, privacy, herroeping en de wettelijke vermeldingen nalezen. Gepersonaliseerde stukken vallen buiten het herroepingsrecht van 14 dagen; de pagina zegt dat, maar het blijft een sjabloon. Zet pas daarna `NEXT_PUBLIC_LEGAL_TEMPLATES_COMPLETE=true`.
11. Bespreek btw en OSS met de boekhouder. De winkel rekent inclusieve prijzen aan 21% (aanpasbaar in `src/lib/commerce/pricing.ts`) en zet Stripe Tax niet aan.
12. Pas productprijzen of de verzending België €9 / Nederland €12 / rest van de EU €18 aan in `src/data/products.ts` als dat nodig is. Gratis verzending vanaf €150.
13. Ga in Stripe naar live modus, vervang `sk_test_…` door `sk_live_…`, registreer de webhook opnieuw op de live-account en vervang het webhook-secret. Deploy opnieuw.

Daarna is een betaling echt. De eerste bestellingen maakt Samuel zelf, op basis van het SVG in `/admin`.

## Vercel Deployment

Armorial is configured for zero-config full-stack deployment on **Vercel** (`vercel.json` sets `maxDuration: 30` on `src/app/api/**/*.ts`):

1. Import this GitHub repository on [vercel.com/new](https://vercel.com/new) (or run `npx vercel --prod`).
2. Add `OPENROUTER_API_KEY` (and optionally `OPENROUTER_MODEL`, `OPENROUTER_IMAGE_MODEL`, `STRIPE_SECRET_KEY`) in Project Environment Variables.
3. Deploy — all pages (`/`, `/wizard`, `/configurator`, `/result`, `/shop`) and `/api/*` serverless routes are built automatically.
