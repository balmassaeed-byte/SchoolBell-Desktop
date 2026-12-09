import {
  clampRecessAfterPeriod,
  extractPeriodTemplateFromSchedules,
  resolveRecessSummary,
} from './recess';
import { GRADES } from './subjects';
import {
  ArabicDayName,
  BellTriggerEvent,
  GradeCurrentCardState,
  ScheduleSlot,
  SchoolPhase,
  SchoolRuntimeState,
  SchoolSettings,
  SubjectDefinition,
} from './types';

const JS_DAY_TO_ARABIC: ArabicDayName[] = [
  'الأحد',
  'الاثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
];

export function getArabicDayName(date: Date): ArabicDayName {
  return JS_DAY_TO_ARABIC[date.getDay()];
}

export function parseTimeToSeconds(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 3600 + m * 60;
}

export function formatSecondsMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatClockParts(date: Date, use24Hour = true): {
  hh: string;
  mm: string;
  ss: string;
} {
  const hoursRaw = date.getHours();
  const hours = use24Hour ? hoursRaw : hoursRaw % 12 || 12;
  return {
    hh: String(hours).padStart(2, '0'),
    mm: String(date.getMinutes()).padStart(2, '0'),
    ss: String(date.getSeconds()).padStart(2, '0'),
  };
}

export function formatArabicDate(date: Date): string {
  const dayName = getArabicDayName(date);
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  return `${dayName} ${day} / ${month} / ${year}`;
}

export interface TimeWindow {
  periodNumber: number;
  startSec: number;
  endSec: number;
  breakEndSec: number;
  startTime: string;
  endTime: string;
  breakMinutes: number;
}

/**
 * Derive ordered daily period time windows for a given day from the saved schedule slots.
 */
export function buildDailyTimeWindows(
  daySlots: ScheduleSlot[],
  defaultBreakMinutes: number
): TimeWindow[] {
  const byPeriod = new Map<number, ScheduleSlot>();
  const activeSlots = daySlots.filter((s) => s.status !== 'cancelled');
  for (const slot of activeSlots) {
    if (!byPeriod.has(slot.periodNumber)) {
      byPeriod.set(slot.periodNumber, slot);
    }
  }

  const ordered = Array.from(byPeriod.values()).sort(
    (a, b) => a.periodNumber - b.periodNumber
  );

  return ordered.map((slot, index) => {
    const startSec = parseTimeToSeconds(slot.startTime);
    const endSec = parseTimeToSeconds(slot.endTime);
    const nextSlot = ordered[index + 1];
    const configuredBreakMin =
      Number.isFinite(slot.breakMinutes) && slot.breakMinutes >= 0
        ? slot.breakMinutes
        : defaultBreakMinutes;
    let breakEndSec = endSec + configuredBreakMin * 60;
    if (nextSlot) {
      const nextStartSec = parseTimeToSeconds(nextSlot.startTime);
      // Break cannot overshoot the start of the next period
      if (nextStartSec >= endSec) {
        breakEndSec = Math.min(breakEndSec, nextStartSec);
      }
    } else {
      // No break after the final period of the day
      breakEndSec = endSec;
    }

    return {
      periodNumber: slot.periodNumber,
      startSec,
      endSec,
      breakEndSec,
      startTime: slot.startTime,
      endTime: slot.endTime,
      breakMinutes: Math.max(0, Math.round((breakEndSec - endSec) / 60)),
    };
  });
}

const FALLBACK_SUBJECT: SubjectDefinition = {
  id: 'unscheduled',
  name: 'فراغ / نشاط',
  iconKey: 'arabic',
  colorTheme: 'blue',
};

interface CachedDayIndex {
  daySlots: ScheduleSlot[];
  windows: TimeWindow[];
  slotByGradePeriod: Map<string, ScheduleSlot>;
  recessSummaryLabel: string;
  gradeCardsCache: Map<string, WeakMap<SubjectDefinition[], GradeCurrentCardState[]>>;
}

const scheduleIndexCache = new WeakMap<
  ScheduleSlot[],
  Map<string, CachedDayIndex>
>();

