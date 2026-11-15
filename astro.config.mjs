// @ts-check
import { defineConfig } from 'astro/config';

// Publicado en GitHub Pages: https://osbgx.github.io/alfaomega/
// Cuando el dominio propio esté activo (DNS apuntando a GitHub):
//   1) cambiar a  site: 'https://alfaomega.com.py'  y  base: '/'
//   2) crear public/CNAME con "alfaomega.com.py"
//   3) en GitHub → Settings → Pages → Custom domain: alfaomega.com.py
// Todo lo demás (canonical, sitemap, robots, llm.txt, JSON-LD) se ajusta solo.
export default defineConfig({
  site: 'https://osbgx.github.io',
  base: '/alfaomega',
  output: 'static',
  outDir: './dist',
  trailingSlash: 'ignore',
  build: {
    format: 'file',
    inlineStylesheets: 'always', // CSS pequeño: inline evita una petición bloqueante
  },
  compressHTML: true,
});
