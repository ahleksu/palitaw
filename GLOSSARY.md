# Glossary

The canonical terms for Palitaw. Code, docs, Issues, and agent prompts use these words with these meanings. When a term changes, update this file in the same pull request.

| Term | Meaning | Not to be confused with | Where it lives in code |
| --- | --- | --- | --- |
| Bill | One pending measure of the 20th Congress, named by its number, for example `HB 9304` or `SB 25` | A law. No bill in the app is law | `data/bills.json`, `bill_no` |
| Bill cache | The saved summaries of the 7 bills. The app reads it and never writes it | A database. The only database is the spend total | `data/bills.json`, `src/lib/bills.ts` |
| JASPER | The six fields every bill is read in: J, A, S, P, E, R | A legal test. It is the app's reading frame | `JASPER_KEYS` in `src/lib/prompt.ts` |
| J (jurisdiction) | Who and where the bill covers | | `bill.J` |
| A (author and aim) | Who filed the bill and what it is for | | `bill.A` |
| S (scope) | Which kinds of AI the bill names | | `bill.S` |
| P (penalty) | The fines or prison terms the bill sets | | `bill.P` |
| E (enforcer) | The government body that would enforce the bill | | `bill.E` |
| R (requirements and rights) | What developers and deployers must do, and what a person can claim | | `bill.R` (`obligations_*`, `citizen_rights_*`) |
| Not stated | A JASPER field the bill text does not cover. Shown as "Hindi binanggit sa panukala." | An empty field caused by a bug | `bill.not_stated` |
| Status step | Where a bill is: `isinampa` (filed), `komite` (committee), `plenaryo` (plenary), `senado` (Senate), `batas` (law) | The raw `status` text from open-congress-data | `bill.status_step` |
| Card | The text of one bill in one language: the summary and the JASPER fields | The bill page, which shows a card | `CardText` in `src/lib/types.ts` |
| Language code | One of `fil`, `en`, `ceb`, `ilo`, `hil`, `war`, `bik` | A browser locale such as `fil-PH` | `Lang` in `src/lib/types.ts` |
| Cache mode | Chat answers built from the bill cache without a model, when the Grok key is missing or the spending cap is reached | An offline mode. The app still needs the network | `localAnswer` in `src/lib/tools.ts` |
| Spending cap | The dollar limit (`BUDGET_USD`, default 5) on estimated Grok and Gemini spend. When the total reaches it, paid routes stop | A provider quota or a per-visitor rate limit | `src/lib/budget.ts`, D1 table `spend` |
| Spend total | The running estimate of dollars spent, in one D1 row | The provider's real bill | D1 `palitaw-budget`, `spend.usd` |
| Server voice | Speech made by Gemini TTS, or by Grok TTS as its fallback | The device voice | `src/app/api/tts/route.ts` |
| Device voice | Speech made by the browser's `speechSynthesis` on the visitor's phone or computer. The last fallback | The server voice | `speakWithPhone` in `src/components/Language.tsx` |
| Placement | The Cloudflare setting that runs the Worker in `gcp:asia-southeast1` (Singapore), so Gemini accepts its calls | The data center the visitor reaches | `wrangler.jsonc`, `placement` |

## Rules

- One word, one meaning. Do not use two terms for one concept.
- Add a term when it appears in an Issue, a spec, or a pull request and a reader outside the project does not know it.
- AI projects: define each model role, each eval set, and each score here.
