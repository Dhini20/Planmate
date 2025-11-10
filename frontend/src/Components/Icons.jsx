import React from "react";

// Generic reusable icon component
export const Icon = ({ path, className, onClick, title }) => (
  <svg
    className={className}
    onClick={onClick}
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label={title}
  >
    <path d={path} />
  </svg>
);

// Home Icon
export const HomeIcon = (props) => (
  <Icon path="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" {...props} />
);

// Clipboard List Icon
export const ClipboardListIcon = (props) => (
  <Icon
    path="M13 9H7V7h6v2zm0 4H7v-2h6v2zm6-2c0-2.21-1.79-4-4-4h-4c-2.21 0-4 1.79-4 4v8c0 2.21 1.79 4 4 4h4c2.21 0 4-1.79 4-4V7h-2V5H5V3h14v10z"
    {...props}
  />
);

// Calendar Check Icon
export const CalendarCheckIcon = (props) => (
  <Icon
    path="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V8h14v12zm-9.35-7.35l-2.4 2.4-1.41-1.41L9.65 16l4.41-4.41-1.41-1.41-3 3z"
    {...props}
  />
);

// Star Icon
export const StarIcon = (props) => (
  <Icon
    path="M12 17.27l4.15 2.5-1.12-4.75 3.52-3.03-4.88-.42L12 5.11l-1.67 4.97-4.88.42 3.52 3.03-1.12 4.75L12 17.27z"
    {...props}
  />
);

// Tags Icon
export const TagsIcon = (props) => (
  <Icon
    path="M20 18c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16zm-5-8l4.5 4.5-4.5 4.5V10zm-6 0v9l4.5-4.5-4.5-4.5z"
    {...props}
  />
);

// User Circle Icon
export const UserCircleIcon = (props) => (
  <Icon
    path="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.93 0 3.5 1.57 3.5 3.5S13.93 12 12 12s-3.5-1.57-3.5-3.5S10.07 5 12 5zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"
    {...props}
  />
);

// Map Pin Icon
export const MapPinIcon = (props) => (
  <Icon
    path="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"
    {...props}
  />
);
