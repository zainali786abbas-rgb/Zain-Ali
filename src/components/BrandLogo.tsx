import { useSiteConfig } from '../context/SiteConfigContext';

interface BrandLogoProps {
  size?: 'sm' | 'md';
}

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const { siteConfig } = useSiteConfig();
  const iconSizeClass = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const textSizeClass = size === 'sm' ? 'text-base' : 'text-sm xl:text-base';
  const customLogo = siteConfig.logoUrl?.trim();
  const validLogo =
    customLogo && (customLogo.startsWith('/') || customLogo.startsWith('https://') || customLogo.startsWith('http://'));
  const siteName = siteConfig.siteTitle || 'Daily Life Helper';

  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 select-none bg-transparent">
      {validLogo ? (
        <img
          src={customLogo}
          alt={siteName}
          className={`${iconSizeClass} shrink-0 object-contain rounded-md`}
        />
      ) : (
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`${iconSizeClass} shrink-0 text-[#FFFFFF]`}
          aria-hidden="true"
        >
          <path
            d="M6.5 11.5C9.5 6.3 15.8 3.6 22 4.8C28.8 6.1 33.4 12.6 32.1 19.5C30.9 26.2 24.7 31 17.8 30.8C12.5 30.6 7.9 27.6 5.6 23"
            stroke="#22C55E"
            strokeOpacity="0.9"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M9.5 12H20.5L10 24H20.5"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M25.5 15.2V24"
            stroke="#22C55E"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="25.5" cy="11.4" r="1.6" fill="#22C55E" />
        </svg>
      )}

      <span className={`font-sans ${textSizeClass} font-bold tracking-tight leading-none flex items-baseline gap-1.5`}>
        <span className="text-[#22C55E] font-extrabold tracking-normal">ZI</span>
        <span className="text-[#FFFFFF]">{siteName}</span>
      </span>
    </span>
  );
}
