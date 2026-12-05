# Palitaw

Palitaw explains pending Philippine AI bills in plain language. The name is the rice cake that rises when it is cooked. The app brings out what is buried in each bill.

The line on the landing page is: "Pinalilitaw ang laman ng mga batas sa AI."

## JASPER

Every bill is read in the same six parts.

- J is jurisdiction. Who and where the bill covers.
- A is author and aim.
- S is scope. Which kinds of AI the bill names.
- P is the penalty.
- E is the body that would enforce it.
- R is what developers and deployers must do, and what a person can claim.

The status line is Isinampa, Komite, Plenaryo, Senado, Batas. These are still bills. They are not law. The app does not say a bill is good or bad, and it is not legal advice.

## Data

The bill list starts from [BetterGov.PH open-congress-data](https://github.com/bettergovph/open-congress-data). The text used for the summaries comes from the House PDFs and from Sen. Pia Cayetano's SB 25. The Senate download for SB 852 returned 403, so that bill is not in the cache.

`data/bills.json` is the cache. The app can run without calling the model again. `scripts/extract.mjs` can rebuild that file when `XAI_API_KEY` is set and source text files are placed in `data/sources`.

## How to run

```bash
npm install
cp .env.example .env.local
npm run dev
```

Set `XAI_API_KEY` and `GROK_MODEL` for live chat, voice, and on-demand translation. Without the key, chat still answers from `data/bills.json`, and Cebuano cards come from `data/translations/ceb.json`.

The landing page leads to Ask Palitaw AI. That page is a gallery of the bills and a chat bar. The microphone is the primary control. If voice cannot start, type the question and use Read aloud.

Colors and type follow the [BETTERGOV.PH design guide](https://bettergov.ph/design). The Palitaw name is not the BetterGov mark.

## Speech

Grok Voice can speak the chat when the API key is set. Read aloud on a bill uses the phone's own voice. That voice is usually fine for Filipino and English.

SapinSapin AI does publish text-to-speech models for Philippine languages. The public set is `sapinsapin/speecht5_tts-pld-*`, one SpeechT5 checkpoint per language in the Philippine Language Dataset: Bikol, Cebuano, Filipino, Hiligaynon, Ilocano, Kapampangan, Pangasinan, Tausug, Waray, and Philippine English. `sapinsapin/speecht5_tts-fsc` is a Filipino model trained on the Filipino Speech Corpus. Each one needs a speaker embedding and a vocoder. The public demo runs on a shared CPU and often takes 10 to 20 seconds. Palitaw does not call those models yet, because a phone on mobile data cannot wait on that path for every answer.

## Limits

The summaries quote section numbers from the filed text. A field that the bill does not state is marked "Hindi binanggit sa panukala." Status for bills that are not in the open-congress extract is "Isinampa," because the PDF shows introduction and not a later committee record. HB 1920 and HB 2827 are "Komite" because the open-congress record says pending in committee.
