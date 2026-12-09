import React, { useEffect, useMemo, useState } from 'react';
import {
  ARABIC_FONT_PRESETS,
  DIGITS_FONT_PRESETS,
  DEFAULT_ARABIC_FONT_ID,
  DEFAULT_DIGITS_FONT_ID,
  DEFAULT_FONT_SCALE,
  clampFontScale,
  resolveArabicFontPreset,
  resolveDigitsFontPreset,
} from '../shared/fonts';
import {
  clampRecessAfterPeriod,
  clampRecessMinutes,
  extractPeriodTemplateFromSchedules,
  generatePeriodScheduleFromRecess,
  resolveRecessSummary,
} from '../shared/recess';
import { ALL_DAYS } from '../shared/subjects';
import {
  ArabicDayName,
  IMMUTABLE_COPYRIGHT_PREFIX,
  IMMUTABLE_COPYRIGHT_SUFFIX,
  IMMUTABLE_TEACHER_NAME,
  ScheduleSlot,
  SchoolSettings,
  SubjectDefinition,
  TeacherDefinition,
} from '../shared/types';
import {
  ANALOG_CLOCK_STYLES,
  DIGITAL_CLOCK_STYLES,
  resolveAnalogClockStyle,
  resolveClockDisplayMode,
  resolveDigitalClockStyle,
} from '../shared/clocks';
import { Action3DIcon } from './threeD/Action3DIcon';
import { AnalogClockDial } from './SchoolClockWidget';

interface SettingsViewProps {
  settings: SchoolSettings;
  schedules: ScheduleSlot[];
  subjects: SubjectDefinition[];
  teachers: TeacherDefinition[];
  onUpdateSettings: (next: Partial<SchoolSettings>) => Promise<void>;
  onAddSubject: (
    name: string,
    iconKey: string,
    colorTheme: SubjectDefinition['colorTheme']
  ) => Promise<void>;
  onDeleteSubject: (id: string) => Promise<void>;
  onAddTeacher: (name: string, specialty: string) => Promise<void>;
  onDeleteTeacher: (id: string) => Promise<void>;
  onApplyGlobalTimes: (
    times: Array<{
      periodNumber: number;
      startTime: string;
      endTime: string;
      breakMinutes: number;
    }>
  ) => Promise<void>;
  onRestoreBackup: (payload: Record<string, unknown>) => Promise<void>;
}

const PERIOD_ORDINAL_LABELS: Record<number, string> = {
  1: 'بعد الحصة الأولى (1)',
  2: 'بعد الحصة الثانية (2)',
  3: 'بعد الحصة الثالثة (3)',
  4: 'بعد الحصة الرابعة (4)',
  5: 'بعد الحصة الخامسة (5)',
  6: 'بعد الحصة السادسة (6)',
};

