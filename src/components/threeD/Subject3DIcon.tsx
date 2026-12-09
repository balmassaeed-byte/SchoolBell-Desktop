import React, { useId } from 'react';

interface Subject3DIconProps {
  iconKey: string;
  className?: string;
}

export const Subject3DIcon: React.FC<Subject3DIconProps> = React.memo(({
  iconKey,
  className = 'w-14 h-14 lg:w-16 lg:h-16',
}) => {
  const uid = useId().replace(/:/g, '');
  const wrapperClass = `${className} shrink-0 transition-transform duration-200 group-hover:scale-110`;

  switch (iconKey) {
    case 'math':
      return (
        <svg viewBox="0 0 96 96" className={wrapperClass} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-calcSide`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>
            <linearGradient id={`${uid}-calcBody`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="22%" stopColor="#94a3b8" />
              <stop offset="65%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id={`${uid}-calcScreen`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="30%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
            <linearGradient id={`${uid}-orangeKey`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="45%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#9a3412" />
            </linearGradient>
            <linearGradient id={`${uid}-silverKey`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="85" rx="28" ry="6" fill="rgba(0,0,0,0.45)" />
          <g transform="rotate(-12 48 46)">
            {/* 3D Extruded thickness */}
            <rect x="23" y="13" width="54" height="72" rx="10" fill={`url(#${uid}-calcSide)`} />
            {/* Metallic Face */}
            <rect x="19" y="9" width="54" height="72" rx="10" fill={`url(#${uid}-calcBody)`} stroke="#e2e8f0" strokeWidth="1.6" />
            {/* Glossy top sheen */}
            <path d="M23 11 L69 11 Q71 11 71 18 L21 26 L21 15 Q21 11 23 11 Z" fill="rgba(255,255,255,0.28)" />
            {/* Recessed LED Display */}
            <rect x="25" y="15" width="42" height="16" rx="3.5" fill={`url(#${uid}-calcScreen)`} stroke="#64748b" strokeWidth="1.2" />
            <text x="63" y="27" textAnchor="end" fontSize="10.5" fontWeight="900" fill="#7dd3fc" fontFamily="monospace">2026</text>
            {/* 3D Tactile Keys */}
            {[0, 1, 2, 3].map((row) =>
              [0, 1, 2, 3].map((col) => {
                const isOp = col === 3 || (row === 3 && col === 2);
                return (
                  <g key={`${row}-${col}`}>
                    <rect
                      x={25 + col * 11 + 1}
                      y={36 + row * 10.5 + 1.5}
                      width="8.5"
                      height="8"
                      rx="2"
                      fill="#020617"
                    />
                    <rect
                      x={25 + col * 11}
                      y={36 + row * 10.5}
                      width="8.5"
                      height="8"
                      rx="2"
                      fill={isOp ? `url(#${uid}-orangeKey)` : `url(#${uid}-silverKey)`}
                      stroke="rgba(255,255,255,0.65)"
                      strokeWidth="0.6"
                    />
                  </g>
                );
              })
            )}
          </g>
        </svg>
      );

    case 'science':
      return (
        <svg viewBox="0 0 96 96" className={wrapperClass} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-glass`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.92)" />
              <stop offset="28%" stopColor="rgba(224,242,254,0.35)" />
              <stop offset="72%" stopColor="rgba(186,230,253,0.22)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.88)" />
            </linearGradient>
            <radialGradient id={`${uid}-cyanGlow`} cx="45%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#a5f3fc" />
              <stop offset="45%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#0e7490" />
            </radialGradient>
            <radialGradient id={`${uid}-magGlow`} cx="45%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#fbcfe8" />
              <stop offset="45%" stopColor="#ec4899" />
              <stop offset="100%" stopColor="#9d174d" />
            </radialGradient>
            <radialGradient id={`${uid}-grnGlow`} cx="45%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#14532d" />
            </radialGradient>
          </defs>
          <ellipse cx="48" cy="84" rx="36" ry="7" fill="rgba(0,0,0,0.45)" />
          {/* Left Cyan Erlenmeyer Flask */}
          <path d="M22 18 L22 34 L10 66 C8 72, 12 78, 19 78 L37 78 C44 78, 48 72, 46 66 L32 34 L32 18 Z" fill={`url(#${uid}-glass)`} stroke="#e0f2fe" strokeWidth="1.6" />
          <path d="M13 56 L43 56 L45 67 C46 72, 43 76, 37 76 L19 76 C13 76, 10 72, 11 67 Z" fill={`url(#${uid}-cyanGlow)`} />
          <ellipse cx="27" cy="18" rx="7" ry="2.5" fill="#e0f2fe" />
          <path d="M24 22 L15 64" stroke="rgba(255,255,255,0.75)" strokeWidth="2.5" strokeLinecap="round" />
          {/* Center Bright Green Flask */}
          <path d="M44 12 L44 30 L34 62 C32 69, 36 74, 43 74 L59 74 C66 74, 70 69, 68 62 L54 30 L54 12 Z" fill={`url(#${uid}-glass)`} stroke="#ffffff" strokeWidth="1.8" />
          <path d="M37 52 L65 52 L67 63 C68 68, 65 72, 59 72 L43 72 C37 72, 34 68, 35 63 Z" fill={`url(#${uid}-grnGlow)`} />
          <ellipse cx="49" cy="12" rx="7" ry="2.5" fill="#ffffff" />
          {/* Right Magenta Flask */}
          <path d="M64 24 L64 38 L54 68 C52 74, 56 79, 63 79 L79 79 C86 79, 90 74, 88 68 L74 38 L74 24 Z" fill={`url(#${uid}-glass)`} stroke="#fbcfe8" strokeWidth="1.6" />
          <path d="M57 58 L85 58 L87 69 C88 73, 85 77, 79 77 L63 77 C57 77, 54 73, 55 69 Z" fill={`url(#${uid}-magGlow)`} />
          <ellipse cx="69" cy="24" rx="6.5" ry="2.2" fill="#fce7f3" />
          {/* Glowing Rising Bubbles */}
          <circle cx="49" cy="44" r="3" fill="#fef08a" />
          <circle cx="27" cy="48" r="2.5" fill="#ffffff" />
          <circle cx="69" cy="50" r="2.2" fill="#ffffff" />
        </svg>
      );

    case 'english':
      return (
        <svg viewBox="0 0 96 96" className={wrapperClass} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-b1`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7c2d12" />
              <stop offset="50%" stopColor="#ea580c" />
              <stop offset="100%" stopColor="#fb923c" />
            </linearGradient>
            <linearGradient id={`${uid}-b2`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1e3a8a" />
              <stop offset="50%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#60a5fa" />
            </linearGradient>
            <linearGradient id={`${uid}-pages`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="85" rx="34" ry="7" fill="rgba(0,0,0,0.48)" />
          {/* Bottom Thick 3D Book */}
          <path d="M12 60 L66 50 L82 62 L28 73 Z" fill={`url(#${uid}-b1)`} stroke="#fed7aa" strokeWidth="1.2" />
          <path d="M28 73 L82 62 L82 74 L28 85 Z" fill={`url(#${uid}-pages)`} stroke="#7c2d12" strokeWidth="1.8" />
          <path d="M12 60 L28 73 L28 85 L12 72 Z" fill="#9a3412" stroke="#fdba74" strokeWidth="1" />
          {/* Top Blue 3D Book */}
          <path d="M14 45 L64 36 L80 48 L30 58 Z" fill={`url(#${uid}-b2)`} stroke="#bfdbfe" strokeWidth="1.2" />
          <path d="M30 58 L80 48 L80 59 L30 69 Z" fill={`url(#${uid}-pages)`} stroke="#1e3a8a" strokeWidth="1.8" />
          <path d="M14 45 L30 58 L30 69 L14 56 Z" fill="#1e3a8a" stroke="#93c5fd" strokeWidth="1" />
          {/* Glossy Gold Pole + Waving 3D UK Flag */}
          <rect x="24" y="10" width="3.5" height="39" rx="1.5" fill="#fde047" stroke="#92400e" strokeWidth="0.8" />
          <circle cx="25.7" cy="9" r="3.2" fill="#fef08a" />
          <g transform="translate(27, 11) skewY(-6)">
            <path d="M0 0 Q22 -5 44 2 L44 29 Q22 22 0 27 Z" fill="#1e3a8a" stroke="#ffffff" strokeWidth="1.5" />
            <path d="M1 1 L43 27 M43 2 L1 26" stroke="#ffffff" strokeWidth="5" />
            <path d="M1 1 L43 27 M43 2 L1 26" stroke="#dc2626" strokeWidth="2.5" />
            <path d="M22 -1 L22 26 M0 13.5 L44 14.5" stroke="#ffffff" strokeWidth="7" />
            <path d="M22 -1 L22 26 M0 13.5 L44 14.5" stroke="#dc2626" strokeWidth="3.8" />
            {/* Specular cloth fold */}
            <path d="M12 0 Q18 12 12 25" stroke="rgba(255,255,255,0.28)" strokeWidth="5" fill="none" />
          </g>
        </svg>
      );

    case 'physics':
      return (
        <svg viewBox="0 0 96 96" className={wrapperClass} aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-core`} cx="35%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="35%" stopColor="#fef08a" />
              <stop offset="70%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#9a3412" />
            </radialGradient>
            <linearGradient id={`${uid}-ring`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="40%" stopColor="#7dd3fc" />
              <stop offset="80%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#e0f2fe" />
            </linearGradient>
            <radialGradient id={`${uid}-elec`} cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0369a1" />
            </radialGradient>
          </defs>
          <ellipse cx="48" cy="84" rx="28" ry="6" fill="rgba(0,0,0,0.45)" />
          <ellipse cx="48" cy="46" rx="35" ry="14" fill="none" stroke="rgba(56,189,248,0.35)" strokeWidth="7" transform="rotate(32 48 46)" />
          <ellipse cx="48" cy="46" rx="35" ry="14" fill="none" stroke={`url(#${uid}-ring)`} strokeWidth="3.6" transform="rotate(32 48 46)" />
          <ellipse cx="48" cy="46" rx="35" ry="14" fill="none" stroke="rgba(56,189,248,0.35)" strokeWidth="7" transform="rotate(-32 48 46)" />
          <ellipse cx="48" cy="46" rx="35" ry="14" fill="none" stroke={`url(#${uid}-ring)`} strokeWidth="3.6" transform="rotate(-32 48 46)" />
          <ellipse cx="48" cy="46" rx="35" ry="14" fill="none" stroke="rgba(251,191,36,0.35)" strokeWidth="7" transform="rotate(90 48 46)" />
          <ellipse cx="48" cy="46" rx="35" ry="14" fill="none" stroke={`url(#${uid}-ring)`} strokeWidth="3.6" transform="rotate(90 48 46)" />
          {/* 3D Glowing Nucleus Cluster */}
          <circle cx="44" cy="43" r="7" fill={`url(#${uid}-core)`} />
          <circle cx="52" cy="45" r="7" fill={`url(#${uid}-elec)`} />
          <circle cx="47" cy="51" r="7.5" fill={`url(#${uid}-core)`} />
          {/* Orbiting 3D Electrons */}
          <circle cx="76" cy="31" r="5" fill={`url(#${uid}-elec)`} stroke="#ffffff" strokeWidth="1" />
          <circle cx="20" cy="61" r="5" fill={`url(#${uid}-elec)`} stroke="#ffffff" strokeWidth="1" />
          <circle cx="48" cy="11" r="5" fill={`url(#${uid}-core)`} stroke="#ffffff" strokeWidth="1" />
        </svg>
      );

    case 'chemistry':
      return (
        <svg viewBox="0 0 96 96" className={wrapperClass} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-chrome`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="35%" stopColor="#ffffff" />
              <stop offset="70%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
            <linearGradient id={`${uid}-tubeGlass`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.88)" />
              <stop offset="35%" stopColor="rgba(224,242,254,0.22)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.85)" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="84" rx="34" ry="6.5" fill="rgba(0,0,0,0.45)" />
          {/* Metallic 3D Stand */}
          <rect x="13" y="68" width="70" height="10" rx="4" fill={`url(#${uid}-chrome)`} stroke="#e2e8f0" strokeWidth="1.2" />
          <rect x="16" y="34" width="64" height="6" rx="2.5" fill={`url(#${uid}-chrome)`} stroke="#e2e8f0" strokeWidth="1" />
          <rect x="18" y="34" width="5" height="36" fill={`url(#${uid}-chrome)`} />
          <rect x="73" y="34" width="5" height="36" fill={`url(#${uid}-chrome)`} />
          {/* 3 Glossy Test Tubes */}
          {[
            { x: 26, y: 16, h: 52, liqY: 38, color: '#06b6d4', glow: '#a5f3fc' },
            { x: 43, y: 11, h: 57, liqY: 32, color: '#f43f5e', glow: '#fecdd3' },
            { x: 60, y: 18, h: 50, liqY: 41, color: '#a855f7', glow: '#e9d5ff' },
          ].map((t, i) => (
            <g key={i}>
              <rect x={t.x} y={t.y} width="12" height={t.h} rx="6" fill={`url(#${uid}-tubeGlass)`} stroke="#ffffff" strokeWidth="1.4" />
              <rect x={t.x + 1.8} y={t.liqY} width="8.4" height={t.y + t.h - t.liqY - 2} rx="4.2" fill={t.color} />
              <ellipse cx={t.x + 6} cy={t.y} rx="6.5" ry="2.2" fill="#f8fafc" />
              <line x1={t.x + 3.2} y1={t.y + 4} x2={t.x + 3.2} y2={t.y + t.h - 6} stroke="rgba(255,255,255,0.72)" strokeWidth="2" strokeLinecap="round" />
              <circle cx={t.x + 6} cy={t.liqY - 5} r="1.8" fill={t.glow} />
            </g>
          ))}
          {/* 3D Molecular Bond */}
          <line x1="69" y1="13" x2="80" y2="21" stroke="#e2e8f0" strokeWidth="2.5" />
          <circle cx="69" cy="13" r="4.5" fill="#fde047" stroke="#92400e" strokeWidth="1" />
          <circle cx="80" cy="21" r="4" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1" />
        </svg>
      );

    case 'biology':
      return (
        <svg viewBox="0 0 96 96" className={wrapperClass} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-scope`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="45%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <linearGradient id={`${uid}-leaf`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#bbf7d0" />
              <stop offset="50%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#14532d" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="85" rx="32" ry="6.5" fill="rgba(0,0,0,0.45)" />
          {/* Heavy 3D Base */}
          <path d="M18 72 L66 72 L72 81 L14 81 Z" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.5" />
          <rect x="20" y="67" width="44" height="6" rx="2.5" fill={`url(#${uid}-scope)`} />
          {/* Curved C-Arm */}
          <path d="M52 68 C73 60, 73 28, 49 20" fill="none" stroke={`url(#${uid}-scope)`} strokeWidth="9" strokeLinecap="round" />
          <circle cx="56" cy="54" r="6" fill="#fbbf24" stroke="#78350f" strokeWidth="1.2" />
          {/* Optical Tube */}
          <g transform="rotate(-24 41 32)">
            <rect x="34" y="9" width="13" height="36" rx="3" fill={`url(#${uid}-scope)`} stroke="#334155" strokeWidth="1.2" />
            <rect x="36" y="4" width="9" height="6" rx="1.5" fill="#0f172a" stroke="#94a3b8" strokeWidth="1" />
            <rect x="36" y="45" width="9" height="7" rx="1.5" fill="#f59e0b" />
          </g>
          {/* Stage */}
          <rect x="22" y="53" width="28" height="4.5" rx="1.5" fill="#0f172a" stroke="#64748b" strokeWidth="1" />
          {/* Glossy Leaf Accent */}
          <path d="M58 68 C76 66, 82 48, 69 42 C58 47, 54 58, 58 68 Z" fill={`url(#${uid}-leaf)`} stroke="#dcfce7" strokeWidth="1.2" />
          <path d="M59 66 Q66 54 69 44" stroke="#ecfccb" strokeWidth="1.5" fill="none" />
        </svg>
      );

    case 'history':
      return (
        <svg viewBox="0 0 96 96" className={wrapperClass} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-stone`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#78350f" />
              <stop offset="35%" stopColor="#fef3c7" />
              <stop offset="70%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#451a03" />
            </linearGradient>
            <linearGradient id={`${uid}-scroll`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fffbeb" />
              <stop offset="55%" stopColor="#fde68a" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="84" rx="34" ry="6.5" fill="rgba(0,0,0,0.48)" />
          {/* Classical 3D Marble/Bronze Pillar */}
          <rect x="14" y="22" width="22" height="52" rx="2" fill={`url(#${uid}-stone)`} />
          <line x1="19" y1="24" x2="19" y2="72" stroke="rgba(120,53,15,0.45)" strokeWidth="2" />
          <line x1="25" y1="24" x2="25" y2="72" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
          <line x1="31" y1="24" x2="31" y2="72" stroke="rgba(120,53,15,0.45)" strokeWidth="2" />
          <rect x="10" y="15" width="30" height="8" rx="2.5" fill={`url(#${uid}-stone)`} stroke="#fef3c7" strokeWidth="1" />
          <rect x="10" y="72" width="30" height="8" rx="2.5" fill={`url(#${uid}-stone)`} stroke="#fef3c7" strokeWidth="1" />
          {/* Ancient Rolled Parchment Scroll */}
          <path d="M38 22 L76 14 C82 14, 83 25, 76 28 L76 64 C76 72, 68 74, 62 72 L32 77 C27 72, 30 60, 38 58 Z" fill={`url(#${uid}-scroll)`} stroke="#92400e" strokeWidth="1.8" />
          <ellipse cx="75" cy="21" rx="6" ry="6" fill="#92400e" stroke="#fef3c7" strokeWidth="1.2" />
          <line x1="45" y1="33" x2="68" y2="29" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="45" y1="43" x2="68" y2="39" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="45" y1="53" x2="64" y2="50" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'geography':
      return (
        <svg viewBox="0 0 96 96" className={wrapperClass} aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-earth`} cx="34%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#bae6fd" />
              <stop offset="38%" stopColor="#0284c7" />
              <stop offset="78%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#0f172a" />
            </radialGradient>
            <linearGradient id={`${uid}-brass`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#78350f" />
              <stop offset="40%" stopColor="#fef08a" />
              <stop offset="75%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#451a03" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="85" rx="28" ry="6" fill="rgba(0,0,0,0.48)" />
          {/* Brass Base & Meridian */}
          <path d="M48 71 L48 80 M28 82 L68 82" stroke={`url(#${uid}-brass)`} strokeWidth="6.5" strokeLinecap="round" />
          <path d="M27 14 A31 31 0 0 1 67 66" fill="none" stroke={`url(#${uid}-brass)`} strokeWidth="5" strokeLinecap="round" />
          {/* 3D Glossy Earth Sphere */}
          <circle cx="45" cy="42" r="27" fill={`url(#${uid}-earth)`} stroke="#bae6fd" strokeWidth="1.5" />
          {/* Continents */}
          <path d="M31 28 C39 22, 49 25, 52 32 C48 40, 39 38, 37 46 C31 46, 26 36, 31 28 Z" fill="#4ade80" />
          <path d="M49 43 C58 40, 65 48, 61 57 C54 62, 46 57, 45 50 Z" fill="#22c55e" />
          <path d="M24 44 C28 48, 31 54, 27 59 C23 56, 21 49, 24 44 Z" fill="#86efac" />
          {/* Specular Glass Highlight */}
          <ellipse cx="35" cy="29" rx="9" ry="5" fill="rgba(255,255,255,0.45)" transform="rotate(-28 35 29)" />
        </svg>
      );

    case 'cs':
      return (
        <svg viewBox="0 0 96 96" className={wrapperClass} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-lid`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
            <linearGradient id={`${uid}-scr`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="48%" stopColor="#1d4ed8" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="83" rx="38" ry="7" fill="rgba(0,0,0,0.48)" />
          {/* Laptop Lid */}
          <rect x="16" y="15" width="64" height="42" rx="5" fill="#0f172a" stroke={`url(#${uid}-lid)`} strokeWidth="3" />
          <rect x="20" y="19" width="56" height="34" rx="2.5" fill={`url(#${uid}-scr)`} />
          {/* Glossy screen reflection */}
          <path d="M20 19 L54 19 L34 53 L20 53 Z" fill="rgba(255,255,255,0.16)" />
          {/* Glowing Code & UI */}
          <line x1="25" y1="27" x2="46" y2="27" stroke="#fde047" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="25" y1="35" x2="62" y2="35" stroke="#4ade80" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="25" y1="43" x2="52" y2="43" stroke="#bae6fd" strokeWidth="2.8" strokeLinecap="round" />
          {/* Brushed Metallic Keyboard Base */}
          <path d="M16 57 L80 57 L90 76 L6 76 Z" fill={`url(#${uid}-lid)`} stroke="#e2e8f0" strokeWidth="1.2" />
          <path d="M6 76 L90 76 L88 80 L8 80 Z" fill="#475569" />
          <rect x="17" y="61" width="62" height="7" rx="1.5" fill="#1e293b" />
          <rect x="37" y="70" width="22" height="4.5" rx="1.5" fill="#334155" />
        </svg>
      );

    case 'arabic':
      return (
        <svg viewBox="0 0 96 96" className={wrapperClass} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-cover`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#78350f" />
              <stop offset="50%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
            <linearGradient id={`${uid}-quill`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="40%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="83" rx="34" ry="7" fill="rgba(0,0,0,0.45)" />
          <path d="M11 28 Q29 20 48 28 Q67 20 85 28 L85 72 Q67 64 48 72 Q29 64 11 72 Z" fill={`url(#${uid}-cover)`} stroke="#fde047" strokeWidth="2" />
          <path d="M16 30 Q31 23 47 30 L47 67 Q31 60 16 67 Z" fill="#fffbeb" />
          <path d="M49 30 Q65 23 80 30 L80 67 Q65 60 49 67 Z" fill="#fef3c7" />
          <line x1="22" y1="40" x2="40" y2="40" stroke="#92400e" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="22" y1="49" x2="40" y2="49" stroke="#92400e" strokeWidth="2.4" strokeLinecap="round" />
          {/* 3D Golden Calligraphy Pen */}
          <path d="M51 58 L78 14 C83 18, 81 28, 70 41 L56 60 Z" fill={`url(#${uid}-quill)`} stroke="#78350f" strokeWidth="1.4" />
        </svg>
      );

    case 'islamic':
      return (
        <svg viewBox="0 0 96 96" className={wrapperClass} aria-hidden="true">
          <ellipse cx="48" cy="85" rx="32" ry="6.5" fill="rgba(0,0,0,0.45)" />
          <path d="M18 76 L48 54 L78 76" fill="none" stroke="#92400e" strokeWidth="7" strokeLinecap="round" />
          <path d="M13 27 L48 39 L83 27 L76 60 L48 69 L20 60 Z" fill="#065f46" stroke="#fde047" strokeWidth="2.5" />
          <path d="M18 31 L47 41 L47 64 L23 56 Z" fill="#fffbeb" />
          <path d="M78 31 L49 41 L49 64 L73 56 Z" fill="#fef3c7" />
          <circle cx="48" cy="18" r="7.5" fill="none" stroke="#fde047" strokeWidth="3" />
        </svg>
      );

    case 'national':
      return (
        <svg viewBox="0 0 96 96" className={wrapperClass} aria-hidden="true">
          <ellipse cx="48" cy="86" rx="28" ry="6" fill="rgba(0,0,0,0.45)" />
          <path d="M18 14 L78 14 L78 48 C78 68, 48 82, 48 82 C48 82, 18 68, 18 48 Z" fill="#1e293b" stroke="#fbbf24" strokeWidth="4.5" />
          <clipPath id={`${uid}-shClip`}>
            <path d="M22 18 L74 18 L74 48 C74 65, 48 77, 48 77 C48 77, 22 65, 22 48 Z" />
          </clipPath>
          <g clipPath={`url(#${uid}-shClip)`}>
            <rect x="20" y="18" width="56" height="20" fill="#0f172a" />
            <rect x="20" y="38" width="56" height="20" fill="#ffffff" />
            <rect x="20" y="58" width="56" height="20" fill="#007a3d" />
            <polygon points="20,18 50,48 20,78" fill="#ce1126" />
            <circle cx="31" cy="48" r="4.2" fill="#ffffff" />
          </g>
          <path d="M24 20 L72 20 L62 34 L24 34 Z" fill="rgba(255,255,255,0.2)" />
        </svg>
      );

    case 'art':
      return (
        <svg viewBox="0 0 96 96" className={wrapperClass} aria-hidden="true">
          <ellipse cx="48" cy="84" rx="30" ry="6.5" fill="rgba(0,0,0,0.45)" />
          <path d="M20 50 C15 28, 40 13, 66 20 C82 25, 82 50, 68 60 C58 67, 58 77, 45 77 C28 77, 23 62, 20 50 Z" fill="#d97706" stroke="#fef3c7" strokeWidth="2.2" />
          <circle cx="36" cy="33" r="6" fill="#ef4444" stroke="#ffffff" strokeWidth="1" />
          <circle cx="54" cy="28" r="6" fill="#3b82f6" stroke="#ffffff" strokeWidth="1" />
          <circle cx="66" cy="41" r="6" fill="#22c55e" stroke="#ffffff" strokeWidth="1" />
          <circle cx="38" cy="53" r="6" fill="#fde047" stroke="#ffffff" strokeWidth="1" />
          <line x1="22" y1="77" x2="76" y2="19" stroke="#fef3c7" strokeWidth="5" strokeLinecap="round" />
          <path d="M70 25 L80 12 L75 28 Z" fill="#ec4899" />
        </svg>
      );

    case 'pe':
      return (
        <svg viewBox="0 0 96 96" className={wrapperClass} aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-ball`} cx="33%" cy="28%" r="70%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#475569" />
            </radialGradient>
          </defs>
          <ellipse cx="48" cy="84" rx="26" ry="6" fill="rgba(0,0,0,0.48)" />
          <circle cx="48" cy="46" r="30" fill={`url(#${uid}-ball)`} stroke="#0f172a" strokeWidth="1.8" />
          <polygon points="48,31 59,40 55,54 41,54 37,40" fill="#0f172a" />
          <polygon points="48,16 55,22 41,22" fill="#0f172a" />
          <polygon points="21,42 29,38 30,50 22,54" fill="#0f172a" />
          <polygon points="75,42 67,38 66,50 74,54" fill="#0f172a" />
        </svg>
      );

    case 'finance':
    default:
      return (
        <svg viewBox="0 0 96 96" className={wrapperClass} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-coin`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="35%" stopColor="#fde047" />
              <stop offset="75%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="84" rx="34" ry="6.5" fill="rgba(0,0,0,0.45)" />
          <rect x="16" y="50" width="12" height="28" rx="3" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.4" />
          <rect x="33" y="38" width="12" height="40" rx="3" fill="#4ade80" stroke="#ffffff" strokeWidth="1.4" />
          <rect x="50" y="25" width="12" height="53" rx="3" fill="#fbbf24" stroke="#ffffff" strokeWidth="1.4" />
          <circle cx="67" cy="61" r="17" fill={`url(#${uid}-coin)`} stroke="#fef9c3" strokeWidth="2" />
          <text x="67" y="66" textAnchor="middle" fontSize="14" fontWeight="900" fill="#78350f">JD</text>
        </svg>
      );
  }
});
