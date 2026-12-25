# Translation review

All user-facing text lives in `messages/<locale>.json`. English (`en.json`) is the source.

| File | Language | Status |
| --- | --- | --- |
| `en.json` | English | Source text |
| `id.json` | Bahasa Indonesia | **Machine translation, not yet reviewed** |
| `zh-TW.json` | Traditional Chinese (Taiwan) | **Machine translation, not yet reviewed** |

Each machine-translated file starts with a `_meta.status` line that says so. When a native
speaker has reviewed a file, change that line to `"Reviewed by <role>, <date>"`.

Other machine-translated text outside these files:

- `src/content/zones.ts`: zone names (`name_id`, `name_zh`)
- `src/content/contacts.ts`: contact titles and notes (`*_id`, `*_zh`)
- `src/content/research.ts`: `statement.id`, `statement.zh` and the who/where/when/sample labels
- `src/lib/urgent.ts`: the Indonesian and Chinese urgent-word lists (ask a counsellor as well)
- The `songs` section and the `staff.songs*` keys (Songs page, added 2026-12-25). Song notes
  themselves are never translated: they show in the language the student wrote them in.

## What to check

1. Tone: plain, supportive, non-blaming. Indonesian uses the informal "kamu", which suits students;
   change it to "Anda" throughout if the campus prefers a formal register.
2. Names of official services (SAPA 129, Komdigi, 113 保護專線) match how those services name themselves.
3. Times use local conventions (Indonesian 06.00, Chinese 06:00).
4. The research statements keep the same meaning as the English wording, which must not change.
