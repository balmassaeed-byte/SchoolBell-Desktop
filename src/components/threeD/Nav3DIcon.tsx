import React from 'react';

export type NavIconType = 'home' | 'schedule' | 'bell' | 'reports' | 'settings';

const NAV_ICON_SRCS: Record<NavIconType, string> = {
  home: '/assets/aistudio/nav_home_clean.png',
  schedule: '/assets/aistudio/nav_schedule_clean.png',
  bell: '/assets/aistudio/nav_bell_clean.png',
  reports: '/assets/aistudio/nav_reports_clean.png',
  settings: '/assets/aistudio/nav_settings_clean.png',
};

export const Nav3DIcon: React.FC<{ type: NavIconType }> = React.memo(({ type }) => {
  return (
    <img
      src={NAV_ICON_SRCS[type]}
      alt=""
      aria-hidden="true"
      draggable={false}
      className="nav-icon-img shrink-0 object-contain transition-transform duration-200 group-hover:scale-110 select-none"
    />
  );
});
