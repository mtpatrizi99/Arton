import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  root: '.',
  base: '/Arton/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icon.svg', 'tormenta20.webp'],
      manifest: {
        name: 'Arton20',
        short_name: 'Arton20',
        description: 'Auxiliar local de mesa',
        theme_color: '#30231c',
        background_color: '#f2e8d5',
        display: 'standalone',
        start_url: './',
        icons: [{
          src: 'icon.svg',
          sizes: 'any',
          type: 'image/svg+xml',
          purpose: 'any maskable'
        }]
      },
      workbox: {
        navigateFallback: 'index.html'
      }
    })
  ]
});
