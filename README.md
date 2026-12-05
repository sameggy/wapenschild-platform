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
- **Atelier Shop & Checkout (`/shop`, `/api/checkout`)**: Live `<CoatOfArmsSvg />` product mockups across 5 heirloom items (Archival Framed Poster, Embroidered Heritage Polo, Embroidered Cap, Wax-Seal Stationery Set, and Digital Heraldry Pack) with variant switching, persistent cart drawer, server-enforced EUR pricing, and **Stripe Checkout** + **Printful/Gelato** fulfillment-ready order specs (runs in preview checkout mode when `STRIPE_SECRET_KEY` is not set).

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
| `NEXT_PUBLIC_SITE_URL` | Optional | Canonical public URL for metadata, OpenRouter `HTTP-Referer`, and Stripe return URLs. |
| `STRIPE_SECRET_KEY` | Optional | Enables live Stripe Checkout sessions in `/api/checkout` (preview mode if omitted). |
| `PRINTFUL_API_KEY` | Optional | Reserved for automated Printful print-on-demand & embroidery fulfillment. |

## Vercel Deployment

Armorial is configured for zero-config full-stack deployment on **Vercel** (`vercel.json` sets `maxDuration: 30` on `src/app/api/**/*.ts`):

1. Import this GitHub repository on [vercel.com/new](https://vercel.com/new) (or run `npx vercel --prod`).
2. Add `OPENROUTER_API_KEY` (and optionally `OPENROUTER_MODEL`, `OPENROUTER_IMAGE_MODEL`, `STRIPE_SECRET_KEY`) in Project Environment Variables.
3. Deploy — all pages (`/`, `/wizard`, `/configurator`, `/result`, `/shop`) and `/api/*` serverless routes are built automatically.
