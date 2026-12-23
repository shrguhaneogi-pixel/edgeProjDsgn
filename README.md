# Edge Systems — Design-First Suite Monorepo

A standardized monorepo of five civic, climate, and agricultural decision systems built with Vite, React 19, TypeScript, and HTML5 Canvas/SVG visualization engines. Each sub-project operates as an independently buildable Single-Page Application (SPA) while integrating into a unified ecosystem via the shared `EcosystemNav` source and two documented deployment modes.

---

## Architecture & Port Matrix

All five applications are standardized with deterministic dev/preview ports (`strictPort: true`) and dynamic base paths (`env.VITE_BASE_PATH || '/<slug>/'`):

| Folder | Application | Experience Focus | Local Port | Default Base Path | Visual Accent |
|---|---|---|:---:|:---:|:---:|
| `.` (Root) | **Ecosystem Hub** | 3D carousel and bento launchpad with Paper and Obsidian themes | `5180` | `/` | Paper / Obsidian |
| `barter-bridge/` | **The Barter Bridge** | Civic trade-offs, AST rule evaluation, Borda ranking | `5173` | `/barter-bridge/` | `#B2FF05` |
| `diagnostic-liquidity/` | **Diagnostic Liquidity** | Mobile crop intake, Canvas 2D lesion HUD, subsidy triage | `5174` | `/diagnostic-liquidity/` | `#00E676` |
| `horizon-scrape/` | **Horizon-Scrape** | Dual-stage photo dehazing, smog map, 24h scrubber | `5175` | `/horizon-scrape/` | `#FFD600` |
| `parametric-pulse/` | **Parametric Pulse** | Cyclone trajectory spline, trigger inspector, payout state machine | `5176` | `/parametric-pulse/` | `#00E5FF` |
| `sacrificial-pathways/` | **Sacrificial Pathways** | 2.5D topographic elevation, weir bypass diversion, risk analysis | `5177` | `/sacrificial-pathways/` | `#FF3D00` |

---

## Shared Cross-Application Navigation (`EcosystemNav`)

Every application mounts `EcosystemNav` (`src/components/EcosystemNav.tsx`) at the top of its layout. The navigation bar is application source that uses that app's React runtime. Each app `package.json` lists runtime dependencies `react`, `react-dom`, and `lucide-react`. The bar uses high-contrast dark glassmorphism styling (`backdrop-filter: blur(10px)`, `z-index: 9999`) and a 3-tier environment-aware URL resolution engine:

1. **Explicit Subdomain Override**: Inspects `import.meta.env.VITE_APP_<UPPER_SNAKE_NAME>_URL` for custom production subdomains.
2. **Local Multi-Server Dev Fallback (`import.meta.env.DEV`)**: Directs to `http://localhost:<assigned-port>/<project-slug>/` so developers can switch between simultaneously running local servers with a single click. The hub link uses `http://localhost:5180/`.
3. **Production Subpath Default (unified static build)**: Routes to `/<project-slug>/` for single-domain subpath deployments.

---

## Deployment Guide

The repository documents two operational modes. Application source does not need to change between them.

### Unified static build

