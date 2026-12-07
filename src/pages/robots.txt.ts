import type { APIContext } from 'astro';
import { sitePath } from '../lib/paths';

export function GET({ site }: APIContext) {
  const sitemap = new URL(sitePath('sitemap.xml'), site);
  return new Response(`User-agent: *\nAllow: /\nSitemap: ${sitemap.href}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
