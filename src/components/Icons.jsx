const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  viewBox: '0 0 24 24',
}

export function Icon({ name, size = 22, className = '', ...rest }) {
  const props = {
    width: size,
    height: size,
    className,
    'aria-hidden': true,
    ...rest,
  }
  const paths = icons[name]
  if (!paths) return null
  return (
    <svg {...base} {...props}>
      {paths}
    </svg>
  )
}

const icons = {
  arrow: (
    <>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </>
  ),
  arrowDown: (
    <>
      <path d="M12 5v14" />
      <path d="m6 13 6 6 6-6" />
    </>
  ),
  play: <path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" stroke="none" />,
  menu: (
    <>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </>
  ),
  close: (
    <>
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </>
  ),
  phone: (
    <path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5Z" />
  ),
  pin: (
    <>
      <path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  star: (
    <path
      d="m12 3 2.6 5.6 6.1.8-4.5 4.3 1.1 6.1-5.3-2.9-5.3 2.9 1.1-6.1L3.3 9.4l6.1-.8L12 3Z"
      fill="currentColor"
      stroke="none"
    />
  ),
  sparkles: (
    <>
      <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3Z" />
      <path d="M18.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" />
    </>
  ),
  megaphone: (
    <>
      <path d="M4 10v4a2 2 0 0 0 2 2h1l2.5 4.5a1.5 1.5 0 0 0 2.6-.8V18" />
      <path d="M9 16V8a1 1 0 0 1 1-1h1l8-3v16l-8-3H10a1 1 0 0 1-1-1Z" />
      <path d="M19 9v6" />
    </>
  ),
  film: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" />
    </>
  ),
  share: (
    <>
      <circle cx="18" cy="5" r="2.6" />
      <circle cx="6" cy="12" r="2.6" />
      <circle cx="18" cy="19" r="2.6" />
      <path d="m8.4 10.8 7.2-4M8.4 13.2l7.2 4" />
    </>
  ),
  home: (
    <>
      <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-9.5Z" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
    </>
  ),
  script: (
    <>
      <path d="M6 3h9l4 4v14H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" />
      <path d="M14 3v5h5M8 13h7M8 17h5" />
    </>
  ),
  send: (
    <>
      <path d="m21 3-9 18-2.5-7.5L2 11l19-8Z" />
      <path d="m9.5 13.5 4-4" />
    </>
  ),
  check: <path d="m4.5 12.5 5 5 10-11" />,
  link: (
    <>
      <path d="M9.5 14.5 14.5 9.5" />
      <path d="M8 12 5.8 14.2a3.5 3.5 0 0 0 5 5L13 17" />
      <path d="m16 12 2.2-2.2a3.5 3.5 0 0 0-5-5L11 7" />
    </>
  ),
  quote: (
    <path
      d="M9.5 6C6.5 7.3 5 9.8 5 13.5V18h5v-6H7.3c0-2 .7-3.3 2.2-4V6Zm9 0C15.5 7.3 14 9.8 14 13.5V18h5v-6h-2.7c0-2 .7-3.3 2.2-4V6Z"
      fill="currentColor"
      stroke="none"
    />
  ),
  vertical: (
    <>
      <rect x="7" y="3" width="10" height="18" rx="2" />
      <path d="M10.5 18h3" />
    </>
  ),
  horizontal: (
    <>
      <rect x="3" y="7" width="18" height="10" rx="2" />
      <path d="M18 13.5h.01" />
    </>
  ),
  facebook: (
    <path
      d="M13.5 21v-8h2.7l.4-3h-3.1V8.2c0-.9.3-1.5 1.6-1.5H17V4.1C16.7 4.1 15.7 4 14.6 4c-2.4 0-4 1.5-4 4.1V10H8v3h2.6v8h2.9Z"
      fill="currentColor"
      stroke="none"
    />
  ),
  youtube: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="4" />
      <path d="m10 9.5 5 2.5-5 2.5v-5Z" fill="currentColor" stroke="none" />
    </>
  ),
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17 7h.01" />
    </>
  ),
  tiktok: (
    <path
      d="M15 3c.3 2.4 1.7 3.8 4 4v2.8c-1.5 0-2.8-.4-4-1.2v6.2a5.5 5.5 0 1 1-5.5-5.5c.3 0 .6 0 .9.1v2.9a2.6 2.6 0 1 0 1.8 2.5V3H15Z"
      fill="currentColor"
      stroke="none"
    />
  ),
  linkedin: (
    <path
      d="M6.5 8.5H4V20h2.5V8.5ZM5.2 4a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM20 20h-2.5v-5.8c0-1.4-.5-2.3-1.7-2.3-1 0-1.5.7-1.8 1.3-.1.2-.1.6-.1.9V20H11.4s.1-9.4 0-11.5h2.5v1.6c.3-.5 1-1.3 2.7-1.3 2 0 3.4 1.3 3.4 4V20Z"
      fill="currentColor"
      stroke="none"
    />
  ),
  instagramAlt: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" />
    </>
  ),
}

export const socialIcon = {
  facebook: 'facebook',
  youtube: 'youtube',
  instagram: 'instagram',
  tiktok: 'tiktok',
  linkedin: 'linkedin',
}