This mode covers the root Vercel project and any single host that serves the merged `dist/` directory.
The root Vercel project builds the whole suite into one static `dist/` directory. Root `vercel.json` sets the install command, build command, and output directory. Property names follow [Vercel project configuration](https://vercel.com/docs/project-configuration) and the [`vercel.json` reference](https://vercel.com/docs/project-configuration/vercel-json):

```json
{
  "installCommand": "npm run install:all",
  "buildCommand": "npm run build:unified",
  "outputDirectory": "dist",
  "rewrites": [
    { "source": "/barter-bridge/((?!.*[.].*).*)", "destination": "/barter-bridge/index.html" },
    { "source": "/diagnostic-liquidity/((?!.*[.].*).*)", "destination": "/diagnostic-liquidity/index.html" },
    { "source": "/horizon-scrape/((?!.*[.].*).*)", "destination": "/horizon-scrape/index.html" },
    { "source": "/parametric-pulse/((?!.*[.].*).*)", "destination": "/parametric-pulse/index.html" },
    { "source": "/sacrificial-pathways/((?!.*[.].*).*)", "destination": "/sacrificial-pathways/index.html" }
  ]
}
```

`installCommand` overrides the Install Command. `buildCommand` overrides the Build Command. `outputDirectory` overrides the Output Directory. Only the contents of that output directory are served. The repository root has no `package-lock.json`; each app has its own lockfile, so the install command must be `npm run install:all`.

Vercel reads `vercel.json` from the project root. Rewrites run after the filesystem check, so a real file such as `/<slug>/assets/...` is still served. Each slug rewrite uses a documented negative-lookahead source so a path whose remaining segments contain a `.` is not rewritten. An unmatched `/<slug>/<route>` path with no `.` is rewritten to `/<slug>/index.html`, which keeps refresh working for those URLs. A missing file such as `/<slug>/assets/missing.js` does not match that rewrite. There is no hub catch-all rewrite, so a URL that matches no file and no slug rewrite is left unmatched. Vercel documents that such a request returns `404`. `npm run test:all` fails if those root rewrites disagree with `scripts/apps-manifest.json`.

Each app still has its own `vercel.json` with a SPA rewrite of `/(.*)` to `/index.html`. Keep those files for a standalone Vercel project whose Root Directory is that app folder. They are not the configuration for the unified root project. A standalone app build still uses that app's default Vite base `/<slug>/` unless `VITE_BASE_PATH` is set.

`scripts/build-unified.mjs` also writes `dist/_redirects` for Netlify and Cloudflare Pages. Unified Vercel routing comes from the root `vercel.json`. On 23 Dec 2026, Vercel CLI `inspect` of `https://edgeprojdsgn.vercel.app` showed Production deployment `dpl_8GGMsT2vGsgHbCahuxEmN2UDswdn` for commit `2f44ced7b2b1009e0a6e971cc7ffd491846553aa`. A Preview deployment of this project remains unverified in this README.

### Optional custom subdomain URLs
Deploy each project to its own top-level subdomain or domain (e.g. `https://pulse.example.com/`):
1. Set `VITE_BASE_PATH=/` in the project's build environment.
2. Provide cross-app URL overrides in `.env` (refer to `.env.example`):
   ```bash
   VITE_APP_BARTER_BRIDGE_URL=https://barter.example.com/
   VITE_APP_PARAMETRIC_PULSE_URL=https://pulse.example.com/
   ```

### Local unified artifact
From the repository root, install each app's locked dependencies before assembling the suite into a single static `dist/` directory:
```bash
npm run install:all
npm run build:unified
```
`scripts/build-unified.mjs` checks that every app has its own `node_modules` directory before starting any build. It never installs, copies or links dependencies. If a directory is missing, it exits with the command to install that app. Otherwise it:
1. Runs `npm run build` in all 5 sub-projects.
2. Creates root `dist/` and copies `index.html` (the Landing Hub) to `dist/index.html`.
3. Copies each project's compiled bundle into `dist/<project-slug>/`.
4. Emits `dist/_redirects` with subpath SPA fallback rules (`/<slug>/* /<slug>/index.html 200`) so direct deep-links resolve accurately on Netlify and Cloudflare Pages.

Local check of that artifact: `npm run serve:unified` serves `dist/` on port 4173.

### Deploy
1. Confirm locally with `npm run install:all`, `npm run build:unified`, and `npm run serve:unified`. Open `http://localhost:4173/`, each `/<slug>/` path, a deep link under each slug, and refresh those URLs.
2. Connect this repository to a Vercel project whose Root Directory is the repository root. Git pushes then create preview deployments for branches and a production deployment for the production branch. See [Deploying Git Repositories with Vercel](https://vercel.com/docs/deployments/git).
3. Root `vercel.json` supplies `installCommand`, `buildCommand`, `outputDirectory`, and the slug rewrites. Do not point this project at a per-app folder if the goal is the unified hub.
4. After a preview URL exists, open the hub, the five slugs, a deep link under each slug, and refresh those pages. Production of commit `2f44ced` was confirmed by Vercel CLI on 23 Dec 2026. A Preview URL check remains unverified in this README.

### Roll back
If production is wrong, use Vercel Instant Rollback on the project's Production Deployment tile, or from the Deployments tab. Instant Rollback points the production domains at a previous production deployment. Hobby plans can roll back to the immediately previous deployment. After a rollback, Vercel turns off auto-assignment of production domains until you undo the rollback by promoting a deployment. See [Performing an Instant Rollback on a Deployment](https://vercel.com/docs/instant-rollback).

A Git rollback is a separate path: revert the bad commit on the production branch and let Vercel build that revert. Instant Rollback does not change Git history.

---

## Local Development Workflow

### 1. Install Dependencies
Tested with Node.js **24.24.0** and npm **11.17.0**. The locked Vite **6.4.4** declares `engines.node` as `^18.0.0 || ^20.0.0 || >=22.0.0` (minimum **18.0.0**). That is Vite's range, not a guarantee that every tool runs on its minimum.

Each app has its own `package-lock.json`. If an older checkout has a linked `node_modules` directory, remove only the link or junction, never its target, before installing. From the repository root:
```bash
npm run install:all
```
This runs `npm ci` separately in all five apps. For just one app, run `npm ci` and `npm run build` inside its directory, or use a prefix from the repository root, for example `npm ci --prefix horizon-scrape`.

### 2. Start the hub and the five applications
Use one terminal per process. The hub is on port `5180`. Each application keeps its assigned port. Open [http://localhost:5180/](http://localhost:5180/) after every process is listening.

```bash
# Terminal 1: Ecosystem Hub (Port 5180)
npm run dev:hub

# Terminal 2: Barter Bridge (Port 5173)
cd barter-bridge && npm run dev

# Terminal 3: Diagnostic Liquidity (Port 5174)
cd diagnostic-liquidity && npm run dev

# Terminal 4: Horizon-Scrape (Port 5175)
cd horizon-scrape && npm run dev

# Terminal 5: Parametric Pulse (Port 5176)
cd parametric-pulse && npm run dev

# Terminal 6: Sacrificial Pathways (Port 5177)
cd sacrificial-pathways && npm run dev
```

From the hub, each card opens that application's local development URL. The suite bar in each application includes a Hub link back to `http://localhost:5180/`.

Port, slug, name, and `VITE_APP_*_URL` values live in `scripts/apps-manifest.json`. `npm run test:all` fails if the hub page, any `EcosystemNav.tsx` copy, or the root `vercel.json` rewrites disagree with that file. The check does not write files into the apps.

### 3. Build & Validate Monorepo
```bash
# Run type checks across all 5 applications
npm run typecheck:all

# Typecheck, test, build, and assemble the suite
npm run test:all

# Execute unified production build
npm run build:unified

# Serve the merged dist/ directory on port 4173
npm run serve:unified
```

`npm run serve:unified` is a no-dependency Node static server. It serves an existing file when the request matches one. An unmatched `/<slug>/<route>` path whose segments contain no `.` returns `/<slug>/index.html`. A missing file such as `/<slug>/assets/missing.js`, and any other unmatched path, returns HTTP 404.

---

## Repository Philosophy

- **Design before integrations.** Prototype the core journey with deterministic sample data first.
- **Make data semantics visible.** Label sources, units, timestamps, confidence, and demo/live status.
- **Treat 3D & Canvas as information architecture.** Spatial elements must explain system state, not merely decorate the page.
- **Build the failure states.** A polished fallback is part of the product, not a last-minute patch.
- **Make claims proportionate to evidence.** Surface uncertainty, methodology, and human review boundaries.
- **Gateway scripts stay on Node.js.** Hub serving and unified routing fallbacks use standard Node.js. Each app still depends on `react`, `react-dom`, and `lucide-react` at runtime.
