import React from 'react';

interface AnimatedGoldenBellProps {
  isRinging: boolean;
  animationEnabled?: boolean;
  animationSpeed?: number;
  glowIntensity?: number;
  onClick?: () => void;
}

const BELL_IMAGE_SRC = '/assets/aistudio/golden_bell_transparent.png';

export const AnimatedGoldenBell: React.FC<AnimatedGoldenBellProps> = React.memo(({
  isRinging,
  animationEnabled = true,
  onClick,
}) => {
  const animClass = isRinging
    ? 'animate-bell-ring'
    : animationEnabled
      ? 'animate-bell-sway'
      : '';

  return (
    <button
      type="button"
      onClick={onClick}
      title="انقر لاختبار رنين الجرس الذهبي"
      aria-label="الجرس الذهبي ثلاثي الأبعاد - انقر لاختبار الصوت"
      className="group relative flex items-center justify-center cursor-pointer bg-transparent border-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-full transition-transform hover:scale-105 active:scale-95 px-4 py-1"
    >
      {/* Animated Soundwave Arcs */}
      <svg
        viewBox="0 0 220 165"
        className={`absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-300 ${
          isRinging || animationEnabled ? 'opacity-100 animate-pulse-glow' : 'opacity-65'
        }`}
        aria-hidden="true"
      >
        <path
          d="M36 46 A54 54 0 0 0 36 118"
          fill="none"
          stroke="rgba(254, 240, 138, 0.85)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M22 36 A68 68 0 0 0 22 128"
          fill="none"
          stroke="rgba(251, 191, 36, 0.55)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M184 46 A54 54 0 0 1 184 118"
          fill="none"
          stroke="rgba(254, 240, 138, 0.85)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M198 36 A68 68 0 0 1 198 128"
          fill="none"
          stroke="rgba(251, 191, 36, 0.55)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>

      {/* Ornate Golden Bell with Full Transparent Background & Swing Motion */}
      <img
        src={BELL_IMAGE_SRC}
        alt="الجرس الذهبي ثلاثي الأبعاد"
        className={`relative z-10 hero-bell-img object-contain bg-transparent ${animClass}`}
      />
    </button>
  );
});
