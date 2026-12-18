/**
 * Production preview server for dist/: applies the generated security headers and 301 redirects,
 * adds trailing slashes, and serves dist/404.html with a real HTTP 404 status.
 * Serves the site at the deploy.config.json basePath (e.g. http://localhost:4173/beta/).
 * Usage: node scripts/serve.mjs [port]   (default 4173)
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { root, BASE_ROOT, withBase, withoutBase } from './deploy-config.mjs';

const dist = path.join(root, 'dist');
const port = Number(process.argv[2] ?? process.env.PORT ?? 4173);
const headers = JSON.parse(fs.readFileSync(path.join(root, 'dist-ssr/headers.json'), 'utf8'));
const redirects = new Map(
  fs.readFileSync(path.join(dist, '_redirects'), 'utf8').split('\n').filter(Boolean).map((l) => l.trim().split(/\s+/)),
);
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
};

http
  .createServer((req, res) => {
    for (const [k, v] of Object.entries(headers)) if (k !== 'Strict-Transport-Security') res.setHeader(k, v);
    const url = new URL(req.url, 'http://localhost');
    const p = decodeURIComponent(url.pathname);
    const send = (status, file) => {
      res.writeHead(status, { 'Content-Type': types[path.extname(file)] ?? 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    };
    const local = withoutBase(p);
    if (BASE_ROOT && p === '/') return res.writeHead(302, { Location: withBase('/') }).end();
    const rel = local ?? p;
    if (redirects.has(p)) return res.writeHead(301, { Location: redirects.get(p) }).end();
    if (/\/index\.html$/.test(rel)) return res.writeHead(301, { Location: withBase(rel.replace(/index\.html$/, '')) + url.search }).end();
    const file = path.join(dist, rel);
    if (!file.startsWith(dist)) return res.writeHead(400).end();
    if (fs.existsSync(file) && fs.statSync(file).isFile()) return send(200, file);
    if (!rel.endsWith('/') && !path.extname(rel) && fs.existsSync(path.join(file, 'index.html')))
      return res.writeHead(301, { Location: withBase(`${rel}/`) + url.search }).end();
    if (rel.endsWith('/') && fs.existsSync(path.join(file, 'index.html'))) return send(200, path.join(file, 'index.html'));
    return send(404, path.join(dist, '404.html'));
  })
  .listen(port, () => console.log(`Serving dist/ at http://localhost:${port}${withBase('/')}`));
