# Slayer… I Barely Know Her!

A desktop browser real-time strategy game. The plan is in `docs/DESIGN.md`; read it before building anything.

## Always

- On every start or resumption, follow the gameplay notes and Royal Library instructions in `AGENTS.md`. Read `Notes for Slayer I Barely Know Her.rtf` in the project root.

- Other agents (ChatGPT/Codex) also work here. Read the latest entries in `docs/CHANGELOG.md` first, and add your own
  dated entry there when you finish a batch.

- Follow the habits of the sister project `../tower-i-barely-know-her`: TypeScript strict, Vite, three.js, Preact and
  signals, zod, Vitest, Playwright, run with Bun. No `any`, no new dependency without a reason, comments say why.
- The simulation in `src/sim` is pure and deterministic and the only thing that decides: a fixed 20 Hz tick, seeded
  randomness only, no `Math.sin`, `Math.cos` or `Math.atan2` (lookup tables), stable id order. It must stay ready
  for lockstep multiplayer.
- Every tunable number lives in `src/data/`; every user-facing string in `src/i18n/`, in plain British English with
  no em dashes.
- Content: no figures sacred to a living religion, no real living people, invented marks rather than real scripts,
  no gore.
- Never read, print or commit `.env`. Never force-push. Conventional Commits.
- This PC is shared with other checkouts and servers: pick free ports and never kill a process you did not start.

## Setup and regression checks

Read [the project workflow](docs/WORKFLOW.md) before changes and use the relevant checks.
For new courts follow [the white-label template](docs/CIVILISATION_TEMPLATE.md). Verify owner-specific
art through expansion and capture. Use approved ElevenLabs recordings for queens. Never use browser
or operating-system speech as a substitute. Flag missing recordings to the user immediately with the queen and manuscript IDs. Keep captions and supply the approved recordings before release.

For every new or changed visual, even a single building, character, unit or queen outfit, follow
[the mandatory side-by-side review](docs/DESIGN.md#side-by-side-visual-review). Compare actual
models at playing zoom, include all four stages for a queen, fix lookalikes and record the evidence.
