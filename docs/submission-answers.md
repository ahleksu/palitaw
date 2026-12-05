# Grok Build Manila Hack Sprint: submission answers (draft)

Form: https://xankeno.notion.site/534de9a0ca604ed8bebb2e878788ec32 (Notion Form, "Grok Build Manila Hack Sprint Project Submissions").

Status: draft for review. Nothing was typed into the form and nothing was submitted.

Notes from the form page:

- No deadline date is shown. The intro says to log the project "before demos".
- The form shows this banner: "Responses to this form are visible on the web." Names, X handles, and emails that you enter can be seen by others.
- The form shows no word or character limits on any field. The only stated limit is on uploads: 100 MB per file, 20 files.
- 11 of 12 fields are required. Only "What would you build with more time?" is optional.

---

## 1. Project name

- Required: yes
- Form hint: What are you calling this build?
- Limit: none shown
- Answer (1 word):

```
Palitaw
```

## 2. Team name

- Required: yes
- Form hint: Pick something memorable
- Limit: none shown
- Answer:

```
TODO: user to fill
```

## 3. Team members (names)

- Required: yes
- Form hint: List everyone who built with you. And their X account (if any). Format: LAST NAME, First Name (@x_username)
- Limit: none shown
- Answer:

```
TODO: user to fill (format: LAST NAME, First Name (@x_username))
```

## 4. Team emails

- Required: yes
- Form hint: Comma-separated. Please use the emails you registered with on Luma.
- Limit: none shown
- Answer:

```
TODO: user to fill (the Luma registration emails, comma-separated)
```

## 5. One-liner

- Required: yes
- Form hint: In one sentence: what did you build, who is it for, and why does it matter?
- Limit: one sentence
- Answer (48 words, one sentence):

```
Palitaw is a voice-first AI agent for Filipinos that explains the 7 AI bills of the 20th Congress in 7 Philippine languages, and each answer gives the bill number, the section, and a link to the official Senate or House page, so people can check what lawmakers propose.
```

## 6. Demo / repo link

- Required: yes
- Form hint: Share your GitHub repo, live demo, Loom, Google Drive folder, screenshot folder, or any link that shows what you made.
- Limit: none shown
- Answer:

```
Live demo: https://palitaw.roblesjohnalex18.workers.dev
Repo: TODO: user to add
```

The live demo alone meets this field. Add the repo link if you make the repo public before you submit.

## 7. Share screenshots/videos of your work

- Required: yes
- Type: file upload
- Limit: 100 MB per file, 20 files
- Answer: upload files. What exists now and what does not:
  - Exists: `docs/architecture.png` (architecture diagram).
  - Does not exist yet: screenshots of the app. Suggested set: the landing page, the Ask Palitaw AI page with a voice answer, one bill page with the JASPER parts, and the compare page.
  - Does not exist yet: a demo video. The landing page code points to `/demo/palitaw-pitch.mp4`, but that file is not in the repo and the live URL returns 404.

```
TODO: user to capture screenshots (and a video, if wanted) and upload them with docs/architecture.png
```

## 8. Where agents helped most

- Required: yes
- Form hint: Share one concrete moment where your agent helped you move faster, understand something, debug, scaffold, refactor, or ship.
- Limit: none shown
- Check before you paste: this draft is built from files in the repo (`scripts/extract.mjs`, `scripts/check-bills.mjs`, `src/app/api/voice/token/route.ts`). Change it to the moment that you remember best.
- Answer, option A (65 words):

```
Reading the bills. Each of the 7 bills is a long PDF. I had Grok read each one through a script and fill the same six JASPER parts, with the section number for every claim. Then the agent wrote a check script that fails if a bill is missing a part, a section, or an enforcer. I could trust the bill cards before the demo.
```

- Answer, option B (51 words):

```
Voice on the live site. I wanted the browser to talk to Grok realtime voice without exposing my xAI key. The agent added a small server route that asks xAI for a client secret that expires in 5 minutes. The browser uses that secret, and the key stays on the server.
```

## 9. Did you ship what you set out to build?

- Required: yes
- Type: single choice
- Options (exact, the em-dash is the form's own text): "Yes — fully shipped", "Mostly there", "Pivoted mid-build", "Didn't finish"
- Suggested answer:

```
Mostly there
```

Reason: the app is live and does the core job (voice and text questions, 7 bills, 7 languages, citations, compare page). Abuse controls (Turnstile, per-IP limits) are designed but not built, and the regional-language wording still needs a native-speaker check. Choose "Yes — fully shipped" if you count only the planned demo scope.

## 10. Rate your 3-hour build

- Required: yes
- Type: single choice
- Options: 1, 2, 3, 4, 5 (1 = rough, 5 = peak flow)
- Answer:

```
TODO: user to choose (1 to 5)
```

## 11. Biggest learning today

- Required: yes
- Form hint: One thing you'll take into your next build
- Limit: none shown
- Answer (41 words):

```
Citations earn trust. When each answer names the bill number and section and links to the official Senate or House page, people can check it themselves. Next time I will build the source file and the citations first, then the chat.
```

## 12. What would you build with more time?

- Required: no
- Limit: none shown
- Answer (47 words):

```
Turnstile and per-IP rate limits on the chat and voice routes. A native-speaker review of the Cebuano, Ilocano, Hiligaynon, Waray, and Bikol wording. Better voice for regional languages, where accents can still be off. Alerts when a bill moves from committee to the floor. A public repo.
```
