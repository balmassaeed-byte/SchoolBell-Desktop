import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeSchoolState,
  detectBellTrigger,
  formatClockParts,
  formatSecondsMMSS,
} from './scheduler';
import { DEFAULT_SUBJECTS, GRADES } from './subjects';
import { ScheduleSlot, SchoolSettings } from './types';

const TEST_SETTINGS: SchoolSettings = {
  schoolName: 'مدرسة الحميدية الثانوية للبنين',
  motto: 'بالعلم نرتقي ... وبالقيم نتميز',
  principalName: 'أحمد هلال الشبار',
  backgroundUrl: '',
  defaultPeriodMinutes: 45,
  defaultBreakMinutes: 5,
  schoolDays: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'],
  volume: 80,
  autoBellEnabled: true,
  bellPaused: false,
  bellAnimationEnabled: true,
  hourglassAnimationEnabled: true,
  animationSpeed: 1,
  glowIntensity: 1,
  clock24h: true,
  launchWithWindows: false,
  soundProfiles: {
    period_start: { bellType: 'classic_brass' },
    period_end: { bellType: 'double_school_bell' },
    break_start: { bellType: 'westminster_chime' },
    break_end: { bellType: 'classic_brass' },
  },
};

function makeSundaySlots(): ScheduleSlot[] {
  // Period 1: 08:00 - 08:45, Period 2: 08:50 - 09:35 (5-min break in between)
  const slots: ScheduleSlot[] = [];
  const subjIds = ['math', 'science', 'english', 'physics', 'chemistry', 'biology', 'history', 'geography', 'cs'];
  GRADES.forEach((g, idx) => {
    slots.push({
      id: `sun-${g.id}-1`,
      gradeId: g.id,
      dayName: 'الأحد',
      periodNumber: 1,
      subjectId: subjIds[idx],
      teacher: 'أ. معلم',
      startTime: '08:00',
      endTime: '08:45',
      breakMinutes: 5,
      status: 'active',
    });
    slots.push({
      id: `sun-${g.id}-2`,
      gradeId: g.id,
      dayName: 'الأحد',
      periodNumber: 2,
      subjectId: subjIds[(idx + 1) % subjIds.length],
      teacher: 'أ. معلم 2',
      startTime: '08:50',
      endTime: '09:35',
      breakMinutes: 5,
      status: 'active',
    });
  });
  return slots;
}

test('formatClockParts enforces strict HH MM SS ordering', () => {
  const d = new Date('2026-12-06T10:24:37');
  const parts = formatClockParts(d, true);
  assert.deepEqual(parts, { hh: '10', mm: '24', ss: '37' });
});

test('period countdown computes exact remaining time mid-period regardless of launch time', () => {
  const slots = makeSundaySlots();

  // 2026-12-06 is Sunday (الأحد)
  const at0800 = computeSchoolState(new Date('2026-12-06T08:00:00'), slots, DEFAULT_SUBJECTS, TEST_SETTINGS);
  assert.equal(at0800.phase, 'in_period');
  assert.equal(formatSecondsMMSS(at0800.periodRemainingSeconds), '45:00');
  assert.equal(at0800.periodEndingSoon, false);

  const at0810 = computeSchoolState(new Date('2026-12-06T08:10:00'), slots, DEFAULT_SUBJECTS, TEST_SETTINGS);
  assert.equal(formatSecondsMMSS(at0810.periodRemainingSeconds), '35:00');

  const at0820 = computeSchoolState(new Date('2026-12-06T08:20:00'), slots, DEFAULT_SUBJECTS, TEST_SETTINGS);
  assert.equal(formatSecondsMMSS(at0820.periodRemainingSeconds), '25:00');

  const at0840 = computeSchoolState(new Date('2026-12-06T08:40:00'), slots, DEFAULT_SUBJECTS, TEST_SETTINGS);
  assert.equal(formatSecondsMMSS(at0840.periodRemainingSeconds), '05:00');
  assert.equal(at0840.periodEndingSoon, true);
});

