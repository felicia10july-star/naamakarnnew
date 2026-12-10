# Name Translation Import Guide (Hindi & Marathi)

Non-English name detail pages (`/hi/name/[id]` and `/mr/name/[id]`) are **noindex by default**. A non-English name page becomes indexable (`index,follow`), receives reciprocal `hreflang` tags with `/en/name/[id]`, and enters the language-specific child sitemap (`/sitemap/names-hi.xml` or `/sitemap/names-mr.xml`) **only when all 3 gates pass**:

1. `lang` is in the human-reviewed translation allowlist (`hi` or `mr`).
2. Its English counterpart `/en/name/[id]` is allowlisted/indexable in [`src/lib/seo/indexing.ts`](../src/lib/seo/indexing.ts).
3. The name has an entry in [`src/data/reviewed-translations.json`](../src/data/reviewed-translations.json) (or inline `translations`) with `translationReviewed: true` plus non-empty `meaning`, `spellingNative`, and `transliteration`.

---

## Option A: Edit JSON Directly

File: `src/data/reviewed-translations.json`

Schema (`Record<NameId, Partial<Record<'hi' | 'mr', ReviewedNameTranslation>>>`):

```json
{
  "me002": {
    "hi": {
      "translationReviewed": true,
      "meaning": "उज्ज्वल, श्वेत, पवित्र वीर",
      "shortIntro": "अर्जुन महाभारत से जुड़ा एक प्रसिद्ध वैदिक नाम है।",
      "spellingNative": "अर्जुन",
      "transliteration": "Arjuna"
    },
    "mr": {
      "translationReviewed": false,
      "meaning": "",
      "shortIntro": "",
      "spellingNative": "अर्जुन",
      "transliteration": "Arjuna"
    }
  }
}
```

### Field Reference

| Field | Type | Required when `translationReviewed: true` | Description |
| :--- | :--- | :--- | :--- |
| `translationReviewed` | `boolean` | Yes (must be `true`) | Human sign-off gate. Any record with `false` stays `noindex,follow`. |
| `meaning` | `string` | Yes | Native-language meaning displayed in the "Meaning of [Name]" section. |
| `shortIntro` | `string` | No (recommended) | 1–2 sentence reviewed cultural intro in Hindi or Marathi. |
| `spellingNative` | `string` | Yes | Verified Devanagari spelling rendered in `[Name] spelling` line. |
| `transliteration` | `string` | Yes | Verified Roman/IAST phonetic transliteration. |

---

## Option B: Import from CSV

A blank CSV header template is provided at `src/data/reviewed-translations.template.csv`:

```csv
id,lang,translationReviewed,meaning,shortIntro,spellingNative,transliteration
```

1. Fill rows in Excel / Google Sheets and export as UTF-8 CSV.
2. Run the validator & importer:

```bash
npm run import:translations -- path/to/reviewed-translations.csv
```

The importer validates that:
- Every `id` exists in `NAMES_DB` (`src/lib/names/*.ts`)
- Every `lang` is strictly `hi` or `mr`
- Rows marked `translationReviewed=true` contain non-empty `meaning`, `spellingNative`, and `transliteration`
- Writes clean formatted JSON to `src/data/reviewed-translations.json`

After importing, run:

```bash
npm run build && npm run test:seo
```
