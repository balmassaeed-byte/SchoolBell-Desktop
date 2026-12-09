import React, {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { GradeScheduleModal } from './components/GradeScheduleModal';
import { HomeDashboard } from './components/HomeDashboard';
import { AnimatedGoldenBell } from './components/threeD/AnimatedGoldenBell';
import { AnimatedJordanFlag } from './components/threeD/AnimatedJordanFlag';
import { Nav3DIcon, NavIconType } from './components/threeD/Nav3DIcon';
import { GoldStar3D } from './components/threeD/Props3D';
import {
  buildGoogleFontsHref,
  clampFontScale,
  DEFAULT_ARABIC_FONT_ID,
  DEFAULT_DIGITS_FONT_ID,
  DEFAULT_FONT_SCALE,
  resolveArabicFontPreset,
  resolveDigitsFontPreset,
} from './shared/fonts';
import { computeSchoolState, detectBellTrigger, getArabicDayName } from './shared/scheduler';
import { DEFAULT_SUBJECTS, DEFAULT_TEACHERS } from './shared/subjects';
import {
  ArabicDayName,
  BellEventKey,
  BellLogEntry,
  CustomSoundMeta,
  GradeCurrentCardState,
  GradeId,
  IMMUTABLE_COPYRIGHT_PREFIX,
  IMMUTABLE_COPYRIGHT_SUFFIX,
  IMMUTABLE_TEACHER_NAME,
  ScheduleSlot,
  SchoolSettings,
  SubjectDefinition,
  TeacherDefinition,
} from './shared/types';
import { bellAudio } from './utils/bellAudio';

const ScheduleManagerView = lazy(() =>
  import('./components/ScheduleManagerView').then((m) => ({
    default: m.ScheduleManagerView,
  }))
);
const BellManagerView = lazy(() =>
  import('./components/BellManagerView').then((m) => ({
    default: m.BellManagerView,
  }))
);
const ReportsView = lazy(() =>
  import('./components/ReportsView').then((m) => ({
    default: m.ReportsView,
  }))
);
const SettingsView = lazy(() =>
  import('./components/SettingsView').then((m) => ({
    default: m.SettingsView,
  }))
);

type AppTab = 'home' | 'schedule' | 'bell' | 'reports' | 'settings';

const FALLBACK_SETTINGS: SchoolSettings = {
  schoolName: 'مدرسة الحميدية الثانوية للبنين',
  motto: 'بالعلم نرتقي ... وبالقيم نتميز',
  principalName: 'أحمد هلال الشبار',
  backgroundUrl: '/src/assets/images/school_campus_bg_1796576270123.jpg',
  defaultPeriodMinutes: 45,
  defaultBreakMinutes: 5,
  firstPeriodStartTime: '08:00',
  recessAfterPeriod: 3,
  recessMinutes: 15,
  schoolDays: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'],
  volume: 85,
  autoBellEnabled: true,
  bellPaused: false,
  bellAnimationEnabled: true,
  hourglassAnimationEnabled: true,
  animationSpeed: 1,
  glowIntensity: 1,
  clock24h: true,
  clockDisplayMode: 'digital',
  digitalClockStyle: 'royal_classic',
  analogClockStyle: 'royal_roman',
  launchWithWindows: false,
  arabicFont: DEFAULT_ARABIC_FONT_ID,
  digitsFont: DEFAULT_DIGITS_FONT_ID,
  fontScale: DEFAULT_FONT_SCALE,
  soundProfiles: {
    period_start: { bellType: 'classic_brass' },
    period_end: { bellType: 'double_school_bell' },
    break_start: { bellType: 'westminster_chime' },
    break_end: { bellType: 'classic_brass' },
  },
};

const NAV_ITEMS: Array<{ id: AppTab; label: string; icon: NavIconType }> = [
  { id: 'home', label: 'الصفحة الرئيسية', icon: 'home' },
  { id: 'schedule', label: 'إدارة الجدول', icon: 'schedule' },
  { id: 'bell', label: 'إدارة الجرس', icon: 'bell' },
  { id: 'reports', label: 'التقارير والإحصائيات', icon: 'reports' },
  { id: 'settings', label: 'الإعدادات العامة', icon: 'settings' },
];

/**
 * Isolated 1Hz clock container so second-by-second ticks only update HomeDashboard
 * and never re-render AppHeader, AppNav, AppFooter, or secondary tabs.
 */
const LiveHomeDashboard: React.FC<{
  schedules: ScheduleSlot[];
  subjects: SubjectDefinition[];
  settings: SchoolSettings;
  onSelectGrade: (card: GradeCurrentCardState) => void;
  onUpdateSettings: (next: Partial<SchoolSettings>) => Promise<void>;
}> = React.memo(({ schedules, subjects, settings, onSelectGrade, onUpdateSettings }) => {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    let cancelled = false;
    let timeoutId: number | null = null;

    const scheduleNext = () => {
      const msUntilNextSec = Math.max(40, 1000 - (Date.now() % 1000) + 12);
      timeoutId = window.setTimeout(() => {
        if (cancelled) return;
        setNow(new Date());
        scheduleNext();
      }, msUntilNextSec);
    };

    scheduleNext();
    return () => {
      cancelled = true;
      if (timeoutId !== null) window.clearTimeout(timeoutId);
    };
  }, []);

  const runtime = useMemo(
    () => computeSchoolState(now, schedules, subjects, settings),
    [now, schedules, subjects, settings]
  );

  return (
    <HomeDashboard
      runtime={runtime}
      settings={settings}
      onSelectGrade={onSelectGrade}
      onUpdateSettings={onUpdateSettings}
    />
  );
});

