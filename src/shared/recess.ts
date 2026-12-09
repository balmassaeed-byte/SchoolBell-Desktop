import { parseTimeToSeconds } from './scheduler';
import { ScheduleSlot, SchoolSettings } from './types';

export interface PeriodTimeRow {
  periodNumber: number;
  startTime: string;
  endTime: string;
  breakMinutes: number;
}

export function formatMinutesToHHMM(totalMinutes: number): string {
  const clamped = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function parseHHMMToMinutes(hhmm: string | undefined, fallbackMin = 8 * 60): number {
  if (!hhmm || !/^\d{1,2}:\d{2}$/.test(hhmm.trim())) return fallbackMin;
  const sec = parseTimeToSeconds(hhmm.trim());
  return Math.max(0, Math.min(1439, Math.round(sec / 60)));
}

export function clampRecessAfterPeriod(val: number | undefined): number {
  if (!Number.isFinite(val)) return 3;
  return Math.max(1, Math.min(6, Math.round(val!)));
}

export function clampRecessMinutes(val: number | undefined): number {
  if (!Number.isFinite(val)) return 15;
  return Math.max(1, Math.min(60, Math.round(val!)));
}

export function generatePeriodScheduleFromRecess(params: {
  firstPeriodStartTime?: string;
  periodMinutes?: number;
  shortBreakMinutes?: number;
  recessAfterPeriod?: number;
  recessMinutes?: number;
  periodCount?: number;
}): PeriodTimeRow[] {
  const periodCount = Math.max(2, Math.min(10, params.periodCount ?? 7));
  const periodMin = Math.max(10, Math.min(120, Math.round(params.periodMinutes ?? 45)));
  const shortBreakMin = Math.max(0, Math.min(30, Math.round(params.shortBreakMinutes ?? 5)));
  const recessAfter = Math.min(
    periodCount - 1,
    clampRecessAfterPeriod(params.recessAfterPeriod)
  );
  const recessMin = clampRecessMinutes(params.recessMinutes);

  let cursorMin = parseHHMMToMinutes(params.firstPeriodStartTime, 8 * 60);
  const rows: PeriodTimeRow[] = [];

  for (let p = 1; p <= periodCount; p++) {
    const startMin = cursorMin;
    const endMin = startMin + periodMin;
    const breakMin =
      p === periodCount ? 0 : p === recessAfter ? recessMin : shortBreakMin;

    rows.push({
      periodNumber: p,
      startTime: formatMinutesToHHMM(startMin),
      endTime: formatMinutesToHHMM(endMin),
      breakMinutes: breakMin,
    });

    cursorMin = endMin + breakMin;
  }

  return rows;
}

export function extractPeriodTemplateFromSchedules(
  schedules: ScheduleSlot[],
  settings: SchoolSettings
): PeriodTimeRow[] {
  const fallback = generatePeriodScheduleFromRecess({
    firstPeriodStartTime: settings.firstPeriodStartTime,
    periodMinutes: settings.defaultPeriodMinutes,
    shortBreakMinutes: settings.defaultBreakMinutes,
    recessAfterPeriod: settings.recessAfterPeriod,
    recessMinutes: settings.recessMinutes,
    periodCount: 7,
  });

  if (!schedules || schedules.length === 0) return fallback;

  const byPeriod = new Map<number, ScheduleSlot>();
  for (const slot of schedules) {
    if (!byPeriod.has(slot.periodNumber)) {
      byPeriod.set(slot.periodNumber, slot);
    }
  }

  return fallback.map((defRow) => {
    const saved = byPeriod.get(defRow.periodNumber);
    if (!saved) return defRow;
    return {
      periodNumber: defRow.periodNumber,
      startTime: saved.startTime || defRow.startTime,
      endTime: saved.endTime || defRow.endTime,
      breakMinutes:
        Number.isFinite(saved.breakMinutes) && saved.breakMinutes >= 0
          ? saved.breakMinutes
          : defRow.breakMinutes,
    };
  });
}

export function resolveRecessSummary(
  rows: PeriodTimeRow[],
  settings: Pick<SchoolSettings, 'recessAfterPeriod' | 'recessMinutes'>
): {
  afterPeriod: number;
  startTime: string;
  endTime: string;
  durationMinutes: number;
} {
  const afterPeriod = clampRecessAfterPeriod(settings.recessAfterPeriod);
  const targetRow = rows.find((r) => r.periodNumber === afterPeriod) || rows[2] || rows[0];
  if (!targetRow) {
    return {
      afterPeriod,
      startTime: '10:25',
      endTime: '10:40',
      durationMinutes: clampRecessMinutes(settings.recessMinutes),
    };
  }
  const startMin = parseHHMMToMinutes(targetRow.endTime);
  const durMin = Math.max(
    1,
    Number.isFinite(targetRow.breakMinutes) && targetRow.breakMinutes > 0
      ? targetRow.breakMinutes
      : clampRecessMinutes(settings.recessMinutes)
  );
  return {
    afterPeriod: targetRow.periodNumber,
    startTime: targetRow.endTime,
    endTime: formatMinutesToHHMM(startMin + durMin),
    durationMinutes: durMin,
  };
}
