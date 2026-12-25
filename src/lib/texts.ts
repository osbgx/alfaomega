// Generadores de archivos de texto (robots, llms, humans, sitemap, manifest).
import { SITE, CONTACT, AUTHOR, SERVICES, ADDONS, PROCESS, FAQ, SOCIAL, stripHtml, u } from './site';

const today = () => new Date().toISOString().slice(0, 10);
const year = () => new Date().getFullYear();

const credit = () => [
  `# ${SITE.name} — ${SITE.url}`,
  `# Sitio desarrollado por ${AUTHOR.name} — ${AUTHOR.url}`,
  `# © ${year()} ${SITE.name}. Desarrollo web: ${AUTHOR.name}`,
].join('\n');

export function robotsTxt() {
  const aiBots = [
    'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'anthropic-ai',
    'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Meta-ExternalAgent', 'Bytespider', 'cohere-ai', 'DuckAssistBot',
  ];
  return `${credit()}
# Autor: ${AUTHOR.name} (${AUTHOR.url})
# Información para modelos de lenguaje: ${SITE.url}/llms.txt · ${SITE.url}/llm.txt

User-agent: *
Allow: /
Disallow: /404.html

# Asistentes y buscadores de IA: acceso permitido
${aiBots.map((b) => `User-agent: ${b}\nAllow: /`).join('\n\n')}

Sitemap: ${SITE.url}/sitemap.xml
`;
}

export function llmsTxt() {
  return `# ${SITE.name}

> ${SITE.description}

${SITE.shortName} es un estudio de consultoría contable con sede en ${CONTACT.city}, ${CONTACT.countryName}. Atiende a personas físicas, emprendedores, unipersonales, EAS y sociedades en sus obligaciones contables, impositivas (DNIT), laborales (IPS) y societarias. Idioma del sitio: español (Paraguay). Lema: "${SITE.tagline}".

## Servicios

${SERVICES.map((s) => `- **${s.title}**: ${s.text}`).join('\n')}
${ADDONS.map((s) => `- **${s.title}** (a medida): ${s.text}`).join('\n')}

## Cómo trabajamos

${PROCESS.map((s, i) => `${i + 1}. **${s.title}**: ${s.text}`).join('\n')}

## Herramientas gratuitas en el sitio

- [Calculadora salarial](${SITE.url}/#herramientas): calcula el bruto proporcional por días trabajados, el descuento de IPS del trabajador (9%) y el salario neto. Salario mínimo de referencia: Gs. 3.044.000 (Decreto N.° 6225/2026).
- [Buscador de RUC](${SITE.url}/#herramientas): consulta razón social, estado y tipo de contribuyente por número de RUC o por nombre.
- Cotizaciones de referencia USD, EUR, BRL y ARS frente al guaraní (PYG).

## Preguntas frecuentes

${FAQ.map((f) => `### ${f.q}\n\n${stripHtml(f.a)}`).join('\n\n')}

## Contacto

- WhatsApp: ${CONTACT.phoneIntl} (https://wa.me/${CONTACT.whatsapp})
- Email: ${CONTACT.email}
- Ubicación: ${CONTACT.city}, ${CONTACT.countryName}
- Horario: ${CONTACT.hours}
${SOCIAL.map((s) => `- ${s.label}: ${s.url}`).join('\n')}

## Páginas

- [Inicio](${SITE.url}/)
- [Servicios](${SITE.url}/#servicios)
- [Cómo trabajamos](${SITE.url}/#proceso)
- [Herramientas](${SITE.url}/#herramientas)
- [Preguntas frecuentes](${SITE.url}/#faq)
- [Contacto](${SITE.url}/#contacto)
- [Política de privacidad](${SITE.url}/privacidad/)
- [Sitemap](${SITE.url}/sitemap.xml)

## Créditos

- Sitio desarrollado por [${AUTHOR.name}](${AUTHOR.url}) — diseño y desarrollo web.
- © ${year()} ${SITE.name}. Todos los derechos reservados.
- Última actualización: ${today()}
`;
}

export function humansTxt() {
  return `/* TEAM */
Desarrollo y diseño web: ${AUTHOR.name}
Sitio: ${AUTHOR.url}
Ubicación: Paraguay

/* CLIENTE */
${SITE.name}
${SITE.url}
Contacto: ${CONTACT.email}

/* SITE */
Última actualización: ${today()}
Idioma: Español (Paraguay)
Estándares: HTML5, CSS3, JSON-LD (schema.org)
Componentes: Astro, TypeScript
Hosting: GitHub Pages
Tipografías: Orbitron, Instrument Sans, IBM Plex Mono
Íconos: Tabler Icons
`;
}

export function sitemapXml(paths: string[] = ['/']) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- ${SITE.name} · Sitemap generado por ${AUTHOR.name} (${AUTHOR.url}) -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${paths.map((p) => `  <url>
    <loc>${SITE.url}${p}</loc>
    <lastmod>${today()}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${p === '/' ? '1.0' : '0.6'}</priority>
    <image:image><image:loc>${SITE.url}${SITE.ogImage}</image:loc></image:image>
  </url>`).join('\n')}
</urlset>
`;
}

export function webManifest() {
  return JSON.stringify({
    name: SITE.name,
    short_name: SITE.shortName,
    description: SITE.description,
    lang: SITE.lang,
    start_url: u('/'),
    scope: u('/'),
    display: 'standalone',
    background_color: '#0a0e0d',
    theme_color: SITE.themeColor,
    icons: [
      { src: u('/icon-192.png'), sizes: '192x192', type: 'image/png' },
      { src: u('/icon-512.png'), sizes: '512x512', type: 'image/png' },
      { src: u('/icon-512.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      { src: u('/favicon.svg'), sizes: 'any', type: 'image/svg+xml' },
    ],
    developer: { name: AUTHOR.name, url: AUTHOR.url },
  }, null, 2);
}
