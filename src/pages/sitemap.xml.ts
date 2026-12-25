import { sitemapXml } from '../lib/texts';

export const GET = () =>
  new Response(sitemapXml(['/', '/privacidad/']), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
