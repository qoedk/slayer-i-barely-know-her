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
