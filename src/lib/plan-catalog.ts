import { createHash } from 'node:crypto';
import { eventList, placeList } from './catalog';
import { todayInQuito, timeInQuito } from './dates.mjs';
import { guides } from './guides';
import { makePlans } from './plans.mjs';
import { placeLabels, placeVisual } from './places.mjs';
import { placePath, sitePath } from './paths';

async function loadPlans() {
  const [events, places] = await Promise.all([eventList(), placeList()]);
  const today = todayInQuito();
  const time = timeInQuito();
  const plans = makePlans(events, today, time, places).map(plan => {
    const items = plan.items.map(item => {
      const { event, place } = item;
      const title = event?.data.title ?? place.data.title;
      const address = event?.data.venue ?? place.data.address;
      return {
        ...item,
        title,
        address,
        query: event ? address : `${title}, ${address}`,
        label: event?.data.category ?? placeLabels[item.category],
        visual: event?.data ?? placeVisual(place.data),
        href: event ? sitePath(`agenda/${event.id}/`) : placePath(place.id),
      };
    });
    const route = items.map(item => [item.event?.id ?? item.place.id, item.time]);
    const hash = createHash('sha256').update(JSON.stringify(route)).digest('hex').slice(0, 12);
    const id = `${plan.date}-${hash}`;
    return {
      ...plan,
      id,
      items,
      href: sitePath(`planes/itinerario/${id}/`),
      types: [...new Set(items.flatMap(item => item.event ? ['eventos'] : item.place.data.categories))],
      zones: [...new Set(items.map(item => item.zone).filter(Boolean))],
    };
  });

  const pilotGuides = guides.map(guide => {
    const event = events.find(event => event.id === guide.eventId);
    const cover = places.find(place => place.id === guide.cover);
    const show = !guide.date || (guide.date >= today && event?.data.status === 'scheduled'
      && event.data.sessions.some(session => session.date === guide.date));
    return { ...guide, event, show, visual: event?.data ?? (cover ? placeVisual(cover.data) : { category: 'Patrimonio' }) };
  });

  return { events, plans, guides: pilotGuides };
}

export type SuggestedPlan = Awaited<ReturnType<typeof loadPlans>>['plans'][number];
export type PublishedGuide = Awaited<ReturnType<typeof loadPlans>>['guides'][number];

let catalog: ReturnType<typeof loadPlans> | undefined;
export function planCatalog() {
  return catalog ??= loadPlans();
}
