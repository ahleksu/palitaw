# Palitaw

Palitaw explains the pending Philippine AI bills of the 20th Congress in plain language. You can ask by voice or by text in Filipino, English, Cebuano, Ilocano, Hiligaynon, Waray, or Bikol. The name is the rice cake that rises when it is cooked. The app brings out what is buried in each bill.

The line on the landing page is: "Pinalilitaw ang laman ng mga batas sa AI."

Live app: [palitaw.ahleksu.dev](https://palitaw.ahleksu.dev)

## JASPER

Every bill is read in the same six parts.

- J is jurisdiction. Who and where the bill covers.
- A is author and aim.
- S is scope. Which kinds of AI the bill names.
- P is the penalty.
- E is the body that would enforce it.
- R is what developers and deployers must do, and what a person can claim.

The status line is Isinampa, Komite, Plenaryo, Senado, Batas. These are still bills. They are not law. The app does not say a bill is good or bad, and it is not legal advice.

## How it works

1. The browser records your question as 16 kHz WAV audio.
2. `/api/transcribe` sends the audio to Gemini (`gemini-3.5-flash-lite`, then `gemini-flash-lite-latest`) and gets the text back.
3. `/api/chat` sends the question to Grok (`grok-4-fast`). Grok calls tools that search `data/bills.json`, read one bill, or compare one JASPER field across bills. The answer names the bill number and section.
4. `/api/tts` reads the answer aloud. It tries four Gemini voice models in order, then Grok's voice. If all of them fail, the browser uses the phone or computer voice.

Each step has a fallback, except transcription. If Gemini cannot transcribe, voice input fails and the visitor must type the question.

- If `XAI_API_KEY` is not set, chat answers from `data/bills.json` without a model.
- Bill cards in Filipino and English come from `data/bills.json`. Cebuano cards come from `data/translations/ceb.json`. `/api/translate` makes the cards for the other languages on demand.

## Spending cap

The live app is open to the public, so it stops calling paid APIs after it spends a set amount. A D1 database (Cloudflare's SQL store) named `palitaw-budget` keeps one running total in US dollars. Each Gemini and Grok call adds its estimated cost to that total.

When the total reaches `BUDGET_USD` (default 5):

- Chat answers from `data/bills.json` only.
- Transcription, the server voice, and translation return 503, so the browser voice reads the answers.

The prices are estimates in `src/lib/budget.ts`, so the real bill can differ from the total by a few cents. If the database cannot be read, the app makes no paid call. To reset the total:

```bash
npx wrangler d1 execute palitaw-budget --remote --command "UPDATE spend SET usd = 0"
```

## Set it up from scratch

These steps take a new machine to a running copy of Palitaw on your own Cloudflare account. Steps 1 to 3 are enough to run the app on your computer. The keys and Cloudflare are optional.

### 1. Install the tools

You need:

- Node.js 22 or later. CI uses Node 22. The data scripts use `node --env-file`, which needs Node 20.6 or later.
- Git.
- A Cloudflare account, only if you deploy (step 6).
- Poppler's `pdftotext`, only if you rebuild the bill data (step 5). On macOS, run `brew install poppler`. On Debian or Ubuntu, run `sudo apt install poppler-utils`.

### 2. Get the code and install the dependencies

```bash
git clone https://github.com/ahleksu/palitaw.git
cd palitaw
npm install
cp .env.example .env
git config core.hooksPath .githooks
```

The last command turns on the commit message check for this clone.

### 3. Run the app

```bash
npm run dev
```

Open http://localhost:3000. With no keys in `.env`, the bill pages and the compare page work, chat answers from `data/bills.json`, and the browser reads answers aloud. Voice input needs a Gemini key.

Run the two checks that every pull request needs:

```bash
npm run check
npm run build
```

`npm run check` makes sure that `data/bills.json` has every JASPER field. `npm run build` builds the app and checks the types.

### 4. Add the API keys

Both keys are optional. Each one turns on more of the app.

| Key | Where to make it | What it turns on |
| --- | --- | --- |
| `XAI_API_KEY` | API keys page of the Grok dashboard (grok.com/dashboard/api-keys) | Chat with Grok, card translation into Ilocano, Hiligaynon, Waray, and Bikol, and the Grok voice fallback |
| `GEMINI_API_KEY` | API Keys page of Google AI Studio (aistudio.google.com/api-keys) | Voice input and the Gemini voices. The Gemini voice models needed a paid tier (Tier 1) on the project |

1. Make each key on its provider's page.
2. Put the keys in `.env`. Do not commit `.env`. Git ignores it.
3. Restart `npm run dev`.

`GROK_MODEL` sets the Grok model. The default is `grok-4-fast`. `BUDGET_USD` sets the spending cap, which works only on Cloudflare (see "Spending cap").

### 5. Rebuild the bill data (optional)

The app reads `data/bills.json`, which is committed. Rebuild it only to add or update bills. The steps use [BetterGov.PH open-congress-data](https://github.com/bettergovph/open-congress-data), which has one TOML file for each House and Senate bill, and the official bill PDFs.

1. Get only the 20th Congress bills from open-congress-data. The full repository is large, so this clone downloads only two folders:

   ```bash
   git clone --depth 1 --filter=blob:none --sparse https://github.com/bettergovph/open-congress-data.git ../open-congress-data
   git -C ../open-congress-data sparse-checkout set data/document/hb/20 data/document/sb/20
   ```

2. List the bills whose title mentions artificial intelligence:

   ```bash
   grep -lis "artificial intelligence" ../open-congress-data/data/document/{hb,sb}/20/*.toml | xargs grep -h '^name = "[HS]BN-'
   ```

   Each TOML file has the bill title (`congress_website_title`), the filing date (`date_filed`), the authors, and the PDF link (`download_url_sources`). Also search for other words, such as "deepfake" or "algorithm".

3. Download the PDF of each bill that you pick, and convert it to plain text in `data/sources`. Name each text file after the bill. House PDFs follow the pattern below. Senate PDFs are on senate.gov.ph, and the link is in the bill's TOML file.

   ```bash
   mkdir -p data/sources
   curl -fL -o data/sources/HB01920.pdf https://docs.congress.hrep.online/legisdocs/basic_20/HB01920.pdf
   pdftotext -layout data/sources/HB01920.pdf data/sources/HB01920.txt
   ```

4. Run the extraction. It sends each text file to Grok, reads the JASPER fields with section numbers, and merges each bill into `data/bills.json` by its bill number. New values replace old ones. Fields that the script does not write stay as they are. Bills with no text file stay unchanged, and new bills go at the end. It needs `XAI_API_KEY`.

   ```bash
   node --env-file=.env scripts/extract.mjs
   ```

5. Review the changes against each PDF. `git diff data/bills.json` shows them, and `git checkout data/bills.json` undoes them.

6. Add the fields that the script does not write to each new bill:
   - `status_step`: one of `isinampa`, `komite`, `plenaryo`, `senado`, `batas`.
   - `date_filed`: from the bill's TOML file.
   - `text_en` for each JASPER field.

   Use the existing entries as the model.

7. Check the result:

   ```bash
   npm run check
   node --test scripts/merge-bills.test.mjs
   ```

`data/translations/ceb.json` holds a saved Cebuano card for each bill, so Cebuano works without Grok. A bill that is not in this file is translated by Grok when a visitor opens it in Cebuano.

Git ignores `data/sources`, because the text files are only inputs.

### 6. Deploy to Cloudflare (optional)

The app runs on Cloudflare Workers through OpenNext. `wrangler.jsonc` holds the configuration. On a fork, change two things in it first:

- Remove the `routes` entry. `palitaw.ahleksu.dev` belongs to the maintainer. Your Worker gets a `workers.dev` address.
- Replace `database_id` with the ID of your own D1 database from the steps below.

1. Sign in to Cloudflare:

   ```bash
   npx wrangler login
   ```

2. Make the D1 database for the spending cap, and copy the `database_id` that it prints into `wrangler.jsonc`:

   ```bash
   npx wrangler d1 create palitaw-budget
   ```

3. Make the table that holds the running total:

   ```bash
   npx wrangler d1 execute palitaw-budget --remote --command "CREATE TABLE spend (id INTEGER PRIMARY KEY CHECK (id = 1), usd REAL NOT NULL DEFAULT 0)"
   ```

4. Add the keys as Worker secrets. Skip a key to leave its features off.

   ```bash
   npx wrangler secret put XAI_API_KEY
   npx wrangler secret put GEMINI_API_KEY
   ```

5. Move `.env` out of the project folder, deploy, and move it back. The OpenNext build copies a local `.env` into the Worker code. If you skip this step, the keys in `.env` go to Cloudflare and stay live, even after you delete the Worker secrets. `npm run deploy` checks the build and stops before the upload if it finds a key.

   ```bash
   mv .env ../palitaw.env
   npm run deploy
   mv ../palitaw.env .env
   ```

`npm run preview` builds the Worker and runs it on your computer with Wrangler. It reads the keys from `.dev.vars`, which uses the same format as `.env`. Git ignores both files.

The Worker runs in Google Cloud `asia-southeast1` (Singapore), set by `placement` in `wrangler.jsonc`. Gemini refuses calls from some Cloudflare locations, for example Hong Kong, with "User location is not supported for the API use." Do not remove the placement setting. Visitors whose requests reach Hong Kong will lose voice input.

To undo a bad deploy, run `npx wrangler rollback`.

## Data

The bill list starts from [BetterGov.PH open-congress-data](https://github.com/bettergovph/open-congress-data). The text used for the summaries comes from the House PDFs and from Sen. Pia Cayetano's SB 25. The Senate download for SB 852 returned 403, so that bill is not in the cache.

Colors and type follow the [BETTERGOV.PH design guide](https://bettergov.ph/design). The Palitaw name is not the BetterGov mark.

## Limits

- The paid APIs are off for now. The live site answers from the bill cache and reads aloud with the device voice. Voice input and translation into Ilocano, Hiligaynon, Waray, and Bikol do not work. A banner on every page says so.
- The summaries quote section numbers from the filed text. A field that the bill does not state is marked "Hindi binanggit sa panukala."
- Status for bills that are not in the open-congress extract is "Isinampa," because the PDF shows introduction and not a later committee record. HB 1920 and HB 2827 are "Komite" because the open-congress record says pending in committee.
- Voice input needs Gemini. There is no second transcription service.
- Gemini voice prices in `src/lib/budget.ts` are the 2026 prices. Google doubles the Gemini 3.8 Flash TTS price on 2027-01-01, so update the price table then.
- SapinSapin AI publishes SpeechT5 voice models for Philippine languages. Palitaw does not use them, because the public demo often takes 10 to 20 seconds for one answer.

## Project context

Coding agents start from [AGENTS.md](AGENTS.md). `CLAUDE.md` and `GEMINI.md` link to it. Domain terms are in [GLOSSARY.md](GLOSSARY.md). The full architecture and the threat model stay on the maintainer's machine and are not in Git.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before you file an Issue or open a pull request. Every ordinary change starts from an Issue. Commit messages and PR titles follow Conventional Commits. `scripts/check-commit-msg.mjs` checks them in the local hook and in CI. Turn on the hook once per clone:

```bash
git config core.hooksPath .githooks
```

## Security

Report a suspected vulnerability by email, as [SECURITY.md](SECURITY.md) describes. Do not put vulnerability details in a public Issue.

## Changelog

User-facing changes are in [CHANGELOG.md](CHANGELOG.md), under `Unreleased` until a release.

## License

MIT. See [LICENSE](LICENSE).
