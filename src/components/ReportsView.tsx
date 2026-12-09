import React, { useMemo, useState } from 'react';
import { buildDailyTimeWindows, computeSchoolState, getArabicDayName, parseTimeToSeconds } from '../shared/scheduler';
import { GRADES } from '../shared/subjects';
import {
  BellLogEntry,
  ScheduleSlot,
  SchoolSettings,
  SubjectDefinition,
} from '../shared/types';
import { Action3DIcon } from './threeD/Action3DIcon';

interface ReportsViewProps {
  schedules: ScheduleSlot[];
  bellLogs: BellLogEntry[];
  settings: SchoolSettings;
  subjects: SubjectDefinition[];
  onClearLogs: () => Promise<void>;
}

export const ReportsView: React.FC<ReportsViewProps> = React.memo(({
  schedules,
  bellLogs,
  settings,
  subjects,
  onClearLogs,
}) => {
  const [modeFilter, setModeFilter] = useState<'all' | 'auto' | 'manual'>('all');

  const stats = useMemo(() => {
    const now = new Date();
    const todayName = getArabicDayName(now);
    const nowSec =
      now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

    const todaySlots = schedules.filter(
      (s) => s.dayName === todayName && s.status !== 'cancelled'
    );
    const todayWindows = buildDailyTimeWindows(
      todaySlots,
      settings.defaultBreakMinutes
    );

    const completedPeriods = todayWindows.filter(
      (w) => nowSec >= w.endSec
    ).length;
    const remainingPeriods = Math.max(
      0,
      todayWindows.length - completedPeriods
    );
    const activeBreaksCount = todayWindows.filter(
      (w) => w.breakMinutes > 0
    ).length;
    const runtimeSnapshot = computeSchoolState(now, schedules, subjects, settings);

    return {
      todayName,
      dailyPeriodCount: todayWindows.length,
      weeklySlotCount: schedules.filter((s) => s.status !== 'cancelled').length,
      completedPeriods,
      remainingPeriods,
      activeBreaksCount,
      todayWindows,
      statusBannerText: runtimeSnapshot.statusBannerText,
    };
  }, [schedules, subjects, settings]);

  const filteredLogs = useMemo(
    () =>
      bellLogs.filter((l) =>
        modeFilter === 'all' ? true : l.mode === modeFilter
      ),
    [bellLogs, modeFilter]
  );

  const exportCsv = () => {
    const header = 'الوقت,اليوم,رقم الحصة,نوع الحدث,الوصف,الوضع\n';
    const rows = filteredLogs
      .map(
        (l) =>
          `"${new Date(l.timestamp).toLocaleString('ar-JO')}","${l.dayName}",${l.periodNumber},"${l.eventType}","${l.description}","${l.mode === 'auto' ? 'تلقائي' : 'يدوي'}"`
      )
      .join('\n');
    const blob = new Blob(['\uFEFF' + header + rows], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'schoolbell-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="royal-glass-panel rounded-3xl p-4 lg:p-6 flex flex-col gap-5 print-only-panel">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-300/30 pb-3 no-print">
        <div>
          <h2 className="text-xl lg:text-2xl font-black metallic-gold-text">
            التقارير والإحصائيات وسجل الجرس
          </h2>
          <p className="text-xs sm:text-sm text-sky-100">
            إحصائيات الدوام اليومي والأسبوعي وسجل تشغيل الجرس والاستراحات في {settings.schoolName}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold bg-emerald-700 hover:bg-emerald-600 border border-emerald-300/40 text-white flex items-center gap-1.5 cursor-pointer"
          >
            <Action3DIcon name="download" className="w-4 h-4" />
            تصدير التقرير (CSV)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="gold-plaque-3d rounded-xl px-3.5 py-2 text-xs sm:text-sm font-black text-slate-950 flex items-center gap-1.5 cursor-pointer"
          >
            <Action3DIcon name="print" className="w-4 h-4" />
            طباعة التقرير
          </button>
        </div>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-950/65 rounded-2xl p-4 border border-sky-300/25">
          <div className="text-xs font-bold text-sky-200">عدد الحصص اليومية ({stats.todayName})</div>
          <div className="font-digits text-3xl font-black text-amber-300 mt-1">
            {stats.dailyPeriodCount}
          </div>
          <div className="text-[11px] text-sky-300 mt-1">
            الاستراحات المجدولة: {stats.activeBreaksCount}
          </div>
        </div>

        <div className="bg-slate-950/65 rounded-2xl p-4 border border-sky-300/25">
          <div className="text-xs font-bold text-sky-200">إجمالي الحصص الأسبوعية</div>
          <div className="font-digits text-3xl font-black text-white mt-1">
            {stats.weeklySlotCount}
          </div>
          <div className="text-[11px] text-sky-300 mt-1">
            موزعة على {GRADES.length} صفوف دراسية
          </div>
        </div>

        <div className="bg-slate-950/65 rounded-2xl p-4 border border-emerald-400/35">
          <div className="text-xs font-bold text-emerald-200">الحصص المنفذة اليوم</div>
          <div className="font-digits text-3xl font-black text-emerald-400 mt-1">
            {stats.completedPeriods}
          </div>
          <div className="text-[11px] text-emerald-200/80 mt-1">
            الحالة الحالية: {stats.statusBannerText}
          </div>
        </div>

        <div className="bg-slate-950/65 rounded-2xl p-4 border border-amber-300/35">
          <div className="text-xs font-bold text-amber-200">الحصص المتبقية اليوم</div>
          <div className="font-digits text-3xl font-black text-sky-300 mt-1">
            {stats.remainingPeriods}
          </div>
          <div className="text-[11px] text-sky-200/80 mt-1">
            النظام التلقائي: {settings.autoBellEnabled && !settings.bellPaused ? 'نشط' : 'متوقف مؤقتاً'}
          </div>
        </div>
      </div>

      {/* Today Period & Break Schedule Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 bg-slate-950/60 rounded-2xl p-4 border border-sky-300/25 overflow-auto">
          <h3 className="text-base font-black text-amber-300 mb-3">
            أوقات الحصص والاستراحات اليوم ({stats.todayName})
          </h3>
          {stats.todayWindows.length === 0 ? (
            <p className="text-xs text-sky-200">
              لا توجد حصص مجدولة لهذا اليوم.
            </p>
          ) : (
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900 text-amber-300">
                  <th className="p-2 border border-sky-300/20">الحصة</th>
                  <th className="p-2 border border-sky-300/20">البداية</th>
                  <th className="p-2 border border-sky-300/20">النهاية</th>
                  <th className="p-2 border border-sky-300/20">الاستراحة</th>
                </tr>
              </thead>
              <tbody>
                {stats.todayWindows.map((w) => {
                  const durMin = Math.round(
                    (parseTimeToSeconds(w.endTime) -
                      parseTimeToSeconds(w.startTime)) /
                      60
                  );
                  return (
                    <tr key={w.periodNumber}>
                      <td className="p-2 border border-sky-300/20 text-center font-bold">
                        الحصة {w.periodNumber} ({durMin} د)
                      </td>
                      <td
                        dir="ltr"
                        className="p-2 border border-sky-300/20 text-center font-digits text-sky-200"
                      >
                        {w.startTime}
                      </td>
                      <td
                        dir="ltr"
                        className="p-2 border border-sky-300/20 text-center font-digits text-amber-200"
                      >
                        {w.endTime}
                      </td>
                      <td className="p-2 border border-sky-300/20 text-center font-digits text-emerald-300">
                        {w.breakMinutes > 0 ? `${w.breakMinutes} د` : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Bell Trigger Log Table */}
        <div className="lg:col-span-7 bg-slate-950/60 rounded-2xl p-4 border border-sky-300/25 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2 no-print">
            <h3 className="text-base font-black text-white">
              سجل تشغيل الجرس والأحداث
            </h3>
            <div className="flex items-center gap-2">
              <select
                aria-label="تصفية سجل الجرس"
                value={modeFilter}
                onChange={(e) =>
                  setModeFilter(e.target.value as 'all' | 'auto' | 'manual')
                }
                className="rounded-lg bg-slate-900 border border-sky-400/35 px-2.5 py-1 text-xs text-white"
              >
                <option value="all">الكل</option>
                <option value="auto">التشغيل التلقائي</option>
                <option value="manual">التشغيل اليدوي</option>
              </select>
              <button
                type="button"
                onClick={onClearLogs}
                className="rounded-lg bg-red-800/80 hover:bg-red-700 px-2.5 py-1 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Action3DIcon name="trash" className="w-4 h-4" />
                مسح السجل
              </button>
            </div>
          </div>

          <div className="overflow-auto max-h-[300px]">
            {filteredLogs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-sky-400/35 p-6 text-center text-xs text-sky-200">
                لا توجد أحداث رنين مسجلة بعد. عند اختبار الجرس أو دخول وقت الحصة سيتم توثيق الحدث هنا.
              </div>
            ) : (
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-amber-300">
                    <th className="p-2 border border-sky-300/20">التاريخ والوقت</th>
                    <th className="p-2 border border-sky-300/20">اليوم</th>
                    <th className="p-2 border border-sky-300/20">الوصف</th>
                    <th className="p-2 border border-sky-300/20">الوضع</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-sky-900/25">
                      <td
                        dir="ltr"
                        className="p-2 border border-sky-300/20 font-digits text-sky-200 text-center"
                      >
                        {new Date(log.timestamp).toLocaleString('en-GB', {
                          hour12: false,
                        })}
                      </td>
                      <td className="p-2 border border-sky-300/20 text-center">
                        {log.dayName}
                      </td>
                      <td className="p-2 border border-sky-300/20 text-white font-semibold">
                        {log.description}
                      </td>
                      <td className="p-2 border border-sky-300/20 text-center">
                        {log.mode === 'auto' ? 'تلقائي' : 'يدوي'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});
