# Operating the shared KAI demo

These commands are for the existing contest Sprite `kai`. They do not create
an account, Sprite, connector or key. Personal-instance installation uses the separate [setup guide](../SELF_HOST.md).
A separate real installation has not yet been confirmed. Use the personal
setup scripts for your own Sprite; the commands below target the shared demo.

## Configuration

The operator configures Anthropic, AssemblyAI and Resend connectors in Fly,
restricted to `kai`. The app discovers their gateway addresses on the Sprite;
provider keys never enter application files or command arguments.

The service uses port 8080 and `/home/sprite/kai-state/kai.sqlite`. Production
refuses an in-memory database or a database inside the code checkout. State
and uploads remain outside `/home/sprite/kai` across deployments.

The existing state directory also holds the non-secret sender and origin
configuration (`mail-from`, `public-url`), the operator-confirmed network
marker (`trial-network-verified`), and optional `demo.mp4` and
`x-post-url.txt`. Missing email/network setup disables new trials. Never print
or inspect tester data to check configuration.

`scripts/start-sprite.sh` sets production mode, service address, database path
and commit. The server uses the real connectors in production; local development
uses fake providers by default. `KAI_MODEL=fake` is for isolated tests, not the
public demo. The reading model is configured in `src/server/gateway.ts` and the
transcription request in `src/server/audio.ts`. Changing providers needs the
operator's approval.

## Deploy a reviewed commit

```sh
scripts/deploy.sh REVIEWED_COMMIT
```

The script checkpoints `kai`, refuses a dirty remote checkout, stops its
service, fetches the requested commit, installs dependencies, builds, and
restarts the service. It leaves URL visibility and the persistent database
unchanged. It checks `/healthz` inside the Sprite. Also check the public
`https://kai-b6whz.sprites.app/healthz`: the commit must match and `reading`
must be `connector`. A health response proves configuration, not a successful
transcription, email delivery or external assistant connection.

Deployment is not zero-downtime. A failed build can leave the service stopped;
read the non-sensitive error, fix it and redeploy. Do not automatically restore
a checkpoint: that can discard recordings and accepted changes.

## Diagnose without reading recordings

```sh
sprite exec -s kai --no-port-forward --no-stdin -- bash -lc 'cd /home/sprite/kai && npx tsx scripts/processing-stats.ts'
```

This opens the database read-only and prints aggregate stage timings and
counts only. No recording IDs, titles, transcripts, addresses or credentials
are included. New timings started with the performance release; older runs
cannot be reconstructed. See [performance.md](performance.md).

The queue saves words before cleanup and resumes after a restart. Its job
budget scales from two to ten minutes with recording duration. One automatic
interruption retry is allowed within the existing daily limits. A failed
recording can then be retried in the app. Do not infer a provider error from
elapsed time alone.

## Checks and their costs

- `npm run check`: invented data, generated audio and fake providers; no real
  provider calls. FFmpeg and Playwright dependencies are required locally.
- `npm run connectors:check` **on the Sprite**: real Claude and transcription
  requests; consumes provider usage. It does not test Resend delivery.
- `npm run kai:check` **on the Sprite**: nine real sample readings, with normal
  daily/provider usage. `KAI_MODEL=fake npm run kai:check` is its local fixture path.
- `design/check.mjs`: checks the gallery on a local dev server as described in
  [the design guide](../design/README.md); stop the server afterwards.

Real-provider benchmarks need explicit operator authorization. Successful
fake-provider checks must never be reported as real installation or timing evidence.

## Public demo and private operator access

Judges and testers use https://kai-b6whz.sprites.app/ to browse or verify their
email for a private trial. The app no longer accepts private judge invitations;
old invitation URLs open ordinary Welcome without granting a notebook. Existing
notebooks and browser sessions remain valid. The old stored invitation value
is retained internally because quota fingerprints depend on it; never rotate
it to retire invitation access.

The waitlist download address remains secret. `scripts/save-links.sh` saves the
public demo URL and private download link to `~/kai-links.txt` with mode 600;
the agent must never open, print, capture or paste that file. Do not change URL visibility or rotate
private addresses as part of a routine deploy. Upload and MCP addresses belong
to their notebooks and must stay out of screenshots, logs and issues.

## Video, launch post and shutdown

Video remains on hold until the operator approves it. Once approved and
supplied, `scripts/upload-demo.sh VIDEO_FILE` converts and streams it to the
existing Sprite; a subsequent deploy enables `/demo.mp4`. Never commit video.
After the operator supplies the public launch-post URL, its existing
`x-post-url.txt` configuration enables that link in the app. Do not invent a
post address or publish on the operator's behalf.

Before the demo's scheduled removal on 8 December, the operator downloads the
waitlist privately. Resource deletion, key/connector removal and account actions
remain the operator's steps. Do not perform them as cleanup during judging.
