import React, { useMemo, useState } from 'react';
import { ALL_DAYS, GRADES } from '../shared/subjects';
import {
  ArabicDayName,
  GradeId,
  ScheduleSlot,
  SchoolSettings,
  SlotStatus,
  SubjectDefinition,
  TeacherDefinition,
} from '../shared/types';
import { Action3DIcon } from './threeD/Action3DIcon';
import { Subject3DIcon } from './threeD/Subject3DIcon';

interface ScheduleManagerViewProps {
  schedules: ScheduleSlot[];
  subjects: SubjectDefinition[];
  teachers: TeacherDefinition[];
  settings: SchoolSettings;
  initialGradeId?: GradeId;
  onSaveSlot: (slot: Omit<ScheduleSlot, 'id'>) => Promise<void>;
  onDeleteSlot: (id: string) => Promise<void>;
  onCopyDay: (
    sourceDay: ArabicDayName,
    targetDay: ArabicDayName,
    gradeId: GradeId | 'all'
  ) => Promise<void>;
  onCopyGrade: (sourceGradeId: GradeId, targetGradeId: GradeId) => Promise<void>;
  onImportSchedules: (slots: ScheduleSlot[]) => Promise<void>;
}

export const ScheduleManagerView: React.FC<ScheduleManagerViewProps> = React.memo(({
  schedules,
  subjects,
  teachers,
  settings,
  initialGradeId,
  onSaveSlot,
  onDeleteSlot,
  onCopyDay,
  onCopyGrade,
  onImportSchedules,
}) => {
  const [selectedGrade, setSelectedGrade] = useState<GradeId>(
    initialGradeId || 'grade-4'
  );
  const [selectedDay, setSelectedDay] = useState<ArabicDayName>(
    settings.schoolDays[0] || 'الأحد'
  );
  const [viewMode, setViewMode] = useState<'day' | 'week'>('day');

  // Form state for adding / editing a period
  const [periodNumber, setPeriodNumber] = useState<number>(1);
  const [subjectId, setSubjectId] = useState<string>(subjects[0]?.id || 'math');
  const [teacher, setTeacher] = useState<string>(
    teachers[0]?.name || 'أ. بسام المساعيد'
  );
  const [startTime, setStartTime] = useState<string>('08:00');
  const [endTime, setEndTime] = useState<string>('08:45');
  const [breakMinutes, setBreakMinutes] = useState<number>(
    settings.defaultBreakMinutes
  );
  const [status, setStatus] = useState<SlotStatus>('active');

  // Copy tools state
  const [copyTargetDay, setCopyTargetDay] = useState<ArabicDayName>(
    settings.schoolDays[1] || 'الاثنين'
  );
  const [copyDayScope, setCopyDayScope] = useState<'grade' | 'all'>('grade');
  const [copyTargetGrade, setCopyTargetGrade] = useState<GradeId>('grade-5');
  const [feedback, setFeedback] = useState<string>('');
  const [busy, setBusy] = useState(false);

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const daySlots = useMemo(
    () =>
      schedules
        .filter(
          (s) => s.gradeId === selectedGrade && s.dayName === selectedDay
        )
        .sort((a, b) => a.periodNumber - b.periodNumber),
    [schedules, selectedGrade, selectedDay]
  );

  const gradeWeekSlots = useMemo(
    () => schedules.filter((s) => s.gradeId === selectedGrade),
    [schedules, selectedGrade]
  );

  const loadSlotIntoForm = (slot: ScheduleSlot) => {
    setPeriodNumber(slot.periodNumber);
    setSubjectId(slot.subjectId);
    setTeacher(slot.teacher);
    setStartTime(slot.startTime);
    setEndTime(slot.endTime);
    setBreakMinutes(slot.breakMinutes);
    setStatus(slot.status);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startTime || !endTime || startTime >= endTime) {
      setFeedback('وقت النهاية يجب أن يكون بعد وقت البداية');
      return;
    }
    setBusy(true);
    try {
      await onSaveSlot({
        gradeId: selectedGrade,
        dayName: selectedDay,
        periodNumber,
        subjectId,
        teacher,
        startTime,
        endTime,
        breakMinutes,
        status,
      });
      setFeedback(`تم حفظ الحصة ${periodNumber} بنجاح في قاعدة البيانات`);
    } finally {
      setBusy(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob(
      [JSON.stringify({ exportedAt: new Date().toISOString(), slots: schedules }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'schoolbell-schedules.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const slots = Array.isArray(parsed) ? parsed : parsed.slots;
      if (!Array.isArray(slots)) {
        setFeedback('ملف الاستيراد لا يحتوي على جدول صالح');
        return;
      }
      setBusy(true);
      await onImportSchedules(slots);
      setFeedback(`تم استيراد ${slots.length} حصة بنجاح`);
    } catch {
      setFeedback('تعذر قراءة ملف JSON');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  return (
    <div className="royal-glass-panel rounded-3xl p-4 lg:p-6 flex flex-col gap-4 print-only-panel">
      {/* Header & Top Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-300/30 pb-3 no-print">
        <div>
          <h2 className="text-xl lg:text-2xl font-black metallic-gold-text">
            إدارة الجدول الدراسي الأسبوعي
          </h2>
          <p className="text-xs sm:text-sm text-sky-100">
            إدارة مستقلة لجميع الصفوف (الرابع – الثاني عشر) مع حفظ فوري في قاعدة بيانات SQLite
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode(viewMode === 'day' ? 'week' : 'day')}
            className="glossy-nav-btn rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold text-white cursor-pointer"
          >
            {viewMode === 'day'
              ? 'عرض الجدول الأسبوعي كاملاً'
              : 'العودة لإدارة الحصص اليومية'}
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold bg-emerald-700/80 hover:bg-emerald-600 border border-emerald-300/50 text-white flex items-center gap-1.5 cursor-pointer"
          >
            <Action3DIcon name="download" className="w-4 h-4" />
            تصدير الجداول
          </button>

          <label className="rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold bg-sky-800/80 hover:bg-sky-700 border border-sky-300/50 text-white flex items-center gap-1.5 cursor-pointer">
            <Action3DIcon name="upload" className="w-4 h-4" />
            استيراد الجداول
            <input
              type="file"
              accept=".json"
              onChange={handleImportJson}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={() => window.print()}
            className="gold-plaque-3d rounded-xl px-3.5 py-2 text-xs sm:text-sm font-black text-slate-950 flex items-center gap-1.5 cursor-pointer"
          >
            <Action3DIcon name="print" className="w-4 h-4" />
            طباعة الجدول
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-xl bg-emerald-950/80 border border-emerald-400/60 px-4 py-2 text-sm font-bold text-emerald-200 no-print"
        >
          {feedback}
        </div>
      )}

      {/* Grade & Day Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 no-print">
        <div className="bg-slate-950/50 rounded-2xl p-3 border border-sky-300/25">
          <label className="block text-xs font-bold text-amber-300 mb-2">
            اختيار الصف الدراسي
          </label>
          <div className="flex flex-wrap gap-1.5">
            {GRADES.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setSelectedGrade(g.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  selectedGrade === g.id
                    ? 'bg-amber-400 text-slate-950 shadow'
                    : 'bg-slate-900/80 text-sky-100 hover:bg-sky-800'
                }`}
              >
                {g.name}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-slate-950/50 rounded-2xl p-3 border border-sky-300/25">
          <label className="block text-xs font-bold text-amber-300 mb-2">
            اختيار اليوم الدراسي
          </label>
          <div className="flex flex-wrap gap-1.5">
            {ALL_DAYS.map((day) => {
              const enabled = settings.schoolDays.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    selectedDay === day
                      ? 'bg-sky-400 text-slate-950 shadow'
                      : enabled
                        ? 'bg-slate-900/80 text-white hover:bg-sky-800'
                        : 'bg-slate-900/40 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {viewMode === 'week' ? (
        /* FULL WEEKLY MATRIX FOR SELECTED GRADE */
        <div className="overflow-auto rounded-2xl border border-sky-300/25 bg-slate-950/55 p-3">
          <h3 className="text-base font-black text-amber-300 mb-3">
            الجدول الأسبوعي الكامل –{' '}
            {GRADES.find((g) => g.id === selectedGrade)?.name}
          </h3>
          <table className="w-full border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-900 text-amber-300">
                <th className="p-2 border border-sky-300/20">الحصة</th>
                {settings.schoolDays.map((d) => (
                  <th key={d} className="p-2 border border-sky-300/20">
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((pNum) => (
                <tr key={pNum}>
                  <td className="p-2 border border-sky-300/20 text-center font-bold text-amber-200">
                    الحصة {pNum}
                  </td>
                  {settings.schoolDays.map((day) => {
                    const slot = gradeWeekSlots.find(
                      (s) => s.dayName === day && s.periodNumber === pNum
                    );
                    const subj = slot ? subjectMap.get(slot.subjectId) : undefined;
                    return (
                      <td
                        key={day}
                        className="p-2 border border-sky-300/20 text-center"
                      >
                        {slot && subj ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedDay(day);
                              loadSlotIntoForm(slot);
                              setViewMode('day');
                            }}
                            className="w-full flex flex-col items-center gap-0.5 hover:bg-sky-800/40 rounded-lg p-1 cursor-pointer"
                          >
                            <span className="font-bold text-white">
                              {subj.name}
                            </span>
                            <span className="text-[11px] text-sky-200">
                              {slot.teacher}
                            </span>
                            <span dir="ltr" className="font-digits text-[11px] text-amber-300">
                              {slot.startTime} - {slot.endTime}
                            </span>
                          </button>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* DAILY EDITOR & SLOTS TABLE */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Period Editor Form */}
          <form
            onSubmit={handleSave}
            className="xl:col-span-4 bg-slate-950/60 rounded-2xl p-4 border border-amber-300/30 flex flex-col gap-3 no-print"
          >
            <h3 className="text-base font-black text-amber-300 flex items-center gap-2">
              <Action3DIcon name="plus" className="w-5 h-5" />
              إضافة / تعديل حصة ({selectedDay})
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="slot-period-num"
                  className="block text-xs font-bold text-sky-200 mb-1"
                >
                  رقم الحصة
                </label>
                <input
                  id="slot-period-num"
                  type="number"
                  min={1}
                  max={10}
                  value={periodNumber}
                  onChange={(e) => setPeriodNumber(Number(e.target.value))}
                  className="w-full rounded-xl bg-slate-900 border border-sky-400/40 px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="slot-status"
                  className="block text-xs font-bold text-sky-200 mb-1"
                >
                  حالة الحصة
                </label>
                <select
                  id="slot-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as SlotStatus)}
                  className="w-full rounded-xl bg-slate-900 border border-sky-400/40 px-3 py-2 text-sm text-white"
                >
                  <option value="active">نشطة</option>
                  <option value="exam">امتحان</option>
                  <option value="cancelled">ملغاة</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="slot-subject"
                className="block text-xs font-bold text-sky-200 mb-1"
              >
                المادة الدراسية
              </label>
              <select
                id="slot-subject"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-sky-400/40 px-3 py-2 text-sm text-white"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="slot-teacher"
                className="block text-xs font-bold text-sky-200 mb-1"
              >
                المعلم
              </label>
              <input
                id="slot-teacher"
                list="teachers-datalist"
                value={teacher}
                onChange={(e) => setTeacher(e.target.value)}
                placeholder="اسم المعلم"
                className="w-full rounded-xl bg-slate-900 border border-sky-400/40 px-3 py-2 text-sm text-white"
              />
              <datalist id="teachers-datalist">
                {teachers.map((t) => (
                  <option key={t.id} value={t.name} />
                ))}
              </datalist>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label
                  htmlFor="slot-start"
                  className="block text-xs font-bold text-sky-200 mb-1"
                >
                  وقت البداية
                </label>
                <input
                  id="slot-start"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-sky-400/40 px-2 py-2 text-xs text-white font-digits"
                />
              </div>
              <div>
                <label
                  htmlFor="slot-end"
                  className="block text-xs font-bold text-sky-200 mb-1"
                >
                  وقت النهاية
                </label>
                <input
                  id="slot-end"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-sky-400/40 px-2 py-2 text-xs text-white font-digits"
                />
              </div>
              <div>
                <label
                  htmlFor="slot-break"
                  className="block text-xs font-bold text-sky-200 mb-1"
                >
                  الاستراحة (د)
                </label>
                <input
                  id="slot-break"
                  type="number"
                  min={0}
                  max={30}
                  value={breakMinutes}
                  onChange={(e) => setBreakMinutes(Number(e.target.value))}
                  className="w-full rounded-xl bg-slate-900 border border-sky-400/40 px-2 py-2 text-xs text-white font-digits"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="gold-plaque-3d rounded-xl py-2.5 px-4 text-slate-950 font-black text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Action3DIcon name="save" className="w-5 h-5" />
              حفظ الحصة في الجدول
            </button>

            {/* Copy Day / Grade Utilities */}
            <div className="border-t border-sky-300/20 pt-3 mt-1 flex flex-col gap-2.5">
              <div className="text-xs font-bold text-amber-300">
                أدوات النسخ السريع
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label="نسخ إلى يوم"
                  value={copyTargetDay}
                  onChange={(e) => setCopyTargetDay(e.target.value as ArabicDayName)}
                  className="flex-1 rounded-lg bg-slate-900 border border-sky-400/30 px-2 py-1.5 text-xs text-white"
                >
                  {ALL_DAYS.map((d) => (
                    <option key={d} value={d}>
                      إلى يوم {d}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="نطاق نسخ اليوم"
                  value={copyDayScope}
                  onChange={(e) => setCopyDayScope(e.target.value as 'grade' | 'all')}
                  className="rounded-lg bg-slate-900 border border-sky-400/30 px-2 py-1.5 text-xs text-white"
                >
                  <option value="grade">لهذا الصف</option>
                  <option value="all">لكافة الصفوف</option>
                </select>
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    await onCopyDay(
                      selectedDay,
                      copyTargetDay,
                      copyDayScope === 'all' ? 'all' : selectedGrade
                    );
                    setFeedback(`تم نسخ جدول يوم ${selectedDay} إلى ${copyTargetDay}`);
                    setBusy(false);
                  }}
                  className="rounded-lg bg-sky-700 hover:bg-sky-600 px-2.5 py-1.5 text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
                >
                  <Action3DIcon name="copy" className="w-4 h-4" />
                  نسخ اليوم
                </button>
              </div>

              <div className="flex items-center gap-2">
                <select
                  aria-label="نسخ إلى صف"
                  value={copyTargetGrade}
                  onChange={(e) => setCopyTargetGrade(e.target.value as GradeId)}
                  className="flex-1 rounded-lg bg-slate-900 border border-sky-400/30 px-2 py-1.5 text-xs text-white"
                >
                  {GRADES.map((g) => (
                    <option key={g.id} value={g.id}>
                      إلى {g.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    await onCopyGrade(selectedGrade, copyTargetGrade);
                    setFeedback(`تم نسخ الجدول الأسبوعي للصف بنجاح`);
                    setBusy(false);
                  }}
                  className="rounded-lg bg-indigo-700 hover:bg-indigo-600 px-2.5 py-1.5 text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
                >
                  <Action3DIcon name="copy" className="w-4 h-4" />
                  نسخ الصف
                </button>
              </div>
            </div>
          </form>

          {/* Slots Table */}
          <div className="xl:col-span-8 bg-slate-950/60 rounded-2xl p-4 border border-sky-300/25 overflow-auto">
            <h3 className="text-base font-black text-white mb-3">
              حصص {GRADES.find((g) => g.id === selectedGrade)?.name} – يوم{' '}
              {selectedDay}
            </h3>
            {daySlots.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-sky-400/40 p-8 text-center text-sky-200 text-sm">
                لا توجد حصص مسجلة لهذا اليوم. استخدم النموذج لإضافة الحصص.
              </div>
            ) : (
              <table className="w-full border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-900/90 text-amber-300">
                    <th className="p-2.5 border border-sky-300/20">الحصة</th>
                    <th className="p-2.5 border border-sky-300/20">المادة</th>
                    <th className="p-2.5 border border-sky-300/20">المعلم</th>
                    <th className="p-2.5 border border-sky-300/20">التوقيت</th>
                    <th className="p-2.5 border border-sky-300/20">الاستراحة</th>
                    <th className="p-2.5 border border-sky-300/20">الحالة</th>
                    <th className="p-2.5 border border-sky-300/20 no-print">
                      إجراءات
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {daySlots.map((slot) => {
                    const subj = subjectMap.get(slot.subjectId);
                    return (
                      <tr key={slot.id} className="hover:bg-sky-900/30">
                        <td className="p-2 border border-sky-300/20 text-center font-black text-amber-200">
                          {slot.periodNumber}
                        </td>
                        <td className="p-2 border border-sky-300/20">
                          <div className="flex items-center gap-2">
                            {subj && (
                              <Subject3DIcon
                                iconKey={subj.iconKey}
                                className="w-7 h-7"
                              />
                            )}
                            <span className="font-bold text-white">
                              {subj?.name || slot.subjectId}
                            </span>
                          </div>
                        </td>
                        <td className="p-2 border border-sky-300/20 text-sky-100">
                          {slot.teacher}
                        </td>
                        <td
                          dir="ltr"
                          className="p-2 border border-sky-300/20 text-center font-digits text-amber-200"
                        >
                          {slot.startTime} - {slot.endTime}
                        </td>
                        <td className="p-2 border border-sky-300/20 text-center font-digits text-emerald-300">
                          {slot.breakMinutes} د
                        </td>
                        <td className="p-2 border border-sky-300/20 text-center">
                          {slot.status === 'active'
                            ? 'نشطة'
                            : slot.status === 'exam'
                              ? 'امتحان'
                              : 'ملغاة'}
                        </td>
                        <td className="p-2 border border-sky-300/20 text-center no-print">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => loadSlotIntoForm(slot)}
                              className="rounded-lg bg-sky-700 hover:bg-sky-600 px-2.5 py-1 text-xs font-bold text-white cursor-pointer"
                            >
                              تعديل
                            </button>
                            <button
                              type="button"
                              aria-label={`حذف الحصة ${slot.periodNumber}`}
                              onClick={async () => {
                                await onDeleteSlot(slot.id);
                                setFeedback(`تم حذف الحصة ${slot.periodNumber}`);
                              }}
                              className="rounded-lg bg-red-700/80 hover:bg-red-600 p-1 text-white cursor-pointer"
                            >
                              <Action3DIcon name="trash" className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
});