test('5-minute break is tracked independently and does not count inside period duration', () => {
  const slots = makeSundaySlots();
  const at0845 = computeSchoolState(new Date('2026-12-06T08:45:00'), slots, DEFAULT_SUBJECTS, TEST_SETTINGS);
  assert.equal(at0845.phase, 'in_break');
  assert.equal(at0845.isBreakActive, true);
  assert.equal(formatSecondsMMSS(at0845.breakRemainingSeconds), '05:00');
  assert.equal(formatSecondsMMSS(at0845.periodRemainingSeconds), '00:00');

  const at084730 = computeSchoolState(new Date('2026-12-06T08:47:30'), slots, DEFAULT_SUBJECTS, TEST_SETTINGS);
  assert.equal(formatSecondsMMSS(at084730.breakRemainingSeconds), '02:30');
  assert.equal(at084730.nextPeriodNumber, 2);

  // Transitions automatically to Period 2 at 08:50:00
  const at0850 = computeSchoolState(new Date('2026-12-06T08:50:00'), slots, DEFAULT_SUBJECTS, TEST_SETTINGS);
  assert.equal(at0850.phase, 'in_period');
  assert.equal(at0850.currentPeriodNumber, 2);
  assert.equal(at0850.isBreakActive, false);
  assert.equal(formatSecondsMMSS(at0850.periodRemainingSeconds), '45:00');
});

test('each of the 9 grade cards displays its own distinct scheduled subject', () => {
  const slots = makeSundaySlots();
  const state = computeSchoolState(new Date('2026-12-06T08:15:00'), slots, DEFAULT_SUBJECTS, TEST_SETTINGS);
  assert.equal(state.gradeCards.length, 9);
  assert.equal(state.gradeCards[0].grade.name, 'الصف الرابع');
  assert.equal(state.gradeCards[0].subject.name, 'الرياضيات');
  assert.equal(state.gradeCards[8].grade.name, 'الصف الثاني عشر');
  assert.equal(state.gradeCards[8].subject.name, 'الحاسوب');
});

test('detectBellTrigger fires once at exact boundary and respects pause', () => {
  const slots = makeSundaySlots();
  const prev = new Date('2026-12-06T07:59:59');
  const curr = new Date('2026-12-06T08:00:00');
  const evt = detectBellTrigger(prev, curr, slots, TEST_SETTINGS);
  assert.ok(evt);
  assert.equal(evt.eventType, 'period_start');
  assert.equal(evt.periodNumber, 1);
  assert.equal(evt.dedupKey, '2026-12-06|period_start|1');

  const breakEvt = detectBellTrigger(
    new Date('2026-12-06T08:44:59'),
    new Date('2026-12-06T08:45:00'),
    slots,
    TEST_SETTINGS
  );
  assert.ok(breakEvt);
  assert.equal(breakEvt.eventType, 'break_start');

  const paused = detectBellTrigger(prev, curr, slots, {
    ...TEST_SETTINGS,
    bellPaused: true,
  });
  assert.equal(paused, null);
});

test('isMainRecess is false for 5-minute breaks and true only during actual extended recess time', () => {
  const slots = makeSundaySlots();
  // Override period 1 break in slot to 5 min even if recessAfterPeriod=1 -> still 5-min break, NOT recess
  const break5Min = computeSchoolState(new Date('2026-12-06T08:46:00'), slots, DEFAULT_SUBJECTS, {
    ...TEST_SETTINGS,
    recessAfterPeriod: 1,
    recessMinutes: 15,
  });
  assert.equal(break5Min.isBreakActive, true);
  assert.equal(break5Min.isMainRecess, false);

  // When period 1 has an actual 15-minute recess window (08:45 - 09:00), isMainRecess becomes true
  const recessSlots = slots.map((s) =>
    s.periodNumber === 1
      ? { ...s, breakMinutes: 15 }
      : { ...s, startTime: '09:00', endTime: '09:45' }
  );
  const inActualRecess = computeSchoolState(
    new Date('2026-12-06T08:50:00'),
    recessSlots,
    DEFAULT_SUBJECTS,
    {
      ...TEST_SETTINGS,
      recessAfterPeriod: 1,
      recessMinutes: 15,
    }
  );
  assert.equal(inActualRecess.isBreakActive, true);
  assert.equal(inActualRecess.isMainRecess, true);
  assert.equal(formatSecondsMMSS(inActualRecess.breakRemainingSeconds), '10:00');
});
