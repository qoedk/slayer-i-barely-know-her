# Slayer… I Barely Know Her! Project notes

Written 13 Dec 2026. A record of where the project stands, what was learned from the sister project, and the plan
for setting it up locally and in the cloud. The game design itself is in [DESIGN.md](DESIGN.md); this file does not
repeat it.

## 1. Where things stand

- **Repository:** `qoedk/slayer-i-barely-know-her`, one commit on `main` (`665f677 docs: design plan`). It holds
  `README.md`, `CLAUDE.md` and `docs/DESIGN.md`. Nothing is built.
- **Design status:** a full plan (pillars, economy, four ages, units, ten factions, AI, risks, milestones). Decisions
  marked **(open)** in DESIGN §11 are still Rob's.
- **Next milestone:** Milestone 0, "Repo and skeleton": the Tower toolchain runs build, lint, test, verify and the
  deploy of a blank page.
- **Draft skeleton in the working copy (not committed, not pushed):** before the "planning only" instruction, a draft
  of Milestone 0 was started in the cloud session's checkout. It typechecks and lints clean but has not been run in a
  browser. It is a starting point to keep or throw away; see §6.

## 2. The game in one paragraph

A desktop browser RTS, sister to *Tower… I Barely Know Her!*. Gather Grain, Timber, Ore and Aether (magic, only from
contested Ley Stones), rise through four ages (Hearth, Banner, Crown, Legend), and break the other queen's hold.
Armies mix steel (a counter ring: spear beats horse, horse beats bow, bow beats foot, foot beats spear) with four
schools of magic (Wizard, Mage, Warlock, Witch), plus null-iron Wardens as the steel answer to magic. Every faction
is led by a queen who fights on the field and gains a power each age. Four factions at release: Amazons, Vikings,
Samurai, Shinobi. Matches run 20 to 30 minutes with 60 to 150 units a side.

## 3. What Tower does, and Slayer will copy

The sister repo (`qoedk/tower-i-barely-know-her`, public, v1.25.0) was read for its toolchain. Slayer's `CLAUDE.md`
says to follow its habits.

### Stack and pinned versions (Tower's `package.json`)

| Package | Version | Role |
|---|---|---|
| Bun | 1.4.4 (`packageManager`) | Runner and package manager |
| Node | 22 (`.nvmrc`) | For CI tools that expect Node |
| typescript | 6.0.3 | Strict, `noUncheckedIndexedAccess`, `verbatimModuleSyntax` |
| vite | 8.4.0 | Dev server and build; `BASE_PATH` env sets the Pages base |
| @preact/preset-vite | 2.10.6 | Preact JSX |
| preact / @preact/signals | 11.2.0 / 2.11.4 | Interface over the canvas |
| three / @types/three | 0.187.0 | Renderer |
| zod | 4.6.7 | Validated game data |
| vitest | 5.1.2 | Two projects: `unit` and `sim` |
| @playwright/test | 1.65.1 | Browser tests |
| eslint, typescript-eslint, eslint-config-prettier, prettier | 10.16.0, 8.74.0, 10.1.9, 3.10.1 | Lint and format |

Tower also uses `vite-plugin-pwa` and `@fontsource/jost`. Slayer does not need them yet: leave them out until there
is a reason (offline play, a chosen font).

### Scripts worth copying

`dev`, `build`, `preview`, `typecheck`, `lint` (`--max-warnings 0`), `format`, `test` (unit), `test:sim`,
`test:e2e`, `check:secrets`, `verify`. Later, as the game grows: `sim` (headless CLI), `balance` (bot matches),
`perf`, `screenshots`.

### Habits

- **`bun run verify`** (`tools/verify.mjs`) runs build, typecheck, lint, unit, sim and the secret scan in
  parallel, then the browser tests alone, and ends in exactly `VERIFY: PASS` or `VERIFY: FAIL`. Nothing lands on
  `main` without a pass.
