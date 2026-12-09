export interface FontPreset {
  id: string;
  label: string;
  cssFamily: string;
  googleFamilyQuery?: string;
}

export const DEFAULT_ARABIC_FONT_ID = 'cairo';
export const DEFAULT_DIGITS_FONT_ID = 'jetbrains-mono';
export const DEFAULT_FONT_SCALE = 1;

export const ARABIC_FONT_PRESETS: FontPreset[] = [
  {
    id: 'cairo',
    label: 'Cairo – القاهرة (عصري واضح – الافتراضي)',
    cssFamily: "'Cairo', 'Segoe UI', Tahoma, Arial, sans-serif",
    googleFamilyQuery: 'Cairo:wght@400;600;700;800;900',
  },
  {
    id: 'tajawal',
    label: 'Tajawal – تجوال (أنيق ومتناسق)',
    cssFamily: "'Tajawal', 'Segoe UI', Tahoma, Arial, sans-serif",
    googleFamilyQuery: 'Tajawal:wght@400;500;700;800;900',
  },
  {
    id: 'readex-pro',
    label: 'Readex Pro – ريدكس برو (هندسي حديث)',
    cssFamily: "'Readex Pro', 'Cairo', 'Segoe UI', sans-serif",
    googleFamilyQuery: 'Readex+Pro:wght@400;600;700',
  },
  {
    id: 'almarai',
    label: 'Almarai – المراعي (عريض وواضح)',
    cssFamily: "'Almarai', 'Segoe UI', Tahoma, Arial, sans-serif",
    googleFamilyQuery: 'Almarai:wght@400;700;800',
  },
  {
    id: 'noto-kufi',
    label: 'Noto Kufi Arabic – نوتو كوفي (كوفي فخم)',
    cssFamily: "'Noto Kufi Arabic', 'Cairo', Tahoma, sans-serif",
    googleFamilyQuery: 'Noto+Kufi+Arabic:wght@500;700;800;900',
  },
  {
    id: 'amiri',
    label: 'Amiri – أميري (نسخي تقليدي)',
    cssFamily: "'Amiri', 'Traditional Arabic', 'Times New Roman', serif",
    googleFamilyQuery: 'Amiri:wght@400;700',
  },
  {
    id: 'changa',
    label: 'Changa – تشانغا (بارز ومكثف)',
    cssFamily: "'Changa', 'Cairo', Tahoma, sans-serif",
    googleFamilyQuery: 'Changa:wght@500;700;800',
  },
  {
    id: 'tahoma',
    label: 'Tahoma – تاهوما (خط ويندوز دون إنترنت)',
    cssFamily: "Tahoma, 'Segoe UI', Arial, sans-serif",
  },
  {
    id: 'segoe-ui',
    label: 'Segoe UI – سيغو (خط نظام ويندوز الرسمي)',
    cssFamily: "'Segoe UI', Tahoma, Arial, sans-serif",
  },
  {
    id: 'traditional-arabic',
    label: 'Traditional Arabic – الخط العربي التقليدي (ويندوز)',
    cssFamily: "'Traditional Arabic', 'Simplified Arabic', Tahoma, serif",
  },
];

export const DIGITS_FONT_PRESETS: FontPreset[] = [
  {
    id: 'jetbrains-mono',
    label: 'JetBrains Mono – رقمي حديث (الافتراضي)',
    cssFamily: "'JetBrains Mono', 'Consolas', monospace",
    googleFamilyQuery: 'JetBrains+Mono:wght@600;700;800',
  },
  {
    id: 'orbitron',
    label: 'Orbitron – رقمي إلكتروني LED',
    cssFamily: "'Orbitron', 'JetBrains Mono', monospace",
    googleFamilyQuery: 'Orbitron:wght@600;700;800;900',
  },
  {
    id: 'chakra-petch',
    label: 'Chakra Petch – هندسي حاد',
    cssFamily: "'Chakra Petch', 'Consolas', monospace",
    googleFamilyQuery: 'Chakra+Petch:wght@600;700',
  },
  {
    id: 'share-tech-mono',
    label: 'Share Tech Mono – ساعة رقمية كلاسيكية',
    cssFamily: "'Share Tech Mono', 'Consolas', monospace",
    googleFamilyQuery: 'Share+Tech+Mono',
  },
  {
    id: 'cairo-digits',
    label: 'Cairo – مطابق للخط العربي',
    cssFamily: "'Cairo', 'Segoe UI', sans-serif",
    googleFamilyQuery: 'Cairo:wght@600;700;800;900',
  },
  {
    id: 'consolas',
    label: 'Consolas – كونسولاس (خط ويندوز دون إنترنت)',
    cssFamily: "'Consolas', 'Courier New', monospace",
  },
];

export function resolveArabicFontPreset(id?: string): FontPreset {
  return (
    ARABIC_FONT_PRESETS.find((f) => f.id === id) || ARABIC_FONT_PRESETS[0]
  );
}

export function resolveDigitsFontPreset(id?: string): FontPreset {
  return (
    DIGITS_FONT_PRESETS.find((f) => f.id === id) || DIGITS_FONT_PRESETS[0]
  );
}

export function clampFontScale(scale?: number): number {
  if (typeof scale !== 'number' || !Number.isFinite(scale)) {
    return DEFAULT_FONT_SCALE;
  }
  return Math.min(1.25, Math.max(0.85, Math.round(scale * 100) / 100));
}

export function buildGoogleFontsHref(
  arabicFontId?: string,
  digitsFontId?: string
): string | null {
  const arabic = resolveArabicFontPreset(arabicFontId);
  const digits = resolveDigitsFontPreset(digitsFontId);
  const queries = Array.from(
    new Set(
      [arabic.googleFamilyQuery, digits.googleFamilyQuery].filter(
        (q): q is string => Boolean(q)
      )
    )
  );
  if (queries.length === 0) return null;
  return `https://fonts.googleapis.com/css2?${queries
    .map((q) => `family=${q}`)
    .join('&')}&display=swap`;
}
