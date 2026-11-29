import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Megaphone } from 'lucide-react';
import { type AnnouncementTargetSection, useSiteConfig } from '../context/SiteConfigContext';

function isSafeLink(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

interface ScopedAnnouncementBannerProps {
  section: AnnouncementTargetSection;
  className?: string;
}

export function ScopedAnnouncementBanner({ section, className = '' }: ScopedAnnouncementBannerProps) {
  const { announcements } = useSiteConfig();

  const activeForSection = useMemo(() => {
    const now = Date.now();
    const seen = new Set<string>();
    return announcements.filter((a) => {
      if (!a.active) return false;
      if (a.targetSection !== section) return false;
      if (seen.has(a.id)) return false;
      seen.add(a.id);
      if (a.startsAt) {
        const s = new Date(a.startsAt).getTime();
        if (!Number.isNaN(s) && now < s) return false;
      }
      if (a.expiresAt) {
        const e = new Date(a.expiresAt).getTime();
        if (!Number.isNaN(e) && now > e) return false;
      }
      return true;
    });
  }, [announcements, section]);

  if (activeForSection.length === 0) return null;

  return (
    <div className={`space-y-2.5 ${className}`} role="region" aria-label={`${section} announcements`}>
      {activeForSection.map((item) => {
        const toneClasses =
          item.tone === 'warning'
            ? 'bg-zinc-950 border-[#EF4444]/60 text-[#FFFFFF]'
            : item.tone === 'info'
              ? 'bg-zinc-950 border-[#3B82F6]/60 text-[#FFFFFF]'
              : 'bg-zinc-950 border-[#22C55E]/60 text-[#FFFFFF]';

        const titleColor =
          item.tone === 'warning'
            ? 'text-[#EF4444]'
            : item.tone === 'info'
              ? 'text-[#3B82F6]'
              : 'text-[#22C55E]';

        const linkSafe = isSafeLink(item.linkUrl);
        const imgSafe = isSafeLink(item.imageUrl);

        return (
          <div
            key={item.id}
            className={`rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${toneClasses}`}
          >
            <div className="flex items-center gap-3 min-w-0">
              {imgSafe ? (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-10 h-10 rounded-lg object-cover shrink-0 border border-zinc-800"
                />
              ) : (
                <Megaphone className={`w-4 h-4 shrink-0 ${titleColor}`} aria-hidden="true" />
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 text-xs font-bold">
                  <span className={titleColor}>{item.title}</span>
                  <span className="text-[#3B82F6] font-semibold">· {item.category}</span>
                </div>
                <p className="text-xs sm:text-sm text-[#FFFFFF] leading-snug mt-0.5">{item.message}</p>
              </div>
            </div>

            {linkSafe && (
              item.linkUrl.startsWith('/') ? (
                <Link
                  to={item.linkUrl}
                  className={`text-xs font-bold underline underline-offset-4 hover:opacity-80 shrink-0 ${titleColor}`}
                >
                  {item.linkLabel || 'Learn More'} &rarr;
                </Link>
              ) : (
                <a
                  href={item.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`text-xs font-bold underline underline-offset-4 hover:opacity-80 shrink-0 ${titleColor}`}
                >
                  {item.linkLabel || 'Learn More'} &rarr;
                </a>
              )
            )}
          </div>
        );
      })}
    </div>
  );
}
