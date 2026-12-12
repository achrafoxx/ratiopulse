# RatioPulse

A statically exported Next.js site with 18 browser-based calculators and generators for US small businesses, e-commerce sellers and 1099 freelancers, plus three long-form guides. Every calculation runs in the browser — nothing is sent to a server, and there is no database or user account system.

Live site: https://ratiopulse.com

## What it does

The site has two kinds of pages:

**Calculators** take a handful of numeric inputs and return a breakdown of fees, margins or tax owed. Examples:

- Marketplace fees and true profit: Shopify, Etsy, Amazon FBA/FBM, TikTok Shop, dropshipping
- Payment processing: Stripe and PayPal fee and net payout
- Growth economics: ROAS, break-even ROAS, LTV:CAC, CPM/CPC funnel, email marketing ROI
- Freelance and tax: hourly/project rate, 1099 self-employment tax, quarterly estimated tax with safe-harbor checks

**SEO utilities** produce text you can copy out:

- Robots.txt and meta robots tag builder
- JSON-LD structured data generator
- Meta tag / Open Graph preview generator
- Google SERP title and meta description pixel-width checker
- UTM campaign URL builder

Each tool page pairs the calculator with worked examples, an FAQ block and links to related tools. Guides cover topics like how much to set aside for 1099 taxes, and how to work out break-even ROAS.

## Tech stack

- Next.js 15 (Pages Router) with static export (`output: 'export'`)
- React 19 and TypeScript 5.8 in strict mode
- Tailwind CSS 4 (via PostCSS) for styling
- `lucide-react` for icons
- Plain Node scripts (ESM) for SEO generation, content auditing and build verification — no test framework and no runtime dependencies beyond the above
- No backend, no database, no analytics or ad scripts loaded by default

Content lives in JSON, not in components: `data/tools/<slug>.json` and `data/guides/<slug>.json` hold the copy, FAQ entries and page metadata, and `config/site.json` holds the brand, domain and contact details. Adding a tool means adding a JSON file plus a calculator module in `src/lib/calculators/`.

## Project layout

```
config/site.json          Brand, domain, contact email, feature flags
data/tools/*.json         One file per calculator or generator (copy + metadata)
data/guides/*.json        Long-form guides
src/lib/calculators/      Pure calculation functions, one module per tool
src/components/tools/     Calculator UI, one component per tool
src/pages/                Routes: home, tools/[slug], guides/[slug], legal pages
scripts/                  SEO generation, content audit, calculator tests, build verify
public/                   Static assets, robots.txt, sitemap.xml, redirects
```

## Local setup

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

### Build a static site

```bash
npm run build
```

The export is written to `out/`. `npm run build` runs `scripts/generate-seo.mjs` first, which regenerates `public/sitemap.xml` and `public/robots.txt` from the content files.

### Checks

```bash
npm run test:calc   # calculator unit checks (Node's assert, TypeScript imported directly)
npm run build       # production export
npm run verify      # crawls out/ and checks rendered HTML, metadata, links and schema
```

`npm run verify` expects `out/` to exist, so run it after a build.

## Configuration

Everything site-specific is in `config/site.json`:

- `brandName`, `tagline`, `description`, `domain`, `url`, `contactEmail` — used in metadata, schema markup and legal pages
- `adsEnabled` and the `adsense` block — off by default; the ad slot components render nothing when disabled
- `legal` — jurisdiction and effective date for the policy pages

Content files can reference these values with placeholders such as `{{brandName}}`, `{{domain}}`, `{{contactEmail}}` and `{{effectiveDate}}`, which are substituted at render time.

## Deploying

`out/` is a plain static directory. Any static host works — Netlify, Cloudflare Pages, GitHub Pages, S3 — and `public/_redirects` ships the redirect rules for Netlify-style hosts.

## License

No license file is included. All rights reserved by the author.
