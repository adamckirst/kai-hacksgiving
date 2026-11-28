# KAI, by Kopal

**The recordings you never replayed, put to work.**

Share a voice memo, WhatsApp note or meeting recording. KAI turns it into a
searchable notebook of people, notes and tasks. Each suggestion links back to
the words that support it. You decide what to accept; your assistant can read
what you kept through MCP.

[Try KAI](https://kai-b6whz.sprites.app/) · [Browse the invented notebook](https://kai-b6whz.sprites.app/home) · [Build plan](PRD.md)

Built for [Fly.io Hacksgiving 2026](https://fly.io/hacksgiving/) on one
persistent Sprite, using **Anthropic, AssemblyAI and Resend connectors**.
Provider credentials stay in Fly's connectors.

The idea had been brewing in my mind for a while, and Hacksgiving inspired
me to build it, from scratch, this week.

## Try it as a judge

- **Look around:** browse Mara's invented notebook without signing up.
  Dana Whitfield already has an overdue pricing task, older notes and recordings.
- **Try it yourself:** verify your email, agree to the demo terms and receive
  a private, empty notebook with **30 minutes of recording time**. Returning
  testers use the same button to reopen their notebook. Trials are limited to
  100 verified people, with one grant per email and public IP.
- **Use an invitation:** an invitation supplied privately by the operator
  opens a separate, editable notebook with Mara's seeded data. It is never
  published in this repository.

In a new trial, the first-use guide helps you set up the iOS shortcut and
share a recording. **Try an example instead** lets you explore suggestions
using an invented transcript without uploading audio. Once processing starts,
KAI offers assistant setup; you can connect it or choose Later.

For the memory demonstration, use an invited seeded notebook and the Dana
sample transcript. KAI reads Dana's existing notes and tasks, then proposes
marking **Send Dana the pricing** done instead of adding a duplicate promise.
Tap the quote to inspect the evidence, then accept or reject the suggestion.
The sample scripts are in [`src/samples.ts`](src/samples.ts).

## What is in the demo

- **Home:** recordings needing attention, tasks with checkboxes, recent
  recordings and remaining trial time. Finished decisions move out of the queue.
- **Library, People and Tasks:** browse accepted knowledge and search across
  recording titles/words, contact details/notes and tasks.
- **Add recordings:** one audio file, up to **10 MB** and **under 30 minutes**,
  within your remaining allowance. Choose a memo from yourself, a voice note
  from someone else, or multiple speakers. Identify the sender before reading
  a voice note; identify meeting speakers after transcription, before suggestions.
- **Phone sharing:** Voice Memos, WhatsApp and Messages instructions lead to
  the Send to KAI shortcut. Shared audio returns to the recording-type selector
  before processing. Files is also available. Voice Memos uses manual sharing;
  Messages' launch opens composition, as explained in its guide.
- **Decisions:** accept, edit or reject individual suggestions, or accept all.
  Notes and tasks identify whom they concern and who owes each task.
- **Settings → Connections:** set up the shortcut or a read-only assistant
  connection. MCP exposes `list_people`, `get_person`, `list_todos` and `search`.
  It cannot accept suggestions, change tasks, upload audio or call providers.
- **Email and account controls:** email-code recovery, recording-ready/failure
  notices, sign out here/everywhere, and account deletion.

## Data and limits

Everything committed here—including samples, fixtures and screenshots—is
invented. Private notebooks and email addresses are stored on the Sprite,
not in this repository. AssemblyAI receives audio for transcription, Claude
reads its words, and Resend handles email delivery through the connectors.
KAI deletes uploaded audio after saving its transcription; transcripts and accepted
knowledge remain in that tester's notebook. The demo terms schedule removal
on **8 December**. Account deletion removes the notebook and waitlist entry;
protected quota fingerprints remain until the demo ends to prevent repeat trials.

Suggestions need approval. Titles, summaries and transcripts are saved during
processing. Ready emails contain a recording title, suggestion counts and a
review link; failure/quota notices contain no recording details. Other visitors
cannot browse a private notebook. Keep invitation, upload and MCP links private.

The shared demo processes recordings one at a time. Daily limits are 10
recordings and 30 readings per notebook, and 60 recordings and 150 readings
across the instance. Retrying consumes daily allowances; it does not subtract
an already-reserved recording's duration from the trial again. Provider time,
network conditions and earlier queued work affect processing speed.

## How it works

1. KAI validates the file and reserves its allowance. Shared uploads wait for
   the person's recording-type choice.
2. AssemblyAI transcribes through a Sprite connector. Only multiple-speaker
   recordings enable speaker labels.
3. Claude reads the transcript and the relevant existing people, notes and
   tasks. Tool calls save suggestions as they arrive. Quotes, dates and notebook
   ownership are checked before a proposal is shown.
4. Acceptance writes People/Tasks/Notes in a transaction. MCP reads that
   accepted knowledge, and can also search original recording words as source material.
5. Resend sends access codes and recording notices through its connector.

TypeScript, React/Vite, Express and SQLite run in one service. SQLite and
uploads live outside the deployment checkout on the Sprite's persistent disk.
The app and its [design gallery](design/README.md) share the same screen code.
[Performance notes](docs/performance.md) distinguish measured test improvements
from live-provider timings that still need measurement.

## Run locally

Use **Node 24 or later**, npm and FFmpeg (used by audio-format tests).
Playwright's Chromium also needs the system libraries listed by its installer.

```sh
npm ci
PLAYWRIGHT_BROWSERS_PATH=.playwright npx playwright install chromium
npm run check
npm run build
npm start
```

Open `http://127.0.0.1:18500`. Stop with Ctrl-C. The default local run uses an
in-memory database and scripted providers; it makes no paid provider calls.
Local changes disappear on restart. Email signup needs a configured sender,
so this default is a read-only browse, not a working public email trial.
Automated tests create their own invented private sessions and fake mail senders.

`npm run check` runs TypeScript, unit/API tests, a production build and browser
checks at 375 px. It covers isolation, limits, acceptance, recovery, sharing,
MCP and phone usability. Gallery instructions are in [design/README.md](design/README.md).

## Deployment and self-hosting status

The live demo is deployed to the existing `kai` Sprite. See the
[operator guide](docs/operations.md) for deployment, health and diagnostics.
Those commands target the shared contest demo; they are not a personal installer.

The personal-instance installer and coding-agent setup guide are being prepared
in [PR #38](https://github.com/adamckirst/kai-hacksgiving/pull/38). They are
**not released on main** and still need a separate real-instance installation
check. A personal instance starts fresh; no demo notebook transfer is included.
Do not treat that unmerged branch as a verified one-click install.

The video remains on hold at the operator's request. Current release evidence
and remaining manual checks are in [judge readiness](docs/judge-readiness.md).

## Building and reviewing KAI

[`PRD.md`](PRD.md) defines the product; [`AGENTS.md`](AGENTS.md) defines the
workflow. Codex builds in pull requests. A separate read-only Claude review
runs [`scripts/review-pr.sh`](scripts/review-pr.sh), including `npm run check`.
Merging requires the newest review to name the current head and end in
`Blockers: 0`. The operator approved Claude Opus 5.5 at high effort for reviews
when Fable's allowance was exhausted.

## Licence and credits

KAI's own code is [MIT-licensed](LICENSE). Stock `src/catalyst/` belongs to
Tailwind Labs and is used under the Tailwind Plus licence; it is excluded
from MIT and must not be redistributed as a standalone kit. Official app
artwork has separate owners and is documented in
[the artwork credits](src/look/brands/README.md).
