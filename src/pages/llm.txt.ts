import { llmsTxt } from '../lib/texts';

export const GET = () =>
  new Response(llmsTxt(), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