- **Lint-enforced pure sim:** an ESLint block on `src/sim/**` bans imports of three.js, Preact, render, UI and app
  code, the globals `window`, `document`, `performance` and `localStorage`, and `Math.random` and `Date.now`.
  Slayer adds `Math.sin`, `Math.cos`, `Math.atan2` and the other transcendental functions to that list.
- **`window.__game` debug hook** behind `?debug=1`; browser tests drive the game through it. The boot test waits for
  `html[data-booted="1"]` and fails on any console error; the same test smoke-tests the live site with `LIVE_URL`.
- **Secret scan** (`tools/check-secrets.mjs`): tracked files, the staged diff and, in CI, full history.
- **Area rules** in `.claude/rules/*.md` with `paths:` frontmatter, so the rules for an area load only when its
  files are touched. `AGENTS.md` points other agents at the same rules.
- **Shared machine:** the default test port 4173 can be changed with `E2E_PORT`; `--strictPort` everywhere.
  Tower's `.claude/launch.json` uses 5173 (dev) and 4174 (preview).
- **Releasing:** no pull requests; verify locally and push to `main`. CI runs every check on each push to `main`.
  Publishing happens only on a version tag `v<version>` that is on `main` and matches `package.json`: the tag
  re-dispatches `deploy.yml` on `main` (the Pages environment only accepts `main`), which re-checks, builds with
  `BASE_PATH=/tower-i-barely-know-her/`, deploys and smoke-tests the live URL.
- **Dependabot** weekly for Bun and Actions, versions pinned exactly.
- Other files: `.editorconfig` (LF, two spaces), `.gitattributes` (LF, binaries marked), `.prettierrc`
  (single quotes, width 110, trailing commas), MIT `LICENSE`, `CHANGELOG.md`, `CONTRIBUTING.md`, `SECURITY.md`,
  issue templates.

### Tower's sim, for comparison

60 Hz fixed ticks, a mulberry32 `Rng` (`src/sim/rng.ts`) plus a stateless `hash2`, flat `SimEvent`s, one way in
(`new Sim(...)`, `apply(command)`, `step()`), and play fingerprints pinned in tests. Slayer keeps the shape but runs
at **20 Hz** and adds the lockstep rules (DESIGN §2).

## 4. Milestone 0 plan

### Files

```
package.json, bun.lock         Tower's pins, minus PWA and font
tsconfig.json, vite.config.ts  Copied; vite drops the PWA plugin
vitest.config.ts               Copied (unit and sim projects)
playwright.config.ts           Copied (E2E_PORT, E2E_CHROMIUM_PATH, LIVE_URL)
eslint.config.js               Tower's, plus the trig ban in src/sim
.editorconfig .gitattributes .gitignore .nvmrc .prettierrc .prettierignore .env.example
index.html                     Canvas #stage plus #ui overlay
src/data/sim.ts                TICK_HZ = 20, angle table sizes
src/data/skeleton.ts           Zod MatchConfig, placeholder numbers
src/sim/rng.ts                 Tower's mulberry32
src/sim/trig.ts                Sin, cos, atan2 tables (see below)
src/sim/types.ts, sim.ts       Unit, Command, SimEvent; Sim with apply, step, drain, fingerprint
src/render/stage.ts            three.js isometric camera, ground, one InstancedMesh for units
src/ui/App.tsx, src/app/*      Preact overlay, signals store, fixed-step loop, __game hook
src/i18n/en.ts                 All strings
tests/unit, tests/sim          i18n has no em dashes; trig accuracy; determinism fingerprint
tests/e2e/boot.spec.ts         Boot test and live smoke test
tools/verify.mjs, tools/check-secrets.mjs
.github/workflows/ci.yml, deploy.yml, dependabot.yml
.claude/launch.json            Dev 5183, preview 4184, so Tower and Slayer can run side by side
.claude/rules/sim.md           The lockstep rules, written for Slayer
AGENTS.md                      Pointer, as in Tower
```

### Choices made for the skeleton

