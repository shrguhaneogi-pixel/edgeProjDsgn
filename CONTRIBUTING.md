# Contribution Guide

## Install and build
Use the [tested Node.js and npm versions](README.md#1-install-dependencies). Each app owns its lockfile and dependencies. Never share `node_modules` between apps. For a legacy junction, remove only the junction, not its target, before installing.

- One app: run `npm ci` then `npm run typecheck`, each `test:*` script, and `npm run build` in its directory.
- All five: run `npm run install:all` at the root, then `npm run test:all`. `test:all` first checks `scripts/apps-manifest.json` against the hub, every `EcosystemNav.tsx` copy, and the root `vercel.json` rewrites, then typechecks, runs every `test:*` script, builds each app, then assembles the unified site. `npm run typecheck:all` runs only the TypeScript checks. `npm run build:all` still builds independent bundles.
- Local suite: start `npm run dev:hub` on port 5180, then `npm run dev` in each of the five app directories, and open `http://localhost:5180/`. After `npm run build:unified`, `npm run serve:unified` serves `dist/` on port 4173.
- Builds do not install dependencies. If a manifest changes, review its matching lockfile. A clean install and build should not change tracked files.
- GitHub Actions runs the same `npm ci` per app and `npm run test:all` on Ubuntu and Windows with Node 24.24.0.

`install:all` runs a plain `npm ci --prefix <app>` in each of the five apps. The repository has no `.npmrc`.

## Unified Vercel deploy
Root `vercel.json` is the unified project configuration: `installCommand` is `npm run install:all`, `buildCommand` is `npm run build:unified`, `outputDirectory` is `dist`, and `rewrites` send unmatched `/<slug>/<route>` paths with no `.` in the remaining segments to `/<slug>/index.html`. Paths that look like files, and URLs outside those slug rewrites, are not rewritten to the hub. Those property names are documented at [https://vercel.com/docs/project-configuration/vercel-json](https://vercel.com/docs/project-configuration/vercel-json). Vercel reads that file from the project root.

Keep each app's `vercel.json`. Those files are the SPA fallback for a standalone Vercel project whose Root Directory is that app. They are not used as the unified root project's configuration.

Before a Vercel deploy, run `npm run install:all`, `npm run build:unified`, and `npm run serve:unified` from a clean checkout, then open the hub, each `/<slug>/` path, a deep link under each slug, and refresh those URLs on `http://localhost:4173/`.

To deploy, connect the repository to a Vercel project with Root Directory set to the repository root. Preview deployments come from branch pushes. Production comes from the production branch. See [https://vercel.com/docs/deployments/git](https://vercel.com/docs/deployments/git). A real Vercel preview or production deploy is a separate check.

To roll back production, use Instant Rollback on the Vercel project, then undo that rollback when new production deploys should go live again. See [https://vercel.com/docs/instant-rollback](https://vercel.com/docs/instant-rollback). To roll back in Git, revert the commit on the production branch.

On npm 11.17.0, a user-level `allow-scripts` setting in `$HOME/.npmrc` can be exported by `npm run` as `npm_config_allow_scripts`. Nested project-scoped `npm ci` then treats that value as a CLI override and fails with `EALLOWSCRIPTS`. Official npm docs say `allow-scripts` is for one-off and global contexts, and that passing it on the command line during a project-scoped `npm install`, `ci`, `update`, or `rebuild` is an error. Direct `npm ci` and `npm ci --prefix <app>` still work because they are not nested under `npm run`. If `npm run install:all` fails this way, run those direct commands, or remove the user-level `allow-scripts` setting when you need the root script. Do not add a repository workaround for a user-only npmrc value.

## Project quality bar
- Keep each project folder self-contained and clearly documented.
- Do not commit API keys, wallet secret keys, private farmer data, or real personal location data.
- Label mocked data and simulated transactions in both the UI and documentation.
- Include screenshots and a short demo script after a working prototype exists.
- Prefer accessible native controls over custom controls where possible.
- Check reduced-motion behavior, keyboard focus, responsive layouts, and error states before calling a screen complete.

## Suggested PR checklist
- [ ] Product behavior is documented.
- [ ] Desktop and mobile states have been reviewed.
- [ ] Data source and units are visible where relevant.
- [ ] Loading, empty, failure, and fallback states work.
- [ ] No sensitive data or secrets are committed.
- [ ] Demo claims match what is actually implemented.
