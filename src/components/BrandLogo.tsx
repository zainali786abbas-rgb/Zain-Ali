interface BrandLogoProps {
  size?: 'sm' | 'md';
}

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const iconSizeClass = size === 'sm' ? 'w-8 h-8' : 'w-9 h-9';
  const textSizeClass = size === 'sm' ? 'text-lg' : 'text-lg xl:text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSizeClass} shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="zg-bg" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#091a13" />
            <stop offset="100%" stopColor="#040806" />
          </linearGradient>
          <linearGradient id="zg-emerald" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="55%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>

        <rect
          x="1.5"
          y="1.5"
          width="33"
          height="33"
          rx="8.5"
          fill="url(#zg-bg)"
          stroke="url(#zg-emerald)"
          strokeWidth="1.5"
        />

        {/* Globe ring & meridian arcs */}
        <circle cx="18" cy="18" r="10.5" stroke="#10b981" strokeOpacity="0.45" strokeWidth="1.25" />
        <ellipse cx="18" cy="18" rx="5.2" ry="10.5" stroke="#34d399" strokeOpacity="0.38" strokeWidth="1.15" />
        <path d="M8 18H28" stroke="#34d399" strokeOpacity="0.35" strokeWidth="1.15" strokeLinecap="round" />

        {/* Dynamic Z monogram integrated with global meridian */}
        <path
          d="M12.25 12.75H23.75L12.5 23.25H23.75"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M21.5 12.75H23.75L20.8 15.5"
          stroke="#34d399"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <span className={`font-serif ${textSizeClass} font-bold tracking-tight leading-none`}>
        <span className="text-white">Zain</span>{' '}
        <span className="text-emerald-400">Glob</span>
      </span>
    </span>
  );
}
