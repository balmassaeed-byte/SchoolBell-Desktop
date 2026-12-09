import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANALOG_CLOCK_STYLES,
  DIGITAL_CLOCK_STYLES,
  getAnalogClockAngles,
  getNextAnalogClockStyle,
  getNextDigitalClockStyle,
  resolveAnalogClockStyle,
  resolveClockDisplayMode,
  resolveDigitalClockStyle,
} from './clocks';

test('clock mode and style resolvers normalize unknown values to safe defaults', () => {
  assert.equal(resolveClockDisplayMode('analog'), 'analog');
  assert.equal(resolveClockDisplayMode('digital'), 'digital');
  assert.equal(resolveClockDisplayMode('invalid'), 'digital');

  assert.equal(resolveDigitalClockStyle('led_matrix'), 'led_matrix');
  assert.equal(resolveDigitalClockStyle('unknown'), 'royal_classic');

  assert.equal(resolveAnalogClockStyle('pearl_classic'), 'pearl_classic');
  assert.equal(resolveAnalogClockStyle('unknown'), 'royal_roman');
});

test('clock style cyclers rotate cleanly through all available digital and analog styles', () => {
  assert.equal(DIGITAL_CLOCK_STYLES.length, 4);
  assert.equal(ANALOG_CLOCK_STYLES.length, 4);

  let d = resolveDigitalClockStyle();
  const seenD = new Set<string>([d]);
  for (let i = 0; i < DIGITAL_CLOCK_STYLES.length - 1; i++) {
    d = getNextDigitalClockStyle(d);
    seenD.add(d);
  }
  assert.equal(seenD.size, DIGITAL_CLOCK_STYLES.length);
  assert.equal(getNextDigitalClockStyle(d), 'royal_classic');

  let a = resolveAnalogClockStyle();
  const seenA = new Set<string>([a]);
  for (let i = 0; i < ANALOG_CLOCK_STYLES.length - 1; i++) {
    a = getNextAnalogClockStyle(a);
    seenA.add(a);
  }
  assert.equal(seenA.size, ANALOG_CLOCK_STYLES.length);
  assert.equal(getNextAnalogClockStyle(a), 'royal_roman');
});

test('getAnalogClockAngles returns exact clock hand degrees for key times', () => {
  const noon = getAnalogClockAngles(new Date('2026-12-09T12:00:00'));
  assert.deepEqual(noon, { hourDeg: 0, minuteDeg: 0, secondDeg: 0 });

  const threeFifteen = getAnalogClockAngles(new Date('2026-12-09T15:15:30'));
  assert.equal(threeFifteen.secondDeg, 180);
  assert.equal(threeFifteen.minuteDeg, 93);
  assert.equal(Math.round(threeFifteen.hourDeg * 100) / 100, 97.75);

  const sixThirty = getAnalogClockAngles(new Date('2026-12-09T06:30:00'));
  assert.equal(sixThirty.hourDeg, 195);
  assert.equal(sixThirty.minuteDeg, 180);
  assert.equal(sixThirty.secondDeg, 0);
});
