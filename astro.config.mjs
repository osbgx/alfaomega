// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages con dominio propio (public/CNAME). Si se publica sin dominio,
// en https://<usuario>.github.io/<repo>/, cambiar `site` y agregar `base: '/<repo>'`.
export default defineConfig({
  site: 'https://alfaomega.com.py',
  output: 'static',
  outDir: './dist',
  trailingSlash: 'ignore',
  build: {
    format: 'file',
    inlineStylesheets: 'auto',
  },
  compressHTML: true,
});
