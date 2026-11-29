import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMuseumHours } from '../scripts/museum-hours.mjs';

const block = rows => '<h2 class="fmc-mhero__label">Horario de atención</h2><div class="fmc-mhero__detail">' + rows + '</div>';

test('reads museum hours without treating a holiday as a regular weekday', () => {
  const hours = parseMuseumHours(block(`
    <p><strong>Miércoles a viernes</strong>8h00 a 16h00 · último ingreso 15h00</p>
    <p><strong>Fines de semana y feriados</strong>09h00 a 17h00 · último ingreso 16h00</p>
  `));
  assert.deepEqual(Object.keys(hours), ['0', '3', '4', '5', '6']);
  assert.deepEqual(hours[3], { open: '08:00', close: '16:00', lastEntry: '15:00' });
  assert.deepEqual(hours[6], { open: '09:00', close: '17:00', lastEntry: '16:00' });
});

test('the parser rejects changed or ambiguous hours for editorial review', () => {
  assert.throws(() => parseMuseumHours(block('<p><strong>Martes</strong>Consulte antes de ir</p>')), /Horario sin reconocer/);
  assert.throws(() => parseMuseumHours('<p>Horario</p>'), /Cambió el formato/);
});
