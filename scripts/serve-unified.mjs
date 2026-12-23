import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.resolve(rootDir, 'dist');
const manifestPath = path.join(rootDir, 'scripts', 'apps-manifest.json');
const host = '127.0.0.1';
const port = 4173;

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

if (!fs.existsSync(distDir) || !fs.statSync(distDir).isDirectory()) {
  console.error('Missing dist/. Run npm run build:unified first.');
  process.exit(1);
}
if (!fs.existsSync(manifestPath)) {
  console.error(`Missing ${manifestPath}`);
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const appSlugs = new Set((manifest.apps ?? []).map((app) => app.slug));

function isInsideDist(candidate) {
  const relative = path.relative(distDir, candidate);
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}

function existingFile(candidate) {
  if (!isInsideDist(candidate)) return null;
  const stats = fs.statSync(candidate, { throwIfNoEntry: false });
  if (stats?.isFile()) return candidate;
  if (stats?.isDirectory()) {
    const indexFile = path.join(candidate, 'index.html');
    const indexStats = fs.statSync(indexFile, { throwIfNoEntry: false });
    if (indexStats?.isFile()) return indexFile;
  }
  return null;
}

function looksLikeFilePath(pathname) {
  return pathname.split('/').filter(Boolean).some((segment) => segment.includes('.'));
}

function fallbackFile(pathname) {
  const firstSegment = pathname.split('/').filter(Boolean)[0];
  if (firstSegment && appSlugs.has(firstSegment) && !looksLikeFilePath(pathname)) {
    return path.join(distDir, firstSegment, 'index.html');
  }
  return null;
}

function sendFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const type = MIME_TYPES[ext] ?? 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': type });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url ?? '/', `http://${host}`).pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad request');
    return;
  }

  const requested = path.resolve(distDir, `.${pathname}`);
  const filePath = existingFile(requested) ?? fallbackFile(pathname);
  if (!filePath || !existingFile(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }
  sendFile(res, filePath);
});

server.on('error', (err) => {
  console.error(err.message);
  process.exit(1);
});

server.listen(port, host, () => {
  console.log(`Unified dist listening at http://localhost:${port}/`);
});
