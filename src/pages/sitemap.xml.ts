import type { APIContext } from 'astro';
import { todayInQuito } from '../lib/dates.mjs';
import { planCatalog } from '../lib/plan-catalog';
import { placeCategories } from '../lib/places.mjs';
import { sitePath } from '../lib/paths';

export async function GET({ site }: APIContext) {
  const { guides, events } = await planCatalog();
  const today = todayInQuito();
  const routes = ['', 'agenda/', 'explorar/', 'planes/', 'fuentes/',
    ...Object.keys(placeCategories).map(category => `explorar/${category}/`),
    ...guides.filter(guide => guide.show).map(guide => `planes/guia/${guide.id}/`),
    ...events.filter(event => event.data.status === 'scheduled' && event.data.sessions.some(session => session.date >= today))
      .map(event => `agenda/${event.id}/`),
  ];
  const entries = routes.map(route => `<url><loc>${new URL(sitePath(route), site).href.replaceAll('&', '&amp;')}</loc></url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
