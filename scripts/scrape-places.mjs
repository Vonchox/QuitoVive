import { readFile } from 'node:fs/promises';
import { isDeepStrictEqual } from 'node:util';
import { sourceFetcher } from './fetch-source.mjs';
import { parseMuseumHours } from './museum-hours.mjs';

const places = JSON.parse(await readFile(new URL('../src/content/places.json', import.meta.url), 'utf8'));
const museums = places.filter(place => place.categories.includes('museos')
  && new URL(place.source.url).hostname === 'fundacionmuseosquito.gob.ec');
const get = sourceFetcher();
let checked = 0;

for (const museum of museums) {
  try {
    const hours = parseMuseumHours(await get(museum.source.url));
    checked++;
    if (isDeepStrictEqual(hours, museum.hours)) console.log(museum.title + ' · horario confirmado.');
    else console.log(museum.title + ' · cambio por revisar\n' + JSON.stringify({ id: museum.id, hours }, null, 2));
  } catch (error) {
    console.error(museum.title + ' · ' + error.message);
  }
}

if (checked !== museums.length || !checked) process.exitCode = 1;
