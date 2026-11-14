import { humansTxt } from '../lib/texts';

export const GET = () =>
  new Response(humansTxt(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
