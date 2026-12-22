import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APPS = [
  'barter-bridge',
  'diagnostic-liquidity',
  'horizon-scrape',
  'parametric-pulse',
  'sacrificial-pathways'
];

const rows = [];
let failed = false;

function record(app, check, exitCode, passed) {
  rows.push({
    app,
    check,
    result: passed ? 'pass' : 'fail',
    exitCode
  });
  if (!passed) failed = true;
}

function runNpm(args, cwd) {
  const npmExecPath = process.env.npm_execpath;
  if (!npmExecPath) {
    console.error(
      'npm_execpath is not set. Start this script with npm run so npm can provide the npm CLI path.'
    );
    return 1;
  }
  const result = spawnSync(process.execPath, [npmExecPath, ...args], {
    cwd,
    stdio: 'inherit'
  });
  if (result.error) {
    console.error(result.error.message);
    return 1;
  }
  return result.status ?? 1;
}

function readScripts(app) {
  const manifestPath = path.join(rootDir, app, 'package.json');
  if (!fs.existsSync(manifestPath)) {
    return { error: `Missing ${app}/package.json` };
  }
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    return { scripts: manifest.scripts ?? {} };
  } catch (err) {
    return { error: `Invalid ${app}/package.json: ${err.message}` };
  }
}

if (!process.env.npm_execpath) {
  console.error(
    'npm_execpath is not set. Start this script with npm run so npm can provide the npm CLI path.'
  );
  process.exitCode = 1;
} else {
  const manifestCheck = spawnSync(
    process.execPath,
    [path.join(rootDir, 'scripts', 'check-manifest.mjs')],
    { cwd: rootDir, stdio: 'inherit' }
  );
  const manifestExit = manifestCheck.error ? 1 : (manifestCheck.status ?? 1);
  if (manifestCheck.error) {
    console.error(manifestCheck.error.message);
  }
  record('hub', 'manifest', manifestExit, manifestExit === 0);

  for (const app of APPS) {
    const loaded = readScripts(app);
    if (loaded.error) {
      console.error(loaded.error);
      record(app, 'package.json', 1, false);
      continue;
    }

    const { scripts } = loaded;
    const appDir = path.join(rootDir, app);

    if (typeof scripts.typecheck !== 'string' || scripts.typecheck.length === 0) {
      console.error(`Missing typecheck script in ${app}/package.json`);
      record(app, 'typecheck', 1, false);
    } else {
      const exitCode = runNpm(['run', 'typecheck'], appDir);
      record(app, 'typecheck', exitCode, exitCode === 0);
    }

    const testScripts = Object.keys(scripts)
      .filter((name) => name.startsWith('test:'))
      .sort();
    if (testScripts.length === 0) {
      console.error(`No test:* script in ${app}/package.json`);
      record(app, 'test:*', 1, false);
    } else {
      for (const name of testScripts) {
        if (typeof scripts[name] !== 'string' || scripts[name].length === 0) {
          console.error(`Missing ${name} script in ${app}/package.json`);
          record(app, name, 1, false);
          continue;
        }
        const exitCode = runNpm(['run', name], appDir);
        record(app, name, exitCode, exitCode === 0);
      }
    }

    if (typeof scripts.build !== 'string' || scripts.build.length === 0) {
      console.error(`Missing build script in ${app}/package.json`);
      record(app, 'build', 1, false);
    } else {
      const exitCode = runNpm(['run', 'build'], appDir);
      record(app, 'build', exitCode, exitCode === 0);
    }
  }

  const unifiedExit = runNpm(['run', 'build:unified'], rootDir);
  record('unified', 'build:unified', unifiedExit, unifiedExit === 0);

  const appWidth = Math.max(3, ...rows.map((row) => row.app.length));
  const checkWidth = Math.max(5, ...rows.map((row) => row.check.length));
  console.log('');
  console.log(
    `${'app'.padEnd(appWidth)}  ${'check'.padEnd(checkWidth)}  result  exit`
  );
  for (const row of rows) {
    console.log(
      `${row.app.padEnd(appWidth)}  ${row.check.padEnd(checkWidth)}  ${row.result.padEnd(6)}  ${row.exitCode}`
    );
  }

  process.exitCode = failed ? 1 : 0;
}
