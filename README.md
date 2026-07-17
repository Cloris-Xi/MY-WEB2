# Cloris Xu — Personal Site

A personal research portfolio site: plain HTML, CSS, and JavaScript, plus one
serverless function that powers an "Ask about Cloris" chat widget.

## Files

- `index.html` — page structure and content
- `styles.css` — all styling, including the chat widget
- `script.js` — project list rendering, scroll animations, copy-email button, chat widget logic
- `assets/hero-field.jpg` — hero background photo
- `api/chat.js` — serverless function that answers chat questions (Vercel Node function)
- `api/corpus.md` — the only source of truth the chat assistant is allowed to answer from
- `package.json` — declares the `@anthropic-ai/sdk` dependency used by `api/chat.js`
- `vercel.json` — tells Vercel to bundle `api/corpus.md` together with the function

## How the chat widget works

The floating "Ask about Cloris" button in the bottom-right corner opens a small
chat panel. When a visitor sends a message, the browser calls `POST /api/chat`.
That serverless function:

1. Reads `api/corpus.md` (bundled into the function by `vercel.json`).
2. Sends it as a system prompt to Claude (`claude-sonnet-4-6` via `@anthropic-ai/sdk`), instructed to answer only from that document and to say "I don't know" rather than invent anything.
3. Returns the reply to the browser.

The Anthropic API key is read from the `ANTHROPIC_API_KEY` environment
variable on the server. It is never present in `index.html`, `script.js`, or
any file sent to the browser.

**The chat widget only works once deployed on Vercel** (or run through
`vercel dev`) — a plain static file server (like `python3 -m http.server`)
has no serverless function to call, so the widget will show a "something
went wrong" message during local preview. Everything else on the page works
fine locally.

## Deploy on Vercel

1. Push this whole folder to a GitHub repo (or drag-and-drop it into the Vercel dashboard).
2. In Vercel, create a new project from that repo. Framework preset: **Other**.
3. In the Vercel project's **Settings → Environment Variables**, add:
   - `ANTHROPIC_API_KEY` — your Anthropic API key (from console.anthropic.com). Keep this secret — never commit it to the repo or paste it into any client-side file.
4. Deploy. Vercel will run `npm install` automatically to pull in `@anthropic-ai/sdk`.

## Updating what the chat assistant knows

Edit `api/corpus.md`. Only put facts there you're comfortable being public —
it's bundled into the deployed function. The assistant is instructed to
answer only from this file, so anything you don't want it discussing (or
don't want public at all) should simply not be in it. Note that a phone
number was intentionally left out of the corpus, matching the rest of the
site.

## Adding a project later

Open `script.js` and add an object to the `PROJECTS` array — a card is
generated automatically, no HTML editing required. There's a commented-out
example object right in the file showing the shape.

## Updating contact info

The email address appears in `index.html` (Contact section, `id="emailLink"`)
and in `api/corpus.md`.

## Local preview (everything except chat)

```
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Or double-click `index.html` directly.

To preview the chat widget locally too, install the [Vercel CLI](https://vercel.com/docs/cli),
run `vercel dev` from this folder, and set `ANTHROPIC_API_KEY` in a local
`.env` file (already excluded from git via `.gitignore`).
