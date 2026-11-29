import { load } from 'cheerio';
import { searchKey } from '../src/lib/dates.mjs';

const week = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

function parseDays(label) {
  const parts = searchKey(label).replace(/\b(?:sabados|domingos)\b/g, day => day.slice(0, -1)).split(/\s+y\s+|\s*,\s*/);
  const days = parts.flatMap(part => {
    if (part === 'feriados') return [];
    if (part === 'fines de semana') return [6, 0];
    const [from, to = from] = part.split(' a ');
    const first = week.indexOf(from);
    const last = week.indexOf(to);
    if (first < 0 || last < first) throw new Error('Días sin reconocer: ' + label);
    return week.slice(first, last + 1).map((_, index) => (first + index + 1) % 7);
  });
  return days;
}

export function parseMuseumHours(html) {
  const $ = load(html);
  const heading = $('h2.fmc-mhero__label').filter((_, element) =>
    searchKey($(element).text().trim()) === 'horario de atencion');
  const rows = heading.next('.fmc-mhero__detail').children('p');
  if (heading.length !== 1 || !rows.length) throw new Error('Cambió el formato del horario.');
  const hours = {};
  for (const row of rows.toArray()) {
    const element = $(row).clone();
    const label = element.children('strong').text().trim();
    element.children('strong').remove();
    const text = searchKey(element.text().trim()).replace(/\s+/g, ' ');
    const match = text.match(/^(\d{1,2}[h:]\d{2}) a (\d{1,2}[h:]\d{2})(?:\s*·\s*ultimo ingreso (\d{1,2}[h:]\d{2}))?$/);
    if (!label || !match) throw new Error('Horario sin reconocer: ' + label + ' ' + text);
    const [open, close, lastEntry] = match.slice(1).map(time => time?.replace('h', ':').padStart(5, '0'));
    if (![open, close, ...(lastEntry ? [lastEntry] : [])].every(time => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time))
      || open >= close || (lastEntry && (lastEntry < open || lastEntry > close))) throw new Error('Franja inválida: ' + text);
    for (const day of parseDays(label)) {
      if (hours[day]) throw new Error('Día repetido en la fuente: ' + label);
      hours[day] = lastEntry ? { open, close, lastEntry } : { open, close };
    }
  }
  if (!Object.keys(hours).length) throw new Error('La ficha no contiene días semanales.');
  return hours;
}
