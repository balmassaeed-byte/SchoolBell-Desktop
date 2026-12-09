export type GradeId =
  | 'grade-4'
  | 'grade-5'
  | 'grade-6'
  | 'grade-7'
  | 'grade-8'
  | 'grade-9'
  | 'grade-10'
  | 'grade-11'
  | 'grade-12';

export interface GradeDefinition {
  id: GradeId;
  name: string;
  order: number;
  row: 1 | 2;
}

export type ArabicDayName =
  | 'الأحد'
  | 'الاثنين'
  | 'الثلاثاء'
  | 'الأربعاء'
  | 'الخميس'
  | 'الجمعة'
  | 'السبت';

export interface SubjectDefinition {
  id: string;
  name: string;
  iconKey: string;
  colorTheme:
    | 'blue'
    | 'emerald'
    | 'purple'
    | 'orange'
    | 'cyan'
    | 'lime'
    | 'pink'
    | 'indigo'
    | 'amber'
    | 'teal'
    | 'rose'
    | 'sky';
  isCustom?: boolean;
}

export interface TeacherDefinition {
  id: string;
  name: string;
  specialty: string;
}

export type SlotStatus = 'active' | 'cancelled' | 'exam';

export interface ScheduleSlot {
  id: string;
  gradeId: GradeId;
  dayName: ArabicDayName;
  periodNumber: number;
  subjectId: string;
  teacher: string;
  startTime: string; // "HH:MM"
  endTime: string;   // "HH:MM"
  breakMinutes: number;
  status: SlotStatus;
}

export type BellEventKey =
  | 'period_start'
  | 'period_end'
  | 'break_start'
  | 'break_end';

export interface SoundProfile {
  bellType: 'classic_brass' | 'double_school_bell' | 'westminster_chime' | 'soft_tone' | 'custom';
  customFileName?: string;
}

export type ClockDisplayMode = 'digital' | 'analog';

export type DigitalClockStyleId =
  | 'royal_classic'
  | 'neon_gold'
  | 'led_matrix'
  | 'flip_blocks';

export type AnalogClockStyleId =
  | 'royal_roman'
  | 'sunburst_gold'
  | 'midnight_chrono'
  | 'pearl_classic';

export interface SchoolSettings {
  schoolName: string;
  motto: string;
  principalName: string;
  backgroundUrl: string;
  defaultPeriodMinutes: number;
  defaultBreakMinutes: number;
  firstPeriodStartTime?: string; // "HH:MM"
  recessAfterPeriod?: number;    // 1..6
  recessMinutes?: number;        // e.g. 15
  schoolDays: ArabicDayName[];
  volume: number; // 0 to 100
  autoBellEnabled: boolean;
  bellPaused: boolean;
  bellAnimationEnabled: boolean;
  hourglassAnimationEnabled: boolean;
  animationSpeed: number; // 0.5 to 2.0
  glowIntensity: number;  // 0.4 to 1.5
  clock24h: boolean;
  clockDisplayMode?: ClockDisplayMode;
  digitalClockStyle?: DigitalClockStyleId;
  analogClockStyle?: AnalogClockStyleId;
  launchWithWindows: boolean;
  arabicFont?: string;
  digitsFont?: string;
  fontScale?: number;
  soundProfiles: Record<BellEventKey, SoundProfile>;
}

export interface BellLogEntry {
  id: string;
  timestamp: string;
  dayName: ArabicDayName;
  periodNumber: number;
  eventType: BellEventKey | 'manual_test';
  description: string;
  mode: 'auto' | 'manual';
  dedupKey?: string;
}

export interface CustomSoundMeta {
  eventKey: BellEventKey;
  fileName: string;
  mimeType: string;
  updatedAt: string;
  dataUrl?: string;
}

export interface GradeCurrentCardState {
  grade: GradeDefinition;
  subject: SubjectDefinition;
  teacher: string;
  periodNumber: number | null;
  statusLabel: string;
  slot: ScheduleSlot | null;
}

export type SchoolPhase =
  | 'in_period'
  | 'in_break'
  | 'before_school'
  | 'after_school'
  | 'weekend';

export interface SchoolRuntimeState {
  nowIso: string;
  clockHH: string;
  clockMM: string;
  clockSS: string;
  colonVisible: boolean;
  dayName: ArabicDayName;
  formattedDate: string;
  phase: SchoolPhase;
  currentPeriodNumber: number | null;
  nextPeriodNumber: number | null;
  periodRemainingSeconds: number;
  periodTotalSeconds: number;
  periodElapsedRatio: number; // 0..1
  periodEndingSoon: boolean;
  periodTimeRangeLabel: string;
  breakRemainingSeconds: number;
  breakTotalSeconds: number;
  breakElapsedRatio: number; // 0..1
  isBreakActive: boolean;
  isMainRecess?: boolean;
  recessSummaryLabel?: string;
  statusBannerText: string;
  gradeCards: GradeCurrentCardState[];
}

export interface BellTriggerEvent {
  eventType: BellEventKey;
  periodNumber: number;
  dayName: ArabicDayName;
  dedupKey: string;
  description: string;
}

export const IMMUTABLE_COPYRIGHT_PREFIX = 'برمجة وتصميم طلاب العاشر و';
export const IMMUTABLE_TEACHER_NAME = 'الأستاذ بسام المساعيد';
export const IMMUTABLE_COPYRIGHT_SUFFIX = ' – مدرسة الحميدية الثانوية للبنين';
