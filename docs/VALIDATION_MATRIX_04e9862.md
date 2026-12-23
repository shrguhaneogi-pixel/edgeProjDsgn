# Validation matrix for `04e9862`

Current `main` commit: `04e9862ac185e67415dcee8366dedff5badf6899`  
Message: `Merge pull request #6 from shrguhaneogi-pixel/cursor/visual-motion-aeec`  
Parents: `7590e5899eb6be152dad81eae537689e9d129375` and `ccb8c94506f40351d561f8ccf961ba051d6a3139`

The older file `docs/VALIDATION_MATRIX.md` is kept as history. Its PASS rows are not current release evidence. `docs/VALIDATION_MATRIX_2f44ced.md` records the earlier `2f44ced` commit.

A PASS in this file must cite a command and exit code, a GitHub Actions run for this commit, or a dated manual observation with environment. Screen-reader checks stay **NOT VERIFIED** unless a real screen reader was used.

Work for this matrix ran on DESKTOP-CPG6QLA on 23 Dec 2026. The tree under test was a detached worktree at `C:\Users\Dell\AppData\Local\Temp\edgeProjDsgn-m08b` checked out at `04e9862`. `C:\project\edgeProjDsgn` was not edited. Nothing was merged, deployed, or changed in Vercel settings.

## Evidence sources

