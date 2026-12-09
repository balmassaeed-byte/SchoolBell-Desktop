import React, { useId } from 'react';
import {
  ANALOG_CLOCK_STYLES,
  DIGITAL_CLOCK_STYLES,
  getAnalogClockAngles,
  getNextAnalogClockStyle,
  getNextDigitalClockStyle,
  resolveAnalogClockStyle,
  resolveClockDisplayMode,
  resolveDigitalClockStyle,
} from '../shared/clocks';
import {
  AnalogClockStyleId,
  DigitalClockStyleId,
  SchoolRuntimeState,
  SchoolSettings,
} from '../shared/types';

interface AnalogClockDialProps {
  styleId: AnalogClockStyleId;
  hourDeg: number;
  minuteDeg: number;
  secondDeg: number;
  className?: string;
}

const DIAL_NUMBERS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const ROMAN_NUMBERS = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

export const AnalogClockDial: React.FC<AnalogClockDialProps> = React.memo(
  ({ styleId, hourDeg, minuteDeg, secondDeg, className = 'analog-dial-svg' }) => {
    const uid = useId().replace(/:/g, '');

    const theme = (() => {
      switch (styleId) {
        case 'sunburst_gold':
          return {
            rim1: '#fffbeb',
            rim2: '#d97706',
            rim3: '#78350f',
            faceCenter: '#fffbeb',
            faceMid: '#fde68a',
            faceEdge: '#b45309',
            tickMajor: '#451a03',
            tickMinor: 'rgba(69, 26, 3, 0.42)',
            numColor: '#451a03',
            hourHand: '#1e1b4b',
            minuteHand: '#0f172a',
            secondHand: '#dc2626',
            capFill: '#f59e0b',
            labels: DIAL_NUMBERS,
            useRoman: false,
          };
        case 'midnight_chrono':
          return {
            rim1: '#7dd3fc',
            rim2: '#0284c7',
            rim3: '#0f172a',
            faceCenter: '#0f172a',
            faceMid: '#091124',
            faceEdge: '#020617',
            tickMajor: '#22d3ee',
            tickMinor: 'rgba(125, 211, 252, 0.35)',
            numColor: '#e0f2fe',
            hourHand: '#f8fafc',
            minuteHand: '#38bdf8',
            secondHand: '#fb923c',
            capFill: '#22d3ee',
            labels: DIAL_NUMBERS,
            useRoman: false,
          };
        case 'pearl_classic':
          return {
            rim1: '#fef9c3',
            rim2: '#eab308',
            rim3: '#92400e',
            faceCenter: '#ffffff',
            faceMid: '#f8fafc',
            faceEdge: '#cbd5e1',
            tickMajor: '#0f172a',
            tickMinor: 'rgba(30, 41, 59, 0.35)',
            numColor: '#0f172a',
            hourHand: '#0f172a',
            minuteHand: '#1e3a8a',
            secondHand: '#dc2626',
            capFill: '#eab308',
            labels: DIAL_NUMBERS,
            useRoman: false,
          };
        case 'royal_roman':
        default:
          return {
            rim1: '#fef9c3',
            rim2: '#f59e0b',
            rim3: '#78350f',
            faceCenter: '#1d4ed8',
            faceMid: '#0b2d72',
            faceEdge: '#041234',
            tickMajor: '#fef08a',
            tickMinor: 'rgba(186, 230, 253, 0.42)',
            numColor: '#fef9c3',
            hourHand: '#fef08a',
            minuteHand: '#ffffff',
            secondHand: '#ef4444',
            capFill: '#fbbf24',
            labels: ROMAN_NUMBERS,
            useRoman: true,
          };
      }
    })();

    return (
      <svg
        viewBox="0 0 120 120"
        className={`${className} shrink-0 select-none`}
        role="img"
        aria-label="ساعة تناظرية بعقارب"
        data-testid={`analog-dial-${styleId}`}
      >
        <defs>
          <linearGradient id={`${uid}-rim`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={theme.rim1} />
            <stop offset="50%" stopColor={theme.rim2} />
            <stop offset="100%" stopColor={theme.rim3} />
          </linearGradient>
          <radialGradient id={`${uid}-face`} cx="42%" cy="38%" r="65%">
            <stop offset="0%" stopColor={theme.faceCenter} />
            <stop offset="62%" stopColor={theme.faceMid} />
            <stop offset="100%" stopColor={theme.faceEdge} />
          </radialGradient>
        </defs>

        {/* Outer Metallic Bezel */}
        <circle cx="60" cy="60" r="57" fill={`url(#${uid}-rim)`} />
        <circle cx="60" cy="60" r="52.5" fill={`url(#${uid}-face)`} />
        <circle
          cx="60"
          cy="60"
          r="50"
          fill="none"
          stroke={theme.tickMajor}
          strokeOpacity="0.28"
          strokeWidth="0.7"
        />

        {/* Minute & Hour Ticks */}
        {Array.from({ length: 60 }, (_, idx) => {
          const isHour = idx % 5 === 0;
          const angle = idx * 6;
          return (
            <line
              key={idx}
              x1="60"
              y1={isHour ? '10.5' : '12'}
              x2="60"
              y2={isHour ? '15.5' : '14.5'}
              stroke={isHour ? theme.tickMajor : theme.tickMinor}
              strokeWidth={isHour ? '1.8' : '0.8'}
              strokeLinecap="round"
              transform={`rotate(${angle} 60 60)`}
            />
          );
        })}

        {/* Numerals */}
        {theme.labels.map((label, idx) => {
          const rad = ((idx * 30 - 90) * Math.PI) / 180;
          const radius = theme.useRoman ? 37.5 : 37;
          const x = 60 + Math.cos(rad) * radius;
          const y = 60 + Math.sin(rad) * radius;
          return (
            <text
              key={String(label)}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              fill={theme.numColor}
              fontSize={theme.useRoman ? '7.2' : '9.2'}
              fontWeight="900"
              fontFamily="var(--font-digits)"
            >
              {label}
            </text>
          );
        })}

        {/* Subtle Inner Ring on Chronograph */}
        {styleId === 'midnight_chrono' && (
          <circle
            cx="60"
            cy="60"
            r="26"
            fill="none"
            stroke="rgba(34, 211, 238, 0.25)"
            strokeWidth="0.9"
            strokeDasharray="2 2"
          />
        )}

        {/* Hour Hand */}
        <g transform={`rotate(${hourDeg} 60 60)`} data-testid="analog-hour-hand">
          <line
            x1="60"
            y1="65"
            x2="60"
            y2="32"
            stroke="rgba(0,0,0,0.45)"
            strokeWidth="4.6"
            strokeLinecap="round"
          />
          <line
            x1="60"
            y1="65"
            x2="60"
            y2="32"
            stroke={theme.hourHand}
            strokeWidth="3.6"
            strokeLinecap="round"
          />
        </g>

        {/* Minute Hand */}
        <g transform={`rotate(${minuteDeg} 60 60)`} data-testid="analog-minute-hand">
          <line
            x1="60"
            y1="67"
            x2="60"
            y2="20"
            stroke="rgba(0,0,0,0.4)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <line
            x1="60"
            y1="67"
            x2="60"
            y2="20"
            stroke={theme.minuteHand}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>

        {/* Second Hand */}
        <g transform={`rotate(${secondDeg} 60 60)`} data-testid="analog-second-hand">
          <line
            x1="60"
            y1="72"
            x2="60"
            y2="16"
            stroke={theme.secondHand}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle cx="60" cy="70" r="2" fill={theme.secondHand} />
        </g>

        {/* Center Jewel Cap */}
        <circle cx="60" cy="60" r="3.6" fill={theme.capFill} stroke="#ffffff" strokeWidth="0.8" />
        <circle cx="60" cy="60" r="1.4" fill="#ffffff" />
      </svg>
    );
  }
);

interface SchoolClockWidgetProps {
  runtime: SchoolRuntimeState;
  settings: SchoolSettings;
  onUpdateSettings?: (next: Partial<SchoolSettings>) => Promise<void>;
}

export const SchoolClockWidget: React.FC<SchoolClockWidgetProps> = React.memo(
  ({ runtime, settings, onUpdateSettings }) => {
    const mode = resolveClockDisplayMode(settings.clockDisplayMode);
    const digitalStyle = resolveDigitalClockStyle(settings.digitalClockStyle);
    const analogStyle = resolveAnalogClockStyle(settings.analogClockStyle);

    const parsedDate = new Date(runtime.nowIso);
    const angles = getAnalogClockAngles(parsedDate);

    const activeDigitalMeta =
      DIGITAL_CLOCK_STYLES.find((s) => s.id === digitalStyle) || DIGITAL_CLOCK_STYLES[0];
    const activeAnalogMeta =
      ANALOG_CLOCK_STYLES.find((s) => s.id === analogStyle) || ANALOG_CLOCK_STYLES[0];

    const handleToggleMode = () => {
      if (!onUpdateSettings) return;
      void onUpdateSettings({
        clockDisplayMode: mode === 'digital' ? 'analog' : 'digital',
      });
    };

    const handleCycleStyle = () => {
      if (!onUpdateSettings) return;
      if (mode === 'digital') {
        void onUpdateSettings({
          digitalClockStyle: getNextDigitalClockStyle(digitalStyle),
        });
      } else {
        void onUpdateSettings({
          analogClockStyle: getNextAnalogClockStyle(analogStyle),
        });
      }
    };

    const renderDigitalDigits = (styleId: DigitalClockStyleId) => {
      if (styleId === 'flip_blocks') {
        return (
          <div
            dir="ltr"
            aria-label="الساعة الرقمية الحالية"
            data-testid={`digital-style-${styleId}`}
            className="clock-digits-flip font-digits flex items-center justify-center gap-1.5"
          >
            <span data-testid="clock-hh" className="flip-digit-tile">
              {runtime.clockHH}
            </span>
            <span
              className={`text-amber-300 font-black transition-opacity duration-150 ${
                runtime.colonVisible ? 'opacity-100' : 'opacity-25'
              }`}
              aria-hidden="true"
            >
              :
            </span>
            <span data-testid="clock-mm" className="flip-digit-tile">
              {runtime.clockMM}
            </span>
            <span
              className={`text-amber-300 font-black transition-opacity duration-150 ${
                runtime.colonVisible ? 'opacity-100' : 'opacity-25'
              }`}
              aria-hidden="true"
            >
              :
            </span>
            <span data-testid="clock-ss" className="flip-digit-tile text-amber-300">
              {runtime.clockSS}
            </span>
          </div>
        );
      }

      if (styleId === 'led_matrix') {
        return (
          <div
            dir="ltr"
            aria-label="الساعة الرقمية الحالية"
            data-testid={`digital-style-${styleId}`}
            className="led-clock-screen clock-digits-text font-digits flex items-center justify-center gap-1.5 text-4xl sm:text-5xl lg:text-[50px] font-extrabold leading-none tracking-wider text-emerald-300 px-4 py-1 rounded-2xl"
          >
            <span data-testid="clock-hh">{runtime.clockHH}</span>
            <span
              className={`text-cyan-300 transition-opacity duration-150 ${
                runtime.colonVisible ? 'opacity-100' : 'opacity-20'
              }`}
              aria-hidden="true"
            >
              :
            </span>
            <span data-testid="clock-mm">{runtime.clockMM}</span>
            <span
              className={`text-cyan-300 transition-opacity duration-150 ${
                runtime.colonVisible ? 'opacity-100' : 'opacity-20'
              }`}
              aria-hidden="true"
            >
              :
            </span>
            <span data-testid="clock-ss">{runtime.clockSS}</span>
          </div>
        );
      }

      if (styleId === 'neon_gold') {
        return (
          <div
            dir="ltr"
            aria-label="الساعة الرقمية الحالية"
            data-testid={`digital-style-${styleId}`}
            className="clock-digits-text font-digits flex items-center justify-center gap-1.5 text-4xl sm:text-5xl lg:text-[54px] font-black leading-none tracking-wider text-amber-200"
          >
            <span data-testid="clock-hh" className="metallic-gold-text">
              {runtime.clockHH}
            </span>
            <span
              className={`text-white transition-opacity duration-150 ${
                runtime.colonVisible ? 'opacity-100' : 'opacity-20'
              }`}
              aria-hidden="true"
            >
              :
            </span>
            <span data-testid="clock-mm" className="metallic-gold-text">
              {runtime.clockMM}
            </span>
            <span
              className={`text-white transition-opacity duration-150 ${
                runtime.colonVisible ? 'opacity-100' : 'opacity-20'
              }`}
              aria-hidden="true"
            >
              :
            </span>
            <span data-testid="clock-ss" className="metallic-gold-text">
              {runtime.clockSS}
            </span>
          </div>
        );
      }

      // royal_classic
      return (
        <div
          dir="ltr"
          aria-label="الساعة الرقمية الحالية"
          data-testid={`digital-style-${styleId}`}
          className="clock-digits-text font-digits flex items-center justify-center gap-1.5 text-4xl sm:text-5xl lg:text-[54px] font-extrabold leading-none tracking-wider text-white"
        >
          <span data-testid="clock-hh">{runtime.clockHH}</span>
          <span
            className={`text-amber-300 transition-opacity duration-150 ${
              runtime.colonVisible ? 'opacity-100' : 'opacity-20'
            }`}
            aria-hidden="true"
          >
            :
          </span>
          <span data-testid="clock-mm">{runtime.clockMM}</span>
          <span
            className={`text-amber-300 transition-opacity duration-150 ${
              runtime.colonVisible ? 'opacity-100' : 'opacity-20'
            }`}
            aria-hidden="true"
          >
            :
          </span>
          <span data-testid="clock-ss">{runtime.clockSS}</span>
        </div>
      );
    };

    const panelToneClass =
      mode === 'digital' && digitalStyle === 'led_matrix'
        ? 'border-emerald-400/80'
        : mode === 'digital' && digitalStyle === 'neon_gold'
          ? 'border-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.45)]'
          : '';

    return (
      <div className="flex items-center justify-center gap-2.5 flex-wrap sm:flex-nowrap">
        {/* Main Clock Box (Digital OR Analog + Always shows Day & Date) */}
        <div
          className={`clock-card-box royal-glass-panel rounded-[26px] px-6 py-2 lg:px-8 lg:py-2.5 flex items-center justify-center gap-4 min-w-[300px] sm:min-w-[360px] ${panelToneClass}`}
          data-testid="digital-clock-card"
        >
          {mode === 'digital' ? (
            <div className="flex flex-col items-center justify-center">
              {renderDigitalDigits(digitalStyle)}
              <div
                className="clock-date-text mt-1 text-sm sm:text-base font-extrabold shiny-silver-text tracking-wide"
                data-testid="clock-date"
              >
                {runtime.formattedDate}
              </div>
            </div>
          ) : (
            <div
              dir="ltr"
              className="flex items-center justify-center gap-4"
              data-testid="analog-clock-container"
            >
              <AnalogClockDial
                styleId={analogStyle}
                hourDeg={angles.hourDeg}
                minuteDeg={angles.minuteDeg}
                secondDeg={angles.secondDeg}
              />
              <div dir="rtl" className="flex flex-col items-start justify-center text-right">
                <div className="text-sm sm:text-base font-black metallic-gold-text leading-tight">
                  {runtime.dayName}
                </div>
                <div
                  className="clock-date-text text-sm sm:text-base font-extrabold shiny-silver-text tracking-wide mt-0.5"
                  data-testid="clock-date"
                >
                  {runtime.formattedDate}
                </div>
                <div
                  dir="ltr"
                  className="font-digits text-[11px] font-bold text-sky-200/90 mt-0.5"
                >
                  {runtime.clockHH}:{runtime.clockMM}:{runtime.clockSS}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Compact Quick Clock Mode & Style Switcher */}
        {onUpdateSettings && (
          <div
            className="flex sm:flex-col gap-1.5 shrink-0 no-print"
            aria-label="أدوات تبديل الساعة"
          >
            <button
              type="button"
              onClick={handleToggleMode}
              data-testid="toggle-clock-mode-btn"
              title={
                mode === 'digital'
                  ? 'التبديل إلى الساعة التناظرية بعقارب'
                  : 'التبديل إلى الساعة الرقمية'
              }
              aria-label={
                mode === 'digital'
                  ? 'التبديل إلى ساعة بعقارب'
                  : 'التبديل إلى ساعة رقمية'
              }
              className="clock-switch-btn royal-glass-panel rounded-full px-3 py-1 text-xs font-black text-amber-200 hover:text-white hover:scale-105 transition-transform cursor-pointer whitespace-nowrap flex items-center justify-center gap-1"
            >
              <span aria-hidden="true">{mode === 'digital' ? '🕒' : '🔢'}</span>
              <span>{mode === 'digital' ? 'ساعة بعقارب' : 'ساعة رقمية'}</span>
            </button>
            <button
              type="button"
              onClick={handleCycleStyle}
              data-testid="cycle-clock-style-btn"
              title={`تغيير شكل الساعة (الحالي: ${
                mode === 'digital' ? activeDigitalMeta.label : activeAnalogMeta.label
              })`}
              aria-label="تغيير شكل الساعة"
              className="clock-switch-btn royal-glass-panel rounded-full px-3 py-1 text-[11px] font-extrabold text-sky-100 hover:text-amber-200 hover:scale-105 transition-transform cursor-pointer whitespace-nowrap flex items-center justify-center gap-1"
            >
              <span aria-hidden="true">🎨</span>
              <span>
                {mode === 'digital' ? activeDigitalMeta.label : activeAnalogMeta.label}
              </span>
            </button>
          </div>
        )}
      </div>
    );
  }
);
