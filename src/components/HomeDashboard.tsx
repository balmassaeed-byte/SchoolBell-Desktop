import React from 'react';
import { CARD_GRADIENTS } from '../shared/subjects';
import { formatSecondsMMSS } from '../shared/scheduler';
import {
  GradeCurrentCardState,
  SchoolRuntimeState,
  SchoolSettings,
} from '../shared/types';
import { AnimatedHourglass } from './threeD/AnimatedHourglass';
import { PorcelainCup3D, GraduationOrnament3D } from './threeD/Props3D';
import { Subject3DIcon } from './threeD/Subject3DIcon';
import { SchoolClockWidget } from './SchoolClockWidget';

interface HomeDashboardProps {
  runtime: SchoolRuntimeState;
  settings: SchoolSettings;
  onSelectGrade: (card: GradeCurrentCardState) => void;
  onUpdateSettings?: (next: Partial<SchoolSettings>) => Promise<void>;
}

interface GradeCardsGridProps {
  gradeCards: GradeCurrentCardState[];
  glowIntensity: number;
  onSelectGrade: (card: GradeCurrentCardState) => void;
}

const GradeCardsGrid: React.FC<GradeCardsGridProps> = React.memo(
  ({ gradeCards, glowIntensity, onSelectGrade }) => {
    const row1Cards = gradeCards.filter((c) => c.grade.row === 1);
    const row2Cards = gradeCards.filter((c) => c.grade.row === 2);
    const glowScale = Math.max(0.2, glowIntensity || 1);

    const renderGradeCard = (card: GradeCurrentCardState) => {
      const theme = CARD_GRADIENTS[card.subject.colorTheme] || CARD_GRADIENTS.blue;
      return (
        <div key={card.grade.id} className="relative group">
          {/* Ambient Color-Matched Backlight Halo (smooth radial falloff without heavy blur-lg GPU pass) */}
          <div
            aria-hidden="true"
            style={{
              background: `radial-gradient(ellipse at center, ${theme.border} 0%, ${theme.glow} 48%, transparent 78%)`,
              opacity: Math.min(0.96, 0.84 * glowScale),
            }}
            className="animate-backlight-breathe pointer-events-none absolute -inset-2.5 rounded-3xl transition-opacity duration-200 group-hover:opacity-100"
          />
          <button
            type="button"
            onClick={() => onSelectGrade(card)}
            data-testid={`grade-card-${card.grade.id}`}
            style={{
              background: theme.bg,
              borderColor: theme.border,
              boxShadow: `0 10px 20px rgba(0, 6, 24, 0.65), 0 0 ${Math.round(
                18 * glowScale
              )}px ${theme.glow}, 0 0 ${Math.round(
                34 * glowScale
              )}px ${theme.glow}, inset 0 1.5px 2px rgba(255, 255, 255, 0.75)`,
            }}
            className="grade-card-btn grade-card-3d relative z-10 w-full h-full rounded-2xl border-2 px-3 py-2.5 flex items-center justify-between gap-2 text-right cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <div className="flex flex-col items-start min-w-0 z-10">
              <span className="grade-card-title text-base lg:text-lg font-black shiny-silver-text truncate w-full">
                {card.grade.name}
              </span>
              <span className="grade-card-subj text-sm lg:text-base font-extrabold text-amber-50 truncate w-full">
                {card.subject.name}
              </span>
              <span className="grade-card-teacher text-[11px] font-bold text-white/95 truncate w-full">
                {card.teacher}
              </span>
            </div>
            <div className="z-10 animate-icon-bob">
              <Subject3DIcon
                iconKey={card.subject.iconKey}
                className="grade-subject-icon"
              />
            </div>
          </button>
        </div>
      );
    };

    return (
      <div className="grades-stack flex flex-col gap-2.5 mt-1" data-testid="grades-grid">
        {/* Row 1: Grades 4 to 8 (5 Cards) */}
        <div className="grades-stack grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 lg:gap-3">
          {row1Cards.map(renderGradeCard)}
        </div>

        {/* Row 2: Grades 9 to 12 (4 Cards) + 3D Graduation Ornament */}
        <div className="grades-stack grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 lg:gap-3 items-center">
          {row2Cards.map(renderGradeCard)}

          {/* 3D Graduation Cap, Books & Diploma Ornament */}
          <div className="col-span-2 sm:col-span-1 flex items-center justify-center">
            <GraduationOrnament3D />
          </div>
        </div>
      </div>
    );
  }
);

