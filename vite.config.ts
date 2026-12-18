import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const manifest = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, 'src/manifest.json'), 'utf-8')
);

const MIME_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml',
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
};

function serveAndCopySrcAssets(): Plugin {
  const srcAssetsDir = path.resolve(__dirname, 'src/assets');
  const srcFavicon = path.resolve(__dirname, 'src/favicon.ico');

  const serveFile = (res: import('node:http').ServerResponse, filePath: string) => {
    const ext = path.extname(filePath).toLowerCase();
    res.setHeader('Content-Type', MIME_TYPES[ext] ?? 'application/octet-stream');
    fs.createReadStream(filePath).pipe(res);
  };

  return {
    name: 'serve-and-copy-src-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const urlPath = (req.url ?? '').split('?')[0];
        if (urlPath === '/favicon.ico' && fs.existsSync(srcFavicon)) {
          serveFile(res, srcFavicon);
          return;
        }
        if (urlPath.startsWith('/assets/')) {
          const rel = urlPath.slice('/assets/'.length);
          const target = path.resolve(srcAssetsDir, rel);
          if (target.startsWith(srcAssetsDir) && fs.existsSync(target) && fs.statSync(target).isFile()) {
            serveFile(res, target);
            return;
          }
        }
        next();
      });
    },
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      if (!fs.existsSync(distDir)) return;
      if (fs.existsSync(srcAssetsDir)) {
        fs.cpSync(srcAssetsDir, path.join(distDir, 'assets'), { recursive: true });
      }
      if (fs.existsSync(srcFavicon)) {
        fs.copyFileSync(srcFavicon, path.join(distDir, 'favicon.ico'));
      }
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    serveAndCopySrcAssets(),
    VitePWA({
      registerType: 'autoUpdate',
      manifestFilename: 'manifest.json',
      manifest,
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,json,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/node-hnapi\.herokuapp\.com\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'hn-api-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/hacker-news\.firebaseio\.com\/v0\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'hn-firebase-api-cache',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
  css: {
    preprocessorOptions: {
      scss: {
        silenceDeprecations: ['import', 'global-builtin', 'slash-div'],
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
