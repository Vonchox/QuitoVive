export const placeCategories = {
  museos: 'Museos',
  cafeterias: 'Cafeterías',
  librerias: 'Librerías',
  bibliotecas: 'Bibliotecas',
  turismo: 'Lugares turísticos',
};

export const placeLabels = {
  museos: 'Museo',
  cafeterias: 'Cafetería',
  librerias: 'Librería',
  bibliotecas: 'Biblioteca',
  turismo: 'Paseo',
};

const placeArt = { museos: 'Arte', cafeterias: 'Talleres', librerias: 'Cine', bibliotecas: 'Cine', turismo: 'Patrimonio' };

export function placeVisual(data) {
  return { category: placeArt[data.categories[0]], image: data.image };
}

export function mapLink(location) {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(location + ', Quito, Ecuador');
}

export function directionsLink(destination, origin, mode, waypoints = []) {
  const inQuito = location => `${location}, Quito, Ecuador`;
  const params = new URLSearchParams({ api: '1', destination: inQuito(destination) });
  if (origin) params.set('origin', inQuito(origin));
  if (mode) params.set('travelmode', mode);
  if (waypoints.length) params.set('waypoints', waypoints.map(inQuito).join('|'));
  return `https://www.google.com/maps/dir/?${params}`;
}

export function mapCategoryLink(category) {
  const query = category ? placeCategories[category] + ' en Quito, Ecuador' : 'lugares turísticos, librerías y cafeterías en Quito, Ecuador';
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);
}

export function placeHours(data, date) {
  if (Object.hasOwn(data.exceptions ?? {}, date)) return data.exceptions[date];
  return data.hours?.[new Date(date + 'T12:00:00Z').getUTCDay()];
}

export function weeklyHours(data) {
  const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const groups = new Map();
  for (const day of [1, 2, 3, 4, 5, 6, 0]) {
    const hours = data.hours?.[day];
    if (!hours) continue;
    const label = hours.open + '–' + hours.close + (hours.lastEntry ? ' · último ingreso ' + hours.lastEntry : '');
    groups.set(label, [...(groups.get(label) ?? []), days[day]]);
  }
  return [...groups].map(([hours, names]) => names.join(', ') + ' · ' + hours);
}
