# Judge readiness

This is release evidence, not a claim that every manual check has passed.
The sweep starts from deployed main `1b45ab33210c38d39029074b068014c7d40c8c7c`
([performance PR #49](https://github.com/adamckirst/kai-hacksgiving/pull/49)).
The sweep PR records its own check and deployment results separately.

## Ready to inspect

- Public demo: https://kai-b6whz.sprites.app/ — Welcome, read-only browsing,
  verified private trial and returning-owner access.
- Code: https://github.com/adamckirst/kai-hacksgiving — public repository,
  invented fixtures, licence and review history.
- Main's health reported the expected commit and real-reader configuration
  during this sweep. This is not a new provider performance measurement.
- PR #49 passed types/build, 117 unit tests, 83 phone tests and targeted
  isolated Sprite checks. Its newest review names its head and ends
  `Blockers: 0`. The sweep reruns `npm run check`; see its PR for results.
- `npm audit --omit=dev` and the full `npm audit` reported zero known
  vulnerabilities in their respective dependency sets.
  A targeted scan of 868 historical text blobs found no matches for the
  credential/private-link patterns checked. No audio/video, database, private
  key or environment file is tracked. This is a limited automated scan,
  not proof that no secret could exist in any format.
- Local Markdown targets were checked; no missing file targets were found.
  All 27 Catalyst source
  files match the approved stock kit. Its licence exception and official artwork
  credits are retained.

## Remaining operator checks and decisions

| Item | Status | Next action |
|---|---|---|
| Latest real processing timings | Not run | Share a short invented recording; aggregate stage timings can then be read without its content. Historical benchmarks are not current-build evidence. |
| External assistant connection | Not confirmed in this sweep | Use Settings → Connections in your private notebook, connect the chosen client, then ask about an accepted task. Share only whether it worked. SDK tests are separate evidence. |
| Self-hosting and Settings entry | Real installation not run | Settings and exhausted trial screens offer the copy/download guide. Copal approved merging PR #38 before this operator check, to be performed after the video. Automated fixtures do not prove a real install. |
| Video | On hold by request | Approve recording only when you want to proceed. No video is represented as available. |
| Launch post | Not supplied | Publish the short demo and provide only the public post URL. |
| Submission | Not confirmed | Submit the code, public demo URL and short description through the official contest form. Use the same public demo URL in the launch post; no private judge invitation is needed. |

The [official Hacksgiving page](https://fly.io/hacksgiving/), checked during
this sweep, says entries must run on a Sprite, use at least one connector,
and be built during 23–29 November. Submission closes before midnight PST
on Sunday, 29 November. It asks for a social post with a short demo tagging
@flydotio, then a code link, demo link and short description in its form.
Video is encouraged but the page says it does not affect the score.
The PRD's earlier internal submission target remains unchanged.

Suggested submission description:

> KAI turns forgotten recordings into a personal knowledge base of people,
> notes and tasks, with supporting quotes and human approval. It runs on a
> Fly Sprite using Anthropic, AssemblyAI and Resend connectors, and lets an
> assistant read accepted knowledge through a read-only MCP connection.

Do not include private links, tester addresses, recordings or API credentials
in the public submission copy. The operator completes the actual form and
resource/account steps; this sweep does not submit, spend or create anything.
