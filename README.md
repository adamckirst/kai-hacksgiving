# KAI, by Kopal

**The recordings you never replayed, put to work.**

KAI is an **iPhone working demo** that turns recordings into a searchable notebook of
people, notes and tasks. Share from WhatsApp, Voice Memos or Messages, review
KAI's suggestions, and connect your assistant to what you've kept.

[Try KAI](https://kai-b6whz.sprites.app/)

## Try it yourself

Open KAI in **Safari on your iPhone**.

- **Try it yourself:** verify your email for a private notebook and **30 minutes
  of recording time**. Available to the first 100 verified testers.
- **Look around:** explore the read-only demo without signing up.

KAI guides you through adding the iOS shortcut and sharing your first recording.
You can also try a made-up example without uploading audio.

## What KAI does

- Transcribes recordings and suggests people, notes and tasks, with supporting quotes.
- Lets you accept, edit or reject suggestions, then search your notebook.
- Connects your assistant through read-only MCP so it can use your notebook as context.

## Built on Fly.io

Built from scratch for [Hacksgiving 2026](https://fly.io/hacksgiving/), on one
persistent Sprite. **AssemblyAI** transcribes, **Anthropic** reads the transcript,
and **Resend** sends access codes and recording updates. All three use Sprites
connectors; provider keys stay out of the app.

The idea had been brewing in my mind for a while, and Hacksgiving inspired
me to build it, from scratch, this week.

The app uses TypeScript, React, Express and SQLite.

## Demo limits and privacy

One audio file at a time, up to **10 MB** and **under 30 minutes**, within your
remaining allowance. One trial per email and public IP; daily processing limits apply.

The public notebook uses made-up data. Your trial notebook is private. Audio is
deleted after transcription, and demo data is scheduled for deletion on
**8 December**. See the [terms and privacy notice](https://kai-b6whz.sprites.app/terms).

## Run locally

Requires Node 24+, npm and FFmpeg.

```sh
npm ci
PLAYWRIGHT_BROWSERS_PATH=.playwright npx playwright install chromium
npm run check
npm run build
npm start
```

Open `http://127.0.0.1:18500`. Local mode uses an in-memory database and fake
providers, with no paid calls. It supports browsing; email signup needs a
configured sender. Data resets on restart. Playwright may require additional
system libraries, as its installer explains.

`npm run check` runs types, unit/API tests, a build and phone browser tests.

## Run your own KAI

Paste [the setup guide](SELF_HOST.md) into your coding agent. It walks you
through your own Sprite and connectors. A personal instance starts fresh;
you manage its costs and data. **A separate real installation has not yet been tested.**

[Build plan](PRD.md) · [Development workflow](AGENTS.md) ·
[Operations](docs/operations.md) · [Release checks](docs/judge-readiness.md)

## Licence and credits

KAI's code is [MIT-licensed](LICENSE). Stock `src/catalyst/` belongs to Tailwind
Labs under the Tailwind Plus licence, is excluded from MIT, and must not be
redistributed as a standalone kit. See [app artwork credits](src/look/brands/README.md).