const AppHeader = React.memo<{
  schoolName: string;
  motto: string;
  isBellRinging: boolean;
  bellAnimationEnabled: boolean;
  animationSpeed: number;
  glowIntensity: number;
  onManualBell: () => void;
}>(
  ({
    schoolName,
    motto,
    isBellRinging,
    bellAnimationEnabled,
    animationSpeed,
    glowIntensity,
    onManualBell,
  }) => (
    <header
      dir="ltr"
      className="grid grid-cols-1 md:grid-cols-12 items-center gap-2 shrink-0 no-print"
    >
      <div className="md:col-span-3 flex justify-center md:justify-start">
        <AnimatedJordanFlag
          enabled={bellAnimationEnabled}
          animationSpeed={animationSpeed}
        />
      </div>

      <div
        dir="rtl"
        className="md:col-span-6 flex flex-col items-center gap-1.5 text-center"
      >
        <div className="relative flex items-center justify-center">
          <div
            aria-hidden="true"
            className="hero-title-aura pointer-events-none absolute -inset-2.5 rounded-full"
          />
          <div className="hero-title-plaque hero-title-flash royal-glass-panel relative overflow-hidden rounded-full px-6 sm:px-10 py-2 flex items-center justify-center gap-3 shadow-2xl">
            <span aria-hidden="true" className="hero-title-sparkle" style={{ top: '16%', right: '14%', animationDelay: '0s' }} />
            <span aria-hidden="true" className="hero-title-sparkle" style={{ bottom: '18%', left: '16%', animationDelay: '0.55s' }} />
            <span aria-hidden="true" className="hero-title-sparkle" style={{ top: '20%', left: '28%', animationDelay: '1.1s' }} />
            <span aria-hidden="true" className="hero-title-sparkle" style={{ bottom: '18%', right: '26%', animationDelay: '1.65s' }} />
            <GoldStar3D className="relative z-10 w-6 h-6 lg:w-7 lg:h-7" />
            <h1 className="relative z-10 hero-title-text text-xl sm:text-2xl lg:text-[32px] font-black metallic-gold-text leading-tight">
              {schoolName}
            </h1>
            <GoldStar3D className="relative z-10 w-6 h-6 lg:w-7 lg:h-7" />
          </div>
        </div>

        <div className="hero-motto-plaque royal-glass-panel rounded-full px-6 py-1 flex items-center justify-center gap-2.5">
          <GoldStar3D className="w-4 h-4" />
          <p className="hero-motto-text text-sm sm:text-base lg:text-lg font-extrabold shiny-silver-text">
            {motto}
          </p>
          <GoldStar3D className="w-4 h-4" />
        </div>
      </div>

      <div className="md:col-span-3 flex justify-center md:justify-end">
        <AnimatedGoldenBell
          isRinging={isBellRinging}
          animationEnabled={bellAnimationEnabled}
          animationSpeed={animationSpeed}
          glowIntensity={glowIntensity}
          onClick={onManualBell}
        />
      </div>
    </header>
  )
);

