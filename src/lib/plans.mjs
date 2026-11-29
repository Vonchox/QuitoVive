import { searchKey, todayInQuito, timeInQuito } from './dates.mjs';
import { placeHours } from './places.mjs';

const moods = {
  Música: 'Una salida con música',
  Escena: 'Teatro y paseo',
  Arte: 'Un día entre arte y ciudad',
  Cine: 'Cine y buena compañía',
  Talleres: 'Crear algo juntos',
  Patrimonio: 'Quito con otros ojos',
};

const center = 'Centro Histórico';
const venueZones = {
  'teatro nacional sucre': center,
  'teatro variedades': center,
  'teatro bolivar': center,
  'teatro capitol': center,
  'centro cultural metropolitano': center,
  'centro de arte contemporaneo': center,
  'museo de la ciudad': center,
  'museo del carmen alto': center,
  'museo interactivo de ciencia': 'Chimbacalle',
  'casa de la cultura ecuatoriana': 'El Ejido y La Mariscal',
  'teatro nacional casa de la cultura': 'El Ejido y La Mariscal',
  'museo nacional del ecuador': 'El Ejido y La Mariscal',
};

const minutes = value => Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5));
const clock = value => String(Math.floor(value / 60)).padStart(2, '0') + ':' + String(value % 60).padStart(2, '0');
const key = value => searchKey(value).replace(/[^a-z0-9]+/g, ' ').trim();

function venueKey(value) {
  return key(value).replace(/ ernesto alban$/, '').replace(/^teatro sucre$/, 'teatro nacional sucre');
}

function productionKey(event) {
  const { title, venue, productionId } = event.data;
  const name = key(title).replace(/^(primera|segunda|tercera|cuarta) funcion\s+/, '')
    .replace(/\s+(primera|segunda|tercera|cuarta) funcion$|\s+funcion (?:n(?:ro|umero)? )?\d+$/, '');
  return productionId ? 'production:' + productionId : 'title:' + name + '|' + venueKey(venue);
}

export function availablePlanTime(date, times, today = todayInQuito(), time = timeInQuito()) {
  if (date < today) return undefined;
  return [...times].sort().find(start => date > today || start >= time);
}

function prepareEvents(events, today, time) {
  return events.filter(event => event.data.status === 'scheduled').flatMap(event => {
    const { access, priceAmount, category, venue, zone, durationMinutes } = event.data;
    return event.data.sessions.flatMap(session => [...new Set(session.times)]
      .filter(start => availablePlanTime(session.date, [start], today, time))
      .map(time => ({
        event, date: session.date, time, kind: 'event', category,
        identity: productionKey(event),
        zone: zone ?? venueZones[venueKey(venue)],
        start: minutes(time), end: minutes(time) + (durationMinutes ?? 165),
        cost: access === 'free' ? 0 : access === 'paid' ? priceAmount : undefined,
      })));
  }).sort((a, b) => a.start - b.start);
}

function visitOptions(places, date, earliest) {
  return places.flatMap(place => {
    const hours = placeHours(place.data, date);
    if (!hours) return [];
    const { durationMinutes, admission, consumption, categories, zone } = place.data;
    const open = Math.max(minutes(hours.open), earliest, 9 * 60);
    const last = Math.min(minutes(hours.lastEntry ?? hours.close), minutes(hours.close) - durationMinutes, 19 * 60);
    const starts = [];
    for (let start = Math.ceil(open / 15) * 15; start <= last; start += 15) {
      starts.push({
        place, kind: 'place', category: categories[0], consumption, zone,
        identity: 'place:' + place.id, start, end: start + durationMinutes,
        time: clock(start), cost: hours.admission ?? admission,
      });
    }
    return starts;
  });
}

function fitsBetween(item, previous, next) {
  const transfer = (left, right) => left.zone && left.zone === right.zone ? 20 : 40;
  return (!previous || previous.end + transfer(previous, item) <= item.start)
    && (!next || item.end + transfer(item, next) <= next.start);
}

function insertVisit(items, visit) {
  if (items.some(item => item.identity === visit.identity || (item.kind === 'place' && item.category === visit.category))) return;
  const index = items.findIndex(item => item.start >= visit.start);
  const position = index < 0 ? items.length : index;
  if (fitsBetween(visit, items[position - 1], items[position])) {
    return [...items.slice(0, position), visit, ...items.slice(position)];
  }
}

function compareRoutes(a, b) {
  const freeTime = items => items.at(-1).end - items[0].start
    - items.reduce((sum, item) => sum + item.end - item.start, 0);
  const pending = items => items.filter(item => item.cost === undefined).length;
  return b.length - a.length || pending(a) - pending(b) || freeTime(a) - freeTime(b) || a[0].start - b[0].start;
}

