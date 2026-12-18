import deploy from '../../deploy.config.json';

/**
 * Deployment path helpers. The single source of truth is deploy.config.json:
 * Vite reads `basePath` for asset URLs, React Router uses it as its basename, and these helpers
 * prefix every root-relative asset/API URL that Vite does not rewrite automatically.
 *
 * Change the path in deploy.config.json only — do not hard-code it in components.
 */
export const BASE_PATH = deploy.basePath;
/** Same path without the trailing slash, e.g. '/beta'. */
export const BASE_ROOT = BASE_PATH.replace(/\/$/, '');

export const withBase = (path: string): string => {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\?)/i.test(path)) return path;
  const rel = path.startsWith('/') ? path : `/${path}`;
  return `${BASE_ROOT}${rel}` || '/';
};

/** Removes the deployment prefix so a browser path can be compared with a pre-rendered route. */
export const withoutBase = (pathname: string): string => {
  if (!BASE_ROOT) return pathname;
  if (pathname === BASE_ROOT || pathname === `${BASE_ROOT}/`) return '/';
  if (pathname.startsWith(`${BASE_ROOT}/`)) return pathname.slice(BASE_ROOT.length) || '/';
  return pathname;
};
