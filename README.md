# Good CV

A small, friendly site that helps people in Mongolia make a simple, honest CV or a short
application letter in about one minute.

- Plain HTML, CSS and JavaScript. No build step. No framework. No tracking. No login.
- Works on cheap Android phones (big text, big buttons, one question per step).
- Mongolian and English on screen, and the AI writes in the language the visitor picks.
- The preview is free. The visitor pays a small fee by bank transfer to download the PDF.
- A small idea card on the home screen shows one of 65 tips every few seconds and pauses
  while the visitor types. Each tip has a small label (CV, Letter, Interview, Job search,
  Confidence). After a CV or letter is made, it shows a fresh tip and a **Make another**
  button. The home screen also has a **See all ideas** button that opens one clean page
  with all 65 tips, in the current language, with a Back button.
- Tips are in `tips.js` inside `GOOD_CV_TIPS.mn.tips` and `GOOD_CV_TIPS.en.tips` (same
  order in both languages; change `c` to move a tip to another group).
- Answers are saved in the phone's own browser. If a visitor closes the page, they can
  tap **Continue where I stopped** on the home screen. **Make another** clears the saved
  answers.
- On a CV result the visitor can pick one of three free styles (Classic, Modern, Simple).
  The chosen style is kept on the PDF.
- A **CV check** on the CV result shows simple checks (phone, job, school or work, skills,
  not too long) with a green tick or a short tip. No AI needed.
- The home screen has **Example CVs** (4 ready samples that can be used as a start),
  **Interview practice** (10 questions with sample answers, Next and Back) and
  **Useful phrases** (short call and message lines in both languages, with Copy).
- The pay screen has a small help line under the steps.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole site (one page flow). |
| `styles.css` | All styles, including the print / PDF layout. |
| `app-1.js` to `app-5.js` | Parts of the app code: words, questions, steps, preview, helper screens. Loaded in order. |
| `app.js` | Last part of the app code: pay screen, print, start. |
| `tips.js` | All 65 tips in Mongolian and English. Edit here to change a tip. |
| `extra.js` | Extra on-screen words for the newer screens. |
| `examples.js` | The 4 example CVs (answers only; the site builds the sample CV). |
| `interview.js` | 10 interview questions and sample answers. |
| `phrases.js` | Useful phrases (Mongolian and English). |
| `more.css` | Styles for the newer screens and the three CV styles. |
| `config.js` | **Your settings:** price, bank details, paid codes. |
| `functions/api/generate.js` | The AI writer (Cloudflare Pages Function). Holds the model order. The key stays in host settings, never in this file. |
| `admin.html` | Short owner page: how to confirm a payment and make the line to paste. |
| `README.md` | This file. |

## How it makes money

1. A visitor makes a CV or letter and sees the full preview for free.
2. To download the PDF, the site shows the price (default **5,000 MNT**), your bank details
   and a payment code like `GC-1234`. The visitor writes that code in the bank transfer note.
3. The visitor enters the transfer reference or code. If it is not on the paid list yet, the
   site says the owner will check it.
4. You open your bank app, see the money arrived with `GC-1234` in the note, and add the code
   to `paidCodes` in `config.js` (see `admin.html`). The visitor enters it again and the PDF
   unlocks.
5. The PDF is made by the phone's own print dialog ("Save as PDF"). It costs nothing.

The site runs on free plans only: Cloudflare Pages (static site + one function) and the Google
Gemini free tier. No card, no paid service.

## Go live (about 10 minutes, all free)

1. **Put the code on GitHub.** Repo: <https://github.com/tugsochiroo04-cell/good-cv>
   (already created and filled). To change a file later: open it on GitHub, click the pencil,
   edit, then **Commit changes**.
2. **Make a Cloudflare account** at <https://dash.cloudflare.com/sign-up> (free, no card).
3. **Add the site:** in Cloudflare, go to **Workers & Pages → Create → Pages → Connect to Git**,
   pick the `good-cv` repo. Framework preset: **None**. Build command: leave empty.
   Output directory: `/`. Click **Save and Deploy**.
   Your live link will be `https://good-cv.pages.dev` (or a similar name Cloudflare gives you).
4. **Add your Gemini key as a secret** (never in a file, never in chat):
   Cloudflare → your Pages project → **Settings → Variables and Secrets → Add**.
   Type: **Secret**. Name: `GEMINI_API_KEY`. Value: paste your key from
   <https://aistudio.google.com/apikey>. Save, then **Retry deployment** (or deploy again)
   so the function gets it.
