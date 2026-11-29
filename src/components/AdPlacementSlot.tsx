import { useEffect, useRef } from 'react';
import { ExternalLink } from 'lucide-react';
import { type AdPlacementId, useSiteConfig } from '../context/SiteConfigContext';

function isSafeHref(url: string): boolean {
  const t = url.trim();
  if (!t) return false;
  if (t.startsWith('/') && !t.startsWith('//')) return true;
  try {
    const p = new URL(t);
    return p.protocol === 'https:' || p.protocol === 'http:';
  } catch {
    return false;
  }
}

interface AdPlacementSlotProps {
  slotId: AdPlacementId;
  className?: string;
}

export function AdPlacementSlot({ slotId, className = '' }: AdPlacementSlotProps) {
  const { adConfig } = useSiteConfig();
  const slot = adConfig.placements?.[slotId];
  const adsenseLoadedRef = useRef(false);

  const shouldShowAdsense = Boolean(
    adConfig.adsEnabled &&
      slot?.enabled &&
      adConfig.adsensePublisherId &&
      slot.slotId &&
      !slot.customHeadline,
  );

  useEffect(() => {
    if (!shouldShowAdsense || adsenseLoadedRef.current) return;
    adsenseLoadedRef.current = true;
    try {
      const existing = document.querySelector('script[data-dlh-adsense="true"]');
      if (!existing && /^ca-pub-\d+$/.test(adConfig.adsensePublisherId)) {
        const s = document.createElement('script');
        s.async = true;
        s.crossOrigin = 'anonymous';
        s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adConfig.adsensePublisherId}`;
        s.setAttribute('data-dlh-adsense', 'true');
        document.head.appendChild(s);
      }
      const w = window as unknown as { adsbygoogle?: unknown[] };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
    } catch {
      // Ignore ad blocker or offline AdSense rejection gracefully
    }
  }, [shouldShowAdsense, adConfig.adsensePublisherId]);

  if (!adConfig.adsEnabled || !slot || !slot.enabled) return null;

  const hasCustomBanner = Boolean(slot.customHeadline.trim() || isSafeHref(slot.customImageUrl));
  const hasAdsense = Boolean(adConfig.adsensePublisherId && slot.slotId);
  if (!hasCustomBanner && !hasAdsense) return null;

  const label = adConfig.adLabelText || 'Advertisement';
  const safeHref = isSafeHref(slot.customLinkUrl) ? slot.customLinkUrl : '';
  const safeImage = isSafeHref(slot.customImageUrl) ? slot.customImageUrl : '';

  return (
    <aside
      aria-label={label}
      className={`rounded-xl bg-zinc-900 border border-zinc-800 p-4 ${className}`}
    >
      <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-[#FFFFFF] mb-2">
        <span>{label}</span>
        <span>Slot: {slotId.replace('_', ' ')}</span>
      </div>

      {hasCustomBanner ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {safeImage && (
              <img
                src={safeImage}
                alt={slot.customHeadline || label}
                className="w-20 h-14 rounded-lg object-cover shrink-0 border border-zinc-800"
              />
            )}
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#3B82F6] truncate">
                {slot.customHeadline || 'Sponsored Partner Notice'}
              </div>
              {safeHref && (
                <div className="text-xs text-[#FFFFFF] truncate mt-0.5">
                  {safeHref}
                </div>
              )}
            </div>
          </div>
          {safeHref && (
            <a
              href={safeHref}
              target={safeHref.startsWith('/') ? undefined : '_blank'}
              rel={safeHref.startsWith('/') ? undefined : 'noopener noreferrer sponsored'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-[#FFFFFF] text-xs font-semibold transition-colors shrink-0"
            >
              <span>Visit</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      ) : (
        <div className="min-h-[90px] flex items-center justify-center rounded-lg bg-zinc-950 border border-dashed border-zinc-800 text-xs text-[#FFFFFF]">
          <ins
            className="adsbygoogle block w-full text-center"
            data-ad-client={adConfig.adsensePublisherId}
            data-ad-slot={slot.slotId}
            data-ad-format={slot.format}
            data-full-width-responsive="true"
          />
        </div>
      )}
    </aside>
  );
}
