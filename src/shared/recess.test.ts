import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractPeriodTemplateFromSchedules,
  generatePeriodScheduleFromRecess,
  resolveRecessSummary,
} from './recess';
import { ScheduleSlot, SchoolSettings } from './types';

test('generatePeriodScheduleFromRecess places main recess after chosen period and shifts following periods', () => {
  const rows = generatePeriodScheduleFromRecess({
    firstPeriodStartTime: '08:00',
    periodMinutes: 45,
    shortBreakMinutes: 5,
    recessAfterPeriod: 3,
    recessMinutes: 20,
    periodCount: 7,
  });

  assert.equal(rows.length, 7);
  assert.deepEqual(rows[2], {
    periodNumber: 3,
    startTime: '09:40',
    endTime: '10:25',
    breakMinutes: 20,
  });
  assert.deepEqual(rows[3], {
    periodNumber: 4,
    startTime: '10:45',
    endTime: '11:30',
    breakMinutes: 5,
  });
  assert.equal(rows[6].breakMinutes, 0);
});

test('extractPeriodTemplateFromSchedules preserves saved times and breaks from schedules', () => {
  const slots: ScheduleSlot[] = [
    {
      id: 'grade-4__الأحد__2',
      gradeId: 'grade-4',
      dayName: 'الأحد',
      periodNumber: 2,
      subjectId: 'math',
      teacher: 'أ. خالد',
      startTime: '08:45',
      endTime: '09:30',
      breakMinutes: 25,
      status: 'active',
    },
  ];
  const fakeSettings = {
    firstPeriodStartTime: '08:00',
    defaultPeriodMinutes: 45,
    defaultBreakMinutes: 5,
    recessAfterPeriod: 2,
    recessMinutes: 25,
  } as SchoolSettings;

  const extracted = extractPeriodTemplateFromSchedules(slots, fakeSettings);
  assert.equal(extracted[1].startTime, '08:45');
  assert.equal(extracted[1].endTime, '09:30');
  assert.equal(extracted[1].breakMinutes, 25);

  const summary = resolveRecessSummary(extracted, fakeSettings);
  assert.equal(summary.afterPeriod, 2);
  assert.equal(summary.startTime, '09:30');
  assert.equal(summary.endTime, '09:55');
  assert.equal(summary.durationMinutes, 25);
});
