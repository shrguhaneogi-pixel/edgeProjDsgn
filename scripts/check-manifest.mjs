import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = path.join(rootDir, 'scripts', 'apps-manifest.json');
const errors = [];

function fail(message) {
  errors.push(message);
}

function readText(filePath) {
  if (!fs.existsSync(filePath)) {
    fail(`Missing ${path.relative(rootDir, filePath)}`);
    return null;
  }
  return fs.readFileSync(filePath, 'utf8');
}

if (!fs.existsSync(manifestPath)) {
  console.error('Missing scripts/apps-manifest.json');
  process.exit(1);
}

let manifest;
try {
  manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
} catch (err) {
  console.error(`Invalid scripts/apps-manifest.json: ${err.message}`);
  process.exit(1);
}

const hub = manifest.hub;
const apps = manifest.apps;
if (!hub || typeof hub !== 'object') {
  fail('Manifest is missing hub');
}
if (!Array.isArray(apps) || apps.length === 0) {
  fail('Manifest is missing apps');
}

function requireEntry(entry, label) {
  if (!entry || typeof entry !== 'object') {
    fail(`${label} is not an object`);
    return false;
  }
  for (const key of ['slug', 'name', 'port', 'envKey']) {
    if (entry[key] === undefined || entry[key] === null || entry[key] === '') {
      fail(`${label} is missing ${key}`);
    }
  }
  if (!Number.isInteger(entry.port)) {
    fail(`${label} port must be an integer`);
  }
  return true;
}

requireEntry(hub, 'hub');
for (const [index, app] of (apps ?? []).entries()) {
  requireEntry(app, `apps[${index}]`);
}

const reservedPorts = new Set([5173, 5174, 5175, 5176, 5177]);
if (hub?.port && reservedPorts.has(hub.port)) {
  fail(`Hub port ${hub.port} collides with an application port`);
}

const ports = [hub?.port, ...(apps ?? []).map((app) => app.port)].filter((port) => Number.isInteger(port));
if (new Set(ports).size !== ports.length) {
  fail('Manifest ports are not unique');
}

function parseHubProjects(source) {
  const blockMatch = source.match(/const PROJECTS = \[([\s\S]*?)\];/);
  if (!blockMatch) {
    fail('index.html is missing the PROJECTS array');
    return [];
  }
  const entries = [];
  const entryPattern =
    /\{\s*id:\s*"([^"]+)",\s*index:\s*"([^"]+)",\s*slug:\s*"([^"]+)",\s*title:\s*"([^"]+)",\s*shortTitle:\s*"([^"]+)",\s*port:\s*(\d+)/g;
  let match;
  while ((match = entryPattern.exec(blockMatch[1])) !== null) {
    entries.push({
      id: match[1],
      index: match[2],
      slug: match[3],
      title: match[4],
      shortTitle: match[5],
      port: Number(match[6])
    });
  }
  if (entries.length === 0) {
    fail('index.html PROJECTS array could not be parsed');
  }
  return entries;
}

