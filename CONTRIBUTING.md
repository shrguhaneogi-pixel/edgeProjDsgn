# Contribution Guide

## Install and build
Use the [tested Node.js and npm versions](README.md#1-install-dependencies). Each app owns its lockfile and dependencies. Never share `node_modules` between apps. For a legacy junction, remove only the junction, not its target, before installing.

- One app: run `npm ci` then `npm run typecheck`, each `test:*` script, and `npm run build` in its directory.
- All five: run `npm run install:all` at the root, then `npm run test:all`. `test:all` first checks `scripts/apps-manifest.json` against the hub and every `EcosystemNav.tsx` copy, then typechecks, runs every `test:*` script, builds each app, then assembles the unified site. `npm run typecheck:all` runs only the TypeScript checks. `npm run build:all` still builds independent bundles.
- Local suite: start `npm run dev:hub` on port 5180, then `npm run dev` in each of the five app directories, and open `http://localhost:5180/`. After `npm run build:unified`, `npm run serve:unified` serves `dist/` on port 4173.
- Builds do not install dependencies. If a manifest changes, review its matching lockfile. A clean install and build should not change tracked files.
- GitHub Actions runs the same `npm ci` per app and `npm run test:all` on Ubuntu and Windows with Node 24.24.0.

`install:all` runs a plain `npm ci --prefix <app>` in each of the five apps. The repository has no `.npmrc`.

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
