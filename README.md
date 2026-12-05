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

## Run it locally

```bash
npm install
cp .env.example .env
npm run dev
```

Set these values in `.env`:

| Name | Use |
| --- | --- |
| `XAI_API_KEY` | Grok chat, translation, and the Grok voice fallback |
| `GROK_MODEL` | Grok model for chat. Default `grok-4-fast` |
| `GEMINI_API_KEY` | Gemini transcription and the Gemini voice |
| `BUDGET_USD` | Spending cap in US dollars. Default 5 |

In `npm run dev`, the spending cap is off because there is no D1 database. Without any keys, the app still shows the bills and answers chat from the cache.

`npm run check` checks `data/bills.json`.

## Deploy

The app runs on Cloudflare Workers through OpenNext. `wrangler.jsonc` holds the configuration.

```bash
npm run deploy
```

Set the keys as Worker secrets with `npx wrangler secret put XAI_API_KEY` and `npx wrangler secret put GEMINI_API_KEY`.

The Worker runs in Google Cloud `asia-southeast1` (Singapore), set by `placement` in `wrangler.jsonc`. Gemini refuses calls from some Cloudflare locations, for example Hong Kong, with "User location is not supported for the API use." Do not remove the placement setting. Visitors whose requests reach Hong Kong will lose voice input.

## Data

The bill list starts from [BetterGov.PH open-congress-data](https://github.com/bettergovph/open-congress-data). The text used for the summaries comes from the House PDFs and from Sen. Pia Cayetano's SB 25. The Senate download for SB 852 returned 403, so that bill is not in the cache.

`data/bills.json` is the cache. The app can run without calling the model again. `scripts/extract.mjs` can rebuild that file when `XAI_API_KEY` is set and source text files are placed in `data/sources`.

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
