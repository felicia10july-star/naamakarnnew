# Nakshatra Pada Long-Tail Data Schema (`/data/nakshatra-padas.json`)

Long-tail Pada pages (`/en/nakshatra/[slug]/[pada]`) remain `noindex,follow` (with self-referencing canonical and visible editorial TODO banners) until verified editorial commentary is supplied in `/data/nakshatra-padas.json`.

## File Location

```
data/nakshatra-padas.json
```

If `/data/nakshatra-padas.json` is absent or an entry has `reviewed: false` (or commentary shorter than 80 characters), `isLongtailPadaIndexable(slug, pada, 'en')` returns `false`, omitting the URL from `sitemap-longtail.xml`, hub links, and indexable search results.

## JSON Schema

```json
{
  "version": "1.0",
  "padas": {
    "ashwini/1": {
      "slug": "ashwini",
      "pada": 1,
      "syllable": "Chu",
      "rashiKey": "mesha",
      "rashiName": "Mesha (Aries)",
      "startDeg": 0.0,
      "endDeg": 3.333,
      "commentary": "Minimum 80 characters of human-verified Jyotish and cultural naming commentary grounded in primary texts.",
      "reviewed": true
    }
  }
}
```

## Field Definitions

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `slug` | `string` | Yes | Hyphenated Nakshatra slug matching `nakshatraToSlug(name)` (e.g. `ashwini`, `rohini`, `poorva-phalguni`). |
| `pada` | `1 \| 2 \| 3 \| 4` | Yes | Quarter number within the 13°20' Nakshatra arc (`3°20'` per Pada). |
| `syllable` | `string` | Yes | Traditional Romanized Namaakshara syllable from `NAKSHATRA_DATA` (`Chu`, `Che`, `Cho`, `La`, etc.). |
| `rashiKey` | `RashiKey` | Yes | Corresponding Vedic Rashi key (`mesha`..`meena`). |
| `rashiName` | `string` | Yes | Display name of the overlapping Moon Sign. |
| `startDeg` | `number` | Yes | Sidereal Nirayana start longitude in degrees (`0.000`–`356.667`). |
| `endDeg` | `number` | Yes | Sidereal Nirayana end longitude in degrees (`3.333`–`360.000`). |
| `commentary` | `string` | Yes (to index) | Human-authored, non-templated cultural/textual commentary (>= 80 characters; combined page `<main>` text must pass `>= 250` words in `npm run test:content`). |
| `reviewed` | `boolean` | Yes (to index) | Explicit human gate; must be `true` for English indexability. |

## Verification Gate

Run `npm run build && npm run test:seo && npm run test:content` after updating `/data/nakshatra-padas.json` to confirm word count, uniqueness, sitemap inclusion, and internal hub links before deploying.
