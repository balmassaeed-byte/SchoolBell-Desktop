import React from 'react';

interface AnimatedHourglassProps {
  /** Progress from 0 (full top) to 1 (completely drained to bottom) */
  elapsedRatio?: number;
  isActive?: boolean;
  size?: 'lg' | 'md';
  animationEnabled?: boolean;
  animationSpeed?: number;
  glowIntensity?: number;
}

const HOURGLASS_APNG_SRC = '/assets/aistudio/hourglass_clean.png';
const HOURGLASS_STATIC_SRC = '/assets/aistudio/hourglass_static_clean.png';

export const AnimatedHourglass: React.FC<AnimatedHourglassProps> = React.memo(
  ({
    size = 'lg',
    animationEnabled = true,
    glowIntensity = 1,
  }) => {
    const dims = size === 'lg' ? 'hourglass-lg' : 'hourglass-md';

    return (
      <div
        role="img"
        aria-label="ساعة رملية ذهبية ثلاثية الأبعاد متحركة"
        className={`relative flex items-center justify-center shrink-0 select-none ${dims}`}
      >
        {/* Subtle golden backlight glow */}
        <div
          className={`absolute inset-3 rounded-full pointer-events-none ${
            animationEnabled ? 'animate-pulse-glow' : ''
          }`}
          style={{
            background: `radial-gradient(circle, rgba(251, 191, 36, ${
              0.24 * glowIntensity
            }) 0%, rgba(56, 189, 248, ${0.12 * glowIntensity}) 55%, transparent 75%)`,
          }}
        />
        <img
          src={animationEnabled ? HOURGLASS_APNG_SRC : HOURGLASS_STATIC_SRC}
          alt=""
          aria-hidden="true"
          draggable={false}
          className={`relative z-10 w-full h-full object-contain ${
            animationEnabled ? 'animate-hourglass-motion' : ''
          }`}
        />
      </div>
    );
  }
);