const hubHtml = readText(path.join(rootDir, 'index.html'));
if (hubHtml && hub && Array.isArray(apps)) {
  const previewMatch = hubHtml.match(/!\['([^']+(?:', '[^']+)*)'\]\.includes\(window\.location\.port\)/);
  if (!previewMatch) {
    fail('index.html is missing the isStaticPreview port list');
  } else {
    const listed = previewMatch[1].split("', '");
    const expected = [String(hub.port), ...apps.map((app) => String(app.port))];
    for (const port of expected) {
      if (!listed.includes(port)) {
        fail(`index.html isStaticPreview does not treat port ${port} as local development`);
      }
    }
    for (const port of listed) {
      if (!expected.includes(port)) {
        fail(`index.html isStaticPreview lists unexpected development port ${port}`);
      }
    }
  }

  if (!hubHtml.includes("window.location.search.includes(\"dev=true\")") &&
      !hubHtml.includes("window.location.search.includes('dev=true')")) {
    fail('index.html is missing the ?dev=true override');
  }

  if (!hubHtml.includes('`http://localhost:${project.port}/${project.slug}/`')) {
    fail('index.html development URLs are not http://localhost:<port>/<slug>/');
  }
  if (!hubHtml.includes('`/${project.slug}/`')) {
    fail('index.html static URLs are not /<slug>/');
  }

  const projects = parseHubProjects(hubHtml);
  if (projects.length !== apps.length) {
    fail(`index.html PROJECTS has ${projects.length} entries; manifest has ${apps.length}`);
  }
  const seenSlugs = new Set();
  for (const project of projects) {
    if (seenSlugs.has(project.slug)) {
      fail(`index.html PROJECTS repeats slug ${project.slug}`);
    }
    seenSlugs.add(project.slug);
    if (project.id !== project.slug) {
      fail(`index.html PROJECTS id ${project.id} disagrees with slug ${project.slug}`);
    }
  }

  for (const app of apps) {
    const found = projects.find((project) => project.slug === app.slug);
    if (!found) {
      fail(`index.html PROJECTS is missing ${app.slug}`);
      continue;
    }
    if (found.title !== app.name) {
      fail(`index.html PROJECTS ${app.slug} title ${found.title} disagrees with manifest ${app.name}`);
    }
    if (found.port !== app.port) {
      fail(`index.html PROJECTS ${app.slug} port ${found.port} disagrees with manifest ${app.port}`);
    }
    const label = `Port :${app.port}`;
    if (!hubHtml.includes(label)) {
      fail(`index.html is missing the visible label ${label}`);
    }
  }
}

function parseNavApps(source, fileLabel) {
  const blockMatch = source.match(/const APPS: AppItem\[] = \[([\s\S]*?)\];/);
  if (!blockMatch) {
    fail(`${fileLabel} is missing the APPS list`);
    return [];
  }
  const entries = [];
  const entryPattern =
    /\{\s*id:\s*'([^']+)',\s*name:\s*'([^']+)',\s*slug:\s*'([^']*)',\s*port:\s*(\d+),\s*envKey:\s*'([^']+)'/g;
  let match;
  while ((match = entryPattern.exec(blockMatch[1])) !== null) {
    entries.push({
      id: match[1],
      name: match[2],
      slug: match[3],
      port: Number(match[4]),
      envKey: match[5]
    });
  }
  if (entries.length === 0) {
    fail(`${fileLabel} APPS list could not be parsed`);
  }
  return entries;
}

if (hub && Array.isArray(apps)) {
  for (const app of apps) {
    const vitePath = path.join(rootDir, app.slug, 'vite.config.ts');
    const viteSource = readText(vitePath);
    if (!viteSource) continue;
    const portMatches = [...viteSource.matchAll(/port:\s*(\d+)/g)].map((item) => Number(item[1]));
    if (portMatches.length === 0) {
      fail(`${app.slug}/vite.config.ts has no port`);
    }
    for (const port of portMatches) {
      if (port !== app.port) {
        fail(`${app.slug}/vite.config.ts port ${port} disagrees with manifest port ${app.port}`);
      }
    }
  }

  for (const app of apps) {
    const navPath = path.join(rootDir, app.slug, 'src', 'components', 'EcosystemNav.tsx');
    const navSource = readText(navPath);
    if (!navSource) continue;
    const fileLabel = `${app.slug}/src/components/EcosystemNav.tsx`;
    const entries = parseNavApps(navSource, fileLabel);
    const navHub = entries.find((entry) => entry.id === 'hub');
    if (!navHub) {
      fail(`${fileLabel} is missing the hub entry`);
    } else {
      if (navHub.name !== hub.name) {
        fail(`${fileLabel} hub name ${navHub.name} disagrees with manifest ${hub.name}`);
      }
      if (navHub.port !== hub.port) {
        fail(`${fileLabel} hub port ${navHub.port} disagrees with manifest ${hub.port}`);
      }
      if (navHub.envKey !== hub.envKey) {
        fail(`${fileLabel} hub envKey ${navHub.envKey} disagrees with manifest ${hub.envKey}`);
      }
    }

    const expectedHubUrl = `http://localhost:${hub.port}/`;
    if (!navSource.includes(`return '${expectedHubUrl}';`)) {
      fail(`${fileLabel} hub development URL is not ${expectedHubUrl}`);
    }

    for (const expected of apps) {
      const found = entries.find((entry) => entry.id === expected.slug);
      if (!found) {
        fail(`${fileLabel} is missing ${expected.slug}`);
        continue;
      }
      if (found.name !== expected.name) {
        fail(`${fileLabel} ${expected.slug} name ${found.name} disagrees with manifest ${expected.name}`);
      }
      if (found.slug !== expected.slug) {
        fail(`${fileLabel} ${expected.slug} slug ${found.slug} disagrees with manifest`);
      }
      if (found.port !== expected.port) {
        fail(`${fileLabel} ${expected.slug} port ${found.port} disagrees with manifest ${expected.port}`);
      }
      if (found.envKey !== expected.envKey) {
        fail(`${fileLabel} ${expected.slug} envKey ${found.envKey} disagrees with manifest ${expected.envKey}`);
      }
    }
  }
}

if (hub && Array.isArray(apps)) {
  const vercelPath = path.join(rootDir, 'vercel.json');
  const vercelText = readText(vercelPath);
  if (vercelText) {
    let vercelConfig;
    try {
      vercelConfig = JSON.parse(vercelText);
    } catch (err) {
      fail(`Invalid vercel.json: ${err.message}`);
    }
    if (vercelConfig) {
      const rewrites = vercelConfig.rewrites;
      if (!Array.isArray(rewrites)) {
        fail('vercel.json is missing a rewrites array');
      } else {
        const expectedSlugRewrites = apps.map((app) => ({
          source: `/${app.slug}/((?!.*[.].*).*)`,
          destination: `/${app.slug}/index.html`
        }));
        for (const expected of expectedSlugRewrites) {
          const found = rewrites.find((rule) => rule && rule.source === expected.source);
          if (!found) {
            fail(`vercel.json is missing rewrite ${expected.source} -> ${expected.destination}`);
            continue;
          }
          if (found.destination !== expected.destination) {
            fail(
              `vercel.json rewrite ${expected.source} destination ${found.destination} disagrees with ${expected.destination}`
            );
          }
        }

        const allowedSources = new Set(expectedSlugRewrites.map((rule) => rule.source));
        for (const rule of rewrites) {
          if (!rule || typeof rule.source !== 'string') {
            fail('vercel.json has a rewrite without a source');
            continue;
          }
          if (!allowedSources.has(rule.source)) {
            fail(`vercel.json rewrite source ${rule.source} is not in scripts/apps-manifest.json`);
          }
          if (rule.destination === '/index.html') {
            fail('vercel.json must not rewrite unmatched paths to the hub /index.html');
          }
        }
      }
    }
  }
}

if (errors.length > 0) {
  for (const message of errors) {
    console.error(message);
  }
  process.exit(1);
}

console.log('Manifest agrees with the hub, every EcosystemNav copy, and root vercel.json rewrites.');
