# Validation matrix for `2f44ced`

Current `main` commit: `2f44ced7b2b1009e0a6e971cc7ffd491846553aa`  
Message: `Merge pull request #4 from shrguhaneogi-pixel/cursor/accessible-journeys-7397`  
Parents: `09c603ba895abc2af7febbe8b1c7f02be9aa33ec` and `111550f09f68d90b73fe80e7f6d5b7b2a0ea8b61`

The older file `docs/VALIDATION_MATRIX.md` is kept as history. Its PASS rows are not current release evidence.

A PASS in this file must cite a command and exit code, a GitHub Actions run for this commit, or a dated manual observation with environment. Screen-reader checks stay **NOT VERIFIED** unless a real screen reader was used.

## Evidence sources

| Source | What it covers |
|---|---|
| GitHub Actions CI run [51249742627](https://github.com/shrguhaneogi-pixel/edgeProjDsgn/actions/runs/51249742627) | `npm run test:all` on `2f44ced`. Workflow `.github/workflows/ci.yml`. Jobs `test (ubuntu-latest)` and `test (windows-latest)` both `success`. Created 23 Dec 2026, 10:14:58 IST; completed 23 Dec 2026, 10:16:17 IST. |
| Vercel CLI 60.0.1 on DESKTOP-CPG6QLA, 23 Dec 2026 | `vercel ls edgeprojdsgn --scope shrguhaneogi-pixels-projects --json` exit 0. Production deployment `dpl_8GGMsT2vGsgHbCahuxEmN2UDswdn`, `githubCommitSha` `2f44ced7b2b1009e0a6e971cc7ffd491846553aa`, state `READY`, created 23 Dec 2026, 10:14:57 IST, ready 23 Dec 2026, 10:15:42 IST. `vercel inspect https://edgeprojdsgn.vercel.app --scope shrguhaneogi-pixels-projects --json` exit 0. Aliases include `edgeprojdsgn.vercel.app`. |
| [mission-07-report.md](/cursor/stores/bc-399f24ed-3587-4f8a-b1c9-1c6d5036c00d/docs/mission-07-report.md) | Pre-merge worktree work. Human keyboard operation and screen-reader checks were NOT VERIFIED there. |
| [mission-07-keyboard-pass.md](/cursor/stores/bc-399f24ed-3587-4f8a-b1c9-1c6d5036c00d/docs/mission-07-keyboard-pass.md) | Keyboard pass of `111550f`. Keys were injected with Windows SendKeys into Chrome. It was not a person on a physical keyboard. |
| [mission-06b-preview-report.md](/cursor/stores/bc-399f24ed-3587-4f8a-b1c9-1c6d5036c00d/docs/mission-06b-preview-report.md) | Production check of earlier commit `09c603b`, not of `2f44ced`. |
| [vercel-git-connect.md](/cursor/stores/bc-399f24ed-3587-4f8a-b1c9-1c6d5036c00d/docs/vercel-git-connect.md) | Git connect before the merge. At that time, whether a later merge would create Production was NOT VERIFIED. |

## `test-a11y.mjs` kind

Each app's `test:a11y` script is `node --test test-a11y.mjs`. These are **source-level checks**: they import modules, render static markup, or read source files. They are not browser tests and not screen-reader tests.

| App | Kind |
|---|---|
| `barter-bridge/test-a11y.mjs` | Source-level |
| `diagnostic-liquidity/test-a11y.mjs` | Source-level |
| `horizon-scrape/test-a11y.mjs` | Source-level |
| `parametric-pulse/test-a11y.mjs` | Source-level |
| `sacrificial-pathways/test-a11y.mjs` | Source-level |

## Matrix for commit `2f44ced`

| Check | Status | Evidence |
|---|---|---|
| `origin/main` is merge `2f44ced` with the expected parents | PASS | `git fetch origin main` exit 0; `git log origin/main -5 --format="%H %P %s"` exit 0 on DESKTOP-CPG6QLA, 23 Dec 2026 |
| CI `npm run test:all` on Ubuntu and Windows | PASS | [GitHub Actions run 51249742627](https://github.com/shrguhaneogi-pixel/edgeProjDsgn/actions/runs/51249742627), conclusion `success` |
| Manifest, five typechecks, demo/payout/hydraulics tests, five `test:a11y` scripts, five builds, `build:unified` | PASS | Same CI run. Local `test:a11y` scripts on this commit's tree are source-level, as listed above. |
| Merge created a Vercel Production deployment of `2f44ced` | PASS | Vercel CLI list and inspect, recorded above. Deployment commit from CLI meta: `2f44ced7b2b1009e0a6e971cc7ffd491846553aa` |
| Production URL still serves the `2f44ced` hub text | PASS as observation of current Production | Dated fetch of `https://edgeprojdsgn.vercel.app` on 23 Dec 2026 showed `Tri-Mode Deployment Ready`, `zero runtime dependencies`, and duplicate Strategy A / Strategy C cards. Those strings are the `2f44ced` hub text. |
| Preview deployment | NOT VERIFIED | No Preview URL was checked for this commit |
| Hub card Enter, Barter ARIA tree arrows, Horizon modal Tab/Escape, Diagnostic focus ring | PASS on `111550f`; trees of `111550f` and `2f44ced` match | mission-07-keyboard-pass.md. SendKeys into Chrome, not a physical keyboard. `git diff --stat 111550f09f68d90b73fe80e7f6d5b7b2a0ea8b61 2f44ced7b2b1009e0a6e971cc7ffd491846553aa` exit 0 with no file differences. A fresh keyboard pass of the merge commit was not run. |
| Person using a physical keyboard | NOT VERIFIED | The recorded keyboard pass used Windows SendKeys |
| Screen reader, all five apps and hub | NOT VERIFIED | No screen reader was used |
| Instant Rollback | NOT VERIFIED | Not run |
| Browser check of Production deep links for `2f44ced` | NOT VERIFIED | CLI confirmed the Production alias and commit. This matrix did not re-open every Production slug in a browser. |

## Local work after this matrix

Mission 08 documentation and text edits live in an uncommitted worktree based on `2f44ced`. Those local `npm run test:all` and browser checks apply to that worktree, not to the published `main` commit. They are recorded in the Mission 08 report.