function bestRoute(anchor, options, accepts) {
  let best;
  function tryVisits(items, from) {
    if (accepts(items) && (!best || compareRoutes(items, best) < 0)) best = items;
    if (items.length === 3) return;
    for (let index = from; index < options.length; index++) {
      const visit = options[index];
      const candidate = insertVisit(items, visit);
      if (candidate) tryVisits(candidate, index + 1);
    }
  }
  tryVisits(anchor, 0);
  return best;
}

function makeItinerary(items, date, dayEvents) {
  const event = items.find(item => item.kind === 'event');
  const zone = items.find(item => item.kind === 'place')?.zone;
  return {
    date,
    items: items.map((item, index) => ({
      ...item,
      alternatives: item.kind === 'event' ? dayEvents.filter(other => other.identity === item.identity
        && other.time !== item.time && fitsBetween(other, items[index - 1], items[index + 1]))
        .filter((other, index, options) => options.findIndex(option => option.time === other.time) === index) : [],
    })),
    title: zone ? (event ? moods[event.category] + ' · ' + zone : 'Paseo por ' + zone)
      : moods[event.category] ?? 'Una salida en Quito',
    times: [items[0].time],
    cost: items.some(item => item.cost === undefined) ? undefined : items.reduce((sum, item) => sum + item.cost, 0),
    consumption: items.some(item => item.consumption),
  };
}

export function makePlans(events, today = todayInQuito(), time = timeInQuito(), places = []) {
  const byDate = Map.groupBy(prepareEvents(events, today, time), item => item.date);
  if (places.length) {
    const date = new Date(today + 'T12:00:00Z');
    for (let offset = 0; offset < 14; offset++) {
      const day = date.toISOString().slice(0, 10);
      if (!byDate.has(day)) byDate.set(day, []);
      date.setUTCDate(date.getUTCDate() + 1);
    }
  }
  const plans = [];
  for (const [date, dayEvents] of byDate) {
    const optionsByZone = Map.groupBy(visitOptions(places, date, date === today ? minutes(time) : 0), visit => visit.zone);
    const routes = new Map();
    function add(items) {
      if (!items) return;
      const signature = JSON.stringify(items.map(item => item.kind === 'event' ? [item.identity, item.time] : item.identity));
      const previous = routes.get(signature);
      if (!previous || compareRoutes(items, previous) < 0) routes.set(signature, items);
    }

    for (const [index, anchor] of dayEvents.entries()) {
      const group = [anchor];
      for (const candidate of dayEvents.slice(index + 1)) {
        if (group.length === 3) break;
        if (!group.some(item => item.identity === candidate.identity) && fitsBetween(candidate, group.at(-1))) group.push(candidate);
      }
      add(group);
      if (group.length > 1) add([anchor]);
      const nearby = (optionsByZone.get(anchor.zone) ?? []).filter(visit => visit.end >= anchor.start - 300 && visit.start <= anchor.end + 180);
      for (const includeCafe of [false, true]) {
        add(bestRoute([anchor], nearby.filter(visit => includeCafe || !visit.consumption),
          items => items.length > 1 && items.some(item => item.consumption) === includeCafe));
      }
      if (anchor.cost === 0) add(bestRoute([anchor], nearby.filter(visit => visit.cost === 0 && !visit.consumption),
        items => items.length > 1));
    }

    for (const options of optionsByZone.values()) {
      for (const start of [9 * 60 + 30, 13 * 60]) {
        const window = options.filter(visit => visit.start >= start && visit.start <= start + 180);
        for (const includeCafe of [false, true]) {
          add(bestRoute([], window.filter(visit => includeCafe || !visit.consumption),
            items => items.length >= 2 && items.some(item => item.consumption) === includeCafe));
        }
        add(bestRoute([], window.filter(visit => visit.cost === 0 && !visit.consumption), items => items.length >= 2));
      }
    }
    const hasEvent = items => items.some(item => item.kind === 'event');
    plans.push(...[...routes.values()].sort((a, b) => Number(hasEvent(b)) - Number(hasEvent(a)) || compareRoutes(a, b))
      .map(items => makeItinerary(items, date, dayEvents)));
  }
  return plans.sort((a, b) => a.date.localeCompare(b.date));
}

export function planFits(cost, extras, people, budget, consumption = false) {
  return cost !== undefined && (!consumption || extras > 0) && (cost + extras) * people <= budget;
}
