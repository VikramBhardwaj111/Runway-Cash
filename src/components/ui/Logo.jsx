// The Runway Cash mark: an app-tile with a perspective runway and a mint start dot.
// Kept as inline SVG so it inherits the current theme and stays crisp at any size.
export default function Logo({ size = 30, className = 'brand-logo', title = 'Runway Cash' }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label={title}
      focusable="false"
    >
      <defs>
        <linearGradient id="rc-mark-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#58b2ff" />
          <stop offset="55%" stopColor="#1683f0" />
          <stop offset="100%" stopColor="#0062c4" />
        </linearGradient>
        <linearGradient id="rc-mark-runway" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="rc-mark-shine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="60%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width="48" height="48" rx="12" fill="url(#rc-mark-bg)" />
      <rect width="48" height="24" rx="12" fill="url(#rc-mark-shine)" />
      <rect
        x="0.75"
        y="0.75"
        width="46.5"
        height="46.5"
        rx="11.25"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.28"
        strokeWidth="1.5"
      />

      {/* runway surface in perspective */}
      <path d="M15.5 13.5h17l-4.9 23.5h-7.2z" fill="url(#rc-mark-runway)" fillOpacity="0.18" />

      {/* threshold and centreline markings */}
      <path d="M15.5 13.5h17" stroke="url(#rc-mark-runway)" strokeWidth="2.6" strokeLinecap="round" />
      <path
        d="M24 18.4v3.1M24 24.9v3.1M24 31.4v2.6"
        stroke="#ffffff"
        strokeOpacity="0.85"
        strokeWidth="2.1"
        strokeLinecap="round"
      />

      {/* the balance marker at the start of the runway */}
      <circle cx="24" cy="13.5" r="2.9" fill="#0b1204" fillOpacity="0.25" />
      <circle cx="24" cy="13.5" r="2.4" fill="#a9ffbd" />
    </svg>
  )
}
