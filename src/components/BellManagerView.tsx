import React, { useState } from 'react';
import {
  BellEventKey,
  CustomSoundMeta,
  SchoolSettings,
  SoundProfile,
} from '../shared/types';
import { Action3DIcon } from './threeD/Action3DIcon';

interface BellManagerViewProps {
  settings: SchoolSettings;
  customSounds: CustomSoundMeta[];
  onUpdateSettings: (next: Partial<SchoolSettings>) => Promise<void>;
  onUploadSound: (
    eventKey: BellEventKey,
    fileName: string,
    mimeType: string,
    dataUrl: string
  ) => Promise<void>;
  onDeleteCustomSound: (eventKey: BellEventKey) => Promise<void>;
  onTestBell: (eventKey: BellEventKey | 'manual_test') => Promise<void>;
}

const EVENT_ROWS: Array<{ key: BellEventKey; title: string; subtitle: string }> = [
  {
    key: 'period_start',
    title: 'صوت بداية الحصة',
    subtitle: 'يعمل تلقائياً عند دخول وقت الحصة الدراسية',
  },
  {
    key: 'period_end',
    title: 'صوت نهاية الحصة',
    subtitle: 'يعمل تلقائياً عند انتهاء الحصة الأخيرة أو بدون استراحة',
  },
  {
    key: 'break_start',
    title: 'صوت بداية الاستراحة',
    subtitle: 'يعمل تلقائياً عند انتهاء الحصة وبداية استراحة 5 دقائق',
  },
  {
    key: 'break_end',
    title: 'صوت نهاية الاستراحة',
    subtitle: 'ينبه الطلاب للاستعداد للحصة التالية',
  },
];

const BELL_OPTIONS: Array<{ value: SoundProfile['bellType']; label: string }> = [
  { value: 'classic_brass', label: 'جرس نحاسي كلاسيكي (مدرسي)' },
  { value: 'double_school_bell', label: 'رنين مزدوج قوي' },
  { value: 'westminster_chime', label: 'نغمة استراحة موسيقية هادئة' },
  { value: 'soft_tone', label: 'تنبيه ناعم ثلاثي النغمات' },
  { value: 'custom', label: 'ملف صوتي مخصص من الكمبيوتر' },
];

