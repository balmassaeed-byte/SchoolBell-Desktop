import { ArabicDayName, GradeDefinition, SubjectDefinition, TeacherDefinition } from './types';

export const GRADES: GradeDefinition[] = [
  // Row 1 (5 cards in RTL: 4, 5, 6, 7, 8)
  { id: 'grade-4', name: 'الصف الرابع', order: 1, row: 1 },
  { id: 'grade-5', name: 'الصف الخامس', order: 2, row: 1 },
  { id: 'grade-6', name: 'الصف السادس', order: 3, row: 1 },
  { id: 'grade-7', name: 'الصف السابع', order: 4, row: 1 },
  { id: 'grade-8', name: 'الصف الثامن', order: 5, row: 1 },
  // Row 2 (4 cards + Graduation ornament: 9, 10, 11, 12)
  { id: 'grade-9', name: 'الصف التاسع', order: 6, row: 2 },
  { id: 'grade-10', name: 'الصف العاشر', order: 7, row: 2 },
  { id: 'grade-11', name: 'الصف الحادي عشر', order: 8, row: 2 },
  { id: 'grade-12', name: 'الصف الثاني عشر', order: 9, row: 2 },
];

export const ALL_DAYS: ArabicDayName[] = [
  'الأحد',
  'الاثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
];

export const DEFAULT_SUBJECTS: SubjectDefinition[] = [
  { id: 'math', name: 'الرياضيات', iconKey: 'math', colorTheme: 'blue' },
  { id: 'science', name: 'العلوم', iconKey: 'science', colorTheme: 'emerald' },
  { id: 'english', name: 'اللغة الإنجليزية', iconKey: 'english', colorTheme: 'purple' },
  { id: 'physics', name: 'الفيزياء', iconKey: 'physics', colorTheme: 'orange' },
  { id: 'chemistry', name: 'الكيمياء', iconKey: 'chemistry', colorTheme: 'cyan' },
  { id: 'biology', name: 'الأحياء', iconKey: 'biology', colorTheme: 'lime' },
  { id: 'history', name: 'التاريخ', iconKey: 'history', colorTheme: 'pink' },
  { id: 'geography', name: 'الجغرافيا', iconKey: 'geography', colorTheme: 'indigo' },
  { id: 'cs', name: 'الحاسوب', iconKey: 'cs', colorTheme: 'emerald' },
  { id: 'arabic', name: 'اللغة العربية', iconKey: 'arabic', colorTheme: 'amber' },
  { id: 'islamic', name: 'التربية الإسلامية', iconKey: 'islamic', colorTheme: 'teal' },
  { id: 'national', name: 'الدراسات الاجتماعية', iconKey: 'national', colorTheme: 'rose' },
  { id: 'art', name: 'الفنون', iconKey: 'art', colorTheme: 'purple' },
  { id: 'pe', name: 'التربية الرياضية', iconKey: 'pe', colorTheme: 'sky' },
  { id: 'finance', name: 'الثقافة المالية', iconKey: 'finance', colorTheme: 'amber' },
];

export const DEFAULT_TEACHERS: TeacherDefinition[] = [
  { id: 't1', name: 'أ. بسام المساعيد', specialty: 'الحاسوب والعلوم' },
  { id: 't2', name: 'أ. خالد السرحان', specialty: 'الرياضيات' },
  { id: 't3', name: 'أ. محمود الشبول', specialty: 'اللغة العربية' },
  { id: 't4', name: 'أ. طارق بني خالد', specialty: 'اللغة الإنجليزية' },
  { id: 't5', name: 'أ. عمر الزعبي', specialty: 'الفيزياء' },
  { id: 't6', name: 'أ. سامر العيسى', specialty: 'الكيمياء' },
  { id: 't7', name: 'أ. رامي العمري', specialty: 'الأحياء والعلوم' },
  { id: 't8', name: 'أ. نضال الشرعة', specialty: 'التاريخ والجغرافيا' },
  { id: 't9', name: 'أ. حسام الخالدي', specialty: 'التربية الإسلامية والدراسات الاجتماعية' },
  { id: 't10', name: 'أ. زيد الحوامدة', specialty: 'التربية الرياضية والفنون' },
];

export const CARD_GRADIENTS: Record<
  SubjectDefinition['colorTheme'],
  { bg: string; border: string; glow: string }
> = {
  blue: {
    bg: 'linear-gradient(180deg, #2589ff 0%, #0d4fc9 52%, #083085 100%)',
    border: '#7dd3fc',
    glow: 'rgba(56, 189, 248, 0.55)',
  },
  emerald: {
    bg: 'linear-gradient(180deg, #4ade80 0%, #16a34a 52%, #0e5829 100%)',
    border: '#bef264',
    glow: 'rgba(74, 222, 128, 0.55)',
  },
  purple: {
    bg: 'linear-gradient(180deg, #b84eff 0%, #7e22ce 52%, #4a0d85 100%)',
    border: '#e9d5ff',
    glow: 'rgba(192, 132, 252, 0.55)',
  },
  orange: {
    bg: 'linear-gradient(180deg, #ffbe2e 0%, #ea7404 52%, #9a3e00 100%)',
    border: '#fde047',
    glow: 'rgba(251, 146, 60, 0.6)',
  },
  cyan: {
    bg: 'linear-gradient(180deg, #22d3ee 0%, #0891b2 52%, #0e526b 100%)',
    border: '#a5f3fc',
    glow: 'rgba(34, 211, 238, 0.55)',
  },
  lime: {
    bg: 'linear-gradient(180deg, #65d628 0%, #2a9d11 52%, #135e08 100%)',
    border: '#d9f99d',
    glow: 'rgba(132, 204, 22, 0.55)',
  },
  pink: {
    bg: 'linear-gradient(180deg, #f43f8f 0%, #be185d 52%, #740b39 100%)',
    border: '#fbcfe8',
    glow: 'rgba(244, 114, 182, 0.55)',
  },
  indigo: {
    bg: 'linear-gradient(180deg, #3b82f6 0%, #1d4ed8 52%, #172554 100%)',
    border: '#bfdbfe',
    glow: 'rgba(96, 165, 250, 0.55)',
  },
  amber: {
    bg: 'linear-gradient(180deg, #fbbf24 0%, #d97706 52%, #78350f 100%)',
    border: '#fef08a',
    glow: 'rgba(251, 191, 36, 0.55)',
  },
  teal: {
    bg: 'linear-gradient(180deg, #2dd4bf 0%, #0f766e 52%, #113c3b 100%)',
    border: '#99f6e4',
    glow: 'rgba(45, 212, 191, 0.55)',
  },
  rose: {
    bg: 'linear-gradient(180deg, #fb7185 0%, #e11d48 52%, #881337 100%)',
    border: '#fecdd3',
    glow: 'rgba(251, 113, 133, 0.55)',
  },
  sky: {
    bg: 'linear-gradient(180deg, #38bdf8 0%, #0284c7 52%, #0c4a6e 100%)',
    border: '#bae6fd',
    glow: 'rgba(56, 189, 248, 0.55)',
  },
};
