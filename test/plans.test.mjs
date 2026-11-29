import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makePlans, planFits } from '../src/lib/plans.mjs';
import { placeHours } from '../src/lib/places.mjs';

const date = '2026-11-28';
const event = (id, title, time, overrides = {}) => ({
  id,
  data: { title, venue: 'Teatro Nacional Sucre', category: 'Escena', status: 'scheduled',
    access: 'free', durationMinutes: 90, sessions: [{ date, times: [time] }], ...overrides },
});
const place = (id, category, open, close, overrides = {}) => ({
  id,
  data: { categories: [category], zone: 'Centro Histórico', durationMinutes: 45, admission: 0,
    hours: { 6: { open, close } }, ...overrides },
});

test('functions of the same production never occupy two stops', () => {
  const events = [
    event('a1', 'La obra', '11:00'),
    event('a2', 'La obra: segunda función', '15:00', { venue: 'Teatro Sucre' }),
    event('b1', 'Otra obra', '18:00'),
  ];
  const plans = makePlans(events, date, '00:00');
  assert.ok(plans.some(plan => plan.items.map(item => item.event.id).join() === 'a1,b1'));
  for (const plan of plans) {
    assert.ok(plan.items.filter(item => ['a1', 'a2'].includes(item.event.id)).length <= 1);
  }
  const twoStops = plans.find(plan => plan.items.map(item => item.event.id).join() === 'a1,b1');
  assert.equal(twoStops.items[0].alternatives[0].event.id, 'a2');
});

test('the two Coro Vozandes functions survive in separate plans', () => {
  const entries = JSON.parse(readFileSync(new URL('../src/content/events.json', import.meta.url), 'utf8'));
  const events = entries.filter(event => event.title === 'Coro Vozandes 2026: Voces y Recuerdos')
    .map(({ id, ...data }) => ({ id, data }));
  const plans = makePlans(events, date, '00:00').filter(plan => plan.date === date);
  assert.deepEqual([...new Set(plans.flatMap(plan => plan.items.map(item => item.time)))], ['15:00', '18:00']);
  assert.ok(plans.every(plan => plan.items.length === 1));
});

test('mixed plans fit visits around a function and check closing, last entry and zone', () => {
  const events = [event('a1', 'Una obra', '11:00'), event('a2', 'Una obra', '15:00')];
  const places = [
    place('museum', 'museos', '12:00', '14:00'),
    place('cafe', 'cafeterias', '17:00', '19:00', { consumption: true }),
    place('far', 'turismo', '09:00', '19:00', { zone: 'Otra zona' }),
    place('closed', 'bibliotecas', '09:00', '19:00', { exceptions: { [date]: null } }),
    place('last-entry', 'librerias', '12:30', '18:00', {
      hours: { 6: { open: '12:30', close: '18:00', lastEntry: '12:30' } },
    }),
    place('too-short', 'turismo', '14:15', '14:30'),
  ];
  const plans = makePlans(events, date, '00:00', places).filter(plan => plan.date === date);
  const mixed = plans.find(plan => plan.items.map(item => (item.event ?? item.place).id).join() === 'museum,a2,cafe');
  assert.ok(mixed);
  assert.deepEqual(mixed.items[1].alternatives, []);
  assert.ok(plans.filter(plan => plan.items.some(item => item.event)).every(plan =>
    plan.items.every(item => !['far', 'closed', 'too-short'].includes(item.place?.id))));
  assert.ok(plans.flatMap(plan => plan.items).filter(item => item.place?.id === 'last-entry')
    .every(item => item.time === '12:30'));
  assert.equal(planFits(mixed.cost, 0, 2, 20, mixed.consumption), false);
  assert.equal(planFits(mixed.cost, 5, 2, 20, mixed.consumption), true);
});

test('places still produce a route on a day without events and respect special admission', () => {
  const museum = place('museum', 'museos', '09:00', '18:00', {
    admission: 4, exceptions: { [date]: { open: '10:00', close: '18:00', admission: 0 } },
  });
  const plans = makePlans([], date, '00:00', [museum, place('park', 'turismo', '09:00', '18:00')]);
  assert.deepEqual(placeHours(museum.data, date), { open: '10:00', close: '18:00', admission: 0 });
  assert.ok(plans.some(plan => plan.date === date && plan.items.length === 2 && plan.cost === 0));
});
