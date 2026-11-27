/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// GitHub Pages serves the app from /ridgeline/; local dev and preview stay at the root.
const base = process.env.BASE_PATH ?? '/'

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // Local-first app with no server state: silently picking up a new build
      // on next load is safer than a prompt the user can ignore forever.
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png', 'fonts/*.woff2'],
      manifest: {
        name: 'Ridgeline',
        short_name: 'Ridgeline',
        description: 'A quiet lifting log. Every set brings the light up over the ridge.',
        theme_color: '#121611',
        background_color: '#121611',
        display: 'standalone',
        start_url: base,
        scope: base,
        // Generated from the landscape art by tools/make_icons.py.
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
    }),
  ],
  test: {
    environment: 'node',
    // Dexie needs an IndexedDB implementation outside the browser.
    setupFiles: ['fake-indexeddb/auto'],
  },
})