function getCachedDayIndex(
  schedules: ScheduleSlot[],
  settings: SchoolSettings,
  displayDay: ArabicDayName
): CachedDayIndex {
  let byKey = scheduleIndexCache.get(schedules);
  if (!byKey) {
    byKey = new Map();
    scheduleIndexCache.set(schedules, byKey);
  }

  const cacheKey = `${displayDay}|${settings.defaultBreakMinutes}|${settings.defaultPeriodMinutes}|${settings.firstPeriodStartTime}|${settings.recessAfterPeriod}|${settings.recessMinutes}`;
  const existing = byKey.get(cacheKey);
  if (existing) {
    return existing;
  }

  const daySlots = schedules.filter((s) => s.dayName === displayDay);
  const windows = buildDailyTimeWindows(daySlots, settings.defaultBreakMinutes);
  const slotByGradePeriod = new Map<string, ScheduleSlot>();
  for (const s of daySlots) {
    slotByGradePeriod.set(`${s.gradeId}|${s.periodNumber}`, s);
  }

  const periodTemplate = extractPeriodTemplateFromSchedules(daySlots, settings);
  const recessInfo = resolveRecessSummary(periodTemplate, settings);
  const recessSummaryLabel = `الفرصة: بعد ح${recessInfo.afterPeriod} (${recessInfo.startTime} - ${recessInfo.endTime} • ${recessInfo.durationMinutes} د)`;

  const created: CachedDayIndex = {
    daySlots,
    windows,
    slotByGradePeriod,
    recessSummaryLabel,
    gradeCardsCache: new Map(),
  };
  byKey.set(cacheKey, created);
  return created;
}

const subjectLookupCache = new WeakMap<
  SubjectDefinition[],
  Map<string, SubjectDefinition>
>();

function getSubjectMap(
  subjects: SubjectDefinition[]
): Map<string, SubjectDefinition> {
  let map = subjectLookupCache.get(subjects);
  if (!map) {
    map = new Map(subjects.map((s) => [s.id, s]));
    subjectLookupCache.set(subjects, map);
  }
  return map;
}

function getCachedGradeCards(
  dayIndex: CachedDayIndex,
  subjects: SubjectDefinition[],
  cardPeriodNumber: number,
  phase: SchoolPhase
): GradeCurrentCardState[] {
  const cardKey = `${cardPeriodNumber}|${phase}`;
  let bySubjects = dayIndex.gradeCardsCache.get(cardKey);
  if (!bySubjects) {
    bySubjects = new WeakMap();
    dayIndex.gradeCardsCache.set(cardKey, bySubjects);
  }
  const cached = bySubjects.get(subjects);
  if (cached) {
    return cached;
  }

  const subjectMap = getSubjectMap(subjects);
  const cards: GradeCurrentCardState[] = GRADES.map((grade) => {
    const slot =
      dayIndex.slotByGradePeriod.get(`${grade.id}|${cardPeriodNumber}`) ?? null;

    const subject =
      (slot && subjectMap.get(slot.subjectId)) ||
      subjects[grade.order % subjects.length] ||
      FALLBACK_SUBJECT;

    return {
      grade,
      subject,
      teacher: slot?.teacher || 'غير محدد',
      periodNumber: slot?.periodNumber ?? cardPeriodNumber,
      statusLabel:
        phase === 'in_period'
          ? `الحصة ${cardPeriodNumber}`
          : phase === 'in_break'
            ? `الحصة القادمة (${cardPeriodNumber})`
            : `الحصة ${cardPeriodNumber}`,
      slot,
    };
  });

  bySubjects.set(subjects, cards);
  return cards;
}

