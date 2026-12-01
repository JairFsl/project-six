import { defineConfig } from 'vite';

export default defineConfig({
  // caminhos relativos: o build funciona em qualquer pasta (itch.io, GitHub Pages, Netlify)
  base: './',
  server: { host: true },
  build: { chunkSizeWarningLimit: 2000 },
});
