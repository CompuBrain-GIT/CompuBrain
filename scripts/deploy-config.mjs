/**
 * Shared deployment settings for build/preview/verification scripts.
 * The values mirror src/lib/base-path.ts; both read deploy.config.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const deploy = JSON.parse(fs.readFileSync(path.join(root, 'deploy.config.json'), 'utf8'));

export const BASE_PATH = deploy.basePath;
export const BASE_ROOT = BASE_PATH.replace(/\/$/, '');

export const withBase = (p) => {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\?)/i.test(p)) return p;
  const rel = p.startsWith('/') ? p : `/${p}`;
  return `${BASE_ROOT}${rel}` || '/';
};

/** Returns null when a URL is outside the deployed folder. */
export const withoutBase = (p) => {
  if (!BASE_ROOT) return p;
  if (p === BASE_ROOT || p === `${BASE_ROOT}/`) return '/';
  if (p.startsWith(`${BASE_ROOT}/`)) return p.slice(BASE_ROOT.length) || '/';
  return null;
};
