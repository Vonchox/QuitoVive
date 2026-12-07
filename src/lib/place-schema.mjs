import { z } from 'astro/zod';

const hour = z.iso.time({ precision: -1 });
const window = z.object({ open: hour, close: hour, lastEntry: hour.optional() })
  .refine(({ open, close, lastEntry }) => open < close
    && (!lastEntry || (open <= lastEntry && lastEntry <= close)), 'Horario de visita inválido');

export const placeSchema = z.object({
  title: z.string().min(1),
  categories: z.array(z.enum(['museos', 'cafeterias', 'librerias', 'bibliotecas', 'turismo'])).min(1),
  summary: z.string().min(1),
  zone: z.string().min(1),
  address: z.string().min(1),
  durationMinutes: z.number().int().positive(),
  hours: z.partialRecord(z.enum(['0', '1', '2', '3', '4', '5', '6']), window).optional(),
  exceptions: z.record(z.iso.date(), window.safeExtend({ admission: z.number().nonnegative().optional() }).nullable()).optional(),
  admission: z.number().nonnegative().optional(),
  consumption: z.boolean().optional(),
  note: z.string().optional(),
  image: z.object({
    url: z.url().refine(url => url.startsWith('https://')),
    alt: z.string().min(1),
    caption: z.string().optional(),
    credit: z.string().min(1),
    license: z.string().min(1),
    licenseUrl: z.url().refine(url => url.startsWith('https://')),
    sourceUrl: z.url().refine(url => url.startsWith('https://')),
  }).optional(),
  source: z.object({
    url: z.url().refine(url => url.startsWith('https://')),
    checked: z.iso.date(),
  }),
  visit: z.object({
    highlights: z.array(z.string().min(1)).min(1),
    directions: z.string().min(1),
    origin: z.string().min(1).optional(),
    mode: z.enum(['walking', 'transit', 'driving']).optional(),
    hoursNote: z.string().min(1).optional(),
    priceNote: z.string().min(1).optional(),
    sources: z.array(z.object({ label: z.string().min(1), url: z.url().refine(url => url.startsWith('https://')) })).optional(),
  }).optional(),
});
