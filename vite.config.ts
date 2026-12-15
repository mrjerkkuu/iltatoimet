import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

/** Night-sky colours shared by the manifest, <meta theme-color> and splash. */
const NIGHT = '#0b0a24';

export default defineConfig({
  plugins: [
    react(),
    // React Compiler memoises components automatically, so the code base
    // needs no hand-written useMemo/useCallback for render performance.
    babel({ presets: [reactCompilerPreset()] }),
    VitePWA({
      registerType: 'autoUpdate',
      // Registration happens manually in main.tsx (skipped inside Capacitor).
      injectRegister: false,
      // The glob below already picks up every icon, so skip the plugin's own
      // icon list to avoid duplicate precache entries.
      includeManifestIcons: false,
      manifest: {
        name: 'Iltatoimet',
        short_name: 'Iltatoimet',
        description: 'Lasten iltatoimet leikiksi – oma eläin täyttyy väreillä ja nukahtaa, kun kaikki on tehty.',
        lang: 'fi',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: NIGHT,
        background_color: NIGHT,
        icons: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Precache the app shell and only the Latin font subsets (Finnish needs nothing else).
        globPatterns: ['**/*.{js,css,html,svg,png}', '**/*-latin-w*-normal-*.woff2'],
      },
    }),
  ],
});
