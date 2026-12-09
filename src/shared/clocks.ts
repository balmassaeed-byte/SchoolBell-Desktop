import {
  AnalogClockStyleId,
  ClockDisplayMode,
  DigitalClockStyleId,
} from './types';

export interface ClockStyleMeta<T extends string> {
  id: T;
  label: string;
  accentHex: string;
  bgPreview: string;
}

export const DEFAULT_CLOCK_DISPLAY_MODE: ClockDisplayMode = 'digital';
export const DEFAULT_DIGITAL_CLOCK_STYLE: DigitalClockStyleId = 'royal_classic';
export const DEFAULT_ANALOG_CLOCK_STYLE: AnalogClockStyleId = 'royal_roman';

export const DIGITAL_CLOCK_STYLES: ReadonlyArray<ClockStyleMeta<DigitalClockStyleId>> = [
  {
    id: 'royal_classic',
    label: 'رقمي ملكي كلاسيكي',
    accentHex: '#7dd3fc',
    bgPreview: 'linear-gradient(135deg, #0f3a8f 0%, #071d4e 100%)',
  },
  {
    id: 'neon_gold',
    label: 'رقمي ذهبي فاخر',
    accentHex: '#fde047',
    bgPreview: 'linear-gradient(135deg, #422006 0%, #78350f 60%, #1e1b4b 100%)',
  },
  {
    id: 'led_matrix',
    label: 'شاشة LED رقمية',
    accentHex: '#34d399',
    bgPreview: 'linear-gradient(135deg, #020617 0%, #064e3b 100%)',
  },
  {
    id: 'flip_blocks',
    label: 'بطاقات قلاب 3D',
    accentHex: '#38bdf8',
    bgPreview: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
  },
];

export const ANALOG_CLOCK_STYLES: ReadonlyArray<ClockStyleMeta<AnalogClockStyleId>> = [
  {
    id: 'royal_roman',
    label: 'عقارب ملكي أزرق وذهبي',
    accentHex: '#fbbf24',
    bgPreview: 'radial-gradient(circle, #1e3a8a 0%, #09183f 100%)',
  },
  {
    id: 'sunburst_gold',
    label: 'عقارب ذهبي شمسي',
    accentHex: '#f59e0b',
    bgPreview: 'radial-gradient(circle, #fef3c7 0%, #d97706 100%)',
  },
  {
    id: 'midnight_chrono',
    label: 'عقارب رياضي مضيء',
    accentHex: '#22d3ee',
    bgPreview: 'radial-gradient(circle, #0f172a 0%, #020617 100%)',
  },
  {
    id: 'pearl_classic',
    label: 'عقارب لؤلؤي واضح',
    accentHex: '#1e3a8a',
    bgPreview: 'radial-gradient(circle, #ffffff 0%, #e2e8f0 100%)',
  },
];

export function resolveClockDisplayMode(mode?: string): ClockDisplayMode {
  return mode === 'analog' ? 'analog' : 'digital';
}

export function resolveDigitalClockStyle(id?: string): DigitalClockStyleId {
  const found = DIGITAL_CLOCK_STYLES.find((s) => s.id === id);
  return found ? found.id : DEFAULT_DIGITAL_CLOCK_STYLE;
}

export function resolveAnalogClockStyle(id?: string): AnalogClockStyleId {
  const found = ANALOG_CLOCK_STYLES.find((s) => s.id === id);
  return found ? found.id : DEFAULT_ANALOG_CLOCK_STYLE;
}

export function getNextDigitalClockStyle(currentId?: string): DigitalClockStyleId {
  const resolved = resolveDigitalClockStyle(currentId);
  const idx = DIGITAL_CLOCK_STYLES.findIndex((s) => s.id === resolved);
  return DIGITAL_CLOCK_STYLES[(idx + 1) % DIGITAL_CLOCK_STYLES.length].id;
}

export function getNextAnalogClockStyle(currentId?: string): AnalogClockStyleId {
  const resolved = resolveAnalogClockStyle(currentId);
  const idx = ANALOG_CLOCK_STYLES.findIndex((s) => s.id === resolved);
  return ANALOG_CLOCK_STYLES[(idx + 1) % ANALOG_CLOCK_STYLES.length].id;
}

export function getAnalogClockAngles(date: Date): {
  hourDeg: number;
  minuteDeg: number;
  secondDeg: number;
} {
  const hours = date.getHours() % 12;
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();

  const secondDeg = seconds * 6;
  const minuteDeg = minutes * 6 + seconds * 0.1;
  const hourDeg = hours * 30 + minutes * 0.5 + seconds * (0.5 / 60);

  return {
    hourDeg,
    minuteDeg,
    secondDeg,
  };
}
