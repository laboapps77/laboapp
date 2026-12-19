import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages publica el lloc a https://<usuari>.github.io/<repo>/.
// Quan compila GitHub Actions, GITHUB_REPOSITORY conté "usuari/repo".
// En local (o en un domini propi) la base és l'arrel.
const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? '';
const isUserSite = repoName.toLowerCase().endsWith('.github.io');
const base =
  process.env.GITHUB_ACTIONS === 'true' && repoName && !isUserSite ? `/${repoName}/` : '/';
const rootDir = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  base,
  // L'inici i l'afinador són dues pàgines independents: el metrònom ja és un
  // fitxer estàtic a public/. Així cada ruta té un index.html real a GitHub Pages.
  build: {
    rollupOptions: {
      input: {
        home: resolve(rootDir, 'index.html'),
        afinador: resolve(rootDir, 'afinador', 'index.html'),
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png'],
      manifest: {
        name: 'Labo App',
        short_name: 'Labo App',
        description: 'Labo App: afinador cromàtic amb micròfon. Funciona offline.',
        lang: 'ca',
        theme_color: '#0b0f14',
        background_color: '#0b0f14',
        display: 'standalone',
        orientation: 'any',
        categories: ['music', 'utilities'],
        // start_url i scope els calcula vite-plugin-pwa a partir de `base`.
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'icons/maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        navigateFallback: 'index.html',
        // Metrònom i afinador són pàgines independents, no rutes de l'SPA: si el
        // fallback de navegació serveix l'inici, l'enllaç sembla no fer res.
        navigateFallbackDenylist: [/\/metronom(?:\/|$)/, /\/afinador(?:\/|$)/],
        runtimeCaching: [
          {
            urlPattern: /\/metronom(?:\/index\.html)?\/?(?:\?|$)/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'metronom-page',
              precacheFallback: { fallbackURL: `${base}metronom/index.html` },
            },
          },
          {
            urlPattern: /\/afinador(?:\/index\.html)?\/?(?:\?|$)/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'afinador-page',
              precacheFallback: { fallbackURL: `${base}afinador/index.html` },
            },
          },
        ],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
});