export const BellManagerView: React.FC<BellManagerViewProps> = React.memo(({
  settings,
  customSounds,
  onUpdateSettings,
  onUploadSound,
  onDeleteCustomSound,
  onTestBell,
}) => {
  const [statusMsg, setStatusMsg] = useState('');

  const handleFileChange = async (
    eventKey: BellEventKey,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setStatusMsg('يرجى اختيار ملف صوتي بحجم أقل من 4 ميجابايت');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      await onUploadSound(eventKey, file.name, file.type || 'audio/mpeg', dataUrl);
      await onUpdateSettings({
        soundProfiles: {
          ...settings.soundProfiles,
          [eventKey]: { bellType: 'custom', customFileName: file.name },
        },
      });
      setStatusMsg(`تم رفع وحفظ الصوت المخصص (${file.name}) محلياً دون إنترنت`);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const restoreDefaults = async () => {
    for (const row of EVENT_ROWS) {
      await onDeleteCustomSound(row.key);
    }
    await onUpdateSettings({
      volume: 85,
      autoBellEnabled: true,
      bellPaused: false,
      soundProfiles: {
        period_start: { bellType: 'classic_brass' },
        period_end: { bellType: 'double_school_bell' },
        break_start: { bellType: 'westminster_chime' },
        break_end: { bellType: 'classic_brass' },
      },
    });
    setStatusMsg('تمت استعادة جميع الأصوات الافتراضية بنجاح');
  };

  return (
    <div className="royal-glass-panel rounded-3xl p-4 lg:p-6 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-300/30 pb-3">
        <div>
          <h2 className="text-xl lg:text-2xl font-black metallic-gold-text">
            إدارة الجرس والأصوات المدرسية
          </h2>
          <p className="text-xs sm:text-sm text-sky-100">
            تعمل جميع الأصوات المدمجة والمرفوعة محلياً بنسبة 100% دون الحاجة إلى الإنترنت
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onTestBell('manual_test')}
            data-testid="test-bell-btn"
            className="gold-plaque-3d rounded-xl px-4 py-2 text-sm font-black text-slate-950 flex items-center gap-2 cursor-pointer"
          >
            <Action3DIcon name="bell" className="w-5 h-5" />
            اختبار الجرس الآن
          </button>
          <button
            type="button"
            onClick={restoreDefaults}
            className="rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold bg-slate-800 hover:bg-slate-700 border border-sky-300/40 text-white flex items-center gap-1.5 cursor-pointer"
          >
            <Action3DIcon name="reset" className="w-5 h-5" />
            استعادة الافتراضي
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          role="status"
          className="rounded-xl bg-emerald-950/80 border border-emerald-400/60 px-4 py-2 text-sm font-bold text-emerald-200"
        >
          {statusMsg}
        </div>
      )}

      {/* Global Volume & Auto/Pause Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-slate-950/60 rounded-2xl p-4 border border-sky-300/25 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-amber-300 flex items-center gap-2">
              <Action3DIcon name="volume" className="w-5 h-5" />
              مستوى الصوت العام
            </span>
            <span className="font-digits text-sm font-black text-white">
              {settings.volume}%
            </span>
          </div>
          <input
            type="range"
            aria-label="مستوى الصوت العام"
            min={0}
            max={100}
            value={settings.volume}
            onChange={(e) => onUpdateSettings({ volume: Number(e.target.value) })}
            className="w-full accent-amber-400 cursor-pointer"
          />
        </div>

        <button
          type="button"
          onClick={() =>
            onUpdateSettings({ autoBellEnabled: !settings.autoBellEnabled })
          }
          className={`rounded-2xl p-4 border flex items-center justify-between cursor-pointer transition-colors ${
            settings.autoBellEnabled
              ? 'bg-emerald-950/65 border-emerald-400/60 text-emerald-100'
              : 'bg-slate-950/60 border-slate-600 text-slate-300'
          }`}
        >
          <div className="text-right">
            <div className="text-sm font-black">تفعيل الجرس التلقائي</div>
            <div className="text-xs opacity-80">
              {settings.autoBellEnabled
                ? 'مُفعّل ويعمل حسب الجدول الأسبوعي'
                : 'متوقف حالياً'}
            </div>
          </div>
          <Action3DIcon name="play" className="w-8 h-8" />
        </button>

        <button
          type="button"
          onClick={() => onUpdateSettings({ bellPaused: !settings.bellPaused })}
          className={`rounded-2xl p-4 border flex items-center justify-between cursor-pointer transition-colors ${
            settings.bellPaused
              ? 'bg-red-950/70 border-red-400/70 text-red-100'
              : 'bg-slate-950/60 border-sky-300/25 text-sky-100'
          }`}
        >
          <div className="text-right">
            <div className="text-sm font-black">إيقاف الجرس مؤقتاً (كتم)</div>
            <div className="text-xs opacity-80">
              {settings.bellPaused
                ? 'تم إيقاف الرنين مؤقتاً (مثلاً أثناء الامتحانات)'
                : 'الرنين نشط'}
            </div>
          </div>
          <Action3DIcon name="pause" className="w-8 h-8" />
        </button>
      </div>

      {/* 4 Independent Sound Event Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {EVENT_ROWS.map((row) => {
          const profile = settings.soundProfiles[row.key];
          const customMeta = customSounds.find((c) => c.eventKey === row.key);
          return (
            <div
              key={row.key}
              className="bg-slate-950/60 rounded-2xl p-4 border border-amber-300/25 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-black text-amber-300">
                    {row.title}
                  </h3>
                  <p className="text-xs text-sky-200">{row.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onTestBell(row.key)}
                  className="rounded-xl bg-sky-700 hover:bg-sky-600 px-3 py-1.5 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Action3DIcon name="play" className="w-4 h-4" />
                  معاينة الصوت
                </button>
              </div>

              <div>
                <label
                  htmlFor={`sound-select-${row.key}`}
                  className="block text-xs font-bold text-sky-200 mb-1"
                >
                  النغمة المختارة
                </label>
                <select
                  id={`sound-select-${row.key}`}
                  value={profile.bellType}
                  onChange={(e) =>
                    onUpdateSettings({
                      soundProfiles: {
                        ...settings.soundProfiles,
                        [row.key]: {
                          ...profile,
                          bellType: e.target.value as SoundProfile['bellType'],
                        },
                      },
                    })
                  }
                  className="w-full rounded-xl bg-slate-900 border border-sky-400/40 px-3 py-2 text-xs sm:text-sm text-white"
                >
                  {BELL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <label className="rounded-xl px-3 py-1.5 text-xs font-bold bg-indigo-800/80 hover:bg-indigo-700 border border-indigo-300/40 text-white flex items-center gap-1.5 cursor-pointer">
                  <Action3DIcon name="upload" className="w-4 h-4" />
                  رفع ملف صوتي من الكمبيوتر
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={(e) => handleFileChange(row.key, e)}
                    className="hidden"
                  />
                </label>

                {customMeta && (
                  <span className="text-xs text-emerald-300 font-bold truncate max-w-[180px]">
                    ملف مرفق: {customMeta.fileName}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});
