import React from 'react';

interface AnimatedJordanFlagProps {
  animationSpeed?: number;
  enabled?: boolean;
}

export const AnimatedJordanFlag: React.FC<AnimatedJordanFlagProps> = React.memo(
  ({ enabled = true }) => {
    return (
      <div
        className={`relative flex items-center justify-center select-none ${
          enabled ? 'animate-flag-float' : ''
        }`}
      >
        <img
          src="/assets/aistudio/jordan_flag_clean.png"
          alt="علم المملكة الأردنية الهاشمية"
          draggable={false}
          className="hero-flag-img object-contain"
        />
      </div>
    );
  }
);
