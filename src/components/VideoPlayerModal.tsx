import { useEffect } from 'react';
import { ExternalLink, Play, X } from 'lucide-react';
import type { NewsItem } from '../types';
import { formatTimestamp } from '../utils/formatters';

interface VideoPlayerModalProps {
  item: NewsItem | null;
  onClose: () => void;
}

function getSafeYouTubeEmbedUrl(item: NewsItem | null): string | null {
  if (!item) return null;
  if (item.videoId && /^[A-Za-z0-9_-]{11}$/.test(item.videoId)) {
    return `https://www.youtube-nocookie.com/embed/${item.videoId}?rel=0`;
  }
  if (item.videoEmbedUrl) {
    try {
      const parsed = new URL(item.videoEmbedUrl);
      if (
        parsed.protocol === 'https:' &&
        (parsed.hostname === 'www.youtube-nocookie.com' || parsed.hostname === 'www.youtube.com') &&
        /^\/embed\/[A-Za-z0-9_-]{11}$/.test(parsed.pathname)
      ) {
        return `${parsed.origin}${parsed.pathname}?rel=0`;
      }
    } catch {
      return null;
    }
  }
  return null;
}

function getSafeDirectVideoUrl(item: NewsItem | null): string | null {
  if (!item?.videoUrl) return null;
  try {
    const parsed = new URL(item.videoUrl);
    if (parsed.protocol === 'https:' && /\.(mp4|webm|m3u8)(\?|$)/i.test(parsed.pathname)) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function VideoPlayerModal({ item, onClose }: VideoPlayerModalProps) {
  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const embedUrl = getSafeYouTubeEmbedUrl(item);
  const directVideoUrl = getSafeDirectVideoUrl(item);
  const watchUrl = item.videoUrl || item.url;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl bg-zinc-900 border border-zinc-700 overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-zinc-950 border-b border-zinc-800 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#3B82F6]">
              <Play className="w-3.5 h-3.5 text-[#22C55E]" aria-hidden="true" />
              <span>{item.sourceName}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#FFFFFF] font-normal tabular-nums">{formatTimestamp(item.publishedAt)}</span>
            </div>
            <h3 id="video-modal-title" className="text-base sm:text-lg font-bold text-[#FFFFFF] mt-1 line-clamp-2">
              {item.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video player"
            className="p-1.5 rounded-lg border border-zinc-800 text-[#FFFFFF] hover:text-[#EF4444] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="aspect-video bg-black w-full">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={item.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : directVideoUrl ? (
            <video src={directVideoUrl} controls className="w-full h-full" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3">
              <p className="text-sm font-semibold text-[#EF4444]">
                In-App Embed Not Permitted or Video Unavailable
              </p>
              <p className="text-xs text-[#FFFFFF] max-w-md">
                Some official broadcasters disable third-party embeds; open the original verified publisher video directly below.
              </p>
            </div>
          )}
        </div>

        <div className="px-5 py-4 bg-zinc-950 border-t border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <p className="text-[#FFFFFF] line-clamp-2">{item.summary}</p>
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold text-[#FFFFFF] bg-[#15803D] hover:bg-[#166534] rounded-lg whitespace-nowrap shrink-0"
          >
            <span>Open on Official Channel</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
