import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { spawn } from 'node:child_process';
import deploy from './deploy.config.json';

/**
 * Local development only: runs public/api/*.php (the contact-form OTP endpoint) with PHP's built-in
 * server on :8099; Vite proxies /api to it. Needs `php` on the PATH. Production runs the same PHP
 * file on the web host.
 */
const API_PORT = 8099;
const API_TARGET = `http://127.0.0.1:${API_PORT}`;
const BASE_ROOT = deploy.basePath.replace(/\/$/, '');
const API_PREFIX = `${BASE_ROOT}/api`;
const CHAT_PREFIX = `${BASE_ROOT}/chatbot-api`;
function phpApi(): Plugin {
  return {
    name: 'compubrain-php-api',
    apply: 'serve',
    configureServer(server) {
      const php = spawn('php', ['-d', 'upload_max_filesize=6M', '-d', 'post_max_size=8M', '-S', `127.0.0.1:${API_PORT}`, '-t', 'public'], { stdio: 'ignore' });
      php.on('error', () => server.config.logger.warn('[api] php not found — the contact form OTP will not work locally.'));
      server.httpServer?.on('close', () => php.kill());
      process.on('exit', () => php.kill());
    },
  };
}

export default defineConfig({
  plugins: [react(), phpApi()],
  server: {
    proxy: {
      ...(BASE_ROOT
        ? {
            [API_PREFIX]: {
              target: API_TARGET,
              rewrite: (p) => p.replace(new RegExp(`^${BASE_ROOT}`), ''),
              // PHP scopes its OTP session cookie to /api; with a basePath folder (e.g. /beta) the browser calls /beta/api.
              cookiePathRewrite: { '/api': API_PREFIX },
            },
          }
        : {}),
      '/api': API_TARGET,
      [CHAT_PREFIX]: {
        target: 'http://127.0.0.1:8787',
        rewrite: (p) => p.replace(new RegExp(`^${CHAT_PREFIX}`), ''),
      },
    },
  },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // Kept in deploy.config.json so the client code and build scripts use the same value.
  // Vite requires a trailing slash on `base` so %BASE_URL% joins cleanly with asset filenames.
  base: deploy.basePath.replace(/\/?$/, '/'),
  build: {
    target: 'es2020',
    cssCodeSplit: false,
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) return 'react';
          return undefined;
        },
      },
    },
  },
  ssr: { noExternal: ['lucide-react'] },
});
