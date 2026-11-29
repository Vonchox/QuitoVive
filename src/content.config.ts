import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { eventSchema } from './lib/event-schema.mjs';
import { placeSchema } from './lib/place-schema.mjs';

const events = defineCollection({
  loader: file('src/content/events.json'),
  schema: eventSchema,
});

const places = defineCollection({
  loader: file('src/content/places.json'),
  schema: placeSchema,
});

export const collections = { events, places };
