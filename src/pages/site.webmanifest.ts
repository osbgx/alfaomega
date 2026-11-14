import { webManifest } from '../lib/texts';

export const GET = () =>
  new Response(webManifest(), { headers: { 'Content-Type': 'application/manifest+json' } });
