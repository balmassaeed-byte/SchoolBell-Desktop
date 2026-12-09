import React, { useId } from 'react';

export type ActionIconName =
  | 'calendar'
  | 'download'
  | 'upload'
  | 'print'
  | 'plus'
  | 'save'
  | 'copy'
  | 'trash'
  | 'bell'
  | 'volume'
  | 'play'
  | 'pause'
  | 'reset'
  | 'database'
  | 'monitor'
  | 'close';

interface Action3DIconProps {
  name: ActionIconName;
  className?: string;
}

export const Action3DIcon: React.FC<Action3DIconProps> = React.memo(({
  name,
  className = 'w-5 h-5',
}) => {
  const uid = useId().replace(/:/g, '');
  const cls = `${className} shrink-0`;

  switch (name) {
    case 'bell':
      return (
        <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-g`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#92400e" />
              <stop offset="40%" stopColor="#fef08a" />
              <stop offset="75%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
          </defs>
          <path d="M9 28 C11 19, 11 10, 20 8 C29 10, 29 19, 31 28 Z" fill={`url(#${uid}-g)`} stroke="#fef9c3" strokeWidth="1.2" />
          <ellipse cx="20" cy="29" rx="12" ry="3.2" fill="#b45309" stroke="#fde047" strokeWidth="1" />
          <circle cx="20" cy="33.5" r="3" fill="#fde047" />
        </svg>
      );

    case 'calendar':
      return (
        <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
          <rect x="6" y="8" width="28" height="26" rx="4" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.2" />
          <rect x="6" y="8" width="28" height="8" rx="3" fill="#dc2626" />
          <rect x="11" y="20" width="5" height="4" rx="1" fill="#2563eb" />
          <rect x="18" y="20" width="5" height="4" rx="1" fill="#94a3b8" />
          <rect x="25" y="20" width="5" height="4" rx="1" fill="#94a3b8" />
          <rect x="11" y="26" width="5" height="4" rx="1" fill="#94a3b8" />
          <rect x="18" y="26" width="5" height="4" rx="1" fill="#f59e0b" />
        </svg>
      );

    case 'save':
      return (
        <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-sv`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="50%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#1e3a8a" />
            </linearGradient>
          </defs>
          <path d="M7 7 L29 7 L34 12 L34 34 L7 34 Z" rx="3" fill={`url(#${uid}-sv)`} stroke="#bfdbfe" strokeWidth="1.4" />
          <rect x="12" y="7" width="14" height="10" rx="1.5" fill="#e2e8f0" stroke="#475569" strokeWidth="1" />
          <rect x="11" y="21" width="18" height="11" rx="1.5" fill="#fef3c7" />
        </svg>
      );

    case 'plus':
      return (
        <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
          <circle cx="20" cy="20" r="15" fill="#22c55e" stroke="#dcfce7" strokeWidth="1.6" />
          <path d="M20 11 L20 29 M11 20 L29 20" stroke="#ffffff" strokeWidth="4.2" strokeLinecap="round" />
        </svg>
      );

    case 'trash':
      return (
        <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
          <rect x="10" y="13" width="20" height="21" rx="3" fill="#dc2626" stroke="#fecaca" strokeWidth="1.2" />
          <rect x="8" y="9" width="24" height="4.5" rx="2" fill="#f87171" stroke="#fee2e2" strokeWidth="1" />
          <rect x="15" y="5" width="10" height="4" rx="1.5" fill="#fca5a5" />
          <line x1="15" y1="18" x2="15" y2="29" stroke="#fee2e2" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="20" y1="18" x2="20" y2="29" stroke="#fee2e2" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="25" y1="18" x2="25" y2="29" stroke="#fee2e2" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'download':
      return (
        <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
          <rect x="7" y="27" width="26" height="7" rx="2.5" fill="#e2e8f0" stroke="#475569" strokeWidth="1.2" />
          <path d="M20 6 L20 22" stroke="#fde047" strokeWidth="5" strokeLinecap="round" />
          <polygon points="12,18 28,18 20,27" fill="#fbbf24" stroke="#fef3c7" strokeWidth="1.2" />
        </svg>
      );

    case 'upload':
      return (
        <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
          <rect x="7" y="27" width="26" height="7" rx="2.5" fill="#e2e8f0" stroke="#475569" strokeWidth="1.2" />
          <path d="M20 24 L20 11" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
          <polygon points="12,14 28,14 20,5" fill="#7dd3fc" stroke="#ffffff" strokeWidth="1.2" />
        </svg>
      );

    case 'print':
      return (
        <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
          <rect x="11" y="6" width="18" height="10" rx="1.5" fill="#ffffff" stroke="#64748b" strokeWidth="1" />
          <rect x="5" y="14" width="30" height="15" rx="4" fill="#475569" stroke="#e2e8f0" strokeWidth="1.4" />
          <rect x="11" y="23" width="18" height="12" rx="1.5" fill="#f8fafc" stroke="#475569" strokeWidth="1" />
          <circle cx="29" cy="19" r="2" fill="#4ade80" />
        </svg>
      );

    case 'copy':
      return (
        <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
          <rect x="13" y="7" width="20" height="23" rx="3" fill="#93c5fd" stroke="#ffffff" strokeWidth="1.2" />
          <rect x="7" y="13" width="20" height="23" rx="3" fill="#fef08a" stroke="#92400e" strokeWidth="1.2" />
        </svg>
      );

    case 'volume':
      return (
        <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
          <polygon points="7,15 15,15 24,7 24,33 15,25 7,25" fill="#fbbf24" stroke="#fef3c7" strokeWidth="1.4" />
          <path d="M28 14 A8 8 0 0 1 28 26" fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
          <path d="M32 10 A14 14 0 0 1 32 30" fill="none" stroke="#bae6fd" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'play':
      return (
        <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
          <circle cx="20" cy="20" r="15" fill="#16a34a" stroke="#bbf7d0" strokeWidth="1.6" />
          <polygon points="16,12 29,20 16,28" fill="#ffffff" />
        </svg>
      );

    case 'pause':
      return (
        <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
          <circle cx="20" cy="20" r="15" fill="#d97706" stroke="#fef08a" strokeWidth="1.6" />
          <rect x="14" y="13" width="4.5" height="14" rx="1.5" fill="#ffffff" />
          <rect x="21.5" y="13" width="4.5" height="14" rx="1.5" fill="#ffffff" />
        </svg>
      );

    case 'reset':
      return (
        <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
          <path d="M29 15 A11 11 0 1 0 30 24" fill="none" stroke="#fde047" strokeWidth="4.5" strokeLinecap="round" />
          <polygon points="24,16 33,17 31,8" fill="#fef08a" />
        </svg>
      );

    case 'database':
      return (
        <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
          <ellipse cx="20" cy="30" rx="13" ry="5" fill="#0369a1" stroke="#bae6fd" strokeWidth="1.2" />
          <rect x="7" y="10" width="26" height="20" fill="#0284c7" />
          <ellipse cx="20" cy="20" rx="13" ry="4.5" fill="#0ea5e9" stroke="#e0f2fe" strokeWidth="1" />
          <ellipse cx="20" cy="10" rx="13" ry="5" fill="#7dd3fc" stroke="#ffffff" strokeWidth="1.4" />
        </svg>
      );

    case 'monitor':
      return (
        <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
          <rect x="5" y="7" width="30" height="20" rx="3" fill="#0f172a" stroke="#cbd5e1" strokeWidth="2" />
          <rect x="8" y="10" width="24" height="14" rx="1.5" fill="#38bdf8" />
          <rect x="16" y="27" width="8" height="4" fill="#94a3b8" />
          <rect x="11" y="31" width="18" height="3.5" rx="1.5" fill="#e2e8f0" />
        </svg>
      );

    case 'close':
      return (
        <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
          <circle cx="20" cy="20" r="15" fill="#dc2626" stroke="#fecaca" strokeWidth="1.6" />
          <path d="M14 14 L26 26 M26 14 L14 26" stroke="#ffffff" strokeWidth="3.8" strokeLinecap="round" />
        </svg>
      );
  }
});