const AppNav = React.memo<{
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}>(({ activeTab, onSelectTab }) => (
  <nav
    aria-label="القائمة الرئيسية"
    className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 lg:gap-3 pt-0.5 shrink-0 no-print"
  >
    {NAV_ITEMS.map((item) => {
      const isActive = activeTab === item.id;
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelectTab(item.id)}
          data-testid={`nav-btn-${item.id}`}
          className={`desktop-nav-btn glossy-nav-btn rounded-full px-3.5 py-2 flex items-center justify-center gap-2 cursor-pointer ${
            isActive ? 'active' : ''
          }`}
        >
          <Nav3DIcon type={item.icon} />
          <span className="desktop-nav-label text-sm sm:text-base lg:text-lg font-black shiny-silver-text whitespace-nowrap">
            {item.label}
          </span>
        </button>
      );
    })}
  </nav>
));

const AppFooter = React.memo<{ principalName: string }>(({ principalName }) => (
  <footer
    dir="ltr"
    className="desktop-footer flex flex-col md:flex-row items-center justify-between gap-2 pt-0.5 pb-0.5 shrink-0 no-print"
  >
    <div
      dir="rtl"
      data-testid="footer-principal"
      className="footer-pill gold-plaque-3d rounded-full px-5 py-1.5 text-slate-950 font-black text-sm sm:text-base whitespace-nowrap shrink-0"
    >
      المدير: {principalName}
    </div>

    <div
      dir="rtl"
      data-testid="footer-copyright"
      className="footer-pill royal-glass-panel rounded-full px-5 sm:px-8 py-1.5 flex items-center justify-center gap-2.5 flex-1 max-w-4xl text-center"
    >
      <GoldStar3D className="w-5 h-5" />
      <p className="text-xs sm:text-sm lg:text-base font-extrabold text-amber-100 leading-snug">
        {IMMUTABLE_COPYRIGHT_PREFIX}
        <span
          data-testid="bassam-gold-name"
          className="bassam-metallic-gold text-sm sm:text-base lg:text-lg"
        >
          {IMMUTABLE_TEACHER_NAME}
        </span>
        {IMMUTABLE_COPYRIGHT_SUFFIX}
      </p>
      <GoldStar3D className="w-5 h-5" />
    </div>
  </footer>
));