- **Deterministic trig:** angles are integers in binary angle units (4096 to a turn). The sine table is built from a
  Taylor series using only `+ - * /`, which IEEE 754 rounds exactly the same on every engine, and the atan table is
  built by a monotonic sweep over that sine table. `Math.sqrt` is also exactly rounded, so it is allowed.
- **Fixed-step loop** in the app: the sim advances in whole 20 Hz ticks, with a cap on catch-up after a hidden tab.
- **Fingerprint:** an FNV-1a hash over tick, RNG state and every unit's fields in id order. The first determinism
  test: two runs from the same seed and commands must match, and different seeds must differ.
- **Done when:** `bun run verify` prints `VERIFY: PASS` locally and in CI, and a tagged release puts the blank page on
  GitHub Pages.

## 5. Setup plan: local and cloud

### Local (Rob's PC)

```bash
git clone https://github.com/qoedk/slayer-i-barely-know-her
```

```bash
cd slayer-i-barely-know-her && bun install --frozen-lockfile
```

```bash
bun run dev --port 5183 --strictPort
```

Run `bunx playwright install chromium` once for browser tests, or reuse the machine's existing Playwright browsers
as Tower does. On the WSL gaming PC, Tower's GPU path (`/dev/dxg` with `DISPLAY=:99`) carries over unchanged because
`playwright.config.ts` is copied as is.

### Cloud (Claude Code on the web)

- The session currently runs on the **Default** environment (unrestricted network, no setup script). A setup
  script for one repository should not go on Default, so the plan is a **personal environment named
  `slayer-i-barely-know-her`**, scoped to this repository, with:
  - setup script: `if [ -d slayer-i-barely-know-her ]; then (cd slayer-i-barely-know-her && bun install --frozen-lockfile); fi`
  - environment variable `E2E_CHROMIUM_PATH=/opt/pw-browsers/chromium`, because the container ships Chromium for
    Playwright 1.63 while the project pins 1.65.1. Tower's config already reads this variable.
- Bun 1.4.4 and Node 22 are already in the container, so nothing else needs installing.
- Created only once a `bun.lock` exists on `main`, so the setup script's `--frozen-lockfile` can succeed.

### GitHub

- CI on every push to `main`; deploy to Pages on a version tag. Enabling Pages (Settings, Pages, Source: GitHub
  Actions) is a one-time manual step on the repository.

## 6. Decisions needed from Rob

From DESIGN §11, still open:

1. Each queen's name and character.
2. Whether there is a story campaign, and which faction first.
3. How much of Tower's humour to carry over.
4. Repository visibility, and whether to deploy to Pages from the start.

New, from this setup work:

5. **Licence:** MIT like Tower, or none while private?
6. **Workflow:** Tower's "verify, then push straight to `main`, no pull requests", or branches and pull requests?
7. **The draft skeleton** in the cloud checkout: keep it as the start of Milestone 0, or delete it and start from
   this plan?
8. **Cloud environment:** create the personal environment described in §5 now, or after Milestone 0 lands?

## 7. Research still to do

A search for similar open-source browser RTS games and useful libraries was started and then stopped, so **none of
it has been checked yet**. The areas to cover, with candidate names to look up (unconfirmed):

- **Open-source RTS games to learn from:** 0 A.D. (C++, but its design and AI docs are relevant), OpenRA, and any
  three.js or TypeScript RTS projects on GitHub.
- **Pathfinding and movement:** flow-field implementations, grid A* and jump point search libraries,
  recast-navigation-js, steering and crowd libraries such as Yuka, and RVO/ORCA ports.
- **Entity storage:** TypeScript ECS libraries such as bitECS, miniplex or becsy.
- **Determinism and networking:** fixed-point maths libraries, lockstep or rollback libraries for the browser.
- **Rendering:** three.js instancing helpers and `BatchedMesh`, fog-of-war techniques.
- **Write-ups:** "1500 Archers on a 28.8" (Age of Empires lockstep), Supreme Commander 2 flow fields, and engine
  differences in `Math.sin`.

For each one, the questions are: does it break the determinism rules (engine trig, `Math.random`, wall clock), is it
worth a dependency, and is its licence compatible?
