# Technical SEO & AEO Overhaul: Verification & Implementation Report

**Target Site**: [https://naamakaran.com](https://naamakaran.com)  
**Framework**: Next.js 15.5.15 (App Router, SSG & Middleware)  
**Date**: December 6, 2026  
**Branch / HEAD**: `main` (Phase 3 Verified at `6306a8d`; local commits ahead of `origin/main`)  
**Verification Status**: `npm run build` (`12,719` static pages), `npm run test:seo`, `npm run test:content`, `npm run indexnow -- --dry-run`, and live `next start` QA + Mobile Lighthouse all exited cleanly with **0 errors**.

---

## Executive Summary

Across **Phases 1–3**, `naamakaran.com` was audited, hardened, and retested across every indexable route, localized shell, structured schema, tool endpoint, and Mobile Lighthouse mobile benchmark — without fabricating meanings, etymologies, scripture citations, reviewer bios, or unverified outcome claims:

1. **Deduplicated Wave-1 Allowlist (`150` Names)**: `src/lib/seo/indexing.ts` gates Wave 1 to **150** deduplicated Mythological names passing verified non-placeholder `scripturalCitation` AND `etymologyRoot` (`172` URLs total in `sitemap-names.xml` with `/en/names` and `21` non-sparse A–Z letter hubs). Spare letter `'o'` (`81` -> `226` words, `<250w`) and non-indexable cards remain `noindex,follow` and unlinked from indexable hubs.
2. **Genuine Translation Gating & SSR Switcher**: Only genuinely translated localized pages emit `index,follow` and matching reciprocal `hreflang`s (`en`/`hi` on Home & Rashi hub; 6 translated locales on `/name-starting-letter-by-dob-time`; `en`-only on tools/trust/rashi-detail/nakshatra/names/blog/methodology/press until translations are supplied). `Navbar.tsx` server-renders real `<a href>` links for available locales, eliminating SSR language orphans while removing false "10 Indian languages" promises.
3. **Human-Gated Scaffolds (`hi`/`mr` Names, 108 Pada Pages, 24 Rashi-Gender Pages, Author Profiles)**: All unreviewed regional names (`hi=0, mr=0`), `/en/nakshatra/[slug]/[pada]`, `/en/rashi/[slug]/[gender]`, and `/en/authors/[slug]` remain `noindex,follow` with self-canonicals and visible editorial `TODO` blocks, and receive **0** internal links from indexable pages.
4. **Core Functionality, Redirects, Assets & Hierarchy Fixed**: Preserved static DB IDs in `PhysicsEngine.tsx` (eliminating `db_<id>_<random>` 404s), added `/favicon.ico` and `/logo.png`, repaired `/api/og` (+ `&size=pinterest` `1000x1500`), normalized `301` redirects on `/tools/*` and `/name-blender` -> `/en/combine-parents-names` and `/[lang]/birth-chart-name-letters` -> `/[lang]/name-starting-letter-by-dob-time`, fixed single `<h1>` and full heading hierarchy across every page, and added `/methodology`, `/tools`, `/press`, `/embed/rashi-finder`, and `scripts/test-content.mjs`.

---

## 1. Before vs. After Counts

| Metric / Dimension | Phase 1 Baseline (`7a52883`) | Phase 3 Final (`6306a8d`) | Notes |
| :--- | :---: | :---: | :--- |
| **Total Static Pages Built** | `12,678` (`12,660` `[lang]` HTML) | **`12,719`** (`12,700` `[lang]` HTML) | `1,270` paths × 10 locales |
| **Total Sitemap URLs** | `326` | **`254`** | Exact `1:1` match with `index,follow` pages |
| `sitemap-core.xml` | `33` | **`18`** | Home (`en`, `hi`), tools, `/methodology`, `/tools`, `/press`, trust/legal |
| `sitemap-rashi.xml` | `14` | **`14`** | `/en/rashi`, `/hi/rashi`, 12 `/en/rashi/[slug]` pages |
| `sitemap-nakshatra.xml` | `28` | **`28`** | `/en/nakshatra` and 27 `/en/nakshatra/[slug]` pages |
| `sitemap-names.xml` | `229` | **`172`** | `/en/names` (1) + `21` letter hubs + `150` deduped Wave-1 names |
| `sitemap-blog.xml` | `22` | **`22`** | `/en/blog` (1) + 21 English guides |
| Conditional `names-hi` / `names-mr` | `0` | **`0`** | `hi=0, mr=0` qualifying (`translationReviewed: true`) |
| **Indexable `[lang]` Pages** | `326` | **`254`** | Audited `12,700` HTML files |
| **Noindexed `[lang]` Pages** | `12,324` (+ `10` stubs) | **`12,446`** | `100%` self-canonical, `0` hreflang conflicts |
| **`<meta name="keywords">` Tags** | `0` | **`0`** | Verified across all `12,700` HTML pages |
| **Indexable -> `noindex` Internal Links** | `2,155` unique from `/en` | **`0`** | Verified across all `254` visited indexable URLs |
| **All-Language Sitemap Reachability from `/en`** | `25` orphans in `/en` BFS | **`254 / 254` (`<= 2` clicks)** | Depth 0: `1`, Depth 1: `78`, Depth 2: `175`, Depth 3: `0` |
| **Broken / Redirecting Internal Links** | Runtime `db_*` 404 | **`0` 404 / `0` redirects** | `PhysicsEngine` links + all assets (`200`) verified |
| **Content Quality (`npm run test:content`)** | `38` thin `<250w`, `4` dup H1s, `15` dup opening `<p>`, skipped headings, `2` H1s | **`0` errors across all checks** | `0` thin, `0` dup H1/title/desc/first-`<p>`, `0` heading skips |
| **JSON-LD Validation (`12,700` HTML files)** | Validated | **`0` errors** | `0` `FAQPage`, `0` leaked global schemas |

---

## 2. Mobile Lighthouse Verification Summary (`http://127.0.0.1:3099`)

| URL | Perf | A11y | BP | SEO | CLS | LCP | TBT | `heading-order` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `/en` | **`88`** | **`100`** | `58` | **`100`** | `0` | `2.1 s` | `360 ms` | PASS (`1`) |
| `/en/rashi/mesha` | **`76`** | **`100`** | `58` | **`100`** | `0` | `4.0 s` | `150 ms` | PASS (`1`) |
| `/en/name/me014` (Wave-1) | **`80`** | **`100`** | `58` | **`100`** | `0` | `3.8 s` | `80 ms` | PASS (`1`) |
| `/en/name/me016` (`noindex`) | **`76`** | **`100`** | `58` | `66` (`noindex`) | `0` | `3.8 s` | `220 ms` | PASS (`1`) |
| `/en/blog/namkaran-sanskar-guide` | **`96`** | **`96`** | `58` | **`100`** | `0.003` | `1.9 s` | `160 ms` | PASS (`1`) |
| `/en/combine-parents-names` | **`73`** | **`93`** | `58` | **`100`** | `0` | `4.3 s` | `130 ms` | PASS (`1`) |
| `/en/name-starting-letter-by-dob-time` | **`83`** | **`96`** | `58` | **`100`** | `0` | `1.6 s` | `600 ms` | PASS (`1`) |

---

## 3. Git Commits (Local History Summary)

- `6306a8d` — `fix(a11y): resolve remaining color contrast, touch target size, heading-order, and meta title lengths`
- `cb59948` — `fix(seo): resolve birth-chart stub indexing, PhysicsEngine noindex link, and content length/opening thresholds`
- `1045398` — `feat(seo): add long-tail schema/guards, content test suite, and multi-language crawl/noindex link checks`
- `b335711` — `feat(seo): update tools SSR/a11y/claims, trust/legal pages, author links, and add methodology/tools/press/embed`
- `7b7f979` — `feat(seo): differentiate H1s, fix letter/Rashi links and claims, enrich name/Nakshatra/Rashi pages with Pinterest pins`
- `5e7debd` — `feat(seo): tighten Wave 1 to 150 deduplicated names, gate indexable locales, 301 /name-blender, render SSR language switcher and 27 Nakshatras`
- `d95da4a` — `fix(core): preserve DB IDs in generator details links, remove duplicate H1, add logo/favicon, and fix OG route`
- `7a52883` — `docs: update SEO_OVERHAUL_REPORT.md with Phases A-D verification results`

---

## 4. Explicit `TODO`s & Manual Launch Checklist

### Remaining `TODO` Items Requiring Human Data / Action
1. **Hindi & Marathi Name Translations (`src/data/reviewed-translations.json`)**: Supply reviewed Devanagari/meaning/intro rows (`hi=0, mr=0`) via JSON or CSV (`npm run import:translations`; see `docs/translation-import.md`).
2. **Nakshatra Pada Commentary (`/data/nakshatra-padas.json`)**: Add scholarly commentary per `docs/nakshatra-pada-schema.md` to unlock the `108` `noindex` `/en/nakshatra/[slug]/[pada]` pages.
3. **Rashi Gender Editorial Introductions (`src/lib/seo/indexing.ts`)**: Supply verified introductions for `/en/rashi/[slug]/[gender]` before setting `RASHI_GENDER_EDITORIAL_REVIEWED`.
4. **Author Bios & Credentials (`src/lib/authors.ts`)**: Fill verified `bio` and `credentials` and set `bioReviewed: true` before indexing `/en/authors/[slug]`.
5. **Blog, About, Editorial, Methodology & Press `TODO`s**:
   - `namkaran-sanskar-guide`: `TODO: add muhurat/date guidance` & `TODO: verify & add ceremony items (samagri) checklist`
   - `nri-baby-names`: `TODO: add reviewed pronunciation-friendly names section`
   - `about`: external Sanskrit & Jyotish reviewer bios
   - `editorial-policy`: external scholar & Panchang review schedule
   - `methodology`: quantitative deviation table comparing `astro.ts` vs Swiss Ephemeris test dates
   - `press`: downloadable SVG press kit zip & confirmed media mentions
6. **Bing & IndexNow Verification**: Replace `PLACEHOLDER_BING_VERIFICATION_CODE` in `public/BingSiteAuth.xml`; create `public/<YOUR_KEY>.txt` (32 lowercase hex chars), delete `public/indexnow-key-placeholder.txt`, deploy, and run `INDEXNOW_KEY=<YOUR_KEY> npm run indexnow`.

### Manual Launch Checklist
1. Push `main` and deploy.
2. Confirm HTTP `200` on `/robots.txt`, `/sitemap.xml` (`254` URLs across 5 child sitemaps), `/llms.txt`, `/favicon.ico`, and `/logo.png`.
3. Resubmit `https://naamakaran.com/sitemap.xml` in Google Search Console, inspect sample URLs across each template (`/en`, `/en/rashi/mesha`, `/en/nakshatra/rohini`, `/en/name/me014`, `/en/blog/namkaran-sanskar-guide`, `/en/combine-parents-names`), and verify `noindex,follow` on `/pa/name/me002`, `/mr/name/kn004`, `/gu/rashi`, and `/ml/privacy`.
4. Submit `sitemap.xml` in Bing Webmaster Tools and run `INDEXNOW_KEY=<YOUR_KEY> npm run indexnow`.
