import type { APIContext } from 'astro';
import { placeList } from '../lib/catalog';
import { todayInQuito } from '../lib/dates.mjs';
import { planCatalog } from '../lib/plan-catalog';
import { placeCategories } from '../lib/places.mjs';
import { placePath, sitePath } from '../lib/paths';

export async function GET({ site }: APIContext) {
  const [{ guides, events }, places] = await Promise.all([planCatalog(), placeList()]);
  const today = todayInQuito();
  const routes = ['', 'agenda/', 'explorar/', 'planes/', 'fuentes/',
    ...Object.keys(placeCategories).map(category => `explorar/${category}/`),
    ...guides.filter(guide => guide.show).map(guide => `planes/guia/${guide.id}/`),
    ...events.filter(event => event.data.status === 'scheduled' && event.data.sessions.some(session => session.date >= today))
      .map(event => `agenda/${event.id}/`),
  ];
  const paths = [...routes.map(sitePath), ...places.map(place => placePath(place.id))];
  const entries = paths.map(path => `<url><loc>${new URL(path, site).href.replaceAll('&', '&amp;')}</loc></url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
