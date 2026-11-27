import { useState } from 'react';
import { Bookmark, ExternalLink, Share2 } from 'lucide-react';
import { usePersonalStore } from '../../context/PersonalStoreContext';
import type { NewsItem } from '../../types';
import { formatTimestamp } from '../../utils/formatters';
import { ImageWithFallback } from '../ImageWithFallback';

const CATEGORY_IMAGES: Record<string, string> = {
  Breaking: '/src/assets/images/poster_global_news_connectivity_1795782225318.jpg',
  World: '/src/assets/images/poster_global_news_connectivity_1795782225318.jpg',
  Pakistan: '/src/assets/images/hero_global_hub_1795780654277.jpg',
  'International Politics': '/src/assets/images/poster_global_news_connectivity_1795782225318.jpg',
  Business: '/src/assets/images/poster_global_business_finance_1795782224544.jpg',
  Financial: '/src/assets/images/category_markets_finance_1795780655156.jpg',
  Economy: '/src/assets/images/poster_global_business_finance_1795782224544.jpg',
  Technology: '/src/assets/images/poster_tech_future_info_1795782225612.jpg',
  AI: '/src/assets/images/category_tech_ai_1795780656237.jpg',
  Science: '/src/assets/images/category_weather_earth_1795780654801.jpg',
  Environment: '/src/assets/images/category_weather_earth_1795780654801.jpg',
  Education: '/src/assets/images/category_education_travel_1795780656380.jpg',
  Entertainment: '/src/assets/images/poster_entertainment_stage_1795784134266.jpg',
  Sports: '/src/assets/images/poster_sports_cricket_1795784132837.jpg',
  Cricket: '/src/assets/images/poster_sports_cricket_1795784132837.jpg',
  'Health & Lifestyle': '/src/assets/images/poster_info_for_everyone_1795782225086.jpg',
  'Accident & Emergency': '/src/assets/images/poster_emergency_radar_1795784136007.jpg',
  Agriculture: '/src/assets/images/category_weather_earth_1795780654801.jpg',
  Energy: '/src/assets/images/category_markets_finance_1795780655156.jpg',
  'Travel & Tourism': '/src/assets/images/category_education_travel_1795780656380.jpg',
};

interface NewsCardProps {
  item: NewsItem;
}

export function NewsCard({ item }: NewsCardProps) {
  const { isBookmarked, toggleBookmark } = usePersonalStore();
  const [copied, setCopied] = useState(false);
  const imageSrc = item.image || CATEGORY_IMAGES[item.category] || CATEGORY_IMAGES.World;
  const saved = isBookmarked(item.id);

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: item.title, text: item.summary, url: item.url });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${item.title} — ${item.url}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // Canceled
    }
  };

  return (
    <article className="flex flex-col rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden hover:border-emerald-500/60 transition-colors">
      <div className="aspect-[16/9] bg-zinc-950 overflow-hidden relative">
        <ImageWithFallback
          src={imageSrc}
          alt={
            item.isIllustrativeVisual
              ? `Illustrative ${item.category} graphic for: ${item.title}`
              : `${item.category} coverage: ${item.title}`
          }
          className="w-full h-full object-cover"
        />
        {item.isIllustrativeVisual && (
          <div className="absolute bottom-2 right-2 px-2 py-0.5 text-[10px] font-medium text-zinc-200 bg-black/80 border border-zinc-700 rounded">
            Illustrative Graphic
          </div>
        )}
      </div>
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400 mb-2">
          <span className="font-semibold text-emerald-400">{item.category}</span>
          {item.isBreaking && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-amber-400">Breaking</span>
            </>
          )}
          {item.badge && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-zinc-200 font-medium">{item.badge}</span>
            </>
          )}
          {item.country && (
            <>
              <span aria-hidden="true">·</span>
              <span>{item.country}</span>
            </>
          )}
        </div>
        <h3 className="text-base font-semibold text-white leading-snug mb-2">
          {item.title}
        </h3>
        <p className="text-sm text-zinc-300 leading-relaxed line-clamp-3 mb-4 flex-1">
          {item.summary}
        </p>
        <div className="pt-3 border-t border-zinc-800 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400 tabular-nums">
            <span>{item.sourceName}</span>
            <time dateTime={item.publishedAt}>Published {formatTimestamp(item.publishedAt)}</time>
          </div>
          <div className="flex items-center justify-between gap-2">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <span>Read Full Story</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  toggleBookmark({
                    id: item.id,
                    type: 'news',
                    title: item.title,
                    subtitle: `${item.category} · ${item.sourceName}`,
                    url: item.url,
                    isExternal: true,
                  })
                }
                aria-label={`Save story: ${item.title}`}
                className={`p-1 rounded transition-colors ${
                  saved ? 'text-emerald-400' : 'text-zinc-400 hover:text-emerald-400'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${saved ? 'fill-emerald-400' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => void handleShare()}
                aria-label={`Share story: ${item.title}`}
                className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-emerald-400"
              >
                <Share2 className="w-3.5 h-3.5" />
                {copied && <span className="text-[10px] text-emerald-400">Copied</span>}
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
