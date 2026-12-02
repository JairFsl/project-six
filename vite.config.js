import { defineConfig } from 'vite';

// Caminhos relativos (o build funciona em qualquer pasta: itch.io, GitHub Pages, Netlify) e
// servidor aberto na rede local para testar no celular.
export default defineConfig({
  base: './',
  server: { host: true },
  build: { chunkSizeWarningLimit: 2000 },
});
