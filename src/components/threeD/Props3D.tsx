import React from 'react';

const COFFEE_APNG_SRC = '/assets/aistudio/coffee_clean.png';

export const PorcelainCup3D: React.FC = React.memo(() => {
  return (
    <div
      role="img"
      aria-label="فنجان القهوة الساخن للاستراحة"
      className="coffee-cup-box animate-float-3d relative flex items-center justify-center select-none shrink-0"
    >
      <img
        src={COFFEE_APNG_SRC}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="w-full h-full object-contain"
      />
    </div>
  );
});

export const GraduationOrnament3D: React.FC = React.memo(() => (
  <svg
    viewBox="0 0 200 138"
    className="grad-ornament-svg animate-float-3d select-none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="bookRed3d" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#7f1d1d" />
        <stop offset="45%" stopColor="#ef4444" />
        <stop offset="100%" stopColor="#991b1b" />
      </linearGradient>
      <linearGradient id="bookBlue3d" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#1e3a8a" />
        <stop offset="45%" stopColor="#3b82f6" />
        <stop offset="100%" stopColor="#172554" />
      </linearGradient>
      <linearGradient id="capDark3d" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#475569" />
        <stop offset="50%" stopColor="#0f172a" />
        <stop offset="100%" stopColor="#020617" />
      </linearGradient>
      <linearGradient id="goldTassel3d" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#fffbeb" />
        <stop offset="45%" stopColor="#fbbf24" />
        <stop offset="100%" stopColor="#92400e" />
      </linearGradient>
      <linearGradient id="scrollPaper3d" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="55%" stopColor="#f1f5f9" />
        <stop offset="100%" stopColor="#cbd5e1" />
      </linearGradient>
    </defs>
    {/* Glowing holographic ring */}
    <ellipse cx="100" cy="112" rx="86" ry="18" fill="none" stroke="rgba(56,189,248,0.65)" strokeWidth="3.5" />
    <ellipse cx="100" cy="114" rx="72" ry="13" fill="none" stroke="rgba(251,191,36,0.55)" strokeWidth="2.2" />
    {/* Bottom Red Book */}
    <path d="M38 78 L152 67 L172 86 L58 99 Z" fill="url(#bookRed3d)" stroke="#fca5a5" strokeWidth="1.2" />
    <path d="M58 99 L172 86 L172 100 L58 113 Z" fill="#fef3c7" stroke="#991b1b" strokeWidth="1.8" />
    <path d="M38 78 L58 99 L58 113 L38 92 Z" fill="#7f1d1d" />
    {/* Top Blue Book */}
    <path d="M42 61 L148 52 L166 69 L60 80 Z" fill="url(#bookBlue3d)" stroke="#93c5fd" strokeWidth="1.2" />
    <path d="M60 80 L166 69 L166 82 L60 93 Z" fill="#f8fafc" stroke="#1e3a8a" strokeWidth="1.8" />
    <path d="M42 61 L60 80 L60 93 L42 74 Z" fill="#172554" />
    {/* Graduation Mortarboard Cap */}
    <path d="M71 44 C71 58, 133 58, 133 44 L126 26 L78 26 Z" fill="url(#capDark3d)" stroke="#475569" strokeWidth="1" />
    <path d="M34 26 L102 7 L170 26 L102 46 Z" fill="url(#capDark3d)" stroke="#94a3b8" strokeWidth="1.6" />
    <path d="M48 26 L102 12 L134 21" stroke="rgba(255,255,255,0.28)" strokeWidth="3" fill="none" />
    {/* Gold Tassel */}
    <circle cx="102" cy="25" r="4" fill="url(#goldTassel3d)" />
    <path d="M102 25 L142 39 L142 66" fill="none" stroke="url(#goldTassel3d)" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M137 66 L147 66 L149 79 L135 79 Z" fill="url(#goldTassel3d)" />
    {/* Rolled Diploma Scroll */}
    <g transform="rotate(8 100 109)">
      <rect x="40" y="96" width="102" height="19" rx="9" fill="url(#scrollPaper3d)" stroke="#94a3b8" strokeWidth="1.2" />
      <rect x="85" y="95" width="14" height="21" rx="2.5" fill="#dc2626" stroke="#fca5a5" strokeWidth="1" />
      <path d="M88 116 L82 129 L91 124 L98 129 L95 116 Z" fill="#b91c1c" />
    </g>
  </svg>
));

export const GoldStar3D: React.FC<{ className?: string }> = React.memo(({
  className = 'w-6 h-6',
}) => (
  <svg
    viewBox="0 0 40 40"
    className={`${className} animate-star-twinkle shrink-0`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="star3dGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="30%" stopColor="#fef08a" />
        <stop offset="65%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#92400e" />
      </linearGradient>
    </defs>
    <polygon
      points="20,2 25.4,13.4 38,15.2 28.8,24 31,36.6 20,30.6 9,36.6 11.2,24 2,15.2 14.6,13.4"
      fill="url(#star3dGold)"
      stroke="#fffbeb"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
  </svg>
));