| Source | What it covers |
|---|---|
| GitHub commit and `main` branch reads, 23 Dec 2026 | `04e9862ac185e67415dcee8366dedff5badf6899` is the merge of pull request #6. Parents match the two SHAs above. GitHub `main` head is that same SHA. |
| GitHub Actions CI run [51280138364](https://github.com/shrguhaneogi-pixel/edgeProjDsgn/actions/runs/51280138364) | `npm run test:all` on `04e9862`. Workflow `.github/workflows/ci.yml`. Jobs `test (ubuntu-latest)` and `test (windows-latest)` both `success`. Created 23 Dec 2026, 13:21:21 IST. Ubuntu finished 23 Dec 2026, 13:22:08 IST. Windows finished 23 Dec 2026, 13:23:26 IST. |
| Vercel CLI 60.0.1 on DESKTOP-CPG6QLA, 23 Dec 2026 | `vercel ls edgeprojdsgn --scope shrguhaneogi-pixels-projects --json` exit 0. Production deployment `dpl_77H8x5SvYngKAWAUogZaswBRsDki`, `githubCommitSha` `04e9862ac185e67415dcee8366dedff5badf6899`, state `READY`, created 23 Dec 2026, 13:21:21 IST, ready 23 Dec 2026, 13:22:09 IST. `vercel inspect https://edgeprojdsgn.vercel.app --scope shrguhaneogi-pixels-projects --json` exit 0. Aliases include `edgeprojdsgn.vercel.app`. A second inspect after the browser pass still showed `dpl_77H8x5SvYngKAWAUogZaswBRsDki`. Inspect JSON does not include the commit SHA; the SHA comes from `vercel ls --json`. |
| Local worktree commands on DESKTOP-CPG6QLA, 23 Dec 2026 | Direct `npm ci --prefix` for each of the five apps, each exit 0. `npm run test:all` exit 0. Standalone `npm run build:unified` exit 0. `npm run serve:unified` started and logged `Unified dist listening at http://localhost:4173/`. |
| Chrome 159.0.8154.113 via Playwright 1.63.0, headless, 1440×1000 | Production hub and five apps opened in the browser. Leftover Preview URLs redirected to Vercel login. |
| [pr5-production-check.md](/cursor/stores/bc-399f24ed-3587-4f8a-b1c9-1c6d5036c00d/docs/pr5-production-check.md) | Earlier Preview browser checks of PR #5 and PR #6. Those hub loads were **FAIL** because the browser redirected to Vercel login. |

## `test-a11y.mjs` kind

Each app's `test:a11y` script is `node --test test-a11y.mjs`. These are **source-level checks**: they import modules, render static markup, or read source files. They are not browser tests and not screen-reader tests.

| App | Kind |
|---|---|
| `barter-bridge/test-a11y.mjs` | Source-level |
| `diagnostic-liquidity/test-a11y.mjs` | Source-level |
| `horizon-scrape/test-a11y.mjs` | Source-level |
| `parametric-pulse/test-a11y.mjs` | Source-level |
| `sacrificial-pathways/test-a11y.mjs` | Source-level |

## Local commands on `04e9862`

| Command | Exit |
|---|---:|
| `hostname` | 0 (`DESKTOP-CPG6QLA`) |
| `git -C C:\project\edgeProjDsgn fetch origin main` | 0 |
| `git -C C:\project\edgeProjDsgn rev-parse origin/main` | 0 (`04e9862ac185e67415dcee8366dedff5badf6899`) |
| `git -C C:\project\edgeProjDsgn log origin/main -1 --format="%H %P %s"` | 0 (parents `7590e5899eb6be152dad81eae537689e9d129375` and `ccb8c94506f40351d561f8ccf961ba051d6a3139`) |
| `git -C C:\project\edgeProjDsgn worktree add --detach C:\Users\Dell\AppData\Local\Temp\edgeProjDsgn-m08b 04e9862ac185e67415dcee8366dedff5badf6899` | 0 |
| `npm run install:all` in the worktree | 1 (`EALLOWSCRIPTS` from the user-level `allow-scripts` setting) |
| `npm ci --prefix barter-bridge` | 0 |
| `npm ci --prefix diagnostic-liquidity` | 0 |
| `npm ci --prefix horizon-scrape` | 0 |
| `npm ci --prefix parametric-pulse` | 0 |
| `npm ci --prefix sacrificial-pathways` | 0 |
| `npm run test:all` | 0 |
| `npm run build:unified` | 0 |
| `npm run serve:unified` | started; logged `Unified dist listening at http://localhost:4173/` |
| `curl.exe -sI` of local hub and five `/<slug>/` paths on `http://127.0.0.1:4173` | 0 each, HTTP 200 |
| finishing-pass `npm run test:all` | 0 |
| finishing-pass `npm run build:unified` | 0 |
| finishing-pass `npm run serve:unified` | started; logged `Unified dist listening at http://localhost:4173/` |
| finishing-pass `curl.exe -sI http://127.0.0.1:4173/` | 0, HTTP 200 |
| finishing-pass `curl.exe -sI http://127.0.0.1:4173/barter-bridge/` | 0, HTTP 200 |
| finishing-pass `curl.exe -sI http://127.0.0.1:4173/diagnostic-liquidity/` | 0, HTTP 200 |
| finishing-pass `curl.exe -sI http://127.0.0.1:4173/horizon-scrape/` | 0, HTTP 200 |
| finishing-pass `curl.exe -sI http://127.0.0.1:4173/parametric-pulse/` | 0, HTTP 200 |
| finishing-pass `curl.exe -sI http://127.0.0.1:4173/sacrificial-pathways/` | 0, HTTP 200 |
| Playwright Chrome check of local hub and five apps | 0 |
| `vercel ls edgeprojdsgn --scope shrguhaneogi-pixels-projects` | 0 |
| `vercel ls edgeprojdsgn --scope shrguhaneogi-pixels-projects --json` | 0 |
| `vercel inspect https://edgeprojdsgn.vercel.app --scope shrguhaneogi-pixels-projects` | 0 |
| `vercel inspect https://edgeprojdsgn.vercel.app --scope shrguhaneogi-pixels-projects --json` | 0 |
| `vercel inspect https://edgeprojdsgn.vercel.app --scope shrguhaneogi-pixels-projects --json` after the browser pass | 0 |
| finishing-pass `vercel ls edgeprojdsgn --scope shrguhaneogi-pixels-projects --json` | 0 |
| finishing-pass `vercel inspect https://edgeprojdsgn.vercel.app --scope shrguhaneogi-pixels-projects --json` | 0 |
| finishing-pass `vercel ls edgeprojdsgn --scope shrguhaneogi-pixels-projects -m githubCommitSha=04e9862ac185e67415dcee8366dedff5badf6899 --json` | 0 |
| Playwright Chrome check of Production hub and five apps | 0 |
| Playwright Chrome check of leftover Preview URLs | 0 (pages opened; hub did not load) |

`npm run serve:unified` is a long-running server. This matrix records the start log. The first process was later stopped with `Stop-Process -Id 17668 -Force`. After that stop, port 4173 had no listener. That serve shell later recorded exit code `4294967295`. On the finishing pass, `Stop-Process -Id 20496 -Force` left port 4173 listening. `Get-NetTCPConnection -LocalPort 4173` then showed owning process `3664`. `Stop-Process -Id 3664 -Force` followed, and port 4173 then had no listener. The finishing-pass serve shell recorded exit code `4294967295`. Those stops are not test results.

`vercel inspect --help` printed usage and exited 2.

## Production browser record

Opened `https://edgeprojdsgn.vercel.app/` in headless Chrome on 23 Dec 2026. HTTP 200. Title `Edge Systems — Design-First Suite Hub`.

**Hub header strip:** `◈ EDGE SYSTEMS UNIFIED ARCHITECTURE GATEWAY` and `5 Standardized Applications • Unified static build, optional subdomain URLs`.

**Dependency sentence:** `A standardized suite of five civic, climate, and agricultural engineering decision tools. Built with Vite, React 19, and TypeScript. Each app's package.json lists runtime dependencies react, react-dom, and lucide-react. The hub page has no npm runtime packages.`

**Strategy cards (2):**

1. `Unified static build` — `npm run install:all` and `npm run build:unified` produce one `dist/`. Root `vercel.json` rewrites unmatched `/<slug>/` paths to that app's `index.html`. The same artifact can be served locally with `npm run serve:unified` on port 4173.
2. `Optional custom subdomain URLs` — Independent hosts can override links with `VITE_APP_*_URL` environment variables in `EcosystemNav`.

Body text hits for `Tri-Mode`, `zero runtime dependencies`, `Strategy A`, and `Strategy C`: none.

| Production URL | Result |
|---|---|
| `https://edgeprojdsgn.vercel.app/barter-bridge/` | HTTP 200. Title `The Barter Bridge — Civic Preference AST Engine`. Footer `THE BARTER BRIDGE v1.0 // CIVIC PREFERENCE AST ENGINE`. |
| `https://edgeprojdsgn.vercel.app/diagnostic-liquidity/` | HTTP 200. Title `Diagnostic Liquidity — Algorithmic Crop Subsidy`. Workspace loaded. |
| `https://edgeprojdsgn.vercel.app/horizon-scrape/` | HTTP 200. Title `Horizon-Scrape — Ambient Optical Smog Canvas`. Workspace loaded. |
| `https://edgeprojdsgn.vercel.app/parametric-pulse/` | HTTP 200. Title `Parametric Pulse — Smart-Contract Cyclone Liquidity`. Footer `PARAMETRIC PULSE v1.0 // LOCAL SIMULATION // NO PAID EXTERNAL APIS REQUIRED`. |
| `https://edgeprojdsgn.vercel.app/sacrificial-pathways/` | HTTP 200. Title `Sacrificial Pathways — Topographic Flood Routing`. After the loading skeleton, the topographic workspace and telemetry loaded. |

The first Sacrificial Pathways capture showed the loading skeleton. A second Chrome open waited until that skeleton was hidden, then recorded the workspace.

## Preview URLs

`vercel ls edgeprojdsgn --scope shrguhaneogi-pixels-projects -m githubCommitSha=04e9862ac185e67415dcee8366dedff5badf6899 --json` exit 0 listed one deployment: Production `dpl_77H8x5SvYngKAWAUogZaswBRsDki`. No Preview deployment exists for commit `04e9862`.

The current leftover Preview aliases from the earlier reports were still opened:

| URL | Browser result |
|---|---|
| `https://edgeprojdsgn-git-cursor-vis-adc73c-shrguhaneogi-pixels-projects.vercel.app/` | **FAIL**. Redirected to Vercel login. Title `Login – Vercel`. Inspect of that alias: Preview `dpl_F6ty5a7qDke5mY6zRjoY5rrK1vs9`, unique URL `https://edgeprojdsgn-r6z9ox7ok-shrguhaneogi-pixels-projects.vercel.app`, SHA `ccb8c94506f40351d561f8ccf961ba051d6a3139`, not `04e9862`. |
| `https://edgeprojdsgn-r6z9ox7ok-shrguhaneogi-pixels-projects.vercel.app/` | **FAIL**. Redirected to Vercel login. |
| `https://edgeprojdsgn-git-cursor-rel-18a424-shrguhaneogi-pixels-projects.vercel.app/` | **FAIL**. Redirected to Vercel login. Inspect: Preview `dpl_4HpHbAJm7eeivFgMbXDDbo9EsDcW`, SHA `40050dbcce17d51eaa1cb92bc2b5b79c8d38f49c`. |

The earlier PR #5 and PR #6 Preview browser checks in `pr5-production-check.md` remain **FAIL**.

## Matrix for commit `04e9862`

| Check | Status | Evidence |
|---|---|---|
| GitHub `main` is merge `04e9862` with the expected parents | PASS | GitHub commit and branch reads on 23 Dec 2026. Local `git fetch origin main` exit 0; `git log origin/main -1 --format="%H %P %s"` exit 0. |
| CI `npm run test:all` on Ubuntu and Windows | PASS | [GitHub Actions run 51280138364](https://github.com/shrguhaneogi-pixel/edgeProjDsgn/actions/runs/51280138364), conclusion `success` |
| Manifest, five typechecks, demo/payout/hydraulics tests, five `test:a11y` scripts, five builds, `build:unified` | PASS | Same CI run, and local `npm run test:all` exit 0 in the `04e9862` worktree. Local `test:a11y` scripts on this tree are source-level, as listed above. |
| Local `npm run build:unified` | PASS | Exit 0 in the worktree after the five `npm ci --prefix` installs. |
| Local `npm run serve:unified` | PASS | Start log `Unified dist listening at http://localhost:4173/`. Local hub and five apps returned HTTP 200 and loaded in Chrome. |
| Merge created a Vercel Production deployment of `04e9862` | PASS | Vercel CLI list and inspect, recorded above. Deployment commit from CLI meta: `04e9862ac185e67415dcee8366dedff5badf6899` |
| Production URL serves the `04e9862` hub claim text | PASS | Dated Chrome open of `https://edgeprojdsgn.vercel.app` on 23 Dec 2026 showed the unified-static-build header, dependency sentence, and two strategy cards. No `Tri-Mode`, `zero runtime dependencies`, `Strategy A`, or `Strategy C`. |
| Production five apps load in a browser | PASS | Dated Chrome opens of the five Production `/<slug>/` URLs, recorded above. |
| Preview deployment of commit `04e9862` | NOT VERIFIED | Vercel listed no Preview deployment for this SHA. |
| Leftover Preview browser checks | FAIL | Current leftover Preview URLs redirected to Vercel login. Earlier PR #5 and PR #6 Preview hub loads in `pr5-production-check.md` were also FAIL. |
| Person using a physical keyboard | NOT VERIFIED | No physical keyboard pass was run for this commit. |
| Screen reader, all five apps and hub | NOT VERIFIED | No screen reader was used. |
| Instant Rollback | NOT VERIFIED | Not run |

## Screenshots

Production and local captures, plus leftover Preview login captures, are under the Project `media` folder:

- `m08b-prod-hub-1440.png`
- `m08b-prod-barter-bridge-1440.png`
- `m08b-prod-diagnostic-liquidity-1440.png`
- `m08b-prod-horizon-scrape-1440.png`
- `m08b-prod-parametric-pulse-1440.png`
- `m08b-prod-sacrificial-pathways-1440.png`
- `m08b-local-hub-1440.png`
- `m08b-local-barter-bridge-1440.png`
- `m08b-local-diagnostic-liquidity-1440.png`
- `m08b-local-horizon-scrape-1440.png`
- `m08b-local-parametric-pulse-1440.png`
- `m08b-local-sacrificial-pathways-1440.png`
- `m08b-preview-pr5-hub-1440.png`
- `m08b-preview-pr6-hub-1440.png`
- `m08b-preview-pr6-unique-1440.png`