const TabLoadingFallback = () => (
  <div className="royal-glass-panel rounded-3xl p-8 text-center text-sm font-bold text-sky-100">
    جاري التحميل...
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [settings, setSettings] = useState<SchoolSettings>(FALLBACK_SETTINGS);
  const [subjects, setSubjects] = useState<SubjectDefinition[]>(DEFAULT_SUBJECTS);
  const [teachers, setTeachers] = useState<TeacherDefinition[]>(DEFAULT_TEACHERS);
  const [schedules, setSchedules] = useState<ScheduleSlot[]>([]);
  const [bellLogs, setBellLogs] = useState<BellLogEntry[]>([]);
  const [customSounds, setCustomSounds] = useState<CustomSoundMeta[]>([]);
  const [isBellRinging, setIsBellRinging] = useState(false);
  const [selectedGradeModal, setSelectedGradeModal] =
    useState<GradeCurrentCardState | null>(null);
  const [editorInitialGrade, setEditorInitialGrade] = useState<GradeId | undefined>(
    undefined
  );

  const prevTickRef = useRef<Date>(new Date());
  const firedKeysRef = useRef<Set<string>>(new Set());
  const ringTimerRef = useRef<number | null>(null);
  const schedulesRef = useRef<ScheduleSlot[]>(schedules);
  const subjectsRef = useRef<SubjectDefinition[]>(subjects);
  const settingsRef = useRef<SchoolSettings>(settings);
  const customSoundsRef = useRef<CustomSoundMeta[]>(customSounds);

  schedulesRef.current = schedules;
  subjectsRef.current = subjects;
  settingsRef.current = settings;
  customSoundsRef.current = customSounds;

  // Sync CSS custom properties for animation speed, glow intensity, and typography
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--anim-speed', String(settings.animationSpeed || 1));
    root.style.setProperty('--glow-intensity', String(settings.glowIntensity || 1));

    const arabicPreset = resolveArabicFontPreset(settings.arabicFont);
    const digitsPreset = resolveDigitsFontPreset(settings.digitsFont);
    const fontScale = clampFontScale(settings.fontScale);

    root.style.setProperty('--font-arabic', arabicPreset.cssFamily);
    root.style.setProperty('--font-digits', digitsPreset.cssFamily);
    root.style.fontSize = `${Math.round(16 * fontScale * 100) / 100}px`;

    const href = buildGoogleFontsHref(arabicPreset.id, digitsPreset.id);
    const linkId = 'schoolbell-dynamic-fonts';
    let linkEl = document.getElementById(linkId) as HTMLLinkElement | null;
    if (href) {
      if (!linkEl) {
        linkEl = document.createElement('link');
        linkEl.id = linkId;
        linkEl.rel = 'stylesheet';
        document.head.appendChild(linkEl);
      }
      if (linkEl.href !== href) {
        linkEl.href = href;
      }
    } else if (linkEl) {
      linkEl.remove();
    }
  }, [
    settings.animationSpeed,
    settings.glowIntensity,
    settings.arabicFont,
    settings.digitsFont,
    settings.fontScale,
  ]);

  // Bootstrap from SQLite backend & idle-prefetch lazy views so tab switching is instant
  useEffect(() => {
    let active = true;
    fetch('/api/bootstrap')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data.settings) setSettings(data.settings);
        if (Array.isArray(data.subjects)) setSubjects(data.subjects);
        if (Array.isArray(data.teachers)) setTeachers(data.teachers);
        if (Array.isArray(data.schedules)) setSchedules(data.schedules);
        if (Array.isArray(data.bellLogs)) {
          setBellLogs(data.bellLogs);
          for (const log of data.bellLogs as BellLogEntry[]) {
            if (log.dedupKey) firedKeysRef.current.add(log.dedupKey);
          }
        }
        if (Array.isArray(data.customSounds)) setCustomSounds(data.customSounds);
      })
      .catch((err) => {
        console.error('Bootstrap error:', err);
      });

    const prefetchTimer = window.setTimeout(() => {
      if (!active) return;
      void import('./components/ScheduleManagerView');
      void import('./components/BellManagerView');
      void import('./components/ReportsView');
      void import('./components/SettingsView');
    }, 600);

    return () => {
      active = false;
      window.clearTimeout(prefetchTimer);
    };
  }, []);

  const triggerVisualAndAudioBell = useCallback(
    async (params: {
      eventKey: BellEventKey | 'manual_test';
      periodNumber: number;
      dayName: ArabicDayName;
      description: string;
      mode: 'auto' | 'manual';
      dedupKey?: string;
    }) => {
      setIsBellRinging(true);
      if (ringTimerRef.current) window.clearTimeout(ringTimerRef.current);
      ringTimerRef.current = window.setTimeout(() => {
        setIsBellRinging(false);
      }, 3600);

      const curSettings = settingsRef.current;
      const profile =
        params.eventKey === 'manual_test'
          ? curSettings.soundProfiles.period_start
          : curSettings.soundProfiles[params.eventKey];

      void bellAudio.playBell({
        eventKey: params.eventKey,
        volume: curSettings.volume,
        profile,
        customSounds: customSoundsRef.current,
      });

      try {
        const res = await fetch('/api/bell-logs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            timestamp: new Date().toISOString(),
            dayName: params.dayName,
            periodNumber: params.periodNumber,
            eventType: params.eventKey,
            description: params.description,
            mode: params.mode,
            dedupKey: params.dedupKey,
          }),
        });
        const data = await res.json();
        if (Array.isArray(data.bellLogs)) {
          setBellLogs(data.bellLogs);
        }
      } catch {
        // Keep local operation resilient even if API log fails
      }
    },
    []
  );

  // Aligned 1Hz auto-bell engine running silently via refs without causing App re-renders
  useEffect(() => {
    let cancelled = false;
    let timeoutId: number | null = null;

    const checkBell = () => {
      const current = new Date();
      const prev = prevTickRef.current;
      prevTickRef.current = current;

      const evt = detectBellTrigger(
        prev,
        current,
        schedulesRef.current,
        settingsRef.current
      );
      if (evt && !firedKeysRef.current.has(evt.dedupKey)) {
        firedKeysRef.current.add(evt.dedupKey);
        void triggerVisualAndAudioBell({
          eventKey: evt.eventType,
          periodNumber: evt.periodNumber,
          dayName: evt.dayName,
          description: evt.description,
          mode: 'auto',
          dedupKey: evt.dedupKey,
        });
      }
    };

    const scheduleNext = () => {
      const msUntilNextSec = Math.max(40, 1000 - (Date.now() % 1000) + 10);
      timeoutId = window.setTimeout(() => {
        if (cancelled) return;
        checkBell();
        scheduleNext();
      }, msUntilNextSec);
    };

    scheduleNext();
    return () => {
      cancelled = true;
      if (timeoutId !== null) window.clearTimeout(timeoutId);
    };
  }, [triggerVisualAndAudioBell]);

  // Backend mutation handlers (referentially stable via useCallback)
  const handleUpdateSettings = useCallback(async (next: Partial<SchoolSettings>) => {
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(next),
    });
    const data = await res.json();
    if (data.settings) setSettings(data.settings);
  }, []);

  const handleSaveSlot = useCallback(async (slot: Omit<ScheduleSlot, 'id'>) => {
    const res = await fetch('/api/schedules/slot', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(slot),
    });
    const data = await res.json();
    if (Array.isArray(data.schedules)) setSchedules(data.schedules);
  }, []);

  const handleDeleteSlot = useCallback(async (id: string) => {
    const res = await fetch(`/api/schedules/slot/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (Array.isArray(data.schedules)) setSchedules(data.schedules);
  }, []);

  const handleCopyDay = useCallback(
    async (
      sourceDay: ArabicDayName,
      targetDay: ArabicDayName,
      gradeId: GradeId | 'all'
    ) => {
      const res = await fetch('/api/schedules/copy-day', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sourceDay, targetDay, gradeId }),
      });
      const data = await res.json();
      if (Array.isArray(data.schedules)) setSchedules(data.schedules);
    },
    []
  );

  const handleCopyGrade = useCallback(
    async (sourceGradeId: GradeId, targetGradeId: GradeId) => {
      const res = await fetch('/api/schedules/copy-grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sourceGradeId, targetGradeId }),
      });
      const data = await res.json();
      if (Array.isArray(data.schedules)) setSchedules(data.schedules);
    },
    []
  );

  const handleImportSchedules = useCallback(async (slots: ScheduleSlot[]) => {
    const res = await fetch('/api/schedules/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slots }),
    });
    const data = await res.json();
    if (Array.isArray(data.schedules)) setSchedules(data.schedules);
  }, []);

  const handleUploadSound = useCallback(
    async (
      eventKey: BellEventKey,
      fileName: string,
      mimeType: string,
      dataUrl: string
    ) => {
      const res = await fetch(`/api/sounds/${eventKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName, mimeType, dataUrl }),
      });
      const data = await res.json();
      if (Array.isArray(data.customSounds)) setCustomSounds(data.customSounds);
    },
    []
  );

  const handleDeleteCustomSound = useCallback(async (eventKey: BellEventKey) => {
    const res = await fetch(`/api/sounds/${eventKey}`, { method: 'DELETE' });
    const data = await res.json();
    if (Array.isArray(data.customSounds)) setCustomSounds(data.customSounds);
  }, []);

  const handleClearLogs = useCallback(async () => {
    await fetch('/api/bell-logs', { method: 'DELETE' });
    setBellLogs([]);
  }, []);

  const handleAddSubject = useCallback(
    async (
      name: string,
      iconKey: string,
      colorTheme: SubjectDefinition['colorTheme']
    ) => {
      const res = await fetch('/api/subjects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, iconKey, colorTheme }),
      });
      const data = await res.json();
      if (Array.isArray(data.subjects)) setSubjects(data.subjects);
    },
    []
  );

  const handleDeleteSubject = useCallback(async (id: string) => {
    const res = await fetch(`/api/subjects/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (Array.isArray(data.subjects)) setSubjects(data.subjects);
  }, []);

  const handleAddTeacher = useCallback(async (name: string, specialty: string) => {
    const res = await fetch('/api/teachers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, specialty }),
    });
    const data = await res.json();
    if (Array.isArray(data.teachers)) setTeachers(data.teachers);
  }, []);

  const handleDeleteTeacher = useCallback(async (id: string) => {
    const res = await fetch(`/api/teachers/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (Array.isArray(data.teachers)) setTeachers(data.teachers);
  }, []);

  const handleApplyGlobalTimes = useCallback(
    async (
      times: Array<{
        periodNumber: number;
        startTime: string;
        endTime: string;
        breakMinutes: number;
      }>
    ) => {
      const res = await fetch('/api/schedules/global-times', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ times }),
      });
      const data = await res.json();
      if (Array.isArray(data.schedules)) setSchedules(data.schedules);
    },
    []
  );

  const handleRestoreBackup = useCallback(
    async (payload: Record<string, unknown>) => {
      const res = await fetch('/api/backup/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.settings) setSettings(data.settings);
      if (Array.isArray(data.subjects)) setSubjects(data.subjects);
      if (Array.isArray(data.teachers)) setTeachers(data.teachers);
      if (Array.isArray(data.schedules)) setSchedules(data.schedules);
      if (Array.isArray(data.bellLogs)) setBellLogs(data.bellLogs);
    },
    []
  );

  const handleTestBell = useCallback(
    async (eventKey: BellEventKey | 'manual_test') => {
      const labels: Record<BellEventKey | 'manual_test', string> = {
        manual_test: 'اختبار يدوي للجرس الذهبي',
        period_start: 'معاينة صوت بداية الحصة',
        period_end: 'معاينة صوت نهاية الحصة',
        break_start: 'معاينة صوت بداية الاستراحة',
        break_end: 'معاينة صوت نهاية الاستراحة',
      };
      const nowDate = new Date();
      const snap = computeSchoolState(
        nowDate,
        schedulesRef.current,
        subjectsRef.current,
        settingsRef.current
      );
      await triggerVisualAndAudioBell({
        eventKey,
        periodNumber: snap.currentPeriodNumber || 1,
        dayName: getArabicDayName(nowDate),
        description: labels[eventKey],
        mode: 'manual',
      });
    },
    [triggerVisualAndAudioBell]
  );

  const handleManualBellClick = useCallback(() => {
    void handleTestBell('manual_test');
  }, [handleTestBell]);

  const handleCloseGradeModal = useCallback(() => {
    setSelectedGradeModal(null);
  }, []);

  const handleOpenEditorFromModal = useCallback((gradeId: GradeId) => {
    setEditorInitialGrade(gradeId);
    setSelectedGradeModal(null);
    setActiveTab('schedule');
  }, []);

  return (
    <div className="relative min-h-screen md:h-dvh w-full flex flex-col justify-between overflow-x-hidden md:overflow-hidden">
      {/* HD Photorealistic School Campus Backdrop */}
      <div
        className="fixed inset-0 -z-20 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url("${settings.backgroundUrl || FALLBACK_SETTINGS.backgroundUrl}")`,
        }}
      />
      <div className="fixed inset-0 -z-10 bg-gradient-to-b from-sky-950/30 via-slate-950/15 to-slate-950/65 no-print" />

      {/* MAIN CONTAINER */}
      <div className="desktop-container w-full max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-7 pt-2 pb-2 flex-1 min-h-0 flex flex-col justify-between gap-2.5">
        <AppHeader
          schoolName={settings.schoolName}
          motto={settings.motto}
          isBellRinging={isBellRinging}
          bellAnimationEnabled={settings.bellAnimationEnabled}
          animationSpeed={settings.animationSpeed}
          glowIntensity={settings.glowIntensity}
          onManualBell={handleManualBellClick}
        />

        {/* ACTIVE VIEWPORT */}
        <main
          className={`flex-1 min-h-0 flex flex-col md:overflow-y-auto desktop-main-scroll ${
            activeTab === 'home' ? 'justify-evenly' : 'justify-start py-1'
          }`}
        >
          {activeTab === 'home' && (
            <LiveHomeDashboard
              schedules={schedules}
              subjects={subjects}
              settings={settings}
              onSelectGrade={setSelectedGradeModal}
              onUpdateSettings={handleUpdateSettings}
            />
          )}

          {activeTab !== 'home' && (
            <Suspense fallback={<TabLoadingFallback />}>
              {activeTab === 'schedule' && (
                <ScheduleManagerView
                  schedules={schedules}
                  subjects={subjects}
                  teachers={teachers}
                  settings={settings}
                  initialGradeId={editorInitialGrade}
                  onSaveSlot={handleSaveSlot}
                  onDeleteSlot={handleDeleteSlot}
                  onCopyDay={handleCopyDay}
                  onCopyGrade={handleCopyGrade}
                  onImportSchedules={handleImportSchedules}
                />
              )}

              {activeTab === 'bell' && (
                <BellManagerView
                  settings={settings}
                  customSounds={customSounds}
                  onUpdateSettings={handleUpdateSettings}
                  onUploadSound={handleUploadSound}
                  onDeleteCustomSound={handleDeleteCustomSound}
                  onTestBell={handleTestBell}
                />
              )}

              {activeTab === 'reports' && (
                <ReportsView
                  schedules={schedules}
                  bellLogs={bellLogs}
                  settings={settings}
                  subjects={subjects}
                  onClearLogs={handleClearLogs}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsView
                  settings={settings}
                  schedules={schedules}
                  subjects={subjects}
                  teachers={teachers}
                  onUpdateSettings={handleUpdateSettings}
                  onAddSubject={handleAddSubject}
                  onDeleteSubject={handleDeleteSubject}
                  onAddTeacher={handleAddTeacher}
                  onDeleteTeacher={handleDeleteTeacher}
                  onApplyGlobalTimes={handleApplyGlobalTimes}
                  onRestoreBackup={handleRestoreBackup}
                />
              )}
            </Suspense>
          )}
        </main>

        <AppNav activeTab={activeTab} onSelectTab={setActiveTab} />
        <AppFooter principalName={settings.principalName} />
      </div>

      {/* Grade Quick-View Modal */}
      {selectedGradeModal && (
        <GradeScheduleModal
          grade={selectedGradeModal.grade}
          schedules={schedules}
          subjects={subjects}
          settings={settings}
          onClose={handleCloseGradeModal}
          onOpenEditor={handleOpenEditorFromModal}
        />
      )}
    </div>
  );
}