export function computeSchoolState(
  now: Date,
  schedules: ScheduleSlot[],
  subjects: SubjectDefinition[],
  settings: SchoolSettings
): SchoolRuntimeState {
  const dayName = getArabicDayName(now);
  const { hh, mm, ss } = formatClockParts(now, settings.clock24h);
  const colonVisible = now.getSeconds() % 2 === 0;
  const formattedDate = formatArabicDate(now);
  const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  const isSchoolDay = settings.schoolDays.includes(dayName);

  // If today is not a school day, preview the first configured school day's first period on cards
  const displayDay: ArabicDayName = isSchoolDay
    ? dayName
    : settings.schoolDays[0] || 'الأحد';

  const dayIndex = getCachedDayIndex(schedules, settings, displayDay);
  const { windows, recessSummaryLabel } = dayIndex;

  let phase: SchoolPhase = isSchoolDay ? 'after_school' : 'weekend';
  let currentPeriodNumber: number | null = null;
  let nextPeriodNumber: number | null = null;
  let periodRemainingSeconds = 0;
  let periodTotalSeconds = settings.defaultPeriodMinutes * 60;
  let periodElapsedRatio = 0;
  let periodEndingSoon = false;
  let periodTimeRangeLabel = 'لا توجد حصة جارية حالياً';

  let breakRemainingSeconds = 0;
  let breakTotalSeconds = settings.defaultBreakMinutes * 60;
  let breakElapsedRatio = 0;
  let isBreakActive = false;
  let isMainRecess = false;
  let statusBannerText = 'لكافة الصفوف';

  if (isSchoolDay && windows.length > 0) {
    const activePeriod = windows.find(
      (w) => nowSec >= w.startSec && nowSec < w.endSec
    );
    const activeBreak = !activePeriod
      ? windows.find((w) => nowSec >= w.endSec && nowSec < w.breakEndSec)
      : undefined;

    if (activePeriod) {
      phase = 'in_period';
      currentPeriodNumber = activePeriod.periodNumber;
      periodTotalSeconds = Math.max(1, activePeriod.endSec - activePeriod.startSec);
      periodRemainingSeconds = Math.max(0, activePeriod.endSec - nowSec);
      const elapsed = periodTotalSeconds - periodRemainingSeconds;
      periodElapsedRatio = Math.min(1, Math.max(0, elapsed / periodTotalSeconds));
      periodEndingSoon = periodRemainingSeconds <= 300; // last 5 minutes
      periodTimeRangeLabel = `الحصة ${activePeriod.periodNumber} (${activePeriod.startTime} - ${activePeriod.endTime})`;
      statusBannerText = `الحصة ${activePeriod.periodNumber} – لكافة الصفوف`;

      const idx = windows.indexOf(activePeriod);
      if (idx >= 0 && idx + 1 < windows.length) {
        nextPeriodNumber = windows[idx + 1].periodNumber;
      }
    } else if (activeBreak) {
      phase = 'in_break';
      isBreakActive = true;
      const breakDurationMin = Math.round((activeBreak.breakEndSec - activeBreak.endSec) / 60);
      isMainRecess =
        breakDurationMin > settings.defaultBreakMinutes &&
        (activeBreak.periodNumber === clampRecessAfterPeriod(settings.recessAfterPeriod) ||
          breakDurationMin >= 10);
      const idx = windows.indexOf(activeBreak);
      nextPeriodNumber =
        idx >= 0 && idx + 1 < windows.length
          ? windows[idx + 1].periodNumber
          : null;
      breakTotalSeconds = Math.max(1, activeBreak.breakEndSec - activeBreak.endSec);
      breakRemainingSeconds = Math.max(0, activeBreak.breakEndSec - nowSec);
      const breakElapsed = breakTotalSeconds - breakRemainingSeconds;
      breakElapsedRatio = Math.min(1, Math.max(0, breakElapsed / breakTotalSeconds));
      periodRemainingSeconds = 0;
      periodTotalSeconds = settings.defaultPeriodMinutes * 60;
      periodElapsedRatio = 1;
      if (isMainRecess) {
        periodTimeRangeLabel = nextPeriodNumber
          ? `الفرصة المدرسية قبل الحصة ${nextPeriodNumber}`
          : 'الفرصة المدرسية الآن';
        statusBannerText = nextPeriodNumber
          ? `الفرصة الآن – القادمة: الحصة ${nextPeriodNumber}`
          : 'الفرصة المدرسية الآن';
      } else {
        periodTimeRangeLabel = nextPeriodNumber
          ? `استراحة قبل الحصة ${nextPeriodNumber}`
          : 'استراحة بين الحصص';
        statusBannerText = nextPeriodNumber
          ? `الحصة القادمة: الحصة ${nextPeriodNumber}`
          : 'استراحة بين الحصص';
      }
    } else {
      const upcoming = windows.find((w) => nowSec < w.startSec);
      if (upcoming) {
        phase = 'before_school';
        nextPeriodNumber = upcoming.periodNumber;
        periodTimeRangeLabel = `تبدأ الحصة ${upcoming.periodNumber} الساعة ${upcoming.startTime}`;
        statusBannerText = `بانتظار الحصة ${upcoming.periodNumber} (${upcoming.startTime})`;
      } else {
        phase = 'after_school';
        periodTimeRangeLabel = 'انتهى الدوام المدرسي لهذا اليوم';
        statusBannerText = 'انتهى الدوام المدرسي';
      }
    }
  } else if (!isSchoolDay) {
    phase = 'weekend';
    periodTimeRangeLabel = 'عطلة رسمية – عرض برنامج يوم ' + displayDay;
    statusBannerText = `معاينة جدول ${displayDay}`;
  }

  // Resolve target period for the 9 grade cards
  const cardPeriodNumber =
    currentPeriodNumber ?? nextPeriodNumber ?? windows[0]?.periodNumber ?? 1;

  const gradeCards = getCachedGradeCards(
    dayIndex,
    subjects,
    cardPeriodNumber,
    phase
  );

  return {
    nowIso: now.toISOString(),
    clockHH: hh,
    clockMM: mm,
    clockSS: ss,
    colonVisible,
    dayName,
    formattedDate,
    phase,
    currentPeriodNumber,
    nextPeriodNumber,
    periodRemainingSeconds,
    periodTotalSeconds,
    periodElapsedRatio,
    periodEndingSoon,
    periodTimeRangeLabel,
    breakRemainingSeconds,
    breakTotalSeconds,
    breakElapsedRatio,
    isBreakActive,
    isMainRecess,
    recessSummaryLabel,
    statusBannerText,
    gradeCards,
  };
}