export const HomeDashboard: React.FC<HomeDashboardProps> = React.memo(({
  runtime,
  settings,
  onSelectGrade,
  onUpdateSettings,
}) => {
  const periodColorClass = runtime.periodEndingSoon
    ? 'text-red-500'
    : runtime.phase === 'in_period'
      ? 'text-red-400'
      : 'text-sky-200';

  const periodProgressPct = Math.round(runtime.periodElapsedRatio * 100);
  const breakProgressPct = runtime.isBreakActive
    ? Math.max(4, Math.round((1 - runtime.breakElapsedRatio) * 100))
    : 100;
  const isActualRecessNow = Boolean(runtime.isBreakActive && runtime.isMainRecess);

  return (
    <div className="home-stack flex flex-col gap-3 w-full">
      {/* MAIN CLOCK - Switchable between 4 Digital styles and 4 Analog styles + Day & Date */}
      <SchoolClockWidget
        runtime={runtime}
        settings={settings}
        onUpdateSettings={onUpdateSettings}
      />

      {/* TIMERS ROW: Left = Period Countdown + Large 3D Hourglass | Right = Break Timer + Small Hourglass + Porcelain Cup */}
      <div
        dir="ltr"
        className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-5 items-center"
      >
        {/* LEFT PANEL: Period Remaining Timer + Large 3D Hourglass */}
        <div className="flex items-center justify-center lg:justify-start gap-2 sm:gap-3">
          <AnimatedHourglass
            size="lg"
            animationEnabled={settings.hourglassAnimationEnabled}
            glowIntensity={settings.glowIntensity}
          />
          <div
            dir="rtl"
            className="timer-card-box royal-glass-panel rounded-[26px] px-5 py-3 flex-1 max-w-[390px] flex flex-col items-center text-center"
            data-testid="period-timer-card"
          >
            <h2 className="timer-card-title text-base sm:text-lg font-black shiny-silver-text">
              الوقت المتبقي للحصة
            </h2>
            <div
              dir="ltr"
              data-testid="period-countdown-value"
              className={`timer-period-digits font-digits text-5xl sm:text-[56px] font-black leading-none my-1.5 ${periodColorClass}`}
            >
              {formatSecondsMMSS(runtime.periodRemainingSeconds)}
            </div>
            {/* Progress indicator bar */}
            <div className="w-full h-2.5 rounded-full bg-slate-950/75 border border-sky-300/30 overflow-hidden mb-2">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  runtime.periodEndingSoon
                    ? 'bg-gradient-to-r from-red-600 via-orange-400 to-amber-300'
                    : 'bg-gradient-to-r from-sky-500 via-cyan-400 to-emerald-400'
                }`}
                style={{ width: `${Math.max(4, periodProgressPct)}%` }}
              />
            </div>
            <div className="timer-status-plaque gold-plaque-3d rounded-full px-5 py-1 text-slate-950 font-black text-sm sm:text-base shadow">
              {runtime.statusBannerText}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: 5-Min Break Timer (Switches to الفرصة only during actual recess window) */}
        <div className="flex items-center justify-center lg:justify-end gap-2 sm:gap-3">
          <AnimatedHourglass
            size="md"
            animationEnabled={settings.hourglassAnimationEnabled}
            glowIntensity={settings.glowIntensity}
          />
          <div
            dir="rtl"
            className="timer-card-box royal-glass-panel rounded-[26px] px-5 py-3 flex-1 max-w-[390px] flex flex-col items-center text-center"
            data-testid="break-timer-card"
          >
            <h2 className="timer-card-title text-base sm:text-lg font-black metallic-gold-text">
              {isActualRecessNow ? 'فرصة' : 'استراحة بين الحصص'}
            </h2>
            <div className="flex items-center justify-center gap-4 my-1 w-full">
              <div
                dir="ltr"
                data-testid="break-countdown-value"
                className={`timer-break-digits font-digits text-4xl sm:text-[48px] font-black leading-none ${
                  runtime.isBreakActive
                    ? 'text-emerald-400'
                    : 'text-emerald-300/90'
                }`}
              >
                {runtime.isBreakActive
                  ? formatSecondsMMSS(runtime.breakRemainingSeconds)
                  : `${String(settings.defaultBreakMinutes).padStart(2, '0')}:00`}
              </div>
              <PorcelainCup3D />
            </div>
            {/* Green progress bar matching reference image */}
            <div className="w-full h-3 rounded-full bg-slate-950/80 border border-amber-300/60 overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-lime-400 via-emerald-400 to-green-500 shadow-[0_0_10px_rgba(74,222,128,0.9)] transition-all duration-500"
                style={{ width: `${breakProgressPct}%` }}
              />
            </div>
            <div
              data-testid="home-break-status"
              className="mt-1 text-[11px] sm:text-xs font-bold text-amber-200/95 truncate max-w-full"
            >
              {isActualRecessNow
                ? 'وقت الفرصة المدرسية الآن'
                : runtime.isBreakActive
                  ? 'جاري احتساب وقت الاستراحة تلقائياً'
                  : runtime.periodTimeRangeLabel}
            </div>
          </div>
        </div>
      </div>

      {/* 9 GRADE CARDS SECTION (Memoized so 1-second clock ticks do not re-render grade cards) */}
      <GradeCardsGrid
        gradeCards={runtime.gradeCards}
        glowIntensity={settings.glowIntensity}
        onSelectGrade={onSelectGrade}
      />
    </div>
  );
});