export const SettingsView: React.FC<SettingsViewProps> = React.memo(({
  settings,
  schedules,
  subjects,
  teachers,
  onUpdateSettings,
  onAddSubject,
  onDeleteSubject,
  onAddTeacher,
  onDeleteTeacher,
  onApplyGlobalTimes,
  onRestoreBackup,
}) => {
  const [schoolName, setSchoolName] = useState(settings.schoolName);
  const [motto, setMotto] = useState(settings.motto);
  const [principalName, setPrincipalName] = useState(settings.principalName);
  const [backgroundUrl, setBackgroundUrl] = useState(settings.backgroundUrl);
  const [defaultPeriodMinutes, setDefaultPeriodMinutes] = useState(
    settings.defaultPeriodMinutes
  );
  const [defaultBreakMinutes, setDefaultBreakMinutes] = useState(
    settings.defaultBreakMinutes
  );
  const [firstPeriodStartTime, setFirstPeriodStartTime] = useState(
    settings.firstPeriodStartTime || '08:00'
  );
  const [recessAfterPeriod, setRecessAfterPeriod] = useState(
    clampRecessAfterPeriod(settings.recessAfterPeriod)
  );
  const [recessMinutes, setRecessMinutes] = useState(
    clampRecessMinutes(settings.recessMinutes)
  );

  // Add Subject state
  const [newSubjName, setNewSubjName] = useState('');
  const [newSubjIcon, setNewSubjIcon] = useState('arabic');
  const [newSubjColor, setNewSubjColor] =
    useState<SubjectDefinition['colorTheme']>('blue');

  // Add Teacher state
  const [newTeacherName, setNewTeacherName] = useState('');
  const [newTeacherSpec, setNewTeacherSpec] = useState('');

  // Period timing template synced directly with persisted SQLite schedules
  const [periodGrid, setPeriodGrid] = useState(() =>
    extractPeriodTemplateFromSchedules(schedules, settings)
  );
  const [notice, setNotice] = useState('');

  // Keep form fields synchronized whenever settings reload from SQLite
  useEffect(() => {
    setSchoolName(settings.schoolName);
    setMotto(settings.motto);
    setPrincipalName(settings.principalName);
    setBackgroundUrl(settings.backgroundUrl);
    setDefaultPeriodMinutes(settings.defaultPeriodMinutes);
    setDefaultBreakMinutes(settings.defaultBreakMinutes);
    setFirstPeriodStartTime(settings.firstPeriodStartTime || '08:00');
    setRecessAfterPeriod(clampRecessAfterPeriod(settings.recessAfterPeriod));
    setRecessMinutes(clampRecessMinutes(settings.recessMinutes));
  }, [settings]);

  // Keep period grid synced with persisted schedule slots
  useEffect(() => {
    setPeriodGrid(extractPeriodTemplateFromSchedules(schedules, settings));
  }, [schedules, settings]);

  const previewRecessSchedule = useMemo(
    () =>
      generatePeriodScheduleFromRecess({
        firstPeriodStartTime,
        periodMinutes: defaultPeriodMinutes,
        shortBreakMinutes: defaultBreakMinutes,
        recessAfterPeriod,
        recessMinutes,
        periodCount: 7,
      }),
    [
      firstPeriodStartTime,
      defaultPeriodMinutes,
      defaultBreakMinutes,
      recessAfterPeriod,
      recessMinutes,
    ]
  );

  const previewRecessSummary = useMemo(
    () =>
      resolveRecessSummary(previewRecessSchedule, {
        recessAfterPeriod,
        recessMinutes,
      }),
    [previewRecessSchedule, recessAfterPeriod, recessMinutes]
  );

  const handleSaveRecessAndTimes = async (e: React.FormEvent) => {
    e.preventDefault();
    const safeAfter = clampRecessAfterPeriod(recessAfterPeriod);
    const safeRecessMin = clampRecessMinutes(recessMinutes);
    const safePeriodMin = Math.max(10, Math.min(120, Math.round(defaultPeriodMinutes || 45)));
    const safeBreakMin = Math.max(0, Math.min(30, Math.round(defaultBreakMinutes ?? 5)));
    const safeStartTime = firstPeriodStartTime || '08:00';

    const generated = generatePeriodScheduleFromRecess({
      firstPeriodStartTime: safeStartTime,
      periodMinutes: safePeriodMin,
      shortBreakMinutes: safeBreakMin,
      recessAfterPeriod: safeAfter,
      recessMinutes: safeRecessMin,
      periodCount: 7,
    });

    await onUpdateSettings({
      firstPeriodStartTime: safeStartTime,
      recessAfterPeriod: safeAfter,
      recessMinutes: safeRecessMin,
      defaultPeriodMinutes: safePeriodMin,
      defaultBreakMinutes: safeBreakMin,
    });
    await onApplyGlobalTimes(generated);
    setPeriodGrid(generated);
    setNotice(
      `تم حفظ مكان الفرصة (بعد الحصة ${safeAfter}) ومدتها (${safeRecessMin} دقيقة) محلياً وتحديث جدول كافة الصفوف`
    );
  };

  const handleSaveGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateSettings({
      schoolName: schoolName.trim() || settings.schoolName,
      motto: motto.trim() || settings.motto,
      principalName: principalName.trim() || settings.principalName,
      backgroundUrl: backgroundUrl.trim() || settings.backgroundUrl,
      defaultPeriodMinutes,
      defaultBreakMinutes,
    });
    setNotice('تم حفظ الإعدادات العامة بنجاح في قاعدة البيانات المحلية');
  };

  const toggleSchoolDay = async (day: ArabicDayName) => {
    const exists = settings.schoolDays.includes(day);
    const nextDays = exists
      ? settings.schoolDays.filter((d) => d !== day)
      : [...settings.schoolDays, day];
    if (nextDays.length === 0) {
      setNotice('يجب الإبقاء على يوم دراسي واحد على الأقل');
      return;
    }
    await onUpdateSettings({ schoolDays: nextDays });
  };

  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const url = String(reader.result || '');
      setBackgroundUrl(url);
      await onUpdateSettings({ backgroundUrl: url });
      setNotice('تم تحديث صورة خلفية المدرسة بنجاح');
    };
    reader.readAsDataURL(file);
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      await onRestoreBackup(parsed);
      setNotice('تمت استعادة النسخة الاحتياطية لقاعدة البيانات بنجاح');
    } catch {
      setNotice('تعذر قراءة ملف النسخة الاحتياطية');
    }
    e.target.value = '';
  };

  return (
    <div className="royal-glass-panel rounded-3xl p-4 lg:p-6 flex flex-col gap-5">
      <div className="border-b border-amber-300/30 pb-3">
        <h2 className="text-xl lg:text-2xl font-black metallic-gold-text">
          الإعدادات العامة وإدارة النظام
        </h2>
        <p className="text-xs sm:text-sm text-sky-100">
          التحكم الكامل ببيانات المدرسة، أوقات الحصص والاستراحات، المواد، المعلمين، والنسخ الاحتياطي المحلي
        </p>
      </div>

      {notice && (
        <div
          role="status"
          data-testid="settings-notice"
          className="rounded-xl bg-emerald-950/80 border border-emerald-400/60 px-4 py-2 text-sm font-bold text-emerald-200"
        >
          {notice}
        </div>
      )}

      {/* Principal Recess Controls (مكان الفرصة ووقت الفرصة وحفظها محلياً) */}
      <form
        onSubmit={handleSaveRecessAndTimes}
        data-testid="recess-settings-form"
        className="bg-slate-950/75 rounded-2xl p-4 border-2 border-amber-400/50 flex flex-col gap-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-300/20 pb-2">
          <div>
            <h3 className="text-base font-black text-amber-300">
              إدارة مكان الفرصة ووقت الفرصة (صفحة المدير)
            </h3>
            <p className="text-xs text-sky-200">
              حدد الحصة التي تسبق الفرصة ومدتها وسيتم إعادة احتساب جميع الحصص تلقائياً وحفظها محلياً في قاعدة البيانات دون فقدانها عند إغلاق البرنامج
            </p>
          </div>
          <div
            data-testid="recess-preview"
            className="rounded-xl bg-emerald-950/75 border border-emerald-400/50 px-3 py-1.5 text-xs font-extrabold text-emerald-200"
          >
            الفرصة {PERIOD_ORDINAL_LABELS[previewRecessSummary.afterPeriod]} •{' '}
            <span dir="ltr" className="font-digits text-amber-200">
              {previewRecessSummary.startTime} - {previewRecessSummary.endTime}
            </span>{' '}
            ({previewRecessSummary.durationMinutes} دقيقة)
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <div>
            <label
              htmlFor="set-first-period-start"
              className="block text-xs font-bold text-sky-200 mb-1"
            >
              بداية الحصة الأولى
            </label>
            <input
              id="set-first-period-start"
              type="time"
              dir="ltr"
              value={firstPeriodStartTime}
              onChange={(e) => setFirstPeriodStartTime(e.target.value)}
              className="w-full rounded-xl bg-slate-900 border border-sky-400/40 px-3 py-2 text-sm text-white font-digits"
            />
          </div>

          <div>
            <label
              htmlFor="set-recess-after"
              className="block text-xs font-bold text-sky-200 mb-1"
            >
              مكان الفرصة (بعد أي حصة)
            </label>
            <select
              id="set-recess-after"
              value={recessAfterPeriod}
              onChange={(e) => setRecessAfterPeriod(Number(e.target.value))}
              className="w-full rounded-xl bg-slate-900 border border-amber-400/50 px-3 py-2 text-sm text-amber-200 font-bold"
            >
              {[1, 2, 3, 4, 5, 6].map((num) => (
                <option key={num} value={num}>
                  {PERIOD_ORDINAL_LABELS[num]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="set-recess-minutes"
              className="block text-xs font-bold text-sky-200 mb-1"
            >
              وقت / مدة الفرصة (دقيقة)
            </label>
            <input
              id="set-recess-minutes"
              type="number"
              min={1}
              max={60}
              value={recessMinutes}
              onChange={(e) => setRecessMinutes(Number(e.target.value))}
              className="w-full rounded-xl bg-slate-900 border border-emerald-400/50 px-3 py-2 text-sm text-emerald-300 font-digits font-bold"
            />
          </div>

          <button
            type="submit"
            data-testid="save-recess-btn"
            className="gold-plaque-3d rounded-xl py-2.5 px-4 text-slate-950 font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Action3DIcon name="save" className="w-5 h-5" />
            حفظ وتثبيت وقت الفرصة ومكانها
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* School Identity & Durations */}
        <form
          onSubmit={handleSaveGeneral}
          className="xl:col-span-6 bg-slate-950/60 rounded-2xl p-4 border border-amber-300/30 flex flex-col gap-3"
        >
          <h3 className="text-base font-black text-amber-300">
            بيانات المدرسة والإدارة
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="set-school-name"
                className="block text-xs font-bold text-sky-200 mb-1"
              >
                اسم المدرسة
              </label>
              <input
                id="set-school-name"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-sky-400/40 px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label
                htmlFor="set-principal"
                className="block text-xs font-bold text-sky-200 mb-1"
              >
                اسم المدير
              </label>
              <input
                id="set-principal"
                value={principalName}
                onChange={(e) => setPrincipalName(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-sky-400/40 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="set-motto"
              className="block text-xs font-bold text-sky-200 mb-1"
            >
              شعار المدرسة
            </label>
            <input
              id="set-motto"
              value={motto}
              onChange={(e) => setMotto(e.target.value)}
              className="w-full rounded-xl bg-slate-900 border border-sky-400/40 px-3 py-2 text-sm text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="set-period-min"
                className="block text-xs font-bold text-sky-200 mb-1"
              >
                مدة الحصة الافتراضية (دقيقة)
              </label>
              <input
                id="set-period-min"
                type="number"
                min={10}
                max={120}
                value={defaultPeriodMinutes}
                onChange={(e) => setDefaultPeriodMinutes(Number(e.target.value))}
                className="w-full rounded-xl bg-slate-900 border border-sky-400/40 px-3 py-2 text-sm text-white font-digits"
              />
            </div>
            <div>
              <label
                htmlFor="set-break-min"
                className="block text-xs font-bold text-sky-200 mb-1"
              >
                مدة الاستراحة الافتراضية (دقيقة)
              </label>
              <input
                id="set-break-min"
                type="number"
                min={1}
                max={45}
                value={defaultBreakMinutes}
                onChange={(e) => setDefaultBreakMinutes(Number(e.target.value))}
                className="w-full rounded-xl bg-slate-900 border border-sky-400/40 px-3 py-2 text-sm text-white font-digits"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-sky-200 mb-1">
              صورة الخلفية (تغيير من الجهاز أو استعادة الافتراضية)
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <label className="rounded-xl px-3 py-2 text-xs font-bold bg-sky-800 hover:bg-sky-700 text-white cursor-pointer flex items-center gap-1.5">
                <Action3DIcon name="upload" className="w-4 h-4" />
                اختيار صورة خلفية
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleBgUpload}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={async () => {
                  const defBg =
                    '/src/assets/images/school_campus_bg_1796576270123.jpg';
                  setBackgroundUrl(defBg);
                  await onUpdateSettings({ backgroundUrl: defBg });
                  setNotice('تمت استعادة خلفية المدرسة الافتراضية');
                }}
                className="rounded-xl px-3 py-2 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-sky-100 cursor-pointer"
              >
                استعادة الخلفية الأصلية
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="gold-plaque-3d rounded-xl py-2.5 px-4 text-slate-950 font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Action3DIcon name="save" className="w-5 h-5" />
            حفظ الإعدادات الأساسية
          </button>

          {/* Locked Copyright Notice */}
          <div className="rounded-xl bg-slate-900/90 border border-amber-400/40 p-3 text-xs text-amber-100">
            <div className="font-bold text-amber-300 mb-1">
              حقوق الملكية الفكرية (محمية وغير قابلة للتعديل):
            </div>
            <div>
              {IMMUTABLE_COPYRIGHT_PREFIX}
              <span className="bassam-metallic-gold">{IMMUTABLE_TEACHER_NAME}</span>
              {IMMUTABLE_COPYRIGHT_SUFFIX}
            </div>
          </div>
        </form>

        {/* Visual Motion, Clock & School Days */}
        <div className="xl:col-span-6 bg-slate-950/60 rounded-2xl p-4 border border-sky-300/25 flex flex-col gap-3.5">
          <h3 className="text-base font-black text-amber-300">
            إعدادات الساعة والمجسمات ثلاثية الأبعاد وأيام الدوام
          </h3>

          <div>
            <div className="text-xs font-bold text-sky-200 mb-2">
              أيام الدراسة المعتمدة:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ALL_DAYS.map((day) => {
                const active = settings.schoolDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleSchoolDay(day)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      active
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-900 text-slate-400'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label className="flex items-center justify-between bg-slate-900/80 rounded-xl px-3 py-2.5 border border-sky-400/25 cursor-pointer">
              <span className="text-xs font-bold text-white">حركة الجرس الذهبي</span>
              <input
                type="checkbox"
                checked={settings.bellAnimationEnabled}
                onChange={(e) =>
                  onUpdateSettings({ bellAnimationEnabled: e.target.checked })
                }
                className="accent-amber-400 w-4 h-4"
              />
            </label>

            <label className="flex items-center justify-between bg-slate-900/80 rounded-xl px-3 py-2.5 border border-sky-400/25 cursor-pointer">
              <span className="text-xs font-bold text-white">حركة الساعة الرملية</span>
              <input
                type="checkbox"
                checked={settings.hourglassAnimationEnabled}
                onChange={(e) =>
                  onUpdateSettings({
                    hourglassAnimationEnabled: e.target.checked,
                  })
                }
                className="accent-amber-400 w-4 h-4"
              />
            </label>

            <label className="flex items-center justify-between bg-slate-900/80 rounded-xl px-3 py-2.5 border border-sky-400/25 cursor-pointer">
              <span className="text-xs font-bold text-white">نظام 24 ساعة (HH:MM:SS)</span>
              <input
                type="checkbox"
                checked={settings.clock24h}
                onChange={(e) =>
                  onUpdateSettings({ clock24h: e.target.checked })
                }
                className="accent-amber-400 w-4 h-4"
              />
            </label>

            <label className="flex items-center justify-between bg-slate-900/80 rounded-xl px-3 py-2.5 border border-sky-400/25 cursor-pointer">
              <span className="text-xs font-bold text-white">تشغيل تلقائي مع Windows</span>
              <input
                type="checkbox"
                checked={settings.launchWithWindows}
                onChange={async (e) => {
                  const enabled = e.target.checked;
                  await onUpdateSettings({ launchWithWindows: enabled });
                  const desktopApi = (
                    window as unknown as {
                      schoolBellDesktop?: {
                        setAutoStart: (v: boolean) => Promise<void>;
                      };
                    }
                  ).schoolBellDesktop;
                  if (desktopApi?.setAutoStart) {
                    await desktopApi.setAutoStart(enabled);
                  }
                }}
                className="accent-amber-400 w-4 h-4"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex justify-between text-xs font-bold text-sky-200 mb-1">
                <span>سرعة الحركة ثلاثية الأبعاد</span>
                <span className="font-digits">{settings.animationSpeed}x</span>
              </div>
              <input
                type="range"
                aria-label="سرعة الحركة ثلاثية الأبعاد"
                min={0.5}
                max={2}
                step={0.1}
                value={settings.animationSpeed}
                onChange={(e) =>
                  onUpdateSettings({ animationSpeed: Number(e.target.value) })
                }
                className="w-full accent-amber-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-sky-200 mb-1">
                <span>مستوى الإضاءة واللمعان</span>
                <span className="font-digits">
                  {Math.round(settings.glowIntensity * 100)}%
                </span>
              </div>
              <input
                type="range"
                aria-label="مستوى الإضاءة واللمعان"
                min={0.4}
                max={1.5}
                step={0.1}
                value={settings.glowIntensity}
                onChange={(e) =>
                  onUpdateSettings({ glowIntensity: Number(e.target.value) })
                }
                className="w-full accent-amber-400"
              />
            </div>
          </div>

          {/* Clock Type & Visual Styles (Digital 4 Styles vs Analog 4 Styles + Day & Date) */}
          <div
            data-testid="clock-style-settings"
            className="border-t border-sky-300/20 pt-3 flex flex-col gap-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-black text-amber-300">
                نوع وشكل الساعة الرئيسية (مع اليوم والتاريخ)
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-testid="settings-clock-mode-digital"
                  onClick={async () => {
                    await onUpdateSettings({ clockDisplayMode: 'digital' });
                    setNotice('تم التبديل إلى الساعة الرقمية');
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                    resolveClockDisplayMode(settings.clockDisplayMode) === 'digital'
                      ? 'bg-sky-500 text-slate-950'
                      : 'bg-slate-900 text-sky-200 border border-sky-400/30'
                  }`}
                >
                  🔢 ساعة رقمية
                </button>
                <button
                  type="button"
                  data-testid="settings-clock-mode-analog"
                  onClick={async () => {
                    await onUpdateSettings({ clockDisplayMode: 'analog' });
                    setNotice('تم التبديل إلى الساعة التناظرية بعقارب');
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                    resolveClockDisplayMode(settings.clockDisplayMode) === 'analog'
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-slate-900 text-amber-200 border border-amber-400/30'
                  }`}
                >
                  🕒 ساعة بعقارب
                </button>
              </div>
            </div>

            {resolveClockDisplayMode(settings.clockDisplayMode) === 'digital' ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {DIGITAL_CLOCK_STYLES.map((style) => {
                  const selected =
                    resolveDigitalClockStyle(settings.digitalClockStyle) === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      data-testid={`settings-digital-style-${style.id}`}
                      onClick={async () => {
                        await onUpdateSettings({
                          clockDisplayMode: 'digital',
                          digitalClockStyle: style.id,
                        });
                        setNotice(`تم اختيار شكل الساعة: ${style.label}`);
                      }}
                      className={`rounded-xl p-2 flex flex-col items-center gap-1.5 border cursor-pointer transition-transform hover:scale-[1.02] ${
                        selected
                          ? 'bg-sky-900/70 border-amber-300 ring-2 ring-amber-300/60'
                          : 'bg-slate-900/80 border-sky-400/25'
                      }`}
                    >
                      <div
                        dir="ltr"
                        style={{ background: style.bgPreview, color: style.accentHex }}
                        className="w-full py-1.5 rounded-lg font-digits font-black text-xs text-center border border-white/15"
                      >
                        10:25:00
                      </div>
                      <span className="text-[11px] font-bold text-white text-center leading-tight">
                        {style.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {ANALOG_CLOCK_STYLES.map((style) => {
                  const selected =
                    resolveAnalogClockStyle(settings.analogClockStyle) === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      data-testid={`settings-analog-style-${style.id}`}
                      onClick={async () => {
                        await onUpdateSettings({
                          clockDisplayMode: 'analog',
                          analogClockStyle: style.id,
                        });
                        setNotice(`تم اختيار شكل الساعة: ${style.label}`);
                      }}
                      className={`rounded-xl p-2 flex flex-col items-center gap-1.5 border cursor-pointer transition-transform hover:scale-[1.02] ${
                        selected
                          ? 'bg-sky-900/70 border-amber-300 ring-2 ring-amber-300/60'
                          : 'bg-slate-900/80 border-sky-400/25'
                      }`}
                    >
                      <AnalogClockDial
                        styleId={style.id}
                        hourDeg={305}
                        minuteDeg={60}
                        secondDeg={150}
                        className="w-11 h-11"
                      />
                      <span className="text-[11px] font-bold text-white text-center leading-tight">
                        {style.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Fonts & Typography Management */}
          <div className="border-t border-sky-300/20 pt-3 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-black text-amber-300">
                إدارة الخطوط وحجم النصوص
              </div>
              <button
                type="button"
                onClick={async () => {
                  await onUpdateSettings({
                    arabicFont: DEFAULT_ARABIC_FONT_ID,
                    digitsFont: DEFAULT_DIGITS_FONT_ID,
                    fontScale: DEFAULT_FONT_SCALE,
                  });
                  setNotice('تمت استعادة الخطوط الافتراضية بنجاح');
                }}
                className="rounded-lg bg-slate-800 hover:bg-slate-700 px-2.5 py-1 text-[11px] font-bold text-sky-100 cursor-pointer"
              >
                استعادة الخطوط الافتراضية
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="set-arabic-font"
                  className="block text-[11px] font-bold text-sky-200 mb-1"
                >
                  خط النصوص والعناوين العربية
                </label>
                <select
                  id="set-arabic-font"
                  value={settings.arabicFont || DEFAULT_ARABIC_FONT_ID}
                  onChange={async (e) => {
                    await onUpdateSettings({ arabicFont: e.target.value });
                    setNotice('تم تحديث خط النصوص العربية');
                  }}
                  className="w-full rounded-xl bg-slate-900 border border-sky-400/40 px-2.5 py-2 text-xs text-white"
                >
                  {ARABIC_FONT_PRESETS.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="set-digits-font"
                  className="block text-[11px] font-bold text-sky-200 mb-1"
                >
                  خط الساعة الرقمية والأرقام
                </label>
                <select
                  id="set-digits-font"
                  value={settings.digitsFont || DEFAULT_DIGITS_FONT_ID}
                  onChange={async (e) => {
                    await onUpdateSettings({ digitsFont: e.target.value });
                    setNotice('تم تحديث خط الساعة والأرقام');
                  }}
                  className="w-full rounded-xl bg-slate-900 border border-sky-400/40 px-2.5 py-2 text-xs text-white"
                >
                  {DIGITS_FONT_PRESETS.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-sky-200 mb-1">
                <span>حجم الخط العام للبرنامج</span>
                <span className="font-digits">
                  {Math.round(clampFontScale(settings.fontScale) * 100)}%
                </span>
              </div>
              <input
                type="range"
                aria-label="حجم الخط العام للبرنامج"
                min={0.85}
                max={1.25}
                step={0.05}
                value={clampFontScale(settings.fontScale)}
                onChange={(e) =>
                  onUpdateSettings({ fontScale: Number(e.target.value) })
                }
                className="w-full accent-amber-400"
              />
            </div>

            <div
              data-testid="font-preview-box"
              className="rounded-xl bg-slate-900/80 border border-amber-300/30 px-3 py-2 flex items-center justify-between gap-3"
            >
              <div
                style={{
                  fontFamily: resolveArabicFontPreset(settings.arabicFont).cssFamily,
                }}
                className="text-xs sm:text-sm font-bold text-amber-200 truncate"
              >
                معاينة الخط: {schoolName || settings.schoolName}
              </div>
              <div
                dir="ltr"
                style={{
                  fontFamily: resolveDigitsFontPreset(settings.digitsFont).cssFamily,
                }}
                className="text-base font-extrabold text-sky-300 shrink-0"
              >
                08:45:00
              </div>
            </div>
          </div>

          {/* Backup & Windows Desktop Packaging */}
          <div className="border-t border-sky-300/20 pt-3 flex flex-col gap-2">
            <div className="text-xs font-black text-amber-300 flex items-center gap-1.5">
              <Action3DIcon name="database" className="w-4 h-4" />
              النسخ الاحتياطي لقاعدة البيانات وتطبيق سطح المكتب (Windows 7–11 x64)
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href="/api/backup/sqlite"
                download="schoolbell.db"
                className="rounded-xl px-3 py-1.5 text-xs font-bold bg-emerald-700 hover:bg-emerald-600 text-white flex items-center gap-1.5"
              >
                <Action3DIcon name="download" className="w-4 h-4" />
                تحميل قاعدة البيانات (SQLite .db)
              </a>
              <a
                href="/api/backup/json"
                download="schoolbell-backup.json"
                className="rounded-xl px-3 py-1.5 text-xs font-bold bg-sky-700 hover:bg-sky-600 text-white flex items-center gap-1.5"
              >
                <Action3DIcon name="download" className="w-4 h-4" />
                نسخة احتياطية شاملة (JSON)
              </a>
              <label className="rounded-xl px-3 py-1.5 text-xs font-bold bg-indigo-700 hover:bg-indigo-600 text-white flex items-center gap-1.5 cursor-pointer">
                <Action3DIcon name="upload" className="w-4 h-4" />
                استعادة نسخة احتياطية
                <input
                  type="file"
                  accept=".json"
                  onChange={handleRestoreFile}
                  className="hidden"
                />
              </label>
            </div>
            <div className="rounded-xl bg-slate-900/70 border border-sky-300/20 p-2.5 text-[11px] text-sky-200 flex items-start gap-2">
              <Action3DIcon name="monitor" className="w-5 h-5 mt-0.5" />
              <span>
                حزمة التثبيت لنظام Windows 7 / 8 / 10 / 11 (64-bit) مضمنة داخل مجلد المشروع عبر ملف{' '}
                <code dir="ltr" className="text-amber-300 font-digits">
                  electron-builder.win7.json
                </code>{' '}
                (Electron 22 LTS + SQLite محلي دون إنترنت).
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Global Period Times + Subjects + Teachers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Global Period Times */}
        <div className="bg-slate-950/60 rounded-2xl p-4 border border-sky-300/25 flex flex-col gap-2.5">
          <h3 className="text-sm font-black text-amber-300">
            تعديل أوقات الحصص الموحدة لكافة الصفوف (دقائق الاستراحة باللون الأخضر)
          </h3>
          <div className="flex flex-col gap-1.5 max-h-[240px] overflow-auto">
            {periodGrid.map((row, idx) => {
              const isRecessRow = row.periodNumber === recessAfterPeriod;
              return (
                <div
                  key={row.periodNumber}
                  data-testid={`period-grid-row-${row.periodNumber}`}
                  className={`grid grid-cols-[54px_1fr_1fr_56px] items-center gap-1.5 text-xs rounded-lg px-1 py-0.5 ${
                    isRecessRow ? 'bg-amber-500/15 border border-amber-400/50' : ''
                  }`}
                >
                  <span className="font-bold text-white whitespace-nowrap">
                    ح{row.periodNumber}
                    {isRecessRow ? ' ★' : ''}
                  </span>
                  <input
                    type="time"
                    dir="ltr"
                    aria-label={`بداية الحصة ${row.periodNumber}`}
                    value={row.startTime}
                    onChange={(e) => {
                      const next = [...periodGrid];
                      next[idx] = { ...row, startTime: e.target.value };
                      setPeriodGrid(next);
                    }}
                    className="w-full rounded bg-slate-900 border border-sky-400/30 px-1.5 py-1 text-white font-digits"
                  />
                  <input
                    type="time"
                    dir="ltr"
                    aria-label={`نهاية الحصة ${row.periodNumber}`}
                    value={row.endTime}
                    onChange={(e) => {
                      const next = [...periodGrid];
                      next[idx] = { ...row, endTime: e.target.value };
                      setPeriodGrid(next);
                    }}
                    className="w-full rounded bg-slate-900 border border-sky-400/30 px-1.5 py-1 text-white font-digits"
                  />
                  <input
                    type="number"
                    aria-label={`استراحة الحصة ${row.periodNumber}`}
                    min={0}
                    max={90}
                    value={row.breakMinutes}
                    onChange={(e) => {
                      const next = [...periodGrid];
                      next[idx] = {
                        ...row,
                        breakMinutes: Number(e.target.value),
                      };
                      setPeriodGrid(next);
                    }}
                    className="w-full rounded bg-slate-900 border border-sky-400/30 px-1.5 py-1 text-emerald-300 font-digits text-center"
                  />
                </div>
              );
            })}
          </div>
          <button
            type="button"
            data-testid="apply-global-times-btn"
            onClick={async () => {
              const recessRow = periodGrid.find(
                (r) => r.periodNumber === recessAfterPeriod
              );
              await onUpdateSettings({
                firstPeriodStartTime:
                  periodGrid[0]?.startTime || firstPeriodStartTime,
                recessAfterPeriod: clampRecessAfterPeriod(recessAfterPeriod),
                recessMinutes: recessRow
                  ? clampRecessMinutes(recessRow.breakMinutes)
                  : clampRecessMinutes(recessMinutes),
              });
              await onApplyGlobalTimes(periodGrid);
              setNotice('تم حفظ وتعميم أوقات الحصص والفرصة محلياً على جميع الصفوف والأيام');
            }}
            className="rounded-xl bg-sky-700 hover:bg-sky-600 py-2 text-xs font-bold text-white cursor-pointer"
          >
            تطبيق الأوقات على كافة الصفوف
          </button>
        </div>

        {/* Subjects Manager */}
        <div className="bg-slate-950/60 rounded-2xl p-4 border border-sky-300/25 flex flex-col gap-2.5">
          <h3 className="text-sm font-black text-amber-300">
            إدارة المواد الدراسية ({subjects.length})
          </h3>
          <div className="flex gap-1.5">
            <input
              value={newSubjName}
              onChange={(e) => setNewSubjName(e.target.value)}
              placeholder="اسم المادة الجديدة..."
              className="flex-1 rounded-lg bg-slate-900 border border-sky-400/30 px-2.5 py-1.5 text-xs text-white"
            />
            <select
              aria-label="أيقونة المادة"
              value={newSubjIcon}
              onChange={(e) => setNewSubjIcon(e.target.value)}
              className="rounded-lg bg-slate-900 border border-sky-400/30 px-2 py-1.5 text-xs text-white"
            >
              <option value="arabic">كتاب</option>
              <option value="math">آلة حاسبة</option>
              <option value="science">علوم</option>
              <option value="physics">ذرة</option>
              <option value="cs">حاسوب</option>
              <option value="geography">كرة أرضية</option>
              <option value="art">فنون</option>
            </select>
            <select
              aria-label="لون بطاقة المادة"
              value={newSubjColor}
              onChange={(e) =>
                setNewSubjColor(
                  e.target.value as SubjectDefinition['colorTheme']
                )
              }
              className="rounded-lg bg-slate-900 border border-sky-400/30 px-2 py-1.5 text-xs text-white"
            >
              <option value="blue">أزرق</option>
              <option value="emerald">أخضر</option>
              <option value="purple">بنفسجي</option>
              <option value="orange">برتقالي</option>
              <option value="cyan">سماوي</option>
              <option value="pink">وردي</option>
              <option value="amber">ذهبي</option>
            </select>
            <button
              type="button"
              onClick={async () => {
                if (!newSubjName.trim()) return;
                await onAddSubject(newSubjName.trim(), newSubjIcon, newSubjColor);
                setNewSubjName('');
                setNotice('تمت إضافة المادة الجديدة للمنهاج');
              }}
              aria-label="إضافة مادة"
              className="rounded-lg bg-amber-400 text-slate-950 px-2 py-1 font-black text-xs cursor-pointer flex items-center justify-center"
            >
              <Action3DIcon name="plus" className="w-5 h-5" />
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-[200px] overflow-auto">
            {subjects.map((s) => (
              <div
                key={s.id}
                className="flex items-center gap-1.5 bg-slate-900 border border-sky-300/20 rounded-lg px-2.5 py-1 text-xs"
              >
                <span>{s.name}</span>
                {s.isCustom && (
                  <button
                    type="button"
                    aria-label={`حذف ${s.name}`}
                    onClick={() => onDeleteSubject(s.id)}
                    className="text-red-400 hover:text-red-300 cursor-pointer"
                  >
                    <Action3DIcon name="trash" className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Teachers Manager */}
        <div className="bg-slate-950/60 rounded-2xl p-4 border border-sky-300/25 flex flex-col gap-2.5">
          <h3 className="text-sm font-black text-amber-300">
            أسماء المعلمين ({teachers.length})
          </h3>
          <div className="flex gap-1.5">
            <input
              value={newTeacherName}
              onChange={(e) => setNewTeacherName(e.target.value)}
              placeholder="اسم المعلم..."
              className="flex-1 rounded-lg bg-slate-900 border border-sky-400/30 px-2.5 py-1.5 text-xs text-white"
            />
            <input
              value={newTeacherSpec}
              onChange={(e) => setNewTeacherSpec(e.target.value)}
              placeholder="التخصص"
              className="w-24 rounded-lg bg-slate-900 border border-sky-400/30 px-2 py-1.5 text-xs text-white"
            />
            <button
              type="button"
              onClick={async () => {
                if (!newTeacherName.trim()) return;
                await onAddTeacher(newTeacherName.trim(), newTeacherSpec.trim());
                setNewTeacherName('');
                setNewTeacherSpec('');
                setNotice('تمت إضافة المعلم إلى القائمة');
              }}
              aria-label="إضافة معلم"
              className="rounded-lg bg-amber-400 text-slate-950 px-2 py-1 font-black text-xs cursor-pointer flex items-center justify-center"
            >
              <Action3DIcon name="plus" className="w-5 h-5" />
            </button>
          </div>
          <div className="flex flex-col gap-1 max-h-[200px] overflow-auto">
            {teachers.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between bg-slate-900 border border-sky-300/20 rounded-lg px-2.5 py-1.5 text-xs"
              >
                <span>
                  <strong className="text-white">{t.name}</strong>{' '}
                  {t.specialty && (
                    <span className="text-sky-300">({t.specialty})</span>
                  )}
                </span>
                <button
                  type="button"
                  aria-label={`حذف ${t.name}`}
                  onClick={() => onDeleteTeacher(t.id)}
                  className="text-red-400 hover:text-red-300 cursor-pointer"
                >
                  <Action3DIcon name="trash" className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
});