/**
 * Detects exact second-boundary bell triggers between previous check and current tick.
 * Ensures idempotent dedupKey per calendar date, event type, and period number.
 */
export function detectBellTrigger(
  prevDate: Date,
  currDate: Date,
  schedules: ScheduleSlot[],
  settings: SchoolSettings
): BellTriggerEvent | null {
  if (!settings.autoBellEnabled || settings.bellPaused) return null;

  const dayName = getArabicDayName(currDate);
  if (!settings.schoolDays.includes(dayName)) return null;

  const prevSec =
    prevDate.getHours() * 3600 + prevDate.getMinutes() * 60 + prevDate.getSeconds();
  const currSec =
    currDate.getHours() * 3600 + currDate.getMinutes() * 60 + currDate.getSeconds();

  // Only detect forward transitions within a single day (<= 5s jitter tolerance)
  if (currSec <= prevSec || currSec - prevSec > 5) return null;

  const windows = getCachedDayIndex(schedules, settings, dayName).windows;
  if (windows.length === 0) return null;

  const dateKey = `${currDate.getFullYear()}-${String(currDate.getMonth() + 1).padStart(2, '0')}-${String(currDate.getDate()).padStart(2, '0')}`;

  for (const w of windows) {
    if (prevSec < w.startSec && currSec >= w.startSec) {
      return {
        eventType: 'period_start',
        periodNumber: w.periodNumber,
        dayName,
        dedupKey: `${dateKey}|period_start|${w.periodNumber}`,
        description: `بداية الحصة ${w.periodNumber} (${w.startTime})`,
      };
    }

    if (prevSec < w.endSec && currSec >= w.endSec) {
      const hasBreak = w.breakEndSec > w.endSec;
      return {
        eventType: hasBreak ? 'break_start' : 'period_end',
        periodNumber: w.periodNumber,
        dayName,
        dedupKey: `${dateKey}|${hasBreak ? 'break_start' : 'period_end'}|${w.periodNumber}`,
        description: hasBreak
          ? `نهاية الحصة ${w.periodNumber} وبداية الاستراحة (${w.endTime})`
          : `نهاية الحصة ${w.periodNumber} (${w.endTime})`,
      };
    }

    if (w.breakEndSec > w.endSec && prevSec < w.breakEndSec && currSec >= w.breakEndSec) {
      return {
        eventType: 'break_end',
        periodNumber: w.periodNumber,
        dayName,
        dedupKey: `${dateKey}|break_end|${w.periodNumber}`,
        description: `نهاية الاستراحة بعد الحصة ${w.periodNumber}`,
      };
    }
  }

  return null;
}