5. **Fill your bank details** in `config.js` on GitHub: `bankName`, `accountNumber`,
   `accountHolder`. Commit. Wait 1–2 minutes. Done.

> **Do not use GitHub Pages for this site's AI.** GitHub Pages only serves files, so it cannot
> hold a secret key. If you host there, the AI part cannot run and the site will only show the
> simple draft made from the answers. Cloudflare Pages (step 3) hosts both the site and the
> function for free. You can also connect Cloudflare Pages to the repo and keep GitHub Pages off.

## Where the key goes

The key is a **secret** in the host settings, read by `functions/api/generate.js` as
`env.GEMINI_API_KEY`. It is not written anywhere in the repo. Never paste the key or a
password into this chat, a file, a screenshot or a message. If you think a key leaked, delete
it in Google AI Studio and make a new one.

The function tries free Gemini models in this order and falls back on errors or limits:

1. `gemini-3.8-flash`
2. `gemini-3.5-flash-lite`
3. `gemini-helium`
4. `gemini-3.1-flash-lite`

To change the order, edit `MODELS` at the top of `functions/api/generate.js`.
On the free tier, Gemini 3.8 Flash allows about 20 requests a day and Flash-Lite about 500
a day (limits can change; Google shows your real limits in AI Studio). When the limit is hit,
the site shows a gentle message and builds a simple draft from the answers so nobody is stuck.

## Change price, bank details or paid codes

Everything is in `config.js`:

```js
window.GOOD_CV = {
  priceMnt: 5000,                 // price in togrogs, shown on the button and pay screen
  bankName: "Хаан Банк (Khan Bank)",
  accountNumber: "0000000000",
  accountHolder: "Таны нэр (Your name)",
  paidCodes: [                    // codes you have confirmed
    // "GC-1234",
  ]
};
```

Edit the file → Commit. The site updates after 1–2 minutes (you may need to refresh or hard
refresh on the phone).

## Confirm a payment (manual, v1)

1. Open your bank app or statement. Find the transfer of the price. Check the note (`GC-1234`).
2. Make the line: type the code in <https://good-cv.pages.dev/admin.html> → **Make line**.
3. Open `config.js` on GitHub → pencil → add the line to `paidCodes` (keep quotes and comma) →
   Commit. The code could be the visitor's `GC-xxxx` code or the bank transfer reference.
4. Tell the visitor to enter the code again. The **Download PDF** button unlocks.
5. Delete old codes from `paidCodes` now and then to keep the file tidy. (A visitor who
   already unlocked keeps the unlock on their phone for one year or until they clear browser data.)

## Try it on your own computer

```bash
python3 -m http.server 3000
```

Open <http://localhost:3000>. Everything works except the AI call (there is no function on
this simple server), so you will see the simple draft and its gentle notice. The AI works only
after the Cloudflare deploy with the secret key.

## Offline and owner key check

- `sw.js` saves the site files in the phone browser. When the signal is weak or gone, the site
  opens from that saved copy. A small line shows while offline, and it goes away by itself
  when the signal returns.
- Every AI failure shows one short line in the site language: slow network, free AI limit,
  missing key, or offline.
- `admin.html` has a **Check AI key** button. It tries the AI once and says **Key works** or
  **No key yet** in plain words.

## Honest notes and limits

- **The lock is simple, not real security.** `config.js` is public, so anyone who reads the
  source can see the paid list. This is fine for a small start. A truly safe lock needs a
  private list in a database on a server and an adult account holder.
- **A real online checkout** (card, QPay, SocialPay button) needs a merchant account from a
  bank or payment company, an account holder who is 18 or older or a registered business, and
  a server that checks each payment before unlocking. Version 1 uses manual bank transfer
  instead, so it needs none of that.
- **Privacy:** the site does not log in, does not track, and stores only a language choice,
  a payment code and unlocked codes in the visitor's own browser. Answers go to Google Gemini
  to write the text. On the free tier, Google may review prompts to improve its models, so do
  not type secrets into the answers (a CV does not need any).
- **No database**, so the owner list is in `config.js` and there is no automatic payment check.
- **The phone's print dialog** makes the PDF. On most Android phones: print icon → "Save as PDF".
  Layout is set for A4.
- **AI model names** are set in `functions/api/generate.js`. Google retires and renames models
  over time; if the AI stops answering, check <https://aistudio.google.com/docs/models> and
  update `MODELS`.
- **The key must be set by you.** It is not in this repo and never will be.
